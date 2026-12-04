begin;

create index if not exists atlas_activity_events_created_at_idx
  on public.activity_events (created_at desc);

grant select on table public.activity_events to authenticated;

create policy activity_events_read_admin_support
  on public.activity_events
  for select
  to authenticated
  using (
    exists (
      select 1 from public.users u
      where u.id = (select auth.uid())
        and u.role in ('super_admin', 'support')
        and u.status = 'active'
        and u.deleted_at is null
    )
  );

do $$
begin
  alter publication supabase_realtime add table public.activity_events;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

create table if not exists public.activity_events_archive (
  id uuid primary key,
  type text not null,
  actor_id uuid references public.users (id),
  summary text not null,
  ref text,
  created_at timestamptz not null,
  archived_at timestamptz not null default now()
);

alter table public.activity_events_archive enable row level security;
revoke all on table public.activity_events_archive from public, anon, authenticated, service_role;
grant select, insert on table public.activity_events_archive to service_role;

create or replace function private.archive_old_activity_events()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  moved_count integer;
begin
  with moved as (
    delete from public.activity_events
    where created_at < now() - interval '30 days'
    returning id, type, actor_id, summary, ref, created_at
  ),
  inserted as (
    insert into public.activity_events_archive (id, type, actor_id, summary, ref, created_at)
    select id, type, actor_id, summary, ref, created_at from moved
    on conflict (id) do nothing
    returning 1
  )
  select count(*) into moved_count from inserted;

  return moved_count;
end;
$$;

commit;
