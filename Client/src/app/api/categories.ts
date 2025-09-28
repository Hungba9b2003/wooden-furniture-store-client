// src/app/api/categories.ts

import { apiFetch } from "./client";

// Định nghĩa kiểu dữ liệu cho Category
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  parent_category_id?: string;
  // Thêm các trường khác nếu cần, ví dụ: parentCategory object sau khi populate
}

// Định nghĩa kiểu dữ liệu cho việc tạo Category
export type CreateCategoryPayload = Omit<Category, '_id'>;

// Hàm lấy danh sách danh mục
export async function listCategories(token: string | null) {
  return apiFetch<Category[]>("/categories", { token });
}

// Hàm tạo danh mục
export async function createCategory(data: Partial<CreateCategoryPayload>, token: string | null) {
  console.log("Creating category with data:", data);
  return apiFetch<Category>("/categories", {
    method: "POST",
    body: data,
    token,
  });
}

// Hàm cập nhật danh mục
export async function updateCategory(id: string, data: Partial<CreateCategoryPayload>, token: string | null) {
  return apiFetch<Category>(`/categories/${id}`, {
    method: "PATCH",
    body: data,
    token,
  });
}

// Hàm xóa danh mục
export async function deleteCategory(id: string, token: string | null) {
  return apiFetch(`/categories/${id}`, {
    method: "DELETE",
    token,
  });
}