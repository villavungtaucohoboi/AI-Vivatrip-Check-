-- Chú thích ảnh tour (song song với images): dùng để chèn ảnh đúng ngày trong PDF lịch trình
alter table public.tours add column if not exists image_captions text[] not null default '{}';
