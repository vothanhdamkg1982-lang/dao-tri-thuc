-- ĐƯỜNG ĐUA TRI THỨC – RC15.4. Only in ynfazxbozsmgarxipshv.
-- First create/confirm the teacher account in Authentication > Users.
-- Replace the email below with the exact account email. Never put a password here.
begin;
do $$
declare teacher_email text := 'THAY_EMAIL_GIAO_VIEN';
 uid uuid;
begin
 select id into strict uid from auth.users where lower(email)=lower(teacher_email) and email_confirmed_at is not null;
 insert into public.dtt_teachers(user_id,enabled) values(uid,true) on conflict(user_id) do update set enabled=true;
end $$;
commit;
-- Transaction-only database UAT. The synthetic assignment and run are rolled back.
-- Uses simulated JWT claims/roles, not a real teacher sign-in.
begin;
select set_config('dtt.uat.teacher', (select user_id::text from public.dtt_teachers where enabled order by user_id limit 1), true);
select set_config('dtt.uat.assignment', 'uat-rc154-'||gen_random_uuid()::text,true);
select set_config('request.jwt.claim.sub',current_setting('dtt.uat.teacher'),true);
set local role authenticated;
do $$
begin
 if not public.dtt_is_teacher() then raise exception 'Teacher authorization failed'; end if;
 if not public.dtt_register_homework(current_setting('dtt.uat.assignment'),1,'RC154 UAT synthetic',3,1,1,1) then raise exception 'Registration failed'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',true);
set local role anon;
do $$
declare p jsonb:=jsonb_build_object('assignmentId',current_setting('dtt.uat.assignment'),'version',1,'runId','run-uat-rc154-synthetic','name','Học sinh giả lập','cls','3A','mode','all','questions',3,'position',0,'attempts',1,'wrong',0,'finished',false,'seq',1,'elapsedSeconds',0);
begin
 if not public.dtt_submit_homework(p) then raise exception 'Start failed'; end if;
 p:=p||'{"position":1,"seq":2,"elapsedSeconds":10}'::jsonb;
 if not public.dtt_submit_homework(p) then raise exception 'Progress failed'; end if;
 p:=p||'{"position":0,"attempts":2,"wrong":1,"seq":3,"elapsedSeconds":20}'::jsonb;
 if not public.dtt_submit_homework(p) then raise exception 'Retry failed'; end if;
 p:=p||'{"position":3,"finished":true,"seq":4,"elapsedSeconds":45}'::jsonb;
 if not public.dtt_submit_homework(p) or not public.dtt_submit_homework(p) then raise exception 'Completion or idempotence failed'; end if;
 begin
  perform count(*) from public.dtt_homework_runs;
  raise exception 'Anonymous read unexpectedly allowed';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('dtt.uat.teacher'),true);
set local role authenticated;
do $$
declare r public.dtt_homework_runs;
begin
 select * into strict r from public.dtt_homework_runs where assignment_id=current_setting('dtt.uat.assignment');
 if r.progress_score<>10 or r.elapsed_seconds<>45 or not r.finished or r.attempts<>2 then raise exception 'Reporting mismatch'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000000',true);
set local role authenticated;
do $$
begin
 if public.dtt_is_teacher() then raise exception 'Unapproved user accepted'; end if;
 if exists(select 1 from public.dtt_homework_runs where assignment_id=current_setting('dtt.uat.assignment')) then raise exception 'Cross-account read unexpectedly allowed'; end if;
 begin
  perform public.dtt_register_homework('uat-unauthorized',1,'Unauthorized',3,1,1,1);
  raise exception 'Unapproved account can register';
 exception when raise_exception then
  if SQLERRM <> 'teacher authorization required' then raise; end if;
 end;
end $$;
reset role;
rollback;
select 'RC154_SQL_UAT_PASSED' as status;
