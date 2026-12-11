// GIAO DIỆN SLIDE THEO VÙNG — biển / núi rừng / di sản – đồng quê / mặc định.
// Tự nhận theo tên chương trình, địa điểm phương án, điểm tham quan (không phân biệt dấu); sale có thể chọn tay (program.theme).
// Hàm thuần — test được (tests/quote-theme.test.ts).
import type { QuoteInput, QuoteTheme } from "@/lib/quote-types";

export type { QuoteTheme };

export const QUOTE_THEMES: { id: QuoteTheme; label: string; hint: string }[] = [
  { id: "bien", label: "Biển – đảo", hint: "Nền cát vàng, xanh biển, vỏ sò, sao biển, lá dừa" },
  { id: "nui", label: "Núi rừng", hint: "Xanh thông, sương mây, dãy núi nhiều lớp" },
  { id: "di-san", label: "Di sản – đồng quê", hint: "Đỏ son, vàng kim, hoa sen, nền giấy dó" },
  { id: "mac-dinh", label: "Mặc định", hint: "Màu thương hiệu VivaTrip, trang nhã" },
];

export const isQuoteTheme = (v: unknown): v is QuoteTheme => typeof v === "string" && QUOTE_THEMES.some((t) => t.id === v);

/** Bỏ dấu, đ→d, chữ thường, chỉ giữ chữ + số, có khoảng trắng hai đầu để so khớp trọn từ */
export function foldText(s: string): string {
  const t = s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return ` ${t} `;
}

/** Chữ thường, GIỮ dấu — cho từ chung dễ trùng khi bỏ dấu (đảo/đạo/dạo, vịnh/Vinh, đền/đến…) */
function lowerText(s: string): string {
  const t = s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return ` ${t} `;
}

// Tên địa danh — so khớp KHÔNG dấu (điểm cao)
const PLACES: Record<Exclude<QuoteTheme, "mac-dinh">, string[]> = {
  bien: [
    "ha long", "bai chay", "tuan chau", "cat ba", "lan ha", "quan lan", "minh chau", "van don", "co to", "nha trang", "cam ranh", "doc let", "bai dai",
    "phu quoc", "vung tau", "long hai", "ho tram", "ho coc", "binh chau", "da nang", "my khe", "non nuoc", "son tra", "quy nhon", "ky co", "eo gio",
    "mui ne", "phan thiet", "ninh chu", "vinh hy", "sam son", "hai tien", "hai hoa", "cua lo", "thien cam", "nhat le", "con dao", "ly son",
    "tuy hoa", "phu yen", "ganh da dia", "an bang", "cua dai", "lang co", "dong chau", "tra co", "quat lam", "hon tam", "hon mun", "vinpearl nha trang",
  ],
  nui: [
    "sapa", "sa pa", "fansipan", "tam dao", "moc chau", "ba vi", "ha giang", "dong van", "meo vac", "hoang su phi", "tu le", "mu cang chai", "ta xua",
    "mai chau", "hoa binh", "luong son", "kim boi", "da lat", "bao loc", "mang den", "cao bang", "ban gioc", "lang son", "mau son", "bac son",
    "pu luong", "tan trao", "na hang", "ba be", "thac ba", "y ty", "bac ha", "lao cai", "yen bai", "son la", "dien bien", "dai lai", "soc son",
    "thung nai", "cuc phuong", "bach ma", "ta dung", "kon tum", "tay nguyen", "buon ma thuot", "ba na", "binh lieu", "xin man", "lung cu",
  ],
  "di-san": [
    "ninh binh", "trang an", "tam coc", "bai dinh", "hoa lu", "hang mua", "van long", "hue", "hoi an", "my son", "pho co", "co do", "duong lam",
    "bat trang", "yen tu", "chua huong", "van mieu", "hoang thanh", "kinh bac", "bac ninh", "nam dinh", "phu day", "den hung", "phong nha",
  ],
};

// Từ chung — so khớp CÓ dấu (điểm thấp)
const WORDS: Record<Exclude<QuoteTheme, "mac-dinh">, string[]> = {
  bien: ["biển", "bãi biển", "bãi tắm", "đảo", "vịnh", "du thuyền", "lặn biển", "hải sản", "ven biển"],
  nui: ["núi", "rừng", "đèo", "thác", "đồi chè", "đồi thông", "ruộng bậc thang", "săn mây", "cao nguyên", "bản làng", "suối"],
  "di-san": ["chùa", "đền", "đình", "phố cổ", "cố đô", "di sản", "làng nghề", "làng cổ", "lăng", "văn miếu", "đồng quê"],
};

// Hà Nội thường chỉ là điểm xuất phát ("Hà Nội – Sapa") → điểm rất thấp, chỉ thắng khi không có gì khác
const WEAK: Partial<Record<QuoteTheme, string[]>> = { "di-san": ["ha noi", "hanoi"] };

const ORDER: Exclude<QuoteTheme, "mac-dinh">[] = ["bien", "nui", "di-san"];

/** Chấm điểm 1 đoạn chữ cho từng giao diện */
function scoreText(text: string, weight: number, acc: Record<string, number>) {
  if (!text) return;
  const f = foldText(text);
  const l = lowerText(text);
  for (const th of ORDER) {
    for (const p of PLACES[th]) if (f.includes(` ${p} `)) acc[th] += 2 * weight;
    for (const w of WORDS[th]) if (l.includes(` ${w} `)) acc[th] += 0.5 * weight;
    for (const w of WEAK[th] ?? []) if (f.includes(` ${w} `)) acc[th] += 0.35 * weight;
  }
}

/** Đoán giao diện từ các đoạn chữ kèm trọng số (đoạn quan trọng như tên chương trình → trọng số cao) */
export function detectTheme(parts: { text: string; weight?: number }[]): QuoteTheme {
  const acc: Record<string, number> = { bien: 0, nui: 0, "di-san": 0 };
  for (const p of parts) scoreText(p.text, p.weight ?? 1, acc);
  const top = Math.max(...ORDER.map((th) => acc[th]));
  // phải có ít nhất 1 địa danh (hoặc vài từ chung / Hà Nội trong tên chương trình)
  if (top < 0.9) return "mac-dinh";
  return ORDER.find((th) => acc[th] === top) ?? "mac-dinh";
}

type ThemeSource = Pick<QuoteInput, "program" | "options" | "itinerary">;

/** Giao diện tự nhận cho 1 báo giá (bỏ qua lựa chọn tay của sale) */
export function autoQuoteTheme(q: ThemeSource): QuoteTheme {
  return detectTheme([
    { text: q.program.title, weight: 3 },
    { text: q.program.tagline ?? "", weight: 1 },
    ...q.options.flatMap((o) => [
      { text: o.place, weight: 2 },
      { text: o.name, weight: 1 },
    ]),
    ...(q.itinerary ?? []).flatMap((d) => [
      { text: d.title, weight: 1 },
      { text: d.places.join(" · "), weight: 1 },
    ]),
  ]);
}

/** Giao diện dùng để hiển thị: sale chọn tay → theo sale; không chọn → tự nhận */
export function quoteTheme(q: ThemeSource): QuoteTheme {
  return isQuoteTheme(q.program.theme) ? q.program.theme : autoQuoteTheme(q);
}
