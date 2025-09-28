// src/app/admin/products/page.tsx
"use client";
import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { listProducts, createProduct, deleteProduct, updateProduct, Product } from "@/app/api/products";
import { listCategories, Category } from "@/app/api/categories";

export default function AdminProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // State cho các trường của form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number | undefined>(undefined);
  const [isFeatured, setIsFeatured] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [file, setFile] = useState<File | null>(null);

  function getToken() {
    return document.cookie
      .split("; ")
      .find((c) => c.startsWith("admin_token="))
      ?.split("=")[1] || null;
  }

  async function refreshProducts() {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const data = await listProducts(token);
      setItems(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    try {
      const token = getToken();
      const cats = await listCategories(token);
      setCategories(cats);
    } catch (e) {
      setError("Không thể tải danh mục: " + (e as Error).message);
    }
  }
  
  useEffect(() => {
    refreshProducts();
    fetchCategories();
  }, []);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  }

  // Submit: tạo/cập nhật sản phẩm. Tạo luôn gửi multipart với 'payload' + 'file'
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const token = getToken();

    const payload = {
      name,
      slug,
      description: description || undefined,
      price,
      stock,
      isFeatured,
      category_id: categoryId,
    };

    try {
      if (editingProductId) {
        // Cập nhật: nếu có file => multipart, nếu không => JSON
        if (file) {
          const form = new FormData();
          form.append("payload", JSON.stringify(payload));
          form.append("file", file);
          await updateProduct(editingProductId, form, token);
        } else {
          await updateProduct(editingProductId, payload as any, token);
        }
      } else {
        if (!file) {
          setError("Vui lòng chọn ảnh đại diện cho sản phẩm.");
          return;
        }
        const form = new FormData();
        form.append("payload", JSON.stringify(payload));
        form.append("file", file);
        await createProduct(form, token);
      }

      resetForm();
      refreshProducts();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;
    try {
      const token = getToken();
      await deleteProduct(id, token);
      refreshProducts();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function startEdit(product: Product) {
    setEditingProductId(product._id);
    setName(product.name);
    setSlug(product.slug);
    setDescription(product.description || "");
    setPrice(product.price);
    setStock(product.stock);
    setIsFeatured(!!product.isFeatured);
    setCategoryId(product.category_id || product.category || "");
    setFile(null);
  }

  function resetForm() {
    setEditingProductId(null);
    setName("");
    setSlug("");
    setDescription("");
    setPrice(0);
    setStock(undefined);
    setIsFeatured(false);
    setCategoryId("");
    setFile(null);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Products</h1>
      {error ? <p className="text-red-500 text-sm p-3 bg-red-100 rounded">{error}</p> : null}
      
      {/* Form tạo/cập nhật sản phẩm */}
      <form onSubmit={onSubmit} className="space-y-4 border p-4 rounded">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm">Tên sản phẩm</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm">Slug</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm">Mô tả</label>
            <textarea className="border rounded px-3 py-2 w-full bg-transparent" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="text-sm">Giá</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
          </div>
          <div>
            <label className="text-sm">Tồn kho</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" type="number" value={stock || ""} onChange={(e) => setStock(e.target.value ? Number(e.target.value) : undefined)} />
          </div>
          <div>
            <label className="text-sm">Danh mục</label>
            <select className="border rounded px-3 py-2 w-full bg-transparent" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value="">Chọn danh mục</option>
              {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
            </select>
          </div>
           <div>
            <label className="text-sm">Ảnh đại diện</label>
            <input className="border rounded p-2 w-full bg-transparent" type="file" onChange={handleFileChange} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} id="isFeatured" />
            <label htmlFor="isFeatured" className="text-sm">Sản phẩm nổi bật?</label>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="h-10 px-6 rounded bg-black text-white dark:bg-white dark:text-black" type="submit">
            {editingProductId ? "Cập nhật sản phẩm" : "Tạo sản phẩm"}
          </button>
          {editingProductId && (
            <button type="button" onClick={resetForm} className="h-10 px-6 rounded border">Hủy</button>
          )}
        </div>
      </form>

      {/* Bảng danh sách sản phẩm */}
      
      <div className="border rounded">
        <div className="grid grid-cols-[1fr_1fr_120px] p-3 border-b text-sm font-medium">
          <div>Tên sản phẩm</div>
          <div>Giá</div>
          <div className="text-right">Thao tác</div>
        </div>
        {loading ? (
          <div className="p-3 text-sm opacity-80">Đang tải...</div>
        ) : (
          items.map((p) => (
            <div key={p._id} className="grid grid-cols-[1fr_1fr_120px] p-3 border-b last:border-b-0 text-sm items-center">
              <div className="truncate">{p.name}</div>
              <div className="opacity-80">{Number(p.price).toLocaleString()} đ</div>
              <div className="text-right space-x-2">
                <button onClick={() => startEdit(p)} className="text-blue-600 hover:underline">Sửa</button>
                <button onClick={() => onDelete(p._id)} className="text-red-600 hover:underline">Xóa</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}