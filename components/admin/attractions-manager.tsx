"use client";

import { useMemo, useState } from "react";
import { Globe, Loader2, MapPin, Pencil, Plus, Save, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Attraction, ServicePrice } from "@/lib/ai-quote";
import { uploadImagesSafe } from "@/lib/bulk-upload";
import { r2Folder } from "@/lib/r2-upload";
import { thumbOf } from "@/lib/img-url";
import { vnd } from "@/lib/tour-utils";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Field, NumIn, TextIn, fieldCls } from "@/components/quote/fields";
import { ImageListEditor } from "@/components/quote/image-list-editor";
import { cn } from "@/lib/utils";

type Draft = Omit<Attraction, "id"> & { id?: string };
const blank = (): Draft => ({ name: "", slug: "", area: "", sub_area: "", description: "", highlights: [], ticket_adult: null, ticket_child: null, ticket_note: "Giá vé tham khảo", duration_note: "", images: [], active: true, sort: 0 });
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

export function AttractionsManager({ initial, initialPrices }: { initial: Attraction[]; initialPrices: ServicePrice[] }) {
  const [tab, setTab] = useState<"places" | "prices">("places");
  const [list, setList] = useState(initial);
  const [q, setQ] = useState("");
  const [area, setArea] = useState("");
  const [edit, setEdit] = useState<Draft | null>(null);
  const [del, setDel] = useState<Attraction | null>(null);

  const areas = useMemo(() => [...new Set(list.map((a) => a.area))].sort((a, b) => a.localeCompare(b, "vi")), [list]);
  const shown = list.filter((a) => (!area || a.area === area) && (!q || fold(`${a.name} ${a.area} ${a.sub_area}`).includes(fold(q))));

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-paper-dim p-1 sm:w-[460px]">
        {(
          [
            ["places", `Điểm tham quan (${list.length})`],
            ["prices", "Bảng giá dịch vụ tham khảo"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={cn("h-9 rounded-lg text-[13px] font-bold", tab === k ? "bg-white text-ink shadow-card" : "text-ink-muted")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "prices" ? (
        <PriceTable initial={initialPrices} />
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm điểm tham quan…" className={cn(fieldCls, "pl-9")} />
            </div>
            <select value={area} onChange={(e) => setArea(e.target.value)} className={cn(fieldCls, "w-auto")} aria-label="Khu vực">
              <option value="">Mọi khu vực</option>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <button onClick={() => setEdit({ ...blank(), area })} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal px-3 text-[13px] font-bold text-white">
              <Plus className="h-4 w-4" /> Thêm điểm
            </button>
          </div>

          {edit && !edit.id && <Editor draft={edit} onClose={() => setEdit(null)} onSaved={(a) => (setList((l) => [...l, a]), setEdit(null))} />}

          <div className="space-y-2">
            {shown.map((a) =>
              edit?.id === a.id ? (
                <Editor key={a.id} draft={edit} onClose={() => setEdit(null)} onSaved={(x) => (setList((l) => l.map((y) => (y.id === x.id ? x : y))), setEdit(null))} />
              ) : (
                <div key={a.id} className={cn("flex items-center gap-3 rounded-2xl border border-border bg-white p-2.5", !a.active && "opacity-60")}>
                  {a.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbOf(a.images[0])} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-paper-dim text-[10.5px] text-ink-muted">Chưa có ảnh</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">
                      {a.name} {!a.active && <span className="text-[11px] font-semibold text-ink-muted">(ẩn)</span>}
                    </p>
                    <p className="flex items-center gap-1 text-[12px] text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" /> {[a.area, a.sub_area].filter(Boolean).join(" · ")} · {a.images.length} ảnh
                    </p>
                    <p className="text-[12px] text-ink-muted">
                      Vé NL {a.ticket_adult ? vnd(a.ticket_adult) : "miễn phí"} · TE {a.ticket_child ? vnd(a.ticket_child) : "miễn phí"}
                      {a.ticket_note ? ` · ${a.ticket_note}` : ""}
                    </p>
                  </div>
                  <button onClick={() => setEdit({ ...a })} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-ink-muted" aria-label="Sửa" title="Sửa">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => setDel(a)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-danger" aria-label="Xoá" title="Xoá">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            )}
            {!shown.length && <p className="rounded-2xl border border-dashed border-border p-6 text-center text-ink-muted">Không có điểm tham quan nào.</p>}
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Xoá điểm tham quan?"
        description={`Xoá “${del?.name ?? ""}” khỏi thư viện. Báo giá đã tạo không bị ảnh hưởng.`}
        onConfirm={async () => {
          if (!del) return;
          const r = await fetch(`/api/admin/attractions/${del.id}`, { method: "DELETE" });
          if (!r.ok) toast.error("Không xoá được");
          else setList((l) => l.filter((x) => x.id !== del.id));
          setDel(null);
        }}
      />
    </div>
  );
}

function Editor({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: (a: Attraction) => void }) {
  const [d, setD] = useState<Draft>(draft);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const [looking, setLooking] = useState(false);

  // Gemini + Google tra cứu → chỉ điền vào ô còn TRỐNG (không ghi đè nội dung đã nhập)
  async function lookup() {
    setLooking(true);
    const t = toast.loading("Gemini đang tra cứu trên Google…");
    try {
      const r = await fetch("/api/admin/attractions/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: d.name, area: d.area }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.info) throw new Error(j.error || "Tra cứu lỗi");
      const i = j.info as Pick<Draft, "description" | "highlights" | "ticket_adult" | "ticket_child" | "ticket_note" | "duration_note">;
      setD((x) => ({
        ...x,
        description: x.description.trim() ? x.description : i.description,
        highlights: x.highlights.some((h) => h.trim()) ? x.highlights : i.highlights,
        ticket_adult: x.ticket_adult ?? i.ticket_adult,
        ticket_child: x.ticket_child ?? i.ticket_child,
        ticket_note: !x.ticket_note.trim() || x.ticket_note === "Giá vé tham khảo" ? i.ticket_note || x.ticket_note : x.ticket_note,
        duration_note: x.duration_note.trim() ? x.duration_note : i.duration_note,
      }));
      const src = (j.sources as string[] | undefined)?.slice(0, 3).join(", ");
      toast.success(`Đã điền ô còn trống — kiểm tra lại giá vé trước khi Lưu${src ? ` (nguồn: ${src})` : ""}`, { id: t, duration: 8000 });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tra cứu lỗi", { id: t });
    } finally {
      setLooking(false);
    }
  }

  async function save() {
    setBusy(true);
    const r = await fetch(d.id ? `/api/admin/attractions/${d.id}` : "/api/admin/attractions", {
      method: d.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(d),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return toast.error(j.error ?? "Không lưu được");
    toast.success("Đã lưu");
    onSaved(j.attraction as Attraction);
  }

  return (
    <div className="mb-3 space-y-2.5 rounded-2xl border-2 border-teal/40 bg-white p-3.5">
      <div className="grid gap-2 sm:grid-cols-4">
        <Field label="Tên điểm tham quan *" className="sm:col-span-2">
          <TextIn value={d.name} onChange={(v) => set({ name: v })} placeholder="VD: Vườn Quốc gia Ba Vì" />
        </Field>
        <Field label="Khu vực * (như khu vực sản phẩm)">
          <TextIn value={d.area} onChange={(v) => set({ area: v })} placeholder="VD: Ba Vì" />
        </Field>
        <Field label="Điểm nhỏ (tuỳ chọn)">
          <TextIn value={d.sub_area} onChange={(v) => set({ sub_area: v })} placeholder="VD: Tràng An" />
        </Field>
        <Field label="Mô tả ngắn (gửi khách)" className="sm:col-span-4">
          <textarea value={d.description} onChange={(e) => set({ description: e.target.value })} rows={2} className={cn(fieldCls, "h-auto py-2")} />
        </Field>
        <Field label="Điểm nổi bật (mỗi dòng 1 ý)" className="sm:col-span-2">
          <textarea value={d.highlights.join("\n")} onChange={(e) => set({ highlights: e.target.value.split("\n") })} rows={3} className={cn(fieldCls, "h-auto py-2")} />
        </Field>
        <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
          <Field label="Vé người lớn (đ) — trống/0 = miễn phí">
            <NumIn value={d.ticket_adult} onChange={(v) => set({ ticket_adult: v })} />
          </Field>
          <Field label="Vé trẻ em (đ)">
            <NumIn value={d.ticket_child} onChange={(v) => set({ ticket_child: v })} />
          </Field>
          <Field label="Ghi chú giá vé (nội bộ)">
            <TextIn value={d.ticket_note} onChange={(v) => set({ ticket_note: v })} placeholder="Giá vé tham khảo" />
          </Field>
          <Field label="Thời gian tham quan">
            <TextIn value={d.duration_note} onChange={(v) => set({ duration_note: v })} placeholder="VD: 2–3 giờ" />
          </Field>
        </div>
        <Field label="Thứ tự (nhỏ lên trước)">
          <NumIn value={d.sort} onChange={(v) => set({ sort: v ?? 0 })} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-[13px] font-semibold text-ink">
          <input type="checkbox" checked={d.active} onChange={(e) => set({ active: e.target.checked })} /> Đang dùng (AI được chọn)
        </label>
      </div>
      <div>
        <p className="mb-1 text-[11.5px] font-semibold text-ink-muted">Ảnh (ảnh đầu hiện lớn trên slide lịch trình)</p>
        <ImageListEditor images={d.images} onChange={(images) => set({ images })} max={20} upload={(files) => {
            const folder = r2Folder(`attraction/${d.slug || d.name || "diem"}`);
            return uploadImagesSafe(folder, folder, files);
          }} aiSubject={[d.name, d.sub_area, d.area].filter(Boolean).join(", ")} aiFolder={`attraction/${d.slug || d.name || "diem"}`} />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={lookup} disabled={looking || !d.name.trim()} title="Gemini tìm trên Google: mô tả, điểm nổi bật, giá vé, thời gian — chỉ điền ô còn trống" className="mr-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-[13px] font-bold text-ink disabled:opacity-50">
          {looking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />} Tra cứu (Gemini)
        </button>
        <button onClick={onClose} className="h-9 rounded-lg px-3 text-[13px] font-bold text-ink-muted">
          Huỷ
        </button>
        <button onClick={save} disabled={busy} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal px-4 text-[13px] font-bold text-white disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Lưu
        </button>
      </div>
    </div>
  );
}

function PriceTable({ initial }: { initial: ServicePrice[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (key: string, p: Partial<ServicePrice>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...p } : x)));
  return (
    <div className="rounded-2xl border border-border bg-white p-3.5">
      <p className="mb-3 text-[13px] text-ink-muted">
        Giá <b>thu về</b> (tham khảo) để AI tính nháp báo giá đoàn: xe theo ngày, bữa ăn / khách, HDV / ngày… Giá bán = giá thu về + lợi nhuận sale nhập. Khách <b>không</b> thấy bảng này.
      </p>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-12 items-center gap-1.5">
            <span className="col-span-12 text-[11px] font-bold uppercase tracking-wider text-ink-muted sm:col-span-2">{r.grp}</span>
            <TextIn value={r.label} onChange={(v) => set(r.key, { label: v })} className="col-span-6 sm:col-span-3" />
            <NumIn value={r.price} onChange={(v) => set(r.key, { price: v })} className="col-span-3 sm:col-span-2" />
            <TextIn value={r.unit} onChange={(v) => set(r.key, { unit: v })} className="col-span-3 sm:col-span-2" />
            <TextIn value={r.note} onChange={(v) => set(r.key, { note: v })} placeholder="Ghi chú" className="col-span-12 sm:col-span-3" />
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const res = await fetch("/api/admin/service-prices", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rows) });
            const j = await res.json().catch(() => ({}));
            setBusy(false);
            if (!res.ok) toast.error(j.error ?? "Không lưu được");
            else toast.success("Đã lưu bảng giá");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal px-4 text-[13px] font-bold text-white disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Lưu bảng giá
        </button>
      </div>
    </div>
  );
}
