"use client";

import { Loader2, Send } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export interface ShareTourPdfProps {
  tourId: string;
  /** YYYY-MM-DD: PDF chỉ in giá ngày này; rỗng = các ngày còn chỗ */
  date: string;
  /** Tên tour gọn (đưa vào lời nhắn) */
  title: string;
  fileName: string;
  className?: string;
}

/**
 * Gửi FILE PDF lịch trình qua Zalo.
 * - Điện thoại: mở bảng chia sẻ của máy (chọn Zalo → chọn khách).
 * - Máy tính: tải file về + copy sẵn lời nhắn có link, mở Zalo rồi kéo file vào chat.
 * File do server in (app/api/lich-trinh/[id]/pdf), thường 0,5–2 MB.
 */
export function ShareTourPdf({ tourId, date, title, fileName, className }: ShareTourPdfProps) {
  const [state, setState] = useState<"idle" | "making" | "ready">("idle");
  const fileRef = useRef<File | null>(null);
  const qs = new URLSearchParams({ name: fileName, ...(date ? { d: date } : {}) });
  const pageUrl = () => `${window.location.origin}/lich-trinh/${tourId}${date ? `?d=${date}` : ""}`;
  const message = () => `VivaTrip gửi anh/chị lịch trình tour ${title}.\nXem online: ${pageUrl()}`;

  async function share(file: File) {
    const data = { files: [file], title, text: message() };
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // người dùng tự đóng bảng chia sẻ
        if ((e as Error).name === "NotAllowedError") {
          // iOS: tạo file lâu nên mất "lượt bấm" — bấm lần nữa để chia sẻ
          setState("ready");
          toast.info("File PDF đã sẵn sàng — bấm \"Gửi file Zalo\" lần nữa");
          return;
        }
      }
    }
    // Máy tính / trình duyệt không chia sẻ được file: tải về + copy lời nhắn
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    try {
      await navigator.clipboard.writeText(message());
      toast.success("Đã tải file PDF và copy lời nhắn — mở Zalo, dán lời nhắn rồi kéo file vào khung chat");
    } catch {
      toast.success("Đã tải file PDF — mở Zalo và kéo file vào khung chat");
    }
  }

  async function onClick() {
    if (state === "making") return;
    if (state === "ready" && fileRef.current) {
      setState("idle");
      return share(fileRef.current);
    }
    setState("making");
    try {
      const res = await fetch(`/api/lich-trinh/${tourId}/pdf?${qs}`);
      if (!res.ok) throw new Error(String(res.status));
      const file = new File([await res.blob()], `${fileName}.pdf`, { type: "application/pdf" });
      fileRef.current = file;
      setState("idle");
      await share(file);
    } catch {
      setState("idle");
      toast.error("Chưa tạo được file PDF — thử lại, hoặc dùng nút Tải PDF");
    }
  }

  return (
    <button type="button" onClick={onClick} disabled={state === "making"} className={className} title="Gửi file PDF lịch trình cho khách qua Zalo">
      {state === "making" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      {state === "making" ? "Đang tạo PDF…" : state === "ready" ? "Gửi file Zalo" : "Gửi PDF qua Zalo"}
    </button>
  );
}
