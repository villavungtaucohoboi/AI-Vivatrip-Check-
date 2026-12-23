import { Skeleton } from "@/components/ui/skeleton";

/** Bấm vào 1 căn → hiện khung ngay, không đứng im chờ */
export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:px-6 sm:py-8" aria-busy>
      <Skeleton className="h-8 w-40 rounded-xl" />
      <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
      <Skeleton className="h-7 w-2/3 rounded-lg" />
      <Skeleton className="h-4 w-1/3 rounded-lg" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </main>
  );
}
