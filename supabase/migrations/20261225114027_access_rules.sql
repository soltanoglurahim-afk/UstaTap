-- ---------------------------------------------------------------------------
-- 5. Row level security: which rows each person may see
-- ---------------------------------------------------------------------------

alter table public.areas enable row level security;
alter table public.districts enable row level security;
alter table public.profiles enable row level security;
alter table public.private_details enable row level security;
alter table public.user_roles enable row level security;
alter table public.master_profiles enable row level security;
alter table public.master_areas enable row level security;
alter table public.master_districts enable row level security;
alter table public.master_work_images enable row level security;
alter table public.master_decisions enable row level security;
alter table public.requests enable row level security;
alter table public.request_contacts enable row level security;
alter table public.request_images enable row level security;
alter table public.responses enable row level security;
alter table public.reviews enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;

create policy "anyone reads areas" on public.areas for select using (true);
create policy "admin adds areas" on public.areas for insert to authenticated
  with check ((select private.is_admin()));
create policy "admin edits areas" on public.areas for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "anyone reads districts" on public.districts for select using (true);
create policy "admin adds districts" on public.districts for insert to authenticated
  with check ((select private.is_admin()));
create policy "admin edits districts" on public.districts for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "own, approved master or admin" on public.profiles for select using (
  id = (select auth.uid()) or private.is_approved_master(id) or (select private.is_admin())
);
create policy "own district" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own or admin" on public.private_details for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "own phone" on public.private_details for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own or admin" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "own, approved or admin" on public.master_profiles for select using (
  status = 'approved' or user_id = (select auth.uid()) or (select private.is_admin())
);
create policy "own, approved or admin" on public.master_areas for select using (
  master_id = (select auth.uid())
  or private.is_approved_master(master_id)
  or (select private.is_admin())
);
create policy "own, approved or admin" on public.master_districts for select using (
  master_id = (select auth.uid())
  or private.is_approved_master(master_id)
  or (select private.is_admin())
);
create policy "own, approved or admin" on public.master_work_images for select using (
  master_id = (select auth.uid())
  or private.is_approved_master(master_id)
  or (select private.is_admin())
);
create policy "master adds own images" on public.master_work_images for insert to authenticated
  with check (
    master_id = (select auth.uid()) and split_part(path, '/', 1) = (select auth.uid())::text
  );
create policy "master removes own images" on public.master_work_images for delete to authenticated
  using (master_id = (select auth.uid()));

create policy "own or admin" on public.master_decisions for select to authenticated
  using (master_id = (select auth.uid()) or (select private.is_admin()));

create policy "owner, matching master or admin" on public.requests for select to authenticated
  using (
    resident_id = (select auth.uid())
    or (select private.is_admin())
    or private.master_sees_request(id)
  );
create policy "owner or admin" on public.request_contacts for select to authenticated
  using (private.owns_request(request_id) or (select private.is_admin()));
create policy "owner, matching master or admin" on public.request_images for select to authenticated
  using (
    private.owns_request(request_id)
    or (select private.is_admin())
    or private.master_sees_request(request_id)
  );

create policy "author, request owner or admin" on public.responses for select to authenticated
  using (
    master_id = (select auth.uid())
    or private.owns_request(request_id)
    or (select private.is_admin())
  );

create policy "visible, involved or admin" on public.reviews for select using (
  not is_hidden
  or master_id = (select auth.uid())
  or private.owns_request(request_id)
  or (select private.is_admin())
);
create policy "own or admin" on public.complaints for select to authenticated
  using (master_id = (select auth.uid()) or (select private.is_admin()));

create policy "read own" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "mark own as read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- 6. Privileges: start from nothing, then open only what the app needs
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all functions in schema public to service_role;

grant select on public.areas, public.districts, public.profiles, public.master_profiles,
  public.master_areas, public.master_districts, public.master_work_images, public.reviews,
  public.master_ratings to anon, authenticated;
grant select on public.private_details, public.user_roles, public.master_decisions, public.requests,
  public.request_contacts, public.request_images, public.responses, public.complaints,
  public.notifications to authenticated;

grant insert (name), update (name, is_active) on public.areas, public.districts to authenticated;
grant update (district_id) on public.profiles to authenticated;
grant update (phone) on public.private_details to authenticated;
grant insert (master_id, path), delete on public.master_work_images to authenticated;
grant update (read_at) on public.notifications to authenticated;

grant execute on function
  public.has_role(uuid, public.app_role),
  public.create_request(bigint, bigint, text, public.request_timing, text, text[]),
  public.submit_response(uuid, integer, integer, public.arrival_day, time, text),
  public.select_master(uuid),
  public.complete_request(uuid),
  public.cancel_request(uuid),
  public.get_request_contact(uuid),
  public.submit_review(uuid, integer, text),
  public.reply_to_review(uuid, text),
  public.report_review(uuid, text, text),
  public.save_master_profile(text, boolean, bigint[], bigint[]),
  public.decide_master(uuid, public.master_status, text, text),
  public.resolve_complaint(uuid, public.complaint_status),
  public.list_admins(),
  public.grant_admin(text),
  public.revoke_admin(uuid),
  public.consume_ai_quota(),
  private.create_request(bigint, bigint, text, public.request_timing, text, text[]),
  private.submit_response(uuid, integer, integer, public.arrival_day, time, text),
  private.select_master(uuid),
  private.complete_request(uuid),
  private.cancel_request(uuid),
  private.get_request_contact(uuid),
  private.submit_review(uuid, integer, text),
  private.reply_to_review(uuid, text),
  private.report_review(uuid, text, text),
  private.save_master_profile(text, boolean, bigint[], bigint[]),
  private.decide_master(uuid, public.master_status, text, text),
  private.resolve_complaint(uuid, public.complaint_status),
  private.list_admins(),
  private.grant_admin(text),
  private.revoke_admin(uuid),
  private.consume_ai_quota()
to authenticated;

-- The policies above run these as the visitor.
grant usage on schema private to anon, authenticated;
grant execute on function
  private.has_role(uuid, public.app_role),
  private.is_admin(),
  private.is_approved_master(uuid),
  private.owns_request(uuid),
  private.master_sees_request(uuid)
to anon, authenticated;
