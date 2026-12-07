begin;

create or replace function public.create_atlas_receipt(
  account_id uuid,
  submission_id uuid,
  agreed_fee numeric,
  details jsonb,
  photo_path text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient public.users;
  shipping_fee numeric;
  fee_setting text;
  receipt_suffix text;
  shipment_id uuid;
  tracking text;
begin
  -- Serialize submissions by owner before testing idempotency or balance.
  select * into recipient from public.users
  where id = account_id and status = 'active' and deleted_at is null
    and not must_change_password and role in ('user', 'super_admin')
  for update;

  if not found then return 'account_unavailable'; end if;

  if exists (
    select 1 from public.receipts where id = submission_id and user_id = account_id
  ) then return 'duplicate'; end if;

  if recipient.role = 'super_admin' then
    shipping_fee := 0;
  else
    select value #>> '{}' into fee_setting from public.settings where key = 'shipping_fee';
    if fee_setting is null or fee_setting !~ '^\d{1,12}(\.\d{1,2})?$' then
      raise exception 'Shipping fee is not configured correctly';
    end if;
    shipping_fee := fee_setting::numeric;
  end if;
  if agreed_fee is distinct from shipping_fee then return 'fee_changed'; end if;
  if recipient.balance < shipping_fee then return 'insufficient_balance'; end if;

  if photo_path is not null
    and split_part(photo_path, '/', 1) <> account_id::text then
    raise exception 'Package photo does not match the account';
  end if;

  receipt_suffix := nextval('public.atlas_receipt_number_seq')::text;
  insert into public.receipts (
    id, number, user_id, sender_name, sender_phone, sender_address,
    receiver_name, receiver_phone, receiver_address, items, weight,
    declared_value, origin, destination, fee, image_url
  )
  values (
    submission_id, 'RCP-' || to_char(now() at time zone 'Africa/Lagos', 'YYYYMMDD') || '-'
      || lpad(receipt_suffix, greatest(4, length(receipt_suffix)), '0'),
    account_id, details ->> 'senderName', details ->> 'senderPhone', details ->> 'senderAddress',
    details ->> 'receiverName', details ->> 'receiverPhone', details ->> 'receiverAddress',
    details ->> 'items', (details ->> 'weight')::numeric, (details ->> 'declaredValue')::numeric,
    details ->> 'origin', details ->> 'destination', shipping_fee, photo_path
  );

  if recipient.role <> 'super_admin' then
    update public.users set balance = balance - shipping_fee where id = account_id;
    insert into public.balance_transactions (user_id, amount, type, note, related_id, created_by)
    values (account_id, -shipping_fee, 'shipment_fee', 'Shipment fee', submission_id, account_id);
  end if;

  loop
    tracking := 'AFS-' || substr(translate(upper(encode(uuid_send(gen_random_uuid()), 'base64')), '+/', 'XY'), 1, 8);
    insert into public.shipments (receipt_id, user_id, tracking_number, origin, destination, current_location)
    values (submission_id, account_id, tracking, details ->> 'origin', details ->> 'destination', details ->> 'origin')
    on conflict (tracking_number) do nothing
    returning id into shipment_id;
    exit when found;
  end loop;

  insert into public.shipment_updates (shipment_id, stage, location, note, created_by)
  values (shipment_id, 'pending', details ->> 'origin', 'Shipment created', account_id);

  if recipient.role = 'super_admin' then
    insert into public.audit_log (actor_id, action, target_type, target_id, new_value)
    values (account_id, 'create_free_shipment', 'shipment', shipment_id::text,
      jsonb_build_object('receipt_id', submission_id, 'tracking_number', tracking));
  end if;

  return 'created';
end;
$$;

commit;
