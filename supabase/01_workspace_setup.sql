-- Đảo Tri Thức V2.1A. Chỉ chạy trên dự án đã được chủ tài khoản chọn.
-- Một bản dữ liệu riêng cho mỗi tài khoản giáo viên. Không cấp quyền anon.
begin;
create table public.dao_tri_thuc_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint dtt_payload_shape check (
    jsonb_typeof(payload) = 'object' and payload ? 'banks' and payload ? 'rosters'
    and jsonb_typeof(payload->'banks') = 'array' and jsonb_array_length(payload->'banks') = 12
    and jsonb_typeof(payload->'rosters') = 'object'
    and octet_length(payload::text) <= 4000000
  )
);
alter table public.dao_tri_thuc_workspaces enable row level security;
revoke all on public.dao_tri_thuc_workspaces from public, anon, authenticated;
grant select, insert, update on public.dao_tri_thuc_workspaces to authenticated;
create policy dtt_select_own on public.dao_tri_thuc_workspaces for select to authenticated
  using ((select auth.uid()) = owner_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy dtt_insert_own on public.dao_tri_thuc_workspaces for insert to authenticated
  with check ((select auth.uid()) = owner_id and revision = 1 and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy dtt_update_own on public.dao_tri_thuc_workspaces for update to authenticated
  using ((select auth.uid()) = owner_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false')
  with check ((select auth.uid()) = owner_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
-- The browser uses a compare-and-swap revision filter. Server owns revision and timestamps.
create function public.dtt_workspace_revision() returns trigger language plpgsql security invoker
set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.revision := 1;
  else
    if new.owner_id is distinct from old.owner_id then raise exception 'Owner cannot change'; end if;
    new.revision := old.revision + 1;
  end if;
  new.updated_at := now();
  return new;
end; $$;
revoke all on function public.dtt_workspace_revision() from public, anon, authenticated;
create trigger dtt_workspace_revision before insert or update on public.dao_tri_thuc_workspaces
for each row execute function public.dtt_workspace_revision();
commit;
