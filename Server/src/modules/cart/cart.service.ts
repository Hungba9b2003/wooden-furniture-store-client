import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CartItem } from './entities/cart-item.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(@InjectModel(CartItem.name) private cartItemModel: Model<CartItem>) {}

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const { productId, quantity } = addToCartDto;

    // Kiểm tra xem item đã có trong cart chưa
    const existingItem = await this.cartItemModel.findOne({
      userId,
      productId,
    });

    if (existingItem) {
      // Nếu đã có, cập nhật số lượng
      existingItem.quantity += quantity;
      return existingItem.save();
    } else {
      // Nếu chưa có, tạo mới
      // TODO: Lấy giá sản phẩm từ database
      const price = 100000; // Giá mặc định, cần lấy từ Product model
      
      const cartItem = new this.cartItemModel({
        userId,
        productId,
        quantity,
        price,
      });
      return cartItem.save();
    }
  }

  async getCart(userId: string) {
    return this.cartItemModel
      .find({ userId })
      .populate('productId', 'name price images')
      .exec();
  }

  async updateCartItem(userId: string, itemId: string, updateCartItemDto: UpdateCartItemDto) {
    const { quantity } = updateCartItemDto;

    const cartItem = await this.cartItemModel.findOneAndUpdate(
      { _id: itemId, userId },
      { quantity },
      { new: true }
    ).populate('productId', 'name price images');

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    return cartItem;
  }

  async removeCartItem(userId: string, itemId: string) {
    const result = await this.cartItemModel.findOneAndDelete({
      _id: itemId,
      userId,
    });

    if (!result) {
      throw new NotFoundException('Cart item not found');
    }

    return { message: 'Item removed from cart' };
  }
}
