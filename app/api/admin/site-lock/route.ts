import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { fetchSiteLock, forgetSiteLockCache, hashSitePassword, newSalt, SITE_COOKIE, SITE_COOKIE_MAX_AGE, siteToken } from "@/lib/site-lock";

// Admin xem / đổi khoá toàn trang (middleware đã chặn /api/admin nếu chưa đăng nhập Admin).
export async function GET() {
  try {
    const row = await fetchSiteLock();
    return NextResponse.json({ enabled: !!row, updated_at: row?.updated_at ?? null, updated_by: row?.updated_by ?? null });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { password?: unknown; updated_by?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 6) return NextResponse.json({ error: "Khoá cần ít nhất 6 ký tự." }, { status: 400 });
  const salt = newSalt();
  const password_hash = await hashSitePassword(password, salt);
  const updated_by = typeof body.updated_by === "string" && body.updated_by.trim() ? body.updated_by.trim().slice(0, 80) : null;
  const { error } = await createServiceClient()
    .from("site_lock")
    .upsert({ id: 1, password_hash, salt, updated_at: new Date().toISOString(), updated_by });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  forgetSiteLockCache();
  // Người vừa đổi khoá giữ nguyên đăng nhập; mọi máy khác phải nhập khoá mới.
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SITE_COOKIE, await siteToken(password_hash), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SITE_COOKIE_MAX_AGE,
  });
  return res;
}
