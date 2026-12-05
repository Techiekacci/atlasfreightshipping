begin;

do $$
declare
  owner_id uuid := gen_random_uuid();
  other_id uuid := gen_random_uuid();
  submission uuid := gen_random_uuid();
  shipment public.shipments;
  projection jsonb;
  details jsonb := '{
    "senderName":"Test Sender","senderPhone":"08087654321","senderAddress":"Private Sender Address",
    "receiverName":"Private Receiver Name","receiverPhone":"08012345678","receiverAddress":"Private Receiver Address",
    "items":"Test parcel","weight":1.5,"declaredValue":123456,"origin":"Lagos","destination":"Abuja"
  }';
begin
  insert into auth.users (id, email)
  values (owner_id, owner_id::text || '@example.test'), (other_id, other_id::text || '@example.test');
  insert into public.users (id, name, email, balance, must_change_password)
  values (owner_id, 'Shipment Owner', owner_id::text || '@example.test', 15000, false),
    (other_id, 'Other User', other_id::text || '@example.test', 0, false);

  if public.create_atlas_receipt(owner_id, submission, 10000, details, null) <> 'created' then
    raise exception 'Could not create the test shipment';
  end if;
  select * into strict shipment from public.shipments where receipt_id = submission;

  if public.update_atlas_shipment(other_id, shipment.id, 'pending', 'Lagos', 'picked_up', null, null) <> 'unavailable'
    or public.update_atlas_shipment(owner_id, shipment.id, 'pending', 'Lagos', 'in_transit', 'Ibadan', null) <> 'invalid_stage'
    or public.update_atlas_shipment(owner_id, shipment.id, 'pending', 'Lagos', 'picked_up', 'New destination', null) <> 'locked_location' then
    raise exception 'Other owners, skipped stages, and locked locations must be refused';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'pending', 'Lagos', 'picked_up', null, 'Private timeline note') <> 'updated' then
    raise exception 'Pending must advance to Picked up at the origin';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'picked_up', 'Lagos', 'pending', null, null) <> 'invalid_stage'
    or public.update_atlas_shipment(owner_id, shipment.id, 'picked_up', 'Lagos', 'in_transit', null, null) <> 'invalid_location' then
    raise exception 'Going backward and entering transit without a location must be refused';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'picked_up', 'Lagos', 'in_transit', 'Ibadan', null) <> 'updated' then
    raise exception 'Picked up must advance to In transit';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ibadan', 'in_transit', 'Ilorin', null) <> 'updated' then
    raise exception 'Location must be editable during transit';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ibadan', 'in_transit', 'Kano', null) <> 'stale' then
    raise exception 'A stale location change must be refused';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
    'Private timeline note', null, 'Arrived at the sorting hub') <> 'updated' then
    raise exception 'Public text can change without changing the location';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
    'Private timeline note', 'Arrived at the sorting hub', 'Arrived at the sorting hub',
    null, 'The parcel is awaiting its next transfer.') <> 'updated' then
    raise exception 'Public descriptions can change without changing the title or location';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
    null, 'Arrived at the sorting hub', 'Arrived at the sorting hub', null, 'Stale description') <> 'stale'
    or public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'out_for_delivery', null,
      null, 'Arrived at the sorting hub', null, 'The parcel is awaiting its next transfer.', 'Not in transit') <> 'invalid_public_update'
    or public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
      null, 'Arrived at the sorting hub', 'Arrived at the sorting hub') <> 'no_change' then
    raise exception 'Stale descriptions and non-transit descriptions must be refused, and older requests must preserve descriptions';
  end if;
  if public.update_atlas_shipment(other_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
    null, 'Arrived at the sorting hub', 'Unauthorized update') <> 'unavailable'
    or public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'in_transit', 'Ilorin',
      null, null, 'Stale edit') <> 'stale'
    or public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'out_for_delivery', null,
      null, 'Arrived at the sorting hub', 'Not in transit') <> 'invalid_public_update' then
    raise exception 'Other owners, stale public edits, and public text outside transit must be refused';
  end if;
  projection := public.get_atlas_public_tracking(shipment.tracking_number);
  if projection -> 'updates' -> 0 ->> 'public_update' is distinct from 'Arrived at the sorting hub'
    or projection -> 'updates' -> 0 ->> 'public_update_description' is distinct from 'The parcel is awaiting its next transfer.'
    or projection -> 'updates' -> 0 ->> 'location' is distinct from 'Ilorin'
    or (projection -> 'updates' -> 0 ->> 'created_at')::timestamptz < transaction_timestamp()
    or projection -> 'updates' -> 0 ->> 'created_at' is null
    or projection::text like '%Private timeline note%' then
    raise exception 'The public update must have a server timestamp and must exclude private notes';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'in_transit', 'Ilorin', 'out_for_delivery', null, null) <> 'updated' then
    raise exception 'Out for delivery must automatically switch to the destination';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'out_for_delivery', 'Abuja', 'delivered', null, null) <> 'updated' then
    raise exception 'Out for delivery must advance to Delivered';
  end if;
  if public.update_atlas_shipment(owner_id, shipment.id, 'delivered', 'Abuja', 'delivered', 'Lagos', null) <> 'delivered' then
    raise exception 'Delivered shipments must stay locked';
  end if;

  projection := public.get_atlas_public_tracking(shipment.tracking_number);
  if projection is null or projection ->> 'receiver' <> 'P•••' or projection ->> 'destination' <> 'Abuja'
    or projection ->> 'current_location' <> 'Abuja' or projection ->> 'status' <> 'delivered'
    or jsonb_array_length(projection -> 'updates') <> 8
    or projection -> 'updates' -> 0 ->> 'stage' <> 'delivered'
    or projection ?| array['sender_phone', 'sender_address', 'receiver_phone', 'receiver_address', 'declared_value', 'fee', 'receipt_number', 'user_id']
    or projection::text ~ '08087654321|08012345678|Private Sender Address|Private Receiver Address|Private Receiver Name|Private timeline note|123456' then
    raise exception 'Public tracking must contain only the permitted shipment information';
  end if;

  if has_function_privilege('anon', 'public.get_atlas_public_tracking(text)', 'execute')
    or has_function_privilege('authenticated', 'public.update_atlas_shipment(uuid,uuid,public.shipment_stage,text,public.shipment_stage,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.update_atlas_shipment(uuid,uuid,public.shipment_stage,text,public.shipment_stage,text,text,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.update_atlas_shipment(uuid,uuid,public.shipment_stage,text,public.shipment_stage,text,text,text,text,text,text)', 'execute') then
    raise exception 'Browser clients must not bypass the tracking and update routes';
  end if;
end;
$$;

rollback;
