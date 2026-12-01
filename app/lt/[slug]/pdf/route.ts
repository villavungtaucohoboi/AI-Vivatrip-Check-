// File PDF lịch trình cho khách (có giá các ngày khởi hành) — in lại trang /lt/<tên> bằng Chromium. CDN nhớ 30 phút (giá có thể đổi).
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { findBySlug } from "@/lib/tour-slug";
import { pdfFileName } from "@/lib/tour-pdf-layout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return new Response("Không tìm thấy", { status: 404 });
  const hit = (await findBySlug(slug)).one; // kiểm tra tour có thật TRƯỚC khi mở trình duyệt (tránh bị gọi bừa tốn máy)
  if (!hit) return new Response("Không tìm thấy tour", { status: 404 });
  const page = new URL(`/lt/${slug}`, new URL(req.url).origin);
  const executablePath = process.env.CHROMIUM_PATH || (await chromium.executablePath());
  const browser = await puppeteer.launch({ executablePath, args: [...chromium.args, ...(process.env.CHROMIUM_ARGS ?? "").split(" ").filter(Boolean)], headless: true });
  try {
    const tab = await browser.newPage();
    const res = await tab.goto(page.toString(), { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || res.status() >= 400) return new Response("Không tìm thấy tour", { status: 404 });
    await tab.emulateMediaType("print");
    const pdf = await tab.pdf({ format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" } });
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${pdfFileName(hit.name)}.pdf"`,
        "Cache-Control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } finally {
    await browser.close();
  }
}
