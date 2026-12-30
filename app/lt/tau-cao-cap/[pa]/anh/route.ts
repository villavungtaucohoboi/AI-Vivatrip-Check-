// Lịch trình tàu dạng ảnh để gửi Zalo. Mặc định: 1 ảnh tóm tắt (./tom-tat). ?bo=1: trọn bộ, cắt trang ./in thành tối đa 10 ảnh.
import { HOTLINE_TEXT } from "@/components/luxury/parts";
import { fit, openBrowser } from "../browser";
import { load, pdfName } from "../load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Xếp nội dung trang ./in thành từng ảnh. Điện thoại chỉ cho gửi 10 ảnh một lần: nhiều quá thì cho mỗi ảnh cao thêm. */
async function cards(hotline: string) {
  await Promise.all([...document.images].map((i) => i.decode().catch(() => null)));
  const main = document.querySelector<HTMLElement>("main.pdf-trang")!;
  const parts = [...main.children].filter((x) => !x.matches("[data-link]")) as HTMLElement[];
  const root = main.parentElement!;
  main.remove();
  let made: HTMLElement[] = [];
  for (let max = 868; max < 2000; max += 90) {
    made.forEach((x) => x.remove());
    made = [];
    let inner: HTMLElement | null = null;
    for (const x of parts) {
      if (inner) {
        inner.append(x);
        // Hải trình + giá luôn đứng riêng 1 ảnh
        if (inner.offsetHeight <= max && !inner.querySelector("[data-vua]")) continue;
      }
      const card = document.createElement("section");
      card.className = "anh-the";
      inner = document.createElement("div");
      inner.className = "pdf-trang";
      inner.append(x);
      card.append(inner);
      root.append(card);
      made.push(card);
    }
    // Khung liên hệ không đứng lẻ 1 ảnh: gộp vào ảnh trước
    const last = made[made.length - 1].firstElementChild!;
    if (last.children.length === 1 && made.length > 2) {
      made[made.length - 2].firstElementChild!.append(last.firstElementChild!);
      made.pop()!.remove();
    }
    if (made.length <= 9) break;
  }
  made.forEach((c, i) => {
    c.style.minHeight = "720px";
    const f = document.createElement("div");
    f.className = "anh-chan";
    for (const t of [`VivaTrip, hotline ${hotline}`, `${i + 2}/${made.length + 1}`]) f.append(Object.assign(document.createElement("span"), { textContent: t }));
    c.append(f);
  });
}

export async function GET(req: Request, { params }: { params: Promise<{ pa: string }> }) {
  const url = new URL(req.url);
  const thang = url.searchParams.get("thang") ?? undefined;
  const bo = url.searchParams.get("bo") === "1";
  const r = await load({ params, searchParams: Promise.resolve({ thang }) });
  if (!r) return new Response("Không tìm thấy lịch trình", { status: 404 });
  const { o, t, v } = r;
  const q = `${t ? `thang=${Number(t.month.slice(5))}&` : ""}v=${v}`;
  const want = `?${q}${bo ? "&bo=1" : ""}`;
  if (url.search !== want) return new Response(null, { status: 307, headers: { Location: `/lt/tau-cao-cap/${o.slug}/anh${want}`, "Cache-Control": "public, max-age=0, s-maxage=60" } });

  const browser = await openBrowser();
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 });
    const res = await tab.goto(`${url.origin}/lt/tau-cao-cap/${o.slug}/${bo ? "in" : "tom-tat"}?${q}`, { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || res.status() >= 400) return new Response("Không tạo được ảnh", { status: 502 });
    await tab.evaluate(fit);
    if (bo) await tab.evaluate(cards, HOTLINE_TEXT);
    const out: Buffer[] = [];
    for (const el of await tab.$$(bo ? ".pdf-bia, .anh-the" : "[data-tomtat]")) {
      const jpg = Buffer.from(await el.screenshot({ type: "jpeg", quality: bo ? 76 : 82 }));
      if (!bo) { out.push(jpg); break; }
      const n = Buffer.alloc(4);
      n.writeUInt32BE(jpg.length);
      out.push(n, jpg);
    }
    return new Response(Buffer.concat(out), {
      headers: {
        "Content-Type": bo ? "application/octet-stream" : "image/jpeg",
        "Content-Disposition": `inline; filename="${pdfName(o, t?.month)}.${bo ? "bin" : "jpg"}"`,
        "Cache-Control": "public, max-age=0, s-maxage=2592000",
      },
    });
  } finally {
    await browser.close();
  }
}
