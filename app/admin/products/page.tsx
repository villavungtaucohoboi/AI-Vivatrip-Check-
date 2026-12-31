import Link from "next/link";
import { CalendarDays, Heart, KeyRound, Ship, MessageCircle, Plus, Table2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fetchAll } from "@/lib/fetch-all";
import { Button } from "@/components/ui/button";
import { AdminProductTable } from "@/components/admin/admin-product-table";
import type { Product } from "@/lib/types";

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const products = await fetchAll((a, b) =>
    supabase.from("products").select("*").order("created_at", { ascending: false }).order("id").range(a, b)
  );

  return (

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-ink">Quản lý sản phẩm</h1>
            <p className="text-sm text-ink-muted">{products?.length ?? 0} sản phẩm trong kho</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/products/kiem-tra">
              <Button variant="outline">
                <Table2 className="h-4 w-4" />
                Kiểm tra thiếu ảnh & nội dung
              </Button>
            </Link>
            <Link href="/admin/holidays">
              <Button variant="outline">
                <CalendarDays className="h-4 w-4" />
                Ngày lễ
              </Button>
            </Link>
            <Link href="/admin/motivation">
              <Button variant="outline">
                <Heart className="h-4 w-4" />
                Nội dung động lực
              </Button>
            </Link>
            <Link href="/admin/gia-tau">
              <Button variant="outline">
                <Ship className="h-4 w-4" />
                Tour tàu cao cấp
              </Button>
            </Link>
            <Link href="/admin/gia-msc-europa">
              <Button variant="outline">
                <Ship className="h-4 w-4" />
                Tour MSC World Europa
              </Button>
            </Link>
            <Link href="/admin/gia-ha-long">
              <Button variant="outline">
                <Ship className="h-4 w-4" />
                Tour Hạ Long – Yên Tử
              </Button>
            </Link>
            <Link href="/admin/khoa">
              <Button variant="outline">
                <KeyRound className="h-4 w-4" />
                Khoá trang
              </Button>
            </Link>
            <Link href="/admin/chat">
              <Button variant="outline">
                <MessageCircle className="h-4 w-4" />
                Chat chung
              </Button>
            </Link>
            <Link href="/admin/bulk">
              <Button variant="outline">
                <Table2 className="h-4 w-4" />
                Thêm/sửa hàng loạt
              </Button>
            </Link>
            <Link href="/admin/products/import">
              <Button variant="outline">
                <Upload className="h-4 w-4" />
                Import Excel
              </Button>
            </Link>
            <Link href="/admin/products/new">
              <Button>
                <Plus className="h-4 w-4" />
                Thêm sản phẩm
              </Button>
            </Link>
          </div>
        </div>

        <AdminProductTable initialProducts={(products ?? []) as Product[]} />
      </main>
  );
}
