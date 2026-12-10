"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Copy, LayoutGrid, List, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { duplicateGroups } from "@/lib/villa-from-folder";
import { bundleByHotel, sourceLabel } from "@/lib/hotel-group";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/product-image";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/empty-state";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { StarPicker } from "@/components/admin/star-picker";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/utils";
import { normalizeAreaName } from "@/lib/normalize-area";
import { PRODUCT_TYPE_LABEL, type Product } from "@/lib/types";

const PAGE_SIZE = 20;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN") + " " + new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

export function AdminProductTable({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<"grouped" | "flat" | "dup">("grouped");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [openAreas, setOpenAreas] = useState<Set<string>>(new Set());
  const [openHotels, setOpenHotels] = useState<Set<string>>(new Set());

  async function rateStar(p: Product, star: number | null) {
    const prev = p.star ?? null;
    setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, star } : x)));
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ star }),
    });
    if (!res.ok) {
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, star: prev } : x)));
      toast.error(`Không lưu được sao cho "${p.product_name}"`);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.product_name.toLowerCase().includes(q) ||
        p.product_code.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        PRODUCT_TYPE_LABEL[p.type].toLowerCase().includes(q)
    );
  }, [products, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; items: Product[] }>();
    filtered.forEach((p) => {
      const key = normalizeAreaName(p.area);
      if (!map.has(key)) map.set(key, { label: key, items: [] });
      map.get(key)!.items.push(p);
    });
    return [...map.values()]
      .map(({ label, items }) => [label, items] as [string, Product[]])
      .sort((a, b) => a[0].localeCompare(b[0], "vi"));
  }, [filtered]);

  const paged = filtered.slice(0, page * PAGE_SIZE);
  const dups = useMemo(() => duplicateGroups(filtered), [filtered]);

  // Xoá nhiều căn đã tick (màn "Căn trùng tên")
  async function deletePicked() {
    const list = products.filter((p) => picked.has(p.id));
    if (!list.length) return;
    if (!confirm(`Xoá vĩnh viễn ${list.length} căn?\n\n${list.map((p) => `• ${p.product_name} (${p.product_code} · ${p.area})`).join("\n")}`)) return;
    setDeleting(true);
    const gone: string[] = [];
    for (const p of list) {
      const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
      if (res.ok) gone.push(p.id);
      else toast.error(`Không xoá được "${p.product_name}"`);
    }
    setProducts((prev) => prev.filter((p) => !gone.includes(p.id)));
    setPicked(new Set());
    setDeleting(false);
    toast.success(`Đã xoá ${gone.length} căn`);
    router.refresh();
  }

  function toggleArea(area: string) {
    setOpenAreas((prev) => {
      const next = new Set(prev);
      next.has(area) ? next.delete(area) : next.add(area);
      return next;
    });
  }

  async function handleDelete() {
    if (!target) return;
    const res = await fetch(`/api/admin/products/${target.id}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok || "error" in result) {
      toast.error("Không thể xóa: " + (result.error ?? "Lỗi không xác định"));
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== target.id));
    toast.success(`Đã xóa "${target.product_name}"`);
    setTarget(null);
    router.refresh();
  }

  if (products.length === 0) {
    return (
      <EmptyState title="Chưa có sản phẩm" description="Thêm sản phẩm đầu tiên để bắt đầu.">
        <Link href="/admin/products/new">
          <Button className="mt-4">
            <Plus className="h-4 w-4" />
            Thêm sản phẩm
          </Button>
        </Link>
      </EmptyState>
    );
  }

  function ProductRow({ p }: { p: Product }) {
    return (
      <div className="flex items-center gap-3 p-3">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-paper-dim">
          <ProductImage src={p.thumbnail_url} thumb alt="" sizes="48px" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{p.product_name}</p>
          <p className="truncate text-xs text-ink-muted">
            {p.product_code} · {PRODUCT_TYPE_LABEL[p.type]}
            {p.type !== "villa" && p.type !== "homestay" && p.price_source ? ` · ${sourceLabel(p.price_source)}` : ""}
            {p.max_guests != null && ` · ${p.max_guests} khách`}
          </p>
          <div className="mt-0.5">
            <StarPicker size="sm" value={p.star} onChange={(v) => rateStar(p, v)} />
          </div>
          <p className="mt-0.5 hidden text-[11px] text-ink-muted sm:block">
            Cập nhật: {formatDate(p.updated_at)}
          </p>
        </div>
        <p className="tabular-price shrink-0 text-sm font-semibold text-teal-dark">{formatVND(p.price)}</p>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href={`/admin/products/${p.id}/edit`}
            className="rounded-lg p-2 text-ink-muted hover:bg-paper-dim hover:text-ink"
            aria-label="Sửa"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            onClick={() => setTarget(p)}
            className="rounded-lg p-2 text-ink-muted hover:bg-danger-light hover:text-danger"
            aria-label="Xóa"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  /** 1 khách sạn nhiều đối tác = 1 dòng (dòng có ảnh làm chính); bấm "N đối tác" để xem / sửa giá từng đối tác */
  function HotelBundle({ list }: { list: Product[] }) {
    if (list.length === 1) return <ProductRow p={list[0]} />;
    const main = list.find((p) => p.thumbnail_url) ?? list[0];
    const key = main.id;
    const open = openHotels.has(key);
    const prices = list.map((p) => p.price).filter((x): x is number => x != null);
    return (
      <div>
        <ProductRow p={main} />
        <button
          onClick={() =>
            setOpenHotels((prev) => {
              const next = new Set(prev);
              next.has(key) ? next.delete(key) : next.add(key);
              return next;
            })
          }
          className="-mt-1 flex w-full items-center gap-1.5 px-3 pb-2.5 pl-[72px] text-left text-[12px] font-bold text-teal-dark"
        >
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {list.length} đối tác
          {prices.length ? <span className="font-normal text-ink-muted">· giá từ {formatVND(Math.min(...prices))}</span> : null}
        </button>
        {open && (
          <div className="mx-3 mb-3 divide-y divide-border rounded-xl border border-border bg-paper/60">
            {list.map((p) => (
              <ProductRow key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo tên hoặc mã sản phẩm..."
            className="pl-10"
          />
        </div>
        <div className="flex shrink-0 rounded-xl border border-border bg-white p-0.5">
          <button
            onClick={() => setViewMode("grouped")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium",
              viewMode === "grouped" ? "bg-teal text-white" : "text-ink-muted hover:bg-paper-dim"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Theo khu vực
          </button>
          <button
            onClick={() => setViewMode("flat")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium",
              viewMode === "flat" ? "bg-teal text-white" : "text-ink-muted hover:bg-paper-dim"
            )}
          >
            <List className="h-3.5 w-3.5" />
            Tất cả
          </button>
          <button
            onClick={() => setViewMode("dup")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium",
              viewMode === "dup" ? "bg-teal text-white" : "text-ink-muted hover:bg-paper-dim"
            )}
          >
            <Copy className="h-3.5 w-3.5" />
            Căn trùng tên
          </button>
        </div>
      </div>

      {viewMode === "grouped" && grouped.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={() =>
              setOpenAreas(openAreas.size === grouped.length ? new Set() : new Set(grouped.map(([area]) => area)))
            }
            className="text-[12.5px] font-medium text-teal hover:underline"
          >
            {openAreas.size === grouped.length ? "Đóng tất cả" : "Mở tất cả"}
          </button>
        </div>
      )}

      {viewMode === "dup" ? (
        <div className="space-y-3">
          <div className="sticky top-16 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white/95 p-3 backdrop-blur">
            <p className="text-[13px] text-ink-muted">
              <b className="text-ink">{dups.length}</b> nhóm trùng tên · tick các căn muốn xoá (giữ lại căn đủ ảnh, đúng giá).
            </p>
            <button
              onClick={deletePicked}
              disabled={!picked.size || deleting}
              className="ml-auto flex h-9 items-center gap-1.5 rounded-xl bg-danger px-3.5 text-[13px] font-bold text-white disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" /> {deleting ? "Đang xoá…" : `Xoá ${picked.size} căn đã chọn`}
            </button>
          </div>
          {!dups.length && <EmptyState title="Không có căn trùng tên" description="Mỗi căn đều có tên riêng." />}
          {dups.map((g) => (
            <div key={g[0].id} className="overflow-hidden rounded-2xl border border-border bg-white">
              <p className="border-b border-border bg-paper-dim px-4 py-2 text-[13px] font-bold text-ink">
                {g[0].product_name} <span className="font-normal text-ink-muted">· {g.length} căn</span>
              </p>
              <div className="divide-y divide-border">
                {g.map((p) => (
                  <label key={p.id} className={cn("flex cursor-pointer items-center gap-2 pl-4", picked.has(p.id) && "bg-danger-light/60")}>
                    <input
                      type="checkbox"
                      checked={picked.has(p.id)}
                      onChange={(e) =>
                        setPicked((prev) => {
                          const next = new Set(prev);
                          e.target.checked ? next.add(p.id) : next.delete(p.id);
                          return next;
                        })
                      }
                      className="h-4 w-4 accent-danger"
                    />
                    <div className="min-w-0 flex-1">
                      <ProductRow p={p} />
                      <p className="-mt-2 pb-2 pl-[60px] text-[11px] text-ink-muted">Khu vực: {p.area}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title="Không tìm thấy sản phẩm" description="Thử từ khóa khác." />
      ) : viewMode === "grouped" ? (
        <div className="space-y-2.5">
          {grouped.map(([area, items]) => {
            const isOpen = openAreas.has(area);
            return (
              <div key={area} className="overflow-hidden rounded-2xl border border-border bg-white">
                <button
                  onClick={() => toggleArea(area)}
                  className="flex w-full items-center justify-between px-4 py-3.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-[15px] font-bold text-ink">{area}</span>
                    <span className="rounded-full bg-paper-dim px-2.5 py-0.5 text-xs text-ink-muted">
                      {bundleByHotel(items).length} sản phẩm
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-ink-muted" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-ink-muted" />
                  )}
                </button>
                {isOpen && (
                  <div className="divide-y divide-border border-t border-border">
                    {bundleByHotel(items).map((list) => (
                      <HotelBundle key={list[0].id} list={list} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* Desktop: bảng đầy đủ */}
          <div className="hidden md:block">
            <Table>
              <THead>
                <TR>
                  <TH>Ảnh</TH>
                  <TH>Mã</TH>
                  <TH>Tên sản phẩm</TH>
                  <TH>Khu vực</TH>
                  <TH>Loại</TH>
                  <TH>Hạng sao</TH>
                  <TH>Sức chứa</TH>
                  <TH>Giá</TH>
                  <TH>Cập nhật lần cuối</TH>
                  <TH>Thao tác</TH>
                </TR>
              </THead>
              <TBody>
                {paged.map((p) => (
                  <TR key={p.id}>
                    <TD>
                      <div className="relative h-11 w-11 overflow-hidden rounded-lg bg-paper-dim">
                        <ProductImage src={p.thumbnail_url} thumb alt="" sizes="44px" />
                      </div>
                    </TD>
                    <TD className="font-mono text-xs">{p.product_code}</TD>
                    <TD className="max-w-[220px] truncate font-medium">
                      {p.product_name}
                      {p.type !== "villa" && p.type !== "homestay" && p.price_source ? (
                        <span className="block truncate text-[11px] font-normal text-ink-muted">{sourceLabel(p.price_source)}</span>
                      ) : null}
                    </TD>
                    <TD>{p.area}</TD>
                    <TD>{PRODUCT_TYPE_LABEL[p.type]}</TD>
                    <TD>
                      <StarPicker size="sm" value={p.star} onChange={(v) => rateStar(p, v)} />
                    </TD>
                    <TD>{p.max_guests != null ? `${p.max_guests} khách` : "—"}</TD>
                    <TD className="tabular-price font-medium text-teal-dark">{formatVND(p.price)}</TD>
                    <TD className="text-xs text-ink-muted">{formatDate(p.updated_at)}</TD>
                    <TD>
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="rounded-lg p-2 text-ink-muted hover:bg-paper-dim hover:text-ink"
                          aria-label="Sửa"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setTarget(p)}
                          className="rounded-lg p-2 text-ink-muted hover:bg-danger-light hover:text-danger"
                          aria-label="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>

          {/* Mobile: danh sách card */}
          <div className="divide-y divide-border rounded-2xl border border-border bg-white md:hidden">
            {bundleByHotel(paged).map((list) => (
              <HotelBundle key={list[0].id} list={list} />
            ))}
          </div>

          {paged.length < filtered.length && (
            <div className="flex justify-center">
              <button
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-border bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-paper-dim"
              >
                Xem thêm ({filtered.length - paged.length})
              </button>
            </div>
          )}
        </>
      )}

      <DeleteDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        itemName={target?.product_name ?? ""}
        onConfirm={handleDelete}
      />
    </div>
  );
}
