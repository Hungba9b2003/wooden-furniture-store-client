import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    HttpCode,
    HttpStatus,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
    Query, BadRequestException,
    UploadedFiles,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { CreateProductDto, CreateProductSwaggerDto } from './dto/create-product.dto';
import { UpdateProductDto, UpdateProductSwaggerDto } from './dto/update-product.dto';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
@ApiTags('products')
@Controller('products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Tạo một sản phẩm mới với nhiều ảnh' })
    @UseInterceptors(FilesInterceptor('files'))
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: CreateProductSwaggerDto })
    create(
        @Body() createProductDto: CreateProductDto,
        @UploadedFiles( // ✅ Sử dụng @UploadedFiles
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 }), // 5MB mỗi file
                    new FileTypeValidator({
                        fileType: '.(png|jpeg|jpg)',
                    }),],
            }),
        )
        files: Express.Multer.File[], // ✅ Kiểu dữ liệu là một mảng
    ) {
        // Kiểm tra số lượng file (tùy chọn)
        if (!files || files.length === 0) {
            throw new BadRequestException('Phải upload ít nhất một ảnh.');
        }
        return this.productsService.create(createProductDto, files);
    }

     @Patch(':id')
    @ApiOperation({ summary: 'Cập nhật một sản phẩm (bao gồm cả ảnh)' })
    @UseInterceptors(FilesInterceptor('files')) // ✅ Sửa thành FilesInterceptor và key là 'files'
    @ApiConsumes('multipart/form-data')
    @ApiBody({ type: UpdateProductSwaggerDto })
    update(
        @Param('id') id: string,
        @Body() updateProductDto: UpdateProductDto,
        @UploadedFiles( // ✅ Sửa thành @UploadedFiles
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 }),
                    new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' }),
                ],
                fileIsRequired: false,
            }),
        )
        files?: Express.Multer.File[], // ✅ Sửa thành mảng files
    ) {
        // ✅ Truyền mảng files vào service
        return this.productsService.update(id, updateProductDto, files);
    }

    @Get()
    @ApiOperation({ summary: 'Get a list of all products' })
    findAll() {
        return this.productsService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a single product by ID' })
    findOne(@Param('id') id: string) {
        return this.productsService.findOne(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a product' })
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string) {
        return this.productsService.remove(id);
    }

    @Get('search')
    @ApiOperation({ summary: 'Tìm kiếm sản phẩm' })
    search(@Query('q') query: string) {
        return this.productsService.searchProducts(query);
    }

    @Post(':id/images')
    @ApiOperation({ summary: 'Thêm ảnh cho sản phẩm' })
    @UseInterceptors(FileInterceptor('file'))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'Upload ảnh cho sản phẩm',
        type: 'multipart/form-data',
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    addImage(
        @Param('id') id: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5 }), // 5MB
                    new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        return this.productsService.addImageToProduct(id, file);
    }
}

