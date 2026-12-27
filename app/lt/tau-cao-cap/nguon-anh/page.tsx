import { CREDITS, Shell } from "@/components/luxury/parts";

export const metadata = { title: "Nguồn ảnh – VivaTrip", robots: { index: false, follow: false } };

export default function PhotoCredits() {
  return (
    <Shell>
      <main className="mx-auto min-h-[60svh] max-w-2xl px-5 py-12">
        <h1 className="lx-serif text-[30px] font-bold text-ink">Nguồn ảnh</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">Một số ảnh lấy từ Wikimedia Commons, đã cắt và chỉnh màu. Tác giả:</p>
        <ul className="mt-3 space-y-2 text-[15px] text-ink">
          {CREDITS.map(([who, name, url]) => (
            <li key={url}>{who} (<a href={url} target="_blank" rel="noopener noreferrer" className="underline">{name}</a>)</li>
          ))}
        </ul>
        <a href="/lt/tau-cao-cap" className="mt-8 inline-flex h-12 items-center rounded-full border-2 border-teal px-6 text-[15px] font-bold text-teal-dark">Về lịch trình tàu</a>
      </main>
    </Shell>
  );
}
