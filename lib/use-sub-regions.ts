"use client";

import { useEffect, useState } from "react";

/** Danh sách tiểu khu vực theo khu vực đang chọn (dùng chung cho thanh lọc và bảng lọc) */
export function useSubRegions(area: string | undefined): string[] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    if (!area) {
      setList([]);
      return;
    }
    const ctrl = new AbortController();
    fetch(`/api/search/sub-regions?area=${encodeURIComponent(area)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : { subRegions: [] }))
      .then((d: { subRegions?: string[] }) => setList(d.subRegions ?? []))
      .catch(() => {});
    return () => ctrl.abort();
  }, [area]);
  return list;
}
