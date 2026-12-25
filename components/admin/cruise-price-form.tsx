"use client";

import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CruiseOption } from "@/lib/luxury-cruises";

const show = (n?: number) => (n ? new Intl.NumberFormat("vi-VN").format(n) : "");
const read = (s: string) => (s.replace(/\D/g, "") ? Number(s.replace(/\D/g, "")) : null);

/** Ô giá + ghi chú của 1 phương án (Admin) */
export function CruisePriceForm({ o }: { o: CruiseOption }) {
  const [rows, setRows] = useState(o.cabins.map((c) => ({ name: c.name, price: show(c.price), single: show(c.single) })));
  const [notes, setNotes] = useState(o.priceNotes.join("\n"));
  const [saving, setSaving] = useState(false);
  const set = (i: number, k: "price" | "single", v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: show(read(v) ?? undefined) } : x)));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const cabins = Object.fromEntries(rows.map((r) => [r.name, { price: read(r.price), single: read(r.single) }]));
    const res = await fetch("/api/admin/cruise-prices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: o.slug, cabins, priceNotes: notes.split("\n") }) }).catch(() => null);
    const r = await res?.json().catch(() => null);
    setSaving(false);
    if (!res?.ok || r?.error) return toast.error(r?.error ?? "Không lưu được, vui lòng thử lại");
    toast.success(`Đã lưu giá ${o.ship}. Trang khách đã đổi.`);
  }

  return (
    <form onSubmit={save} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg text-ink">{o.ship} · {o.dates}</h2>
          <p className="text-sm text-ink-muted">{o.name}</p>
        </div>
        <a href={`https://baogia.vivatrip.vn/tau-cao-cap/${o.slug}#gia`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-teal-dark">
          Xem trang <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="mt-4 space-y-4">
        {rows.map((r, i) => (
          <fieldset key={r.name} className="grid grid-cols-2 gap-3">
            <legend className="mb-1.5 text-sm font-semibold text-ink">{r.name}</legend>
            <label className="text-xs text-ink-muted">Giá 1 khách (đ)<Input inputMode="numeric" placeholder="Liên hệ" value={r.price} onChange={(e) => set(i, "price", e.target.value)} /></label>
            <label className="text-xs text-ink-muted">Phụ thu ở một mình (đ)<Input inputMode="numeric" placeholder="Không hiện" value={r.single} onChange={(e) => set(i, "single", e.target.value)} /></label>
          </fieldset>
        ))}
        <label className="block text-xs text-ink-muted">
          Ghi chú dưới bảng giá (mỗi dòng một ý)
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-base text-ink sm:text-sm" />
        </label>
      </div>
      <Button type="submit" className="mt-4" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}Lưu giá</Button>
    </form>
  );
}
