
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product, ProductSchema } from './entities/products.entity';
import { Category, CategorySchema } from '../categories/entity/category.entity';
import { CloudinaryModule } from './../../cloudinary/cloudinary.module'; // ✅ Import CloudinaryModule

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
    CloudinaryModule, // ✅ Import CloudinaryModule vào đây
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}