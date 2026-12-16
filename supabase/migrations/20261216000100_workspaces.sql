-- One atomic snapshot per personal workspace. Compare revisions before writing.
create table public.flowtask_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  projects jsonb not null check (jsonb_typeof(projects) = 'array' and jsonb_array_length(projects) > 0),
  tasks jsonb not null check (jsonb_typeof(tasks) = 'array'),
  revision integer not null default 1 check (revision > 0)
);

alter table public.flowtask_workspaces enable row level security;
revoke all on public.flowtask_workspaces from public, anon, authenticated;
grant select, insert, update on public.flowtask_workspaces to authenticated;

create policy own_workspace on public.flowtask_workspaces
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
