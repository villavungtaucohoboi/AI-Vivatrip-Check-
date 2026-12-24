import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-auth";
import { isCrmRequest } from "@/lib/crm-auth";
import { decideRoute } from "@/lib/route-guard";
import { LT_COOKIE, LT_MESSAGE, SALE_COOKIE, isSaleTokenValid } from "@/lib/sale-auth";
import { SITE_COOKIE, SITE_COOKIE_MAX_AGE, SITE_MESSAGE, currentSiteLockHash, isSiteLockOpenPath } from "@/lib/site-lock";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const expectedAdmin = process.env.ADMIN_PASSWORD;
  const isAdmin = !!expectedAdmin && request.cookies.get(ADMIN_COOKIE_NAME)?.value === expectedAdmin;

  // 1) Tên miền báo giá cho khách + khu soạn báo giá (mật khẩu chung cho sale)
  const needsSaleCheck = pathname.startsWith("/bao-gia") || pathname.startsWith("/api/quotes");
  const isSale = needsSaleCheck ? await isSaleTokenValid(request.cookies.get(SALE_COOKIE)?.value, process.env.SALE_PASSWORD) : false;
  const ltIdx = pathname === "/" || pathname === "/lt" || pathname === "/lt/";
  const isLt = ltIdx ? await isSaleTokenValid(request.cookies.get(LT_COOKIE)?.value, process.env.LT_PASSWORD, LT_MESSAGE) : false;
  const decision = decideRoute(
    { host: request.headers.get("host") ?? "", pathname, search, sale: isSale, admin: isAdmin, lt: isLt },
    process.env.QUOTE_HOST || "baogia.vivatrip.vn"
  );
  if (decision.action === "notfound") return new NextResponse("Không tìm thấy trang", { status: 404 });
  if (decision.action === "unauthorized") return NextResponse.json({ error: "Chưa đăng nhập báo giá" }, { status: 401 });
  if (decision.action === "rewrite") return NextResponse.rewrite(new URL(decision.to + search, request.url));
  if (decision.action === "redirect") return NextResponse.redirect(new URL(decision.to, request.url));

  // 1b) KHOÁ TOÀN TRANG NỘI BỘ: mọi trang (trừ trang gửi khách + file tĩnh) cần khoá chung.
  //     Tên miền báo giá cho khách đã lọc ở trên (chỉ mở /bg, /lt) → không áp khoá.
  //     Phiên Admin được vào thẳng (để Admin luôn đổi được khoá).
  const quoteHost = (process.env.QUOTE_HOST || "baogia.vivatrip.vn").toLowerCase();
  const host = (request.headers.get("host") ?? "").toLowerCase().split(":")[0].replace(/\.+$/, "");
  let refreshSiteCookie: string | null = null;
  //     Máy chủ CRM lấy căn (có chữ ký, lib/crm-auth.ts) cũng vào thẳng.
  if (host !== quoteHost && !isSiteLockOpenPath(pathname) && !isAdmin && !(await isCrmRequest(request.method, pathname, request.headers))) {
    const cookie = request.cookies.get(SITE_COOKIE)?.value;
    const valid = async (h: string | null) => !!h && (await isSaleTokenValid(cookie, h, SITE_MESSAGE));
    let lockHash = await currentSiteLockHash();
    let ok = await valid(lockHash);
    // Không khớp bản nhớ → có thể khoá vừa đổi: đọc lại DB rồi kiểm tra lần nữa
    if (!ok && lockHash !== null && cookie) {
      lockHash = await currentSiteLockHash({ fresh: true });
      ok = await valid(lockHash);
    }
    if (lockHash !== null) {
      if (!ok) {
        if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Chưa nhập khoá trang" }, { status: 401 });
        const url = request.nextUrl.clone();
        url.pathname = "/khoa";
        url.search = "";
        if (pathname !== "/") url.searchParams.set("next", pathname + search);
        return NextResponse.redirect(url);
      }
      // Gia hạn cookie khi mở trang (trình duyệt giới hạn ~400 ngày) → nhớ đăng nhập đến khi đổi khoá
      if (!pathname.startsWith("/api/") && request.method === "GET") refreshSiteCookie = cookie!;
    }
  }
  const pass = () => {
    const res = NextResponse.next();
    if (refreshSiteCookie)
      res.cookies.set(SITE_COOKIE, refreshSiteCookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SITE_COOKIE_MAX_AGE });
    return res;
  };

  // 2) Khu Admin (giữ nguyên như trước)
  const isAdminArea = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  // Trang tìm sản phẩm / chi tiết sản phẩm: mở tự do, không cần mật khẩu.
  if (!isAdminArea) {
    return pass();
  }

  // Trang / API đăng nhập Admin, và API kiểm tra phiên (dùng để hiện/ẩn nút
  // Admin phía client) — luôn cho vào, không cần mật khẩu.
  if (
    pathname.startsWith("/admin/login") ||
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/session"
  ) {
    return pass();
  }

  if (!isAdmin) {
    // API routes: trả lỗi 401 thay vì redirect (không có trang để chuyển tới).
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Chưa đăng nhập Admin" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return pass();
}

export const config = {
  // Chạy cho mọi đường dẫn (trừ file build tĩnh) để chặn được tên miền báo giá.
  matcher: ["/((?!_next/static|_next/image).*)"],
};
