// LỢI NHUẬN do sale nhập → giá bán. Hàm thuần (dùng cho tạo báo giá AI, trình soạn, test).
// Giá bán từng dòng = giá thu về × hệ số, làm tròn LÊN nghìn đồng. Hệ số tính theo phương án:
//  - "pct":     1 + % / 100
//  - "per_pax": 1 + (tiền/khách × số khách) / tổng giá thu về của phương án
// VAT giữ nguyên quy tắc cũ (cộng VAT trên các dòng có đánh dấu, tính trên GIÁ BÁN).
// Giá thu về (cost_price) + lợi nhuận CHỈ sale thấy — trang khách bỏ đi (lib/quote-public.ts).
import type { QuoteItem, QuoteOption, QuoteProfit } from "@/lib/quote-types";

export const roundUpTo = (n: number, step = 1000) => (n <= 0 ? 0 : Math.ceil(n / step - 1e-9) * step);

const lineCost = (it: QuoteItem) => (it.cost_price == null ? null : (it.qty ?? 1) * (it.times ?? 1) * it.cost_price);

/** Tổng giá thu về của các dòng có giá thu về */
export function costSubtotal(items: QuoteItem[]): number {
  return items.reduce((a, it) => a + (lineCost(it) ?? 0), 0);
}

export function profitFactor(items: QuoteItem[], profit: QuoteProfit | null | undefined, pax: number | null): number {
  if (!profit || !(profit.value > 0)) return 1;
  if (profit.mode === "pct") return 1 + profit.value / 100;
  const cost = costSubtotal(items);
  const n = pax && pax > 0 ? pax : 0;
  return cost > 0 && n > 0 ? 1 + (profit.value * n) / cost : 1;
}

/** Tính lại đơn giá (giá bán) cho mọi dòng có giá thu về. Dòng không có giá thu về giữ nguyên. */
export function applyProfit(o: QuoteOption, profit: QuoteProfit | null | undefined, pax: number | null): QuoteOption {
  const f = profitFactor(o.items, profit, pax);
  return {
    ...o,
    items: o.items.map((it) =>
      it.cost_price == null ? it : { ...it, unit_price: it.cost_price === 0 ? 0 : roundUpTo(it.cost_price * f), list_price: null }
    ),
  };
}

export interface OptionMargin {
  /** Tổng giá thu về (dòng thiếu giá thu về tính = giá bán → lãi 0) */
  cost: number;
  /** Tổng giá bán trước VAT */
  revenue: number;
  profit: number;
  /** Lãi / khách */
  perPax: number | null;
  /** Có dòng chưa có giá thu về */
  missingCost: boolean;
}

/** Lãi của 1 phương án (CHỈ hiện cho sale) */
export function optionMargin(o: QuoteOption, pax: number | null): OptionMargin {
  let cost = 0;
  let revenue = 0;
  let missingCost = false;
  for (const it of o.items) {
    if (it.unit_price == null) continue;
    const q = (it.qty ?? 1) * (it.times ?? 1);
    revenue += q * it.unit_price;
    if (it.cost_price == null) {
      missingCost = true;
      cost += q * it.unit_price;
    } else cost += q * it.cost_price;
  }
  revenue = Math.round(revenue);
  cost = Math.round(cost);
  const profit = revenue - cost;
  return { cost, revenue, profit, perPax: pax && pax > 0 ? Math.round(profit / pax) : null, missingCost };
}
