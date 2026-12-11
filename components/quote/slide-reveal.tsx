"use client";

import { useEffect, useRef } from "react";

// Hiệu ứng XUẤT HIỆN khi cuộn tới slide (mờ → rõ, trượt nhẹ lên). Chỉ là tăng cường:
//  - Không có JS / máy bật "giảm chuyển động" / khi in → nội dung hiện đủ ngay, không ẩn gì.
//  - Chỉ thêm lớp qs-anim vào bộ slide sau khi chạy được, rồi gắn qs-in cho từng phần tử .qs-rv khi lọt vào màn hình.
export function SlideReveal() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const deck = ref.current?.closest<HTMLElement>(".qs-deck");
    if (!deck || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...deck.querySelectorAll<HTMLElement>(".qs-rv")];
    // Phần đang nằm trong màn hình lúc tải → hiện luôn (không nháy)
    const vh = window.innerHeight;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.classList.add("qs-in");
    });
    deck.classList.add("qs-anim");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("qs-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach((el) => !el.classList.contains("qs-in") && io.observe(el));
    // Slide thêm sau (VD đang sửa báo giá) → hiện ngay, không bao giờ bị ẩn
    const known = new Set(items);
    const mo = new MutationObserver(() => {
      deck.querySelectorAll<HTMLElement>(".qs-rv").forEach((el) => {
        if (!known.has(el)) {
          known.add(el);
          el.classList.add("qs-in");
        }
      });
    });
    mo.observe(deck, { childList: true, subtree: true });
    // In / Tải PDF: hiện hết trước khi in
    const showAll = () => items.forEach((el) => el.classList.add("qs-in"));
    window.addEventListener("beforeprint", showAll);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("beforeprint", showAll);
      deck.classList.remove("qs-anim");
    };
  }, []);
  return <span ref={ref} hidden />;
}
