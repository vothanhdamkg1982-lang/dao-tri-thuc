-- RC15.8 SMART: candidate migration; DO NOT run against production without separate review and explicit approval.
-- Dedicated Đường Đua Tri Thức project only. Apply after RC15.6. No row updates/deletes.
-- Existing public learner result endpoint, proof, rate limits and RLS remain unchanged.
BEGIN;
do $$
begin
 if to_regclass('public.dtt_homework') is null or to_regclass('public.dtt_run_proofs') is null
  or to_regprocedure('public.dtt_set_homework_enabled(text,integer,boolean)') is null
  or not (select relrowsecurity from pg_class where oid='public.dtt_homework'::regclass)
  or not (select relrowsecurity from pg_class where oid='public.dtt_homework_runs'::regclass)
  or not (select relrowsecurity from pg_class where oid='public.dtt_run_proofs'::regclass)
  or not exists(select 1 from pg_constraint where conrelid='public.dtt_homework'::regclass and conname='dtt_homework_grade_check' and contype='c' and regexp_replace(pg_get_constraintdef(oid),'[[:space:]]','','g')='CHECK((grade=ANY(ARRAY[3,4,5])))')
  or exists(select 1 from public.dtt_homework where assignment_id like 'se-%')
  or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='dtt_homework' and column_name='require_proof' and column_default='true')
  then raise exception 'RC158 preflight failed; verify exact RC156 schema and no pre-existing SMART IDs'; end if;
end $$;
-- Preserve old grade whitelist unless using the new SMART namespace.
alter table public.dtt_homework add constraint dtt_homework_grade_rc158 check (grade in (3,4,5) or (assignment_id like 'se-%' and grade between 1 and 12));
alter table public.dtt_homework add constraint dtt_homework_smart_proof_rc158 check (assignment_id not like 'se-%' or require_proof);
alter table public.dtt_homework drop constraint dtt_homework_grade_check;
-- Wrapper preserves owner authorization, id/version and counts from RC154, while requiring smart prefix.
create function public.dtt_register_smart_homework(p_assignment_id text,p_version int,p_title text,p_grade int,p_nb int,p_th int,p_vd int)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.dtt_is_teacher() or p_assignment_id !~ '^se-[A-Za-z0-9_-]{1,70}-v[0-9]+$' or p_grade not between 1 and 12 then raise exception 'invalid SMART scope or teacher'; end if;
 return public.dtt_register_homework(p_assignment_id,p_version,p_title,p_grade,p_nb,p_th,p_vd);
end $$;
revoke all on function public.dtt_register_smart_homework(text,int,text,int,int,int,int) from public,anon,authenticated;
grant execute on function public.dtt_register_smart_homework(text,int,text,int,int,int,int) to authenticated;
-- Anonymous readiness exposes only a boolean for public SMART practice link, not names/results.
create function public.dtt_smart_homework_ready(p_assignment_id text,p_version int)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p_assignment_id like 'se-%' and exists(select 1 from public.dtt_homework h where h.assignment_id=p_assignment_id and h.version=p_version and h.enabled and h.require_proof),false);
$$;
revoke all on function public.dtt_smart_homework_ready(text,int) from public,anon,authenticated;
grant execute on function public.dtt_smart_homework_ready(text,int) to anon,authenticated;
-- SMART class prefix cannot confuse grade 1 with 10/11/12. Existing rows and legacy class behavior unchanged.
create function public.dtt_smart_class_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare g int;
begin
 if new.assignment_id like 'se-%' then
  select grade into g from public.dtt_homework where assignment_id=new.assignment_id and version=new.version;
  if g is null or new.student_class !~ ('^'||g||'[A-Z/._-][A-Z0-9/._-]{0,10}$') then raise exception 'invalid SMART class'; end if;
 end if;
 return new;
end $$;
revoke all on function public.dtt_smart_class_guard() from public,anon,authenticated;
create trigger dtt_smart_class_guard before insert or update on public.dtt_homework_runs for each row execute function public.dtt_smart_class_guard();
do $$
begin
 if has_function_privilege('anon','public.dtt_register_smart_homework(text,int,text,int,int,int,int)','EXECUTE')
  or has_table_privilege('anon','public.dtt_homework_runs','SELECT')
  or has_table_privilege('anon','public.dtt_homework_runs','INSERT')
  or has_table_privilege('authenticated','public.dtt_run_proofs','SELECT')
  or not has_function_privilege('anon','public.dtt_smart_homework_ready(text,int)','EXECUTE')
  then raise exception 'SMART grants check failed'; end if;
end $$;
COMMIT;
select 'RC158_SMART_SCHEMA_READY' as status;
