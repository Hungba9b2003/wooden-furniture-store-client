import { apiFetch } from "./client";

export type Order = {
  _id: string;
  status: string;
  total: number;
  items: Array<{ productId: string; quantity: number; price: number }>;
  createdAt?: string;
};

export async function listOrders(token?: string | null) {
  return apiFetch<Order[]>("/admin/orders", { token });
}

export async function updateOrderStatus(id: string, status: string, token?: string | null) {
  return apiFetch<Order>(`/admin/orders/${id}/status`, { method: "PUT", body: { status }, token });
}


