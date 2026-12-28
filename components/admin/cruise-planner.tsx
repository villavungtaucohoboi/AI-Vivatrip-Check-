"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Copy, ExternalLink, Eye, EyeOff, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { CruiseSheet } from "@/components/admin/cruise-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COVER_DIR, MAX_PERCENT, newTour, samePrice, withPercent, settleDates, typedDate, type Extras, type PlanMonths, type PlanTour, type Price } from "@/lib/cruise-plan-core";
import { R2_PUBLIC_URL } from "@/lib/img-url";
import { thumb } from "@/lib/luxury-cruises";
import { r2Presign, r2Put, shrinkImage } from "@/lib/r2-upload";
import { cn } from "@/lib/utils";

export interface StockTour {
  slug: string;
  /** Các tour cùng lịch trình chung 1 family → 1 tháng chỉ thêm 1 lần */
  family: string;
  name: string;
  ship: string;
  duration: string;
  flight: string;
  /** Ảnh bìa gốc */
  img: string;
  images: { src: string; alt: string }[];
  /** Giá gốc */
  price: Price;
}
export type Doc = Extras & { months: PlanMonths };
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const without = <T,>(o: Record<string, T>, k: string) => Object.fromEntries(Object.entries(o).filter(([x]) => x !== k)) as Record<string, T>;
const show = (n: number | null) => (n ? new Intl.NumberFormat("vi-VN").format(n) : "");
const read = (s: string) => Number(s.replace(/\D/g, "")) || null;
const num = (m: string) => Number(m.slice(5));
const small = (src: string) => thumb({ src, alt: "" });

const vn = (iso: string) => iso.split("-").reverse().join("/");

/** Ô ngày: gõ tay thoải mái, gõ xong (Enter hoặc rời ô) mới nhận; hoặc chọn bằng lịch */
function DateBox({ value, month, months, onPick }: { value: string; month: string; months: string[]; onPick: (iso: string) => void }) {
  const [text, setText] = useState(vn(value));
  const [bad, setBad] = useState("");
  const cal = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText(vn(value));
    setBad("");
  }, [value]);
  const last = months[months.length - 1];

  function done() {
    const iso = text.trim() ? typedDate(text, month.slice(0, 4)) : "";
    if (iso === null) return setBad("Ngày chưa đúng. Gõ ngày/tháng, ví dụ 15/6.");
    if (iso && !months.includes(iso.slice(0, 7))) return setBad(`Chỉ nhận ngày từ tháng ${num(months[0])} đến tháng ${num(last)}/${last.slice(0, 4)}.`);
    setBad("");
    setText(vn(iso));
    if (iso !== value) onPick(iso);
  }
  return (
    <div className="min-w-0 flex-1">
      <div className="relative">
        <Input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setBad("");
          }}
          onBlur={done}
          onKeyDown={(e) => e.key === "Enter" && done()}
          inputMode="numeric"
          autoComplete="off"
          maxLength={12}
          aria-label="Ngày đi"
          aria-invalid={!!bad}
          placeholder={`Ví dụ 15/${num(month)}`}
          className="pr-12"
        />
        <input ref={cal} type="date" tabIndex={-1} aria-hidden min={value && !value.startsWith(month) ? `${months[0]}-01` : `${month}-01`} max={`${last}-31`} value={value} onChange={(e) => e.target.value && onPick(e.target.value)} className="pointer-events-none absolute bottom-0 right-0 h-px w-px opacity-0" />
        <button type="button" aria-label="Mở lịch chọn ngày" onClick={() => cal.current?.showPicker()} className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-xl text-ink">
          <CalendarDays className="h-4 w-4" />
        </button>
      </div>
      {bad && <p role="alert" className="mt-1 text-sm font-medium text-teal-dark">{bad}</p>}
    </div>
  );
}

/** Thu nhỏ rồi tải ảnh bìa lên kho ảnh, trả link ảnh (kèm bản nhỏ "_t") */
async function uploadCover(slug: string, file: File): Promise<string> {
  const [big, tiny] = await Promise.all([shrinkImage(file, 1920, 0.82), shrinkImage(file, 720, 0.78)]);
  if (big.type !== tiny.type) throw new Error("Không nén được ảnh, bạn thử ảnh khác");
  const ext = big.type === "image/webp" ? "webp" : "jpg";
  const key = `${COVER_DIR}/${slug}-${Date.now().toString(36)}`;
  const links = await r2Presign([`${key}.${ext}`, `${key}_t.${ext}`]);
  await Promise.all([r2Put(links.get(`${key}.${ext}`)!, big), r2Put(links.get(`${key}_t.${ext}`)!, tiny)]);
  return `${R2_PUBLIC_URL}/${key}.${ext}`;
}

const Seen = ({ n }: { n: number }) => <span className="mt-1 block text-[13px]">Khách thấy <b className="text-teal-dark">{show(n)}đ</b></span>;

/** Admin xếp tour, ngày đi, giá cho từng tháng */
export function CruisePlanner({ rev: rev0, start0, stock, start }: { rev: string; start0: Doc; stock: StockTour[]; start: string }) {
  const [rev, setRev] = useState(rev0);
  const [saved, setSaved] = useState(start0);
  const [doc, setDoc] = useState(start0);
  const [m, setM] = useState(start);
  const [sheet, setSheet] = useState(true);
  const [picking, setPicking] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [copying, setCopying] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const months = Object.keys(start0.months).sort();
  const last = months[months.length - 1];
  const plan = doc.months;
  const dirty = months.filter((x) => !same(plan[x], saved.months[x]));
  const families = [...new Set(stock.map((s) => s.family))];
  const changed = (k: "covers" | "names" | "prices") => families.filter((f) => !same(doc[k][f], saved[k][f]));
  const extra = { covers: changed("covers"), names: changed("names"), prices: changed("prices") };
  const dirtyPct = months.filter((x) => (doc.percents[x] ?? 0) !== (saved.percents[x] ?? 0));
  const pct = doc.percents[m] ?? 0;
  const signed = (n: number) => (n > 0 ? `+${n}%` : `−${-n}%`);
  const setPct = (list: string[], n: number) => setDoc((d) => ({ ...d, percents: Object.fromEntries(Object.entries({ ...d.percents, ...Object.fromEntries(list.map((x) => [x, n])) }).filter(([, v]) => v)) }));
  const unsaved = [dirty.length ? `tháng ${dirty.map(num).join(", ")}` : "", extra.prices.length ? "giá chung" : "", dirtyPct.length ? `tăng giảm giá tháng ${dirtyPct.map(num).join(", ")}` : "", extra.names.length ? "tên chuyến" : "", extra.covers.length ? "ảnh bìa" : ""].filter(Boolean);
  const isDirty = unsaved.length > 0;
  const of = (slug: string) => stock.find((s) => s.slug === slug)!;
  const fam = (slug: string) => of(slug).family;
  const nameOf = (s: StockTour) => doc.names[s.family] ?? s.name;
  const imgOf = (s: StockTour) => small(doc.covers[s.family] ?? s.img);
  const common = (s: StockTour) => doc.prices[s.family] ?? s.price;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const setMonth = (x: string, f: (l: PlanTour[]) => PlanTour[]) => setDoc((d) => ({ ...d, months: { ...d.months, [x]: f(d.months[x]) } }));
  const edit = (slug: string, f: (t: PlanTour) => PlanTour) => setMonth(m, (l) => l.map((t) => (t.slug === slug ? f(t) : t)));
  const list = plan[m];
  const free = stock.filter((s) => s.slug === s.family && !list.some((t) => fam(t.slug) === s.family));

  /** Ẩn / hiện tour ở mọi tháng đang có tour đó */
  const showAll = (family: string, on: boolean) =>
    setDoc((d) => ({ ...d, months: Object.fromEntries(Object.entries(d.months).map(([x, l]) => [x, l.map((t) => (fam(t.slug) === family ? { ...t, off: on ? undefined : (true as const) } : t))])) }));

  function open(x: string) {
    setM(x);
    setAdding(false);
    setCopying(null);
    setPicking(null);
  }
  function add(s: StockTour) {
    setMonth(m, (l) => [...l, newTour(s.slug)]);
    setAdding(false);
    toast.success("Đã thêm tour. Nhập ngày đi, xem lại giá rồi bấm Lưu.");
  }
  /** Ngày vừa chọn thuộc tháng khác → chuyển sang tháng đó và mở tháng đó ra */
  function settle(date: string, slug: string) {
    const to = date.slice(0, 7);
    if (to === m || !months.includes(to)) return;
    setDoc((d) => ({ ...d, months: settleDates(d.months) }));
    open(to);
    toast.success(`Ngày ${date.slice(8)}/${date.slice(5, 7)} đã chuyển sang tháng ${num(to)}.`);
    setTimeout(() => document.querySelector(`[data-family="${fam(slug)}"]`)?.scrollIntoView({ block: "center" }), 60);
  }
  /** Sửa giá: đang đồng bộ thì sửa giá chung, có giá riêng thì chỉ sửa tháng này */
  function setPrice(t: PlanTour, f: (p: Price) => Price) {
    const s = of(t.slug);
    if (t.own) return edit(t.slug, (x) => ({ ...x, own: f(x.own!) }));
    setDoc((d) => {
      const p = f(d.prices[s.family] ?? s.price);
      return { ...d, prices: samePrice(p, s.price) ? without(d.prices, s.family) : { ...d.prices, [s.family]: p } };
    });
  }
  function copyTo(t: PlanTour, to: string) {
    setMonth(to, (l) => (l.some((x) => fam(x.slug) === fam(t.slug)) ? l.map((x) => (fam(x.slug) === fam(t.slug) ? { ...x, own: t.own } : x)) : [...l, { ...t, dates: [] }]));
    toast.success(`Đã chép sang tháng ${num(to)}. Nhớ nhập ngày đi của tháng ${num(to)}.`);
  }
  const setCover = (s: StockTour, src: string | null) => setDoc((d) => ({ ...d, covers: src ? { ...d.covers, [s.family]: src } : without(d.covers, s.family) }));
  const setName = (s: StockTour, v: string) => setDoc((d) => ({ ...d, names: v === s.name ? without(d.names, s.family) : { ...d.names, [s.family]: v } }));
  async function pickFile(s: StockTour, file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      setCover(s, await uploadCover(s.family, file));
      toast.success("Đã tải ảnh lên. Bấm Lưu để trang khách đổi ảnh bìa.");
    } catch (e) {
      toast.error(e instanceof DOMException ? "Không đọc được ảnh này. Bạn chọn ảnh JPG, PNG hoặc WebP." : (e as Error).message);
    }
    setUploading(false);
  }
  async function save() {
    setBusy(true);
    const now = { ...doc, months: settleDates(doc.months) };
    setDoc(now);
    const part = <T,>(o: Record<string, T>, keys: string[]) => Object.fromEntries(keys.map((k) => [k, o[k] ?? null]));
    const send = { rev, months: part(now.months, months.filter((x) => !same(now.months[x], saved.months[x]))), covers: part(doc.covers, extra.covers), names: part(doc.names, extra.names), prices: part(doc.prices, extra.prices), percents: part(doc.percents, dirtyPct) };
    const res = await fetch("/api/admin/cruise-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(send) }).catch(() => null);
    const r = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok || r?.error) return toast.error(r?.error ?? "Không lưu được, vui lòng thử lại");
    const next: Doc = { months: { ...now.months, ...r.months }, covers: r.covers, names: r.names, prices: r.prices, percents: r.percents };
    setRev(r.rev);
    setDoc(next);
    setSaved(next);
    toast.success("Đã lưu. Trang khách đã đổi.");
  }

  return (
    <>
      <div role="group" aria-label="Kiểu xem" className="mt-5 inline-flex rounded-xl border border-border bg-white p-1">
        {([[true, "Bảng tổng"], [false, "Từng tháng"]] as const).map(([v, t]) => (
          <button key={t} type="button" aria-pressed={sheet === v} onClick={() => setSheet(v)} className={cn("h-10 rounded-lg px-5 text-sm font-semibold", sheet === v ? "bg-teal-dark text-white" : "text-ink hover:text-teal-dark")}>{t}</button>
        ))}
      </div>
      {sheet ? (
        <CruiseSheet
          doc={doc}
          setDoc={setDoc}
          months={months}
          stock={stock}
          nameOf={nameOf}
          changed={[...dirty, ...dirtyPct]}
          onOpen={(x) => {
            open(x);
            setSheet(false);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
      <div className="max-w-3xl">
      <div role="group" aria-label="Chọn tháng" className="mt-5 grid grid-cols-5 gap-2">
        {months.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === m}
            onClick={() => open(x)}
            className={cn("rounded-xl border px-1 py-2 text-center leading-tight", x === m ? "border-teal-dark bg-teal-dark text-white" : "border-border bg-white text-ink hover:border-teal")}
          >
            <b className="block text-[15px]">T{num(x)}</b>
            <span className={cn("block text-xs", x === m ? "text-white" : "text-ink-muted")}>{plan[x].filter((t) => !t.off).length} tour{plan[x].some((t) => t.off) && `, ẩn ${plan[x].filter((t) => t.off).length}`}</span>
            {!!doc.percents[x] && <span className={cn("block text-xs font-bold", x === m ? "text-white" : "text-ink")}>giá {signed(doc.percents[x])}</span>}
            {(dirty.includes(x) || dirtyPct.includes(x)) && <span className={cn("block text-xs font-bold", x === m ? "text-white" : "text-teal-dark")}>chưa lưu</span>}
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ink">Tháng {num(m)}/{m.slice(0, 4)}</h2>
        <a href={`https://baogia.vivatrip.vn/tau-cao-cap#thang-${num(m)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1 text-sm font-medium text-teal-dark">
          Xem trang khách <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <section aria-label={`Tăng giảm giá tháng ${num(m)}`} className="mt-3 rounded-2xl border border-border bg-white p-4 sm:p-5">
        <h3 className="font-semibold text-ink">Tăng / giảm giá cả tháng {num(m)}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[-10, -5, 0, 5, 10].map((n) => (
            <button key={n} type="button" aria-pressed={pct === n} onClick={() => setPct([m], n)} className={cn("h-11 min-w-[60px] rounded-xl border px-3 text-sm font-semibold", pct === n ? "border-teal-dark bg-teal-dark text-white" : "border-border bg-white text-ink hover:border-teal")}>
              {n ? signed(n) : "Giá gốc"}
            </button>
          ))}
          <label className="flex items-center gap-2 text-sm text-ink">
            Mức khác
            <select value={pct} onChange={(e) => setPct([m], Number(e.target.value))} className="h-11 rounded-xl border border-border bg-white px-2 text-base sm:text-sm">
              {Array.from({ length: MAX_PERCENT * 2 + 1 }, (_, i) => MAX_PERCENT - i).map((n) => <option key={n} value={n}>{n ? signed(n) : "0%"}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {pct ? <><b className="text-ink">Khách đang thấy giá tháng {num(m)} {pct > 0 ? "tăng" : "giảm"} {Math.abs(pct)}%.</b> Giá bạn nhập bên dưới vẫn giữ nguyên, bấm “Giá gốc” là quay về như cũ.</> : "Áp dụng cho mọi tour trong tháng, gồm cả tiền ở một mình. Giá bạn nhập bên dưới vẫn giữ nguyên."}
        </p>
        {months.some((x) => (doc.percents[x] ?? 0) !== pct) && <Button type="button" variant="link" size="sm" className="mt-1 text-teal-dark" onClick={() => setPct(months, pct)}>{pct ? `Áp dụng ${signed(pct)} cho mọi tháng` : "Đưa mọi tháng về giá gốc"}</Button>}
      </section>

      <div className="mt-4 space-y-4">
        {!list.length && <p className="rounded-xl bg-paper-dim p-4 text-sm text-ink-muted">Tháng này chưa có tour. Bấm “Thêm tour” bên dưới.</p>}
        {list.map((t) => {
          const s = of(t.slug);
          const p = t.own ?? common(s);
          const using = months.filter((x) => plan[x].some((y) => fam(y.slug) === s.family));
          const mixed = using.some((x) => !!plan[x].find((y) => fam(y.slug) === s.family)!.off !== !!t.off);
          const synced = using.filter((x) => !plan[x].find((y) => fam(y.slug) === s.family)!.own);
          return (
            <section key={m + t.slug} aria-label={s.name} data-family={s.family} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgOf(s)} alt="" className={cn("h-16 w-20 shrink-0 rounded-xl object-cover", t.off && "opacity-50 grayscale")} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold leading-snug text-ink">{nameOf(s)}</h3>
                  <p className="text-sm text-ink-muted">{s.duration} · {s.ship}</p>
                  <p className="text-sm text-ink-muted">{s.flight}</p>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label={`Bỏ ${s.name} khỏi tháng ${num(m)}`} onClick={() => setMonth(m, (l) => l.filter((x) => x.slug !== t.slug))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className={cn("mt-3 rounded-xl px-3 py-1", t.off ? "bg-danger-light" : "bg-paper-dim")}>
                <button type="button" role="switch" aria-checked={!t.off} aria-label={`Hiện ${s.name} cho khách trong tháng ${num(m)}`} onClick={() => edit(t.slug, (x) => ({ ...x, off: x.off ? undefined : true }))} className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-ink">
                  <span className="flex items-center gap-2">
                    {t.off ? <EyeOff className="h-4 w-4 shrink-0" /> : <Eye className="h-4 w-4 shrink-0" />}
                    {t.off ? `Đang ẩn trong tháng ${num(m)}` : `Khách đang thấy trong tháng ${num(m)}`}
                  </span>
                  <span aria-hidden className={cn("flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors", t.off ? "bg-ink-muted" : "bg-[#1a7a45]")}>
                    <span className={cn("h-6 w-6 rounded-full bg-white shadow transition-transform", !t.off && "translate-x-5")} />
                  </span>
                </button>
                {using.length > 1 && (
                  <p className="flex flex-wrap items-center gap-x-4 pb-1 text-sm">
                    {(mixed || !t.off) && <button type="button" onClick={() => showAll(s.family, false)} className="min-h-9 font-medium text-teal-dark underline">Ẩn ở mọi tháng</button>}
                    {(mixed || t.off) && <button type="button" onClick={() => showAll(s.family, true)} className="min-h-9 font-medium text-teal-dark underline">Hiện ở mọi tháng</button>}
                  </p>
                )}
              </div>

              <label className="mt-4 block text-sm font-semibold text-ink">
                Tên chuyến đi <span className="font-normal text-ink-muted">(đổi ở mọi tháng)</span>
                <Input value={nameOf(s)} maxLength={100} onChange={(e) => setName(s, e.target.value)} className="mt-1 text-base font-normal sm:text-sm" />
              </label>
              {doc.names[s.family] !== undefined && <Button type="button" variant="link" size="sm" className="mt-1.5 text-teal-dark" onClick={() => setName(s, s.name)}>Dùng lại tên gốc</Button>}

              <div>
              <Button type="button" variant="outline" size="sm" className="mt-3" aria-expanded={picking === t.slug} onClick={() => setPicking(picking === t.slug ? null : t.slug)}><ImagePlus className="h-4 w-4" /> Đổi ảnh bìa</Button>
              </div>
              {picking === t.slug && (
                <div className="mt-2 rounded-xl bg-paper-dim p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={doc.covers[s.family] ?? s.img} alt={`Ảnh bìa đang dùng của ${s.name}`} className="aspect-[16/9] w-full rounded-xl object-cover sm:max-w-sm" />
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className={cn("inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-teal px-5 text-sm font-medium text-white focus-within:ring-2 focus-within:ring-teal focus-within:ring-offset-2 hover:bg-teal-dark", uploading && "pointer-events-none opacity-50")}>
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {uploading ? "Đang tải ảnh" : "Tải ảnh từ máy"}
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => {
                          pickFile(s, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {doc.covers[s.family] && <Button type="button" variant="outline" className="bg-white" disabled={uploading} onClick={() => setCover(s, null)}>Dùng lại ảnh gốc</Button>}
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">Hoặc chọn ảnh có sẵn của tour. Nên dùng ảnh ngang. Ảnh bìa đổi ở mọi tháng có tour này.</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {s.images.map((x) => {
                      const on = (doc.covers[s.family] ?? s.img) === x.src;
                      return (
                        <button key={x.src} type="button" aria-pressed={on} aria-label={x.alt} disabled={uploading} onClick={() => setCover(s, x.src === s.img ? null : x.src)} className={cn("overflow-hidden rounded-xl border-[3px]", on ? "border-teal-dark" : "border-transparent hover:border-teal")}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={small(x.src)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="mt-5 text-sm font-semibold text-ink">Ngày đi</p>
              {!t.dates.length && <p className="mt-1 text-sm text-ink-muted">Chưa có ngày, khách sẽ thấy “VivaTrip báo theo lịch tàu”.</p>}
              <div className="mt-2 space-y-2">
                {t.dates.map((d, i) => {
                  const set = (v: Partial<typeof d>) => edit(t.slug, (x) => ({ ...x, dates: x.dates.map((y, j) => (j === i ? { ...y, ...v } : y)) }));
                  return (
                    <div key={i} className="flex items-start gap-2">
                      <DateBox
                        value={d.date}
                        month={m}
                        months={months}
                        onPick={(date) => {
                          set({ date });
                          settle(date, t.slug);
                        }}
                      />
                      <select aria-label="Tình trạng ngày đi" value={d.firm ? "1" : ""} onChange={(e) => set({ firm: !!e.target.value })} className="h-11 rounded-xl border border-border bg-white px-2 text-sm text-ink">
                        <option value="1">Đã chốt</option>
                        <option value="">Dự kiến</option>
                      </select>
                      <Button type="button" variant="ghost" size="icon" aria-label="Xoá ngày này" onClick={() => edit(t.slug, (x) => ({ ...x, dates: x.dates.filter((_, j) => j !== i) }))}><X className="h-4 w-4" /></Button>
                    </div>
                  );
                })}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => edit(t.slug, (x) => ({ ...x, dates: [...x.dates, { date: "", firm: true }] }))}><Plus className="h-4 w-4" /> Thêm ngày đi</Button>
              <p className="mt-1.5 text-sm text-ink-muted">Gõ ngày/tháng, ví dụ 15/6, hoặc bấm hình lịch để chọn. Ngày của tháng khác thì tour tự nhảy sang tháng đó.</p>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink">{t.own ? `Giá riêng tháng ${num(m)}` : "Giá chung"} (đồng / người)</p>
                <button type="button" role="switch" aria-checked={!t.own} onClick={() => edit(t.slug, (x) => ({ ...x, own: x.own ? null : structuredClone(common(s)) }))} className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-ink">
                  Đồng bộ giá
                  <span aria-hidden className={cn("flex h-7 w-12 items-center rounded-full p-0.5 transition-colors", t.own ? "bg-ink-muted" : "bg-[#1a7a45]")}>
                    <span className={cn("h-6 w-6 rounded-full bg-white shadow transition-transform", !t.own && "translate-x-5")} />
                  </span>
                </button>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.own
                  ? `Chỉ đổi giá tháng ${num(m)}. Bật đồng bộ để quay về giá chung.`
                  : synced.length > 1
                    ? `Sửa ở đây là đổi giá tháng ${synced.map(num).join(", ")}. Muốn tháng ${num(m)} có giá riêng thì tắt đồng bộ.`
                    : `Thêm tour này vào tháng khác thì tháng đó tự lấy giá này. Muốn tháng ${num(m)} có giá riêng thì tắt đồng bộ.`}
              </p>
              <div className="mt-2 space-y-3">
                {Object.entries(p.cabins).map(([name, c]) => {
                  const set = (k: "price" | "single", v: string) => setPrice(t, (x) => ({ ...x, cabins: { ...x.cabins, [name]: { ...x.cabins[name], [k]: read(v) } } }));
                  return (
                    <fieldset key={name} className="grid grid-cols-2 gap-x-3">
                      <legend className="mb-1 text-sm text-ink">{name}</legend>
                      <label className="text-xs text-ink-muted">Giá 1 người<Input inputMode="numeric" placeholder="Liên hệ" value={show(c.price)} onChange={(e) => set("price", e.target.value)} />{!!pct && !!c.price && <Seen n={withPercent(c.price, pct)} />}</label>
                      <label className="text-xs text-ink-muted">Thêm khi ở một mình<Input inputMode="numeric" placeholder="Không hiện" value={show(c.single)} onChange={(e) => set("single", e.target.value)} />{!!pct && !!c.single && <Seen n={withPercent(c.single, pct)} />}</label>
                    </fieldset>
                  );
                })}
              </div>
              <label className="mt-4 block text-sm font-semibold text-ink">
                Ghi chú dưới bảng giá <span className="font-normal text-ink-muted">(mỗi dòng một ý)</span>
                <textarea rows={3} value={p.notes.join("\n")} onChange={(e) => setPrice(t, (x) => ({ ...x, notes: e.target.value.split("\n") }))} className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-base font-normal text-ink sm:text-sm" />
              </label>

              <Button type="button" variant="outline" size="sm" className="mt-3" aria-expanded={copying === t.slug} onClick={() => setCopying(copying === t.slug ? null : t.slug)}><Copy className="h-4 w-4" /> Chép tour sang tháng khác</Button>
              {copying === t.slug && (
                <div className="mt-2 rounded-xl bg-paper-dim p-3">
                  <p className="text-sm text-ink-muted">Bấm vào tháng muốn chép sang. Tháng đã có tour này thì chỉ chép giá, giữ nguyên ngày đi.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {months.filter((x) => x !== m).map((x) => <Button key={x} type="button" variant="outline" size="sm" className="bg-white" onClick={() => copyTo(t, x)}>Tháng {num(x)}</Button>)}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {adding ? (
          <section aria-label="Chọn tour để thêm" className="rounded-2xl border-2 border-teal bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-ink">Chọn tour thêm vào tháng {num(m)}</h3>
              <Button type="button" variant="ghost" size="icon" aria-label="Đóng" onClick={() => setAdding(false)}><X className="h-4 w-4" /></Button>
            </div>
            <div className="mt-2 divide-y divide-border">
              {free.map((s) => (
                <button key={s.slug} type="button" onClick={() => add(s)} className="flex w-full items-center gap-3 py-3 text-left hover:bg-paper-dim">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgOf(s)} alt="" className="h-14 w-[72px] shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 text-sm leading-snug text-ink"><b className="block">{nameOf(s)}</b><span className="text-ink-muted">{s.duration} · {s.ship}</span></span>
                  <Plus className="h-5 w-5 shrink-0 text-teal-dark" />
                </button>
              ))}
              {!free.length && <p className="py-3 text-sm text-ink-muted">Tháng này đã có đủ mọi tour trong kho.</p>}
            </div>
            <p className="mt-2 text-sm text-ink-muted">Muốn có tour với lịch trình mới, gửi file hoặc link cho trợ lý làm lịch trình. Làm xong tour tự hiện ở đây.</p>
          </section>
        ) : (
          <Button type="button" variant="outline" className="w-full border-dashed border-teal text-teal-dark" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Thêm tour vào tháng {num(m)}</Button>
        )}
      </div>
      </div>
      )}

      {isDirty && (
        <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center gap-2 rounded-2xl border border-border bg-white p-3 shadow-float sm:bottom-4">
          <p className="min-w-0 flex-1 text-sm leading-snug text-ink">Chưa lưu: {unsaved.join(", ")}</p>
          <Button type="button" variant="ghost" disabled={busy || uploading} className="px-3" onClick={() => setDoc(saved)}>Bỏ sửa</Button>
          <Button type="button" disabled={busy || uploading} onClick={save}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Lưu</Button>
        </div>
      )}
    </>
  );
}
