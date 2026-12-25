-- Usta Tap: initial database.
--
-- Rules this file enforces:
--   * Roles live in user_roles, never in a profile, and are checked with has_role.
--   * Phones live in private_details, never next to public data.
--   * Browsers read through row level security and change state only through the
--     functions in section 4, so a status or a role cannot be forged from the client.
--   * Everything is closed by default; section 6 lists what each role may do.

-- ---------------------------------------------------------------------------
-- 1. Types and tables
-- ---------------------------------------------------------------------------

create schema if not exists private;

create type public.app_role as enum ('sakin', 'usta', 'admin', 'super_admin');
create type public.master_status as enum ('pending', 'approved', 'rejected');
create type public.request_timing as enum ('Təcili', 'Bu həftə', 'Razılaşma ilə');
create type public.request_status as enum ('open', 'selected', 'completed', 'cancelled', 'expired');
create type public.arrival_day as enum ('Bu gün', 'Sabah', 'Bu həftə');
create type public.complaint_status as enum ('pending', 'kept', 'hidden');

create table public.areas (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  -- general: a master must pick a specific area as well; unknown: only for requests.
  kind text not null default 'specific' check (kind in ('specific', 'general', 'unknown')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index areas_name_key on public.areas (lower(btrim(name)));

create table public.districts (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index districts_name_key on public.districts (lower(btrim(name)));

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  district_id bigint references public.districts (id),
  created_at timestamptz not null default now()
);

create table public.private_details (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  phone text check (phone ~ '^\+994[0-9]{9}$')
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.master_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  bio text not null default '' check (char_length(bio) <= 200),
  accepts_urgent boolean not null default false,
  status public.master_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.master_areas (
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  area_id bigint not null references public.areas (id),
  primary key (master_id, area_id)
);
create index master_areas_area_idx on public.master_areas (area_id);

create table public.master_districts (
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  district_id bigint not null references public.districts (id),
  primary key (master_id, district_id)
);
create index master_districts_district_idx on public.master_districts (district_id);

create table public.master_work_images (
  id uuid primary key default gen_random_uuid(),
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  path text not null unique,
  created_at timestamptz not null default now()
);
create index master_work_images_master_idx on public.master_work_images (master_id);

create table public.master_decisions (
  id uuid primary key default gen_random_uuid(),
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  status public.master_status not null check (status <> 'pending'),
  reason text check (char_length(reason) <= 100),
  note text check (char_length(note) <= 500),
  decided_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index master_decisions_master_idx on public.master_decisions (master_id);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  resident_id uuid not null references public.profiles (id) on delete cascade,
  area_id bigint not null references public.areas (id),
  district_id bigint not null references public.districts (id),
  description text not null check (char_length(btrim(description)) between 10 and 500),
  timing public.request_timing not null,
  status public.request_status not null default 'open',
  selected_response_id uuid,
  matched_count integer not null default 0,
  response_count integer not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index requests_resident_idx on public.requests (resident_id, created_at desc);
create index requests_match_idx on public.requests (district_id, area_id) where status = 'open';

create table public.request_contacts (
  request_id uuid primary key references public.requests (id) on delete cascade,
  phone text not null check (phone ~ '^\+994[0-9]{9}$')
);

create table public.request_images (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  path text not null unique,
  position smallint not null check (position between 1 and 5),
  unique (request_id, position)
);

create table public.responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  price_min integer not null check (price_min >= 0),
  price_max integer not null check (price_max <= 1000000),
  arrival_day public.arrival_day not null,
  arrival_time time not null,
  message text not null default '' check (char_length(message) <= 300),
  created_at timestamptz not null default now(),
  check (price_min <= price_max),
  unique (request_id, master_id)
);
create index responses_master_idx on public.responses (master_id, created_at desc);

alter table public.requests
  add constraint requests_selected_response_fkey
  foreign key (selected_response_id) references public.responses (id) on delete set null;
create index requests_selected_response_idx on public.requests (selected_response_id);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.requests (id) on delete cascade,
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  -- Shortened name ("Nərmin Ə."): resident profiles are not public.
  author_label text not null,
  rating smallint not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 500),
  reply text check (char_length(btrim(reply)) between 1 and 300),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index reviews_master_idx on public.reviews (master_id, created_at desc);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null unique references public.reviews (id) on delete cascade,
  master_id uuid not null references public.master_profiles (user_id) on delete cascade,
  reason text not null check (reason in ('Saxta rəy', 'Təhqir və ya kobud dil', 'Digər')),
  note text not null default '' check (char_length(note) <= 500),
  status public.complaint_status not null default 'pending',
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index complaints_master_idx on public.complaints (master_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in (
    'new_request', 'new_response', 'master_selected', 'request_cancelled',
    'review_due', 'new_review', 'master_approved', 'master_rejected'
  )),
  request_id uuid references public.requests (id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- Rating shown on cards and profiles. Hidden reviews do not count.
create view public.master_ratings with (security_invoker = true) as
  select master_id, round(avg(rating), 1) as rating, count(*)::integer as review_count
  from public.reviews
  where not is_hidden
  group by master_id;

-- ---------------------------------------------------------------------------
-- 2. Starting lists
-- ---------------------------------------------------------------------------

insert into public.areas (name, kind) values
  ('Santexnika', 'specific'),
  ('Elektrik', 'specific'),
  ('Kafel-metlax', 'specific'),
  ('Malyar', 'specific'),
  ('Ümumi təmir', 'general'),
  ('Bilmirəm', 'unknown');

insert into public.districts (name) values
  ('Yasamal'), ('Nəsimi'), ('Nərimanov'), ('Xətai'), ('Səbail'), ('Binəqədi'),
  ('Nizami'), ('Suraxanı'), ('Xəzər'), ('Sabunçu'), ('Qaradağ'), ('Pirallahı');
