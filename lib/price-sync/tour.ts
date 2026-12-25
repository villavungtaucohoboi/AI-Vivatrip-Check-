import { nz, type SheetGrid } from "@/lib/price-sync/sheet-html";

/**
 * ĐỌC LỊCH KHỞI HÀNH TOUR CỦA ĐỐI TÁC (mỗi tab nhiều chương trình) → ngày đi, giá, com, số chỗ. Không dùng AI.
 * Nhận cột theo tên tiêu đề (có thể lặp lại giữa tab). Hiểu các kiểu ghi ngày:
 *   "24/12" · "07/02/2027 (Mùng 2 Tết)" · "19/12- 23/12" (lấy ngày đi) · "Tháng 01/2027: 06, 13, 20" · "6/2, 7/2, 8/2"
 */
export interface SyncDep {
  depart_date: string;
  adult: number;
  old_adult: number | null;
  com: number | null;
  seats: number | null;
  sold: number | null;
}
export interface TourBlock {
  gid: string;
  tab: string;
  /** dòng đầu trong tab (để mở xem) */
  row: number;
  name: string;
  section: string;
  days: number | null;
  /** id file lịch trình (Google Docs / Drive) có trong khối */
  files: string[];
  rows: SyncDep[];
}
export interface SyncTour {
  id: string;
  name: string;
  days: number | null;
  source_link?: string | null;
  partner_file?: string | null;
  departures: SyncDep[];
}
export type DepChange = { date: string; kind: "add" | "price" | "seat" | "gone"; old?: SyncDep; new?: SyncDep };

export const fileId = (u: string | null | undefined): string | null => u?.match(/\/d\/(?:e\/)?([\w-]{20,})|[?&]id=([\w-]{20,})|\/folders\/([\w-]{20,})/)?.slice(1).find(Boolean) ?? null;

type Col = "program" | "duration" | "date" | "price" | "sale" | "com" | "seats" | "sold" | "remain";
const HEAD: [Col, RegExp][] = [
  ["date", /^(ngay (di|kh|khoi|khoi hanh|bay)|khoi hanh|lich( khoi hanh| kh)?|ngay)\b/],
  ["sale", /^(flash ?sale|gia (khuyen mai|km|sale|uu dai|giam))\b/],
  ["price", /^(gia( ban| tour| nl| nguoi lon| cong bo)?|nguoi lon)\b/],
  ["com", /^(com|hoa hong|chiet khau|ck|lon$)\b/],
  ["remain", /^((so )?cho con|con (nhan|lai|cho))\b/],
  ["seats", /^(so luong|sl|tong( so)?( cho)?|so cho)\b/],
  ["sold", /^(da (ban|dat|chot|giu))\b/],
  ["program", /^((ten )?chuong trinh|(tuyen )?hanh trinh|ten tour|cung duong|tour)\b/],
  ["duration", /^(do dai|so ngay|thoi gian|thoi luong|time)\b/],
];

function moneys(v: string): { now: number | null; old: number | null } {
  const get = (s: string) =>
    [...s.matchAll(/\d{1,3}(?:[.,]\d{3})+|\d{5,}/g)]
      .map((m) => Number(m[0].replace(/[.,]/g, "")))
      .map((n) => (n < 300_000 ? n * 1000 : n))
      .filter((n) => n >= 300_000 && n <= 400_000_000);
  const struck = get([...v.matchAll(/~~([\s\S]*?)~~/g)].map((m) => m[1]).join(" "));
  const live = get(v.replace(/~~[\s\S]*?~~/g, " "));
  const now = live[live.length - 1] ?? null;
  const old = struck[0] ?? (live.length > 1 && live[0] > live[live.length - 1] ? live[0] : null);
  return { now, old: old && now && old > now ? old : null };
}
const comOf = (v: string): number | null => {
  const m = v.replace(/~~[\s\S]*?~~/g, " ").match(/\d{1,3}(?:[.,]\d{3})+|\d{3,}/);
  if (!m) return null;
  const n = Number(m[0].replace(/[.,]/g, ""));
  const x = n < 10_000 ? n * 1000 : n;
  return x >= 50_000 && x <= 20_000_000 ? x : null;
};
const int = (v: string): number | null => {
  const m = v.trim().match(/^(\d{1,3})\b(?!\s*[/.])/);
  return m ? Number(m[1]) : null;
};
export const daysOf = (s: string): number | null => {
  const m = nz(s).match(/\b(\d{1,2})\s?n(?:gay)?\s?(\d{1,2})?\s?d?(em)?\b/);
  return m ? Number(m[1]) : null;
};

const pad = (n: number) => String(n).padStart(2, "0");
/** Các ngày đi trong 1 ô. `ctx` = năm/tháng đang đọc (ngày không ghi năm → năm hợp lý nhất quanh hôm nay) */
export function parseDates(cell: string, today: string): string[] {
  const out = new Set<string>();
  const ty = Number(today.slice(0, 4));
  const tm = Number(today.slice(5, 7));
  const push = (d: number, m: number, y?: number) => {
    if (m < 1 || m > 12 || d < 1 || d > 31) return;
    // không ghi năm: tháng đã qua hơn 3 tháng → năm sau
    const year = y ? (y < 100 ? 2000 + y : y) : m < tm - 3 ? ty + 1 : m > tm + 8 ? ty - 1 : ty;
    if (year < ty - 1 || year > ty + 2) return;
    out.add(`${year}-${pad(m)}-${pad(d)}`);
  };
  const text = cell.replace(/~~[\s\S]*?~~/g, " ").replace(/\((?:[^()]*)\)/g, (m) => (/\d{1,2}\s*\/\s*\d{1,2}/.test(m) ? m : " "));
  for (const line of text.split(/\n|;/)) {
    // "Tháng 01/2027: 06, 13, 20" / "T12: 5,12,19"
    const mo = line.match(/(?:th[áa]ng|\bT)\s*(\d{1,2})\s*(?:[/.-]\s*(\d{4}|\d{2}))?\s*(?:\([^)]*\))?\s*[:：]\s*(.*)$/i);
    if (mo && !/\d{1,2}\s*[/.]\s*\d{1,2}/.test(mo[3])) {
      for (const d of mo[3].matchAll(/\d{1,2}/g)) push(Number(d[0]), Number(mo[1]), mo[2] ? Number(mo[2]) : undefined);
      continue;
    }
    // "THÁNG 1：3/4/10/11/17" → dấu "/" ngăn các NGÀY trong tháng đó (không phải ngày/tháng)
    const list = mo && /^\s*\d{1,2}(\s*\/\s*\d{1,2})+\s*$/.test(mo[3]) ? mo[3].split("/").map(Number) : null;
    if (mo && list && list.every((d, i) => d <= 31 && (!i || d > list[i - 1])) && !(list[1] === Number(mo[1]) && (list.length === 2 || (list.length === 3 && Math.abs(list[2] - (ty % 100)) <= 1)))) {
      for (const d of list) push(d, Number(mo[1]), mo[2] ? Number(mo[2]) : undefined);
      continue;
    }
    const body = mo ? mo[3] : line;
    const yCtx = mo?.[2] ? Number(mo[2]) : undefined;
    // khoảng "19/12 - 23/12" → chỉ lấy ngày đi
    const noRange = body.replace(/(\d{1,2}\s*[/.]\s*\d{1,2}(?:\s*[/.]\s*(?:\d{4}|\d{2}))?)\s*(?:-|–|→|đến|=>)\s*\d{1,2}\s*[/.]\s*\d{1,2}(?:\s*[/.]\s*(?:\d{4}|\d{2}))?/g, "$1");
    // "05, 12, 19/01/2027"
    const lead = noRange.replace(/(?<![\d/.]\s*)((?:\d{1,2}\s*[,&+]\s*)+)(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{4}|\d{2}))?/g, (all, a: string, _d, m: string, y?: string) => {
      if (/\//.test(a)) return all;
      for (const d of a.matchAll(/\d{1,2}/g)) push(Number(d[0]), Number(m), y ? Number(y) : yCtx);
      return all.slice(a.length);
    });
    for (const m of lead.matchAll(/(?<![\d/.])(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(\d{4}|\d{2}))?(?!\s*[/.]?\d)/g)) push(Number(m[1]), Number(m[2]), m[3] ? Number(m[3]) : yCtx);
  }
  return [...out].sort();
}

export function parseTourTab(g: SheetGrid, tab: { gid: string; name: string }, today: string): TourBlock[] {
  const blocks: TourBlock[] = [];
  let cols: Partial<Record<Col, number>> | null = null;
  let section = "";
  let cur: TourBlock | null = null;
  let curKey = "";
  g.rows.forEach((row, r) => {
    const filled = [...new Set(row.filter(Boolean))];
    if (!filled.length) return;
    const map: Partial<Record<Col, number>> = {};
    row.forEach((v, c) => {
      const t = nz(v);
      if (!t || t.length > 45) return;
      for (const [k, re] of HEAD)
        if (map[k] == null && re.test(t)) {
          map[k] = c;
          break;
        }
    });
    if (map.date != null && map.price != null && map.date !== map.price && !moneys(row[map.price]).now) {
      cols = map;
      cur = null;
      curKey = "";
      return;
    }
    if (filled.length === 1 && filled[0].length < 200 && !moneys(filled[0]).now) {
      // dòng tên nhóm ("NAM NINH", "TOUR SÀI GÒN - ĐÀI LOAN 5N4Đ"); dòng "THÁNG 12/2026" không phải tên nhóm
      if (!/^thang \d/.test(nz(filled[0]))) {
        section = filled[0].replace(/\s+/g, " ").trim();
        cur = null;
        curKey = "";
      }
      return;
    }
    if (!cols) return;
    const cell = (k: Col) => (cols![k] != null ? row[cols![k]!] ?? "" : "");
    let prog = cell("program");
    // cột "hành trình" ghi chuyến bay (SGN KHH | 07:35 - 11:45) hoặc chỉ là link → tên tour nằm ở dòng tên nhóm
    if (/\d{1,2}[:h]\d{2}/.test(prog) || /^https?:/.test(prog) || (prog && /^[A-Z]{3}(\s*[-–/]+\s*[A-Z]{3})+/.test(prog))) prog = "";
    const p = moneys(cell("price"));
    const dates = parseDates(cell("date"), today);
    if (prog || !cur || cur.name) {
      const key = prog || !cur ? `${section}|${nz(prog)}|${daysOf(cell("duration")) ?? ""}` : curKey;
      if (key !== curKey || !cur) {
        cur = { gid: tab.gid, tab: tab.name, row: r + 1, name: prog.replace(/~~/g, "").trim(), section, days: daysOf(cell("duration")) ?? daysOf(prog) ?? daysOf(section), files: [], rows: [] };
        curKey = key;
        blocks.push(cur);
      }
    }
    for (const l of g.links[r] ?? []) {
      const id = fileId(l);
      if (id && !cur.files.includes(id)) cur.files.push(id);
    }
    if (!dates.length) return;
    const sale = moneys(cell("sale")).now;
    let adult = p.now;
    let old = p.old;
    if (sale && adult && sale < adult && sale > adult * 0.4) {
      old = adult;
      adult = sale;
    }
    if (!adult || adult < 700_000) return;
    let seats = int(cell("seats"));
    let sold = int(cell("sold"));
    const remain = int(cell("remain"));
    if (seats == null && remain != null) seats = remain + (sold ?? 0);
    if (sold == null && seats != null && remain != null && seats >= remain) sold = seats - remain;
    if (seats != null && remain != null && seats - remain > (sold ?? 0)) sold = seats - remain; // tính cả chỗ tạm giữ
    for (const d of dates) cur.rows.push({ depart_date: d, adult, old_adult: old, com: comOf(cell("com")), seats, sold });
  });
  // com ghi 1 lần cho cả khối → trải xuống
  for (const b of blocks) {
    let last: number | null = null;
    for (const x of b.rows) {
      if (x.com != null) last = x.com;
      else x.com = last;
    }
  }
  return blocks.filter((b) => b.rows.length);
}

const STOP = new Set("tour ha noi hn hcm sai gon di ve ngay dem no shop shopping noshop khach san sao bay the and".split(" "));
const words = (s: string) => new Set(nz(s).split(" ").filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+n?\d*d?$/.test(w)));
const sim = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let n = 0;
  a.forEach((w) => b.has(w) && n++);
  return (2 * n) / (a.size + b.size);
};
/** Điểm đầu tiên của hành trình: "Osaka … Tokyo" khác "Tokyo … Osaka" dù cùng các chữ */
const first = (s: string) => nz(s).split(" ").find((w) => w.length >= 2 && !STOP.has(w) && !/^\d/.test(w)) ?? "";
const noShop = (s: string) => /no ?shop/.test(nz(s));

export interface TourMatch {
  blocks: TourBlock[];
  /** true = trùng link lịch trình, hoặc tên gần y hệt, hoặc nhiều ngày + giá trùng. false = chỉ hơi giống → phải xem tay */
  sure: boolean;
}
/** Ghép từng tour đã lưu với (các) khối trong file. Mỗi khối chỉ thuộc 1 tour. */
export function matchTours(tours: SyncTour[], blocks: TourBlock[]): Map<string, TourMatch> {
  const pairs: { t: SyncTour; b: number; s: number; sure: boolean }[] = [];
  const W = blocks.map((b) => ({ n: words(b.name), s: words(b.section) }));
  for (const t of tours) {
    const tw = words(t.name);
    const f = fileId(t.source_link);
    const gid = t.partner_file?.match(/gid=(\d+)/)?.[1];
    blocks.forEach((b, i) => {
      if (t.days && b.days && Math.abs(t.days - b.days) > 0) return;
      const s0 = Math.max(sim(tw, W[i].n), W[i].n.size >= 2 ? 0 : sim(tw, W[i].s));
      const link = !!f && b.files.includes(f);
      if (!link && s0 < 0.62) return;
      if (!link && noShop(t.name) !== noShop(`${b.name} ${b.section}`)) return;
      // số ngày trùng cả ngày đi + giá đang lưu = bằng chứng mạnh
      const have = new Map(t.departures.map((d) => [d.depart_date, d.adult]));
      const same = b.rows.filter((r) => have.has(r.depart_date)).length;
      const samePrice = b.rows.filter((r) => have.get(r.depart_date) === r.adult).length;
      const ev = same / Math.max(1, Math.min(have.size, b.rows.length));
      const turned = !!b.name && W[i].n.size >= 2 && first(t.name) !== first(b.name);
      pairs.push({ t, b: i, s: (turned ? -0.35 : 0) + s0 + (link ? 0.6 : 0) + ev * 0.5 + (gid === b.gid ? 0.15 : 0), sure: !turned && ((link && s0 >= 0.4) || s0 >= 0.88 || (samePrice >= 3 && ev >= 0.5 && s0 >= 0.62)) });
    });
  }
  pairs.sort((a, b) => b.s - a.s);
  const taken = new Map<number, string>();
  const top = new Map<string, number>();
  const out = new Map<string, TourMatch>();
  for (const p of pairs) {
    if (taken.has(p.b)) continue;
    const best = top.get(p.t.id);
    if (best == null) top.set(p.t.id, p.s);
    // khối thứ 2 trở đi (cùng tour ghi lặp ở tháng khác) phải gần giống khối đầu
    else if (p.s < best - 0.45 || out.get(p.t.id)!.blocks[0].gid !== blocks[p.b].gid || (out.get(p.t.id)!.sure && !p.sure)) continue;
    taken.set(p.b, p.t.id);
    const cur = out.get(p.t.id);
    out.set(p.t.id, { blocks: [...(cur?.blocks ?? []), blocks[p.b]], sure: cur?.sure ?? p.sure });
  }
  return out;
}

/** So ngày khởi hành SẮP TỚI: thêm / đổi giá / đổi chỗ / không còn trong file */
export function diffTour(t: SyncTour, blocks: TourBlock[], today: string): DepChange[] {
  const now = new Map<string, SyncDep>();
  for (const b of blocks) for (const r of b.rows) if (r.depart_date > today && !now.has(r.depart_date)) now.set(r.depart_date, r);
  const had = new Map(t.departures.filter((d) => d.depart_date > today).map((d) => [d.depart_date, d]));
  const out: DepChange[] = [];
  for (const [date, n] of now) {
    const o = had.get(date);
    if (!o) out.push({ date, kind: "add", new: n });
    else if (o.adult !== n.adult || (n.com != null && o.com !== n.com)) out.push({ date, kind: "price", old: o, new: n });
    else if ((n.seats != null && o.seats !== n.seats) || (n.sold != null && (o.sold ?? 0) !== n.sold)) out.push({ date, kind: "seat", old: o, new: n });
  }
  if (now.size) for (const [date, o] of had) if (!now.has(date)) out.push({ date, kind: "gone", old: o });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
