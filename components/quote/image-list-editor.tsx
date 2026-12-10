"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import { thumbOf } from "@/lib/img-url";
import { fieldCls } from "@/components/quote/fields";
import { cn } from "@/lib/utils";

/** Danh sách ảnh (ảnh đầu = ảnh bìa): xoá, đổi thứ tự, đặt làm bìa, dán link; tuỳ chọn tải ảnh lên R2 (chỉ Admin). */
export function ImageListEditor({
  images,
  onChange,
  max = 12,
  upload,
  coverLabel = "Bìa",
}: {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
  /** Có → hiện nút tải ảnh từ máy (Admin) */
  upload?: (files: File[]) => Promise<string[]>;
  coverLabel?: string;
}) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const n = [...images];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  const add = (list: string[]) => onChange([...new Set([...images, ...list.filter((u) => /^https?:\/\//i.test(u))])].slice(0, max));
  const btn = "flex h-6 w-6 items-center justify-center rounded-md bg-black/55 text-white hover:bg-black/75";

  return (
    <div className="space-y-2">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((u, i) => (
            <div key={u} className="group relative h-20 w-28 overflow-hidden rounded-lg border border-border bg-paper-dim">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbOf(u)} alt="" loading="lazy" className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-teal px-1 text-[10px] font-bold text-white">{coverLabel}</span>}
              <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
                <span className="flex gap-1">
                  <button type="button" className={btn} onClick={() => move(i, -1)} aria-label="Sang trái" title="Sang trái">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className={btn} onClick={() => move(i, 1)} aria-label="Sang phải" title="Sang phải">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {i > 0 && (
                    <button type="button" className={btn} onClick={() => onChange([u, ...images.filter((x) => x !== u)])} aria-label="Đặt làm ảnh bìa" title="Đặt làm ảnh bìa">
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
                <button type="button" className={cn(btn, "bg-danger/80")} onClick={() => onChange(images.filter((x) => x !== u))} aria-label="Bỏ ảnh" title="Bỏ ảnh">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {images.length < max && (
        <div className="flex flex-wrap gap-1.5">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(url.split(/\s+/));
                setUrl("");
              }
            }}
            placeholder="Dán link ảnh https://… rồi Enter"
            className={cn(fieldCls, "min-w-0 flex-1")}
          />
          <button
            type="button"
            onClick={() => {
              add(url.split(/\s+/));
              setUrl("");
            }}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-white px-2.5 text-[12.5px] font-bold"
          >
            <Plus className="h-4 w-4" /> Thêm
          </button>
          {upload && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-teal px-2.5 text-[12.5px] font-bold text-white disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Tải ảnh lên
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={async (e) => {
                  const files = [...(e.target.files ?? [])].slice(0, max - images.length);
                  e.target.value = "";
                  if (!files.length) return;
                  setBusy(true);
                  try {
                    add(await upload(files));
                    toast.success(`Đã tải ${files.length} ảnh`);
                  } catch (err) {
                    toast.error(err instanceof Error ? err.message : "Tải ảnh lỗi");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
