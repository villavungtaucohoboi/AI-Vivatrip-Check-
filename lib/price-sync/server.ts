import "server-only";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { callAI, extractJSON } from "@/lib/ai-text";
import { fetchAll } from "@/lib/fetch-all";
import { createServiceClient } from "@/lib/supabase/service";
import { todayVN } from "@/lib/tour-utils";
import { cellMoney, diffHotel, tabNameScore, type HotelDiff, type PriceChange, type SyncPeriod, type SyncRate } from "@/lib/price-sync/hotel";
import { gridText, nz, parseSheetHtml, parseTabs, sheetIdOf, type SheetGrid, type SheetTab } from "@/lib/price-sync/sheet-html";
import { diffTour, matchTours, parseTourTab, type DepChange, type SyncDep, type SyncTour } from "@/lib/price-sync/tour";

const db = () => createServiceClient();
const UA = { "user-agent": "Mozilla/5.0" };
const LOCKED = "Link chưa mở quyền xem (hoặc đối tác đã khoá / xoá file). Nhờ đối tác bật “Bất kỳ ai có đường liên kết → Người xem”.";

async function getHtml(url: string): Promise<string> {
  let last = "Không tải được bảng giá từ Google.";
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: UA, cache: "no-store", signal: AbortSignal.timeout(25_000) });
      const t = await res.text();
      if (res.ok && !/ServiceLogin|accounts\.google\.com\/v3\/signin/.test(t.slice(0, 4000))) return t;
      if (res.status === 401 || res.status === 403 || res.status === 404 || res.ok) throw new Error(LOCKED);
      last = `Google báo lỗi ${res.status}, thử lại sau ít phút.`;
    } catch (e) {
      if (e instanceof Error && e.message === LOCKED) throw e;
    }
    await new Promise((r) => setTimeout(r, 700 * (i + 1)));
  }
  throw new Error(last);
}
export async function fetchTabs(sheetId: string): Promise<SheetTab[]> {
  const tabs = parseTabs(await getHtml(`https://docs.google.com/spreadsheets/d/${sheetId}/htmlview`));
  if (!tabs.length) throw new Error("Không đọc được danh sách tab trong file này.");
  return tabs;
}
export async function fetchGrid(sheetId: string, gid: string): Promise<SheetGrid> {
  return parseSheetHtml(await getHtml(`https://docs.google.com/spreadsheets/d/${sheetId}/htmlview/sheet?headers=true&gid=${gid}`));
}
/** Chạy song song có giới hạn (không dồn quá nhiều yêu cầu lên Google 1 lúc) */
async function pool<T, R>(list: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(list.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, list.length) }, async () => {
      while (i < list.length) {
        const k = i++;
        out[k] = await fn(list[k]);
      }
    })
  );
  return out;
}
const hashOf = (g: SheetGrid) => crypto.createHash("sha1").update(gridText(g)).digest("hex");
const must = <T>(r: { data: T; error: { message: string } | null }): T => {
  if (r.error) throw new Error(/does not exist|schema cache/i.test(r.error.message) ? "Chưa chạy SQL 0040_price_sync.sql trên Supabase." : r.error.message);
  return r.data;
};

export interface PriceSource {
  id: string;
  kind: "hotel" | "tour";
  partner: string;
  label: string | null;
  url: string;
  sheet_id: string;
  last_checked_at: string | null;
  last_applied_at: string | null;
  last_result: Record<string, number> | null;
  /** số khách sạn / tour đang gắn với link này */
  count: number;
}

export async function listSources(): Promise<PriceSource[]> {
  const sb = db();
  const src = must(await sb.from("price_sources").select("*").order("kind").order("partner").order("created_at")) as Omit<PriceSource, "count">[];
  const tabs = await fetchAll<{ source_id: string }>((a, b) => sb.from("price_tabs").select("source_id").order("product_id").range(a, b));
  const tours = await fetchAll<{ partner_file: string | null }>((a, b) => sb.from("tours").select("partner_file").order("id").range(a, b));
  const n = new Map<string, number>();
  for (const t of tabs) n.set(t.source_id, (n.get(t.source_id) ?? 0) + 1);
  const m = new Map<string, number>();
  for (const t of tours) {
    const id = sheetIdOf(t.partner_file);
    if (id) m.set(id, (m.get(id) ?? 0) + 1);
  }
  return src.map((s) => ({ ...s, count: s.kind === "hotel" ? n.get(s.id) ?? 0 : m.get(s.sheet_id) ?? 0 }));
}

/** Thêm link mới: đọc thử file, rồi tự gắn khách sạn của đối tác đó vào đúng tab theo tên */
export async function addSource(input: { kind: string; partner: string; url: string; label?: string }): Promise<{ id: string; linked: number; tabs: number }> {
  const kind = input.kind === "tour" ? "tour" : "hotel";
  const sheet_id = sheetIdOf(input.url);
  if (!sheet_id) throw new Error("Link phải là Google Sheet (docs.google.com/spreadsheets/…).");
  if (!input.partner.trim()) throw new Error("Nhập tên đối tác.");
  const tabs = await fetchTabs(sheet_id);
  const sb = db();
  const { data, error } = await sb
    .from("price_sources")
    .insert({ kind, partner: input.partner.trim(), label: input.label?.trim() || null, url: input.url.trim(), sheet_id })
    .select("id")
    .single();
  if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "Link này đã có trong danh sách." : error.message);
  const linked = kind === "hotel" ? await autoLink(data.id as string, input.partner, tabs) : 0;
  return { id: data.id as string, linked, tabs: tabs.length };
}

async function autoLink(sourceId: string, partner: string, tabs: SheetTab[]): Promise<number> {
  const sb = db();
  const prods = await fetchAll<{ id: string; product_name: string; price_source: string | null }>((a, b) =>
    sb.from("products").select("id,product_name,price_source").neq("type", "villa").order("id").range(a, b)
  );
  const have = new Set((await fetchAll<{ product_id: string }>((a, b) => sb.from("price_tabs").select("product_id").order("product_id").range(a, b))).map((x) => x.product_id));
  const key = nz(partner);
  const rows: { product_id: string; source_id: string; gid: string; tab_name: string }[] = [];
  for (const p of prods) {
    if (have.has(p.id) || !nz(p.price_source).startsWith(key)) continue;
    const ranked = tabs.map((t) => ({ t, s: tabNameScore(p.product_name, t.name) })).sort((a, b) => b.s - a.s);
    if (ranked[0]?.s >= 0.8 && (ranked[1]?.s ?? 0) < ranked[0].s - 0.05) rows.push({ product_id: p.id, source_id: sourceId, gid: ranked[0].t.gid, tab_name: ranked[0].t.name });
  }
  if (rows.length) must(await sb.from("price_tabs").insert(rows).select("product_id"));
  return rows.length;
}

export async function removeSource(id: string) {
  must(await db().from("price_sources").delete().eq("id", id).select("id"));
}

// ───────────────────────────── KHÁCH SẠN ─────────────────────────────
export interface HotelCheck {
  id: string;
  name: string;
  tab: string;
  gid: string;
  /** same: y nguyên · text: chỉ đổi chữ · price: có giá đổi (web tự sửa được) · review: có phần web không tự khớp → AI / xem tay · error */
  status: "same" | "text" | "price" | "review" | "error";
  diff?: HotelDiff;
  error?: string;
}
type ProdRow = { id: string; product_name: string; rate_periods: SyncPeriod[] | null; surcharge_note: string | null; price: number | null };
type RateRow = SyncRate & { product_id: string; price: number; capacity: number | null; breakfast: boolean | null; sort_order: number | null };
type TabRow = { product_id: string; source_id: string; gid: string; tab_name: string | null; snapshot: { rows: string[][] } | null; hash: string | null };

async function loadHotels(ids: string[]) {
  const sb = db();
  const [tabs, prods, rates] = await Promise.all([
    sb.from("price_tabs").select("*").in("product_id", ids),
    sb.from("products").select("id,product_name,rate_periods,surcharge_note,price").in("id", ids),
    fetchAll<RateRow>((a, b) => sb.from("hotel_rates").select("id,product_id,room_type,rate_plan,period_prices,price,capacity,breakfast,sort_order").in("product_id", ids).order("sort_order").order("id").range(a, b)),
  ]);
  return { tabs: must(tabs) as TabRow[], prods: must(prods) as ProdRow[], rates };
}

export async function hotelIds(sourceId: string): Promise<string[]> {
  const sb = db();
  return (await fetchAll<{ product_id: string }>((a, b) => sb.from("price_tabs").select("product_id").eq("source_id", sourceId).order("product_id").range(a, b))).map((x) => x.product_id);
}

export async function checkHotels(sourceId: string, ids: string[]): Promise<HotelCheck[]> {
  const sb = db();
  const src = must(await sb.from("price_sources").select("sheet_id").eq("id", sourceId).single()) as { sheet_id: string };
  const { tabs, prods, rates } = await loadHotels(ids);
  const P = new Map(prods.map((p) => [p.id, p]));
  const at = new Date().toISOString();
  return (
    await pool(tabs.filter((t) => P.has(t.product_id)), 6, async (t): Promise<HotelCheck> => {
      const p = P.get(t.product_id)!;
      const base = { id: p.id, name: p.product_name, tab: t.tab_name ?? "", gid: t.gid };
      try {
        const now = await fetchGrid(src.sheet_id, t.gid);
        if (!now.rows.length) return { ...base, status: "error", error: "Tab trống hoặc đối tác đã xoá / đổi tab." };
        const h = hashOf(now);
        if (t.hash === h) {
          await sb.from("price_tabs").update({ checked_at: at }).eq("product_id", p.id);
          return { ...base, status: "same" };
        }
        const diff = diffHotel(now, t.snapshot ? { rows: t.snapshot.rows, links: [] } : null, rates.filter((r) => r.product_id === p.id), p.rate_periods ?? []);
        const later = !!diff.sheetUntil && !!diff.dbUntil && diff.sheetUntil > diff.dbUntil;
        let status: HotelCheck["status"];
        if (t.snapshot) status = diff.otherCells > 0 ? "review" : diff.changes.length ? "price" : "text";
        else status = diff.bound === diff.total && !diff.changes.length && !later && diff.total > 0 ? "same" : "review";
        if (status === "same" || status === "text") {
          // không có giá nào đổi → chốt bản mới làm mốc luôn
          await sb.from("price_tabs").update({ snapshot: { rows: now.rows }, hash: h, checked_at: at }).eq("product_id", p.id);
        } else await sb.from("price_tabs").update({ checked_at: at }).eq("product_id", p.id);
        return { ...base, status, diff };
      } catch (e) {
        return { ...base, status: "error", error: e instanceof Error ? e.message : "Lỗi đọc tab" };
      }
    })
  ).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

export async function finishCheck(sourceId: string, result: Record<string, number>) {
  await db().from("price_sources").update({ last_checked_at: new Date().toISOString(), last_result: result }).eq("id", sourceId);
}

/** Chốt bản đang có trên mạng làm mốc cho lần so sau */
async function pinSnapshot(productId: string, applied: boolean) {
  const sb = db();
  const t = must(await sb.from("price_tabs").select("gid,source_id,price_sources(sheet_id)").eq("product_id", productId).single()) as unknown as { gid: string; price_sources: { sheet_id: string } };
  const now = await fetchGrid(t.price_sources.sheet_id, t.gid);
  if (!now.rows.length) return;
  await sb
    .from("price_tabs")
    .update({ snapshot: { rows: now.rows }, hash: hashOf(now), ...(applied ? { applied_at: new Date().toISOString() } : {}) })
    .eq("product_id", productId);
}
export async function ignoreHotel(productId: string) {
  await pinSnapshot(productId, false);
}

const minPrice = (pp: SyncRate["period_prices"]) => {
  const all = Object.values(pp ?? {}).flatMap((v) => [Number(v?.wd ?? 0), Number(v?.we ?? 0)]).filter((x) => x > 0);
  return all.length ? Math.min(...all) : null;
};
async function backupHotel(sourceId: string | null, productId: string, summary: string, inserted: string[] = []) {
  const { prods, rates } = await loadHotels([productId]);
  const p = prods[0];
  if (!p) throw new Error("Không tìm thấy khách sạn.");
  const log = must(
    await db()
      .from("price_sync_log")
      .insert({
        source_id: sourceId,
        kind: "hotel",
        target_id: productId,
        target_name: p.product_name,
        summary,
        before: { product: { rate_periods: p.rate_periods, price: p.price, surcharge_note: p.surcharge_note }, rates: rates.map((r) => ({ id: r.id, period_prices: r.period_prices, price: r.price, room_type: r.room_type, rate_plan: r.rate_plan })), inserted },
      })
      .select("id")
      .single()
  ) as { id: string };
  return { logId: log.id, p, rates };
}
async function refreshMin(productId: string) {
  const sb = db();
  const left = must(await sb.from("hotel_rates").select("price").eq("product_id", productId)) as { price: number }[];
  const min = left.map((x) => Number(x.price)).filter((x) => x > 0);
  await sb.from("products").update({ ...(min.length ? { price: Math.min(...min) } : {}), updated_at: new Date().toISOString() }).eq("id", productId);
}

export async function applyHotel(sourceId: string, productId: string, changes: Pick<PriceChange, "rateId" | "periodKey" | "slot" | "new">[], pin: boolean): Promise<string> {
  if (!changes.length) throw new Error("Chưa chọn giá nào.");
  const sb = db();
  const { logId, rates } = await backupHotel(sourceId, productId, `Sửa ${changes.length} giá`);
  const by = new Map<string, typeof changes>();
  for (const c of changes) by.set(c.rateId, [...(by.get(c.rateId) ?? []), c]);
  for (const [rid, list] of by) {
    const r = rates.find((x) => x.id === rid);
    if (!r) continue;
    const pp = structuredClone(r.period_prices ?? {});
    for (const c of list) {
      const v = Math.round(Number(c.new));
      if (!(v >= 50_000 && v <= 400_000_000) || !pp[c.periodKey] || !["wd", "we", "fri"].includes(c.slot)) continue;
      pp[c.periodKey] = { ...pp[c.periodKey], [c.slot]: v };
    }
    must(await sb.from("hotel_rates").update({ period_prices: pp, price: minPrice(pp) ?? r.price, updated_at: new Date().toISOString() }).eq("id", rid).eq("product_id", productId).select("id"));
  }
  await refreshMin(productId);
  if (pin) await pinSnapshot(productId, true).catch(() => {});
  await sb.from("price_sources").update({ last_applied_at: new Date().toISOString() }).eq("id", sourceId);
  return logId;
}

// ── AI đọc lại cả tab khi đối tác thêm giai đoạn / đổi bố cục ──
export interface AiHotel {
  periods: { key: string; name: string; ranges: { from: string; to: string }[]; weekend_nights?: number[] | null }[];
  rooms: { id: string | null; room_type: string; rate_plan: string | null; capacity: number | null; breakfast: boolean; prices: Record<string, { wd: number | null; we: number | null; fri?: number | null }> }[];
  surcharge_note: string | null;
  note: string;
  /** giá AI đưa ra nhưng không thấy trong bảng (có thể đã cộng phụ thu, hoặc đọc nhầm) */
  suspicious: string[];
  oldPeriods: SyncPeriod[];
  oldRooms: { id: string; label: string; prices: NonNullable<SyncRate["period_prices"]> }[];
}
const AI_PROMPT = `Bạn là trợ lý nhập giá phòng cho công ty du lịch Việt Nam. Dưới đây là (1) giá ĐANG LƯU của 1 khách sạn và (2) BẢNG GIÁ MỚI NHẤT của đối tác (mỗi dòng "R<số>: ô | ô | …"; ~~chữ~~ là chữ bị gạch, bỏ qua).
Hãy cập nhật giá đang lưu theo bảng mới. Trả về DUY NHẤT 1 object JSON:
{"periods":[{"key":"…","name":"…","ranges":[{"from":"YYYY-MM-DD","to":"YYYY-MM-DD"}],"weekend_nights":[5,6]}],
 "rooms":[{"ref":"r1" hoặc null,"room_type":"…","rate_plan":"…","capacity":2,"breakfast":true,"prices":{"<key giai đoạn>":{"wd":số,"we":số hoặc null,"fri":số hoặc null}}}],
 "surcharge_note":"…" hoặc null,
 "note":"1–2 câu: khác gì so với giá đang lưu"}
QUY TẮC:
- Hôm nay là {TODAY}. BỎ giai đoạn đã kết thúc trước hôm nay. Giữ nguyên "key" của giai đoạn cũ còn hiệu lực; giai đoạn mới đặt key mới ngắn (VD "q1_27").
- Hạng phòng đã có → "ref" đúng mã r1, r2…, GIỮ NGUYÊN room_type và rate_plan đang lưu. Chỉ thêm phòng (ref null) khi bảng mới có hạng phòng thật sự chưa lưu.
- wd = giá ngày thường (hoặc giá chung), we = giá cuối tuần, fri = riêng thứ 6 nếu khác. weekend_nights: 0=CN … 5=T6, 6=T7 theo đúng bảng.
- Giá VNĐ đầy đủ (bảng ghi 1.450 nghĩa là 1450000). CHỈ dùng giá có trong bảng; phụ thu ngày lễ thì cộng đúng như cách giá đang lưu đã cộng. Không đoán. Không thấy giá → null.
- Bảng có nhiều loại giá (công bố / commit / khuyến mãi…) → chọn đúng loại mà giá đang lưu đang dùng.
- surcharge_note: chỉ trả khi phụ thu thay đổi (viết lại đầy đủ, giữ kiểu trình bày cũ), không đổi thì null.`;

export async function aiHotel(productId: string): Promise<AiHotel> {
  const sb = db();
  const { prods, rates } = await loadHotels([productId]);
  const p = prods[0];
  if (!p) throw new Error("Không tìm thấy khách sạn.");
  const t = must(await sb.from("price_tabs").select("gid,price_sources(sheet_id)").eq("product_id", productId).single()) as unknown as { gid: string; price_sources: { sheet_id: string } };
  const grid = await fetchGrid(t.price_sources.sheet_id, t.gid);
  const saved = {
    khach_san: p.product_name,
    periods: p.rate_periods ?? [],
    rooms: rates.map((r, i) => ({ ref: `r${i + 1}`, room_type: r.room_type, rate_plan: r.rate_plan, prices: r.period_prices })),
    surcharge_note: p.surcharge_note,
  };
  const ai = await callAI(AI_PROMPT.replace("{TODAY}", todayVN()), `(1) ĐANG LƯU:\n${JSON.stringify(saved)}\n\n(2) BẢNG MỚI:\n${gridText(grid)}`, 16000, { json: true, smart: true, maxInput: 90_000 });
  if (!ai.text) throw new Error(`AI chưa đọc được: ${ai.error ?? "không rõ lý do"}`);
  const j = extractJSON<{ periods?: AiHotel["periods"]; rooms?: (Omit<AiHotel["rooms"][number], "id"> & { ref?: string | null })[]; surcharge_note?: string | null; note?: string }>(ai.text);
  if (!j?.periods?.length || !j.rooms?.length) throw new Error("AI trả về thiếu dữ liệu — bấm thử lại.");
  const inSheet = new Set(grid.rows.flat().map(cellMoney).filter((x): x is number => x != null));
  const isDate = (s: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(String(s));
  const keys = new Set<string>();
  const periods = j.periods
    .map((x) => ({ key: String(x.key ?? "").replace(/[^\w-]/g, "").slice(0, 24), name: String(x.name ?? "").slice(0, 120), ranges: (x.ranges ?? []).filter((r) => isDate(r.from) && isDate(r.to) && r.from <= r.to), weekend_nights: Array.isArray(x.weekend_nights) ? x.weekend_nights.filter((d) => d >= 0 && d <= 6) : null }))
    .filter((x) => x.key && x.ranges.length && !keys.has(x.key) && keys.add(x.key));
  const suspicious: string[] = [];
  const used = new Set<string>();
  const rooms = j.rooms
    .map((r) => {
      const old = rates[Number(String(r.ref ?? "").match(/^r(\d+)$/)?.[1] ?? 0) - 1];
      const id = old && !used.has(old.id) ? old.id : null;
      if (id) used.add(id);
      const prices: AiHotel["rooms"][number]["prices"] = {};
      for (const [k, v] of Object.entries(r.prices ?? {})) {
        if (!keys.has(k)) continue;
        const g = (x: unknown) => (Number(x) >= 50_000 && Number(x) <= 400_000_000 ? Math.round(Number(x)) : null);
        const o = { wd: g(v?.wd), we: g(v?.we), ...(g(v?.fri) ? { fri: g(v?.fri) } : {}) };
        if (o.wd == null && o.we == null) continue;
        prices[k] = o;
        const same = old?.period_prices?.[k];
        for (const s of ["wd", "we"] as const) if (o[s] != null && !inSheet.has(o[s]!) && Number(same?.[s] ?? 0) !== o[s]) suspicious.push(`${old?.room_type ?? r.room_type} · ${k}: ${o[s]!.toLocaleString("vi-VN")}đ`);
      }
      return { id, room_type: id ? old!.room_type : String(r.room_type ?? "").trim().slice(0, 150), rate_plan: id ? old!.rate_plan ?? null : r.rate_plan?.toString().trim().slice(0, 60) || null, capacity: Number(r.capacity) || null, breakfast: !!r.breakfast, prices };
    })
    .filter((r) => r.room_type && Object.keys(r.prices).length);
  if (!periods.length || !rooms.length) throw new Error("AI không tìm được giá hợp lệ trong tab này.");
  return {
    periods,
    rooms,
    surcharge_note: j.surcharge_note?.trim() || null,
    note: String(j.note ?? "").slice(0, 400),
    suspicious: suspicious.slice(0, 20),
    oldPeriods: p.rate_periods ?? [],
    oldRooms: rates.map((r) => ({ id: r.id, label: r.room_type + (r.rate_plan ? ` · ${r.rate_plan}` : ""), prices: r.period_prices ?? {} })),
  };
}

export async function applyAiHotel(sourceId: string, productId: string, a: Pick<AiHotel, "periods" | "rooms" | "surcharge_note">): Promise<string> {
  const sb = db();
  if (!a.periods?.length || !a.rooms?.length) throw new Error("Thiếu dữ liệu.");
  const { logId, p, rates } = await backupHotel(sourceId, productId, `AI cập nhật ${a.rooms.length} hạng phòng, ${a.periods.length} giai đoạn`);
  const now = new Date().toISOString();
  const own = new Set(rates.map((r) => r.id));
  const inserts = a.rooms
    .filter((r) => !r.id || !own.has(r.id))
    .map((r, i) => ({ product_id: productId, room_type: r.room_type, rate_plan: r.rate_plan, capacity: r.capacity, breakfast: r.breakfast, period_prices: r.prices, price: minPrice(r.prices), sort_order: rates.length + i, updated_at: now }))
    .filter((r) => r.price);
  let inserted: string[] = [];
  if (inserts.length) {
    inserted = (must(await sb.from("hotel_rates").insert(inserts).select("id")) as { id: string }[]).map((x) => x.id);
    const log = must(await sb.from("price_sync_log").select("before").eq("id", logId).single()) as { before: Record<string, unknown> };
    await sb.from("price_sync_log").update({ before: { ...log.before, inserted } }).eq("id", logId);
  }
  for (const r of a.rooms) {
    if (!r.id || !own.has(r.id)) continue;
    must(await sb.from("hotel_rates").update({ period_prices: r.prices, price: minPrice(r.prices) ?? undefined, updated_at: now }).eq("id", r.id).eq("product_id", productId).select("id"));
  }
  const oldBy = new Map((p.rate_periods ?? []).map((x) => [x.key, x as SyncPeriod & { holiday?: boolean }]));
  const rate_periods = a.periods.map((x) => ({ key: x.key, name: x.name, ranges: x.ranges, ...(oldBy.get(x.key)?.holiday ? { holiday: true } : {}), ...(x.weekend_nights?.length ? { weekend_nights: x.weekend_nights } : {}) }));
  must(await sb.from("products").update({ rate_periods, ...(a.surcharge_note ? { surcharge_note: a.surcharge_note } : {}), updated_at: now }).eq("id", productId).select("id"));
  await refreshMin(productId);
  await pinSnapshot(productId, true).catch(() => {});
  await sb.from("price_sources").update({ last_applied_at: now }).eq("id", sourceId);
  return logId;
}

// ───────────────────────────── TOUR ─────────────────────────────
export interface TourCheck {
  id: string;
  name: string;
  days: number | null;
  tab: string;
  gid: string;
  row: number;
  /** tên chương trình trong file (để so khi ghép chưa chắc) */
  fileName: string;
  sure: boolean;
  changes: DepChange[];
  /** số ngày sắp tới đang lưu */
  had: number;
}
export interface TourResult {
  items: TourCheck[];
  same: number;
  /** tour đang có ngày đi nhưng không tìm thấy trong file */
  missing: { id: string; name: string; had: number }[];
  /** chương trình có trong file mà web chưa có */
  fresh: { tab: string; gid: string; row: number; name: string; days: number | null; from: number; dates: number }[];
  errors: string[];
}
const DEP_COLS = "tour_id,depart_date,adult,old_adult,child,infant,com,seats,sold,tag";

export async function checkTours(sourceId: string): Promise<TourResult> {
  const sb = db();
  const src = must(await sb.from("price_sources").select("sheet_id").eq("id", sourceId).single()) as { sheet_id: string };
  const today = todayVN();
  const tabs = await fetchTabs(src.sheet_id);
  const errors: string[] = [];
  const grids = await pool(tabs, 8, async (t) => {
    try {
      return { t, g: await fetchGrid(src.sheet_id, t.gid) };
    } catch (e) {
      errors.push(`${t.name}: ${e instanceof Error ? e.message : "lỗi"}`);
      return null;
    }
  });
  const blocks = grids.flatMap((x) => (x ? parseTourTab(x.g, x.t, today) : []));
  const rows = (await fetchAll<{ id: string; name: string; days: number | null; source_link: string | null; partner_file: string | null }>((a, b) =>
    sb.from("tours").select("id,name,days,source_link,partner_file").like("partner_file", `%${src.sheet_id}%`).order("id").range(a, b)
  )) as { id: string; name: string; days: number | null; source_link: string | null; partner_file: string | null }[];
  const deps = rows.length
    ? await fetchAll<SyncDep & { tour_id: string }>((a, b) => sb.from("tour_departures").select(DEP_COLS).in("tour_id", rows.map((r) => r.id)).gt("depart_date", today).order("tour_id").order("depart_date").range(a, b))
    : [];
  const by = new Map<string, SyncDep[]>();
  for (const d of deps) by.set(d.tour_id, [...(by.get(d.tour_id) ?? []), { ...d, depart_date: String(d.depart_date).slice(0, 10), adult: Number(d.adult), com: d.com == null ? null : Number(d.com) }]);
  const tours: SyncTour[] = rows.map((r) => ({ ...r, departures: by.get(r.id) ?? [] }));
  const match = matchTours(tours, blocks);
  const items: TourCheck[] = [];
  const missing: TourResult["missing"] = [];
  let same = 0;
  for (const t of tours) {
    const m = match.get(t.id);
    if (!m) {
      if (t.departures.length) missing.push({ id: t.id, name: t.name, had: t.departures.length });
      continue;
    }
    const changes = diffTour(t, m.blocks, today);
    if (!changes.length) same++;
    else items.push({ id: t.id, name: t.name, days: t.days, tab: m.blocks[0].tab, gid: m.blocks[0].gid, row: m.blocks[0].row, fileName: (m.blocks[0].name || m.blocks[0].section).replace(/\s+/g, " ").slice(0, 160), sure: m.sure, changes, had: t.departures.length });
  }
  const used = new Set([...match.values()].flatMap((m) => m.blocks));
  const fresh = blocks
    .filter((b) => !used.has(b))
    .map((b) => ({ b, up: b.rows.filter((r) => r.depart_date > today) }))
    .filter((x) => x.up.length)
    .map(({ b, up }) => ({ tab: b.tab, gid: b.gid, row: b.row, name: (b.name || b.section).replace(/\s+/g, " ").slice(0, 160), days: b.days, from: Math.min(...up.map((r) => r.adult)), dates: up.length }));
  const rank = (x: TourCheck) => (x.changes.some((c) => c.kind === "price") ? 0 : x.changes.some((c) => c.kind === "add") ? 1 : 2);
  items.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "vi"));
  await finishCheck(sourceId, { changed: items.length, same, missing: missing.length, fresh: fresh.length });
  return { items, same, missing, fresh: fresh.slice(0, 200), errors: errors.slice(0, 10) };
}

/** Ghi ngày đi mới + bỏ các ngày đã chọn. Giá trẻ em / em bé: giữ tỉ lệ với giá người lớn như đang lưu. */
export async function applyTours(sourceId: string, list: { id: string; name?: string; upsert: SyncDep[]; remove: string[] }[]): Promise<{ id: string; ok: boolean; error?: string }[]> {
  const sb = db();
  const today = todayVN();
  const out: { id: string; ok: boolean; error?: string }[] = [];
  for (const it of list.slice(0, 60)) {
    try {
      const cur = must(await sb.from("tour_departures").select(DEP_COLS).eq("tour_id", it.id).gt("depart_date", today).order("depart_date")) as (SyncDep & { child: number | null; infant: number | null; tag: string | null })[];
      const had = new Map(cur.map((d) => [String(d.depart_date).slice(0, 10), d]));
      const ref = cur.find((d) => d.child != null);
      const com = cur.find((d) => d.com != null)?.com ?? null;
      const scale = (v: number | null | undefined, from: number, to: number) => (v == null ? null : from === to ? Number(v) : Math.round((Number(v) * to) / from / 10_000) * 10_000);
      const rows = it.upsert
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.depart_date) && d.depart_date > today && d.adult >= 500_000 && d.adult <= 400_000_000)
        .map((d) => {
          const o = had.get(d.depart_date);
          const b = o ?? ref;
          return {
            tour_id: it.id,
            depart_date: d.depart_date,
            adult: Math.round(d.adult),
            old_adult: d.old_adult ?? null,
            child: b ? scale(b.child, Number(b.adult), d.adult) : null,
            infant: b ? scale(b.infant, Number(b.adult), d.adult) : null,
            com: d.com ?? o?.com ?? com,
            seats: d.seats ?? o?.seats ?? null,
            sold: d.sold ?? o?.sold ?? null,
            tag: o?.tag ?? null,
            updated_at: new Date().toISOString(),
          };
        });
      const remove = it.remove.filter((d) => had.has(d));
      if (!rows.length && !remove.length) {
        out.push({ id: it.id, ok: true });
        continue;
      }
      must(await sb.from("price_sync_log").insert({ source_id: sourceId, kind: "tour", target_id: it.id, target_name: it.name?.slice(0, 200) ?? null, summary: `Ghi ${rows.length} ngày, bỏ ${remove.length} ngày`, before: { departures: cur } }).select("id"));
      if (rows.length) must(await sb.from("tour_departures").upsert(rows, { onConflict: "tour_id,depart_date" }).select("tour_id"));
      if (remove.length) must(await sb.from("tour_departures").delete().eq("tour_id", it.id).in("depart_date", remove).select("tour_id"));
      await sb.from("tours").update({ updated_at: new Date().toISOString() }).eq("id", it.id);
      out.push({ id: it.id, ok: true });
    } catch (e) {
      out.push({ id: it.id, ok: false, error: e instanceof Error ? e.message : "Lỗi" });
    }
  }
  await sb.from("price_sources").update({ last_applied_at: new Date().toISOString() }).eq("id", sourceId);
  revalidatePath("/tours");
  return out;
}

// ───────────────────────────── HOÀN TÁC ─────────────────────────────
export interface SyncLog {
  id: string;
  kind: string;
  target_id: string;
  target_name: string | null;
  summary: string | null;
  created_at: string;
  undone_at: string | null;
}
export async function listLogs(): Promise<SyncLog[]> {
  return must(await db().from("price_sync_log").select("id,kind,target_id,target_name,summary,created_at,undone_at").order("created_at", { ascending: false }).limit(60)) as SyncLog[];
}
export async function undo(logId: string) {
  const sb = db();
  const log = must(await sb.from("price_sync_log").select("*").eq("id", logId).single()) as SyncLog & { before: Record<string, unknown> };
  if (log.undone_at) throw new Error("Lần này đã hoàn tác rồi.");
  // Có lần sửa MỚI hơn trên cùng mục → phải hoàn tác lần mới trước, không thì đè mất
  const later = must(await sb.from("price_sync_log").select("id").eq("target_id", log.target_id).is("undone_at", null).gt("created_at", log.created_at).limit(1)) as unknown[];
  if (later.length) throw new Error("Mục này có lần cập nhật mới hơn — hoàn tác lần mới nhất trước.");
  const now = new Date().toISOString();
  if (log.kind === "hotel") {
    const b = log.before as { product: Record<string, unknown>; rates: { id: string; period_prices: unknown; price: number }[]; inserted?: string[] };
    for (const r of b.rates) must(await sb.from("hotel_rates").update({ period_prices: r.period_prices, price: r.price, updated_at: now }).eq("id", r.id).select("id"));
    if (b.inserted?.length) must(await sb.from("hotel_rates").delete().in("id", b.inserted).eq("product_id", log.target_id).select("id"));
    must(await sb.from("products").update({ ...b.product, updated_at: now }).eq("id", log.target_id).select("id"));
    // giá đã về như cũ → bỏ dấu "đã chốt" để lần kiểm tra sau báo lại chỗ khác nhau
    await sb.from("price_tabs").update({ hash: null, snapshot: null }).eq("product_id", log.target_id);
  } else {
    const today = todayVN();
    const deps = ((log.before as { departures: Record<string, unknown>[] }).departures ?? []).filter((d) => String(d.depart_date) > today);
    if (deps.length) must(await sb.from("tour_departures").upsert(deps.map((d) => ({ ...d, updated_at: now })), { onConflict: "tour_id,depart_date" }).select("tour_id"));
    const keep = deps.map((d) => String(d.depart_date).slice(0, 10));
    let q = sb.from("tour_departures").delete().eq("tour_id", log.target_id).gt("depart_date", today);
    if (keep.length) q = q.not("depart_date", "in", `(${keep.join(",")})`);
    must(await q.select("tour_id"));
    revalidatePath("/tours");
  }
  must(await sb.from("price_sync_log").update({ undone_at: now }).eq("id", logId).select("id"));
}
