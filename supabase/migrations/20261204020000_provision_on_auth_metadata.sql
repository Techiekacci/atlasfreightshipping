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
begin
  if provisioning is null
    or exists (select 1 from public.users where id = new.id) then
    return new;
  end if;

  administrator := (provisioning ->> 'actor_id')::uuid;
  starting_balance := (provisioning ->> 'starting_balance')::numeric;

  perform 1 from public.users
  where id = administrator and role = 'super_admin' and status = 'active'
    and deleted_at is null and not must_change_password
  for share;

  if not found or starting_balance is null then
    raise exception 'Account provisioning authorization failed';
  end if;

  insert into public.users (id, name, email, balance)
  values (new.id, provisioning ->> 'name', new.email, starting_balance)
  on conflict (id) do nothing;

  if found then
    insert into public.balance_transactions (user_id, amount, type, note, created_by)
    values (new.id, starting_balance, 'admin_credit', 'Starting balance', administrator);
  end if;

  return new;
end;
$$;

-- Supabase Auth can attach app_metadata in an UPDATE after inserting the user.
create trigger provision_atlas_account_on_metadata
  after update of raw_app_meta_data on auth.users
  for each row when (new.raw_app_meta_data ? 'atlas_provisioning')
  execute function private.provision_atlas_account();

-- Retry accounts created before the UPDATE trigger, with authorization rechecked
-- by the same provisioning function. Existing profiles are left untouched.
update auth.users as account
set raw_app_meta_data = account.raw_app_meta_data
where account.raw_app_meta_data ? 'atlas_provisioning'
  and not exists (select 1 from public.users where id = account.id)
  and exists (
    select 1 from public.users as administrator
    where administrator.id::text = account.raw_app_meta_data #>> '{atlas_provisioning,actor_id}'
      and administrator.role = 'super_admin' and administrator.status = 'active'
      and administrator.deleted_at is null and not administrator.must_change_password
  );

commit;
