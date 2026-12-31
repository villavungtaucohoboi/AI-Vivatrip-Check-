"use client";

import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { STATUS, describeDate, todayVN, type DepStatus, type EuropaInfo } from "@/lib/europa-tour-core";

const dots = (s: string) => s.replace(/\D/g, "").replace(/^0+/, "").replace(/\B(?=(\d{3})+$)/g, ".");
const show = (n: number | null) => (n ? dots(String(n)) : "");
const num = (s: string) => Number(s.replace(/\D/g, "")) || null;
type Row = { id: number; date: string; price: string; status: DepStatus };
const PRICES = [["std", "Tiêu chuẩn"], ["street", "Ban công hướng phố"], ["sea", "Ban công hướng biển"]] as const;

export function EuropaTourForm({ start }: { start: EuropaInfo }) {
  const next = useRef(start.departures.length);
  const [prices, setPrices] = useState({ std: show(start.std), street: show(start.street), sea: show(start.sea) });
  const [rows, setRows] = useState<Row[]>(start.departures.map((d, id) => ({ id, date: d.date, price: show(d.price), status: d.status })));
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const today = todayVN();
  const edit = (id: number, x: Partial<Row>) => {
    setRows((l) => l.map((r) => (r.id === id ? { ...r, ...x } : r)));
    setDirty(true);
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { std: num(prices.std), street: num(prices.street), sea: num(prices.sea), departures: rows.map((r) => ({ date: r.date, price: num(r.price), status: r.status })) };
      const res = await fetch("/api/admin/europa-tour", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Không lưu được, thử lại giúp mình.");
      setRows((l) => [...l].sort((a, b) => a.date.localeCompare(b.date)));
      setDirty(false);
      toast.success("Đã lưu. Trang khách đã đổi.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mt-5 grid gap-5">
      <fieldset className="rounded-2xl border border-border bg-white p-5">
        <legend className="sr-only">Ngày khởi hành</legend>
        <h2 className="text-lg font-bold text-ink">Ngày khởi hành</h2>
        <p className="mt-0.5 text-sm text-ink-muted">Ngày bay từ TP.HCM. Ngày đã qua tự ẩn khỏi trang khách.</p>
        <ul className="mt-4 grid gap-3">
          {rows.map((r, i) => {
            const t = r.date ? describeDate(r.date) : null;
            return (
              <li key={r.id} data-row className="grid gap-3 rounded-xl border border-border p-3 grid-cols-2 items-end sm:grid-cols-[1fr_1fr_1fr_auto]">
                <div className="grid min-w-0 grid-cols-1 gap-1.5"><Label htmlFor={`d${r.id}`}>Ngày đi {i + 1}</Label><Input id={`d${r.id}`} type="date" required className="min-w-0 px-2 sm:px-3" value={r.date} onChange={(e) => edit(r.id, { date: e.target.value })} /></div>
                <div className="grid min-w-0 grid-cols-1 gap-1.5"><Label htmlFor={`p${r.id}`}>Giá tiêu chuẩn riêng</Label><Input id={`p${r.id}`} inputMode="numeric" className="min-w-0 px-2.5 sm:px-3" autoComplete="off" placeholder="Giá chung" value={r.price} onChange={(e) => edit(r.id, { price: dots(e.target.value) })} /></div>
                <div className="grid min-w-0 grid-cols-1 gap-1.5"><Label htmlFor={`s${r.id}`}>Tình trạng</Label>
                  <select id={`s${r.id}`} value={r.status} onChange={(e) => edit(r.id, { status: e.target.value as DepStatus })} className="h-11 w-full rounded-lg border border-border bg-white px-2 text-sm text-ink sm:px-3">
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select></div>
                <Button type="button" variant="outline" className="justify-self-end" aria-label={`Xoá ngày đi ${i + 1}`} onClick={() => { setRows((l) => l.filter((x) => x.id !== r.id)); setDirty(true); }}><Trash2 className="h-4 w-4" /></Button>
                {t && <p className="text-[13px] col-span-2 text-ink-muted sm:col-span-4">{t.dow}, {t.go}. Về {t.back}.{r.date < today && <b className="text-danger"> Đã qua, khách không thấy.</b>}</p>}
              </li>
            );
          })}
          {!rows.length && <li className="rounded-xl bg-sand-light px-4 py-3 text-sm text-ink">Chưa có ngày nào. Trang khách đang ghi “Khởi hành theo lịch tàu”.</li>}
        </ul>
        <Button type="button" variant="outline" className="mt-3" onClick={() => { const id = next.current++; setRows((l) => [...l, { id, date: "", price: "", status: "hoi" }]); setDirty(true); }}><Plus className="h-4 w-4" /> Thêm ngày đi</Button>
      </fieldset>
      <fieldset className="rounded-2xl border border-border bg-white p-5">
        <legend className="sr-only">Giá mỗi khách</legend>
        <h2 className="text-lg font-bold text-ink">Giá chung mỗi khách (đồng)</h2>
        <p className="mt-0.5 text-sm text-ink-muted">Chỉ nhập giá bán. Để trống thì trang khách hiện “Liên hệ”.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {PRICES.map(([k, t]) => <div key={k} className="grid gap-1.5"><Label htmlFor={k}>{t}</Label><Input id={k} inputMode="numeric" autoComplete="off" placeholder="Liên hệ" value={prices[k]} onChange={(e) => { setPrices((p) => ({ ...p, [k]: dots(e.target.value) })); setDirty(true); }} /></div>)}
        </div>
      </fieldset>
      <div className="sticky bottom-20 flex items-center gap-3 rounded-2xl border border-border bg-white p-3 shadow-card">
        <Button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</Button>
        <span className="text-sm text-ink-muted">{dirty ? "Có thay đổi chưa lưu" : "Đang khớp với trang khách"}</span>
      </div>
    </form>
  );
}
