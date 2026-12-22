-- ĐƯỜNG ĐUA TRI THỨC – RC15.4
-- Install ONLY in project ynfazxbozsmgarxipshv. Do not run in Bầu Cử Pro.
-- No changes to existing app tables, auth users or V2/IndexedDB.
begin;
-- Teacher allowlist: only a project administrator can add a confirmed Auth user.
create table if not exists public.dtt_teachers (user_id uuid primary key references auth.users(id), enabled boolean not null default true);
alter table public.dtt_teachers enable row level security;
revoke all on public.dtt_teachers from public,anon,authenticated;
create or replace function public.dtt_is_teacher() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.dtt_teachers t where t.user_id=auth.uid() and t.enabled);
$$;
revoke all on function public.dtt_is_teacher() from public,anon,authenticated;
grant execute on function public.dtt_is_teacher() to authenticated;
create table if not exists public.dtt_homework (
  assignment_id text not null check (assignment_id ~ '^[A-Za-z0-9_-]{1,96}$'),
  version integer not null check (version between 1 and 100000),
  owner_id uuid not null references auth.users(id),
  title text not null check (char_length(title) between 1 and 500),
  grade integer not null check (grade in (3,4,5)),
  nb int not null check (nb between 0 and 1000),
  th int not null check (th between 0 and 1000),
  vd int not null check (vd between 0 and 1000),
  enabled boolean not null default true,
  primary key (assignment_id,version),
  check(nb+th+vd between 1 and 1000)
);
create table if not exists public.dtt_homework_runs (
  assignment_id text not null, version integer not null,
  run_id text not null check (run_id ~ '^run-[A-Za-z0-9_-]{8,96}$'),
  student_name text not null check(char_length(student_name) between 2 and 80),
  student_class text not null check(char_length(student_class) between 2 and 12),
  mode text not null check(mode in ('all','TRAIN','NB','TH','VD')),
  questions int not null check(questions between 1 and 1000),
  position int not null check(position between 0 and questions),
  attempts int not null check(attempts between 1 and 10000),
  wrong int not null check(wrong=attempts-1),
  finished boolean not null check(finished=(position=questions)),
  seq int not null check(seq between 1 and 100000),
  received_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(assignment_id,version,run_id),
  foreign key(assignment_id,version) references public.dtt_homework(assignment_id,version)
);
alter table public.dtt_homework_runs add column if not exists elapsed_seconds integer not null default 0 check(elapsed_seconds between 0 and 604800);
alter table public.dtt_homework_runs add column if not exists progress_score numeric(5,2) generated always as (round(position::numeric * 10 / nullif(questions,0),2)) stored;
alter table public.dtt_homework enable row level security;
alter table public.dtt_homework_runs enable row level security;
revoke all on public.dtt_homework,public.dtt_homework_runs from public,anon,authenticated;
grant select on public.dtt_homework,public.dtt_homework_runs to authenticated;
drop policy if exists dtt_teacher_homework on public.dtt_homework;
create policy dtt_teacher_homework on public.dtt_homework for select to authenticated using(owner_id=auth.uid() and public.dtt_is_teacher());
drop policy if exists dtt_teacher_runs on public.dtt_homework_runs;
create policy dtt_teacher_runs on public.dtt_homework_runs for select to authenticated using(public.dtt_is_teacher() and exists(select 1 from public.dtt_homework h where h.assignment_id=dtt_homework_runs.assignment_id and h.version=dtt_homework_runs.version and h.owner_id=auth.uid()));
create or replace function public.dtt_register_homework(p_assignment_id text,p_version int,p_title text,p_grade int,p_nb int,p_th int,p_vd int)
returns boolean language plpgsql security definer set search_path='' as $$
declare h public.dtt_homework;
begin
 if not public.dtt_is_teacher() then raise exception 'teacher authorization required'; end if;
 insert into public.dtt_homework(assignment_id,version,owner_id,title,grade,nb,th,vd)
 values(p_assignment_id,p_version,auth.uid(),p_title,p_grade,p_nb,p_th,p_vd)
 on conflict(assignment_id,version) do nothing;
 select * into h from public.dtt_homework where assignment_id=p_assignment_id and version=p_version;
 if h.owner_id is distinct from auth.uid() or (h.grade,h.nb,h.th,h.vd) is distinct from (p_grade,p_nb,p_th,p_vd) then raise exception 'assignment ownership or version mismatch'; end if;
 return true;
end $$;
revoke all on function public.dtt_register_homework(text,int,text,int,int,int,int) from public,anon,authenticated;
grant execute on function public.dtt_register_homework(text,int,text,int,int,int,int) to authenticated;

-- Deliberately no SELECT, UPDATE or DELETE for anonymous learners.
-- Public links are practice, not authenticated exams; names are self-declared.
create or replace function public.dtt_submit_homework(p jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare h public.dtt_homework; n int; r public.dtt_homework_runs; m text; nm text; cl text; elapsed int;
begin
 if p is null or pg_column_size(p)>4096 then raise exception 'invalid result'; end if;
 select * into h from public.dtt_homework where assignment_id=p->>'assignmentId' and version=(p->>'version')::int and enabled;
 if not found then raise exception 'assignment not registered'; end if;
 m:=p->>'mode'; nm:=btrim(p->>'name'); cl:=upper(btrim(p->>'cls'));
 n:=case m when 'NB' then h.nb when 'TH' then h.th when 'VD' then h.vd when 'all' then h.nb+h.th+h.vd when 'TRAIN' then case when least(h.nb,h.th,h.vd)>0 then h.nb+h.th+h.vd else 0 end else 0 end;
 elapsed:=coalesce((p->>'elapsedSeconds')::int,0);
 if elapsed not between 0 and 604800 then raise exception 'invalid duration'; end if;
 if n<1 or (p->>'questions')::int is distinct from n or cl !~ ('^'||h.grade||'[A-Z0-9/._-]{1,11}$') or nm is null or nm ~ '[[:cntrl:]]' then raise exception 'invalid scope or identity'; end if;
 insert into public.dtt_homework_runs(assignment_id,version,run_id,student_name,student_class,mode,questions,position,attempts,wrong,finished,seq,elapsed_seconds)
 values(h.assignment_id,h.version,p->>'runId',nm,cl,m,n,(p->>'position')::int,(p->>'attempts')::int,(p->>'wrong')::int,(p->>'finished')::boolean,(p->>'seq')::int,elapsed)
 on conflict(assignment_id,version,run_id) do update set position=excluded.position,attempts=excluded.attempts,wrong=excluded.wrong,finished=excluded.finished,seq=excluded.seq,elapsed_seconds=greatest(public.dtt_homework_runs.elapsed_seconds,excluded.elapsed_seconds),updated_at=now()
 where public.dtt_homework_runs.student_name=excluded.student_name and public.dtt_homework_runs.student_class=excluded.student_class and public.dtt_homework_runs.mode=excluded.mode and not public.dtt_homework_runs.finished
 and excluded.seq>public.dtt_homework_runs.seq and excluded.attempts>=public.dtt_homework_runs.attempts
 and (excluded.attempts>public.dtt_homework_runs.attempts or excluded.position>=public.dtt_homework_runs.position);
 select * into r from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version and run_id=p->>'runId';
 if r.student_name is distinct from nm or r.student_class is distinct from cl or r.mode is distinct from m or r.seq<(p->>'seq')::int or (r.seq=(p->>'seq')::int and (r.position,r.attempts,r.wrong,r.finished) is distinct from ((p->>'position')::int,(p->>'attempts')::int,(p->>'wrong')::int,(p->>'finished')::boolean)) then raise exception 'conflicting result'; end if;
 return true;
end $$;
revoke all on function public.dtt_submit_homework(jsonb) from public,anon,authenticated;
grant execute on function public.dtt_submit_homework(jsonb) to anon,authenticated;
-- Structural checks. Any failed check rolls back this migration.
do $$
begin
 if has_table_privilege('anon','public.dtt_homework_runs','SELECT') or has_table_privilege('anon','public.dtt_homework_runs','INSERT') or has_table_privilege('authenticated','public.dtt_homework_runs','INSERT') or has_table_privilege('authenticated','public.dtt_teachers','SELECT') or has_function_privilege('anon','public.dtt_register_homework(text,integer,text,integer,integer,integer,integer)','EXECUTE') or not has_function_privilege('anon','public.dtt_submit_homework(jsonb)','EXECUTE') then raise exception 'DTT privileges check failed'; end if;
 if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('dtt_teachers','dtt_homework','dtt_homework_runs') and c.relrowsecurity)<>3 then raise exception 'DTT RLS check failed'; end if;
end $$;
commit;
select 'RC154_SCHEMA_READY' as status, (select count(*) from public.dtt_teachers where enabled) as enabled_teachers;

