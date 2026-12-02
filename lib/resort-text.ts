import type { HotelRate, Product } from "@/lib/types";

const AMENITY_TEXT: { key: keyof Product; label: string }[] = [
  { key: "pool", label: "Hồ bơi" },
  { key: "near_beach", label: "Sát biển" },
  { key: "sea_view", label: "View biển" },
  { key: "near_lake", label: "View hồ" },
  { key: "karaoke", label: "Karaoke" },
  { key: "bbq", label: "BBQ" },
  { key: "pickleball", label: "Pickleball" },
];

export function roomMeta(r: Pick<HotelRate, "area_m2" | "bed" | "capacity" | "breakfast" | "max_children">): string[] {
  return [
    r.area_m2 ? `${r.area_m2}m²` : "",
    r.bed ?? "",
    r.capacity ? `${r.capacity} NL${r.max_children ? ` + ${r.max_children} TE` : ""}` : "",
    r.breakfast ? "Ăn sáng" : "",
  ].filter(Boolean);
}

/** "💰 Giá bao gồm": lấy từ bảng giá đối tác (quyền lợi / bao gồm) + ăn sáng / gói ăn của các hạng phòng */
export function priceIncludes(product: Pick<Product, "perks">, rates: Pick<HotelRate, "breakfast" | "rate_plan">[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (s: string) => {
    const t = s.replace(/^[\s•✅▸*\-–]+/, "").trim();
    const k = t.toLowerCase();
    if (t && !seen.has(k)) {
      seen.add(k);
      out.push(t);
    }
  };
  for (const l of (product.perks ?? "").split("\n")) add(l);
  const plans = [...new Set(rates.map((r) => r.rate_plan?.trim()).filter((x): x is string => !!x))];
  if (!out.some((l) => /an sang|ăn sáng|breakfast/i.test(l))) {
    if (rates.length && rates.every((r) => r.breakfast)) add("Ăn sáng");
    else if (plans.length === 1 && /ăn|an |bữa|breakfast/i.test(plans[0])) add(plans[0]);
  }
  return out.slice(0, 6);
}

/** "🎁 Ưu đãi" (nếu resort đang có chương trình) */
function pushPromo(lines: string[], product: Pick<Product, "promotions">) {
  const promo = (product.promotions ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (promo.length) lines.push("", "🎁 ƯU ĐÃI", ...promo);
}

/** Mô tả gửi khách (NGẮN) — KHÔNG có giá: tên + hạng sao, vị trí, nội dung (⭐ Điểm nổi bật / 🎉 Tiện ích), 💰 Giá bao gồm. */
export function resortQuoteText(product: Product, rates: HotelRate[]): string {
  const lines: string[] = [];
  lines.push(`🏨 ${product.product_name.toUpperCase()}${product.star ? ` ${"⭐".repeat(product.star)}` : ""}`);
  lines.push(`📍 ${product.sub_region ? `${product.sub_region}, ${product.area}` : product.area}`);
  const note = product.note?.trim();
  if (note) lines.push("", note);
  else {
    const am = AMENITY_TEXT.filter((a) => product[a.key]).map((a) => a.label);
    if (am.length) lines.push("", "🎉 Tiện ích", ...am.map((a) => `• ${a}`));
  }
  const inc = priceIncludes(product, rates);
  if (inc.length) lines.push("", "💰 Giá bao gồm", ...inc.map((l) => `• ${l}`));
  pushPromo(lines, product);
  lines.push("", "☎️ VivaTrip · Hotline 0942.988.699", "💬 Inbox để được báo giá theo ngày nhé!");
  return lines.join("\n");
}

const vnd = (n: number) => new Intl.NumberFormat("vi-VN").format(n) + "đ";

/** BÁO GIÁ cho khách theo ngày ở (Sale chủ động gửi) — có giá. */
export function resortPriceQuoteText(
  product: Product,
  rows: { room: HotelRate; avg: number | null; total: number | null; label: string | null }[],
  checkin: string,
  checkout: string | undefined,
  nights: number
): string {
  const d = (s: string) => s.split("-").reverse().join("/");
  const lines: string[] = [];
  lines.push(`🏨 ${product.product_name.toUpperCase()}${product.star ? ` ${"⭐".repeat(product.star)}` : ""}`);
  lines.push(`📅 ${d(checkin)}${checkout ? ` → ${d(checkout)}` : ""} · ${nights} đêm`);
  lines.push("", "💰 BÁO GIÁ / PHÒNG");
  for (const r of rows) {
    if (r.avg == null) continue;
    const meta = roomMeta(r.room);
    lines.push(`▸ ${r.room.room_type}${r.room.rate_plan ? ` – ${r.room.rate_plan}` : ""}${meta.length ? ` (${meta.join(", ")})` : ""}`);
    lines.push(`   ${vnd(r.avg)}/đêm${nights > 1 && r.total != null ? ` · ${nights} đêm: ${vnd(r.total)}` : ""}`);
  }
  const inc = priceIncludes(product, rows.map((r) => r.room));
  if (inc.length) lines.push("", "💰 Giá bao gồm", ...inc.map((l) => `• ${l}`));
  pushPromo(lines, product);
  if (product.surcharge_note?.trim()) lines.push("", "➕ PHỤ THU", product.surcharge_note.trim());
  lines.push("", "Giá có thể thay đổi theo tình trạng phòng tại thời điểm đặt.", "☎️ VivaTrip · Hotline 0942.988.699");
  return lines.join("\n");
}
