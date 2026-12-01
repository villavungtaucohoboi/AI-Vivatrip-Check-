// KIỂM TRA THIẾU ẢNH / NỘI DUNG / GIÁ của sản phẩm (trang Admin → Kiểm tra thiếu). Thuần, test được.
export const FEW_IMAGES = 5; // dưới 5 ảnh = ảnh ít
export const SHORT_NOTE = 200; // nội dung dưới 200 ký tự = sơ sài

export interface AuditInput {
  id: string;
  product_code: string;
  product_name: string;
  type: string;
  area: string;
  note: string | null;
  price_weekday: number | null;
  price: number | null;
  images: number;
  updated_at?: string;
  /** Số đối tác cùng khách sạn đã gộp vào dòng này (khách sạn/resort) */
  partners?: number;
}

export type Issue = "no_image" | "few_images" | "no_note" | "short_note" | "no_price";
export const ISSUE_LABEL: Record<Issue, string> = {
  no_image: "Chưa có ảnh",
  few_images: `Ảnh ít (< ${FEW_IMAGES})`,
  no_note: "Chưa có nội dung",
  short_note: `Nội dung sơ sài (< ${SHORT_NOTE} ký tự)`,
  no_price: "Chưa có giá",
};

export interface AuditRow extends AuditInput {
  noteLen: number;
  issues: Issue[];
}

export function auditRow(p: AuditInput): AuditRow {
  const noteLen = (p.note ?? "").trim().length;
  const issues: Issue[] = [];
  if (p.images === 0) issues.push("no_image");
  else if (p.images < FEW_IMAGES) issues.push("few_images");
  if (noteLen === 0) issues.push("no_note");
  else if (noteLen < SHORT_NOTE) issues.push("short_note");
  if ((p.price_weekday ?? p.price) == null) issues.push("no_price");
  return { ...p, noteLen, issues };
}

/** Đếm số sản phẩm theo từng lỗi */
export function countIssues(rows: AuditRow[]): Record<Issue, number> {
  const out = { no_image: 0, few_images: 0, no_note: 0, short_note: 0, no_price: 0 } as Record<Issue, number>;
  for (const r of rows) for (const i of r.issues) out[i]++;
  return out;
}
