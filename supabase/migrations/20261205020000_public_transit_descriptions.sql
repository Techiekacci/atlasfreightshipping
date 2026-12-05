begin;

alter table public.shipments add column public_update_description text check (length(public_update_description) <= 300);
alter table public.shipment_updates add column public_update_description text check (length(public_update_description) <= 300);

create function public.update_atlas_shipment(
  account_id uuid, shipment_id uuid, expected_stage public.shipment_stage,
  expected_location text, desired_stage public.shipment_stage, desired_location text, update_note text,
  expected_public_update text, desired_public_update text,
  expected_public_description text, desired_public_description text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  shipment public.shipments;
  stages public.shipment_stage[] := array[
    'pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'
  ]::public.shipment_stage[];
  next_location text;
  next_public_update text := nullif(btrim(desired_public_update), '');
  next_public_description text := nullif(btrim(desired_public_description), '');
begin
  perform 1 from public.users where id = account_id and status = 'active' and deleted_at is null
    and not must_change_password and role in ('user', 'super_admin') for share;
  if not found then return 'unavailable'; end if;

  select * into shipment from public.shipments
  where id = shipment_id and user_id = account_id and deleted_at is null
    and exists (select 1 from public.receipts where id = shipments.receipt_id and voided_at is null)
  for update;
  if not found then return 'unavailable'; end if;

  if expected_stage is distinct from shipment.status
    or expected_location is distinct from shipment.current_location
    or expected_public_update is distinct from shipment.public_update
    or expected_public_description is distinct from shipment.public_update_description then return 'stale'; end if;
  if shipment.status = 'delivered' then return 'delivered'; end if;

  if desired_stage is null
    or (desired_stage = shipment.status and desired_stage <> 'in_transit')
    or (desired_stage <> shipment.status and desired_stage is distinct from stages[array_position(stages, shipment.status) + 1]) then
    return 'invalid_stage';
  end if;

  if length(next_public_update) > 120 or length(next_public_description) > 300
    or ((next_public_update is not null or next_public_description is not null) and desired_stage <> 'in_transit') then
    return 'invalid_public_update';
  end if;

  if desired_stage = 'in_transit' then
    next_location := nullif(btrim(desired_location), '');
    if next_location is null or length(next_location) > 120 then return 'invalid_location'; end if;
  else
    if desired_location is not null then return 'locked_location'; end if;
    next_location := case when desired_stage = 'picked_up' then shipment.origin else shipment.destination end;
  end if;

  if desired_stage = shipment.status and next_location = shipment.current_location
    and next_public_update is not distinct from shipment.public_update
    and next_public_description is not distinct from shipment.public_update_description then return 'no_change'; end if;
  if length(update_note) > 500 then return 'invalid_note'; end if;

  update public.shipments set status = desired_stage, current_location = next_location,
    public_update = next_public_update, public_update_description = next_public_description
  where id = shipment.id;
  insert into public.shipment_updates (shipment_id, stage, location, note, public_update, public_update_description, created_by, created_at)
  values (shipment.id, desired_stage, next_location, nullif(btrim(update_note), ''), next_public_update, next_public_description, account_id, clock_timestamp());
  return 'updated';
end;
$$;

-- Preserve descriptions when an older client submits only a title, stage, or location.
create or replace function public.update_atlas_shipment(
  account_id uuid, shipment_id uuid, expected_stage public.shipment_stage,
  expected_location text, desired_stage public.shipment_stage, desired_location text, update_note text,
  expected_public_update text, desired_public_update text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_public_description text;
begin
  select s.public_update_description into current_public_description from public.shipments s
  where s.id = shipment_id and s.user_id = account_id;

  return public.update_atlas_shipment(
    account_id, shipment_id, expected_stage, expected_location, desired_stage, desired_location, update_note,
    expected_public_update, desired_public_update, current_public_description,
    case when desired_stage = 'in_transit' then current_public_description else null end
  );
end;
$$;

create or replace function public.get_atlas_public_tracking(number text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'tracking_number', s.tracking_number, 'status', s.status, 'created_at', s.created_at,
    'current_location', s.current_location, 'eta', s.eta, 'origin', s.origin,
    'destination', s.destination, 'description', r.items, 'weight', r.weight,
    'receiver', left(btrim(r.receiver_name), 1) || '•••', 'photo_path', r.image_url,
    'updates', coalesce((
      select jsonb_agg(jsonb_build_object('stage', u.stage, 'location', u.location, 'public_update', u.public_update,
        'public_update_description', u.public_update_description, 'created_at', u.created_at)
        order by u.created_at desc, u.id desc)
      from public.shipment_updates u where u.shipment_id = s.id
    ), '[]'::jsonb)
  )
  from public.shipments s
  join public.receipts r on r.id = s.receipt_id and r.user_id = s.user_id
  where s.tracking_number = $1 and s.deleted_at is null and r.voided_at is null;
$$;

revoke all on function public.update_atlas_shipment(uuid, uuid, public.shipment_stage, text, public.shipment_stage, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.update_atlas_shipment(uuid, uuid, public.shipment_stage, text, public.shipment_stage, text, text, text, text, text, text) to service_role;

commit;
