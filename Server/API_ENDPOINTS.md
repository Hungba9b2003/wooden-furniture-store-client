# E-commerce API Endpoints

## Authentication
- `POST /auth/register` - Đăng ký tài khoản mới
- `POST /auth/login` - Đăng nhập
- `POST /auth/forgot-password` - Quên mật khẩu

## User Profile (Yêu cầu JWT token)
- `GET /me` - Lấy thông tin user hiện tại
- `PUT /me` - Cập nhật thông tin user
- `GET /me/addresses` - Lấy danh sách địa chỉ
- `POST /me/addresses` - Thêm địa chỉ mới

## Products
- `GET /products` - Lấy danh sách tất cả sản phẩm
- `GET /products/{id}` - Lấy thông tin sản phẩm theo ID
- `POST /products` - Tạo sản phẩm mới (với upload ảnh)
- `PUT /products/{id}` - Cập nhật sản phẩm
- `DELETE /products/{id}` - Xóa sản phẩm
- `POST /products/{id}/images` - Thêm ảnh cho sản phẩm
- `GET /products/search?q=query` - Tìm kiếm sản phẩm

## Categories
- `GET /categories` - Lấy danh sách tất cả danh mục
- `GET /categories/{id}` - Lấy thông tin danh mục theo ID
- `POST /categories` - Tạo danh mục mới
- `PUT /categories/{id}` - Cập nhật danh mục
- `DELETE /categories/{id}` - Xóa danh mục

## Cart (Yêu cầu JWT token)
- `POST /cart` - Thêm sản phẩm vào giỏ hàng
- `GET /cart` - Lấy danh sách sản phẩm trong giỏ hàng
- `PUT /cart/{itemId}` - Cập nhật số lượng sản phẩm trong giỏ hàng
- `DELETE /cart/{itemId}` - Xóa sản phẩm khỏi giỏ hàng

## Orders (Yêu cầu JWT token)
- `POST /orders` - Tạo đơn hàng mới từ giỏ hàng
- `GET /orders` - Lấy danh sách đơn hàng của user
- `GET /orders/{id}` - Lấy chi tiết đơn hàng
- `PUT /orders/{id}/cancel` - Hủy đơn hàng

## Admin Orders (Yêu cầu JWT token)
- `GET /admin/orders` - Lấy tất cả đơn hàng (Admin)
- `PUT /admin/orders/{id}/status` - Cập nhật trạng thái đơn hàng (Admin)

## Cấu hình Environment Variables

Tạo file `.env` với các biến sau:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your-super-secret-jwt-key-here

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

## Cài đặt và chạy

1. Cài đặt dependencies:
```bash
npm install
```

2. Cấu hình biến môi trường trong file `.env`

3. Chạy ứng dụng:
```bash
npm run start:dev
```

4. Truy cập Swagger documentation tại: `http://localhost:3000/api`

## Authentication

Hầu hết các API yêu cầu JWT token. Để sử dụng:

1. Đăng ký/Đăng nhập để lấy token
2. Thêm token vào header: `Authorization: Bearer <your-token>`
