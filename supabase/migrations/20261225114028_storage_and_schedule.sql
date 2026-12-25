-- ---------------------------------------------------------------------------
-- 7. Image storage. Every file sits in a folder named after its owner's id.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('work-images', 'work-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('request-images', 'request-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create function private.can_see_request_image(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.request_images i
    where i.path = p_path and private.master_sees_request(i.request_id)
  );
$$;
revoke all on function private.can_see_request_image(text) from public;
grant execute on function private.can_see_request_image(text) to authenticated;

create policy "usta-tap: upload to own folder" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('work-images', 'request-images')
    and split_part(name, '/', 1) = (select auth.uid())::text
  );
create policy "usta-tap: read own or matching" on storage.objects for select to authenticated
  using (
    bucket_id in ('work-images', 'request-images')
    and (
      split_part(name, '/', 1) = (select auth.uid())::text
      or (bucket_id = 'request-images' and private.can_see_request_image(name))
    )
  );
create policy "usta-tap: delete own files" on storage.objects for delete to authenticated
  using (
    bucket_id in ('work-images', 'request-images')
    and split_part(name, '/', 1) = (select auth.uid())::text
  );

-- ---------------------------------------------------------------------------
-- 8. Mark week-old open requests as expired once an hour, where pg_cron exists.
--    Until it runs they are already hidden from masters by expires_at.
-- ---------------------------------------------------------------------------

do $do$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule(
      'usta-tap-expire-requests', '7 * * * *', 'select private.expire_requests()'
    );
  end if;
end;
$do$;
