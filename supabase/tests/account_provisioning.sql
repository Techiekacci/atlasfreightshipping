begin;

do $$
declare
  administrator uuid := gen_random_uuid();
  new_account uuid := gen_random_uuid();
  rejected_account uuid := gen_random_uuid();
  provisioning jsonb;
begin
  insert into auth.users (id, email)
  values (administrator, administrator::text || '@example.test');
  insert into public.users (id, email, name, role, must_change_password)
  values (administrator, administrator::text || '@example.test', 'Test Administrator', 'super_admin', false);

  provisioning := jsonb_build_object('atlas_provisioning', jsonb_build_object(
    'actor_id', administrator, 'name', 'Test User', 'starting_balance', '15000.25'
  ));

  -- Reproduce the order in which Supabase Auth writes the account and metadata.
  insert into auth.users (id, email)
  values (new_account, new_account::text || '@example.test');
  update auth.users set raw_app_meta_data = provisioning where id = new_account;
  update auth.users set raw_app_meta_data = provisioning where id = new_account;

  if not exists (
    select 1 from public.users
    where id = new_account and role = 'user' and balance = 15000.25 and must_change_password
  ) or (select count(*) from public.balance_transactions where user_id = new_account) <> 1
    or not exists (
      select 1 from public.balance_transactions
      where user_id = new_account and type = 'admin_credit'
        and amount = 15000.25 and created_by = administrator
    ) then
    raise exception 'Late metadata must create a profile and exactly one starting credit';
  end if;

  begin
    alter table public.balance_transactions add constraint provisioning_test_reject_amount
      check (amount <> 15000.25) not valid;
    insert into auth.users (id, email)
    values (rejected_account, rejected_account::text || '@example.test');
    update auth.users set raw_app_meta_data = provisioning where id = rejected_account;
    raise exception 'The injected ledger failure did not occur';
  exception when check_violation then
    if exists (select 1 from auth.users where id = rejected_account)
      or exists (select 1 from public.users where id = rejected_account) then
      raise exception 'The ledger failure did not roll back account provisioning';
    end if;
  end;
end;
$$;

rollback;
