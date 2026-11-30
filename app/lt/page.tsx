import Link from "next/link";
import { cleanTourName } from "@/lib/tour-pdf-layout";
import { liteTours, slugFor } from "@/lib/tour-slug";
import { flagOf } from "@/lib/tour-utils";

// DANH SÁCH LỊCH TRÌNH (cần mật khẩu LT_PASSWORD — middleware kiểm tra). Mỗi dòng là link gửi khách được.
export const dynamic = "force-dynamic";
export const metadata = { title: "Lịch trình tour – VivaTrip", robots: { index: false, follow: false } };

export default async function LtIndexPage() {
  const all = await liteTours();
  const byCountry = new Map<string, typeof all>();
  for (const t of all) byCountry.set(t.country || "Khác", [...(byCountry.get(t.country || "Khác") ?? []), t]);
  return (
    <main className="mx-auto min-h-dvh max-w-2xl bg-paper px-4 py-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/vivatrip-logo.png" alt="VivaTrip" className="mb-4 h-9 w-auto" />
      <h1 className="font-display text-2xl text-ink">Lịch trình tour</h1>
      <p className="mb-5 text-sm text-ink-muted">{all.length} lịch trình · bấm để xem, copy link để gửi khách</p>
      {[...byCountry].map(([c, list]) => (
        <section key={c} className="mb-5">
          <h2 className="mb-2 text-[13px] font-bold uppercase tracking-wider text-teal-dark">
            {flagOf(list[0])} {c} · {list.length}
          </h2>
          <div className="space-y-1.5">
            {list.map((t) => (
              <Link key={t.id} href={`/lt/${slugFor(t, all)}`} className="block rounded-xl bg-white px-4 py-2.5 text-[14px] font-semibold text-ink shadow-card">
                {cleanTourName(t.name)}
                <span className="ml-1.5 text-[12.5px] font-normal text-ink-muted">
                  {t.days ? `${t.days}N${t.nights ?? t.days - 1}Đ` : ""}
                  {t.from_city ? ` · từ ${t.from_city}` : ""}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
