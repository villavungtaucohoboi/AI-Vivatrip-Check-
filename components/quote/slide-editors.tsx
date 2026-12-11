"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Calculator, Images, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { applyProfit, optionMargin } from "@/lib/quote-profit";
import { emptyDay, type QuoteDay, type QuoteInput, type QuoteOption, type QuoteProfit } from "@/lib/quote-types";
import { vnd } from "@/lib/tour-utils";
import { Field, NumIn, TextIn, fieldCls } from "@/components/quote/fields";
import { ImageListEditor } from "@/components/quote/image-list-editor";
import { cn } from "@/lib/utils";

const tb = "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-[12.5px] font-bold text-ink hover:border-teal";
const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-ink-muted";

const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/** Tạo khung lịch trình theo ngày đi – ngày về (báo giá cũ muốn chuyển sang bản slide) */
export function daysFromDates(from: string | null, to: string | null): QuoteDay[] {
  if (!from) return [emptyDay(1)];
  const n = to ? Math.max(0, Math.min(14, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000))) : 0;
  return Array.from({ length: n + 1 }, (_, i) => emptyDay(i + 1, addDays(from, i)));
}

// ------------------------------------------------------------------ lịch trình

export function ItineraryEditor({ days, onChange, from, to }: { days: QuoteDay[] | undefined; onChange: (d: QuoteDay[] | undefined) => void; from: string | null; to: string | null }) {
  if (!days?.length)
    return (
      <div className="rounded-xl border border-dashed border-border p-4 text-center">
        <p className="mb-2 text-[13px] text-ink-muted">Chưa có lịch trình theo ngày — báo giá đang ở dạng bảng A4. Thêm lịch trình / ảnh để gửi khách bản trình chiếu (slide) đẹp hơn.</p>
        <button type="button" className={tb} onClick={() => onChange(daysFromDates(from, to))}>
          <Plus className="h-4 w-4" /> Tạo lịch trình theo ngày
        </button>
      </div>
    );
  const set = (id: string, p: Partial<QuoteDay>) => onChange(days.map((d) => (d.id === id ? { ...d, ...p } : d)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= days.length) return;
    const n = [...days];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="space-y-3">
      {days.map((d, i) => (
        <div key={d.id} className="rounded-xl border border-border bg-white p-3">
          <div className="mb-2 flex items-center gap-1.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal text-[12px] font-bold text-white">{i + 1}</span>
            <TextIn value={d.title} onChange={(v) => set(d.id, { title: v })} placeholder={`Ngày ${i + 1}: …`} className="font-semibold" />
            <input type="date" value={d.date ?? ""} onChange={(e) => set(d.id, { date: e.target.value || null })} className={cn(fieldCls, "w-[150px] shrink-0")} aria-label="Ngày" />
            <button type="button" className={iconBtn} onClick={() => move(i, -1)} aria-label="Lên" title="Lên">
              <ArrowUp className="h-4 w-4" />
            </button>
            <button type="button" className={iconBtn} onClick={() => move(i, 1)} aria-label="Xuống" title="Xuống">
              <ArrowDown className="h-4 w-4" />
            </button>
            <button type="button" className={cn(iconBtn, "text-danger")} onClick={() => onChange(days.filter((x) => x.id !== d.id))} aria-label="Xoá ngày" title="Xoá ngày">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(["morning", "afternoon", "evening"] as const).map((k) => (
              <Field key={k} label={{ morning: "Sáng", afternoon: "Chiều", evening: "Tối" }[k]}>
                <textarea value={d[k]} onChange={(e) => set(d.id, { [k]: e.target.value })} rows={3} className={cn(fieldCls, "h-auto py-1.5 text-[13px]")} />
              </Field>
            ))}
            <Field label="Bữa ăn">
              <TextIn value={d.meals} onChange={(v) => set(d.id, { meals: v })} placeholder="VD: Trưa, Tối (BBQ)" />
            </Field>
            <Field label="Điểm tham quan (cách nhau dấu phẩy)" className="sm:col-span-2">
              <TextIn
                value={d.places.join(", ")}
                onChange={(v) => set(d.id, { places: v.split(",").map((x) => x.trim()).filter(Boolean) })}
                placeholder="VD: Vườn Quốc gia Ba Vì, Đền Thượng"
              />
            </Field>
          </div>
          <p className="mb-1 mt-2 text-[11.5px] font-semibold text-ink-muted">Ảnh của ngày (tối đa 6 — ảnh đầu hiện lớn)</p>
          <ImageListEditor images={d.images} onChange={(images) => set(d.id, { images })} max={6} coverLabel="Lớn" aiSubject={d.places.join(", ") || d.title} aiFolder="quote-day" />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={tb} onClick={() => onChange([...days, emptyDay(days.length + 1, days.at(-1)?.date ? addDays(days.at(-1)!.date!, 1) : null)])}>
          <Plus className="h-4 w-4" /> Thêm ngày
        </button>
        <button type="button" className={cn(tb, "text-danger")} onClick={() => confirm("Bỏ toàn bộ lịch trình theo ngày?") && onChange([])}>
          <Trash2 className="h-4 w-4" /> Bỏ lịch trình
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ ảnh phương án

export function GalleryEditor({ option, onChange }: { option: QuoteOption; onChange: (o: QuoteOption) => void }) {
  const [busy, setBusy] = useState(false);
  const gallery = option.gallery ?? [];
  async function pull() {
    if (!option.product_id) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/quotes/images?product=${encodeURIComponent(option.product_id)}&max=8`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Không lấy được ảnh");
      const imgs = [...new Set([...gallery, ...(d.images as string[])])].slice(0, 12);
      onChange({ ...option, gallery: imgs, image_url: option.image_url || imgs[0] || "" });
      toast.success(`Đã lấy ${(d.images as string[]).length} ảnh từ kho`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rounded-xl border border-border bg-paper p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-[12px] font-extrabold uppercase tracking-wider text-ink-muted">Ảnh slide của phương án</p>
        {option.product_id && (
          <button type="button" className={cn(tb, "ml-auto h-8")} onClick={pull} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Images className="h-4 w-4" />} Lấy ảnh từ kho
          </button>
        )}
      </div>
      <ImageListEditor images={gallery} onChange={(g) => onChange({ ...option, gallery: g, image_url: g[0] ?? option.image_url })} max={12} />
    </div>
  );
}

// ------------------------------------------------------------------ danh sách chữ (đã gồm / chưa gồm)

export function StringListEditor({ items, onChange, placeholder }: { items: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div className="space-y-1.5">
      {items.map((n, i) => (
        <div key={i} className="flex gap-1.5">
          <TextIn value={n} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} placeholder={placeholder} />
          <button type="button" className={cn(iconBtn, "h-9 w-9 text-danger")} onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label="Xoá dòng" title="Xoá dòng">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" className={tb} onClick={() => onChange([...items, ""])}>
        <Plus className="h-4 w-4" /> Thêm dòng
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ lợi nhuận (chỉ sale thấy)

export function ProfitBox({ q, update }: { q: QuoteInput; update: (p: Partial<QuoteInput> | ((cur: QuoteInput) => Partial<QuoteInput>)) => void }) {
  const profit: QuoteProfit = q.profit ?? { mode: "pct", value: 0 };
  const pax = q.program.pax_count;
  const hasCost = q.options.some((o) => o.items.some((it) => it.cost_price != null));
  const setProfit = (p: Partial<QuoteProfit>) => update({ profit: { ...profit, ...p } });
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-ink-muted">
        Giá bán mỗi dòng = <b>giá thu về</b> × hệ số lợi nhuận (làm tròn lên nghìn). Khách <b>không</b> thấy giá thu về và lợi nhuận. Dòng tự nhập (không có giá thu về) giữ nguyên đơn giá.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex gap-1">
          {(["pct", "per_pax"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setProfit({ mode: m })} className={cn("h-9 rounded-lg px-3 text-[12.5px] font-bold", profit.mode === m ? "bg-teal text-white" : "border border-border bg-white text-ink")}>
              {m === "pct" ? "Theo %" : "Số tiền / khách"}
            </button>
          ))}
        </div>
        <Field label={profit.mode === "pct" ? "Lợi nhuận (%)" : "Lợi nhuận / khách (đ)"} className="w-44">
          <NumIn value={profit.value} onChange={(v) => setProfit({ value: v ?? 0 })} />
        </Field>
        <button
          type="button"
          disabled={!hasCost}
          title={hasCost ? "" : "Báo giá này không có giá thu về (soạn tay)"}
          onClick={() => {
            update((c) => ({ options: c.options.map((o) => applyProfit(o, c.profit ?? profit, c.program.pax_count)) }));
            toast.success("Đã tính lại giá bán theo lợi nhuận");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal px-3 text-[12.5px] font-bold text-white disabled:opacity-50"
        >
          <Calculator className="h-4 w-4" /> Áp lợi nhuận vào giá bán
        </button>
      </div>
      {hasCost && (
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] tabular-nums">
            <thead>
              <tr className="text-[10.5px] uppercase tracking-wider text-ink-muted">
                <th className="py-1 text-left font-bold">Phương án</th>
                <th className="py-1 text-right font-bold">Giá thu về</th>
                <th className="py-1 text-right font-bold">Giá bán (chưa VAT)</th>
                <th className="py-1 text-right font-bold">Lãi</th>
                <th className="py-1 text-right font-bold">Lãi / khách</th>
              </tr>
            </thead>
            <tbody>
              {q.options.map((o, i) => {
                const m = optionMargin(o, pax);
                return (
                  <tr key={o.id} className="border-t border-border">
                    <td className="py-1.5 pr-2">{o.name || `Phương án ${i + 1}`}</td>
                    <td className="py-1.5 text-right">{vnd(m.cost)}</td>
                    <td className="py-1.5 text-right">{vnd(m.revenue)}</td>
                    <td className={cn("py-1.5 text-right font-bold", m.profit < 0 ? "text-danger" : "text-emerald-700")}>{vnd(m.profit)}</td>
                    <td className="py-1.5 text-right">{m.perPax != null ? vnd(m.perPax) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {q.options.some((o) => optionMargin(o, pax).missingCost) && <p className="mt-1 text-[11.5px] text-ink-muted">Dòng không có giá thu về được tính lãi 0.</p>}
        </div>
      )}
    </div>
  );
}
