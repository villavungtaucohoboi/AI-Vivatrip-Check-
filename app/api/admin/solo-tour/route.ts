import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { r2Ready } from "@/lib/r2";
import { SOLO_TAG, writeSolo } from "@/lib/solo-tour";
import { SOLO_PATH, cleanSolo } from "@/lib/solo-tour-core";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  if (!(await isAdminSession())) return fail("Chưa đăng nhập Admin", 401);
  const missing = r2Ready();
  if (missing) return fail(missing, 500);
  const info = cleanSolo(await req.json().catch(() => null));
  if (typeof info === "string") return fail(info, 400);
  try {
    await writeSolo(info);
  } catch (e) {
    return fail((e as Error).message, 502);
  }
  revalidateTag(SOLO_TAG);
  revalidatePath(`/lt${SOLO_PATH}`);
  return NextResponse.json({ ok: true, ...info });
}
