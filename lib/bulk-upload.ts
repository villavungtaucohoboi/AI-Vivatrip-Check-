"use client";

import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/compress-image";
import { uploadFileR2, uploadImagesR2 } from "@/lib/r2-upload";

/** Tải 1 file lên kho Supabase product-images qua vé máy chủ cấp (kho đã khoá ghi công khai) */
async function sbUpload(path: string, file: Blob): Promise<string> {
  const { token } = await postJson<{ path: string; token: string }>("/api/admin/storage/sign", { path });
  const supabase = createClient();
  const { error } = await supabase.storage.from("product-images").uploadToSignedUrl(path, token, file);
  if (error) throw new Error(error.message);
  return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
}

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Có lỗi xảy ra, vui lòng thử lại.");
  return data as T;
}

export function sanitizeFileName(name: string): string {
  const lastDot = name.lastIndexOf(".");
  const base = lastDot > 0 ? name.slice(0, lastDot) : name;
  const ext = lastDot > 0 ? name.slice(lastDot + 1) : "";

  const cleanBase = base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  return cleanExt ? `${cleanBase || "file"}.${cleanExt}` : cleanBase || "file";
}

/** Ảnh sản phẩm: up lên kho R2 (anh.vivatrip.vn, kèm ảnh nhỏ). R2 lỗi / chưa cài mã thì tạm up lên Supabase như cũ. */
export async function uploadProductImages(productId: string, files: File[]): Promise<string[]> {
  return uploadImagesSafe(`product/${productId}`, productId, files);
}

/** Up ảnh vào thư mục bất kỳ: ưu tiên R2, lỗi thì tự chuyển sang Supabase (thư mục `sbFolder`). */
export async function uploadImagesSafe(folder: string, sbFolder: string, files: File[]): Promise<string[]> {
  try {
    return await uploadImagesR2(folder, files);
  } catch (e) {
    console.warn("R2 lỗi, up tạm lên Supabase:", e);
  }
  const urls: string[] = [];
  for (const file of files) {
    const compressed = await compressImage(file);
    const path = `${sbFolder}/${Date.now()}-${sanitizeFileName(compressed.name)}`;
    try {
      urls.push(await sbUpload(path, compressed));
    } catch (e) {
      throw new Error(`Lỗi upload ảnh: ${e instanceof Error ? e.message : e}`);
    }
  }
  return urls;
}

/** File bất kỳ (PDF, Word, ảnh...) — dùng cho file lịch trình du thuyền. Không nén, giữ nguyên bản gốc. Ưu tiên R2. */
export async function uploadRawFile(folder: string, file: File): Promise<string> {
  try {
    return await uploadFileR2(`files/${folder}`, file);
  } catch (e) {
    console.warn("R2 lỗi, up tạm lên Supabase:", e);
  }
  const path = `${folder}/${Date.now()}-${sanitizeFileName(file.name)}`;
  try {
    return await sbUpload(path, file);
  } catch (e) {
    throw new Error(`Lỗi upload file: ${e instanceof Error ? e.message : e}`);
  }
}
