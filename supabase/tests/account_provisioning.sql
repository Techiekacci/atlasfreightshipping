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
    'actor_id', administrator, 'name', 'Test User', 'starting_balance', '15000.25',
    'credit_note', 'Approved opening credit'
  ));

  -- Reproduce the order in which Supabase Auth writes the account and metadata.
  insert into auth.users (id, email)
  values (new_account, new_account::text || '@example.test');
  update auth.users set raw_app_meta_data = provisioning where id = new_account;
  update auth.users set raw_app_meta_data = provisioning where id = new_account;

  if not exists (
    select 1 from public.users
    where id = new_account and role = 'user' and balance = 15000.25 and not must_change_password
  ) or (select count(*) from public.balance_transactions where user_id = new_account) <> 1
    or not exists (
      select 1 from public.balance_transactions
      where user_id = new_account and type = 'admin_credit'
        and amount = 15000.25 and created_by = administrator
        and note = 'Approved opening credit'
    ) then
    raise exception 'Late metadata must create a profile ready for sign-in and exactly one starting credit';
  end if;

  if (select count(*) from public.audit_log where target_id = new_account::text) <> 1
    or not exists (
      select 1 from public.audit_log
      where target_id = new_account::text and actor_id = administrator
        and action = 'account_created' and old_value is null
        and new_value ->> 'credit_note' = 'Approved opening credit'
    ) or exists (
      select 1 from auth.users
      where id = new_account and raw_app_meta_data ? 'atlas_provisioning'
    ) then
    raise exception 'Account creation must write one audit row and keep its credit note private';
  end if;

  begin
    update public.audit_log set action = 'changed' where target_id = new_account::text;
    raise exception 'Changing an audit row should fail';
  exception when object_not_in_prerequisite_state then null;
  end;

  begin
    delete from public.audit_log where target_id = new_account::text;
    raise exception 'Deleting an audit row should fail';
  exception when object_not_in_prerequisite_state then null;
  end;

  begin
    truncate public.audit_log;
    raise exception 'Truncating the audit log should fail';
  exception when object_not_in_prerequisite_state then null;
  end;

  begin
    alter table public.balance_transactions add constraint provisioning_test_reject_amount
      check (amount <> 15000.25) not valid;
    insert into auth.users (id, email)
    values (rejected_account, rejected_account::text || '@example.test');
    update auth.users set raw_app_meta_data = provisioning where id = rejected_account;
    raise exception 'The injected ledger failure did not occur';
  exception when check_violation then
    if exists (select 1 from auth.users where id = rejected_account)
      or exists (select 1 from public.users where id = rejected_account)
      or exists (select 1 from public.audit_log where target_id = rejected_account::text) then
      raise exception 'The ledger failure did not roll back account provisioning';
    end if;
  end;

  if not public.consume_atlas_rate_limit('test', 'account', 2, 60)
    or not public.consume_atlas_rate_limit('test', 'account', 2, 60) then
    raise exception 'The first two requests should be allowed';
  end if;
  if public.consume_atlas_rate_limit('test', 'account', 2, 60) then
    raise exception 'The limiter should block the third request';
  end if;
end;
$$;

rollback;
