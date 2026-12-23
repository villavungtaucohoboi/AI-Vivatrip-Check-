import { createPublicClient } from "@/lib/supabase/public-client";
import { searchResorts } from "@/lib/resort-search";
import { ResortSearchExperience } from "@/components/resort-search-experience";
import { normalizeAreaName } from "@/lib/normalize-area";

export const revalidate = 30;

export default async function SearchResortPage() {
  // Client không đọc cookie → trang được cache 30s thật sự (trước đây đọc
  // cookie nên Next.js bỏ qua revalidate, lần nào mở cũng truy vấn lại).
  const supabase = createPublicClient();

  const [{ data: areaRows }, initial] = await Promise.all([
    supabase.rpc("get_distinct_areas"),
    // Có sẵn 10 nơi đầu trong trang → mở là thấy ngay. Lỗi thì trình duyệt tự gọi lại.
    searchResorts({ limit: 10 }).catch(() => null),
  ]);

  const areaSet = new Map<string, string>();
  (areaRows ?? []).forEach((r: { area: string }) => {
    const canonical = normalizeAreaName(r.area);
    const key = canonical.toLowerCase();
    if (!areaSet.has(key)) areaSet.set(key, canonical);
  });
  const areas = [...areaSet.values()].sort((a, b) => a.localeCompare(b, "vi"));

  return (
    <main className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-7">
      <ResortSearchExperience areas={areas} initial={initial} />
    </main>
  );
}
