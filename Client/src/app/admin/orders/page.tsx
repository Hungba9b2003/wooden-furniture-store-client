"use client";
import { useEffect, useState } from "react";
import { listOrders, updateOrderStatus, Order } from "@/app/api/orders";

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function getToken() {
    return document.cookie
      .split("; ")
      .find((c) => c.startsWith("admin_token="))
      ?.split("=")[1] || null;
  }

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await listOrders(getToken());
      setItems(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onChangeStatus(id: string, status: string) {
    try {
      await updateOrderStatus(id, status, getToken());
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Orders</h1>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
      <div className="border rounded">
        <div className="grid grid-cols-[1fr_140px_200px] p-3 border-b text-sm font-medium">
          <div>Mã đơn</div>
          <div className="text-right">Tổng</div>
          <div className="text-right">Trạng thái</div>
        </div>
        {loading ? (
          <div className="p-3 text-sm opacity-80">Đang tải...</div>
        ) : (
          items.map((o) => (
            <div key={o._id} className="grid grid-cols-[1fr_140px_200px] p-3 border-b last:border-b-0 text-sm items-center">
              <div>{o._id}</div>
              <div className="text-right">{o.total?.toLocaleString()} đ</div>
              <div className="text-right">
                <select
                  className="border rounded px-2 py-1 bg-transparent"
                  value={o.status}
                  onChange={(e) => onChangeStatus(o._id, e.target.value)}
                >
                  <option value="pending">pending</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


