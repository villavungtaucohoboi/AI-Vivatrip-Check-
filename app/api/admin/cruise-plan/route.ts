import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { PLAN_TAG, writePlan } from "@/lib/cruise-plan";
import { cleanExtras, cleanMonths } from "@/lib/cruise-plan-core";
import { r2Ready } from "@/lib/r2";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!(await isAdminSession())) return fail("Chưa đăng nhập Admin", 401);
  const missing = r2Ready();
  if (missing) return fail(missing, 500);
  const body = (await req.json().catch(() => null)) as { rev?: unknown } | null;
  const months = cleanMonths(body);
  if (typeof months === "string") return fail(months, 400);
  const extras = cleanExtras(body);
  if (typeof extras === "string") return fail(extras, 400);
  if (typeof body?.rev !== "string") return fail("Dữ liệu gửi lên không đúng", 400);
  let saved;
  try {
    saved = await writePlan(body.rev, months, extras);
  } catch (e) {
    return fail((e as Error).message, 502);
  }
  if (!saved) return fail("Có người khác vừa lưu trước bạn. Tải lại trang rồi sửa lại giúp mình.", 409);
  revalidateTag(PLAN_TAG);
  revalidatePath("/lt/tau-cao-cap", "layout");
  return NextResponse.json({ ok: true, rev: saved.rev, months, covers: saved.covers, names: saved.names, prices: saved.prices, percents: saved.percents });
}
