"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

/** Link mở trang bằng trình duyệt (mạng yếu vẫn mở dần, không đứng im) và báo "Đang mở" ngay khi khách chạm */
export function OpenLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const off = () => setBusy(false);
    window.addEventListener("pageshow", off); // bấm quay lại thì bỏ chữ "Đang mở"
    return () => window.removeEventListener("pageshow", off);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 15_000);
    return () => clearTimeout(t);
  }, [busy]);
  return (
    <a href={href} className={className} onClick={(e) => !(e.metaKey || e.ctrlKey || e.shiftKey) && setBusy(true)}>
      {children}
      {busy && (
        <span role="status" className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-white/85 text-[15px] font-bold text-sea">
          <Loader2 className="h-5 w-5 animate-spin text-teal-dark" />Đang mở lịch trình
        </span>
      )}
    </a>
  );
}
