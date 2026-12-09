-- 0038 (09/12/2026): ĐÁNH DẤU ẢNH BÌA ĐÃ DUYỆT.
-- Ảnh bìa villa phải là ảnh KHÔNG GIAN ĐẸP (toàn cảnh, mặt tiền, hồ bơi, sân vườn, view) — không dùng ảnh
-- phòng ngủ, bi-a, karaoke, nhà tắm, bếp, ảnh cận cảnh. Việc tự động hằng đêm chọn lại ảnh bìa cho căn
-- có ảnh mới (ảnh up sau lần duyệt gần nhất) rồi ghi thời điểm duyệt vào đây.
alter table public.products add column if not exists cover_checked_at timestamptz;
alter table public.product_images add column if not exists created_at timestamptz not null default now();
