-- RC15.6: only project ynfazxbozsmgarxipshv, after RC15.4 migration.
-- Additive; existing registered assignments and old runs keep legacy compatibility.
-- No student data is deleted. New assignments require a per-run proof (not identity verification).
BEGIN;
alter table public.dtt_homework add column if not exists require_proof boolean not null default false;
alter table public.dtt_homework alter column require_proof set default true;
create table if not exists public.dtt_run_proofs (
 assignment_id text not null, version int not null, run_id text not null,
 proof_hash bytea not null check(octet_length(proof_hash)=32),
 primary key(assignment_id,version,run_id),
 foreign key(assignment_id,version,run_id) references public.dtt_homework_runs(assignment_id,version,run_id) on delete cascade
);
alter table public.dtt_run_proofs enable row level security;
revoke all on public.dtt_run_proofs from public,anon,authenticated;
create index if not exists dtt_runs_received_idx on public.dtt_homework_runs(assignment_id,version,received_at);
create or replace function public.dtt_set_homework_enabled(p_assignment_id text,p_version int,p_enabled boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.dtt_is_teacher() then raise exception 'teacher authorization required'; end if;
 update public.dtt_homework set enabled=p_enabled where assignment_id=p_assignment_id and version=p_version and owner_id=auth.uid();
 if not found then raise exception 'assignment not owned'; end if;
 return true;
end $$;
revoke all on function public.dtt_set_homework_enabled(text,int,boolean) from public,anon,authenticated;
grant execute on function public.dtt_set_homework_enabled(text,int,boolean) to authenticated;
create or replace function public.dtt_submit_homework(p jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare h public.dtt_homework; n int; r public.dtt_homework_runs; m text; nm text; cl text; elapsed int; proof text; prior_hash bytea; is_new boolean;
begin
 if p is null or pg_column_size(p)>4096 then raise exception 'invalid result'; end if;
 select * into h from public.dtt_homework where assignment_id=p->>'assignmentId' and version=(p->>'version')::int and enabled for update;
 if not found then raise exception 'assignment not registered'; end if;
 m:=p->>'mode'; nm:=btrim(p->>'name'); cl:=upper(btrim(p->>'cls'));
 n:=case m when 'NB' then h.nb when 'TH' then h.th when 'VD' then h.vd when 'all' then h.nb+h.th+h.vd when 'TRAIN' then case when least(h.nb,h.th,h.vd)>0 then h.nb+h.th+h.vd else 0 end else 0 end;
 elapsed:=coalesce((p->>'elapsedSeconds')::int,0);
 if elapsed not between 0 and 604800 then raise exception 'invalid duration'; end if;
 if n<1 or (p->>'questions')::int is distinct from n or cl !~ ('^'||h.grade||'[A-Z0-9/._-]{1,11}$') or nm is null or nm ~ '[[:cntrl:]]' then raise exception 'invalid scope or identity'; end if;
 -- Serialized per assignment: only new runs consume the quota; retries/replays do not.
 proof:=p->>'proof';
 if proof is not null and proof !~ '^[0-9a-f]{64}$' then raise exception 'invalid run proof'; end if;
 select not exists(select 1 from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version and run_id=p->>'runId') into is_new;
 select proof_hash into prior_hash from public.dtt_run_proofs where assignment_id=h.assignment_id and version=h.version and run_id=p->>'runId';
 if prior_hash is not null and (proof is null or prior_hash is distinct from sha256(convert_to(proof,'UTF8'))) then raise exception 'invalid run proof'; end if;
 if is_new then
  if h.require_proof and proof is null then raise exception 'run proof required'; end if;
  if (select count(*) from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version)>=25000 then raise exception 'assignment total start limit'; end if;
  if (select count(*) from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version and received_at>=now()-interval '24 hours')>=1500 then raise exception 'assignment daily start limit'; end if;
  if (select count(*) from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version and received_at>=now()-interval '1 hour' and student_class=cl and lower(regexp_replace(btrim(student_name),'[[:space:]]+',' ','g'))=lower(regexp_replace(nm,'[[:space:]]+',' ','g')))>=30 then raise exception 'student hourly start limit'; end if;
 end if;
 insert into public.dtt_homework_runs(assignment_id,version,run_id,student_name,student_class,mode,questions,position,attempts,wrong,finished,seq,elapsed_seconds)
 values(h.assignment_id,h.version,p->>'runId',nm,cl,m,n,(p->>'position')::int,(p->>'attempts')::int,(p->>'wrong')::int,(p->>'finished')::boolean,(p->>'seq')::int,elapsed)
 on conflict(assignment_id,version,run_id) do update set position=excluded.position,attempts=excluded.attempts,wrong=excluded.wrong,finished=excluded.finished,seq=excluded.seq,elapsed_seconds=greatest(public.dtt_homework_runs.elapsed_seconds,excluded.elapsed_seconds),updated_at=now()
 where public.dtt_homework_runs.student_name=excluded.student_name and public.dtt_homework_runs.student_class=excluded.student_class and public.dtt_homework_runs.mode=excluded.mode and not public.dtt_homework_runs.finished
 and excluded.seq>public.dtt_homework_runs.seq and excluded.attempts>=public.dtt_homework_runs.attempts
 and (excluded.attempts>public.dtt_homework_runs.attempts or excluded.position>=public.dtt_homework_runs.position);
 select * into r from public.dtt_homework_runs where assignment_id=h.assignment_id and version=h.version and run_id=p->>'runId';
 if r.student_name is distinct from nm or r.student_class is distinct from cl or r.mode is distinct from m or r.seq<(p->>'seq')::int or (r.seq=(p->>'seq')::int and (r.position,r.attempts,r.wrong,r.finished) is distinct from ((p->>'position')::int,(p->>'attempts')::int,(p->>'wrong')::int,(p->>'finished')::boolean)) then raise exception 'conflicting result'; end if;
 if is_new and proof is not null then
  insert into public.dtt_run_proofs(assignment_id,version,run_id,proof_hash) values(h.assignment_id,h.version,p->>'runId',sha256(convert_to(proof,'UTF8')));
 end if;
 return true;
end $$;
revoke all on function public.dtt_submit_homework(jsonb) from public,anon,authenticated;
grant execute on function public.dtt_submit_homework(jsonb) to anon,authenticated;

do $$
begin
 if has_table_privilege('anon','public.dtt_run_proofs','SELECT') or has_table_privilege('authenticated','public.dtt_run_proofs','SELECT') or has_table_privilege('anon','public.dtt_run_proofs','INSERT') or has_function_privilege('anon','public.dtt_set_homework_enabled(text,integer,boolean)','EXECUTE') then raise exception 'RC156 privilege check failed'; end if;
 if not (select relrowsecurity from pg_class where oid='public.dtt_run_proofs'::regclass) then raise exception 'RC156 proof RLS missing'; end if;
end $$;
COMMIT;
select 'RC156_SCHEMA_READY' as status;
