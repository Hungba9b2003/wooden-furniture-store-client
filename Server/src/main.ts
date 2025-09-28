// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  // Cấu hình ValidationPipe global
  app.useGlobalPipes(new ValidationPipe());

  // --- Cấu hình Swagger ---
  const config = new DocumentBuilder()
    .setTitle('E-commerce API') // Tên của API
    .setDescription('The documentation for E-commerce API') // Mô tả
    .setVersion('1.0') // Phiên bản
    .addTag('products') // Thêm tag để nhóm các API
    .addTag('categories')
    .addTag('auth')
    .addTag('users')
    .addTag('cart')
    .addTag('orders')
    .addTag('admin')
    .addBearerAuth() // Thêm JWT authentication
    .build();

  const document = SwaggerModule.createDocument(app, config);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Tự động loại bỏ các thuộc tính không có trong DTO
      transform: true, // Rất quan trọng: Kích hoạt tự động chuyển đổi kiểu dữ liệu
      transformOptions: {
        enableImplicitConversion: true, // Cho phép chuyển đổi ngầm các kiểu cơ bản
      },
    }),
  );
  // Cấu hình CORS
  app.enableCors({
    origin: 'http://localhost:8080', // Cho phép frontend của bạn truy cập
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // Cho phép gửi cookie và header Authorization
  });
  // URL để truy cập tài liệu Swagger, ví dụ: /api
  SwaggerModule.setup('api', app, document);
  // --- Kết thúc cấu hình Swagger ---
  app.setGlobalPrefix('api');
  await app.listen(3000);
}
bootstrap();