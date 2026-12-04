begin;

create type public.shipment_stage as enum (
  'pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'
);

create table public.users (
  id uuid primary key references auth.users (id),
  name text not null,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'support', 'super_admin')),
  balance numeric(14, 2) not null default 0 check (balance >= 0),
  status text not null default 'active' check (status in ('active', 'inactive')),
  must_change_password boolean not null default true,
  deleted_at timestamptz
);

create table public.signup_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  message text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  user_id uuid not null references public.users (id),
  sender_name text not null,
  sender_phone text not null,
  sender_address text not null,
  receiver_name text not null,
  receiver_phone text not null,
  receiver_address text not null,
  items text not null,
  weight numeric not null check (weight > 0),
  declared_value numeric(14, 2) not null check (declared_value >= 0),
  origin text not null,
  destination text not null,
  fee numeric(14, 2) not null check (fee >= 0),
  image_url text,
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  unique (id, user_id)
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null unique,
  user_id uuid not null references public.users (id),
  tracking_number text not null unique,
  origin text not null,
  destination text not null,
  current_location text not null,
  status public.shipment_stage not null default 'pending',
  eta timestamptz,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (receipt_id, user_id) references public.receipts (id, user_id)
);

create table public.shipment_updates (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments (id),
  stage public.shipment_stage not null,
  location text not null,
  note text,
  created_by uuid references public.users (id),
  created_at timestamptz not null default now()
);

create table public.topups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id),
  amount numeric(14, 2) not null check (amount > 0),
  method text not null check (method in ('local', 'crypto')),
  reference text,
  tx_hash text,
  proof_image text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'expired')),
  created_at timestamptz not null default now()
);

create table public.balance_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id),
  amount numeric(14, 2) not null,
  type text not null check (type in ('topup', 'shipment_fee', 'admin_credit', 'admin_debit', 'refund')),
  note text,
  related_id uuid,
  created_by uuid references public.users (id),
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null
);

insert into public.settings (key, value) values ('shipping_fee', '10000');

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.users (id),
  action text not null,
  target_type text not null,
  target_id text not null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  severity text not null check (severity in ('high', 'medium', 'low')),
  target_type text not null,
  target_id text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  resolved_by uuid references public.users (id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index alerts_one_open_per_target
  on public.alerts (type, target_type, target_id) where status = 'open';

create table public.activity_events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  actor_id uuid references public.users (id),
  summary text not null,
  ref text,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.signup_requests enable row level security;
alter table public.receipts enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_updates enable row level security;
alter table public.topups enable row level security;
alter table public.balance_transactions enable row level security;
alter table public.settings enable row level security;
alter table public.audit_log enable row level security;
alter table public.alerts enable row level security;
alter table public.activity_events enable row level security;

-- Override Supabase default grants. Mutations go through server flows.
revoke all on table public.users, public.signup_requests, public.receipts,
  public.shipments, public.shipment_updates, public.topups,
  public.balance_transactions, public.settings, public.audit_log,
  public.alerts, public.activity_events from public, anon, authenticated, service_role;

grant select, insert, update on table public.users, public.signup_requests,
  public.receipts, public.shipments, public.topups, public.settings, public.alerts
  to service_role;
grant select, insert on table public.shipment_updates, public.balance_transactions,
  public.audit_log, public.activity_events to service_role;

grant select on table public.users, public.receipts, public.shipments,
  public.shipment_updates, public.topups, public.balance_transactions to authenticated;

create policy users_read_own on public.users for select to authenticated
  using (id = (select auth.uid()) and deleted_at is null);
create policy receipts_read_own on public.receipts for select to authenticated
  using (user_id = (select auth.uid()) and voided_at is null);
create policy shipments_read_own on public.shipments for select to authenticated
  using (user_id = (select auth.uid()) and deleted_at is null);
create policy shipment_updates_read_own on public.shipment_updates for select to authenticated
  using (exists (
    select 1 from public.shipments
    where shipments.id = shipment_updates.shipment_id
      and shipments.user_id = (select auth.uid())
      and shipments.deleted_at is null
  ));
create policy topups_read_own on public.topups for select to authenticated
  using (user_id = (select auth.uid()));
create policy balance_transactions_read_own on public.balance_transactions for select to authenticated
  using (user_id = (select auth.uid()));

commit;
