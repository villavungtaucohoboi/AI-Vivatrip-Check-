// Kiểm tra dữ liệu Admin gửi lên cho thư viện điểm tham quan + bảng giá dịch vụ tham khảo (hàm thuần).
import { urlList } from "@/lib/quote-sanitize";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const money = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000_000 ? Math.round(n) : null;
};

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export interface AttractionInput {
  name: string;
  slug: string;
  area: string;
  sub_area: string;
  description: string;
  highlights: string[];
  ticket_adult: number | null;
  ticket_child: number | null;
  ticket_note: string;
  duration_note: string;
  images: string[];
  active: boolean;
  sort: number;
}

export function sanitizeAttraction(raw: unknown): { ok: true; value: AttractionInput } | { ok: false; error: string } {
  if (!isObj(raw)) return { ok: false, error: "Dữ liệu không hợp lệ." };
  const name = str(raw.name, 150);
  if (!name) return { ok: false, error: "Nhập tên điểm tham quan." };
  const area = str(raw.area, 80);
  if (!area) return { ok: false, error: "Nhập khu vực (VD Ba Vì)." };
  const hl = Array.isArray(raw.highlights) ? raw.highlights : typeof raw.highlights === "string" ? raw.highlights.split(/\r?\n/) : [];
  const sort = Number(raw.sort);
  return {
    ok: true,
    value: {
      name,
      slug: slugify(str(raw.slug, 80) || name),
      area,
      sub_area: str(raw.sub_area, 80),
      description: str(raw.description, 1500),
      highlights: hl.map((h) => str(h, 120)).filter(Boolean).slice(0, 6),
      ticket_adult: money(raw.ticket_adult),
      ticket_child: money(raw.ticket_child),
      ticket_note: str(raw.ticket_note, 200),
      duration_note: str(raw.duration_note, 60),
      images: urlList(raw.images, 20),
      active: raw.active !== false,
      sort: Number.isFinite(sort) ? Math.round(sort) : 0,
    },
  };
}

export interface ServicePriceInput {
  key: string;
  label: string;
  unit: string;
  price: number | null;
  note: string;
}

/** Chỉ sửa được các dòng đã có (khoá cố định, code dùng để tính giá) */
export function sanitizeServicePrices(raw: unknown, allowedKeys: Set<string>): ServicePriceInput[] {
  const list = Array.isArray(raw) ? raw : isObj(raw) && Array.isArray(raw.rows) ? raw.rows : [];
  const out: ServicePriceInput[] = [];
  for (const r of list) {
    if (!isObj(r)) continue;
    const key = str(r.key, 40);
    if (!allowedKeys.has(key) || out.some((x) => x.key === key)) continue;
    const label = str(r.label, 120);
    if (!label) continue;
    out.push({ key, label, unit: str(r.unit, 40), price: money(r.price), note: str(r.note, 200) });
  }
  return out;
}
