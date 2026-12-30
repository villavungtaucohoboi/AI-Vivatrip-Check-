"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SoloInfo } from "@/lib/solo-tour-core";

const dots = (s: string) => s.replace(/\D/g, "").replace(/^0+/, "").replace(/\B(?=(\d{3})+$)/g, ".");

export function SoloTourForm({ start }: { start: SoloInfo }) {
  const [price, setPrice] = useState(start.price ? dots(String(start.price)) : "");
  const [dates, setDates] = useState(start.dates);
  const [guests, setGuests] = useState(start.guests);
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const n = Number(price.replace(/\D/g, ""));
      const res = await fetch("/api/admin/solo-tour", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ price: n || null, dates, guests }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Không lưu được, thử lại giúp mình.");
      toast.success("Đã lưu. Trang khách đã đổi.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mt-5 grid gap-4 rounded-2xl border border-border bg-white p-5">
      <div className="grid gap-1.5"><Label htmlFor="st-price">Giá mỗi khách (đồng)</Label><Input id="st-price" inputMode="numeric" autoComplete="off" value={price} onChange={(e) => setPrice(dots(e.target.value))} placeholder="Để trống thì trang khách hiện “Liên hệ”" /></div>
      <div className="grid gap-1.5"><Label htmlFor="st-dates">Ngày đi</Label><Input id="st-dates" maxLength={60} autoComplete="off" value={dates} onChange={(e) => setDates(e.target.value)} placeholder="Chưa chốt" /></div>
      <div className="grid gap-1.5"><Label htmlFor="st-guests">Số khách</Label><Input id="st-guests" maxLength={60} autoComplete="off" value={guests} onChange={(e) => setGuests(e.target.value)} placeholder="Chưa chốt" /></div>
      <Button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</Button>
    </form>
  );
}
