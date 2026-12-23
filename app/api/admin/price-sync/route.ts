import { NextRequest, NextResponse } from "next/server";
import { addSource, aiHotel, applyAiHotel, applyHotel, applyTours, checkHotels, checkTours, finishCheck, hotelIds, ignoreHotel, listLogs, listSources, removeSource, undo } from "@/lib/price-sync/server";

// ĐỒNG BỘ BẢNG GIÁ TỪ LINK ĐỐI TÁC (chỉ Admin — /api/admin/* đã khoá bằng middleware).
// Không việc nào tự sửa giá khi mới "kiểm tra"; chỉ ghi khi Admin bấm Áp dụng, và luôn lưu giá cũ để Hoàn tác.
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  try {
    const [sources, logs] = await Promise.all([listSources(), listLogs()]);
    return NextResponse.json({ sources, logs });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mỗi việc 1 kiểu dữ liệu, hàm xử lý tự kiểm tra
  const b = (await req.json().catch(() => ({}))) as any;
  try {
    switch (b.action) {
      case "add":
        return NextResponse.json(await addSource({ kind: String(b.kind), partner: String(b.partner ?? ""), url: String(b.url ?? ""), label: b.label ? String(b.label) : undefined }));
      case "remove":
        await removeSource(String(b.sourceId));
        return NextResponse.json({ ok: true });
      case "hotel-ids":
        return NextResponse.json({ ids: await hotelIds(String(b.sourceId)) });
      case "check-hotels":
        return NextResponse.json({ items: await checkHotels(String(b.sourceId), (b.ids as string[]).slice(0, 25)) });
      case "finish":
        await finishCheck(String(b.sourceId), b.result ?? {});
        return NextResponse.json({ ok: true });
      case "apply-hotel":
        return NextResponse.json({ logId: await applyHotel(String(b.sourceId), String(b.productId), b.changes ?? [], !!b.pin) });
      case "ignore-hotel":
        await ignoreHotel(String(b.productId));
        return NextResponse.json({ ok: true });
      case "ai-hotel":
        return NextResponse.json(await aiHotel(String(b.productId)));
      case "apply-ai":
        return NextResponse.json({ logId: await applyAiHotel(String(b.sourceId), String(b.productId), b.data) });
      case "check-tours":
        return NextResponse.json(await checkTours(String(b.sourceId)));
      case "apply-tours":
        return NextResponse.json({ results: await applyTours(String(b.sourceId), b.items ?? []) });
      case "undo":
        await undo(String(b.logId));
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: "Yêu cầu không hợp lệ" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi" }, { status: 422 });
  }
}
