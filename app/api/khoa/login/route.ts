import { NextRequest, NextResponse } from "next/server";
import { fetchSiteLock, hashSitePassword, SITE_COOKIE, SITE_COOKIE_MAX_AGE, siteToken } from "@/lib/site-lock";

// Nhập khoá chung để vào web nội bộ. So bản băm trong DB (bảng site_lock), không có khoá trong code.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  let row;
  try {
    row = await fetchSiteLock();
  } catch {
    return NextResponse.json({ error: "Máy chủ đang bận, vui lòng thử lại sau ít phút." }, { status: 503 });
  }
  if (!row) return NextResponse.json({ ok: true }); // chưa cài khoá → không cần
  const ok = typeof body.password === "string" && (await hashSitePassword(body.password, row.salt)) === row.password_hash;
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)); // chậm lại khi sai → khó dò khoá
    return NextResponse.json({ error: "Sai khoá. Vui lòng thử lại." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SITE_COOKIE, await siteToken(row.password_hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SITE_COOKIE_MAX_AGE,
  });
  return res;
}
