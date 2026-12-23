"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { formatVNDShort } from "@/lib/format";
import { PRODUCT_TYPE_LABEL, type ProductType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NameHit {
  id: string;
  product_name: string;
  type: ProductType;
  area: string;
  sub_region: string | null;
  thumbnail_url: string | null;
  price_weekday: number | null;
  /** cùng khách sạn ở nhiều đối tác (rẻ → đắt) */
  partners?: string[];
}

/**
 * MỘT ô tìm duy nhất:
 *  - Gõ tên căn / khách sạn → gợi ý hiện ngay bên dưới, bấm là mở thẳng.
 *  - Gõ nhu cầu ("Villa Phan Thiết 15 khách khoảng 10 triệu") rồi Enter / "Tìm" → tìm theo nhu cầu.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  onOpenFilters,
  activeFilterCount,
  nameScope,
  loading,
  hideFilterOnDesktop,
  placeholder = "Tên căn, nhu cầu khách…",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  /** Gợi ý theo tên trong nhóm nào */
  nameScope: "villa" | "resort";
  loading?: boolean;
  /** Trang đã có thanh lọc riêng trên máy tính → chỉ hiện nút lọc ở điện thoại */
  hideFilterOnDesktop?: boolean;
  placeholder?: string;
}) {
  const [hits, setHits] = useState<NameHit[]>([]);
  const [open, setOpen] = useState(false);
  const typed = useRef(false); // chỉ gợi ý khi người dùng đang GÕ (không bật khi khôi phục câu tìm cũ)
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const term = value.trim();
    if (!typed.current || term.length < 2) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/names?type=${nameScope}&q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { results?: NameHit[] };
        if (!typed.current) return; // đã bấm Tìm trong lúc chờ → thôi gợi ý
        setHits(data.results ?? []);
        setOpen(true);
      } catch {
        // bị huỷ do gõ tiếp / mất mạng — bỏ qua
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, nameScope]);

  useEffect(() => {
    function onDown(e: PointerEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const showHits = open && hits.length > 0 && value.trim().length >= 2;

  return (
    <div ref={boxRef} className="relative flex gap-2">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          typed.current = false;
          setOpen(false);
          inputRef.current?.blur(); // điện thoại: cất bàn phím để thấy kết quả
          onSubmit();
        }}
        className="flex min-w-0 flex-1 items-center gap-1 rounded-2xl border border-border bg-white p-1.5 shadow-card focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/20"
      >
        <Search className="ml-2 h-5 w-5 shrink-0 text-teal" />
        <input
          ref={inputRef}
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Tìm theo tên hoặc nhu cầu"
          value={value}
          onChange={(e) => {
            typed.current = true;
            onChange(e.target.value);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder={placeholder}
          className="h-11 w-full min-w-0 bg-transparent px-1.5 text-[15px] text-ink placeholder:text-ink-muted/80 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setHits([]);
              inputRef.current?.focus();
            }}
            className="flex h-10 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-paper-dim"
            aria-label="Xoá"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <Button type="submit" disabled={loading} className="shrink-0 px-4 font-bold sm:px-6">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tìm"}
        </Button>
      </form>

      <button
        type="button"
        onClick={onOpenFilters}
        aria-label="Bộ lọc"
        className={cn(
          "relative flex w-[58px] shrink-0 items-center justify-center gap-2 rounded-2xl border border-border bg-white text-sm font-semibold text-ink shadow-card hover:bg-paper-dim sm:w-auto sm:px-5",
          hideFilterOnDesktop && "lg:hidden"
        )}
      >
        <SlidersHorizontal className="h-5 w-5" />
        <span className="hidden sm:inline">Bộ lọc</span>
        {activeFilterCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal px-1 text-[11px] font-bold text-white sm:static">{activeFilterCount}</span>
        )}
      </button>

      {showHits && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[60vh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white p-1.5 shadow-float">
          <p className="px-2 pb-1 pt-0.5 text-[11px] font-bold text-ink-muted">Bấm để mở ngay</p>
          {hits.map((h) => (
            <Link key={h.id} href={`/products/${h.id}`} className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-paper-dim" onClick={() => setOpen(false)}>
              <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-paper-dim">
                <ProductImage src={h.thumbnail_url} thumb alt="" sizes="56px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-ink">{h.product_name}</p>
                <p className="flex items-center gap-1 truncate text-[12px] text-ink-muted">
                  <MapPin className="h-3 w-3 shrink-0 text-teal" />
                  {h.sub_region ? `${h.sub_region}, ${h.area}` : h.area}
                  {nameScope === "resort" && <span className="ml-1 rounded bg-paper-dim px-1 text-[10.5px]">{PRODUCT_TYPE_LABEL[h.type]}</span>}
                  {!!h.partners?.length && (
                    <span className="ml-1 truncate rounded bg-amber-50 px-1 text-[10.5px] font-semibold text-amber-800" title={h.partners.join(" · ")}>
                      🤝 {h.partners.length} đối tác · rẻ nhất {h.partners[0]}
                    </span>
                  )}
                </p>
              </div>
              {h.price_weekday != null && <span className="shrink-0 text-[12.5px] font-bold text-teal-dark">từ {formatVNDShort(h.price_weekday)}</span>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
