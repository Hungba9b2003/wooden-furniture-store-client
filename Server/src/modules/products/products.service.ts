import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './entities/products.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { v4 as uuidv4 } from 'uuid';
import { Category } from '../categories/entity/category.entity';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
// import { CLOUDINARY } from 'src/cloudinary/cloudinary.provider'; // Không cần thiết nếu bạn đã import v2 as cloudinary

@Injectable()
export class ProductsService {
    constructor(
        @InjectModel(Product.name) private readonly productModel: Model<Product>,

        @InjectModel(Category.name) private readonly categoryModel: Model<Category>, // ✅ Inject Category model
        private readonly cloudinaryService: CloudinaryService,
    ) { }
    async create(
        createProductDto: CreateProductDto,
        files: Express.Multer.File[],
    ): Promise<Product> {
        if (!files || files.length === 0) {
            throw new BadRequestException('Phải upload ít nhất một ảnh.');
        }

        const categoryExists = await this.categoryModel.findById(createProductDto.category);
        if (!categoryExists) {
            throw new NotFoundException(`Danh mục với ID "${createProductDto.category}" không tồn tại.`);
        }

        const uploadPromises = files.map((file) =>
            this.cloudinaryService.uploadImage(file, createProductDto.slug), // ✅ Gọi service mới
        );
        const uploadResults = await Promise.all(uploadPromises);

        const images = uploadResults.map((result) => ({
            url: result.secure_url,
            cloudinaryId: result.public_id,
        }));

        const primaryImage = images[0];

        const newProduct = new this.productModel({
            ...createProductDto,
            category_id: createProductDto.category,
            image: primaryImage.url,
            cloudinary_id: primaryImage.cloudinaryId,
            images: images,
        });

        return await newProduct.save();
    }


    async findAll(): Promise<Product[]> {
        return await this.productModel.find().populate('category_id').exec();
    }

    async findOne(id: string): Promise<Product> {
        const product = await this.productModel.findById(id).populate('category_id').exec();
        if (!product) {
            throw new NotFoundException(`Sản phẩm với ID "${id}" không tồn tại`);
        }
        return product;
    }

    async update(
        id: string,
        updateProductDto: UpdateProductDto,
        files?: Express.Multer.File[], // ✅ Thay đổi thành mảng files
    ): Promise<Product> {
        const existingProduct = await this.findOne(id);
        const updateData: any = { ...updateProductDto };

        // ------------------ LOGIC XỬ LÝ ẢNH ĐÃ SỬA ------------------
        if (files && files.length > 0) {
            // 1. Xóa ảnh đại diện cũ khỏi Cloudinary
            if (existingProduct.cloudinary_id) {
                // Sử dụng hàm đã có trong service để xóa ảnh đại diện cũ
                await this.cloudinaryService.deleteImage(existingProduct.cloudinary_id);
            }

            // 2. Upload tất cả các file mới lên Cloudinary
            const newSlug = updateProductDto.slug || existingProduct.slug;
            const uploadPromises = files.map(file =>
                this.cloudinaryService.uploadImage(file, newSlug)
            );
            const uploadResults = await Promise.all(uploadPromises);

            // 3. Tạo mảng đối tượng ảnh mới
            const newImages = uploadResults.map(result => ({
                url: result.secure_url,
                cloudinaryId: result.public_id
            }));

            // 4. Cập nhật ảnh đại diện (ảnh đầu tiên trong files)
            const primaryImage = newImages[0];
            updateData.image = primaryImage.url;
            updateData.cloudinary_id = primaryImage.cloudinaryId;

            // 5. Cập nhật mảng ảnh phụ (images):
            // a) Lọc bỏ ảnh đại diện cũ (đã bị xóa khỏi Cloudinary) ra khỏi mảng images cũ.
            const imagesWithoutOldPrimary = (existingProduct.images || []).filter(
                img => img.cloudinaryId !== existingProduct.cloudinary_id
            );

            // b) Gộp mảng ảnh cũ (đã lọc) và tất cả ảnh mới (bao gồm ảnh đại diện mới)
            updateData.images = [
                ...imagesWithoutOldPrimary,
                ...newImages
            ];
        }
        // -----------------------------------------------------------------

        // ... (Logic cập nhật category giữ nguyên)
        if (updateProductDto.category) {
            const categoryExists = await this.categoryModel.findById(updateProductDto.category);
            if (!categoryExists) {
                throw new NotFoundException(`Danh mục với ID "${updateProductDto.category}" không tồn tại.`);
            }
            updateData.category_id = updateProductDto.category;
            delete updateData.category;
        }

        const updatedProduct = await this.productModel.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true, useFindAndModify: false },
        );

        if (!updatedProduct) {
            throw new NotFoundException(`Sản phẩm với ID "${id}" không tồn tại`);
        }

        return updatedProduct;
    }

    async remove(id: string): Promise<{ deleted: boolean }> {
        const product = await this.findOne(id);

        // Xóa ảnh trên Cloudinary trước khi xóa trong DB
        if (product.cloudinary_id) {
            await this.deleteImageFromCloudinary(product.cloudinary_id);
        }

        const result = await this.productModel.findByIdAndDelete(id);
        if (!result) {
            throw new NotFoundException(`Sản phẩm với ID "${id}" không tồn tại`);
        }
        return { deleted: true };
    }

    async searchProducts(query: string): Promise<Product[]> {
        return this.productModel
            .find({
                $or: [
                    { name: { $regex: query, $options: 'i' } },
                    { description: { $regex: query, $options: 'i' } },
                ],
            })
            .populate('category_id')
            .exec();
    }

    // ✅ Hàm này đã được sửa
    async addImageToProduct(id: string, file: Express.Multer.File): Promise<Product> {
        const product = await this.findOne(id);

        // Kiểm tra file có tồn tại không
        if (!file) {
            throw new BadRequestException('File ảnh là bắt buộc.');
        }

        // Upload image to Cloudinary
        // ✅ Truyền slug của sản phẩm vào
        const uploadResult = await this.uploadImageToCloudinary(file, product.slug);

        // Add image to product's images array
        product.images = product.images || [];
        product.images.push({
            url: uploadResult.secure_url,
            cloudinaryId: uploadResult.public_id,
        });

        return product.save();
    }

    // Các hàm helper
    private async uploadImageToCloudinary(
        file: Express.Multer.File,
        productSlug: string,
    ): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            // Tạo một tên duy nhất cho ảnh bằng slug và UUID
            const fileName = `${productSlug}-${uuidv4()}`;

            const upload = cloudinary.uploader.upload_stream(
                {
                    folder: 'products', // Lưu vào folder 'products' trên Cloudinary
                    public_id: fileName, // Đặt tên cho file trên Cloudinary
                },
                (error, result) => {
                    if (error) {
                        // Nếu có lỗi, trả về lỗi
                        return reject(error);
                    }
                    if (result) {
                        // Nếu thành công, trả về đối tượng kết quả
                        resolve(result);
                    } else {
                        // Xử lý trường hợp không có lỗi nhưng cũng không có kết quả
                        reject(new Error('Cloudinary upload failed without providing an error.'));
                    }
                },
            );
            upload.end(file.buffer);
        });
    }


    private async deleteImageFromCloudinary(publicId: string): Promise<any> {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (error, result) => {
                if (error) return reject(error);
                resolve(result);
            });
        });
    }
}