// KHOÁ TOÀN TRANG NỘI BỘ (check.vivatrip.vn): ai vào cũng phải nhập khoá chung.
//  - Khoá KHÔNG nằm trong code (repo công khai): DB chỉ lưu bản băm PBKDF2 + salt (bảng site_lock, RLS chặn anon).
//  - Cookie chứa HMAC(bản băm) → đổi khoá thì bản băm đổi → mọi máy đang đăng nhập tự bị đăng xuất.
//  - Chưa đổi khoá thì cookie được gia hạn mỗi lần vào → giữ đăng nhập mãi.
//  - Trang gửi khách (/lt/<tour>, /bg/<mã>, /lich-trinh/<id>, /cruises/<id>) luôn mở tự do.
// Chỉ dùng Web Crypto + fetch → chạy được ở Edge middleware lẫn Node.
import { hmacToken } from "@/lib/sale-auth";

export const SITE_COOKIE = "vivatrip_site";
export const SITE_MESSAGE = "vivatrip-site-v1";
/** Trình duyệt giới hạn cookie ~400 ngày; middleware gia hạn lại mỗi lần vào. */
export const SITE_COOKIE_MAX_AGE = 60 * 60 * 24 * 400;
const PBKDF2_ROUNDS = 100_000;

const toHex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

export function newSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashSitePassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: PBKDF2_ROUNDS }, key, 256);
  return toHex(bits);
}

export const siteToken = (passwordHash: string) => hmacToken(passwordHash, SITE_MESSAGE);

/** Đường dẫn KHÔNG cần khoá: trang gửi khách, trang nhập khoá, file tĩnh. (Hàm thuần — có test.) */
const OPEN = [
  /^\/khoa\/?$/,
  /^\/api\/khoa\/login$/,
  /^\/_next\//,
  /^\/brand\//,
  /^\/icons\//,
  /^\/tau\//,
  /^\/(favicon\.ico|manifest\.webmanifest|sw\.js|robots\.txt)$/,
  // Trang gửi khách
  /^\/lt(\/|$)/, // 1 tour mở tự do; danh sách /lt đã có mật khẩu riêng (LT_PASSWORD)
  /^\/api\/lt\/login$/,
  /^\/bg\/[^/]+\/?$/,
  /^\/lich-trinh\/[^/]+(\/|$)/,
  /^\/api\/lich-trinh\/[^/]+\/pdf$/,
  /^\/cruises\/[^/]+\/?$/,
];
export function isSiteLockOpenPath(pathname: string): boolean {
  return OPEN.some((re) => re.test(pathname));
}

/** Quay lại sau khi nhập khoá: chỉ nhận đường dẫn nội bộ. */
export function siteNext(next: string | null | undefined): string {
  if (!next || !/^\/(?![\/\\])/.test(next) || next.includes("\\") || next.startsWith("/khoa")) return "/";
  return next;
}

export type SiteLockRow = { password_hash: string; salt: string; updated_at: string; updated_by: string | null };

/** Đọc dòng khoá bằng khoá máy chủ (REST, chạy được ở Edge). null = chưa cài khoá. Ném lỗi khi không đọc được. */
export async function fetchSiteLock(): Promise<SiteLockRow | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Thiếu SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL");
  const res = await fetch(`${url}/rest/v1/site_lock?id=eq.1&select=password_hash,salt,updated_at,updated_by`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`site_lock ${res.status}`);
  const rows = (await res.json()) as SiteLockRow[];
  return rows[0] ?? null;
}

// Middleware: nhớ bản băm 30 giây để không gọi DB mỗi request. Đổi khoá → tối đa 30 giây sau các máy khác bị đăng xuất.
let cache: { hash: string | null; at: number } | null = null;
const TTL = 30_000;
/** Bản băm hiện tại; null = chưa cài khoá (mở). Lỗi DB: dùng bản nhớ cũ, chưa có thì coi như ĐANG KHOÁ ("" không khớp cookie nào). */
export async function currentSiteLockHash(opts: { fresh?: boolean } = {}): Promise<string | null> {
  // fresh: cookie không khớp bản nhớ → đọc lại ngay (khoá vừa đổi), nhưng tối đa 1 lần / 2 giây
  const ttl = opts.fresh ? 2_000 : TTL;
  if (cache && Date.now() - cache.at < ttl) return cache.hash;
  try {
    const row = await fetchSiteLock();
    cache = { hash: row?.password_hash ?? null, at: Date.now() };
  } catch {
    if (cache) return cache.hash;
    return "";
  }
  return cache.hash;
}
export function forgetSiteLockCache() {
  cache = null;
}
