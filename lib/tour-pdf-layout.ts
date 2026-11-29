// Bố cục bản PDF lịch trình gửi khách: rút điểm tham quan từ tiêu đề ngày, xếp ảnh vào đúng ngày theo chú thích.
import type { TourDay } from "@/lib/tour-types";
import { R2_PUBLIC_URL, thumbOf } from "@/lib/img-url";
import { norm } from "@/lib/tour-utils";

export interface PdfImg {
  src: string;
  cap: string;
  /** Bề rộng ảnh gốc trong file đối tác (px), 0 = không rõ */
  w: number;
  /** Ngày đứng trước ảnh trong file đối tác (1-based), 0 = không rõ */
  day: number;
}

/** Ảnh lấy từ file đối tác được đặt tên "...-w<rộng>-d<ngày>.jpg" */
export function imgMeta(url: string): { w: number; day: number } {
  const m = /-w(\d+)-d(\d+)\.\w+$/.exec(url);
  return m ? { w: Number(m[1]), day: Number(m[2]) } : { w: 0, day: 0 };
}

/** Ảnh + chú thích (mảng song song, chú thích có thể thiếu) */
export function pairImages(images: string[], captions: string[] | null | undefined): PdfImg[] {
  return images.filter(Boolean).map((src, i) => ({ src, cap: (captions?.[i] ?? "").trim(), ...imgMeta(src) }));
}

/** Ảnh gốc nhỏ (VD ảnh trong Google Docs ~300px): không phóng to tràn khổ để khỏi vỡ */
export const isSmall = (img: PdfImg) => img.w > 0 && img.w < 800;

const SMALL = new Set(["và", "của", "các", "những", "trên", "dưới", "tại", "ở", "với", "the", "of", "and", "de", "la", "le"]);

/** "THUNG LŨNG CÁC VỊ VUA" → "Thung Lũng các Vị Vua"; chuỗi đã có chữ thường thì giữ nguyên */
function niceCase(s: string): string {
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

const SKIP =
  /^(tp\.? ?)?(ha noi|hn|ho chi minh|hcm|sai gon|sgn|da nang|hai phong|viet nam|noi bai|tan son nhat)$|san bay|^tu do|^nghi ngoi|^ve (lai )?(viet nam|ha noi|tp|ho chi minh|sai gon)|^khoi hanh|^tien khach|^don khach|^an (sang|trua|toi)|^ngay \d/;

/** Điểm tham quan chính, lấy từ tiêu đề các ngày (bỏ thành phố khởi hành, sân bay; bỏ tên ngắn nằm trong tên dài hơn) */
export function attractionsOf(days: Pick<TourDay, "t">[], fromCity = "", max = 12): string[] {
  const from = norm(fromCity).replace(/^tp\.? ?/, "");
  const out: { s: string; n: string }[] = [];
  for (const d of days) {
    const title = (d.t ?? "").replace(/\([^)]*\)/g, " ");
    for (const raw of title.split(/\s+[–—-]\s+|[–—:→>;,/+|]|\s-|-\s/)) {
      const s = raw.replace(/\s+/g, " ").replace(/^[\s.•*]+|[\s.•*]+$/g, "");
      const n = norm(s);
      if (s.length < 3 || s.length > 40 || SKIP.test(n) || (from && n.replace(/^tp\.? ?/, "") === from)) continue;
      if (out.some((o) => o.n === n || ` ${o.n} `.includes(` ${n} `))) continue;
      // tên mới dài hơn và chứa tên cũ → thay tên cũ
      const idx = out.findIndex((o) => ` ${n} `.includes(` ${o.n} `));
      if (idx >= 0) out[idx] = { s: niceCase(s), n };
      else out.push({ s: niceCase(s), n });
    }
  }
  return out.slice(0, max).map((o) => o.s);
}

const STOP = new Set(["pho", "co", "ve", "dem", "canh", "toan", "nhin", "tu", "tren", "cua", "va", "thanh", "ben", "nhung", "mua", "hoa", "song", "nui", "ho", "den", "chua", "cho", "bien", "dao", "city", "park", "the", "old"]);

function score(cap: string, d: TourDay): number {
  const title = norm(d.t ?? "");
  const items = norm([...(d.items ?? []), d.hotel ?? ""].join(" "));
  let s = 0;
  for (const part of norm(cap).split(/[,;–—()]|\s-\s/).map((x) => x.trim())) {
    if (part.length < 3) continue;
    if (title.includes(part)) s += 6;
    else if (items.includes(part)) s += 4;
    else
      for (const w of part.split(/[^a-z0-9]+/)) {
        if (w.length < 3 || STOP.has(w)) continue;
        const re = new RegExp(`\\b${w}\\b`);
        if (re.test(title)) s += 2;
        else if (re.test(items)) s += 1;
      }
  }
  return s;
}

export interface PlacedImages {
  hero: PdfImg | null;
  /** byDay[i] = ảnh chèn sau ngày i */
  byDay: PdfImg[][];
  /** ảnh không khớp ngày nào → bộ ảnh cuối lịch trình */
  rest: PdfImg[];
}

/** Ảnh đầu làm ảnh bìa; các ảnh khác chèn sau ngày khớp chú thích nhất (tối đa `perDay` ảnh/ngày) */
export function placeImages(imgs: PdfImg[], days: TourDay[], perDay = 2): PlacedImages {
  const byDay: PdfImg[][] = days.map(() => []);
  const [hero = null, ...others] = imgs;
  const rest: PdfImg[] = [];
  if (!days.length) return { hero, byDay, rest: others };

  if (!others.some((x) => x.cap || x.day)) {
    // Chưa có chú thích: rải đều vào các ngày giữa (bỏ ngày bay đi/về nếu tour đủ dài)
    const slots = days.length >= 4 ? days.map((_, i) => i).slice(1, -1) : days.map((_, i) => i);
    others.forEach((img, k) => {
      const i = slots[Math.floor(((k + 0.5) * slots.length) / others.length)] ?? slots[slots.length - 1];
      if (byDay[i].length < perDay) byDay[i].push(img);
      else rest.push(img);
    });
    return { hero, byDay, rest };
  }

  for (const img of others) {
    const ranked = days
      .map((d, i) => ({ i, s: img.cap ? score(img.cap, d) : 0 }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i);
    const hit = ranked.find((x) => byDay[x.i].length < perDay);
    // không khớp chú thích → dùng vị trí ảnh trong file đối tác (ảnh nằm dưới "NGÀY n")
    const byDoc = img.day >= 1 && img.day <= days.length && byDay[img.day - 1].length < perDay ? img.day - 1 : -1;
    if (hit) byDay[hit.i].push(img);
    else if (byDoc >= 0) byDay[byDoc].push(img);
    else rest.push(img);
  }
  return { hero, byDay, rest };
}

/** Nghỉ đêm chung chung ("khách sạn") thì không cần in */
export const hotelWorthShowing = (h: string | undefined) => !!h && !/^(khach san|ks|hotel)\.?$/.test(norm(h).trim());

/** Tên tour gọn cho khách: bỏ phần ghi chú khách sạn sau " / " và dấu "…" cuối */
export function cleanTourName(name: string): string {
  const head = name.split(" / ")[0].replace(/[\s/…]+$/, "").trim();
  return head || name;
}

/** Tên file PDF không dấu: "Lich-trinh-Ai-Cap-2026-..." */
export const pdfFileName = (tourName: string) =>
  "Lich-trinh-" +
  cleanTourName(tourName)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

/** Ảnh nhỏ cho ô danh sách: ảnh trong kho R2 → bản "_t" (thumbOf); ảnh tour cũ trên Supabase ".../v3xxx-1-w300-d0.jpg" → "..._t.jpg". Ảnh khác giữ nguyên. */
export const tourThumb = (url: string) =>
  url.startsWith(R2_PUBLIC_URL) ? thumbOf(url) : /\/tour-images\/routes\/.+-w\d+-d\d+\.jpg$/.test(url) ? url.replace(/\.jpg$/, "_t.jpg") : url;
