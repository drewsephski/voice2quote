create type public.plan_tier as enum ('free', 'pro');
create type public.quote_status as enum ('draft', 'sent', 'viewed', 'approved', 'paid');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  business_name text not null,
  phone text not null,
  email text not null,
  logo_url text,
  default_tax_rate numeric(7,4) not null default 0 check (default_tax_rate between 0 and 100),
  default_deposit_percent numeric(7,4) not null default 25 check (default_deposit_percent between 0 and 100),
  stripe_account_id text unique,
  stripe_onboarding_complete boolean not null default false,
  plan_tier public.plan_tier not null default 'free',
  created_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  public_slug text not null unique default ('q_' || replace(gen_random_uuid()::text, '-', '')),
  client_name text not null,
  client_phone text,
  job_title text not null,
  job_summary text not null,
  status public.quote_status not null default 'draft',
  subtotal numeric(14,2) not null check (subtotal >= 0 and subtotal <> 'NaN'),
  tax_rate numeric(7,4) not null default 0 check (tax_rate between 0 and 100),
  tax_amount numeric(14,2) not null check (tax_amount >= 0 and tax_amount <> 'NaN'),
  total numeric(14,2) not null check (total >= 0 and total <> 'NaN'),
  deposit_percent numeric(7,4) not null check (deposit_percent between 0 and 100),
  deposit_amount numeric(14,2) not null check (deposit_amount between 0 and total),
  raw_transcript text,
  client_signature_data text,
  approved_at timestamptz,
  paid_at timestamptz,
  stripe_payment_intent_id text unique,
  created_at timestamptz not null default now()
);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  description text not null,
  quantity numeric(12,4) not null default 1 check (quantity > 0 and quantity <> 'NaN'),
  unit_price numeric(14,2) not null check (unit_price >= 0 and unit_price <> 'NaN'),
  line_total numeric(14,2) generated always as (round(quantity * unit_price, 2)) stored not null,
  sort_order integer not null check (sort_order >= 0)
);

create index quotes_user_created_idx on public.quotes (user_id, created_at desc);
create index quote_items_quote_sort_idx on public.quote_items (quote_id, sort_order);

alter table public.profiles enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;

-- Public quote links will be resolved on the server. The slug grants no table access.
revoke all on public.profiles, public.quotes, public.quote_items from public, anon, authenticated;
grant select, delete on public.profiles, public.quotes, public.quote_items to authenticated;
grant all on public.profiles, public.quotes, public.quote_items to service_role;

-- Billing, payment destinations, signatures and lifecycle transitions are server-managed.
grant insert (id, business_name, phone, email, logo_url, default_tax_rate, default_deposit_percent),
      update (business_name, phone, email, logo_url, default_tax_rate, default_deposit_percent)
  on public.profiles to authenticated;

grant insert (user_id, client_name, client_phone, job_title, job_summary, subtotal, tax_rate,
              tax_amount, total, deposit_percent, deposit_amount, raw_transcript),
      update (client_name, client_phone, job_title, job_summary, subtotal, tax_rate,
              tax_amount, total, deposit_percent, deposit_amount)
  on public.quotes to authenticated;

grant insert (quote_id, description, quantity, unit_price, sort_order),
      update (description, quantity, unit_price, sort_order)
  on public.quote_items to authenticated;

-- For ALL policies, PostgreSQL also uses USING as WITH CHECK for new row values.
create policy own_profile on public.profiles for all to authenticated
  using (id = (select auth.uid()));

create policy own_quotes on public.quotes for all to authenticated
  using (user_id = (select auth.uid()));

create policy own_quote_items on public.quote_items for all to authenticated
  using (quote_id in (select id from public.quotes where user_id = (select auth.uid())));

-- Logos appear on public estimates. Each contractor manages only their own folder.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('contractor-logos', 'contractor-logos', true, array['image/png', 'image/jpeg', 'image/webp']);

create policy own_contractor_logos on storage.objects for all to authenticated
  using (
    bucket_id = 'contractor-logos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
