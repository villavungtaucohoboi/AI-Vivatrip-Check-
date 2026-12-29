// File PDF lịch trình tàu cho khách: in trang ./in bằng Chromium, khổ dọc 540×960 để đọc được cả trên điện thoại lẫn máy tính.
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import { load, pdfName } from "../load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Bung Chromium 1 lần cho mỗi máy chủ: nhiều khách bấm cùng lúc mà bung chồng nhau thì mở trình duyệt bị lỗi */
let ready: Promise<string> | undefined;
const chromePath = () => (ready ??= chromium.executablePath().catch((e) => { ready = undefined; throw e; }));

async function openBrowser() {
  const executablePath = process.env.CHROMIUM_PATH || (await chromePath());
  const launch = () => puppeteer.launch({ executablePath, args: [...chromium.args, ...(process.env.CHROMIUM_ARGS ?? "").split(" ").filter(Boolean)], headless: true });
  return launch().catch(async () => {
    await new Promise((r) => setTimeout(r, 1500));
    return launch();
  });
}

/** Cắt đúng khung và nén JPEG: Chromium giữ nguyên JPEG trong PDF, còn webp thì bung ra rất nặng */
async function lighten() {
  await document.fonts.ready;
  // Trang tổng quan (hải trình + giá) luôn gọn trong 1 trang
  const top = document.querySelector<HTMLElement>("[data-vua]");
  if (top && top.offsetHeight > 860) top.style.zoom = String(860 / top.offsetHeight);
  // Ngày nhiều chữ tràn trang vài dòng: bớt chiều cao ảnh cho vừa (phần dùng được của 1 trang cao 868px)
  for (const d of document.querySelectorAll<HTMLElement>("[data-ngay]")) {
    const over = d.getBoundingClientRect().height - 860;
    const pics = [...d.querySelectorAll<HTMLElement>("[data-co]")];
    const big = pics.filter((x) => x.offsetHeight > 200);
    if (over <= 0 || !big.length) continue;
    const small = pics.filter((x) => !big.includes(x));
    const low = small.length ? Math.min(small[0].offsetHeight - 100, over * 0.35) : 0;
    for (const x of small) x.style.height = `${x.offsetHeight - low}px`;
    big[0].style.height = `${Math.max(150, big[0].offsetHeight - (over - low))}px`;
  }
  for (const i of document.querySelectorAll<HTMLImageElement>("img[data-photo]")) {
    await i.decode().catch(() => null);
    const { width: w, height: h } = i.getBoundingClientRect();
    if (!i.naturalWidth || !w || !h) continue;
    const k = Math.max(w / i.naturalWidth, h / i.naturalHeight);
    const [sw, sh] = [w / k, h / k];
    const s = Math.min(w > 300 ? 1.75 : 2.2, 1 / k);
    const c = document.createElement("canvas");
    c.width = Math.round(w * s);
    c.height = Math.round(h * s);
    const g = c.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(i, (i.naturalWidth - sw) / 2, (i.naturalHeight - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    i.src = c.toDataURL("image/jpeg", 0.66);
    await i.decode().catch(() => null);
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ pa: string }> }) {
  const url = new URL(req.url);
  const thang = url.searchParams.get("thang") ?? undefined;
  // Kiểm tra tour có thật TRƯỚC khi mở trình duyệt
  const r = await load({ params, searchParams: Promise.resolve({ thang }) });
  if (!r) return new Response("Không tìm thấy lịch trình", { status: 404 });
  const { o, t, v } = r;
  const q = `${t ? `thang=${Number(t.month.slice(5))}&` : ""}v=${v}`;
  // Link cũ hoặc giá đã đổi → chuyển sang bản mới nhất
  if (url.search !== `?${q}`) return new Response(null, { status: 307, headers: { Location: `/lt/tau-cao-cap/${o.slug}/pdf?${q}`, "Cache-Control": "public, max-age=0, s-maxage=60" } });

  const browser = await openBrowser();
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: 540, height: 960 });
    const res = await tab.goto(`${url.origin}/lt/tau-cao-cap/${o.slug}/in?${q}`, { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || res.status() >= 400) return new Response("Không tạo được file", { status: 502 });
    await tab.evaluate(lighten);
    const pdf = await tab.pdf({ preferCSSPageSize: true, printBackground: true });
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${pdfName(o, t?.month)}.pdf"`,
        // Mã v đổi theo giá và ngày đi nên CDN nhớ lâu được: lần sau mở là có ngay
        "Cache-Control": "public, max-age=0, s-maxage=2592000",
      },
    });
  } finally {
    await browser.close();
  }
}
