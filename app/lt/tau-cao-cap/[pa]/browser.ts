import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";

/** Bung Chromium 1 lần cho mỗi máy chủ: nhiều khách bấm cùng lúc mà bung chồng nhau thì mở trình duyệt bị lỗi */
let ready: Promise<string> | undefined;
const chromePath = () => (ready ??= chromium.executablePath().catch((e) => { ready = undefined; throw e; }));

export async function openBrowser() {
  const executablePath = process.env.CHROMIUM_PATH || (await chromePath());
  const launch = () => puppeteer.launch({ executablePath, args: [...chromium.args, ...(process.env.CHROMIUM_ARGS ?? "").split(" ").filter(Boolean)], headless: true });
  return launch().catch(async () => {
    await new Promise((r) => setTimeout(r, 1500));
    return launch();
  });
}

/** Chạy trong trang ./in: chỉnh ảnh cho mỗi phần vừa 1 trang */
export async function fit() {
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
}
