import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category } from './entity/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) { }

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    if (createCategoryDto.parent_category_id) {
      await this.findOne(createCategoryDto.parent_category_id);
    }

    try {
      const newCategory = new this.categoryModel(createCategoryDto);
      return await newCategory.save();
    } catch (error: any) {
      // Logic bắt lỗi duy nhất và hiệu quả nhất nằm ở đây
      if (error.code === 11000) {
        if (error.keyPattern?.name) {
          throw new ConflictException('Tên danh mục đã tồn tại.');
        }
        if (error.keyPattern?.slug) {
          throw new ConflictException('Slug danh mục đã tồn tại.');
        }
      }
      // Bắt các lỗi validation khác từ Mongoose
      throw new BadRequestException(error.message || 'Dữ liệu không hợp lệ');
    }
  }

  // ... (Các hàm findAll, findOne giữ nguyên như phiên bản trước) ...
  async findAll(): Promise<Category[]> {
    return this.categoryModel.find().populate('parent_category_id', 'name slug').lean().exec();
  }

  async findOne(id: string): Promise<Category> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID danh mục không hợp lệ');
    }
    const category = await this.categoryModel.findById(id).exec();
    if (!category) {
      throw new NotFoundException(`Không tìm thấy danh mục với ID "${id}"`);
    }
    return category;
  }

  // Các hàm update và remove cũng nên có logic tương tự
  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    await this.findOne(id); // Kiểm tra ID tồn tại

    try {
      const updateDoc: any = { ...updateCategoryDto };

      if (typeof updateDoc.name === 'string') {
        updateDoc.name = updateDoc.name.trim();
        const dupName = await this.categoryModel.exists({ name: updateDoc.name, _id: { $ne: id } });
        if (dupName) {
          throw new ConflictException('Tên danh mục đã tồn tại.');
        }
      }

      if (typeof updateDoc.slug === 'string') {
        updateDoc.slug = updateDoc.slug
          .toString()
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9\-]/g, '')
          .replace(/\-+/g, '-');
        const dupSlug = await this.categoryModel.exists({ slug: updateDoc.slug, _id: { $ne: id } });
        if (dupSlug) {
          throw new ConflictException('Slug danh mục đã tồn tại.');
        }
      }

      const updatedCategory = await this.categoryModel.findByIdAndUpdate(id, updateDoc, { new: true });
      return updatedCategory!;
    } catch (error: any) {
      if (error.code === 11000) {
        if (error.keyPattern?.slug) {
          throw new ConflictException('Slug danh mục đã tồn tại.');
        }
        if (error.keyPattern?.name) {
          throw new ConflictException('Tên danh mục đã tồn tại.');
        }
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    const childCategories = await this.categoryModel.findOne({ parent_category_id: id });
    if (childCategories) {
      throw new BadRequestException(`Không thể xóa vì có danh mục con ("${childCategories.name}") đang phụ thuộc.`);
    }
    await this.categoryModel.findByIdAndDelete(id);
    return { deleted: true };
  }
}