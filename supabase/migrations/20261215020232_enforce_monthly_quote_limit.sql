begin;

-- Count creations even when a contractor later deletes the draft or profile.
create table public.monthly_quote_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  month_start date not null,
  quotes_created integer not null check (quotes_created > 0),
  primary key (user_id, month_start)
);

alter table public.monthly_quote_usage enable row level security;
revoke all on public.monthly_quote_usage from public, anon, authenticated;
grant select on public.monthly_quote_usage to authenticated;
grant all on public.monthly_quote_usage to service_role;
create policy read_own_usage on public.monthly_quote_usage for select to authenticated
  using (user_id = (select auth.uid()));

-- Block inserts until the counters and trigger agree on the backfill boundary.
lock table public.quotes in share row exclusive mode;
insert into public.monthly_quote_usage (user_id, month_start, quotes_created)
select user_id, date_trunc('month', created_at at time zone 'UTC')::date, count(*)
from public.quotes group by 1, 2;

create function public.count_quote_creation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  used integer;
begin
  insert into public.monthly_quote_usage as usage (user_id, month_start, quotes_created)
  values (new.user_id, date_trunc('month', new.created_at at time zone 'UTC')::date, 1)
  on conflict (user_id, month_start) do update
    set quotes_created = usage.quotes_created + 1
  returning quotes_created into used;

  if used > 3 and exists (
    select 1 from public.profiles where id = new.user_id and plan_tier = 'free'
  ) then
    raise exception using errcode = 'P0001', message = 'Monthly free quote limit reached';
  end if;
  return new;
end;
$$;
revoke all on function public.count_quote_creation() from public, anon, authenticated;
create trigger count_quote_creation after insert on public.quotes
  for each row execute function public.count_quote_creation();

commit;
