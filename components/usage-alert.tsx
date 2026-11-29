"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useClientRole } from "@/lib/use-client-role";
import { mb, type UsageWarning } from "@/lib/usage-limits";

const KEY = "vt-usage-alert";
const EVERY_MS = 6 * 3600 * 1000; // kiểm tra 6 tiếng/lần, không tốn lượt gọi mỗi lần chuyển trang

/** Dải cảnh báo cho ADMIN khi Supabase gần hết hạn mức miễn phí (≥80%). Ẩn được trong ngày. */
export function UsageAlert() {
  const role = useClientRole();
  const [warns, setWarns] = useState<UsageWarning[]>([]);

  useEffect(() => {
    if (role !== "admin") return;
    let saved: { at: number; warns: UsageWarning[]; hidden?: string } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {}
    const today = new Date().toDateString();
    if (saved && Date.now() - saved.at < EVERY_MS) {
      if (saved.hidden !== today) setWarns(saved.warns);
      return;
    }
    fetch("/api/admin/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return;
        const w = (j.warnings ?? []) as UsageWarning[];
        setWarns(saved?.hidden === today ? [] : w);
        try {
          localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), warns: w, hidden: saved?.hidden }));
        } catch {}
      })
      .catch(() => {});
  }, [role]);

  if (!warns.length) return null;
  const danger = warns.some((w) => w.level === "danger");
  return (
    <div className={`print:hidden ${danger ? "bg-hot text-white" : "bg-amber-100 text-amber-900"}`}>
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-[12.5px] sm:px-6">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="min-w-0 flex-1 space-y-0.5">
          {warns.map((w) => (
            <p key={w.key}>
              <b>
                {w.label} đã dùng {Math.round(w.pct * 100)}% gói miễn phí
              </b>{" "}
              ({mb(w.used)} / {mb(w.limit)}). {w.tip}
            </p>
          ))}
        </div>
        <button
          aria-label="Ẩn hôm nay"
          title="Ẩn hôm nay"
          onClick={() => {
            setWarns([]);
            try {
              const s = JSON.parse(localStorage.getItem(KEY) || "{}");
              localStorage.setItem(KEY, JSON.stringify({ ...s, hidden: new Date().toDateString() }));
            } catch {}
          }}
          className="shrink-0 rounded p-0.5 hover:bg-black/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
