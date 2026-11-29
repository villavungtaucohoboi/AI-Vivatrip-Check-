-- Đo dung lượng đang dùng để cảnh báo trước khi hết hạn mức gói Supabase Free (DB 500 MB, kho file 1 GB).
-- Chỉ service_role (server) gọi được.
create or replace function public.usage_stats()
returns jsonb
language sql
security definer
set search_path = public, storage, pg_catalog
as $$
  select jsonb_build_object(
    'db_bytes', pg_database_size(current_database()),
    'storage_bytes', coalesce((select sum((metadata->>'size')::bigint) from storage.objects), 0),
    'buckets', coalesce((
      select jsonb_object_agg(bucket_id, b) from (
        select bucket_id, sum((metadata->>'size')::bigint) b from storage.objects group by bucket_id
      ) x
    ), '{}'::jsonb)
  );
$$;
revoke all on function public.usage_stats() from public, anon, authenticated;
grant execute on function public.usage_stats() to service_role;
