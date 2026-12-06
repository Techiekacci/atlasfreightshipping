begin;

create sequence private.atlas_account_number_seq as integer start 10000000 maxvalue 99999999;

alter table public.users
  add column account_number text not null unique
    default (nextval('private.atlas_account_number_seq'::regclass)::text || '-ATL')
    check (account_number ~ '^[0-9]{8}-ATL$');

grant usage on sequence private.atlas_account_number_seq to service_role;

create unique index balance_transactions_admin_credit_request
  on public.balance_transactions (related_id)
  where type = 'admin_credit' and related_id is not null;

create function public.credit_atlas_account(
  admin_id uuid, recipient_id uuid, request_id uuid, credit_amount numeric, credit_reason text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient public.users;
  previous_credit public.balance_transactions;
  new_balance numeric(14,2);
begin
  if request_id is null or credit_amount is null or credit_amount <= 0
    or credit_amount >= 1000000000000 or credit_amount <> round(credit_amount, 2)
    or nullif(btrim(credit_reason), '') is null or length(credit_reason) > 500 then
    return 'invalid';
  end if;

  perform 1 from public.users where id = admin_id and role = 'super_admin'
    and status = 'active' and deleted_at is null and not must_change_password for share;
  if not found then return 'unavailable'; end if;

  perform pg_advisory_xact_lock(hashtextextended(request_id::text, 0));
  select * into previous_credit from public.balance_transactions
    where related_id = request_id and type = 'admin_credit';
  if found then
    if previous_credit.user_id = recipient_id and previous_credit.created_by = admin_id
      and previous_credit.amount = credit_amount and previous_credit.note = credit_reason then
      return 'credited';
    end if;
    return 'conflict';
  end if;

  select * into recipient from public.users where id = recipient_id and role = 'user'
    and status = 'active' and deleted_at is null for update;
  if not found then return 'unavailable'; end if;
  if recipient.balance + credit_amount >= 1000000000000 then return 'limit'; end if;
  new_balance := recipient.balance + credit_amount;

  insert into public.balance_transactions (user_id, amount, type, note, related_id, created_by)
    values (recipient_id, credit_amount, 'admin_credit', credit_reason, request_id, admin_id);
  update public.users set balance = new_balance where id = recipient_id;
  insert into public.audit_log (actor_id, action, target_type, target_id, old_value, new_value)
    values (admin_id, 'admin_credit', 'user', recipient_id::text,
      jsonb_build_object('balance', recipient.balance),
      jsonb_build_object('balance', new_balance, 'amount', credit_amount, 'reason', credit_reason, 'request_id', request_id));
  return 'credited';
end;
$$;

revoke all on function public.credit_atlas_account(uuid, uuid, uuid, numeric, text) from public, anon, authenticated;
grant execute on function public.credit_atlas_account(uuid, uuid, uuid, numeric, text) to service_role;

commit;
