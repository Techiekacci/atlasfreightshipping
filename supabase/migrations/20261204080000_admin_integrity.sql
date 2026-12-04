begin;

create function public.save_atlas_settings(administrator_id uuid, changes jsonb)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  setting record;
  old_value jsonb;
begin
  perform 1 from public.users where id = administrator_id and role = 'super_admin'
    and status = 'active' and deleted_at is null and not must_change_password for share;
  if not found then return false; end if;
  perform pg_advisory_xact_lock(720260804);

  for setting in select * from jsonb_each(changes) order by key loop
    case setting.key
      when 'shipping_fee', 'minimum_topup' then
        if (setting.value #>> '{}') !~ '^\d{1,12}(\.\d{1,2})?$' or jsonb_typeof(setting.value) <> 'number' then
          raise exception 'Invalid amount' using errcode = '22023';
        end if;
      when 'alert_thresholds' then
        if jsonb_typeof(setting.value) <> 'object' or
          exists (
            select 1 from unnest(array['failed_login_count','failed_login_minutes','stuck_days','location_days']) as key
            where coalesce(setting.value ->> key, '') !~ '^[1-9]\d{0,5}$'
          ) then raise exception 'Invalid alert threshold' using errcode = '22023'; end if;
      when 'payment_details' then
        if jsonb_typeof(setting.value) <> 'object' then raise exception 'Invalid payment details' using errcode = '22023'; end if;
      else raise exception 'Unknown setting' using errcode = '22023';
    end case;

    select value into old_value from public.settings where key = setting.key;
    if found and old_value = setting.value then continue; end if;

    insert into public.settings (key, value) values (setting.key, setting.value)
      on conflict (key) do update set value = excluded.value;
    insert into public.audit_log (actor_id, action, target_type, target_id, old_value, new_value)
      values (administrator_id, 'setting_updated', 'setting', setting.key, old_value, setting.value);
    insert into public.activity_events (type, actor_id, summary, ref)
      values ('admin_action', administrator_id, 'Updated ' || replace(setting.key, '_', ' '), setting.key);
  end loop;
  return true;
end;
$$;

revoke all on function public.save_atlas_settings(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_atlas_settings(uuid, jsonb) to service_role;

create function private.record_atlas_shipment_activity()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activity_events (type, actor_id, summary, ref)
      values ('receipt_created', new.user_id, 'Created a shipment receipt', new.tracking_number);
  elsif new.status is distinct from old.status or new.current_location is distinct from old.current_location then
    insert into public.activity_events (type, actor_id, summary, ref)
      values ('shipment_updated', new.user_id, 'Updated shipment stage or location', new.tracking_number);
  end if;
  return new;
end;
$$;

revoke all on function private.record_atlas_shipment_activity() from public, anon, authenticated, service_role;
create trigger atlas_shipment_activity
  after insert or update of status, current_location on public.shipments
  for each row execute function private.record_atlas_shipment_activity();

revoke all on function private.archive_old_activity_events() from public, anon, authenticated, service_role;
do $$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('atlas-archive-activity', '15 2 * * *', 'select private.archive_old_activity_events()');
  end if;
end;
$$;

commit;
