-- 0036 (30/11/2026): KHOÁ GHI CÔNG KHAI.
-- Trước đây (0003, 0011, 0013, 0016, 0022, 0023, 0030) mở "for all to anon" → ai có anon key (nằm sẵn trong trang web)
-- cũng sửa / xoá được sản phẩm, giá, tour, du thuyền. Từ nay: anon CHỈ ĐỌC; mọi thao tác ghi đi qua API Admin
-- (máy chủ dùng SUPABASE_SERVICE_ROLE_KEY, middleware kiểm tra đăng nhập Admin).
-- KHÔNG đụng: chat nội bộ (team_chat_messages), quỹ ngày lễ (holiday_fund_*), bảng lương (đã khoá từ trước), báo giá.
-- Chạy được nhiều lần (idempotent).
do $$
declare
  r record;
  t text;
begin
  foreach t in array array[
    'products', 'product_images', 'hotel_rates', 'holidays',
    'tours', 'tour_departures',
    'cruises', 'cruise_cabins', 'cruise_files', 'cruise_child_prices', 'cruise_images',
    'availability_links', 'availability_link_regions',
    'motivation_quotes', 'motivation_messages', 'chat_settings'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    -- bỏ mọi chính sách cho phép ghi (insert / update / delete / all)
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t and cmd <> 'SELECT' loop
      execute format('drop policy %I on public.%I', r.policyname, t);
    end loop;
    -- giữ quyền đọc công khai (trang tìm kiếm / chi tiết đọc trực tiếp)
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = t and cmd = 'SELECT') then
      execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_read_public', t);
    end if;
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- Kho ảnh product-images: chỉ đọc công khai; tải lên qua vé máy chủ cấp (/api/admin/storage/sign)
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and cmd <> 'SELECT'
      and (coalesce(qual, '') || coalesce(with_check, '')) like '%product-images%'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

-- Kiểm tra: mỗi bảng trên chỉ còn dòng cmd = SELECT
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('products', 'product_images', 'hotel_rates', 'holidays', 'tours', 'tour_departures',
  'cruises', 'cruise_cabins', 'cruise_files', 'cruise_child_prices', 'cruise_images', 'availability_links', 'availability_link_regions',
  'motivation_quotes', 'motivation_messages', 'chat_settings')
order by tablename;
