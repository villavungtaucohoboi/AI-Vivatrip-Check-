// CHÌA RIÊNG CHO MÁY CHỦ CRM (crm.vivatrip.vn) qua lớp khoá toàn trang: CRM ký mỗi lượt gọi bằng khoá bí mật
// chỉ nằm ở CRM (ECDSA P-256); bên này đọc khoá CÔNG KHAI tại https://crm.vivatrip.vn/vc-key để kiểm chữ ký.
//  - Không có bí mật nào trong code (repo công khai), không cần biến môi trường, đổi khoá trang không ảnh hưởng CRM.
//  - Chỉ mở đúng các đường CRM cần để lấy căn, chỉ GET, chữ ký hết hạn sau 5 phút. Khu Admin không bao giờ mở bằng cách này.
const KEY_URL = "https://crm.vivatrip.vn/vc-key";
const MAX_SKEW = 5 * 60_000;

const CRM_PATHS = [/^\/api\/crm\/(catalog|item|price)$/, /^\/api\/products\/names$/, /^\/products\/[\w-]{1,64}$/];
export const isCrmPath = (pathname: string) => CRM_PATHS.some((re) => re.test(pathname));

export const crmMessage = (ts: string, pathname: string) => `vivatrip-crm-v1\n${ts}\n${pathname}`;

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function verifyCrmSignature(jwk: JsonWebKey, ts: string, sig: string, pathname: string, now = Date.now()): Promise<boolean> {
  if (!/^\d{13}$/.test(ts) || Math.abs(now - Number(ts)) > MAX_SKEW || !/^[\w-]{40,200}$/.test(sig)) return false;
  try {
    const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, fromB64url(sig), new TextEncoder().encode(crmMessage(ts, pathname)));
  } catch {
    return false;
  }
}

// Nhớ khoá công khai 1 giờ; chữ ký sai / chưa có khoá thì đọc lại, tối đa 1 lần / 10 giây.
let cache: { jwk: JsonWebKey | null; at: number } | null = null;
async function crmPublicKey(maxAge: number): Promise<JsonWebKey | null> {
  if (cache && Date.now() - cache.at < maxAge) return cache.jwk;
  const old = cache?.jwk ?? null;
  try {
    const res = await fetch(KEY_URL, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5_000) });
    const jwk = res.ok ? ((await res.json()) as JsonWebKey) : null;
    cache = { jwk: jwk?.x && jwk?.y ? jwk : old, at: Date.now() };
  } catch {
    cache = { jwk: old, at: Date.now() };
  }
  return cache.jwk;
}

/** Lượt gọi này có đúng là từ máy chủ CRM không (chỉ các đường lấy căn, chỉ GET). */
export async function isCrmRequest(method: string, pathname: string, headers: Headers): Promise<boolean> {
  const ts = headers.get("x-crm-ts"), sig = headers.get("x-crm-sig");
  if (method !== "GET" || !ts || !sig || !isCrmPath(pathname)) return false;
  const jwk = await crmPublicKey(3600_000);
  if (jwk && (await verifyCrmSignature(jwk, ts, sig, pathname))) return true;
  const fresh = await crmPublicKey(10_000);
  return !!fresh && fresh !== jwk && (await verifyCrmSignature(fresh, ts, sig, pathname));
}
