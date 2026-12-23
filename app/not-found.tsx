import { EmptyState } from "@/components/empty-state";

/** Dùng cả cho trang khách mở (link báo giá / du thuyền sai) → không gắn link về trang nội bộ */
export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <EmptyState title="Không tìm thấy trang này" description="Link có thể bị thiếu ký tự, hoặc nội dung đã được gỡ. Vui lòng kiểm tra lại link hoặc hỏi VivaTrip: 0942 988 699." />
    </main>
  );
}
