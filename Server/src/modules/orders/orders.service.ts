import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderStatus } from './entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CartService } from '../cart/cart.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private cartService: CartService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    const { shippingAddress, phone, notes } = createOrderDto;

    // Lấy tất cả items từ cart
    // Ép kiểu an toàn cho cart items để dùng được _id
    type OrderCartItem = {
      _id: Types.ObjectId | string;
      productId: Types.ObjectId | string;
      quantity: number;
      price: number;
    };
    const cartItems = (await this.cartService.getCart(userId)) as unknown as OrderCartItem[];
    
    if (cartItems.length === 0) {
      throw new BadRequestException('Giỏ hàng trống');
    }

    // Tính tổng tiền
    const totalAmount = cartItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);

    // Tạo order items
    const orderItems = cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
    }));

    // Tạo order
    const order = new this.orderModel({
      userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      phone,
      notes,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await order.save();

    // Xóa tất cả items khỏi cart
    for (const item of cartItems) {
      const itemId = typeof item._id === 'string' ? item._id : item._id.toString();
      await this.cartService.removeCartItem(userId, itemId);
    }

    return savedOrder.populate('items.productId', 'name price images');
  }

  async findAll(userId: string) {
    return this.orderModel
      .find({ userId })
      .populate('items.productId', 'name price images')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(userId: string, orderId: string) {
    const order = await this.orderModel
      .findOne({ _id: orderId, userId })
      .populate('items.productId', 'name price images')
      .exec();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, userId }).exec();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Chỉ có thể hủy đơn hàng đang chờ xử lý');
    }

    order.status = OrderStatus.CANCELLED;
    return order.save();
  }

  async updateOrderStatus(orderId: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    const { status } = updateOrderStatusDto;

    const order = await this.orderModel.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate('items.productId', 'name price images');

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findAllForAdmin() {
    return this.orderModel
      .find()
      .populate('userId', 'email fullName')
      .populate('items.productId', 'name price images')
      .sort({ createdAt: -1 })
      .exec();
  }
}
