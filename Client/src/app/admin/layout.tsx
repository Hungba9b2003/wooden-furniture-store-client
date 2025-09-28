import Link from "next/link";
import { ReactNode } from "react";

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr]">
      <aside className="border-r border-black/10 dark:border-white/20 p-4 space-y-4">
        <div className="text-xl font-semibold">Admin</div>
        <nav className="flex flex-col gap-2 text-sm">
          <Link className="hover:underline" href="/admin">Dashboard</Link>
          <Link className="hover:underline" href="/admin/products">Products</Link>
          <Link className="hover:underline" href="/admin/categories">Categories</Link>
          <Link className="hover:underline" href="/admin/orders">Orders</Link>
        </nav>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  );
}


