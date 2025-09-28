// src/app/api/products.ts

import { apiFetch } from "./client";

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock?: number;
  isFeatured?: boolean;
  // Backend yêu cầu category_id
  category_id?: string;
  // Giữ tương thích nếu API cũ trả về category
  category?: string;
}

export async function listProducts(token: string | null) {
  // Giả sử API endpoint để lấy sản phẩm cho admin là `/products`
  return apiFetch<Product[]>("/products", { token });
}

// ✅ CẬP NHẬT HÀM NÀY
// Tham số đầu vào phải là kiểu `FormData`
export async function createProduct(formData: FormData, token: string | null) {
  return apiFetch<Product>("/products", {
    method: "POST",
    body: formData, // Truyền trực tiếp FormData vào body
    token,
  });
}

export async function deleteProduct(id: string, token: string | null) {
  return apiFetch(`/products/${id}`, {
    method: "DELETE",
    token,
  });
}

// ✅ Thêm hàm cập nhật sản phẩm (ưu tiên FormData để hỗ trợ ảnh)
export async function updateProduct(id: string, body: FormData | Partial<Product>, token: string | null) {
  return apiFetch<Product>(`/products/${id}`, {
    method: "PUT",
    body,
    token,
  });
}