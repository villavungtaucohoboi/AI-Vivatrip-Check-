/**
 * Supabase (PostgREST) trả TỐI ĐA 1.000 dòng / lần — bảng lớn hơn sẽ bị cắt im lặng.
 * fetchAll: gọi lặp theo trang tới khi hết. Truy vấn PHẢI có .order(...) theo cột duy nhất (vd thêm .order("id"))
 * để các trang không trùng / sót.
 *   const rows = await fetchAll((a, b) => supabase.from("product_images").select("...").order("id").range(a, b));
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  size = 1000
): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < size) break;
  }
  return out;
}

/** Chia mảng thành nhóm nhỏ (vd .in("id", …) tối đa ~150 mã / lần để URL không quá dài) */
export function chunk<T>(a: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out;
}
