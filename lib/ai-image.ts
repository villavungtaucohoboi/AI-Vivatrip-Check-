import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * VẼ ẢNH BẰNG AI (ChatGPT / OpenAI Images) cho báo giá & thư viện điểm tham quan.
 * Cần biến môi trường trên Vercel: OPENAI_API_KEY (tuỳ chọn OPENAI_IMAGE_MODEL, mặc định gpt-image-1).
 * Ảnh lưu vào Supabase Storage (bucket công khai "product-images", thư mục ai/…).
 */

export type AIImageStyle = "photo" | "cover";

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "anh";

/** Câu lệnh vẽ: ảnh du lịch chân thực, không chữ/logo — để dùng đẹp trên slide báo giá. */
export function buildImagePrompt(subject: string, style: AIImageStyle = "photo", extra = ""): string {
  const s = subject.trim().slice(0, 400);
  const base =
    style === "cover"
      ? `Ảnh bìa poster du lịch cao cấp cho chuyến đi đoàn: ${s}. Bố cục điện ảnh, góc rộng, ánh sáng vàng giờ hoàng hôn, màu sắc tươi sáng, cảm giác sang trọng; chừa khoảng trống thoáng ở phần trên để đặt chữ.`
      : `Ảnh chụp du lịch chân thực, chất lượng cao của: ${s} (Việt Nam). Góc rộng, ánh sáng tự nhiên đẹp, trời trong, màu sắc tươi tắn nhưng tự nhiên, phong cách ảnh tạp chí du lịch.`;
  return `${base}${extra.trim() ? ` ${extra.trim().slice(0, 300)}.` : ""} Không có chữ, không logo, không watermark, không khuôn mặt người cận cảnh.`;
}

export async function generateImage(prompt: string, folder: string): Promise<{ url?: string; error?: string }> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { error: "Chưa cài OPENAI_API_KEY trên Vercel" };
  let b64: string | undefined;
  try {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
        prompt,
        n: 1,
        size: "1536x1024",
        quality: process.env.OPENAI_IMAGE_QUALITY || "medium",
        output_format: "webp",
        output_compression: 82,
      }),
    });
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      const msg = t.match(/"message":\s*"([^"]+)/)?.[1];
      if (res.status === 401) return { error: "Key ChatGPT (OPENAI_API_KEY) không hợp lệ" };
      if (res.status === 429) return { error: "ChatGPT hết lượt / hết tiền trong tài khoản — thử lại sau" };
      return { error: `ChatGPT từ chối vẽ (${res.status})${msg ? `: ${msg.slice(0, 160)}` : ""}` };
    }
    const data = (await res.json()) as { data?: { b64_json?: string }[] };
    b64 = data.data?.[0]?.b64_json;
  } catch {
    return { error: "Không kết nối được ChatGPT" };
  }
  if (!b64) return { error: "ChatGPT không trả ảnh" };
  const path = `ai/${folder.split("/").map(slug).join("/")}/${Date.now().toString(36)}.webp`;
  const sb = createServiceClient().storage.from("product-images");
  const { error } = await sb.upload(path, Buffer.from(b64, "base64"), { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) return { error: `Lưu ảnh lỗi: ${error.message}` };
  return { url: sb.getPublicUrl(path).data.publicUrl };
}
