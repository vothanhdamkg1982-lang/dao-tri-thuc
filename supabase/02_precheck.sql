-- Run after setup, read-only. Does not expose student data.
select '01_table_exists' as check_name, to_regclass('public.dao_tri_thuc_workspaces') is not null as passed
union all select '02_rls_enabled', coalesce((select relrowsecurity from pg_class where oid=to_regclass('public.dao_tri_thuc_workspaces')),false)
union all select '03_three_policies', (select count(*)=3 from pg_policies where schemaname='public' and tablename='dao_tri_thuc_workspaces')
union all select '04_anon_no_read', not has_table_privilege('anon','public.dao_tri_thuc_workspaces','SELECT')
union all select '05_anon_no_write', not has_table_privilege('anon','public.dao_tri_thuc_workspaces','INSERT,UPDATE,DELETE')
union all select '06_authenticated_no_delete', not has_table_privilege('authenticated','public.dao_tri_thuc_workspaces','DELETE')
union all select '07_revision_trigger', exists(select 1 from pg_trigger where tgrelid=to_regclass('public.dao_tri_thuc_workspaces') and tgname='dtt_workspace_revision' and tgenabled='O');
