import { QuoteDocument } from "@/components/quote/quote-document";
import { QuoteSlides } from "@/components/quote/quote-slides";
import { QuoteToolbar } from "@/components/quote/quote-toolbar";
import { SAMPLE_QUOTE, SAMPLE_QUOTE_LARGE, SAMPLE_SLIDE_QUOTE } from "@/lib/quote-sample";

export const metadata = { title: "Báo giá mẫu – VivaTrip", robots: { index: false } };

// Xem thử bản báo giá gửi khách với dữ liệu mẫu (?lon=1: bản rất dài để thử in PDF; ?slide=1: bản trình chiếu)
export default async function QuoteSamplePage({ searchParams }: { searchParams: Promise<{ lon?: string; slide?: string }> }) {
  const sp = await searchParams;
  if (sp.slide === "1")
    return (
      <main className="bg-paper-dim pb-8 print:bg-white print:pb-0">
        <QuoteToolbar salePhone={SAMPLE_SLIDE_QUOTE.sale_phone} fileName="Bao-gia-slide-mau" />
        <div className="sm:px-4 print:px-0">
          <QuoteSlides quote={{ ...SAMPLE_SLIDE_QUOTE, number: "BG-2612-001" }} />
        </div>
      </main>
    );
  const big = sp.lon === "1";
  return (
    <main className="pb-8 print:pb-0">
      <QuoteToolbar salePhone={SAMPLE_QUOTE.sale_phone} fileName="Bao-gia-mau" />
      <div className="sm:px-4 print:px-0">
        <QuoteDocument quote={{ ...(big ? SAMPLE_QUOTE_LARGE : SAMPLE_QUOTE), number: "BG-2611-001", updated_at: new Date().toISOString() }} />
      </div>
    </main>
  );
}
