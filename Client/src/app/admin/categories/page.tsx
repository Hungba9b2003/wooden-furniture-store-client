// src/app/admin/categories/page.tsx
"use client";
import { useEffect, useState, FormEvent } from "react";
import { listCategories, createCategory, deleteCategory, updateCategory, Category, CreateCategoryPayload } from "@/app/api/categories";

// Helper function to generate a slug
const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
};

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // State cho các trường của form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [parentCategoryId, setParentCategoryId] = useState<string | undefined>(undefined);

  // Tự động tạo slug khi người dùng nhập tên
  useEffect(() => {
    setSlug(generateSlug(name));
  }, [name]);

  // Hàm helper để lấy token từ cookie
  function getToken() {
    return document.cookie
      .split("; ")
      .find((c) => c.startsWith("admin_token="))
      ?.split("=")[1] || null;
  }

  // Hàm tải lại danh sách danh mục
  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await listCategories(getToken());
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

  // Hàm xử lý khi submit form
  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const payload = {
      name,
      slug,
      description: description || undefined,
      parent_category_id: parentCategoryId || undefined,
    };

    try {
      await createCategory(payload, getToken());

      // Reset form
      setName("");
      setSlug("");
      setDescription("");
      setParentCategoryId(undefined);

      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // Hàm xóa danh mục
  async function onDelete(id: string) {
    if (!window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) return;
    try {
      await deleteCategory(id, getToken());
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function handleStartEdit(category: Category) {
    setEditingCategoryId(category._id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description || "");
    setParentCategoryId(category.parent_category_id || undefined);
  }

  // ✅ HÀM MỚI: Hủy chỉnh sửa
  function handleCancelEdit() {
    setEditingCategoryId(null);
    // Reset form
    setName("");
    setSlug("");
    setDescription("");
    setParentCategoryId(undefined);
  }

  // ✅ CẬP NHẬT: Xử lý cả Create và Update
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const payload: Partial<CreateCategoryPayload> = {
      name,
      slug,
      description: description || undefined,
      parent_category_id: parentCategoryId || undefined,
    };

    try {
      const token = getToken();
      if (editingCategoryId) {
        // Chế độ Update
        await updateCategory(editingCategoryId, payload, token);
      } else {
        // Chế độ Create
        await createCategory(payload, token);
      }
      
      handleCancelEdit(); // Reset form và trạng thái
      refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-6">
     <h1 className="text-2xl font-semibold">Categories</h1>
      {error ? <p className="text-red-500 text-sm p-3 bg-red-100 rounded">{error}</p> : null}

      {/* Form tạo danh mục */}
      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm">Tên danh mục</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm">Tên không dấu viết liền ( Slug )</label>
            <input className="border rounded px-3 py-2 w-full bg-transparent" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm">Mô tả</label>
            <textarea className="border rounded px-3 py-2 w-full bg-transparent" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="text-sm">Danh mục cha (Tùy chọn)</label>
            <select
              className="border rounded px-3 py-2 w-full bg-transparent"
              value={parentCategoryId || ""}
              onChange={(e) => setParentCategoryId(e.target.value || undefined)}
            >
              <option value="">Không có</option>
              {items.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
         <div className="flex gap-2">
            <button className="h-10 px-6 rounded bg-black text-white dark:bg-white dark:text-black" type="submit">
                {editingCategoryId ? "Cập nhật" : "Tạo danh mục"}
            </button>
            {/* ✅ Nút Hủy chỉ hiện khi đang sửa */}
            {editingCategoryId && (
                <button type="button" onClick={handleCancelEdit} className="h-10 px-6 rounded border">
                Hủy
                </button>
            )}
        </div>
      </form>

      {/* ✅ CẬP NHẬT: Bảng danh sách */}
      <div className="border rounded">
        <div className="grid grid-cols-[1fr_1fr_1fr_120px] p-3 border-b text-sm font-medium">
          <div>Tên danh mục</div>
          <div>Danh mục cha</div>
          <div>Mô tả</div>
          <div className="text-right">Thao tác</div>
        </div>
        {loading ? ( <div className="p-3">Đang tải...</div> ) : (
          items.map((c) => {
            const parent = items.find(p => p._id === c.parent_category_id);
            return (
              <div key={c._id} className="grid grid-cols-[1fr_1fr_1fr_120px] items-center p-3 border-b last:border-b-0 text-sm">
                <div>{c.name}</div>
                <div className="opacity-80">{parent ? parent.name : '—'}</div>
                <div className="opacity-80 truncate">{c.description || '—'}</div>
                <div className="text-right space-x-2">
                    {/* ✅ CẬP NHẬT: Nút Sửa gọi handleStartEdit */}
                    <button onClick={() => handleStartEdit(c)} className="text-blue-600 hover:underline">Sửa</button>
                    <button onClick={() => onDelete(c._id)} className="text-red-600 hover:underline">Xóa</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}