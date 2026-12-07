begin;

alter table public.shipments
  add column service_type text not null default 'shipping'
    check (service_type in ('shipping', 'logistics'));

create function public.create_atlas_logistics_receipt(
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
  result text;
begin
  result := public.create_atlas_receipt(account_id, submission_id, agreed_fee, details, photo_path);

  if result = 'created' then
    update public.shipments
    set service_type = 'logistics'
    where user_id = account_id and receipt_id = submission_id;
    if not found then
      raise exception 'Could not record the logistics service';
    end if;
  end if;

  return result;
end;
$$;

revoke all on function public.create_atlas_logistics_receipt(uuid, uuid, numeric, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.create_atlas_logistics_receipt(uuid, uuid, numeric, jsonb, text)
  to service_role;

commit;
