"use client";
import { FormEvent, useState } from "react";
import { login } from "@/app/api/auth";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { access_token } = await login(email, password);
      // Lưu vào cookie để middleware có thể đọc
      const maxAgeSeconds = 60 * 60 * 1000; // 100 giờ
      document.cookie = `admin_token=${access_token}; path=/; max-age=${maxAgeSeconds}`;
      window.location.href = "/admin";
    } catch (err) {
      setError((err as Error).message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Admin Login</h1>
        {error ? <p className="text-red-500 text-sm">{error}</p> : null}
        <div className="space-y-2">
          <label className="text-sm">Email</label>
          <input
            className="border rounded px-3 py-2 w-full bg-transparent"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm">Mật khẩu</label>
          <input
            className="border rounded px-3 py-2 w-full bg-transparent"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button
          disabled={loading}
          className="w-full h-10 rounded bg-black text-white dark:bg-white dark:text-black disabled:opacity-60"
          type="submit"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
    </div>
  );
}


