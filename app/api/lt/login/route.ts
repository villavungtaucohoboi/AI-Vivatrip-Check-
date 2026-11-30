import { NextRequest, NextResponse } from "next/server";
import { hmacToken, LT_COOKIE, LT_MESSAGE } from "@/lib/sale-auth";

// Mở trang danh sách lịch trình tour (/lt) bằng mật khẩu chung LT_PASSWORD (đặt trong biến môi trường Vercel, không ghi trong code).
export async function POST(req: NextRequest) {
  const expected = process.env.LT_PASSWORD;
  if (!expected) return NextResponse.json({ error: "Chưa cài mật khẩu (LT_PASSWORD) trên máy chủ." }, { status: 500 });
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  if (typeof body.password !== "string" || body.password !== expected) {
    await new Promise((r) => setTimeout(r, 600)); // chậm lại khi sai → khó dò mật khẩu
    return NextResponse.json({ error: "Sai mật khẩu. Vui lòng thử lại." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(LT_COOKIE, await hmacToken(expected, LT_MESSAGE), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
