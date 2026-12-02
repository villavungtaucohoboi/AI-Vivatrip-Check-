import { Gift } from "lucide-react";

/** Khung "🎁 Ưu đãi" nổi bật trên thẻ / trang chi tiết resort (nội dung gửi khách được). */
export function PromoBox({ text, compact = false }: { text?: string | null; compact?: boolean }) {
  const lines = (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  return (
    <div className="rounded-xl border-2 border-hot/30 bg-gradient-to-br from-rose-50 to-amber-50 px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-hot">
        <Gift className="h-4 w-4" /> Ưu đãi
      </p>
      <div className={compact ? "mt-1 space-y-0.5 text-[12.5px] leading-snug text-ink" : "mt-1 space-y-1 text-[14px] leading-relaxed text-ink"}>
        {lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
    </div>
  );
}
