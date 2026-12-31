import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { EUROPA_TAG, writeEuropa } from "@/lib/europa-tour";
import { EUROPA_PATH, cleanEuropa } from "@/lib/europa-tour-core";
import { r2Ready } from "@/lib/r2";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!(await isAdminSession())) return fail("Chưa đăng nhập Admin", 401);
  const missing = r2Ready();
  if (missing) return fail(missing, 500);
  const info = cleanEuropa(await req.json().catch(() => null));
  if (typeof info === "string") return fail(info, 400);
  try {
    await writeEuropa(info);
  } catch (e) {
    return fail((e as Error).message, 502);
  }
  revalidateTag(EUROPA_TAG);
  revalidatePath(`/lt${EUROPA_PATH}`);
  return NextResponse.json({ ok: true, ...info });
}
