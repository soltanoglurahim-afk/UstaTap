-- List of sign-up e-mails for admins. auth.users stays the source; triggers keep this copy current.
-- Passwords are never stored here.
create table public.email_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  is_gmail boolean not null
    generated always as (lower(email) like '%@gmail.com' or lower(email) like '%@googlemail.com') stored,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create index email_accounts_created_at_idx on public.email_accounts (created_at desc);

alter table public.email_accounts enable row level security;

create policy "admin reads" on public.email_accounts for select to authenticated
  using ((select private.is_admin()));

revoke all on public.email_accounts from anon, authenticated;
grant select on public.email_accounts to authenticated;
grant all on public.email_accounts to service_role;

create function private.sync_email_account() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or new.email = '' then
    delete from public.email_accounts where user_id = new.id;
    return new;
  end if;

  insert into public.email_accounts (user_id, email, confirmed_at, created_at)
  values (new.id, new.email, new.email_confirmed_at, coalesce(new.created_at, now()))
  on conflict (user_id) do update
    set email = excluded.email, confirmed_at = excluded.confirmed_at;
  return new;
end;
$$;

revoke all on function private.sync_email_account() from public, anon, authenticated;

create trigger on_auth_user_email_added
  after insert on auth.users
  for each row execute function private.sync_email_account();

create trigger on_auth_user_email_changed
  after update of email, email_confirmed_at on auth.users
  for each row execute function private.sync_email_account();

insert into public.email_accounts (user_id, email, confirmed_at, created_at)
select id, email, email_confirmed_at, coalesce(created_at, now())
from auth.users
where email <> ''
on conflict (user_id) do nothing;
