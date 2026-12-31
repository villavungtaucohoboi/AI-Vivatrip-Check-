import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as tourMetadata } from "@/app/lt/tau-cao-cap/[pa]/page";
import { load, type P } from "@/app/lt/tau-cao-cap/[pa]/load";
import { DepartureMonths } from "@/components/luxury/departure-months";
import { Heading, ZALO } from "@/components/luxury/parts";
import { RoutePicker } from "@/components/luxury/route-picker";
import { TourDetail } from "@/components/luxury/tour-detail";
import { ALASKA, getAlaska } from "@/lib/alaska-tour";
import { ALASKA_PATH } from "@/lib/europa-tour-core";

type Q = Pick<P, "searchParams">;
const at = ({ searchParams }: Q): P => ({ params: Promise.resolve({ pa: ALASKA }), searchParams });
export const generateMetadata = (p: Q): Promise<Metadata> => tourMetadata(at(p));

export default async function AlaskaPage(p: Q) {
  const [r, { deps }] = await Promise.all([load(at(p)), getAlaska()]);
  if (!r) notFound();
  const { o } = r;
  return (
    <TourDetail r={r} rieng={{
      bar: (
        <>
          <RoutePicker on="alaska" />
          <nav aria-label="Tour đang xem" className="sticky top-0 z-30 border-y border-border bg-white">
            <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
              <p className="min-w-0 text-[15.5px] font-bold leading-snug text-ink">{o.leg}<span className="block text-[13.5px] font-medium text-ink-muted"><b className="text-teal-dark">{o.duration}</b> · {o.ship}</span></p>
              <a href="#gia" className="flex h-11 shrink-0 items-center rounded-full bg-teal-light px-4 text-[14px] font-bold text-teal-dark">Xem giá</a>
            </div>
          </nav>
        </>
      ),
      dates: deps.length > 0 && (
        <section id="ngay-di" className="scroll-mt-16 px-4 pt-12 sm:px-6 sm:pt-16 lg:scroll-mt-24">
          <div className="mx-auto max-w-6xl">
            <Heading kicker="Chọn ngày" title="Ngày khởi hành" />
            <DepartureMonths deps={deps} std={null} zalo={ZALO} tripDays={o.days.length} cabin={o.cabins[0].name} priceHref={ALASKA_PATH} />
          </div>
        </section>
      ),
    }} />
  );
}
