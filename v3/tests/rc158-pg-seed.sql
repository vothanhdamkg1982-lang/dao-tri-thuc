INSERT INTO public.dtt_teachers SELECT id,true FROM auth.users;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT public.dtt_register_homework('old-fixture',1,'Old practice',3,2,3,5);
RESET ROLE;
CREATE TEMP TABLE old_snapshot AS SELECT * FROM public.dtt_homework;
\i supabase/005_smart_exam_sync.sql
DO $$ BEGIN
 IF EXISTS(SELECT * FROM old_snapshot EXCEPT SELECT * FROM public.dtt_homework) OR (SELECT count(*) FROM public.dtt_homework)<>1 THEN RAISE EXCEPTION 'legacy changed'; END IF;
END $$;
SET ROLE authenticated;
DO $$ BEGIN
 IF NOT public.dtt_register_smart_homework('se-fixture-v1',1,'Synthetic',1,2,3,5) THEN RAISE EXCEPTION 'register failed'; END IF;
 IF NOT public.dtt_register_smart_homework('se-grade12-v1',1,'Synthetic',12,2,3,5) THEN RAISE EXCEPTION 'grade12 failed'; END IF;
 BEGIN PERFORM public.dtt_register_homework('old-grade12',1,'Invalid',12,2,3,5); RAISE EXCEPTION 'legacy grade bypass'; EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ DECLARE p jsonb := jsonb_build_object('assignmentId','se-fixture-v1','version',1,'runId','run-fixture123','name','Synthetic Student','cls','1A','mode','all','questions',10,'position',1,'attempts',1,'wrong',0,'finished',false,'seq',1,'proof',repeat('a',64)); BEGIN
 IF NOT public.dtt_smart_homework_ready('se-fixture-v1',1) THEN RAISE EXCEPTION 'not ready'; END IF;
 IF has_function_privilege(current_user,'public.dtt_register_smart_homework(text,int,text,int,int,int,int)','EXECUTE') OR has_table_privilege(current_user,'public.dtt_homework_runs','SELECT') THEN RAISE EXCEPTION 'anon privilege leak'; END IF;
 BEGIN PERFORM public.dtt_submit_homework(p || '{"cls":"10A"}'); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'invalid SMART class' THEN RAISE; END IF; END;
 BEGIN PERFORM public.dtt_submit_homework(p-'proof'); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'run proof required' THEN RAISE; END IF; END;
 IF NOT public.dtt_submit_homework(p) THEN RAISE EXCEPTION 'submit failed'; END IF;
 BEGIN PERFORM public.dtt_submit_homework(p || jsonb_build_object('proof',repeat('b',64))); RAISE EXCEPTION 'unexpected success'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'invalid run proof' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ BEGIN IF EXISTS(SELECT FROM public.dtt_homework_runs) THEN RAISE EXCEPTION 'RLS leak'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ BEGIN IF (SELECT count(*) FROM public.dtt_homework_runs)<>1 THEN RAISE EXCEPTION 'missing owner result'; END IF; END $$;
SELECT public.dtt_set_homework_enabled('se-fixture-v1',1,false);
RESET ROLE;
SET ROLE anon;
DO $$ BEGIN IF public.dtt_smart_homework_ready('se-fixture-v1',1) THEN RAISE EXCEPTION 'closed link ready'; END IF; END $$;
RESET ROLE;
SELECT 'PASS isolated PostgreSQL migration, legacy grade, owner RLS, proof, scope, close' AS result;
