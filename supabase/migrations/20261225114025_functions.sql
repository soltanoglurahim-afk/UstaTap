-- ---------------------------------------------------------------------------
-- 3. Internal helpers (the private schema is not reachable through the API)
-- ---------------------------------------------------------------------------

create function private.has_role(_user_id uuid, _role public.app_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('admin', 'super_admin')
  );
$$;

create function private.is_approved_master(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.master_profiles where user_id = p_user and status = 'approved'
  );
$$;

create function private.owns_request(p_request uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.requests where id = p_request and resident_id = (select auth.uid())
  );
$$;

-- "Bilmirəm" requests go to every approved master who serves the district.
create function private.master_matches(p_master uuid, p_area bigint, p_district bigint)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.master_profiles m
    join public.master_districts d on d.master_id = m.user_id and d.district_id = p_district
    where m.user_id = p_master
      and m.status = 'approved'
      and (
        exists (select 1 from public.areas a where a.id = p_area and a.kind = 'unknown')
        or exists (
          select 1 from public.master_areas ma where ma.master_id = p_master and ma.area_id = p_area
        )
      )
  );
$$;

create function private.master_sees_request(p_request uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.requests r
    where r.id = p_request
      and (
        (
          r.status = 'open' and r.expires_at > now()
          and private.master_matches((select auth.uid()), r.area_id, r.district_id)
        )
        or exists (
          select 1 from public.responses s
          where s.request_id = r.id and s.master_id = (select auth.uid())
        )
      )
  );
$$;

create function private.normalize_phone(p_phone text) returns text
language sql immutable set search_path = '' as $$
  select '+' || nullif(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), '');
$$;

create function private.require_user() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Daxil olun.' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

create function private.require_admin() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'Bu əməliyyat yalnız admin üçündür.' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

-- Creates the profile when someone signs up. The role comes from the sign-up form and can only
-- be sakin or usta; admin roles are granted separately.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role text := v_meta ->> 'role';
begin
  if v_role is null or v_role not in ('sakin', 'usta') then
    return new;
  end if;

  insert into public.profiles (id, full_name, district_id)
  values (new.id, btrim(v_meta ->> 'full_name'), (v_meta ->> 'district_id')::bigint);
  insert into public.user_roles (user_id, role) values (new.id, v_role::public.app_role);
  insert into public.private_details (user_id, phone)
  values (new.id, private.normalize_phone(v_meta ->> 'phone'));

  if v_role = 'usta' then
    insert into public.master_profiles (user_id) values (new.id);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.limit_work_images() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.master_work_images where master_id = new.master_id) >= 10 then
    raise exception 'Ən çox 10 iş şəkli əlavə etmək olar.';
  end if;
  return new;
end;
$$;

create trigger limit_work_images
  before insert on public.master_work_images
  for each row execute function private.limit_work_images();

create function private.expire_requests() returns void
language sql security definer set search_path = '' as $$
  update public.requests set status = 'expired' where status = 'open' and expires_at <= now();
$$;

-- ---------------------------------------------------------------------------
-- 4. Actions the app may call. The checked code sits in private; public only forwards to it.
-- ---------------------------------------------------------------------------

create function private.create_request(
  p_area_id bigint,
  p_district_id bigint,
  p_description text,
  p_timing public.request_timing,
  p_phone text,
  p_image_paths text[] default '{}'
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_id uuid;
  v_matched integer;
begin
  -- Locking the profile makes the open-request limit hold for parallel calls too.
  perform 1 from public.profiles where id = v_user for update;
  if not private.has_role(v_user, 'sakin') then
    raise exception 'Müraciəti yalnız sakin yarada bilər.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.areas where id = p_area_id and is_active) then
    raise exception 'Sahəni seçin.';
  end if;
  if not exists (select 1 from public.districts where id = p_district_id and is_active) then
    raise exception 'Rayonu seçin.';
  end if;
  if coalesce(cardinality(p_image_paths), 0) > 5 then
    raise exception 'Ən çox 5 şəkil əlavə etmək olar.';
  end if;
  if exists (
    select 1 from unnest(p_image_paths) as path
    where path is null or split_part(path, '/', 1) <> v_user::text
  ) then
    raise exception 'Şəkil sizə aid deyil.' using errcode = '42501';
  end if;
  if (
    select count(*) from public.requests
    where resident_id = v_user and status = 'open' and expires_at > now()
  ) >= 5 then
    raise exception 'Eyni vaxtda ən çox 5 açıq müraciətiniz ola bilər.';
  end if;

  insert into public.requests (resident_id, area_id, district_id, description, timing)
  values (v_user, p_area_id, p_district_id, btrim(p_description), p_timing)
  returning id into v_id;

  insert into public.request_contacts (request_id, phone)
  values (v_id, private.normalize_phone(p_phone));

  insert into public.request_images (request_id, path, position)
  select v_id, path, ordinality from unnest(p_image_paths) with ordinality as t (path, ordinality);

  insert into public.notifications (user_id, kind, request_id)
  select m.user_id, 'new_request', v_id
  from public.master_profiles m
  where private.master_matches(m.user_id, p_area_id, p_district_id);
  get diagnostics v_matched = row_count;

  update public.requests set matched_count = v_matched where id = v_id;
  return v_id;
end;
$$;

create function private.submit_response(
  p_request_id uuid,
  p_price_min integer,
  p_price_max integer,
  p_arrival_day public.arrival_day,
  p_arrival_time time,
  p_message text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_request public.requests;
  v_id uuid;
begin
  select * into v_request from public.requests where id = p_request_id for update;
  if not found
    or v_request.status <> 'open'
    or v_request.expires_at <= now()
    or not private.master_matches(v_user, v_request.area_id, v_request.district_id)
  then
    raise exception 'Bu müraciətə cavab vermək olmur.' using errcode = '42501';
  end if;

  insert into public.responses
    (request_id, master_id, price_min, price_max, arrival_day, arrival_time, message)
  values
    (p_request_id, v_user, p_price_min, p_price_max, p_arrival_day, p_arrival_time,
     btrim(coalesce(p_message, '')))
  returning id into v_id;

  update public.requests set response_count = response_count + 1 where id = p_request_id;
  insert into public.notifications (user_id, kind, request_id)
  values (v_request.resident_id, 'new_response', p_request_id);
  return v_id;
end;
$$;

create function private.select_master(p_response_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_request_id uuid;
  v_master uuid;
begin
  select request_id, master_id into v_request_id, v_master
  from public.responses where id = p_response_id;

  update public.requests
  set status = 'selected', selected_response_id = p_response_id
  where id = v_request_id and resident_id = v_user and status = 'open' and expires_at > now();
  if not found then
    raise exception 'Bu müraciət üçün usta seçmək olmur.' using errcode = '42501';
  end if;

  insert into public.notifications (user_id, kind, request_id)
  values (v_master, 'master_selected', v_request_id);
end;
$$;

create function private.complete_request(p_request_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
begin
  update public.requests set status = 'completed'
  where id = p_request_id and resident_id = v_user and status = 'selected';
  if not found then
    raise exception 'Bu müraciəti tamamlamaq olmur.' using errcode = '42501';
  end if;
  insert into public.notifications (user_id, kind, request_id)
  values (v_user, 'review_due', p_request_id);
end;
$$;

create function private.cancel_request(p_request_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_response uuid;
begin
  update public.requests set status = 'cancelled'
  where id = p_request_id and resident_id = v_user and status in ('open', 'selected')
  returning selected_response_id into v_response;
  if not found then
    raise exception 'Bu müraciəti ləğv etmək olmur.' using errcode = '42501';
  end if;
  insert into public.notifications (user_id, kind, request_id)
  select master_id, 'request_cancelled', p_request_id
  from public.responses where id = v_response;
end;
$$;

-- Opens the other side's phone only after a master has been selected.
create function private.get_request_contact(p_request_id uuid)
returns table (full_name text, phone text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
begin
  return query
    select p.full_name,
           case when r.resident_id = v_user then d.phone else c.phone end
    from public.requests r
    join public.responses s on s.id = r.selected_response_id
    join public.request_contacts c on c.request_id = r.id
    join public.profiles p
      on p.id = case when r.resident_id = v_user then s.master_id else r.resident_id end
    join public.private_details d on d.user_id = p.id
    where r.id = p_request_id
      and r.status in ('selected', 'completed')
      and v_user in (r.resident_id, s.master_id);
end;
$$;

create function private.submit_review(p_request_id uuid, p_rating integer, p_body text default '')
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_master uuid;
  v_label text;
  v_id uuid;
begin
  select s.master_id,
         split_part(p.full_name, ' ', 1)
           || coalesce(' ' || nullif(left(split_part(p.full_name, ' ', 2), 1), '') || '.', '')
  into v_master, v_label
  from public.requests r
  join public.responses s on s.id = r.selected_response_id
  join public.profiles p on p.id = r.resident_id
  where r.id = p_request_id and r.resident_id = v_user and r.status = 'completed';
  if not found then
    raise exception 'Rəy yalnız tamamlanmış iş üçün yazılır.' using errcode = '42501';
  end if;

  insert into public.reviews (request_id, master_id, author_label, rating, body)
  values (p_request_id, v_master, v_label, p_rating, btrim(coalesce(p_body, '')))
  returning id into v_id;
  insert into public.notifications (user_id, kind, request_id)
  values (v_master, 'new_review', p_request_id);
  return v_id;
end;
$$;

create function private.reply_to_review(p_review_id uuid, p_reply text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.reviews set reply = btrim(p_reply)
  where id = p_review_id and master_id = private.require_user() and reply is null;
  if not found then
    raise exception 'Bu rəyə cavab yazmaq olmur.' using errcode = '42501';
  end if;
end;
$$;

create function private.report_review(p_review_id uuid, p_reason text, p_note text default '')
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
begin
  if not exists (select 1 from public.reviews where id = p_review_id and master_id = v_user) then
    raise exception 'Yalnız öz profilinizdəki rəyi şikayət edə bilərsiniz.' using errcode = '42501';
  end if;
  insert into public.complaints (review_id, master_id, reason, note)
  values (p_review_id, v_user, p_reason, btrim(coalesce(p_note, '')));
end;
$$;

create function private.save_master_profile(
  p_bio text,
  p_accepts_urgent boolean,
  p_area_ids bigint[],
  p_district_ids bigint[]
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
begin
  -- A rejected master who edits the profile goes back to the admin's queue.
  update public.master_profiles
  set bio = btrim(coalesce(p_bio, '')),
      accepts_urgent = coalesce(p_accepts_urgent, false),
      status = case when status = 'rejected' then 'pending' else status end
  where user_id = v_user;
  if not found then
    raise exception 'Bu bölmə yalnız usta üçündür.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.areas where id = any (p_area_ids) and kind = 'specific'
  ) then
    raise exception 'Ən azı bir konkret sahə seçin.';
  end if;
  if exists (select 1 from public.areas where id = any (p_area_ids) and kind = 'unknown') then
    raise exception 'Bu sahəni seçmək olmur.';
  end if;
  if coalesce(cardinality(p_district_ids), 0) = 0 then
    raise exception 'Ən azı bir xidmət rayonu seçin.';
  end if;

  delete from public.master_areas where master_id = v_user;
  insert into public.master_areas (master_id, area_id)
  select distinct v_user, id from unnest(p_area_ids) as id;
  delete from public.master_districts where master_id = v_user;
  insert into public.master_districts (master_id, district_id)
  select distinct v_user, id from unnest(p_district_ids) as id;
end;
$$;

create function private.decide_master(
  p_master_id uuid,
  p_status public.master_status,
  p_reason text default null,
  p_note text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_admin uuid := private.require_admin();
begin
  if p_status = 'pending' then
    raise exception 'Təsdiq və ya rədd seçin.';
  end if;
  update public.master_profiles set status = p_status where user_id = p_master_id;
  if not found then
    raise exception 'Usta tapılmadı.';
  end if;
  insert into public.master_decisions (master_id, status, reason, note, decided_by)
  values (p_master_id, p_status, p_reason, p_note, v_admin);
  insert into public.notifications (user_id, kind)
  values (
    p_master_id,
    case when p_status = 'approved' then 'master_approved' else 'master_rejected' end
  );
end;
$$;

create function private.resolve_complaint(p_complaint_id uuid, p_status public.complaint_status)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_admin uuid := private.require_admin();
  v_review uuid;
begin
  if p_status = 'pending' then
    raise exception 'Saxlamaq və ya gizlətmək seçin.';
  end if;
  update public.complaints
  set status = p_status, decided_by = v_admin, decided_at = now()
  where id = p_complaint_id
  returning review_id into v_review;
  if not found then
    raise exception 'Şikayət tapılmadı.';
  end if;
  update public.reviews set is_hidden = (p_status = 'hidden') where id = v_review;
end;
$$;

create function private.list_admins()
returns table (user_id uuid, email text, role public.app_role, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_admin();
  return query
    select r.user_id, u.email::text, r.role, r.created_at
    from public.user_roles r join auth.users u on u.id = r.user_id
    where r.role in ('admin', 'super_admin')
    order by r.created_at;
end;
$$;

-- Only a super_admin hands out or takes back the admin role. Nobody gets super_admin from the app.
create function private.grant_admin(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_target uuid;
begin
  if not private.has_role(v_user, 'super_admin') then
    raise exception 'Bu əməliyyat yalnız super admin üçündür.' using errcode = '42501';
  end if;
  select id into v_target from auth.users
  where lower(email) = lower(btrim(p_email)) and email_confirmed_at is not null;
  if not found then
    raise exception 'Bu e-poçtla təsdiqlənmiş hesab yoxdur.';
  end if;
  insert into public.user_roles (user_id, role, granted_by) values (v_target, 'admin', v_user)
  on conflict do nothing;
end;
$$;

create function private.revoke_admin(p_user_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role(private.require_user(), 'super_admin') then
    raise exception 'Bu əməliyyat yalnız super admin üçündür.' using errcode = '42501';
  end if;
  delete from public.user_roles where user_id = p_user_id and role = 'admin';
  if not found then
    raise exception 'Admin tapılmadı.';
  end if;
end;
$$;

-- Counts AI calls so one account cannot run up the bill: 20 a day.
create table private.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  calls integer not null default 1,
  primary key (user_id, day)
);
alter table private.ai_usage enable row level security;

create function private.consume_ai_quota() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_calls integer;
begin
  insert into private.ai_usage as u (user_id) values (private.require_user())
  on conflict (user_id, day) do update set calls = u.calls + 1
  returning calls into v_calls;
  return v_calls <= 20;
end;
$$;

create function public.create_request(p_area_id bigint, p_district_id bigint, p_description text, p_timing public.request_timing, p_phone text, p_image_paths text[] default '{}') returns uuid
language sql security invoker set search_path = '' as $$
  select private.create_request(p_area_id, p_district_id, p_description, p_timing, p_phone, p_image_paths);
$$;

create function public.submit_response(p_request_id uuid, p_price_min integer, p_price_max integer, p_arrival_day public.arrival_day, p_arrival_time time, p_message text default '') returns uuid
language sql security invoker set search_path = '' as $$
  select private.submit_response(p_request_id, p_price_min, p_price_max, p_arrival_day, p_arrival_time, p_message);
$$;

create function public.select_master(p_response_id uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.select_master(p_response_id);
$$;

create function public.complete_request(p_request_id uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.complete_request(p_request_id);
$$;

create function public.cancel_request(p_request_id uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.cancel_request(p_request_id);
$$;

create function public.get_request_contact(p_request_id uuid) returns table (full_name text, phone text)
language sql stable security invoker set search_path = '' as $$
  select * from private.get_request_contact(p_request_id);
$$;

create function public.submit_review(p_request_id uuid, p_rating integer, p_body text default '') returns uuid
language sql security invoker set search_path = '' as $$
  select private.submit_review(p_request_id, p_rating, p_body);
$$;

create function public.reply_to_review(p_review_id uuid, p_reply text) returns void
language sql security invoker set search_path = '' as $$
  select private.reply_to_review(p_review_id, p_reply);
$$;

create function public.report_review(p_review_id uuid, p_reason text, p_note text default '') returns void
language sql security invoker set search_path = '' as $$
  select private.report_review(p_review_id, p_reason, p_note);
$$;

create function public.save_master_profile(p_bio text, p_accepts_urgent boolean, p_area_ids bigint[], p_district_ids bigint[]) returns void
language sql security invoker set search_path = '' as $$
  select private.save_master_profile(p_bio, p_accepts_urgent, p_area_ids, p_district_ids);
$$;

create function public.decide_master(p_master_id uuid, p_status public.master_status, p_reason text default null, p_note text default null) returns void
language sql security invoker set search_path = '' as $$
  select private.decide_master(p_master_id, p_status, p_reason, p_note);
$$;

create function public.resolve_complaint(p_complaint_id uuid, p_status public.complaint_status) returns void
language sql security invoker set search_path = '' as $$
  select private.resolve_complaint(p_complaint_id, p_status);
$$;

create function public.list_admins() returns table (user_id uuid, email text, role public.app_role, created_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.list_admins();
$$;

create function public.grant_admin(p_email text) returns void
language sql security invoker set search_path = '' as $$
  select private.grant_admin(p_email);
$$;

create function public.revoke_admin(p_user_id uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.revoke_admin(p_user_id);
$$;

create function public.consume_ai_quota() returns boolean
language sql security invoker set search_path = '' as $$
  select private.consume_ai_quota();
$$;

-- For the app. Row level security limits it to the caller's own roles, or any role for admins.
create function public.has_role(_user_id uuid, _role public.app_role) returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;
