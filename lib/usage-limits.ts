// Hạn mức gói MIỄN PHÍ cần theo dõi + cách tính cảnh báo (thuần, test được).
export interface UsageStats {
  db_bytes: number;
  storage_bytes: number;
  buckets?: Record<string, number>;
}

export interface UsageWarning {
  key: string;
  label: string;
  used: number;
  limit: number;
  pct: number;
  level: "warn" | "danger";
  tip: string;
}

const MB = 1024 * 1024;
/** Supabase Free: database 500 MB, kho file (Storage) 1 GB */
export const FREE_LIMITS = { db_bytes: 500 * MB, storage_bytes: 1024 * MB };

/** ≥ 80%: cảnh báo vàng; ≥ 95%: đỏ */
export function usageWarnings(s: UsageStats, warnAt = 0.8, dangerAt = 0.95): UsageWarning[] {
  const items: Omit<UsageWarning, "pct" | "level">[] = [
    {
      key: "storage",
      label: "Kho ảnh/file Supabase",
      used: s.storage_bytes,
      limit: FREE_LIMITS.storage_bytes,
      tip: "Xoá ảnh không dùng, nén ảnh cũ, hoặc chuyển ảnh sang kho R2 (anh.vivatrip.vn).",
    },
    {
      key: "db",
      label: "Database Supabase",
      used: s.db_bytes,
      limit: FREE_LIMITS.db_bytes,
      tip: "Dọn dữ liệu cũ (ngày khởi hành đã qua, tin chat cũ…).",
    },
  ];
  return items
    .map((x) => ({ ...x, pct: x.limit ? x.used / x.limit : 0 }))
    .filter((x) => x.pct >= warnAt)
    .map((x) => ({ ...x, level: x.pct >= dangerAt ? ("danger" as const) : ("warn" as const) }))
    .sort((a, b) => b.pct - a.pct);
}

export const mb = (b: number) => `${Math.round(b / MB).toLocaleString("vi-VN")} MB`;
