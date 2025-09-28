// src/products/dto/update-product.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsMongoId,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ProductStatus } from './create-product.dto'; // Import enum from create DTO

export class UpdateProductDto {
  @ApiProperty({ example: 'Bàn làm việc gỗ sồi phiên bản 2', description: 'Tên của sản phẩm', required: false })
  @IsOptional()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống.' })
  @IsString({ message: 'Tên sản phẩm phải là chuỗi.' })
  name?: string;

  @ApiProperty({ example: 'ban-lam-viec-go-soi-phien-ban-2', description: 'Slug của sản phẩm', required: false })
  @IsOptional()
  @IsNotEmpty({ message: 'Slug không được để trống.' })
  @IsString({ message: 'Slug phải là chuỗi.' })
  slug?: string;

  @ApiProperty({ example: 'Mô tả chi tiết đã cập nhật.', description: 'Mô tả chi tiết về sản phẩm', required: false })
  @IsOptional()
  @IsString({ message: 'Mô tả phải là chuỗi.' })
  description?: string;

  @ApiProperty({ example: 4800000, description: 'Giá bán của sản phẩm', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Giá sản phẩm phải là số.' })
  price?: number;

  @ApiProperty({ example: 4200000, description: 'Giá khuyến mãi', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Giá khuyến mãi phải là số.' })
  discount_price?: number;

  @ApiProperty({ example: 80, description: 'Số lượng trong kho', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Số lượng phải là số.' })
  quantity?: number;

  @ApiProperty({ example: 'SKU002', description: 'Mã sản phẩm (SKU)', required: false })
  @IsOptional()
  @IsString({ message: 'SKU phải là chuỗi.' })
  sku?: string;

  // Thuộc tính cụ thể của nội thất
  @ApiProperty({ example: '125x65x75 cm', description: 'Kích thước', required: false })
  @IsOptional()
  @IsString({ message: 'Kích thước phải là chuỗi.' })
  dimensions?: string;

  @ApiProperty({ example: 26, description: 'Trọng lượng (kg)', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Trọng lượng phải là số.' })
  weight_kg?: number;

  @ApiProperty({ example: 'Gỗ óc chó', description: 'Chất liệu', required: false })
  @IsOptional()
  @IsString({ message: 'Chất liệu phải là chuỗi.' })
  material?: string;

  @ApiProperty({ example: 'Nâu đậm', description: 'Màu sắc', required: false })
  @IsOptional()
  @IsString({ message: 'Màu sắc phải là chuỗi.' })
  color?: string;

  @ApiProperty({ example: 'An Cường', description: 'Thương hiệu', required: false })
  @IsOptional()
  @IsString({ message: 'Thương hiệu phải là chuỗi.' })
  brand?: string;

  @ApiProperty({ example: '3 năm', description: 'Thời gian bảo hành', required: false })
  @IsOptional()
  @IsString({ message: 'Thời gian bảo hành phải là chuỗi.' })
  warranty_period?: string;

  @ApiProperty({ example: false, description: 'Yêu cầu lắp ráp?', required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    const normalized = String(value).toLowerCase();
    return ['true', '1', 'yes', 'y', 'on'].includes(normalized);
  })
  @IsBoolean({ message: 'Yêu cầu lắp ráp phải là giá trị boolean.' })
  assembly_required?: boolean;

  @ApiProperty({ enum: ProductStatus, example: ProductStatus.Draft, description: 'Trạng thái sản phẩm', required: false })
  @IsOptional()
  @IsEnum(ProductStatus, { message: `Trạng thái sản phẩm không hợp lệ. Phải là một trong các giá trị: ${Object.values(ProductStatus).join(', ')}` })
  status?: ProductStatus;

  @ApiProperty({ example: '63f8e5b6a3b9a1b3f8c3d7e1', description: 'ID của danh mục sản phẩm', required: false })
  @IsOptional()
  @IsMongoId({ message: 'ID danh mục không hợp lệ.' })
  category?: string;

  @ApiProperty({ example: true, description: 'Sản phẩm có phải là sản phẩm nổi bật không?', default: false, required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    const normalized = String(value).toLowerCase();
    return ['true', '1', 'yes', 'y', 'on'].includes(normalized);
  })
  @IsBoolean({ message: 'isFeatured phải là giá trị boolean.' })
  isFeatured?: boolean;
}

// DTO riêng cho Swagger để xử lý multipart/form-data
export class UpdateProductSwaggerDto extends UpdateProductDto {
  @ApiProperty({
    type: 'array', // ✅ Thay đổi thành kiểu mảng
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Mảng các ảnh mới cho sản phẩm (nhiều file)', // ✅ Mô tả đã cập nhật
    required: false,
  })
  files?: Express.Multer.File[]; // ✅ Thay đổi tên thuộc tính từ 'file' thành 'files'
}