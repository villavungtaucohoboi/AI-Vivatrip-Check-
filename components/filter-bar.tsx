"use client";

import { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PriceInput } from "@/components/ui/price-input";
import { useSubRegions } from "@/lib/use-sub-regions";
import { PRODUCT_TYPE_LABEL, type SearchFilters } from "@/lib/types";

export function FilterBar({
  areas,
  value,
  onApply,
  hideTypeFilter,
  onMore,
  activeCount = 0,
}: {
  areas: string[];
  value: SearchFilters;
  onApply: (filters: SearchFilters) => void;
  /** Ẩn ô "Loại sản phẩm" — dùng khi trang đã khoá cứng 1 loại (VD trang Villa), việc chọn ở đây sẽ vô nghĩa hoặc gây nhầm. */
  hideTypeFilter?: boolean;
  /** Mở bảng "Tiện ích & bộ lọc khác" */
  onMore?: () => void;
  activeCount?: number;
}) {
  const [draft, setDraft] = useState<SearchFilters>(value);
  const subRegions = useSubRegions(draft.area);

  useEffect(() => setDraft(value), [value]);

  function set<K extends keyof SearchFilters>(key: K, val: SearchFilters[K]) {
    setDraft((d) => ({ ...d, [key]: val }));
  }

  return (
    <div className="hidden items-center gap-2 lg:flex lg:flex-wrap">
      <div className="w-36">
        <Select
          aria-label="Khu vực"
          value={draft.area ?? ""}
          onChange={(e) => set("area", e.target.value || undefined)}
        >
          <option value="">Khu vực</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
      </div>

      {subRegions.length > 0 && (
        <div className="w-36">
          <Select
            aria-label="Tiểu khu vực"
            value={draft.subRegion ?? ""}
            onChange={(e) => set("subRegion", e.target.value || undefined)}
          >
            <option value="">Tất cả {draft.area}</option>
            {subRegions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      )}

      {!hideTypeFilter && (
        <div className="w-40">
          <Select
            aria-label="Loại sản phẩm"
            value={draft.type ?? ""}
            onChange={(e) => set("type", (e.target.value || undefined) as SearchFilters["type"])}
          >
            <option value="">Loại sản phẩm</option>
            {Object.entries(PRODUCT_TYPE_LABEL).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      )}

      <div className="w-40">
        <Input
          aria-label="Ngày đi"
          type="date"
          value={draft.date ?? ""}
          onChange={(e) => set("date", e.target.value || undefined)}
        />
      </div>

      <div className="w-[118px]">
        <Input
          aria-label="Số khách"
          type="number"
          min={1}
          placeholder="Số khách"
          value={draft.guests ?? ""}
          onChange={(e) => set("guests", e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>

      <div className="w-[118px]">
        <Input
          aria-label="Số phòng"
          type="number"
          min={1}
          placeholder="Số phòng"
          value={draft.bedrooms ?? ""}
          onChange={(e) => set("bedrooms", e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>

      <div className="w-28">
        <PriceInput placeholder="Giá từ" value={draft.priceFrom} onChange={(v) => set("priceFrom", v ?? undefined)} />
      </div>

      <div className="w-28">
        <PriceInput placeholder="Giá đến" value={draft.priceTo} onChange={(v) => set("priceTo", v ?? undefined)} />
      </div>

      <Button onClick={() => onApply(draft)} className="shrink-0">
        <Search className="h-4 w-4" />
        Lọc
      </Button>
      {onMore && (
        <Button variant="outline" onClick={onMore} className="shrink-0 bg-white px-4">
          <SlidersHorizontal className="h-4 w-4" />
          Tiện ích khác
          {activeCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal px-1 text-[11px] font-bold text-white">{activeCount}</span>}
        </Button>
      )}
    </div>
  );
}
