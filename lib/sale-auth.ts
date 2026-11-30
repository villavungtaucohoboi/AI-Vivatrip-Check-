// Phiên "Sale" cho khu soạn báo giá: 1 mật khẩu chung (SALE_PASSWORD).
// Cookie KHÔNG chứa mật khẩu mà chứa HMAC-SHA256 của 1 chuỗi cố định, khoá = mật khẩu.
// Chỉ dùng Web Crypto → chạy được cả ở Edge middleware lẫn Node.

export const SALE_COOKIE = "vivatrip_sale";
const MESSAGE = "vivatrip-sale-v1";

export async function hmacToken(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const saleToken = (secret: string) => hmacToken(secret, MESSAGE);

export async function isSaleTokenValid(token: string | undefined, secret: string | undefined, message = MESSAGE): Promise<boolean> {
  if (!token || !secret) return false;
  const expected = await hmacToken(secret, message);
  if (token.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

// Trang danh sách lịch trình tour cho khách (/lt): mật khẩu riêng LT_PASSWORD, cookie cũng chỉ chứa HMAC
export const LT_COOKIE = "vivatrip_lt";
export const LT_MESSAGE = "vivatrip-lt-v1";
