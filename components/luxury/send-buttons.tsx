"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import { ImageSheet } from "./image-sheet";
import { PdfButtons } from "./pdf-buttons";

/** Gửi lịch trình: ảnh là nút chính vì khách xem ngay trong Zalo, PDF cho ai cần file */
export function SendButtons({ base, q, file }: { base: string; q: string; file: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full flex-wrap gap-2.5 sm:w-auto" aria-live="polite">
      <button type="button" onClick={() => setOpen(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal to-coral px-5 text-[15px] font-bold text-white sm:w-auto">
        <Images className="h-5 w-5" /> Gửi bằng ảnh
      </button>
      <PdfButtons path={`${base}/pdf?${q}`} file={file} />
      {open && <ImageSheet path={`${base}/anh?${q}`} file={file} onClose={() => setOpen(false)} />}
    </div>
  );
}
