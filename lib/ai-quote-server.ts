import "server-only";
import { callAI, extractJSON } from "@/lib/ai-text";
import { getAllProducts, getAllRates } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/public-client";
import { createServiceClient } from "@/lib/supabase/service";
import {
  assembleQuote,
  attractionsInArea,
  buildAiPrompt,
  buildServiceItems,
  buildStayCandidates,
  nightsOf,
  paxTotal,
  pickRuleOptions,
  priceMap,
  ruleDays,
  sanitizePlan,
  spreadCandidates,
  stayGroupKey,
  type AiQuoteRequest,
  type Attraction,
  type Plan,
  type ServicePrice,
  type StayCandidate,
} from "@/lib/ai-quote";
import type { QuoteInput } from "@/lib/quote-types";
import type { Holiday } from "@/lib/types";

// TẠO BÁO GIÁ BẰNG AI — phần máy chủ: đọc kho, bảng giá, điểm tham quan → (AI) → báo giá nháp.

const toAttraction = (r: Record<string, unknown>): Attraction => ({
  id: String(r.id),
  slug: (r.slug as string) ?? null,
  name: String(r.name ?? ""),
  area: String(r.area ?? ""),
  sub_area: String(r.sub_area ?? ""),
  description: String(r.description ?? ""),
  highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
  ticket_adult: r.ticket_adult == null ? null : Number(r.ticket_adult),
  ticket_child: r.ticket_child == null ? null : Number(r.ticket_child),
  ticket_note: String(r.ticket_note ?? ""),
  duration_note: String(r.duration_note ?? ""),
  images: Array.isArray(r.images) ? (r.images as string[]) : [],
  active: r.active !== false,
  sort: Number(r.sort ?? 0),
});

export async function loadAttractions(): Promise<Attraction[]> {
  const { data, error } = await createPublicClient().from("attractions").select("*").order("sort").limit(2000);
  if (error) return [];
  return (data ?? []).map(toAttraction);
}

export async function loadServicePrices(): Promise<ServicePrice[]> {
  try {
    const { data, error } = await createServiceClient().from("quote_service_prices").select("*").order("sort");
    if (error) return [];
    return (data ?? []).map((r) => ({ key: r.key, grp: r.grp, label: r.label, unit: r.unit, price: r.price == null ? null : Number(r.price), note: r.note ?? "", sort: r.sort ?? 0 }));
  } catch {
    return [];
  }
}

async function imagesFor(ids: string[]): Promise<Map<string, string[]>> {
  const m = new Map<string, string[]>();
  if (!ids.length) return m;
  const sb = createPublicClient();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await sb.from("product_images").select("product_id,image_url,sort_order").in("product_id", ids.slice(i, i + 200)).order("sort_order");
    for (const r of data ?? []) m.set(r.product_id, [...(m.get(r.product_id) ?? []), r.image_url]);
  }
  return m;
}

export interface AiQuoteResult {
  quote: QuoteInput;
  usedAI: boolean;
  aiError?: string;
  candidateCount: number;
}

export async function generateAiQuote(req: AiQuoteRequest, today: string): Promise<AiQuoteResult> {
  const [products, rates, holidaysRes, allAttractions, priceRows] = await Promise.all([
    getAllProducts(),
    getAllRates(),
    createPublicClient().from("holidays").select("*"),
    loadAttractions(),
    loadServicePrices(),
  ]);
  const holidays = (holidaysRes.data ?? []) as Holiday[];
  const prices = priceMap(priceRows);
  const attractions = attractionsInArea(allAttractions, req.area);
  const attById = new Map(allAttractions.map((a) => [a.id, a]));

  // Ảnh: chỉ tải cho sản phẩm trong khu vực (lọc sơ bộ theo chữ để khỏi tải cả kho)
  const preCands = buildStayCandidates({ products, rates, holidays, req, imagesByProduct: new Map() });
  const keys = new Set(preCands.map((c) => stayGroupKey(c.product)));
  const groupIds = new Set(products.filter((p) => keys.has(stayGroupKey(p))).map((p) => p.id));
  const images = await imagesFor([...groupIds]);
  const cands = buildStayCandidates({ products, rates, holidays, req, imagesByProduct: images });

  const dayCount = nightsOf(req.date_from, req.date_to) + 1;
  const fallbackDays = ruleDays(req, attractions);
  const sample = buildServiceItems({ req, days: fallbackDays, prices, attractions: attById, breakfastIncluded: false });
  const servicePerPax = Math.round(sample.reduce((a, it) => a + (it.qty ?? 1) * (it.times ?? 1) * (it.cost_price ?? 0), 0) / Math.max(1, paxTotal(req)));
  const shortlist = spreadCandidates(cands, 15);

  let plan: Plan = { title: "", tagline: "", options: [], days: fallbackDays };
  let usedAI = false;
  let aiError: string | undefined;
  const ai = await callAI(buildAiPrompt({ req, cands: shortlist, attractions, dayCount }), "", 3000, { json: true, smart: true });
  if (ai.text) {
    const raw = extractJSON<unknown>(ai.text);
    if (raw) {
      plan = sanitizePlan(raw, { candKeys: new Set(shortlist.map((c) => c.key)), attractionIds: new Set(attractions.map((a) => a.id)), fallback: fallbackDays, requests: req.requests });
      usedAI = true;
    } else aiError = "AI trả về sai định dạng — đã dùng bản nháp tự động";
  } else aiError = ai.error;

  // Phương án: AI chọn (mã hợp lệ) → thiếu thì bổ sung theo quy tắc, tối đa 3, sắp theo giá
  const byKey = new Map(cands.map((c) => [c.key, c]));
  let picks: StayCandidate[] = plan.options.map((o) => byKey.get(o.key)).filter((c): c is StayCandidate => !!c);
  if (picks.length < 2) {
    for (const c of pickRuleOptions(cands, req.budget, servicePerPax)) if (picks.length < 3 && !picks.includes(c)) picks.push(c);
  }
  picks = picks.slice(0, 3).sort((a, b) => a.perPax - b.perPax);

  const quote = assembleQuote({ req, plan, picks, prices, attractions: attById, today });
  return { quote, usedAI, aiError, candidateCount: cands.length };
}
