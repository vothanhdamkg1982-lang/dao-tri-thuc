-- Run after 003 in the dedicated project. All synthetic rows/permissions tests rollback.
begin;
select set_config('dtt.uat.teacher',(select user_id::text from public.dtt_teachers where enabled order by user_id limit 1),true);
select set_config('dtt.uat.assignment','uat-rc156-'||gen_random_uuid()::text,true);
select set_config('request.jwt.claim.sub',current_setting('dtt.uat.teacher'),true);
set local role authenticated;
select public.dtt_register_homework(current_setting('dtt.uat.assignment'),1,'RC156 synthetic rollback',3,1,1,1);
reset role;
select set_config('request.jwt.claim.sub','',true);
set local role anon;
do $$
declare p jsonb:=jsonb_build_object('assignmentId',current_setting('dtt.uat.assignment'),'version',1,'runId','run-uat-rc156-first','name','Học sinh giả lập','cls','3A','mode','all','questions',3,'position',0,'attempts',1,'wrong',0,'finished',false,'seq',1,'elapsedSeconds',0); i int;
begin
 begin perform public.dtt_submit_homework(p); raise exception 'missing proof accepted';
 exception when raise_exception then if sqlerrm<>'run proof required' then raise; end if; end;
 p:=p||jsonb_build_object('proof',repeat('a',64));
 if not public.dtt_submit_homework(p) then raise exception 'start failed'; end if;
 begin perform public.dtt_submit_homework(p||jsonb_build_object('proof',repeat('b',64),'position',1,'seq',2)); raise exception 'wrong proof accepted';
 exception when raise_exception then if sqlerrm<>'invalid run proof' then raise; end if; end;
 begin perform public.dtt_submit_homework(p-'proof'); raise exception 'missing proof replay accepted';
 exception when raise_exception then if sqlerrm<>'invalid run proof' then raise; end if; end;
 p:=p||'{"position":3,"finished":true,"seq":2,"elapsedSeconds":45}'::jsonb;
 if not public.dtt_submit_homework(p) or not public.dtt_submit_homework(p) then raise exception 'finish/replay failed'; end if;
 for i in 1..29 loop
  if not public.dtt_submit_homework(p||jsonb_build_object('runId','run-rc156-cap-'||i)) then raise exception 'quota before threshold'; end if;
 end loop;
 begin perform public.dtt_submit_homework(p||'{"runId":"run-rc156-cap-over"}'::jsonb); raise exception 'rate limit bypassed';
 exception when raise_exception then if sqlerrm<>'student hourly start limit' then raise; end if; end;
 if not public.dtt_submit_homework(p) then raise exception 'quota blocked existing replay'; end if;
 begin perform count(*) from public.dtt_run_proofs; raise exception 'proof read accepted';
 exception when insufficient_privilege then null; end;
 begin perform public.dtt_set_homework_enabled(current_setting('dtt.uat.assignment'),1,false); raise exception 'anon can stop';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000000',true);
set local role authenticated;
do $$ begin
 if exists(select 1 from public.dtt_homework_runs where assignment_id=current_setting('dtt.uat.assignment')) then raise exception 'unauthorized read'; end if;
 begin perform public.dtt_set_homework_enabled(current_setting('dtt.uat.assignment'),1,false); raise exception 'unauthorized stop';
 exception when raise_exception then if sqlerrm<>'teacher authorization required' then raise; end if; end;
end $$;
reset role;
select set_config('request.jwt.claim.sub',current_setting('dtt.uat.teacher'),true);
set local role authenticated;
do $$ begin
 if (select count(*) from public.dtt_homework_runs where assignment_id=current_setting('dtt.uat.assignment') and finished and progress_score=10 and elapsed_seconds=45)<>30 then raise exception 'report mismatch'; end if;
 if not public.dtt_set_homework_enabled(current_setting('dtt.uat.assignment'),1,false) then raise exception 'stop failed'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',true);
set local role anon;
do $$ begin
 begin perform public.dtt_submit_homework(jsonb_build_object('assignmentId',current_setting('dtt.uat.assignment'),'version',1)); raise exception 'disabled assignment accepts';
 exception when raise_exception then if sqlerrm<>'assignment not registered' then raise; end if; end;
end $$;
reset role;
rollback;
select 'RC156_SQL_UAT_PASSED' as status;
