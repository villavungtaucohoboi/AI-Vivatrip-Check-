"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

/** Trang lỗi chung: báo dễ hiểu + nút thử lại (thay cho màn hình trắng / chữ tiếng Anh) */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <EmptyState icon={RefreshCw} title="Trang bị lỗi, chưa tải được" description="Thường do mạng chập chờn hoặc web vừa cập nhật bản mới. Bấm thử lại là được.">
        <div className="mt-4 flex gap-2">
          <Button onClick={() => reset()}>Thử lại</Button>
          <Button variant="outline" onClick={() => window.location.reload()}>Tải lại trang</Button>
        </div>
        {error.digest && <p className="mt-3 text-[11px] text-ink-muted">Mã lỗi: {error.digest}</p>}
      </EmptyState>
    </main>
  );
}
