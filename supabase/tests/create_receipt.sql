begin;

do $$
declare
  owner_id uuid := gen_random_uuid();
  admin_id uuid := gen_random_uuid();
  admin_submission uuid := gen_random_uuid();
  submission uuid := gen_random_uuid();
  rejected_id uuid := gen_random_uuid();
  shipment_record public.shipments;
  receipt_details jsonb := '{
    "senderName":"Test Sender","senderPhone":"08000000000","senderAddress":"Test address",
    "receiverName":"Test Receiver","receiverPhone":"08000000001","receiverAddress":"Test address",
    "items":"Test package","weight":1.5,"declaredValue":1000,"origin":"Lagos","destination":"Abuja"
  }';
begin
  insert into auth.users (id, email) values (owner_id, owner_id::text || '@example.test');
  insert into public.users (id, name, email, balance, must_change_password)
  values (owner_id, 'Receipt Test User', owner_id::text || '@example.test', 15000, false);
  update public.settings set value = '10000' where key = 'shipping_fee';

  if has_function_privilege('anon', 'public.create_atlas_receipt(uuid,uuid,numeric,jsonb,text)', 'execute')
    or has_function_privilege('authenticated', 'public.create_atlas_receipt(uuid,uuid,numeric,jsonb,text)', 'execute')
    or not has_function_privilege('service_role', 'public.create_atlas_receipt(uuid,uuid,numeric,jsonb,text)', 'execute') then
    raise exception 'Receipt creation must run through the server';
  end if;

  if public.create_atlas_receipt(owner_id, submission, 9000, receipt_details, null) <> 'fee_changed' then
    raise exception 'An outdated fee quote must be rejected';
  end if;

  if public.create_atlas_receipt(owner_id, rejected_id, 0, receipt_details, null) <> 'fee_changed' then
    raise exception 'A regular user cannot select the free admin fee';
  end if;

  begin
    alter table public.shipment_updates add constraint receipt_test_reject_timeline
      check (note <> 'Shipment created') not valid;
    perform public.create_atlas_receipt(owner_id, submission, 10000, receipt_details, null);
    raise exception 'The injected timeline failure did not occur';
  exception when check_violation then
    if exists (select 1 from public.receipts where id = submission)
      or exists (select 1 from public.shipments where receipt_id = submission)
      or exists (select 1 from public.balance_transactions where user_id = owner_id)
      or (select balance from public.users where id = owner_id) <> 15000 then
      raise exception 'A timeline failure must roll back the receipt, shipment, and charge';
    end if;
  end;

  if public.create_atlas_receipt(owner_id, submission, 10000, receipt_details, null) <> 'created' then
    raise exception 'The receipt should be created';
  end if;
  if public.create_atlas_receipt(owner_id, submission, 10000, receipt_details, null) <> 'duplicate' then
    raise exception 'A duplicate submission must return the same receipt';
  end if;
  if public.create_atlas_receipt(owner_id, rejected_id, 10000, receipt_details, null) <> 'insufficient_balance' then
    raise exception 'A second receipt must be refused for insufficient balance';
  end if;

  select * into strict shipment_record from public.shipments where receipt_id = submission;
  if shipment_record.tracking_number !~ '^AFS-[A-Z0-9]{8}$'
    or shipment_record.service_type <> 'shipping'
    or shipment_record.status <> 'pending' or shipment_record.current_location <> 'Lagos'
    or (select count(*) from public.shipment_updates where shipment_id = shipment_record.id and stage = 'pending' and location = 'Lagos') <> 1 then
    raise exception 'A shipment must begin with a tracking number and one pending update at the origin';
  end if;

  if (select balance from public.users where id = owner_id) <> 5000
    or (select count(*) from public.balance_transactions where user_id = owner_id) <> 1
    or not exists (select 1 from public.balance_transactions where related_id = submission and type = 'shipment_fee' and amount = -10000)
    or exists (select 1 from public.receipts where id = rejected_id) then
    raise exception 'One receipt must charge exactly one fee and leave the balance at 5000';
  end if;

  if has_function_privilege('anon', 'public.create_atlas_logistics_receipt(uuid,uuid,numeric,jsonb,text)', 'execute')
    or has_function_privilege('authenticated', 'public.create_atlas_logistics_receipt(uuid,uuid,numeric,jsonb,text)', 'execute')
    or not has_function_privilege('service_role', 'public.create_atlas_logistics_receipt(uuid,uuid,numeric,jsonb,text)', 'execute') then
    raise exception 'Logistics creation must run through the server';
  end if;
  if public.create_atlas_logistics_receipt(owner_id, rejected_id, 0, receipt_details, null) <> 'fee_changed'
    or public.create_atlas_logistics_receipt(owner_id, rejected_id, 10000, receipt_details, null) <> 'insufficient_balance' then
    raise exception 'Regular logistics submissions must still pay the configured fee';
  end if;

  insert into auth.users (id, email) values (admin_id, admin_id::text || '@example.test');
  insert into public.users (id, name, email, role, balance, must_change_password)
  values (admin_id, 'Shipment Test Admin', admin_id::text || '@example.test', 'super_admin', 0, false);

  if public.create_atlas_logistics_receipt(admin_id, admin_submission, 0, receipt_details, null) <> 'created' then
    raise exception 'The admin must be able to create a free logistics record';
  end if;
  if public.create_atlas_logistics_receipt(admin_id, admin_submission, 0, receipt_details, null) <> 'duplicate' then
    raise exception 'The admin must be able to safely retry a free shipment';
  end if;

  select * into strict shipment_record from public.shipments where receipt_id = admin_submission;
  if shipment_record.user_id <> admin_id
    or shipment_record.service_type <> 'logistics'
    or shipment_record.tracking_number !~ '^AFS-[A-Z0-9]{8}$'
    or not exists (select 1 from public.receipts where id = admin_submission and fee = 0)
    or (select balance from public.users where id = admin_id) <> 0
    or exists (select 1 from public.balance_transactions where user_id = admin_id)
    or (select count(*) from public.shipment_updates where shipment_id = shipment_record.id and stage = 'pending') <> 1
    or (select count(*) from public.audit_log where actor_id = admin_id and action = 'create_free_shipment') <> 1 then
    raise exception 'A free shipment must create one tracked receipt without charging the admin';
  end if;
end;
$$;

rollback;
