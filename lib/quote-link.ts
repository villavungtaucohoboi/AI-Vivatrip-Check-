// Link gửi khách + tin nhắn Zalo
import type { QuoteInput } from "@/lib/quote-types";

// Tên miền link gửi khách: baogia.vivatrip.vn (giống link lịch trình tour) — khách chỉ xem, không cần đăng nhập,
// không lần được trang nội bộ. Đổi được bằng NEXT_PUBLIC_QUOTE_BASE_URL.
const DEFAULT_BASE = "https://baogia.vivatrip.vn";

export function quoteUrl(code: string, base: string = process.env.NEXT_PUBLIC_QUOTE_BASE_URL || DEFAULT_BASE): string {
  return `${base.replace(/\/+$/, "")}/bg/${code}`;
}

const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function zaloMessage(q: Pick<QuoteInput, "program" | "customer">, url: string): string {
  const { date_from: f, date_to: t, title } = q.program;
  const when = f ? ` (${dm(f)}${t && t !== f ? `–${dm(t)}` : ""})` : "";
  const who = q.customer.name ? `anh/chị ${q.customer.name}` : "anh/chị";
  return `VivaTrip gửi ${who} báo giá chương trình ${title || ""}${when}: ${url}`.replace(/\s+:/, ":");
}
