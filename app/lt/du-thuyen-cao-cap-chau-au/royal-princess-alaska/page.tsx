import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as tourMetadata } from "@/app/lt/tau-cao-cap/[pa]/page";
import { load, type P } from "@/app/lt/tau-cao-cap/[pa]/load";
import { TourDetail } from "@/components/luxury/tour-detail";
import { ALASKA } from "@/lib/alaska-tour";
import { ALASKA_PATH, GROUP_PATH } from "@/lib/europa-tour-core";

type Q = Pick<P, "searchParams">;
const at = ({ searchParams }: Q): P => ({ params: Promise.resolve({ pa: ALASKA }), searchParams });
export const generateMetadata = (p: Q): Promise<Metadata> => tourMetadata(at(p));

export default async function Page(p: Q) {
  const r = await load(at(p));
  if (!r) notFound();
  return <TourDetail r={r} picked={Boolean((await p.searchParams).thang)} rieng={{ back: GROUP_PATH, self: ALASKA_PATH, sea: "linear-gradient(180deg,#0b2a45,#2a6485)", title: "Mỹ – Canada, sông băng Alaska" }} />;
}
