"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COVER_DIR, type Covers, type PlanMonths, type PlanTour } from "@/lib/cruise-plan-core";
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
  blank: PlanTour;
}
const show = (n: number | null) => (n ? new Intl.NumberFormat("vi-VN").format(n) : "");
const read = (s: string) => Number(s.replace(/\D/g, "")) || null;
const num = (m: string) => Number(m.slice(5));
const small = (src: string) => thumb({ src, alt: "" });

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
const lastDay = (m: string) => `${m}-${new Date(Date.UTC(Number(m.slice(0, 4)), num(m), 0)).getUTCDate()}`;

/** Admin xếp tour, ngày đi, giá cho từng tháng */
export function CruisePlanner({ rev: rev0, plan: plan0, covers: covers0, stock, start }: { rev: string; plan: PlanMonths; covers: Covers; stock: StockTour[]; start: string }) {
  const [rev, setRev] = useState(rev0);
  const [saved, setSaved] = useState(plan0);
  const [plan, setPlan] = useState(plan0);
  const [savedCovers, setSavedCovers] = useState(covers0);
  const [covers, setCovers] = useState(covers0);
  const [picking, setPicking] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [m, setM] = useState(start);
  const [adding, setAdding] = useState(false);
  const [copying, setCopying] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const months = Object.keys(plan0).sort();
  const dirty = months.filter((x) => JSON.stringify(plan[x]) !== JSON.stringify(saved[x]));
  const dirtyCovers = [...new Set(stock.map((s) => s.family))].filter((f) => covers[f] !== savedCovers[f]);
  const isDirty = dirty.length > 0 || dirtyCovers.length > 0;
  const imgOf = (s: StockTour) => small(covers[s.family] ?? s.img);
  const of = (slug: string) => stock.find((s) => s.slug === slug)!;
  const fam = (slug: string) => of(slug).family;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const edit = (slug: string, f: (t: PlanTour) => PlanTour) => setPlan((p) => ({ ...p, [m]: p[m].map((t) => (t.slug === slug ? f(t) : t)) }));
  const list = plan[m];
  const free = stock.filter((s) => s.slug === s.family && !list.some((t) => fam(t.slug) === s.family));

  function add(s: StockTour) {
    setPlan((p) => ({ ...p, [m]: [...p[m], s.blank] }));
    setAdding(false);
    toast.success(`Đã thêm vào tháng ${num(m)}. Giá đang điền sẵn theo giá gốc, bạn kiểm tra lại rồi bấm Lưu.`);
  }
  function copyTo(t: PlanTour, to: string) {
    setPlan((p) => {
      const has = p[to].some((x) => fam(x.slug) === fam(t.slug));
      return { ...p, [to]: has ? p[to].map((x) => (fam(x.slug) === fam(t.slug) ? { ...x, cabins: t.cabins, notes: t.notes } : x)) : [...p[to], { ...t, dates: [] }] };
    });
    toast.success(`Đã chép giá sang tháng ${num(to)}. Nhớ nhập ngày đi của tháng ${num(to)}.`);
  }
  const setCover = (s: StockTour, src: string | null) =>
    setCovers(({ [s.family]: _old, ...rest }) => (src ? { ...rest, [s.family]: src } : rest));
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
    const res = await fetch("/api/admin/cruise-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rev, months: Object.fromEntries(dirty.map((x) => [x, plan[x]])), covers: Object.fromEntries(dirtyCovers.map((f) => [f, covers[f] ?? null])) }) }).catch(() => null);
    const r = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok || r?.error) return toast.error(r?.error ?? "Không lưu được, vui lòng thử lại");
    setRev(r.rev);
    setPlan((p) => ({ ...p, ...r.months }));
    setSaved((p) => ({ ...p, ...r.months }));
    setCovers(r.covers);
    setSavedCovers(r.covers);
    toast.success("Đã lưu. Trang khách đã đổi.");
  }

  return (
    <>
      <div role="group" aria-label="Chọn tháng" className="mt-5 grid grid-cols-5 gap-2">
        {months.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === m}
            onClick={() => {
              setM(x);
              setAdding(false);
              setCopying(null);
              setPicking(null);
            }}
            className={cn("rounded-xl border px-1 py-2 text-center leading-tight", x === m ? "border-teal-dark bg-teal-dark text-white" : "border-border bg-white text-ink hover:border-teal")}
          >
            <b className="block text-[15px]">T{num(x)}</b>
            <span className={cn("block text-xs", x === m ? "text-white" : "text-ink-muted")}>{plan[x].length} tour</span>
            {dirty.includes(x) && <span className={cn("block text-xs font-bold", x === m ? "text-white" : "text-teal-dark")}>chưa lưu</span>}
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ink">Tháng {num(m)}/{m.slice(0, 4)}</h2>
        <a href={`https://baogia.vivatrip.vn/tau-cao-cap#thang-${num(m)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1 text-sm font-medium text-teal-dark">
          Xem trang khách <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mt-3 space-y-4">
        {!list.length && <p className="rounded-xl bg-paper-dim p-4 text-sm text-ink-muted">Tháng này chưa có tour. Bấm “Thêm tour” bên dưới.</p>}
        {list.map((t) => {
          const s = of(t.slug);
          return (
            <section key={t.slug} aria-label={s.name} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgOf(s)} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold leading-snug text-ink">{s.name}</h3>
                  <p className="text-sm text-ink-muted">{s.duration} · {s.ship}</p>
                  <p className="text-sm text-ink-muted">{s.flight}</p>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label={`Bỏ ${s.name} khỏi tháng ${num(m)}`} onClick={() => setPlan((p) => ({ ...p, [m]: p[m].filter((x) => x.slug !== t.slug) }))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <Button type="button" variant="outline" size="sm" className="mt-3" aria-expanded={picking === t.slug} onClick={() => setPicking(picking === t.slug ? null : t.slug)}><ImagePlus className="h-4 w-4" /> Đổi ảnh bìa</Button>
              {picking === t.slug && (
                <div className="mt-2 rounded-xl bg-paper-dim p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={covers[s.family] ?? s.img} alt={`Ảnh bìa đang dùng của ${s.name}`} className="aspect-[16/9] w-full rounded-xl object-cover sm:max-w-sm" />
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
                    {covers[s.family] && <Button type="button" variant="outline" className="bg-white" disabled={uploading} onClick={() => setCover(s, null)}>Dùng lại ảnh gốc</Button>}
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">Hoặc chọn ảnh có sẵn của tour. Nên dùng ảnh ngang. Ảnh bìa đổi ở mọi tháng có tour này.</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {s.images.map((x) => {
                      const on = (covers[s.family] ?? s.img) === x.src;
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
                    <div key={i} className="flex items-center gap-2">
                      <Input type="date" aria-label="Ngày đi" min={`${m}-01`} max={lastDay(m)} value={d.date} onChange={(e) => set({ date: e.target.value })} className="min-w-0 flex-1 px-2.5" />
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

              <p className="mt-5 text-sm font-semibold text-ink">Giá riêng của tháng {num(m)} (đồng / người)</p>
              <p className="text-sm text-ink-muted">Sửa ở đây chỉ đổi giá tháng {num(m)}, các tháng khác giữ nguyên.</p>
              <div className="mt-2 space-y-3">
                {Object.entries(t.cabins).map(([name, c]) => {
                  const set = (k: "price" | "single", v: string) => edit(t.slug, (x) => ({ ...x, cabins: { ...x.cabins, [name]: { ...x.cabins[name], [k]: read(v) } } }));
                  return (
                    <fieldset key={name} className="grid grid-cols-2 gap-x-3">
                      <legend className="mb-1 text-sm text-ink">{name}</legend>
                      <label className="text-xs text-ink-muted">Giá 1 người<Input inputMode="numeric" placeholder="Liên hệ" value={show(c.price)} onChange={(e) => set("price", e.target.value)} /></label>
                      <label className="text-xs text-ink-muted">Thêm khi ở một mình<Input inputMode="numeric" placeholder="Không hiện" value={show(c.single)} onChange={(e) => set("single", e.target.value)} /></label>
                    </fieldset>
                  );
                })}
              </div>
              <label className="mt-4 block text-sm font-semibold text-ink">
                Ghi chú dưới bảng giá <span className="font-normal text-ink-muted">(mỗi dòng một ý)</span>
                <textarea rows={3} value={t.notes.join("\n")} onChange={(e) => edit(t.slug, (x) => ({ ...x, notes: e.target.value.split("\n") }))} className="mt-1 w-full rounded-xl border border-border px-3 py-2 text-base font-normal text-ink sm:text-sm" />
              </label>

              <Button type="button" variant="outline" size="sm" className="mt-3" aria-expanded={copying === t.slug} onClick={() => setCopying(copying === t.slug ? null : t.slug)}><Copy className="h-4 w-4" /> Chép tour và giá sang tháng khác</Button>
              {copying === t.slug && (
                <div className="mt-2 rounded-xl bg-paper-dim p-3">
                  <p className="text-sm text-ink-muted">Bấm vào tháng muốn chép sang. Tháng đã có tour này thì chỉ đổi giá, giữ nguyên ngày đi.</p>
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
                  <span className="min-w-0 flex-1 text-sm leading-snug text-ink"><b className="block">{s.name}</b><span className="text-ink-muted">{s.duration} · {s.ship}</span></span>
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

      {isDirty && (
        <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center gap-2 rounded-2xl border border-border bg-white p-3 shadow-float sm:bottom-4">
          <p className="min-w-0 flex-1 text-sm leading-snug text-ink">Chưa lưu: {[dirty.length ? `tháng ${dirty.map(num).join(", ")}` : "", dirtyCovers.length ? "ảnh bìa" : ""].filter(Boolean).join(" và ")}</p>
          <Button type="button" variant="ghost" disabled={busy || uploading} className="px-3" onClick={() => {
            setPlan(saved);
            setCovers(savedCovers);
          }}>Bỏ sửa</Button>
          <Button type="button" disabled={busy || uploading} onClick={save}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Lưu</Button>
        </div>
      )}
    </>
  );
}
