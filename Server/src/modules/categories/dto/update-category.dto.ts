import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateCategoryDto {
  @ApiProperty({ example: 'Electronics Updated', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Updated description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'electronics-updated', required: false })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ example: '64f8e5b6a3b9a1b3f8c3d7e1', required: false, description: 'ID danh mục cha' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsMongoId()
  parent_category_id?: string;
}
