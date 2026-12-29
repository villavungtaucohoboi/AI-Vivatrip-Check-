"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";
import { toast } from "sonner";

/** Trình duyệt trong Zalo, Facebook… chặn tải file: mở thẳng PDF để khách xem và tự lưu */
const inApp = () => /Zalo|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);

/** Nút tải và chia sẻ PDF lịch trình. Điện thoại: mở bảng chia sẻ của máy với file PDF. Máy tính: chép link file. */
export function PdfButtons({ path, file }: { path: string; file: string }) {
  const [busy, setBusy] = useState<"" | "tai" | "gui">("");
  const [ready, setReady] = useState(false);
  const got = useRef<File | null>(null);

  /** File chỉ tạo 1 lần, bấm nút kia dùng lại luôn */
  async function make(which: "tai" | "gui") {
    if (got.current) return got.current;
    setBusy(which);
    try {
      const res = await fetch(path);
      if (!res.ok || !res.headers.get("content-type")?.includes("pdf")) throw new Error();
      return (got.current = new File([await res.blob()], `${file}.pdf`, { type: "application/pdf" }));
    } catch {
      toast.error("Chưa tạo được file PDF. Bạn thử lại giúp nhé.");
      return null;
    } finally {
      setBusy("");
    }
  }
  async function download() {
    const f = await make("tai");
    if (!f) return;
    if (inApp()) return window.location.assign(path);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    toast.success("Đã tải file PDF về máy.");
  }
  async function copy() {
    // Link không kèm mã phiên bản: người nhận luôn mở được file mới nhất
    const u = new URL(path.replace(/^\/lt/, window.location.hostname.startsWith("baogia.") ? "" : "/lt"), window.location.origin);
    u.searchParams.delete("v");
    try {
      await navigator.clipboard.writeText(u.href);
      toast.success("Đã chép link file PDF. Dán vào Zalo để gửi.");
    } catch {
      window.prompt("Chép link file PDF này để gửi:", u.href);
    }
  }
  async function share() {
    if (!window.matchMedia("(pointer: coarse)").matches || !navigator.canShare?.({ files: [new File([""], "a.pdf", { type: "application/pdf" })] })) return copy();
    const f = await make("gui");
    if (!f) return;
    setReady(false);
    try {
      await navigator.share({ files: [f], title: file });
    } catch (e) {
      const name = (e as Error).name;
      if (name === "AbortError") return;
      // iPhone: tạo file lâu nên máy bắt bấm thêm lần nữa
      if (name === "NotAllowedError") return setReady(true);
      return copy();
    }
  }
  const cls = "flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-bold disabled:opacity-70";
  return (
    <div className="flex flex-wrap gap-2.5" aria-live="polite">
      <button type="button" disabled={!!busy} onClick={download} className={`${cls} bg-gradient-to-r from-teal to-coral text-white`}>
        {busy === "tai" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />} {busy === "tai" ? "Đang tạo file" : "Tải PDF"}
      </button>
      <button type="button" disabled={!!busy} onClick={share} className={`${cls} bg-white text-sea`}>
        {busy === "gui" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />} {busy === "gui" ? "Đang tạo file" : ready ? "File đã xong, bấm để gửi" : "Chia sẻ"}
      </button>
    </div>
  );
}
