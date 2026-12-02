-- 0037 (02/12/2026): ƯU ĐÃI của resort / khách sạn (VD "Ở 3 trả 2", "Giảm 15% ở 1 đêm") — gửi khách được.
-- Ghi chữ tự do, mỗi dòng 1 ý; nên ghi rõ thời gian đặt / thời gian ở áp dụng.
-- Cuối tuần riêng theo giai đoạn (VD thấp điểm chỉ T7, cao điểm T6–T7) lưu trong rate_periods[].weekend_nights (jsonb, không cần cột mới).
alter table public.products add column if not exists promotions text;
