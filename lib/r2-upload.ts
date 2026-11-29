"use client";

// Up ảnh/file THẲNG lên kho R2 (anh.vivatrip.vn) từ trình duyệt Admin — không qua Vercel, không tốn kho Supabase.
// Mỗi ảnh có 2 bản: ảnh xem (≤1280px) + ảnh nhỏ "_t" (≤480px) cho danh sách (xem lib/img-url.ts thumbOf).
import { R2_PUBLIC_URL } from "@/lib/img-url";

export const R2_LARGE = 1280;
export const R2_THUMB = 480;

const slugPart = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "x";

/** "product/Abc Đẹp" → "product/abc-dep" (mỗi đoạn đều an toàn cho tên file R2) */
export const r2Folder = (folder: string) => folder.split("/").filter(Boolean).map(slugPart).join("/");

/** Thu nhỏ + nén ảnh (ưu tiên WebP, trình duyệt không hỗ trợ thì JPEG) */
export async function shrinkImage(file: Blob, max: number, quality: number): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const toBlob = (type: string) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, type, quality));
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpg = await toBlob("image/jpeg");
  if (!jpg) throw new Error("Không nén được ảnh");
  return jpg;
}

/** PUT lên link ký sẵn, thử lại 3 lần */
export async function r2Put(url: string, blob: Blob) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { method: "PUT", body: blob, headers: { "Content-Type": blob.type || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" } });
      if (res.ok) return;
      if (res.status === 403) throw new Error("R2 từ chối (403) — kiểm tra mã R2 trên Vercel");
    } catch (e) {
      if (i === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
  }
  throw new Error("Up file lên R2 thất bại");
}

/** Xin link up cho nhiều tên file (tối đa 150/lần) */
export async function r2Presign(keys: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let i = 0; i < keys.length; i += 150) {
    const res = await fetch("/api/admin/r2/presign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keys: keys.slice(i, i + 150) }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error || "Không xin được link up R2");
    for (const [k, v] of Object.entries(j.urls as Record<string, string>)) out.set(k, v);
  }
  return out;
}

/** Up nhiều ảnh vào thư mục `folder` trên R2 → trả link ảnh xem (ảnh nhỏ cùng tên + "_t") */
export async function uploadImagesR2(folder: string, files: File[]): Promise<string[]> {
  if (!files.length) return [];
  const stamp = Date.now().toString(36);
  const base = r2Folder(folder);
  const names = files.map((_, i) => `${base}/${String(i + 1).padStart(2, "0")}-${stamp}`);
  // đuôi file chỉ biết sau khi nén → xin link cho cả .webp và .jpg
  const links = await r2Presign(names.flatMap((k) => [`${k}.webp`, `${k}_t.webp`, `${k}.jpg`, `${k}_t.jpg`]));
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const big = await shrinkImage(files[i], R2_LARGE, 0.8);
    const small = await shrinkImage(files[i], R2_THUMB, 0.72);
    const ext = big.type === "image/webp" ? "webp" : "jpg";
    const ext2 = small.type === "image/webp" ? "webp" : "jpg";
    // ảnh nhỏ phải cùng đuôi với ảnh xem (thumbOf đổi ".webp" → "_t.webp"); lệch thì bỏ ảnh nhỏ, web tự dùng ảnh xem
    await Promise.all([r2Put(links.get(`${names[i]}.${ext}`)!, big), ext === ext2 ? r2Put(links.get(`${names[i]}_t.${ext}`)!, small) : null]);
    urls.push(`${R2_PUBLIC_URL}/${names[i]}.${ext}`);
  }
  return urls;
}

/** Up 1 file bất kỳ (PDF, Word…) giữ nguyên bản gốc */
export async function uploadFileR2(folder: string, file: File): Promise<string> {
  const dot = file.name.lastIndexOf(".");
  const ext = dot > 0 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const key = `${r2Folder(folder)}/${Date.now().toString(36)}-${slugPart(dot > 0 ? file.name.slice(0, dot) : file.name)}${ext ? `.${ext}` : ""}`;
  const links = await r2Presign([key]);
  await r2Put(links.get(key)!, file);
  return `${R2_PUBLIC_URL}/${key}`;
}
