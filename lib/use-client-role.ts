"use client";

import { useEffect, useState } from "react";
import type { UserRole } from "@/lib/types";

/**
 * Kiểm tra quyền Admin PHÍA TRÌNH DUYỆT thay vì đọc cookies() ngay trên
 * server — để trang /search và /products/[id] không bị Next.js coi là
 * "dynamic" (mất hết khả năng cache) chỉ vì phải biết ai đang xem là Admin
 * hay Sale. `initialRole` (mặc định "sale") vẫn hiện ngay lập tức, sau đó
 * nếu đúng là Admin thì tự cập nhật rất nhanh sau khi trang đã tải xong.
 */
// Nhiều component cùng hỏi (menu trên, menu dưới, trang…) → chỉ gọi /api/admin/session 1 lần mỗi lần tải trang
let pending: Promise<boolean> | null = null;
function isAdminOnce(): Promise<boolean> {
  pending ??= fetch("/api/admin/session")
    .then((res) => (res.ok ? res.json() : { isAdmin: false }))
    .then((data) => !!data.isAdmin)
    .catch(() => {
      pending = null; // lỗi mạng → lần sau hỏi lại
      return false;
    });
  return pending;
}

/** Gọi sau khi đăng nhập / đăng xuất Admin để lần sau hỏi lại */
export function resetClientRole() {
  pending = null;
}

export function useClientRole(initialRole: UserRole = "sale"): UserRole {
  const [role, setRole] = useState<UserRole>(initialRole);

  useEffect(() => {
    let cancelled = false;
    isAdminOnce().then((admin) => {
      if (!cancelled && admin) setRole("admin");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return role;
}
