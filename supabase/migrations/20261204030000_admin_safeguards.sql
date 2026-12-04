begin;

create function private.reject_atlas_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_log is append-only' using errcode = '55000';
end;
$$;

create trigger audit_log_append_only
  before update or delete or truncate on public.audit_log
  for each statement execute function private.reject_atlas_audit_mutation();

alter table public.balance_transactions add constraint balance_transaction_required_note
  check (type not in ('admin_credit', 'admin_debit', 'refund') or (note is not null and btrim(note) <> ''))
  not valid;

create or replace function private.provision_atlas_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  provisioning jsonb := new.raw_app_meta_data -> 'atlas_provisioning';
  administrator uuid;
  starting_balance numeric(14, 2);
  credit_note text;
  account_profile public.users;
begin
  if provisioning is null then
    return new;
  end if;

  if exists (select 1 from public.users where id = new.id) then
    update auth.users
    set raw_app_meta_data = raw_app_meta_data - 'atlas_provisioning'
    where id = new.id and raw_app_meta_data ? 'atlas_provisioning';
    return new;
  end if;

  administrator := (provisioning ->> 'actor_id')::uuid;
  starting_balance := (provisioning ->> 'starting_balance')::numeric;
  credit_note := nullif(btrim(provisioning ->> 'credit_note'), '');

  perform 1 from public.users
  where id = administrator and role = 'super_admin' and status = 'active'
    and deleted_at is null and not must_change_password
  for share;

  if not found or starting_balance is null then
    raise exception 'Account provisioning authorization failed';
  end if;

  insert into public.users (id, name, email, balance)
  values (new.id, provisioning ->> 'name', new.email, starting_balance)
  on conflict (id) do nothing
  returning * into account_profile;

  if found then
    insert into public.balance_transactions (user_id, amount, type, note, created_by)
    values (new.id, starting_balance, 'admin_credit', credit_note, administrator);

    insert into public.audit_log (actor_id, action, target_type, target_id, old_value, new_value)
    values (administrator, 'account_created', 'user', new.id::text, null,
      to_jsonb(account_profile) || jsonb_build_object('credit_note', credit_note));

    -- Provisioning data, including the internal credit note, is transient.
    update auth.users
    set raw_app_meta_data = raw_app_meta_data - 'atlas_provisioning'
    where id = new.id and raw_app_meta_data ? 'atlas_provisioning';
  end if;

  return new;
end;
$$;

create or replace function private.atlas_account_ready()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = (select auth.uid()) and status = 'active'
      and deleted_at is null and not must_change_password
      and (role = 'user' or (select auth.jwt() ->> 'aal') = 'aal2')
  );
$$;

create table private.atlas_rate_limits (
  scope text not null,
  subject text not null,
  window_end timestamptz not null,
  attempts integer not null,
  primary key (scope, subject)
);

alter table private.atlas_rate_limits enable row level security;
revoke all on table private.atlas_rate_limits from public, anon, authenticated, service_role;

create function public.consume_atlas_rate_limit(
  request_scope text, request_subject text, max_attempts integer, window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_time timestamptz := clock_timestamp();
  used integer;
begin
  insert into private.atlas_rate_limits as limits (scope, subject, window_end, attempts)
  values (request_scope, request_subject, request_time + make_interval(secs => window_seconds), 1)
  on conflict (scope, subject) do update set
    attempts = case when limits.window_end <= request_time then 1 else least(limits.attempts + 1, max_attempts + 1) end,
    window_end = case when limits.window_end <= request_time then excluded.window_end else limits.window_end end
  returning attempts into used;
  return used <= max_attempts;
end;
$$;

revoke all on function public.consume_atlas_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_atlas_rate_limit(text, text, integer, integer) to service_role;

create function public.atlas_active_sessions()
returns table (user_id uuid, last_seen_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select sessions.user_id, max(greatest(sessions.refreshed_at, sessions.updated_at, sessions.created_at))
  from auth.sessions
  join public.users on users.id = sessions.user_id
  where (sessions.not_after is null or sessions.not_after > now())
    and greatest(sessions.refreshed_at, sessions.updated_at, sessions.created_at) > now() - interval '15 minutes'
    and users.status = 'active' and users.deleted_at is null
    and not users.must_change_password
    and (users.role = 'user' or sessions.aal::text = 'aal2')
  group by sessions.user_id;
$$;

revoke all on function public.atlas_active_sessions() from public, anon, authenticated;
grant execute on function public.atlas_active_sessions() to service_role;

commit;
