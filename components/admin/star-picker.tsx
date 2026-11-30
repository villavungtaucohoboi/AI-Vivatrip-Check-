"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Chọn hạng sao 1–5. Bấm lại đúng ngôi sao đang chọn để bỏ chấm (null).
 */
export function StarPicker({
  value,
  onChange,
  size = "md",
  disabled,
}: {
  value: number | null | undefined;
  onChange: (v: number | null) => void;
  size?: "sm" | "md";
  disabled?: boolean;
}) {
  const icon = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <div className="inline-flex items-center gap-0.5" role="radiogroup" aria-label="Hạng sao">
      {[1, 2, 3, 4, 5].map((n) => {
        const on = (value ?? 0) >= n;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} sao`}
            title={value === n ? "Bấm lại để bỏ chấm sao" : `${n} sao`}
            disabled={disabled}
            onClick={() => onChange(value === n ? null : n)}
            className="rounded p-0.5 transition hover:scale-110 disabled:opacity-50"
          >
            <Star className={cn(icon, on ? "fill-amber-400 text-amber-400" : "text-gray-300")} />
          </button>
        );
      })}
    </div>
  );
}
