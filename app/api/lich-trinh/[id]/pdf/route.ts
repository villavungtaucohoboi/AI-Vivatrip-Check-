// File PDF lịch trình (để gửi thẳng qua Zalo) — in lại trang /lich-trinh/[id] bằng Chromium trên server.
// Ảnh trong kho đã nén sẵn (≤1280px) nên file thường chỉ 0,5–2 MB.
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Không tìm thấy", { status: 404 });
  const src = new URL(req.url);
  const d = src.searchParams.get("d");
  const name = (src.searchParams.get("name") || "Lich-trinh").replace(/[^A-Za-z0-9-]/g, "").slice(0, 90) || "Lich-trinh";
  const page = new URL(`/lich-trinh/${id}`, src.origin);
  if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) page.searchParams.set("d", d);

  // Máy dev: CHROMIUM_PATH trỏ tới Chrome có sẵn; Vercel: Chromium gọn của @sparticuz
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
        "Content-Disposition": `inline; filename="${name}.pdf"`,
        "Cache-Control": "public, max-age=0, s-maxage=300",
      },
    });
  } finally {
    await browser.close();
  }
}
