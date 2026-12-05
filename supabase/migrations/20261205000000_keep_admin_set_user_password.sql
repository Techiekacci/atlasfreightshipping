begin;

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

  insert into public.users (id, name, email, balance, must_change_password)
  values (new.id, provisioning ->> 'name', new.email, starting_balance, false)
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

-- Bring existing regular users into line with newly provisioned accounts.
update public.users
set must_change_password = false
where role = 'user' and must_change_password;

commit;
