begin;

do $$
declare
  admin uuid := gen_random_uuid();
  customer uuid := gen_random_uuid();
  submission uuid := gen_random_uuid();
  shipment public.shipments;
begin
  insert into auth.users (id, email) values
    (admin, admin::text || '@example.test'), (customer, customer::text || '@example.test');
  insert into public.users (id, name, email, role, balance, must_change_password) values
    (admin, 'Admin', admin::text || '@example.test', 'super_admin', 0, false),
    (customer, 'Customer', customer::text || '@example.test', 'user', 15000, false);

  if public.save_atlas_settings(customer, '{"shipping_fee":0}') then
    raise exception 'A regular user could change a setting';
  end if;
  begin
    perform public.save_atlas_settings(admin, '{"minimum_topup":2500,"shipping_fee":10000.123}');
    raise exception 'A price with excess precision was accepted';
  exception when invalid_parameter_value then
    if exists (select 1 from public.audit_log where actor_id = admin) then
      raise exception 'A rejected pricing update left an audit row';
    end if;
  end;

  alter table public.audit_log add constraint admin_integrity_test_no_settings
    check (action <> 'setting_updated') not valid;
  begin
    perform public.save_atlas_settings(admin, '{"shipping_fee":9900}');
    raise exception 'The audit failure was not propagated';
  exception when check_violation then
    if (select value from public.settings where key = 'shipping_fee') = '9900'::jsonb then
      raise exception 'An unaudited price was saved';
    end if;
  end;
  alter table public.audit_log drop constraint admin_integrity_test_no_settings;
  if not public.save_atlas_settings(admin, '{"shipping_fee":9999.99}') then
    raise exception 'Valid pricing changes must be accepted';
  end if;
  if not exists (
    select 1 from public.audit_log where actor_id = admin and action = 'setting_updated'
      and target_id = 'shipping_fee' and new_value = '9999.99'::jsonb
  ) then raise exception 'Valid pricing changes must be audited'; end if;

  if public.create_atlas_receipt(customer, submission, 9999.99, '{
    "senderName":"Sender","senderPhone":"08000000000","senderAddress":"Test address",
    "receiverName":"Receiver","receiverPhone":"08000000001","receiverAddress":"Test address",
    "items":"Package","weight":1,"declaredValue":0,"origin":"Lagos","destination":"Abuja"
  }', null) <> 'created' then raise exception 'The valid fee could not be charged'; end if;
  select * into strict shipment from public.shipments where receipt_id = submission;
  if public.update_atlas_shipment(customer, shipment.id, 'pending', 'Lagos', 'picked_up', null, null) <> 'updated'
    then raise exception 'The shipment update failed'; end if;
  if (select count(*) from public.activity_events where ref = shipment.tracking_number and type = 'receipt_created') <> 1
    or (select count(*) from public.activity_events where ref = shipment.tracking_number and type = 'shipment_updated') <> 1 then
    raise exception 'Receipt creation and shipment updates must each write one activity event';
  end if;

  insert into public.activity_events (type, actor_id, summary, created_at)
    values ('login', customer, 'Archive fixture', now() - interval '31 days');
  perform private.archive_old_activity_events();
  if not exists (select 1 from public.activity_events_archive where actor_id = customer and summary = 'Archive fixture')
    or exists (select 1 from public.activity_events where actor_id = customer and summary = 'Archive fixture') then
    raise exception 'The archive did not preserve and move old activity';
  end if;
end;
$$;

rollback;
