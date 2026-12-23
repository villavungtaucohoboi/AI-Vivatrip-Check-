import { nz, type SheetGrid } from "@/lib/price-sync/sheet-html";

/**
 * SO BẢNG GIÁ KHÁCH SẠN (1 khách sạn = 1 tab) VỚI GIÁ ĐANG LƯU — chỉ bằng quy tắc, không dùng AI.
 *
 * Cách làm: giá đang lưu của mỗi hạng phòng / giai đoạn được "neo" vào đúng Ô trong bảng của đối tác
 *  1. mỗi hạng phòng → các dòng có tên giống;
 *  2. mỗi giai đoạn (ngày thường / cuối tuần) → cột mà ĐA SỐ hạng phòng có giá trùng;
 *  3. đọc ô (dòng hạng phòng × cột giai đoạn): số khác giá đang lưu = đối tác đã đổi giá.
 * Có bản chụp lần trước thì neo trên bản cũ (chắc hơn) rồi đọc đúng ô đó ở bản mới.
 */
export type Slot = "wd" | "we" | "fri";
export interface SyncRate {
  id: string;
  room_type: string;
  rate_plan?: string | null;
  period_prices?: Record<string, { wd?: number | null; we?: number | null; fri?: number | null }> | null;
}
export interface SyncPeriod {
  key: string;
  name: string;
  ranges: { from: string; to: string }[];
}
export interface PriceChange {
  rateId: string;
  room: string;
  periodKey: string;
  period: string;
  slot: Slot;
  old: number;
  new: number;
}
export interface HotelDiff {
  /** số giá đang lưu / số giá tìm được đúng ô */
  total: number;
  bound: number;
  changes: PriceChange[];
  /** true = có bản chụp lần trước để đối chiếu từng ô (chắc chắn); false = lần đầu, chỉ suy đoán */
  sure: boolean;
  /** số ô giá / dòng giá trong bảng đã đổi mà web KHÔNG tự gắn được vào giá đang lưu → cần AI đọc hoặc xem tay */
  otherCells: number;
  /** ngày xa nhất có giá: trong bảng đối tác và đang lưu */
  sheetUntil: string | null;
  dbUntil: string | null;
  /** đoạn chữ mới xuất hiện so với bản chụp lần trước (bỏ các số đã xử lý) */
  newLines: string[];
}

/** Số tiền ghi trong 1 ô. Ô có giá cũ gạch ngang → bỏ giá cũ. "1.450" (nghìn) → 1.450.000 */
export function cellMoney(v: string): number | null {
  const s = v.replace(/~~[\s\S]*?~~/g, " ").trim();
  if (!s || s.length > 60) return null;
  const all = [...s.matchAll(/\d{1,3}(?:[.,]\d{3})+(?![\d])|\d{4,}/g)].map((m) => Number(m[0].replace(/[.,]/g, "")));
  if (all.length !== 1) return null;
  if (/^\D*20[2-3]\d\D*$/.test(s)) return null; // năm "2027"
  if (/\d\s*[/%]|\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{2,4}/.test(s.replace(/\/\s*(đêm|phòng|khách|người|night|room)/gi, ""))) return null;
  if (/(^|\D)0\d{8,}/.test(s)) return null; // số điện thoại
  const n = all[0] < 100_000 ? all[0] * 1000 : all[0];
  return n > 400_000_000 ? null : n;
}

const GENERIC = new Set(["room", "phong", "hang", "loai", "with", "and", "or", "the", "bed", "m2", "sqm", "view"]);
const toks = (s: string) => nz(s).split(" ").filter((w) => w && !GENERIC.has(w) && !/^\d+m2?$/.test(w));
/** Mức giống nhau giữa tên hạng phòng đã lưu và chữ trong dòng (0–1) */
function nameScore(room: string[], label: string[]): number {
  if (!room.length || !label.length) return 0;
  const L = new Set(label);
  const hit = room.filter((w) => L.has(w)).length;
  if (!hit) return 0;
  const R = new Set(room);
  const extra = label.slice(0, 14).filter((w) => !R.has(w) && !/^\d+$/.test(w)).length;
  return hit / room.length - Math.min(0.3, extra * 0.05);
}

interface Row {
  r: number;
  table: number;
  label: string[];
  money: (number | null)[];
}
function analyse(g: SheetGrid): Row[] {
  const out: Row[] = [];
  let table = 0;
  let hadMoney = false;
  g.rows.forEach((row, r) => {
    const money = row.map(cellMoney);
    const has = money.some((x) => x != null);
    if (!has) {
      if (hadMoney && row.some(Boolean)) table++;
      hadMoney = false;
      return;
    }
    hadMoney = true;
    const label: string[] = [];
    const seen = new Set<string>();
    row.forEach((v, c) => {
      if (money[c] == null && v && v.length < 160 && !seen.has(v)) {
        seen.add(v);
        label.push(...toks(v));
      }
    });
    out.push({ r, table, label, money });
  });
  return out;
}

type Bind = { rate: number; key: string; slot: Slot; price: number; cell: { r: number; c: number } | null };

function bindAll(g: SheetGrid, rates: SyncRate[]): Bind[] {
  const rows = analyse(g);
  const want: Bind[] = [];
  rates.forEach((rt, i) => {
    for (const [key, v] of Object.entries(rt.period_prices ?? {}))
      for (const slot of ["wd", "we", "fri"] as Slot[]) {
        const p = Number(v?.[slot] ?? 0);
        if (p > 0) want.push({ rate: i, key, slot, price: p, cell: null });
      }
  });
  // dòng ứng viên của từng hạng phòng
  const cand = rates.map((rt, i) => {
    const name = toks(`${rt.room_type}`);
    const prices = new Set(want.filter((w) => w.rate === i).map((w) => w.price));
    return rows
      .map((row) => {
        const ns = nameScore(name, row.label);
        const vs = new Set(row.money.filter((m): m is number => m != null && prices.has(m))).size;
        return { row, ns, vs };
      })
      .filter((x) => x.ns >= 0.55 || (x.vs >= 2 && x.ns > 0) || (x.vs >= 3 && x.vs >= prices.size * 0.8));
  });
  const slots = [...new Set(want.map((w) => `${w.key}|${w.slot}`))];
  for (const s of slots) {
    const ws = want.filter((w) => `${w.key}|${w.slot}` === s);
    // bầu chọn (bảng, cột) mà nhiều hạng phòng có giá trùng nhất
    const vote = new Map<string, { table: number; c: number; rates: Set<number>; ns: number }>();
    for (const w of ws)
      for (const { row, ns } of cand[w.rate])
        row.money.forEach((m, c) => {
          if (m !== w.price) return;
          const k = `${row.table}|${c}`;
          const v = vote.get(k) ?? { table: row.table, c, rates: new Set<number>(), ns: 0 };
          if (!v.rates.has(w.rate)) v.ns += ns;
          v.rates.add(w.rate);
          vote.set(k, v);
        });
    const best = [...vote.values()].sort((a, b) => b.rates.size - a.rates.size || b.ns - a.ns || a.table - b.table || a.c - b.c)[0];
    if (!best) continue;
    const used = new Set<number>();
    const pick = (w: Bind, exact: boolean) => {
      const opts = cand[w.rate]
        .filter(({ row }) => row.table === best.table && row.money[best.c] != null && !used.has(row.r) && (exact ? row.money[best.c] === w.price : true))
        .sort((a, b) => b.ns - a.ns || a.row.r - b.row.r);
      const top = opts[0];
      if (!top) return;
      // giá khác đi: chỉ nhận khi tên hạng phòng khớp rõ và không có 2 dòng giống ngang nhau
      if (!exact && (top.ns < 0.75 || (opts[1] && opts[1].ns > top.ns - 0.05))) return;
      w.cell = { r: top.row.r, c: best.c };
      used.add(top.row.r);
    };
    ws.forEach((w) => pick(w, true));
    // chỉ suy ra ô bị đổi giá khi cột đã được xác nhận bởi ít nhất 2 hạng phòng khác (hoặc 1 nếu chỉ có 2 hạng)
    if (best.rates.size >= Math.min(2, ws.length - 1) && best.rates.size > 0) ws.filter((w) => !w.cell).forEach((w) => pick(w, false));
    // đa số hạng phòng chưa có ô → cột này không đáng tin
    if (best.rates.size < ws.length * 0.34 && ws.length > 2) ws.forEach((w) => w.cell && w.price !== rows.find((x) => x.r === w.cell!.r)?.money[w.cell.c] && (w.cell = null));
  }
  return want;
}

/** Chữ nhận diện 1 dòng (bỏ số tiền) để tìm lại dòng đó ở bản mới khi đối tác chèn / xoá dòng */
const sig = (row: string[]) => nz([...new Set(row.filter((v) => v && cellMoney(v) == null))].join(" ")).slice(0, 200);
function mapRows(a: SheetGrid, b: SheetGrid): Map<number, number> {
  const idx = (g: SheetGrid) => {
    const seen = new Map<string, number>();
    return g.rows.map((r) => {
      const s = sig(r);
      const n = seen.get(s) ?? 0;
      seen.set(s, n + 1);
      return s ? `${s}#${n}` : "";
    });
  };
  const B = new Map(idx(b).map((k, i) => [k, i]));
  const out = new Map<number, number>();
  idx(a).forEach((k, i) => {
    if (k && B.has(k)) out.set(i, B.get(k)!);
  });
  return out;
}

/** Tiêu đề của 1 cột giá: các ô CHỮ gần nhất phía trên (VD "18/12 - 31/12 · T6 & T7") */
function heads(g: SheetGrid, r: number, c: number): string {
  const out: string[] = [];
  for (let i = r - 1; i >= 0 && r - i < 60 && out.length < 3; i--) {
    const v = g.rows[i]?.[c] ?? "";
    if (!v || cellMoney(v) != null) {
      if (out.length && !v) break;
      continue;
    }
    // ô trải ngang cả bảng (tên nhóm phòng, ghi chú) không phải tiêu đề cột
    if (v === g.rows[i]?.[0] && c > 0) continue;
    const t = nz(v);
    if (t && out[out.length - 1] !== t) out.push(t);
  }
  return out.join(" | ");
}

const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null);
/** Ngày xa nhất (có ghi năm) trong phần TIÊU ĐỀ bảng giá — không tính ghi chú dài */
export function lastDate(g: SheetGrid): string | null {
  let max: string | null = null;
  for (const row of g.rows)
    for (const v of row) {
      if (!v || v.length > 220) continue;
      for (const m of v.matchAll(/(?<![\d/.])(\d{1,2})\s*([/.-])\s*(\d{1,2})\s*\2\s*(20\d{2}|\d{2})(?!\s*[/.]?\d)/g)) {
        const y = m[4].length === 2 ? 2000 + Number(m[4]) : Number(m[4]);
        const d = y >= 2024 && y <= 2028 ? iso(y, Number(m[3]), Number(m[1])) : null;
        if (d && (!max || d > max)) max = d;
      }
    }
  return max;
}

export function diffHotel(now: SheetGrid, before: SheetGrid | null, rates: SyncRate[], periods: SyncPeriod[]): HotelDiff {
  const perName = new Map(periods.map((p) => [p.key, p.name]));
  const base = before ?? now;
  const binds = bindAll(base, rates);
  const rowMap = before ? mapRows(before, now) : null;
  // Ô (dòng, cột) của bản cũ → giá trong bản mới. Đối tác chèn / xoá CỘT thì tìm lại cột theo tiêu đề; không chắc → bỏ (null)
  const colCache = new Map<string, number | null>();
  const at = (r: number, c: number) => {
    if (!rowMap) return cellMoney(now.rows[r]?.[c] ?? "");
    const nr = rowMap.get(r);
    if (nr == null) return null;
    const h = heads(base, r, c);
    const k = `${nr}|${c}|${h}`;
    let nc = colCache.get(k);
    if (nc === undefined) {
      if (heads(now, nr, c) === h) nc = c;
      else {
        const same = (now.rows[nr] ?? []).map((_, i) => i).filter((i) => heads(now, nr, i) === h);
        nc = h && same.length === 1 ? same[0] : null;
      }
      colCache.set(k, nc);
    }
    return nc == null ? null : cellMoney(now.rows[nr]?.[nc] ?? "");
  };
  const changes: PriceChange[] = [];
  const covered = new Set<string>();
  let bound = 0;
  for (const b of binds) {
    if (!b.cell) continue;
    const oldCell = cellMoney(base.rows[b.cell.r]?.[b.cell.c] ?? "");
    const v = at(b.cell.r, b.cell.c);
    // có mốc: ô cũ phải đúng bằng giá đang lưu, và chính ô đó đã đổi số
    if (before && oldCell !== b.price) {
      // giá trên web = ô + phụ thu, hoặc đã sửa tay → không tự sửa
      if (v === b.price) bound++, covered.add(`${b.cell.r}|${b.cell.c}`);
      continue;
    }
    if (v == null) continue;
    bound++;
    covered.add(`${b.cell.r}|${b.cell.c}`);
    if (v !== b.price)
      changes.push({
        rateId: rates[b.rate].id,
        room: rates[b.rate].room_type + (rates[b.rate].rate_plan ? ` · ${rates[b.rate].rate_plan}` : ""),
        periodKey: b.key,
        period: perName.get(b.key) ?? b.key,
        slot: b.slot,
        old: b.price,
        new: v,
      });
  }
  const dbUntil = periods.flatMap((p) => p.ranges.map((x) => x.to)).filter((x) => x?.length === 10).sort().pop() ?? null;
  let newLines: string[] = [];
  let otherCells = 0;
  if (before && rowMap) {
    const key = (v: string) => nz(v);
    const old = new Set(before.rows.flat().filter(Boolean).map(key));
    const fresh = new Map<string, string>();
    for (const v of now.rows.flat()) if (v && cellMoney(v) == null && !old.has(key(v)) && !/^#(REF|N\/A|VALUE)/.test(v)) fresh.set(key(v), v.replace(/\s+/g, " ").slice(0, 160));
    newLines = [...fresh.values()].filter((v) => /[a-z]{2}/.test(nz(v))).slice(0, 12);
    before.rows.forEach((row, r) =>
      row.forEach((v, c) => {
        if (covered.has(`${r}|${c}`)) return;
        const m = cellMoney(v);
        const w = m == null ? null : at(r, c);
        if (m != null && m >= 100_000 && w !== m && rowMap.has(r)) otherCells++;
      })
    );
    const used = new Set(rowMap.values());
    now.rows.forEach((row, r) => {
      if (!used.has(r) && row.some((v) => (cellMoney(v) ?? 0) >= 100_000)) otherCells++;
    });
  }
  return { total: binds.length, bound, changes, sure: !!before, sheetUntil: lastDate(now), dbUntil, newLines, otherCells };
}

/** Tìm tab của khách sạn theo tên (và giá trùng) trong file có nhiều tab */
const HOTEL_WORDS = new Set("hotel hotels resort resorts khach san ks commit spa and the by villa villas hn hcm residence residences beach quy".split(" "));
export function tabNameScore(product: string, tab: string, head = ""): number {
  const w = nz(product).split(" ").filter((x) => x && !HOTEL_WORDS.has(x));
  if (!w.length) return 0;
  const t = nz(tab);
  const T = new Set(t.split(" "));
  const joined = t.replace(/ /g, "");
  const a = w.filter((x) => T.has(x) || (x.length > 3 && joined.includes(x))).length / w.length;
  const H = new Set(nz(head.slice(0, 300)).split(" "));
  const b = head ? w.filter((x) => H.has(x)).length / w.length : 0;
  const extra = [...T].filter((x) => x.length > 2 && !w.includes(x) && !HOTEL_WORDS.has(x)).length;
  return Math.max(a, b * 0.95) - Math.min(0.15, extra * 0.03);
}
