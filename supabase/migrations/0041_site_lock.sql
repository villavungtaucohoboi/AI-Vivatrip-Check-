-- Khoá toàn trang nội bộ (check.vivatrip.vn). Chỉ lưu bản băm PBKDF2 + salt, KHÔNG lưu khoá.
-- RLS bật, không có policy → anon/authenticated không đọc được; chỉ khoá máy chủ (service role) đọc/ghi.
-- Đặt/đổi khoá: Admin → Khoá trang (không ghi khoá vào file này vì repo công khai).
create table if not exists public.site_lock (
  id int primary key default 1 check (id = 1),
  password_hash text not null,
  salt text not null,
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.site_lock enable row level security;
revoke all on public.site_lock from anon, authenticated;
