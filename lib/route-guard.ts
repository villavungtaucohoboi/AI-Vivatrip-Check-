// Quyết định của middleware (hàm thuần để test được).
//  - Tên miền báo giá cho khách (baogia.vivatrip.vn): CHỈ mở /bg/* + tài nguyên tĩnh — khách không lần ra trang nội bộ.
//  - Tên miền nội bộ: /bao-gia và /api/quotes cần mật khẩu sale hoặc phiên Admin.
//  - LỊCH TRÌNH TOUR CHO KHÁCH (/lt): link 1 tour (/lt/dubai-6n5d, /lt/dubai-6n5d/pdf) mở tự do để gửi khách;
//    trang danh sách /lt và trang chủ tên miền báo giá cần mật khẩu riêng (LT_PASSWORD) — khách tự xoá bớt link không lần được.

export type RouteDecision =
  | { action: "next" }
  | { action: "notfound" }
  | { action: "redirect"; to: string }
  | { action: "rewrite"; to: string }
  | { action: "unauthorized" };

const QUOTE_HOST_ALLOW = [/^\/bg\//, /^\/lt(\/|$)/, /^\/api\/lt\/login$/, /^\/_next\//, /^\/brand\//, /^\/icons\//, /^\/tau\//, /^\/favicon\.ico$/, /^\/manifest\.webmanifest$/];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(prefix + "/");

export function decideRoute(
  input: { host: string; pathname: string; search: string; sale: boolean; admin: boolean; lt?: boolean },
  quoteHost: string,
  tripHost = "lichtrinh.vivatrip.vn"
): RouteDecision {
  // Bỏ cổng và dấu chấm cuối ("baogia.vivatrip.vn." cũng là cùng tên miền)
  const host = input.host.toLowerCase().split(":")[0].replace(/\.+$/, "");
  const { pathname } = input;

  // lichtrinh.vivatrip.vn: chỉ mở lịch trình gửi khách, link ngắn không có "/lt": /tau-cao-cap, /dubai-6n5d
  if (host === tripHost.toLowerCase()) {
    if (pathname === "/") return { action: "redirect", to: "/tau-cao-cap" };
    if (/^\/(_next|brand|icons|tau)\/|^\/favicon\.ico$/.test(pathname)) return { action: "next" };
    const short = pathname.replace(/^\/lt(?=\/)/, "");
    if (/^\/[a-z0-9-]+(\/(pdf|[a-z0-9-]+))?\/?$/.test(short) && !/^\/(lt|login|api|admin)(\/|$)/.test(short)) return { action: "rewrite", to: `/lt${short}` };
    return { action: "notfound" };
  }

  const isQuoteHost = host === quoteHost.toLowerCase().replace(/\.+$/, "");
  // Trang tàu cao cấp gửi khách nằm ở tên miền báo giá: link cũ bên check tự chuyển sang; có thêm link ngắn /tau-cao-cap
  if (host === "check.vivatrip.vn" && under(pathname.replace(/^\/lt(?=\/)/, ""), "/tau-cao-cap")) {
    return { action: "redirect", to: `https://${quoteHost}${pathname.replace(/^\/lt(?=\/)/, "")}${input.search}` };
  }
  if (isQuoteHost && under(pathname, "/tau-cao-cap")) return { action: "rewrite", to: `/lt${pathname}` };

  // Danh sách lịch trình (/lt, trang chủ tên miền báo giá) → cần mật khẩu; 1 tour (/lt/<tên>) → mở tự do
  const ltIndex = pathname === "/lt" || pathname === "/lt/" || (isQuoteHost && pathname === "/");
  if (ltIndex) {
    if (input.lt) return pathname === "/" ? { action: "redirect", to: "/lt" } : { action: "next" };
    return { action: "redirect", to: "/lt/login?next=%2Flt" };
  }
  if (isQuoteHost) {
    return QUOTE_HOST_ALLOW.some((re) => re.test(pathname)) ? { action: "next" } : { action: "notfound" };
  }

  const ok = input.sale || input.admin;
  if (under(pathname, "/bao-gia")) {
    if (under(pathname, "/bao-gia/login") || ok) return { action: "next" };
    return { action: "redirect", to: `/bao-gia/login?next=${encodeURIComponent(pathname + input.search)}` };
  }
  if (under(pathname, "/api/quotes")) {
    if (under(pathname, "/api/quotes/login") || ok) return { action: "next" };
    return { action: "unauthorized" };
  }
  return { action: "next" };
}

/** Đường dẫn quay lại sau đăng nhập: chỉ nhận đường dẫn nội bộ (chặn "//x", "/\\x", "https://x"…) */
export function safeNext(next: string | null | undefined): string {
  if (!next || !/^\/(?![\/\\])/.test(next) || next.includes("\\")) return "/bao-gia";
  return next;
}

/** Quay lại sau đăng nhập trang lịch trình: chỉ nhận /lt… */
export function ltNext(next: string | null | undefined): string {
  return next && /^\/lt(\/[\w-]*)*$/.test(next) ? next : "/lt";
}
