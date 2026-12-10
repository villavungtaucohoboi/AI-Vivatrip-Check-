// Bản báo giá GỬI KHÁCH: bỏ mọi thông tin nội bộ (giá thu về từng dòng, lợi nhuận) trước khi render trang /bg.
import type { QuoteInput } from "@/lib/quote-types";

export function publicQuote<T extends QuoteInput>(q: T): T {
  const { profit: _p, ...rest } = q;
  return {
    ...(rest as T),
    options: q.options.map((o) => ({
      ...o,
      items: o.items.map(({ cost_price: _c, ...it }) => it),
    })),
  };
}

/** Báo giá có phần slide (lịch trình theo ngày / bộ ảnh phương án) → hiện bản trình chiếu; báo giá cũ hiện y như trước */
export function isSlideQuote(q: Pick<QuoteInput, "itinerary" | "options">): boolean {
  return (q.itinerary?.length ?? 0) > 0 || q.options.some((o) => (o.gallery?.length ?? 0) > 0);
}
