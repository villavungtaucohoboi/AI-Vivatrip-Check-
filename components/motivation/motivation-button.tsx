"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Hộp nội dung chỉ tải khi bấm → trang tìm kiếm mở nhẹ hơn
const MotivationModal = dynamic(() => import("@/components/motivation/motivation-modal").then((m) => m.MotivationModal), { ssr: false });

export function MotivationButton() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  return (
    <>
      <button
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-teal/20 bg-teal-light px-3.5 text-[12.5px] font-bold text-teal-dark transition-shadow hover:shadow-md"
        title="Khi áp lực nhất, bấm vào đây — dành 15 giây cho chính mình"
      >
        ❤️ <span className="sm:hidden">Xả áp lực</span>
        <span className="hidden sm:inline">Khi áp lực nhất, bấm vào đây</span>
      </button>

      {used && <MotivationModal open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
