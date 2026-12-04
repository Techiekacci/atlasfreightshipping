begin;

create schema if not exists private;

create function private.provision_atlas_account()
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
  if provisioning is null then
    return new;
  end if;

  administrator := (provisioning ->> 'actor_id')::uuid;
  starting_balance := (provisioning ->> 'starting_balance')::numeric;

  -- Lock the administrator's profile through this transaction so a role
  -- revocation cannot race account creation.
  perform 1 from public.users
  where id = administrator and role = 'super_admin' and status = 'active'
    and deleted_at is null and not must_change_password
  for share;

  if not found or starting_balance is null then
    raise exception 'Account provisioning authorization failed';
  end if;

  insert into public.users (id, name, email, balance)
  values (new.id, provisioning ->> 'name', new.email, starting_balance);

  insert into public.balance_transactions (user_id, amount, type, note, created_by)
  values (new.id, starting_balance, 'admin_credit', 'Starting balance', administrator);

  return new;
end;
$$;

revoke all on function private.provision_atlas_account() from public, anon, authenticated;

create trigger provision_atlas_account
  after insert on auth.users
  for each row execute function private.provision_atlas_account();

create function private.atlas_account_ready()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = (select auth.uid()) and status = 'active'
      and deleted_at is null and not must_change_password
  );
$$;

revoke all on function private.atlas_account_ready() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.atlas_account_ready() to authenticated;

create policy ready_account on public.users as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));
create policy ready_account on public.receipts as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));
create policy ready_account on public.shipments as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));
create policy ready_account on public.shipment_updates as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));
create policy ready_account on public.topups as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));
create policy ready_account on public.balance_transactions as restrictive
  for select to authenticated using ((select private.atlas_account_ready()));

commit;
