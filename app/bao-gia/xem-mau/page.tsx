import { QuoteDocument } from "@/components/quote/quote-document";
import { QuoteSlides } from "@/components/quote/quote-slides";
import { QuoteToolbar } from "@/components/quote/quote-toolbar";
import { SAMPLE_QUOTE, SAMPLE_QUOTE_LARGE, SAMPLE_SLIDE_QUOTE } from "@/lib/quote-sample";
import { isQuoteTheme, quoteTheme } from "@/lib/quote-theme";

export const metadata = { title: "Báo giá mẫu – VivaTrip", robots: { index: false } };

// Xem thử bản báo giá gửi khách với dữ liệu mẫu (?lon=1: bản rất dài để thử in PDF; ?slide=1: bản trình chiếu;
// &giao-dien=bien|nui|di-san|mac-dinh: xem mẫu slide theo từng giao diện vùng)
export default async function QuoteSamplePage({ searchParams }: { searchParams: Promise<{ lon?: string; slide?: string; "giao-dien"?: string }> }) {
  const sp = await searchParams;
  if (sp.slide === "1") {
    const gd = sp["giao-dien"];
    const sample = { ...SAMPLE_SLIDE_QUOTE, number: "BG-2612-001", program: { ...SAMPLE_SLIDE_QUOTE.program, ...(isQuoteTheme(gd) ? { theme: gd } : {}) } };
    return (
      <main className={`qs-stage qs-t-${quoteTheme(sample)} pb-8 print:bg-white print:pb-0`}>
        <QuoteToolbar salePhone={SAMPLE_SLIDE_QUOTE.sale_phone} fileName="Bao-gia-slide-mau" />
        <div className="sm:px-4 sm:pt-2 print:px-0 print:pt-0">
          <QuoteSlides quote={sample} />
        </div>
      </main>
    );
  }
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
