"use client";

import { useEffect, useState, type Dispatch, type KeyboardEvent, type SetStateAction } from "react";
import { ExternalLink, Eye, EyeOff, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Doc, StockTour } from "@/components/admin/cruise-planner";
import { MAX_PERCENT, datesText, newTour, samePrice, settleDates, typedDates, withPercent, type PlanTour, type Price } from "@/lib/cruise-plan-core";
import { cn } from "@/lib/utils";

const num = (m: string) => Number(m.slice(5));
const show = (n: number | null | undefined) => (n ? new Intl.NumberFormat("vi-VN").format(n) : "");
const read = (s: string) => Number(s.replace(/\D/g, "")) || null;
const signed = (n: number) => (n > 0 ? `+${n}%` : n ? `−${-n}%` : "Giá gốc");
type Field = "price" | "single";
/** Ô đang chọn: tháng rỗng = cột giá chung */
interface At { family: string; month: string; cabin: string; k: Field }

/** Enter / mũi tên lên xuống đi sang ô cùng cột như Excel */
function move(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const col = [...document.querySelectorAll<HTMLInputElement>(`[data-col="${e.currentTarget.dataset.col}"]`)];
    const to = col[col.indexOf(e.currentTarget) + (e.key === "ArrowUp" ? -1 : 1)];
    if (to) to.focus();
    else e.currentTarget.blur();
  }
}

/** Ô nhập: rời ô hoặc Enter mới nhận, Esc bỏ */
function Cell({ value, col, label, placeholder, className, onFocus, onDone }: { value: string; col: string; label: string; placeholder?: string; className?: string; onFocus?: () => void; onDone: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <input
      value={text}
      data-col={col}
      aria-label={label}
      title={value || undefined}
      placeholder={placeholder}
      autoComplete="off"
      inputMode="text"
      onFocus={(e) => {
        e.target.select();
        onFocus?.();
      }}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        if (text === value) return;
        onDone(text);
        setText(value); // nhận thì giá trị mới tự đổ về, gõ sai thì trả lại như cũ
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setText(value);
        move(e);
      }}
      className={cn("block h-9 w-full scroll-ml-[230px] scroll-mt-20 bg-transparent px-1.5 text-right text-base tabular-nums text-ink outline-none placeholder:text-ink-muted focus:relative focus:z-[1] focus:bg-white focus:ring-2 focus:ring-inset focus:ring-teal sm:text-[13px]", className)}
    />
  );
}

/** Bảng tổng kiểu Excel: hàng = tour và hạng cabin, cột = tháng. Sửa ngày đi, giá, % ngay trong ô. */
export function CruiseSheet({ doc, setDoc, months, stock, nameOf, changed, onOpen }: { doc: Doc; setDoc: Dispatch<SetStateAction<Doc>>; months: string[]; stock: StockTour[]; nameOf: (s: StockTour) => string; changed: string[]; onOpen: (month: string) => void }) {
  const [single, setSingle] = useState(false);
  const [at, setAt] = useState<At | null>(null);
  const rows = stock.filter((s) => s.slug === s.family);
  const famOf = (slug: string) => stock.find((s) => s.slug === slug)?.family;
  const tourAt = (d: Doc, m: string, family: string) => d.months[m].find((t) => famOf(t.slug) === family);
  const common = (d: Doc, s: StockTour) => d.prices[s.family] ?? s.price;
  const put = (d: Doc, m: string, family: string, f: (t: PlanTour) => PlanTour): Doc => ({ ...d, months: { ...d.months, [m]: d.months[m].map((t) => (famOf(t.slug) === family ? f(t) : t)) } });
  const change = (p: Price, a: Pick<At, "cabin" | "k">, v: number | null): Price => ({ ...p, cabins: { ...p.cabins, [a.cabin]: { ...p.cabins[a.cabin], [a.k]: v } } });

  function setPrice(s: StockTour, a: At, text: string) {
    const v = read(text);
    if (text.trim() && !v) return toast.error("Giá chỉ gồm chữ số. Để trống là “Liên hệ”.");
    if (v && a.k === "price" && v < 1_000_000) toast.warning(`Giá ${show(v)}đ có vẻ thiếu số 0, bạn xem lại nhé.`);
    setDoc((d) => {
      const c = common(d, s);
      if (!a.month) {
        const p = change(c, a, v);
        const { [s.family]: _, ...rest } = d.prices;
        return { ...d, prices: samePrice(p, s.price) ? rest : { ...rest, [s.family]: p } };
      }
      return put(d, a.month, s.family, (t) => {
        const own = change(t.own ?? c, a, v);
        return { ...t, own: samePrice(own, c) ? null : own };
      });
    });
  }
  function setDates(s: StockTour, m: string, text: string) {
    const list = typedDates(text, m, tourAt(doc, m, s.family)?.dates ?? []);
    if (!list) return toast.error("Ngày chưa đúng. Gõ ví dụ: 6, 13, 20? (dấu ? là dự kiến).");
    const far = list.find((x) => !months.includes(x.date.slice(0, 7)));
    if (far) return toast.error(`Chỉ nhận ngày từ tháng ${num(months[0])} đến tháng ${num(months[months.length - 1])}/${m.slice(0, 4)}.`);
    const moved = [...new Set(list.map((x) => x.date.slice(0, 7)).filter((x) => x !== m))];
    setDoc((d) => {
      const next = put(d, m, s.family, (t) => ({ ...t, dates: list }));
      return moved.length ? { ...next, months: settleDates(next.months) } : next;
    });
    if (moved.length) toast.success(`Đã chuyển ngày sang tháng ${moved.map(num).join(", ")}.`);
  }
  const setPct = (m: string, n: number) =>
    setDoc((d) => {
      const { [m]: _, ...rest } = d.percents;
      return { ...d, percents: n ? { ...rest, [m]: n } : rest };
    });

  const sel = at && rows.find((s) => s.family === at.family);
  const selTour = at?.month && sel ? tourAt(doc, at.month, sel.family) : undefined;
  const selPrice = at && sel ? (selTour?.own ?? common(doc, sel)).cabins[at.cabin]?.[at.k] : null;
  /** Lấy giá ô đang chọn làm giá chung, mọi tháng của tour theo giá này */
  function everywhere() {
    if (!at || !sel) return;
    setDoc((d) => {
      const c = change(common(d, sel), at, selPrice ?? null);
      const { [sel.family]: _, ...rest } = d.prices;
      return {
        ...d,
        prices: samePrice(c, sel.price) ? rest : { ...rest, [sel.family]: c },
        months: Object.fromEntries(Object.entries(d.months).map(([m, l]) => [m, l.map((t) => {
          if (famOf(t.slug) !== sel.family || !t.own) return t;
          const own = change(t.own, at, selPrice ?? null);
          return { ...t, own: samePrice(own, c) ? null : own };
        })])),
      };
    });
    toast.success(`${at.cabin}: mọi tháng dùng ${selPrice ? `${show(selPrice)}đ` : "“Liên hệ”"}. Nhớ bấm Lưu.`);
  }

  const left = "sticky left-0 z-[2] w-[138px] min-w-[138px] border-r-2 border-r-[#bcccd6] sm:w-[218px] sm:min-w-[218px]";
  const cell = "border-b border-r border-[#dbe4e9] p-0";
  const act = "min-h-10 rounded-lg border border-border bg-white px-3 text-sm font-medium text-ink hover:border-teal";
  return (
    <div className="mt-5">
      <div className="flex min-h-[60px] flex-wrap items-center gap-2 rounded-t-2xl border border-b-0 border-[#bcccd6] bg-[#eaf4f8] px-3 py-2.5">
        {at && sel ? (
          <>
            <p className="mr-auto text-sm leading-snug text-ink">
              <b>{nameOf(sel)}</b> · {at.month ? `Tháng ${num(at.month)}` : "Giá chung"} · {at.cabin}{at.k === "single" && ", ở một mình"}: <b className="text-teal-dark">{selPrice ? `${show(selPrice)}đ` : "Liên hệ"}</b>
              {at.month && <span className="block text-ink-muted">{selTour?.own ? "Tháng này đang dùng giá riêng" : "Đang theo giá chung"}</span>}
            </p>
            {selTour?.own && <button type="button" className={act} onClick={() => setDoc((d) => put(d, at.month, sel.family, (t) => ({ ...t, own: null })))}>Về giá chung</button>}
            {at.month && <button type="button" className={act} onClick={everywhere}>Dùng giá này cho mọi tháng</button>}
          </>
        ) : (
          <p className="mr-auto text-sm leading-relaxed text-ink">Bấm vào ô để sửa. Sửa ở cột tháng thì chỉ tháng đó đổi, sửa ở cột <b>Giá chung</b> thì mọi tháng đang theo giá chung cùng đổi.</p>
        )}
        <label className="flex min-h-10 items-center gap-2 text-sm text-ink"><input type="checkbox" checked={single} onChange={(e) => { setSingle(e.target.checked); setAt(null); }} className="h-4 w-4 accent-[#c9343e]" /> Hiện tiền ở một mình</label>
      </div>
      <div role="region" aria-label="Bảng giá tổng quan" tabIndex={0} className="max-h-[74vh] overflow-auto border border-[#bcccd6] bg-white">
        <table className="w-full border-separate border-spacing-0 text-[13px] text-ink">
          <thead>
            <tr>
              <th scope="col" className={cn(left, "top-0 z-[4] border-b-2 border-b-[#bcccd6] bg-[#0b2a45] px-2.5 py-2 text-left font-semibold text-white")}>Tour<span className="block text-xs font-normal text-white/80">Tăng giảm cả tháng</span></th>
              <th scope="col" className="sticky top-0 z-[3] min-w-[118px] sm:min-w-[100px] border-b-2 border-r border-[#bcccd6] bg-[#0b2a45] px-1.5 py-2 text-right font-semibold text-white">Giá chung</th>
              {months.map((m) => {
                const p = doc.percents[m] ?? 0;
                return (
                  <th key={m} scope="col" className="sticky top-0 z-[3] min-w-[118px] sm:min-w-[100px] border-b-2 border-r border-[#bcccd6] bg-[#0b2a45] px-1 py-1 text-right font-normal text-white">
                    <button type="button" onClick={() => onOpen(m)} title={`Mở chi tiết tháng ${num(m)}`} className="w-full px-1 text-right text-sm font-bold hover:underline">Tháng {num(m)}{changed.includes(m) && <span className="text-[#ffc38a]"> •</span>}</button>
                    <select aria-label={`Tăng giảm giá cả tháng ${num(m)}`} value={p} onChange={(e) => setPct(m, Number(e.target.value))} className={cn("mt-0.5 h-7 w-full rounded-md border-0 px-1 text-right text-xs", p ? "bg-[#ffd9b0] font-bold text-ink" : "bg-white/15 text-white [&>option]:text-ink")}>
                      {Array.from({ length: MAX_PERCENT * 2 + 1 }, (_, i) => MAX_PERCENT - i).map((n) => <option key={n} value={n}>{signed(n)}</option>)}
                    </select>
                  </th>
                );
              })}
            </tr>
          </thead>
          {rows.map((s) => {
            const c = common(doc, s);
            const lines = Object.keys(s.price.cabins).flatMap((cabin) => [{ cabin, k: "price" as Field }, ...(single ? [{ cabin, k: "single" as Field }] : [])]);
            return (
              <tbody key={s.slug} data-row={s.family}>
                <tr className="bg-[#eaf4f8]">
                  <th scope="rowgroup" className={cn(left, "border-b border-b-[#dbe4e9] bg-[#eaf4f8] px-2.5 py-2 text-left align-top font-normal")}>
                    <b className="block leading-snug">{nameOf(s)}</b>
                    <span className="block text-xs leading-snug text-ink-muted">{s.ship} · {s.duration}</span>
                    <a href={`https://baogia.vivatrip.vn/tau-cao-cap/${s.slug}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-dark underline">Lịch trình <ExternalLink className="h-3 w-3" /></a>
                  </th>
                  <td className={cn(cell, "px-1.5 text-right align-top text-xs leading-9 text-ink-muted")}>Ngày đi</td>
                  {months.map((m) => {
                    const t = tourAt(doc, m, s.family);
                    return (
                      <td key={m} className={cn(cell, "align-top", t?.off && "bg-[#e3e3e3]")}>
                        {t ? (
                          <>
                            <Cell value={datesText(t.dates, m)} col={m} label={`Ngày đi tháng ${num(m)}, ${s.name}`} placeholder="chưa có" className="font-semibold" onFocus={() => setAt(null)} onDone={(v) => setDates(s, m, v)} />
                            <button type="button" aria-pressed={!t.off} aria-label={`${t.off ? "Hiện" : "Ẩn"} ${s.name} tháng ${num(m)}`} onClick={() => setDoc((d) => put(d, m, s.family, (x) => ({ ...x, off: x.off ? undefined : true })))} className={cn("flex h-7 w-full items-center justify-end gap-1 px-1.5 text-xs", t.off ? "font-bold text-danger" : "text-[#1a7a45]")}>
                              {t.off ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {t.off ? "Đang ẩn" : "Hiện"}
                            </button>
                          </>
                        ) : (
                          <button type="button" aria-label={`Thêm ${s.name} vào tháng ${num(m)}`} onClick={() => setDoc((d) => ({ ...d, months: { ...d.months, [m]: [...d.months[m], newTour(s.slug)] } }))} className="flex h-9 w-full items-center justify-end gap-0.5 px-1.5 text-xs text-ink-muted hover:text-teal-dark"><Plus className="h-3.5 w-3.5" /> Thêm</button>
                        )}
                      </td>
                    );
                  })}
                </tr>
                {lines.map(({ cabin, k }) => (
                  <tr key={cabin + k}>
                    <th scope="row" className={cn(left, "border-b border-b-[#dbe4e9] bg-white px-2.5 py-1 text-left font-normal leading-tight", k === "single" && "pl-5 text-ink-muted")}>{k === "single" ? "Thêm khi ở một mình" : cabin}</th>
                    <td className={cn(cell, "bg-[#f6fafc] align-top")}>
                      <Cell value={show(c.cabins[cabin]?.[k])} col="chung" label={`Giá chung ${cabin}${k === "single" ? " ở một mình" : ""}, ${s.name}`} placeholder={k === "price" ? "Liên hệ" : "–"} onFocus={() => setAt({ family: s.family, month: "", cabin, k })} onDone={(v) => setPrice(s, { family: s.family, month: "", cabin, k }, v)} />
                    </td>
                    {months.map((m) => {
                      const t = tourAt(doc, m, s.family);
                      if (!t) return <td key={m} className={cn(cell, "bg-[#f4f4f2]")} />;
                      const v = (t.own ?? c).cabins[cabin]?.[k];
                      const pct = doc.percents[m] ?? 0;
                      const diff = !!t.own && (v ?? null) !== (c.cabins[cabin]?.[k] ?? null);
                      return (
                        <td key={m} className={cn(cell, "align-top", t.off ? "bg-[#ececec]" : diff && "bg-[#fff0dc]")}>
                          <Cell value={show(v)} col={m} label={`${cabin}${k === "single" ? " ở một mình" : ""} tháng ${num(m)}, ${s.name}`} placeholder={k === "price" ? "Liên hệ" : "–"} className={cn(diff && "font-bold", t.off && "text-ink-muted")} onFocus={() => setAt({ family: s.family, month: m, cabin, k })} onDone={(x) => setPrice(s, { family: s.family, month: m, cabin, k }, x)} />
                          {!!pct && !!v && <span title="Giá khách thấy sau tăng giảm" className="-mt-1.5 block px-1.5 pb-1 text-right text-xs font-semibold tabular-nums text-teal-dark">{show(withPercent(v, pct))}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 rounded-b-2xl border border-t-0 border-[#bcccd6] bg-white px-3 py-2.5 text-[13px] text-ink">
        <li className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded-sm border border-[#e8c79a] bg-[#fff0dc]" /> Giá riêng của tháng</li>
        <li className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded-sm border border-[#c4c4c4] bg-[#e3e3e3]" /> Đang ẩn với khách</li>
        <li><b className="text-teal-dark">Số đỏ nhỏ</b>: giá khách thấy sau khi tăng giảm %</li>
        <li>Ngày đi: gõ <b>6, 13, 20?</b> (dấu ? là dự kiến)</li>
      </ul>
    </div>
  );
}
