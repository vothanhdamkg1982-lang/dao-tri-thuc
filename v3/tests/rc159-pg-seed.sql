-- Runs only after 001/003/005 and their isolated fixture. 006 is additive.
\i supabase/006_auto_share.sql
CREATE TEMP TABLE old_rows AS SELECT * FROM public.dtt_homework;
CREATE TEMP TABLE share_fixture(code text,aid text,ver integer);
GRANT ALL ON share_fixture TO authenticated,anon;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE a jsonb:=jsonb_build_object('schemaVersion',3,'assignmentId','a-source-fixture','version',1,'title','Private fixture','subject','Tin học','grade',3,'semester',1,'keyPoints',jsonb_build_array('fixture'),'questions',jsonb_build_array(jsonb_build_object('question','fixture','level','NB','grade',3,'subject','Tin học','semester',1))); r jsonb; BEGIN
 r:=public.dtt_share_publish(a,ARRAY['3B','3A'],NULL);
 IF r->>'code' IS NULL OR r->'classes'<>'["3A","3B"]'::jsonb THEN RAISE EXCEPTION 'publish failed'; END IF;
 IF public.dtt_share_publish(a,ARRAY['3A','3B'],NULL)<>r THEN RAISE EXCEPTION 'duplicate share'; END IF;
 BEGIN PERFORM public.dtt_share_publish(a,ARRAY['3C'],NULL); RAISE EXCEPTION 'expected mismatch'; EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'active share differs%' THEN RAISE; END IF; END;
 INSERT INTO share_fixture VALUES(r->>'code',r->'assignment'->>'assignmentId',1);
 r:=public.dtt_share_publish(a||'{"smartExamVersion":1,"assignmentId":"se-fixture","grade":12,"questions":[{"question":"fixture","level":"NB","grade":12,"subject":"Tin học","semester":1}]}',ARRAY['12A'],NULL);
 IF r->'assignment'->>'assignmentId' NOT LIKE 'se-share-%' THEN RAISE EXCEPTION 'SMART publish failed'; END IF;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ DECLARE f share_fixture; p jsonb; BEGIN
 SELECT * INTO f FROM share_fixture;
 IF public.dtt_share_get(f.code) IS NULL THEN RAISE EXCEPTION 'public read failed'; END IF;
 IF public.dtt_share_get(repeat('0',32)) IS NOT NULL THEN RAISE EXCEPTION 'unknown share leak'; END IF;
 IF has_table_privilege(current_user,'public.dtt_auto_share','SELECT') OR has_function_privilege(current_user,'public.dtt_share_publish(jsonb,text[],timestamptz)','EXECUTE') THEN RAISE EXCEPTION 'anon grants'; END IF;
 p:=jsonb_build_object('assignmentId',f.aid,'version',1,'runId','run-sharefixture123','name','Fixture Student','cls','3C','mode','all','questions',1,'position',1,'attempts',1,'wrong',0,'finished',true,'seq',1,'proof',repeat('a',64));
 BEGIN PERFORM public.dtt_submit_homework(p); RAISE EXCEPTION 'expected class rejection'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'class not allowed' THEN RAISE; END IF; END;
 IF NOT public.dtt_submit_homework(p||'{"cls":"3A"}') THEN RAISE EXCEPTION 'result failed'; END IF;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ DECLARE f share_fixture; BEGIN
 SELECT * INTO f FROM share_fixture;
 IF public.dtt_share_list('a-source-fixture',1)<>'[]'::jsonb THEN RAISE EXCEPTION 'owner list leak'; END IF;
 BEGIN PERFORM public.dtt_share_revoke(f.code); RAISE EXCEPTION 'expected denial'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'share not owned' THEN RAISE; END IF; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
-- RPC writes and fresh anon reads are distinct HTTP transactions. A STABLE resolver
-- in the same SQL expression as a volatile write can see the pre-write snapshot.
DO $$ DECLARE f share_fixture; BEGIN
 SELECT * INTO f FROM share_fixture;
 IF NOT public.dtt_share_revoke(f.code) THEN RAISE EXCEPTION 'revoke write failed'; END IF;
 IF (SELECT count(*) FROM public.dtt_homework_runs WHERE assignment_id=f.aid)<>1 THEN RAISE EXCEPTION 'historical result removed'; END IF;
 IF EXISTS(SELECT 1 FROM public.dtt_homework WHERE assignment_id=f.aid AND enabled) THEN RAISE EXCEPTION 'homework still enabled'; END IF;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ DECLARE f share_fixture; p jsonb; BEGIN
 SELECT * INTO f FROM share_fixture;
 IF public.dtt_share_get(f.code) IS NOT NULL THEN RAISE EXCEPTION 'revoked link still resolves in fresh statement'; END IF;
 p:=jsonb_build_object('assignmentId',f.aid,'version',1,'runId','run-sharefixture456','name','Fixture Student','cls','3A','mode','all','questions',1,'position',1,'attempts',1,'wrong',0,'finished',true,'seq',1,'proof',repeat('b',64));
 BEGIN PERFORM public.dtt_submit_homework(p); RAISE EXCEPTION 'revoked result accepted'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'assignment not registered' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
DO $$ BEGIN IF EXISTS(SELECT * FROM old_rows EXCEPT SELECT * FROM public.dtt_homework) THEN RAISE EXCEPTION 'old row modified'; END IF; END $$;
SELECT 'PASS RC159 PostgreSQL share publish, idempotency, SMART, ACL, owner isolation, class enforcement, revoke, legacy rows';
