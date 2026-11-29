import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

// Dự phòng khi R2 lỗi: cấp "vé tải lên" 1 lần cho kho ảnh Supabase (product-images).
// Kho đã khoá ghi công khai → trình duyệt chỉ tải lên được đúng đường dẫn máy chủ cấp (middleware: chỉ Admin).
export async function POST(req: NextRequest) {
  const { path } = (await req.json().catch(() => ({}))) as { path?: string };
  if (!path || typeof path !== "string" || path.includes("..") || path.length > 300) {
    return NextResponse.json({ error: "Đường dẫn không hợp lệ" }, { status: 400 });
  }
  const { data, error } = await createServiceClient().storage.from("product-images").createSignedUploadUrl(path, { upsert: true });
  if (error || !data) return NextResponse.json({ error: error?.message ?? "Không tạo được vé tải lên" }, { status: 500 });
  return NextResponse.json({ path: data.path, token: data.token });
}
