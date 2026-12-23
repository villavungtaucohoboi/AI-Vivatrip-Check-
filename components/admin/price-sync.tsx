"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Building2, Check, ChevronDown, ExternalLink, Globe2, History, Link2, Loader2, Plus, RefreshCw, Sparkles, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { AiHotel, HotelCheck, PriceSource, SyncLog, TourCheck, TourResult } from "@/lib/price-sync/server";
import type { PriceChange } from "@/lib/price-sync/hotel";

/**
 * ĐỒNG BỘ BẢNG GIÁ ĐỐI TÁC: dán link Google Sheet 1 lần → bấm "Cập nhật" → web đọc bảng mới, so với giá đang lưu
 * → hiện giá cũ → giá mới → Admin bấm Áp dụng. Không tự sửa giá, luôn hoàn tác được.
 */
async function api<T>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch("/api/admin/price-sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || (r.status === 504 ? "Google / AI trả lời quá lâu — bấm thử lại." : "Có lỗi, thử lại."));
  return j as T;
}
const money = (n: number | null | undefined) => (n == null ? "—" : new Intl.NumberFormat("vi-VN").format(n));
const pct = (a: number, b: number) => (a > 0 ? (b / a - 1) * 100 : 0);
const BIG = 30;
const ago = (iso: string | null) => {
  if (!iso) return "chưa lần nào";
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return m < 1 ? "vừa xong" : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : new Date(iso).toLocaleDateString("vi-VN");
};
const dm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}${s.slice(0, 4) !== String(new Date().getFullYear()) ? `/${s.slice(2, 4)}` : ""}`;
const tabUrl = (s: PriceSource, gid: string) => `https://docs.google.com/spreadsheets/d/${s.sheet_id}/edit?gid=${gid}#gid=${gid}`;
const SLOT = { wd: "ngày thường", we: "cuối tuần", fri: "thứ 6" } as const;

function Delta({ a, b }: { a: number; b: number }) {
  const p = pct(a, b);
  const big = Math.abs(p) > BIG;
  return (
    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums", big ? "bg-danger text-white" : p > 0 ? "bg-hot-light text-hot" : "bg-emerald-50 text-emerald-700")}>
      {p > 0 ? "+" : ""}
      {p.toFixed(Math.abs(p) < 10 ? 1 : 0)}%
    </span>
  );
}

export function PriceSync() {
  const [sources, setSources] = useState<PriceSource[] | null>(null);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [del, setDel] = useState<PriceSource | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/price-sync");
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Không tải được danh sách.");
      setSources(j.sources);
      setLogs(j.logs);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Lỗi");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const undo = async (id: string) => {
    try {
      await api("undo", { logId: id });
      toast.success("Đã trả về giá cũ");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
  };

  const groups = [
    { kind: "tour" as const, title: "Tour nước ngoài", icon: Globe2 },
    { kind: "hotel" as const, title: "Khách sạn / Resort", icon: Building2 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Đồng bộ bảng giá đối tác</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] text-ink-muted">
            Bấm <b>Cập nhật</b>: web đọc bảng giá online mới nhất, so với giá đang lưu rồi hiện chỗ thay đổi. Giá chỉ được sửa khi bạn bấm <b>Áp dụng</b>, và luôn hoàn tác được.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-white" onClick={() => setShowLog((v) => !v)}>
            <History className="h-4 w-4" /> Lịch sử
          </Button>
          <Button onClick={() => setAdding((v) => !v)}>
            <Plus className="h-4 w-4" /> Thêm link
          </Button>
        </div>
      </div>

      {err && <p className="rounded-xl bg-amber-50 p-3 text-[13px] font-semibold text-amber-800">{err}</p>}
      {adding && <AddForm onDone={() => { setAdding(false); load(); }} />}

      {showLog && (
        <section className="rounded-2xl border border-border bg-white p-3">
          <h2 className="mb-2 text-[14px] font-bold text-ink">Các lần đã áp dụng</h2>
          {!logs.length && <p className="py-3 text-center text-[13px] text-ink-muted">Chưa có lần nào.</p>}
          <ul className="max-h-80 divide-y divide-border overflow-y-auto">
            {logs.map((l) => (
              <li key={l.id} className="flex items-center gap-2 py-2 text-[13px]">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{l.target_name ?? "—"}</p>
                  <p className="text-[12px] text-ink-muted">
                    {l.summary} · {ago(l.created_at)}
                  </p>
                </div>
                {l.undone_at ? (
                  <span className="text-[12px] text-ink-muted">Đã hoàn tác</span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => undo(l.id)}>
                    <Undo2 className="h-3.5 w-3.5" /> Hoàn tác
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!sources && !err && (
        <p className="flex items-center justify-center gap-2 py-10 text-[13px] text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải…
        </p>
      )}

      {sources &&
        groups.map(({ kind, title, icon: Icon }) => {
          const list = sources.filter((s) => s.kind === kind);
          return (
            <section key={kind}>
              <h2 className="mb-2 flex items-center gap-2 text-[15px] font-bold text-ink">
                <Icon className="h-4.5 w-4.5 text-teal" /> {title} <span className="font-medium text-ink-muted">({list.length} link)</span>
              </h2>
              <div className="space-y-2.5">
                {list.map((s) => (
                  <SourceCard key={s.id} s={s} open={open === s.id} onOpen={() => setOpen(open === s.id ? null : s.id)} onChanged={load} onDelete={() => setDel(s)} />
                ))}
                {!list.length && <p className="rounded-2xl border border-dashed border-border p-5 text-center text-[13px] text-ink-muted">Chưa có link nào — bấm “Thêm link”.</p>}
              </div>
            </section>
          );
        })}

      <ConfirmDialog
        open={!!del}
        onOpenChange={(v) => !v && setDel(null)}
        title={`Bỏ link của ${del?.partner ?? ""}?`}
        description="Chỉ bỏ link khỏi trang đồng bộ. Khách sạn, tour và giá đang có trên web giữ nguyên."
        confirmLabel="Bỏ link"
        onConfirm={async () => {
          if (!del) return;
          await api("remove", { sourceId: del.id }).catch((e) => toast.error(e.message));
          setDel(null);
          load();
        }}
      />
    </div>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const [kind, setKind] = useState<"hotel" | "tour">("hotel");
  const [partner, setPartner] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-3 rounded-2xl border-2 border-teal/40 bg-white p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const r = await api<{ linked: number; tabs: number }>("add", { kind, partner, url });
          toast.success(kind === "hotel" ? `Đọc được ${r.tabs} tab, tự gắn ${r.linked} khách sạn` : `Đọc được ${r.tabs} tab`);
          onDone();
        } catch (x) {
          toast.error(x instanceof Error ? x.message : "Lỗi");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="flex gap-1.5">
        {(["hotel", "tour"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={cn("h-10 rounded-xl px-4 text-[13px] font-bold", kind === k ? "bg-teal text-white" : "border border-border bg-white text-ink-muted")}>
            {k === "hotel" ? "Khách sạn / Resort" : "Tour nước ngoài"}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-[220px_1fr_auto]">
        <Input required placeholder="Tên đối tác (như trên web)" value={partner} onChange={(e) => setPartner(e.target.value)} />
        <Input required type="url" placeholder="Dán link Google Sheet bảng giá" value={url} onChange={(e) => setUrl(e.target.value)} />
        <Button type="submit" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Lưu link
        </Button>
      </div>
      <p className="text-[12px] text-ink-muted">File phải mở quyền “ai có link đều xem được”. Khách sạn được gắn vào đúng tab theo tên, tour theo link bảng giá đã lưu ở từng tour.</p>
    </form>
  );
}

function SourceCard({ s, open, onOpen, onChanged, onDelete }: { s: PriceSource; open: boolean; onOpen: () => void; onChanged: () => void; onDelete: () => void }) {
  const [busy, setBusy] = useState<{ done: number; all: number } | null>(null);
  const [hotels, setHotels] = useState<HotelCheck[] | null>(null);
  const [tours, setTours] = useState<TourResult | null>(null);

  async function run() {
    setHotels(null);
    setTours(null);
    setBusy({ done: 0, all: s.count });
    try {
      if (s.kind === "tour") {
        setTours(await api<TourResult>("check-tours", { sourceId: s.id }));
      } else {
        const { ids } = await api<{ ids: string[] }>("hotel-ids", { sourceId: s.id });
        setBusy({ done: 0, all: ids.length });
        const parts: string[][] = [];
        for (let i = 0; i < ids.length; i += 18) parts.push(ids.slice(i, i + 18));
        const all: HotelCheck[] = [];
        let k = 0;
        // 2 lượt chạy song song, mỗi lượt 18 khách sạn → thấy tiến độ, không bị quá giờ
        await Promise.all(
          [0, 1].map(async () => {
            while (k < parts.length) {
              const p = parts[k++];
              const r = await api<{ items: HotelCheck[] }>("check-hotels", { sourceId: s.id, ids: p });
              all.push(...r.items);
              setBusy({ done: all.length, all: ids.length });
            }
          })
        );
        all.sort((a, b) => a.name.localeCompare(b.name, "vi"));
        setHotels(all);
        const n = (x: HotelCheck["status"]) => all.filter((h) => h.status === x).length;
        await api("finish", { sourceId: s.id, result: { changed: n("price"), review: n("review"), same: n("same") + n("text"), error: n("error") } });
      }
      if (!open) onOpen();
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(null);
    }
  }

  const r = s.last_result;
  const has = hotels || tours;
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
      <div className="flex flex-wrap items-center gap-3 p-3 sm:p-3.5">
        <div className="min-w-0 flex-1 basis-52">
          <p className="truncate text-[15px] font-bold text-ink">
            {s.partner} {s.label && <span className="font-medium text-ink-muted">· {s.label}</span>}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-ink-muted">
            <span>{s.count} {s.kind === "hotel" ? "khách sạn" : "tour"}</span>
            <span>· Kiểm tra: {ago(s.last_checked_at)}</span>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-dark hover:underline">
              Mở bảng giá <ExternalLink className="h-3 w-3" />
            </a>
          </p>
          {r && !has && (
            <p className="mt-1 text-[12px] font-semibold text-ink">
              Lần trước: {r.changed ?? 0} đổi giá{r.review ? `, ${r.review} cần xem` : ""}
              {r.fresh ? `, ${r.fresh} chương trình mới` : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button onClick={run} disabled={!!busy} className="font-bold">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {busy ? (s.kind === "hotel" ? `Đang đọc ${busy.done}/${busy.all}` : "Đang đọc…") : "Cập nhật"}
          </Button>
          {has && (
            <Button variant="outline" size="icon" onClick={onOpen} aria-label={open ? "Thu gọn" : "Mở kết quả"}>
              <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Bỏ link">
            <Trash2 className="h-4 w-4 text-ink-muted" />
          </Button>
        </div>
      </div>
      {busy && s.kind === "hotel" && (
        <div className="h-1 bg-paper-dim">
          <div className="h-full bg-teal transition-all" style={{ width: `${busy.all ? (busy.done / busy.all) * 100 : 0}%` }} />
        </div>
      )}
      {open && hotels && <HotelResults s={s} items={hotels} onChanged={onChanged} />}
      {open && tours && <TourResults s={s} res={tours} onChanged={onChanged} />}
    </div>
  );
}

// ─────────────── KHÁCH SẠN ───────────────
function HotelResults({ s, items, onChanged }: { s: PriceSource; items: HotelCheck[]; onChanged: () => void }) {
  const price = items.filter((h) => h.status === "price" || (h.status === "review" && h.diff?.sure && h.diff.changes.length));
  const review = items.filter((h) => h.status === "review" && !price.includes(h));
  const error = items.filter((h) => h.status === "error");
  const ok = items.length - price.length - review.length - error.length;
  return (
    <div className="space-y-3 border-t border-border bg-paper/60 p-3">
      <p className="text-[13px] text-ink">
        <b className="text-emerald-700">{ok}</b> khách sạn không đổi giá · <b className="text-hot">{price.length}</b> có giá đổi · <b className="text-amber-700">{review.length}</b> bảng đổi cần đọc kỹ
        {error.length > 0 && <> · <b className="text-danger">{error.length}</b> lỗi</>}
      </p>
      {[...price, ...review].map((h) => (
        <HotelRow key={h.id} s={s} h={h} onChanged={onChanged} />
      ))}
      {error.map((h) => (
        <p key={h.id} className="rounded-xl bg-white p-2.5 text-[12.5px] text-danger">
          <b>{h.name}</b>: {h.error}
        </p>
      ))}
      {!price.length && !review.length && !error.length && <p className="rounded-xl bg-emerald-50 p-3 text-center text-[13px] font-semibold text-emerald-800">Giá trên web đang khớp với bảng giá mới nhất 👍</p>}
    </div>
  );
}

function HotelRow({ s, h, onChanged }: { s: PriceSource; h: HotelCheck; onChanged: () => void }) {
  const d = h.diff!;
  const sure = d.sure;
  const list = useMemo(() => (sure ? d.changes : []), [d, sure]);
  const key = (c: PriceChange) => `${c.rateId}|${c.periodKey}|${c.slot}`;
  const [on, setOn] = useState<Set<string>>(() => new Set(list.filter((c) => Math.abs(pct(c.old, c.new)) <= BIG).map(key)));
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"" | "apply" | "ai" | "ignore" | "applyAi">("");
  const [done, setDone] = useState("");
  const [ai, setAi] = useState<AiHotel | null>(null);
  const later = d.sheetUntil && d.dbUntil && d.sheetUntil > d.dbUntil;

  const act = async (k: typeof busy, fn: () => Promise<void>) => {
    setBusy(k);
    try {
      await fn();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className={cn("rounded-xl border bg-white", done ? "border-emerald-200" : "border-border")}>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 p-2.5 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-bold text-ink">{h.name}</span>
          <span className="block text-[12px] text-ink-muted">
            {done ? (
              <span className="font-semibold text-emerald-700">✓ {done}</span>
            ) : (
              [list.length ? `${list.length} giá đổi` : "", d.otherCells ? `${d.otherCells} ô giá khác thay đổi` : "", later ? `có giá mới đến ${dm(d.sheetUntil!)}` : "", !sure && !list.length ? `khớp ${d.bound}/${d.total} giá đang lưu` : ""].filter(Boolean).join(" · ")
            )}
          </span>
        </span>
        {!done && list[0] && <Delta a={list[0].old} b={list[0].new} />}
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && !done && (
        <div className="space-y-2.5 border-t border-border p-2.5">
          {list.length > 0 && !ai && (
            <ul className="divide-y divide-border">
              {list.map((c) => {
                const k = key(c);
                return (
                  <li key={k}>
                    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[12.5px]">
                      <input
                        type="checkbox"
                        className="h-[18px] w-[18px] shrink-0 accent-[#EF4F58]"
                        checked={on.has(k)}
                        onChange={() => setOn((x) => { const n = new Set(x); if (n.has(k)) n.delete(k); else n.add(k); return n; })}
                      />
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-ink">{c.room}</b>
                        <span className="text-ink-muted">{c.period} · {SLOT[c.slot]}</span>
                      </span>
                      <span className="shrink-0 text-right tabular-nums">
                        <span className="block text-[11.5px] text-ink-muted line-through">{money(c.old)}</span>
                        <b className="text-ink">{money(c.new)}</b>
                      </span>
                      <Delta a={c.old} b={c.new} />
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          {!ai && d.newLines.length > 0 && (
            <div className="rounded-lg bg-paper p-2 text-[12px] text-ink">
              <b>Chữ mới trong bảng:</b>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">{d.newLines.slice(0, 6).map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
          )}
          {!ai && d.otherCells > 0 && (
            <p className="flex gap-1.5 text-[12px] text-amber-800">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Bảng có phần thay đổi mà web chưa tự gắn được vào hạng phòng / giai đoạn đang lưu (thường do đối tác thêm giai đoạn mới). Bấm “AI đọc lại” để cập nhật cả bảng.
            </p>
          )}
          {ai && <AiPreview ai={ai} />}
          <div className="flex flex-wrap gap-1.5">
            {ai ? (
              <>
                <Button size="sm" disabled={!!busy} onClick={() => act("applyAi", async () => { await api("apply-ai", { sourceId: s.id, productId: h.id, data: { periods: ai.periods, rooms: ai.rooms, surcharge_note: ai.surcharge_note } }); setDone("Đã áp dụng bản AI đọc"); onChanged(); })}>
                  {busy === "applyAi" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Áp dụng bản này
                </Button>
                <Button size="sm" variant="outline" disabled={!!busy} onClick={() => setAi(null)}>Bỏ</Button>
              </>
            ) : (
              <>
                {list.length > 0 && (
                  <Button size="sm" disabled={!!busy || !on.size} onClick={() => act("apply", async () => { const ch = list.filter((c) => on.has(key(c))); await api("apply-hotel", { sourceId: s.id, productId: h.id, changes: ch, pin: d.otherCells === 0 && ch.length === list.length }); setDone(`Đã sửa ${ch.length} giá`); onChanged(); })}>
                    {busy === "apply" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Áp dụng {on.size} giá
                  </Button>
                )}
                <Button size="sm" variant={list.length ? "outline" : "default"} disabled={!!busy} onClick={() => act("ai", async () => setAi(await api<AiHotel>("ai-hotel", { productId: h.id })))}>
                  {busy === "ai" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} {busy === "ai" ? "AI đang đọc (~1–2 phút)…" : "AI đọc lại"}
                </Button>
                <Button size="sm" variant="outline" disabled={!!busy} title="Giá trên web đang đúng, lần sau chỉ báo chỗ đổi mới" onClick={() => act("ignore", async () => { await api("ignore-hotel", { productId: h.id }); setDone("Giữ giá đang có"); })}>
                  {busy === "ignore" && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Giữ giá cũ
                </Button>
              </>
            )}
            <a href={tabUrl(s, h.gid)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1 px-2 text-[12.5px] font-semibold text-teal-dark hover:underline">
              Mở tab gốc <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function AiPreview({ ai }: { ai: AiHotel }) {
  const old = new Map(ai.oldRooms.map((r) => [r.id, r]));
  const oldKeys = new Set(ai.oldPeriods.map((p) => p.key));
  return (
    <div className="space-y-2">
      {ai.note && <p className="rounded-lg bg-teal-light px-2.5 py-2 text-[12.5px] font-medium text-teal-dark">🤖 {ai.note}</p>}
      {ai.suspicious.length > 0 && (
        <p className="flex gap-1.5 rounded-lg bg-amber-50 p-2 text-[12px] text-amber-900">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <b>Kiểm tra lại {ai.suspicious.length} giá không thấy đúng số trong bảng</b> (có thể do cộng phụ thu, hoặc AI đọc nhầm): {ai.suspicious.slice(0, 6).join(" ; ")}
          </span>
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[560px] text-[12px]">
          <thead className="bg-paper text-left text-ink-muted">
            <tr>
              <th className="sticky left-0 bg-paper p-2">Hạng phòng</th>
              {ai.periods.map((p) => (
                <th key={p.key} className="p-2 align-top font-semibold">
                  {p.name} {!oldKeys.has(p.key) && <span className="rounded bg-emerald-100 px-1 text-[10px] text-emerald-800">MỚI</span>}
                  <span className="block font-normal">{p.ranges.map((r) => `${dm(r.from)}–${dm(r.to)}`).join(", ")}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ai.rooms.map((r, i) => {
              const o = r.id ? old.get(r.id) : null;
              return (
                <tr key={r.id ?? i} className="border-t border-border align-top">
                  <td className="sticky left-0 max-w-[180px] bg-white p-2 font-semibold text-ink">
                    {r.room_type} {!r.id && <span className="rounded bg-emerald-100 px-1 text-[10px] text-emerald-800">MỚI</span>}
                    {r.rate_plan && <span className="block font-normal text-ink-muted">{r.rate_plan}</span>}
                  </td>
                  {ai.periods.map((p) => {
                    const v = r.prices[p.key];
                    const q = o?.prices[p.key];
                    const cell = (n: number | null | undefined, m: number | null | undefined, l: string) =>
                      n == null ? null : (
                        <span className="block whitespace-nowrap tabular-nums">
                          <span className="text-ink-muted">{l}</span> <b className={m != null && Number(m) !== n ? "text-hot" : "text-ink"}>{money(n)}</b>
                          {m != null && Number(m) !== n && <span className="ml-1 text-[11px] text-ink-muted line-through">{money(Number(m))}</span>}
                        </span>
                      );
                    return (
                      <td key={p.key} className="p-2">
                        {v ? (
                          <>
                            {cell(v.wd, q?.wd, v.we != null ? "T" : "")}
                            {cell(v.fri, q?.fri, "T6")}
                            {cell(v.we, q?.we, "CT")}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {ai.surcharge_note && <pre className="whitespace-pre-wrap rounded-lg bg-paper p-2 font-sans text-[12px]"><b>Phụ thu mới:</b>{"\n"}{ai.surcharge_note}</pre>}
      {ai.oldRooms.some((r) => !ai.rooms.some((x) => x.id === r.id)) && (
        <p className="text-[12px] text-ink-muted">Hạng phòng không còn thấy trong bảng (web vẫn giữ): {ai.oldRooms.filter((r) => !ai.rooms.some((x) => x.id === r.id)).map((r) => r.label).join(" ; ")}</p>
      )}
    </div>
  );
}

// ─────────────── TOUR ───────────────
function tourPlan(t: TourCheck) {
  const up = t.changes.filter((c) => c.new).map((c) => c.new!);
  const gone = t.changes.filter((c) => c.kind === "gone").map((c) => c.date);
  const big = t.changes.some((c) => c.kind === "price" && Math.abs(pct(c.old!.adult, c.new!.adult)) > BIG);
  return { up, gone, big, dropGone: t.sure && gone.length <= t.had / 2 };
}
function TourResults({ s, res, onChanged }: { s: PriceSource; res: TourResult; onChanged: () => void }) {
  const [on, setOn] = useState<Set<string>>(() => new Set(res.items.filter((t) => t.sure && !tourPlan(t).big).map((t) => t.id)));
  const [drop, setDrop] = useState<Set<string>>(() => new Set(res.items.filter((t) => tourPlan(t).dropGone).map((t) => t.id)));
  const [done, setDone] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const flip = (set: typeof setOn, id: string) => set((x) => { const n = new Set(x); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const picked = res.items.filter((t) => on.has(t.id) && !done[t.id]);

  async function apply() {
    setBusy(true);
    try {
      for (let i = 0; i < picked.length; i += 20) {
        const part = picked.slice(i, i + 20);
        const r = await api<{ results: { id: string; ok: boolean; error?: string }[] }>("apply-tours", {
          sourceId: s.id,
          items: part.map((t) => { const p = tourPlan(t); return { id: t.id, name: t.name, upsert: p.up, remove: drop.has(t.id) ? p.gone : [] }; }),
        });
        setDone((d) => ({ ...d, ...Object.fromEntries(r.results.map((x) => [x.id, x.ok ? "ok" : x.error ?? "Lỗi"])) }));
      }
      toast.success(`Đã cập nhật ${picked.length} tour`);
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 border-t border-border bg-paper/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-ink">
          <b className="text-hot">{res.items.length}</b> tour có thay đổi · <b className="text-emerald-700">{res.same}</b> không đổi
          {res.missing.length > 0 && <> · <b className="text-amber-700">{res.missing.length}</b> không thấy trong file</>}
        </p>
        {res.items.length > 0 && (
          <Button size="sm" onClick={apply} disabled={busy || !picked.length}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Áp dụng {picked.length} tour đã chọn
          </Button>
        )}
      </div>
      {res.errors.length > 0 && <p className="rounded-lg bg-amber-50 p-2 text-[12px] text-amber-800">Không đọc được: {res.errors.join(" ; ")}</p>}
      {!res.items.length && <p className="rounded-xl bg-emerald-50 p-3 text-center text-[13px] font-semibold text-emerald-800">Lịch và giá tour đang khớp với file mới nhất 👍</p>}
      <div className="space-y-1.5">
        {res.items.map((t) => {
          const p = tourPlan(t);
          const n = (k: string) => t.changes.filter((c) => c.kind === k).length;
          const pc = t.changes.find((c) => c.kind === "price" && c.old!.adult !== c.new!.adult);
          const state = done[t.id];
          return (
            <div key={t.id} className={cn("rounded-xl border bg-white", state === "ok" ? "border-emerald-200" : t.sure ? "border-border" : "border-amber-300")}>
              <div className="flex items-center gap-2.5 p-2.5">
                {state === "ok" ? <Check className="h-5 w-5 shrink-0 text-emerald-600" /> : <input type="checkbox" aria-label="Chọn tour" className="h-[18px] w-[18px] shrink-0 accent-[#EF4F58]" checked={on.has(t.id)} onChange={() => flip(setOn, t.id)} />}
                <button type="button" onClick={() => setOpen(open === t.id ? null : t.id)} className="min-w-0 flex-1 text-left">
                  <span className="line-clamp-2 text-[13.5px] font-bold leading-snug text-ink">{t.name} {t.days ? <span className="text-teal-dark">{t.days}N</span> : null}</span>
                  <span className="block text-[12px] text-ink-muted">
                    {state && state !== "ok" ? <span className="text-danger">{state}</span> : [n("price") && `${n("price")} ngày đổi giá/com`, n("add") && `thêm ${n("add")} ngày`, n("seat") && `${n("seat")} ngày đổi số chỗ`, n("gone") && `${n("gone")} ngày không còn`].filter(Boolean).join(" · ")}
                    {!t.had && <b className="text-emerald-700"> · tour đang hết ngày đi</b>}
                  </span>
                  {!t.sure && <span className="block text-[12px] font-semibold text-amber-700">⚠️ Ghép chưa chắc — trong file là: {t.fileName}</span>}
                </button>
                {pc && <Delta a={pc.old!.adult} b={pc.new!.adult} />}
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-muted transition-transform", open === t.id && "rotate-180")} />
              </div>
              {open === t.id && (
                <div className="space-y-2 border-t border-border p-2.5">
                  <div className="max-h-72 overflow-auto">
                    <table className="w-full text-[12.5px] tabular-nums">
                      <thead className="text-left text-ink-muted">
                        <tr><th className="py-1 pr-2">Ngày đi</th><th className="pr-2">Giá người lớn</th><th className="pr-2">Com</th><th>Chỗ (đã bán)</th></tr>
                      </thead>
                      <tbody>
                        {t.changes.map((c) => {
                          const v = (a: number | null | undefined, b: number | null | undefined) => c.kind === "gone" ? <s className="text-ink-muted">{money(a)}</s> : a != null && b != null && a !== b ? <><s className="text-ink-muted">{money(a)}</s> → <b className="text-hot">{money(b)}</b></> : <b>{money(b ?? a)}</b>;
                          return (
                            <tr key={c.date} className="border-t border-border">
                              <td className="py-1.5 pr-2 font-semibold">{dm(c.date)} {c.kind === "add" && <span className="rounded bg-emerald-100 px-1 text-[10px] font-bold text-emerald-800">MỚI</span>}{c.kind === "gone" && <span className="rounded bg-paper-dim px-1 text-[10px] font-bold text-ink-muted">HẾT</span>}</td>
                              <td className="pr-2">{v(c.old?.adult, c.new?.adult)}</td>
                              <td className="pr-2">{v(c.old?.com, c.new?.com)}</td>
                              <td>{c.new?.seats ?? c.old?.seats ?? "—"}{(c.new?.sold ?? c.old?.sold) != null && ` (${c.new?.sold ?? c.old?.sold})`}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
                    {p.gone.length > 0 && (
                      <label className="flex items-center gap-2 font-semibold text-ink">
                        <input type="checkbox" className="h-4 w-4 accent-[#EF4F58]" checked={drop.has(t.id)} onChange={() => flip(setDrop, t.id)} /> Bỏ {p.gone.length} ngày không còn trong file
                      </label>
                    )}
                    <a href={tabUrl(s, t.gid)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-dark hover:underline">
                      Mở tab “{t.tab}” dòng {t.row} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {res.missing.length > 0 && (
        <details className="rounded-xl bg-white p-2.5 text-[12.5px]">
          <summary className="cursor-pointer font-bold text-amber-800">{res.missing.length} tour đang bán nhưng không thấy trong file (đối tác bỏ hoặc đổi tên)</summary>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">{res.missing.map((m) => <li key={m.id}><a className="hover:underline" href={`/admin/tours/${m.id}`} target="_blank" rel="noopener noreferrer">{m.name}</a> ({m.had} ngày)</li>)}</ul>
        </details>
      )}
      {res.fresh.length > 0 && (
        <div className="rounded-xl bg-white p-2.5 text-[12.5px]">
          <button type="button" onClick={() => setFresh((v) => !v)} className="font-bold text-teal-dark">
            {fresh ? "▾" : "▸"} {res.fresh.length} chương trình có trong file mà web chưa có
          </button>
          {fresh && (
            <ul className="mt-1.5 divide-y divide-border">
              {res.fresh.map((f, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-2 py-1">
                  <span className="min-w-0 flex-1 basis-56">{f.name} {f.days ? <b>{f.days}N</b> : null}</span>
                  <span className="tabular-nums text-ink-muted">từ {money(f.from)} · {f.dates} ngày</span>
                  <a href={tabUrl(s, f.gid)} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-dark hover:underline">{f.tab} · dòng {f.row}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
