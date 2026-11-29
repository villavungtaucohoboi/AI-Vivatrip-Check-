-- MỞ LẠI như trước 0036 (chỉ dùng khi có chức năng Admin bị lỗi do khoá ghi)
do $$
declare t text;
begin
  foreach t in array array['products', 'product_images', 'hotel_rates', 'holidays', 'tours', 'tour_departures',
    'cruises', 'cruise_cabins', 'cruise_files', 'cruise_child_prices', 'cruise_images', 'availability_links', 'availability_link_regions',
    'motivation_quotes', 'motivation_messages', 'chat_settings'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists %I on public.%I', t || '_all_public', t);
    execute format('create policy %I on public.%I for all to anon, authenticated using (true) with check (true)', t || '_all_public', t);
  end loop;
end $$;
drop policy if exists "product_images_bucket_write_public" on storage.objects;
create policy "product_images_bucket_write_public" on storage.objects for insert to anon, authenticated with check (bucket_id = 'product-images');
