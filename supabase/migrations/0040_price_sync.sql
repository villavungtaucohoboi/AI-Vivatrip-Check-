-- 0040: ĐỒNG BỘ BẢNG GIÁ TỪ LINK GOOGLE SHEET CỦA ĐỐI TÁC (trang /admin/gia-doi-tac)
--  price_sources  : mỗi link bảng giá của đối tác (khách sạn hoặc tour)
--  price_tabs     : khách sạn nào nằm ở tab nào + BẢN CHỤP bảng giá ứng với giá đang lưu (để lần sau so từng ô)
--  price_sync_log : giá TRƯỚC khi áp dụng → nút Hoàn tác
-- Là dữ liệu nội bộ → bật RLS, KHÔNG tạo policy: chỉ máy chủ (service role) đọc/ghi.
create table if not exists public.price_sources (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('hotel','tour')),
  partner text not null,
  label text,
  url text not null,
  sheet_id text not null,
  last_checked_at timestamptz,
  last_applied_at timestamptz,
  last_result jsonb,
  created_at timestamptz not null default now(),
  unique (kind, sheet_id)
);
create table if not exists public.price_tabs (
  product_id uuid primary key references public.products(id) on delete cascade,
  source_id uuid not null references public.price_sources(id) on delete cascade,
  gid text not null,
  tab_name text,
  snapshot jsonb,
  hash text,
  checked_at timestamptz,
  applied_at timestamptz
);
create index if not exists price_tabs_source_idx on public.price_tabs(source_id);
create table if not exists public.price_sync_log (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.price_sources(id) on delete set null,
  kind text not null,
  target_id uuid not null,
  target_name text,
  summary text,
  before jsonb not null,
  created_at timestamptz not null default now(),
  undone_at timestamptz
);
create index if not exists price_sync_log_time_idx on public.price_sync_log(created_at desc);
alter table public.price_sources enable row level security;
alter table public.price_tabs enable row level security;
alter table public.price_sync_log enable row level security;
