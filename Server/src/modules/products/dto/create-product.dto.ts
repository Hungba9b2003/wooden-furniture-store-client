// src/products/dto/create-product.dto.ts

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

// Enum cho thuộc tính 'status' để validate dữ liệu
export enum ProductStatus {
  Published = 'published',
  Draft = 'draft',
  Archived = 'archived',
}

export class CreateProductDto {
  @ApiProperty({ example: 'Bàn làm việc gỗ sồi', description: 'Tên của sản phẩm' })
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống.' })
  @IsString({ message: 'Tên sản phẩm phải là chuỗi.' })
  name: string;

  @ApiProperty({ example: 'ban-lam-viec-go-soi', description: 'Slug của sản phẩm' })
  @IsNotEmpty({ message: 'Slug không được để trống.' })
  @IsString({ message: 'Slug phải là chuỗi.' })
  slug: string;

  @ApiProperty({ example: 'Bàn làm việc chất liệu gỗ sồi tự nhiên.', description: 'Mô tả chi tiết', required: false })
  @IsOptional()
  @IsString({ message: 'Mô tả phải là chuỗi.' })
  description?: string;

  @ApiProperty({ example: 5000000, description: 'Giá bán của sản phẩm' })
  @IsNotEmpty({ message: 'Giá sản phẩm không được để trống.' })
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Giá sản phẩm phải là số.' })
  price: number;

  @ApiProperty({ example: 4500000, description: 'Giá khuyến mãi', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Giá khuyến mãi phải là số.' })
  discount_price?: number;

  @ApiProperty({ example: 100, description: 'Số lượng trong kho', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Số lượng phải là số.' })
  quantity?: number;

  @ApiProperty({ example: 'SKU001', description: 'Mã sản phẩm (SKU)', required: false })
  @IsOptional()
  @IsString({ message: 'SKU phải là chuỗi.' })
  sku?: string;

  // Thuộc tính cụ thể của nội thất
  @ApiProperty({ example: '120x60x75 cm', description: 'Kích thước', required: false })
  @IsOptional()
  @IsString({ message: 'Kích thước phải là chuỗi.' })
  dimensions?: string;

  @ApiProperty({ example: 25, description: 'Trọng lượng (kg)', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : Number(value)))
  @IsNumber({}, { message: 'Trọng lượng phải là số.' })
  weight_kg?: number;

  @ApiProperty({ example: 'Gỗ sồi', description: 'Chất liệu', required: false })
  @IsOptional()
  @IsString({ message: 'Chất liệu phải là chuỗi.' })
  material?: string;

  @ApiProperty({ example: 'Nâu tự nhiên', description: 'Màu sắc', required: false })
  @IsOptional()
  @IsString({ message: 'Màu sắc phải là chuỗi.' })
  color?: string;

  @ApiProperty({ example: 'Hòa Phát', description: 'Thương hiệu', required: false })
  @IsOptional()
  @IsString({ message: 'Thương hiệu phải là chuỗi.' })
  brand?: string;

  @ApiProperty({ example: '2 năm', description: 'Thời gian bảo hành', required: false })
  @IsOptional()
  @IsString({ message: 'Thời gian bảo hành phải là chuỗi.' })
  warranty_period?: string;

  @ApiProperty({ example: true, description: 'Yêu cầu lắp ráp?', required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    const normalized = String(value).toLowerCase();
    return ['true', '1', 'yes', 'y', 'on'].includes(normalized);
  })
  @IsBoolean({ message: 'Yêu cầu lắp ráp phải là giá trị boolean.' })
  assembly_required?: boolean;
  
  // Trạng thái sản phẩm
  @ApiProperty({ enum: ProductStatus, example: ProductStatus.Published, description: 'Trạng thái sản phẩm', required: false })
  @IsOptional()
  @IsEnum(ProductStatus, { message: `Trạng thái sản phẩm không hợp lệ. Phải là một trong các giá trị: ${Object.values(ProductStatus).join(', ')}` })
  status?: ProductStatus;

  @ApiProperty({ example: '68d2ca2357938ba4aee81c8f', description: 'ID của danh mục sản phẩm' })
  @IsNotEmpty({ message: 'ID danh mục không được để trống.' })
  @IsMongoId({ message: 'ID danh mục không hợp lệ.' })
  category: string;
}

// Swagger DTO không thay đổi
export class CreateProductSwaggerDto extends CreateProductDto {
  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Mảng các ảnh của sản phẩm (nhiều file)',
  })
  files: Express.Multer.File[];
}