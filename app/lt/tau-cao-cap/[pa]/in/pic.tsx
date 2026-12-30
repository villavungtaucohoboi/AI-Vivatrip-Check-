import { R2_PUBLIC_URL } from "@/lib/img-url";
import type { CruiseImage } from "@/lib/luxury-cruises";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @next/next/no-img-element
export const Pic = ({ i, className }: { i: CruiseImage; className?: string }) => <img data-photo src={i.src} alt={i.alt} className={cn("block h-full w-full object-cover", className)} />;

/** Ảnh bìa Admin tải lên nằm ở kho ảnh khác tên miền: nhúng thẳng vào trang để nén lại được */
export async function embed(i: CruiseImage): Promise<CruiseImage> {
  if (!i.src.startsWith(`${R2_PUBLIC_URL}/`)) return i;
  const res = await fetch(i.src, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) return i;
  return { ...i, src: `data:${res.headers.get("content-type") ?? "image/webp"};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}` };
}
