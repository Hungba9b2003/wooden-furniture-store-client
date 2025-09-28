import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { OrderStatus } from '../entities/order.entity';

export class UpdateOrderStatusDto {
  @ApiProperty({ 
    example: OrderStatus.CONFIRMED,
    enum: OrderStatus,
    description: 'Trạng thái đơn hàng mới'
  })
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
