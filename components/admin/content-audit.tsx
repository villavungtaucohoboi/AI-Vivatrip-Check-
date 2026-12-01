"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Pencil, Search } from "lucide-react";
import { ISSUE_LABEL, countIssues, type AuditRow, type Issue } from "@/lib/content-audit";
import { PRODUCT_TYPE_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
const typeLabel = (t: string) => (PRODUCT_TYPE_LABEL as Record<string, string>)[t] ?? t;
const ISSUES = Object.keys(ISSUE_LABEL) as Issue[];

/** Bảng kiểm tra thiếu ảnh / nội dung / giá: lọc theo lỗi, loại, khu vực, tên; tải Excel đúng danh sách đang lọc. */
export function ContentAudit({ rows }: { rows: AuditRow[] }) {
  const [issue, setIssue] = useState<Issue | "any" | "all">("any");
  const [type, setType] = useState("");
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const types = useMemo(() => [...new Set(rows.map((r) => r.type))].sort(), [rows]);
  const areas = useMemo(() => [...new Set(rows.map((r) => r.area).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")), [rows]);
  const scoped = useMemo(() => rows.filter((r) => (!type || r.type === type) && (!area || r.area === area)), [rows, type, area]);
  const counts = useMemo(() => countIssues(scoped), [scoped]);
  const list = useMemo(() => {
    const words = plain(q).split(/\s+/).filter(Boolean);
    return scoped
      .filter((r) => (issue === "all" ? true : issue === "any" ? r.issues.length > 0 : r.issues.includes(issue)))
      .filter((r) => words.every((w) => plain(`${r.product_name} ${r.product_code}`).includes(w)))
      .sort((a, b) => a.images - b.images || a.noteLen - b.noteLen);
  }, [scoped, issue, q]);

  async function exportExcel() {
    const XLSX = await import("xlsx");
    const data = list.map((r, i) => ({
      STT: i + 1,
      "Tên": r.product_name,
      "Mã": r.product_code,
      "Loại": typeLabel(r.type),
      "Số đối tác": r.partners ?? 1,
      "Khu vực": r.area,
      "Số ảnh": r.images,
      "Độ dài nội dung": r.noteLen,
      "Thiếu": r.issues.map((x) => ISSUE_LABEL[x]).join(", "),
      "Link sửa": `${window.location.origin}/admin/products/${r.id}/edit`,
      "Đã xử lý": "",
      "Ghi chú": "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = [{ wch: 5 }, { wch: 38 }, { wch: 16 }, { wch: 10 }, { wch: 16 }, { wch: 8 }, { wch: 10 }, { wch: 45 }, { wch: 40 }, { wch: 10 }, { wch: 30 }];
    ws["!autofilter"] = { ref: `A1:K${data.length + 1}` };
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cần bổ sung");
    XLSX.writeFile(wb, `Kiem-tra-thieu-anh-noi-dung-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const chip = (on: boolean) => cn("rounded-full px-3 py-1.5 text-[12.5px] font-bold", on ? "bg-teal text-white" : "border border-border bg-white text-ink-muted hover:text-ink");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink">Kiểm tra thiếu ảnh & nội dung</h1>
          <p className="text-sm text-ink-muted">
            {rows.length} sản phẩm (khách sạn nhiều đối tác tính 1) · <Link href="/admin/products" className="text-teal-dark underline">Quản lý sản phẩm</Link>
          </p>
        </div>
        <button onClick={exportExcel} disabled={!list.length} className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-[13.5px] font-bold text-white disabled:opacity-50">
          <Download className="h-4 w-4" /> Tải Excel ({list.length})
        </button>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-border bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          <button className={chip(issue === "any")} onClick={() => setIssue("any")}>
            Có thiếu ({scoped.filter((r) => r.issues.length).length})
          </button>
          {ISSUES.map((k) => (
            <button key={k} className={chip(issue === k)} onClick={() => setIssue(k)}>
              {ISSUE_LABEL[k]} ({counts[k]})
            </button>
          ))}
          <button className={chip(issue === "all")} onClick={() => setIssue("all")}>
            Tất cả ({scoped.length})
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-9 rounded-lg border border-border bg-white px-2 text-[13px]">
            <option value="">Mọi loại</option>
            {types.map((t) => (
              <option key={t} value={t}>{typeLabel(t)}</option>
            ))}
          </select>
          <select value={area} onChange={(e) => setArea(e.target.value)} className="h-9 rounded-lg border border-border bg-white px-2 text-[13px]">
            <option value="">Mọi khu vực</option>
            {areas.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          <label className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên / mã…" className="h-9 w-full rounded-lg border border-border pl-8 pr-2 text-[13px]" />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-[760px] text-[13px]">
          <thead className="bg-paper-dim text-left text-[11px] uppercase text-ink-muted">
            <tr>
              <th className="px-3 py-2">Sản phẩm</th>
              <th>Loại</th>
              <th>Khu vực</th>
              <th className="text-right">Ảnh</th>
              <th className="text-right">Nội dung</th>
              <th className="pl-3">Thiếu</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="px-3 py-1.5">
                  <p className="font-semibold text-ink">{r.product_name}</p>
                  <p className="text-[11px] text-ink-muted">
                    {r.product_code}
                    {r.partners && r.partners > 1 ? <span className="ml-1 font-bold text-teal-dark">· {r.partners} đối tác</span> : null}
                  </p>
                </td>
                <td className="text-ink-muted">{typeLabel(r.type)}</td>
                <td className="text-ink-muted">{r.area}</td>
                <td className={cn("text-right tabular-nums font-bold", r.images === 0 ? "text-hot" : r.images < 5 ? "text-amber-700" : "text-ink")}>{r.images}</td>
                <td className={cn("text-right tabular-nums", r.noteLen === 0 ? "font-bold text-hot" : r.noteLen < 200 ? "text-amber-700" : "text-ink-muted")}>{r.noteLen}</td>
                <td className="pl-3">
                  <div className="flex flex-wrap gap-1">
                    {r.issues.map((x) => (
                      <span key={x} className={cn("rounded px-1.5 text-[10.5px] font-bold", x === "no_image" || x === "no_note" ? "bg-hot-light text-hot" : "bg-amber-50 text-amber-800")}>
                        {ISSUE_LABEL[x]}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="pr-3 text-right">
                  <Link href={`/admin/products/${r.id}/edit`} className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[12px] font-bold text-ink hover:border-teal">
                    <Pencil className="h-3.5 w-3.5" /> Sửa
                  </Link>
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-ink-muted">Không có sản phẩm nào khớp bộ lọc.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
