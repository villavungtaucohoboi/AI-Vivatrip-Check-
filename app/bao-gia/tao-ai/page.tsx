import { AiQuoteForm } from "@/components/quote/ai-quote-form";

export const metadata = { title: "Tạo báo giá bằng AI · VivaTrip", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function AiQuotePage() {
  // Chỉ báo CÓ/KHÔNG cài key (không lộ giá trị) để Sale biết AI nào đang sẵn sàng
  const ai = { claude: !!process.env.ANTHROPIC_API_KEY, gemini: !!process.env.GEMINI_API_KEY, chatgpt: !!process.env.OPENAI_API_KEY };
  return <AiQuoteForm ai={ai} />;
}
