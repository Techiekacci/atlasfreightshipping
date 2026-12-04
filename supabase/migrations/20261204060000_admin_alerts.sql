begin;

alter table public.alerts add column condition_active boolean not null default false;
alter table public.alerts add column severity_rank smallint generated always as
  (case severity when 'high' then 1 when 'medium' then 2 else 3 end) stored;
update public.alerts set condition_active = true
where status = 'open' and type in ('failed_logins', 'shipment_stuck', 'no_location_update', 'low_balance');

insert into public.settings (key, value) values
  ('alert_thresholds', '{"failed_login_count":5,"failed_login_minutes":10,"stuck_days":3,"location_days":3}')
on conflict (key) do nothing;

create index atlas_failed_login_alert_lookup on public.activity_events (created_at, actor_id)
  where type = 'failed_login' and actor_id is not null;
create index atlas_shipment_alert_history on public.shipment_updates (shipment_id, created_at, id);

create function private.atlas_alert_candidates()
returns table (type text, severity text, target_type text, target_id text, message text)
language sql stable set search_path = ''
as $$
  with config as (
    select
      coalesce(nullif(value ->> 'failed_login_count', '')::integer, 5) as failed_count,
      coalesce(nullif(value ->> 'failed_login_minutes', '')::integer, 10) as failed_minutes,
      coalesce(nullif(value ->> 'stuck_days', '')::integer, 3) as stuck_days,
      coalesce(nullif(value ->> 'location_days', '')::integer, 3) as location_days
    from public.settings where key = 'alert_thresholds'
  ),
  current_shipments as (
    select s.id, s.tracking_number, s.status, s.created_at
    from public.shipments s
    join public.receipts r on r.id = s.receipt_id and r.user_id = s.user_id
    where s.deleted_at is null and r.voided_at is null
      and s.status in ('pending', 'picked_up', 'in_transit')
  )
  select 'failed_logins', 'high', 'user', e.actor_id::text,
    'Repeated failed sign-in attempts on this account.'
  from public.activity_events e
  join public.users u on u.id = e.actor_id and u.deleted_at is null and u.status = 'active'
  cross join config c
  where e.type = 'failed_login' and e.created_at >= now() - make_interval(mins => c.failed_minutes)
  group by e.actor_id, c.failed_count
  having count(*) >= c.failed_count
  union all
  select 'shipment_stuck', 'medium', 'shipment', s.id::text,
    s.tracking_number || ' has stayed at its current pickup stage beyond the configured threshold.'
  from current_shipments s cross join config c
  where s.status in ('pending', 'picked_up')
    and coalesce((select max(u.created_at) from public.shipment_updates u where u.shipment_id = s.id and u.stage = s.status), s.created_at)
      < now() - make_interval(days => c.stuck_days)
  union all
  select 'no_location_update', 'low', 'shipment', s.id::text,
    s.tracking_number || ' is in transit without a recent location change.'
  from current_shipments s cross join config c
  where s.status = 'in_transit'
    and coalesce((
      select max(history.created_at)
      from (
        select u.stage, u.location, u.created_at,
          lag(u.stage) over timeline as previous_stage,
          lag(u.location) over timeline as previous_location
        from public.shipment_updates u where u.shipment_id = s.id
        window timeline as (order by u.created_at, u.id)
      ) history
      where history.stage = 'in_transit'
        and (history.previous_stage is distinct from history.stage or history.previous_location is distinct from history.location)
    ), s.created_at) < now() - make_interval(days => c.location_days)
  union all
  select 'low_balance', 'low', 'user', u.id::text,
    'The account balance is below the current shipping fee.'
  from public.users u
  join public.settings fee on fee.key = 'shipping_fee'
  where u.role = 'user' and u.status = 'active' and u.deleted_at is null
    and u.balance < (fee.value #>> '{}')::numeric;
$$;

create function private.refresh_atlas_alerts()
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(720260604);

  with candidates as materialized (select * from private.atlas_alert_candidates()),
  cleared as (
    update public.alerts a
    set condition_active = false, status = 'resolved',
      resolved_at = case when a.status = 'open' then now() else a.resolved_at end
    where a.condition_active and a.type in ('failed_logins', 'shipment_stuck', 'no_location_update', 'low_balance')
      and not exists (select 1 from candidates c where (c.type, c.target_type, c.target_id) = (a.type, a.target_type, a.target_id))
  )
  insert into public.alerts (type, severity, target_type, target_id, message, condition_active)
  select c.type, c.severity, c.target_type, c.target_id, c.message, true
  from candidates c
  where not exists (
    select 1 from public.alerts a where a.condition_active
      and (a.type, a.target_type, a.target_id) = (c.type, c.target_type, c.target_id)
  )
  on conflict (type, target_type, target_id) where status = 'open' do nothing;
end;
$$;

create function public.resolve_atlas_alert(administrator_id uuid, alert_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  before_alert public.alerts;
  after_alert public.alerts;
begin
  perform 1 from public.users where id = administrator_id and role = 'super_admin'
    and status = 'active' and deleted_at is null and not must_change_password for share;
  if not found then return false; end if;

  select * into before_alert from public.alerts where id = alert_id and status = 'open' for update;
  if not found then return false; end if;

  update public.alerts set status = 'resolved', resolved_by = administrator_id, resolved_at = now()
  where id = alert_id returning * into after_alert;

  insert into public.audit_log (actor_id, action, target_type, target_id, old_value, new_value)
  values (administrator_id, 'alert_resolved', 'alert', alert_id::text, to_jsonb(before_alert), to_jsonb(after_alert));
  return true;
end;
$$;

revoke all on function private.atlas_alert_candidates() from public, anon, authenticated, service_role;
revoke all on function private.refresh_atlas_alerts() from public, anon, authenticated, service_role;
revoke all on function public.resolve_atlas_alert(uuid, uuid) from public, anon, authenticated;
grant execute on function public.resolve_atlas_alert(uuid, uuid) to service_role;

-- The isolated PostgreSQL test runner does not ship pg_cron.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    execute 'create extension if not exists pg_cron with schema pg_catalog';
    perform cron.schedule('atlas-refresh-alerts', '*/5 * * * *', 'select private.refresh_atlas_alerts()');
  end if;
end;
$$;

select private.refresh_atlas_alerts();

commit;
