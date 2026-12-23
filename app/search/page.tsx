import { createPublicClient } from "@/lib/supabase/public-client";
import { searchProducts } from "@/lib/product-search";
import { SearchExperience } from "@/components/search-experience";
import { normalizeAreaName } from "@/lib/normalize-area";

// Nội dung sản phẩm không đổi liên tục — cho phép cache 30 giây để trang tải
// gần như tức thì cho các lượt xem tiếp theo, thay vì luôn hỏi Supabase mới.
// Quyền Admin được kiểm tra riêng phía trình duyệt (xem lib/use-client-role.ts)
// nên KHÔNG dùng cookies()/isAdminSession() ở đây — giữ trang này "static-able".
export const revalidate = 30;

export default async function SearchPage() {
  // Client không đọc cookie → trang được cache 30s thật sự (trước đây đọc
  // cookie nên Next.js bỏ qua revalidate, lần nào mở cũng truy vấn lại).
  const supabase = createPublicClient();

  const [{ data: areaRows }, { count }, initial] = await Promise.all([
    supabase.rpc("get_distinct_areas"),
    supabase.from("products").select("id", { count: "exact", head: true }),
    // Có sẵn 9 villa đầu trong trang → mở là thấy ngay, không phải chờ gọi API. Lỗi thì trình duyệt tự gọi lại.
    searchProducts({ query: "", filters: { types: ["villa"] }, offset: 0, limit: 9 })
      .then((r) => ({ results: r.results, total: r.total }))
      .catch(() => null),
  ]);

  // Gộp các biến thể hoa/thường của cùng 1 khu vực về 1 dòng duy nhất trong
  // dropdown (phòng khi dữ liệu gốc chưa chạy migration chuẩn hóa) — không
  // phụ thuộc vào việc database đã sạch hay chưa.
  const areaSet = new Map<string, string>();
  (areaRows ?? []).forEach((r: { area: string }) => {
    const canonical = normalizeAreaName(r.area);
    const key = canonical.toLowerCase();
    if (!areaSet.has(key)) areaSet.set(key, canonical);
  });
  const areas = [...areaSet.values()].sort((a, b) => a.localeCompare(b, "vi"));

  return (
    <main className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-7">
      <SearchExperience areas={areas} hasAnyProducts={(count ?? 0) > 0} isAdmin={false} initial={initial} />
    </main>
  );
}
