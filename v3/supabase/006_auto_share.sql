-- RC15.9 candidate: apply ONLY to isolated DTT staging, after verified 003 + 005.
-- No live operation is authorized by this file. Public links are practice, not secure exams.
BEGIN;
DO $$ BEGIN
 IF to_regprocedure('public.dtt_register_smart_homework(text,integer,text,integer,integer,integer,integer)') IS NULL
 OR to_regprocedure('public.dtt_set_homework_enabled(text,integer,boolean)') IS NULL
 OR NOT EXISTS(SELECT 1 FROM pg_class WHERE oid='public.dtt_homework_runs'::regclass AND relrowsecurity)
 THEN RAISE EXCEPTION 'RC159 preflight: RC156/158 required'; END IF;
END $$;
CREATE TABLE public.dtt_auto_share (
 code text PRIMARY KEY CHECK(code ~ '^[0-9a-f]{32}$'),
 owner_id uuid NOT NULL REFERENCES auth.users(id),
 source_id text NOT NULL CHECK(source_id ~ '^[A-Za-z0-9_-]{1,96}$'),
 source_version integer NOT NULL CHECK(source_version BETWEEN 1 AND 100000),
 assignment_id text NOT NULL UNIQUE,
 payload jsonb NOT NULL,
 classes text[] NOT NULL DEFAULT '{}',
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz,
 revoked_at timestamptz,
 FOREIGN KEY(assignment_id,source_version) REFERENCES public.dtt_homework(assignment_id,version)
);
ALTER TABLE public.dtt_auto_share ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.dtt_auto_share FROM PUBLIC,anon,authenticated;
CREATE UNIQUE INDEX dtt_share_active_source ON public.dtt_auto_share(owner_id,source_id,source_version) WHERE revoked_at IS NULL;
CREATE FUNCTION public.dtt_share_ready() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT true $$;
CREATE FUNCTION public.dtt_share_publish(p_payload jsonb,p_classes text[],p_expires timestamptz)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid(); src text; ver int; g int; n int; nb int; th int; vd int; sm boolean; c text; code_new text; aid text; old public.dtt_auto_share; normalized jsonb;
BEGIN
 IF uid IS NULL OR NOT public.dtt_is_teacher() THEN RAISE EXCEPTION 'teacher authorization required'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR octet_length(p_payload::text)>4000000 OR p_payload->>'schemaVersion' IS DISTINCT FROM '3'
 OR jsonb_typeof(p_payload->'questions') IS DISTINCT FROM 'array' OR jsonb_typeof(p_payload->'keyPoints') IS DISTINCT FROM 'array'
 THEN RAISE EXCEPTION 'invalid practice payload'; END IF;
 src:=p_payload->>'assignmentId'; ver:=(p_payload->>'version')::int; g:=(p_payload->>'grade')::int;
 sm:=coalesce(p_payload->>'smartExamVersion'='1',false); n:=jsonb_array_length(p_payload->'questions');
 IF src IS NULL OR src !~ '^[A-Za-z0-9_-]{1,96}$' OR src ~ '^(a-share-|se-share-)' OR ver IS NULL OR ver NOT BETWEEN 1 AND 100000
 OR g IS NULL OR g NOT BETWEEN 1 AND 12 OR (NOT sm AND g NOT IN (3,4,5)) OR n NOT BETWEEN 1 AND 1000
 OR coalesce(length(p_payload->>'title'),0) NOT BETWEEN 1 AND 500 OR coalesce(length(p_payload->>'subject'),0) NOT BETWEEN 1 AND 150
 OR p_payload->>'semester' IS NULL OR p_payload->>'semester' NOT IN ('1','2')
 OR (p_payload ? 'smartExamVersion' AND NOT sm) THEN RAISE EXCEPTION 'invalid practice scope'; END IF;
 IF p_payload - ARRAY['schemaVersion','smartExamVersion','assignmentId','version','title','subject','grade','semester','keyPoints','questions'] <> '{}'::jsonb THEN RAISE EXCEPTION 'unexpected private fields'; END IF;
 IF p_classes IS NULL OR cardinality(p_classes)>60 OR array_ndims(p_classes)>1 THEN RAISE EXCEPTION 'invalid classes'; END IF;
 FOREACH c IN ARRAY p_classes LOOP
 IF c IS NULL OR length(c)>12 OR c !~ ('^'||g||'[A-Z/._-][A-Z0-9/._-]*$') THEN RAISE EXCEPTION 'invalid class scope'; END IF;
 END LOOP;
 SELECT coalesce(array_agg(DISTINCT x ORDER BY x),'{}') INTO p_classes FROM unnest(p_classes) x;
 IF p_expires IS NOT NULL AND (p_expires<=now() OR p_expires>now()+interval '366 days') THEN RAISE EXCEPTION 'invalid expiry'; END IF;
 SELECT count(*) FILTER(WHERE q->>'level'='NB'),count(*) FILTER(WHERE q->>'level'='TH'),count(*) FILTER(WHERE q->>'level'='VD') INTO nb,th,vd FROM jsonb_array_elements(p_payload->'questions') q;
 IF nb+th+vd<>n OR EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'questions') q WHERE jsonb_typeof(q)<>'object' OR coalesce(length(q->>'question'),0)=0 OR q->>'grade' IS DISTINCT FROM g::text OR q->>'subject' IS DISTINCT FROM p_payload->>'subject' OR q->>'semester' IS DISTINCT FROM p_payload->>'semester') THEN RAISE EXCEPTION 'invalid question scope'; END IF;
 -- Per-owner serialization prevents concurrent duplicate publications and quota races.
 PERFORM pg_advisory_xact_lock(159006);
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,159));
 SELECT * INTO old FROM public.dtt_auto_share WHERE owner_id=uid AND source_id=src AND source_version=ver AND revoked_at IS NULL;
 IF FOUND THEN
  normalized:=jsonb_set(p_payload,'{assignmentId}',to_jsonb(old.assignment_id));
  IF old.payload<>normalized OR old.classes<>p_classes OR old.expires_at IS DISTINCT FROM p_expires OR (old.expires_at IS NOT NULL AND old.expires_at<=now()) THEN RAISE EXCEPTION 'active share differs or expired; revoke it first'; END IF;
  RETURN jsonb_build_object('code',old.code,'assignment',old.payload,'classes',old.classes,'expiresAt',old.expires_at);
 END IF;
 IF (SELECT count(*) FROM public.dtt_auto_share WHERE owner_id=uid)>=1000 OR (SELECT count(*) FROM public.dtt_auto_share WHERE owner_id=uid AND created_at>=now()-interval '1 day')>=100 THEN RAISE EXCEPTION 'share quota reached'; END IF;
 IF (SELECT coalesce(sum(octet_length(payload::text)),0) FROM public.dtt_auto_share)+octet_length(p_payload::text)>100000000 THEN RAISE EXCEPTION 'share storage quota reached; administrator review required'; END IF;
 code_new:=replace(gen_random_uuid()::text,'-',''); aid:=CASE WHEN sm THEN 'se-share-'||code_new||'-v'||ver ELSE 'a-share-'||code_new END;
 normalized:=jsonb_set(p_payload,'{assignmentId}',to_jsonb(aid));
 IF sm THEN PERFORM public.dtt_register_smart_homework(aid,ver,p_payload->>'title',g,nb,th,vd);
 ELSE PERFORM public.dtt_register_homework(aid,ver,p_payload->>'title',g,nb,th,vd); END IF;
 INSERT INTO public.dtt_auto_share(code,owner_id,source_id,source_version,assignment_id,payload,classes,expires_at)
 VALUES(code_new,uid,src,ver,aid,normalized,p_classes,p_expires);
 RETURN jsonb_build_object('code',code_new,'assignment',normalized,'classes',p_classes,'expiresAt',p_expires);
END $$;
CREATE FUNCTION public.dtt_share_get(p_code text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('code',s.code,'assignment',s.payload,'classes',s.classes,'expiresAt',s.expires_at)
 FROM public.dtt_auto_share s WHERE s.code=p_code AND s.revoked_at IS NULL AND (s.expires_at IS NULL OR s.expires_at>now())
 AND EXISTS(SELECT 1 FROM public.dtt_teachers t WHERE t.user_id=s.owner_id AND t.enabled)
$$;
CREATE FUNCTION public.dtt_share_list(p_source text,p_version int) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT public.dtt_is_teacher() THEN RAISE EXCEPTION 'teacher authorization required'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('code',s.code,'classes',s.classes,'expiresAt',s.expires_at,'revokedAt',s.revoked_at) ORDER BY s.created_at DESC) FROM (SELECT * FROM public.dtt_auto_share WHERE owner_id=auth.uid() AND source_id=p_source AND source_version=p_version ORDER BY created_at DESC LIMIT 20) s),'[]');
END $$;
CREATE FUNCTION public.dtt_share_revoke(p_code text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s public.dtt_auto_share;
BEGIN
 IF NOT public.dtt_is_teacher() THEN RAISE EXCEPTION 'teacher authorization required'; END IF;
 SELECT * INTO s FROM public.dtt_auto_share WHERE code=p_code AND owner_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'share not owned'; END IF;
 PERFORM public.dtt_set_homework_enabled(s.assignment_id,s.source_version,false);
 UPDATE public.dtt_auto_share SET revoked_at=coalesce(revoked_at,now()) WHERE code=p_code;
 RETURN true;
END $$;
CREATE FUNCTION public.dtt_share_result_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s public.dtt_auto_share;
BEGIN
 IF new.assignment_id ~ '^(a-share-|se-share-)' THEN
 SELECT * INTO s FROM public.dtt_auto_share WHERE assignment_id=new.assignment_id AND source_version=new.version;
 IF NOT FOUND OR s.revoked_at IS NOT NULL OR (s.expires_at IS NOT NULL AND s.expires_at<=now()) OR NOT EXISTS(SELECT 1 FROM public.dtt_teachers t WHERE t.user_id=s.owner_id AND t.enabled) THEN RAISE EXCEPTION 'share not active'; END IF;
 IF cardinality(s.classes)>0 AND NOT new.student_class=ANY(s.classes) THEN RAISE EXCEPTION 'class not allowed'; END IF;
 END IF;
 RETURN new;
END $$;
CREATE TRIGGER dtt_share_result_guard BEFORE INSERT OR UPDATE ON public.dtt_homework_runs FOR EACH ROW EXECUTE FUNCTION public.dtt_share_result_guard();
REVOKE ALL ON FUNCTION public.dtt_share_ready(),public.dtt_share_publish(jsonb,text[],timestamptz),public.dtt_share_get(text),public.dtt_share_list(text,int),public.dtt_share_revoke(text),public.dtt_share_result_guard() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.dtt_share_ready(),public.dtt_share_get(text) TO anon,authenticated;
GRANT EXECUTE ON FUNCTION public.dtt_share_publish(jsonb,text[],timestamptz),public.dtt_share_list(text,int),public.dtt_share_revoke(text) TO authenticated;
DO $$ BEGIN
 IF has_table_privilege('anon','public.dtt_auto_share','SELECT') OR has_table_privilege('authenticated','public.dtt_auto_share','INSERT') OR has_function_privilege('anon','public.dtt_share_publish(jsonb,text[],timestamptz)','EXECUTE') OR has_function_privilege('anon','public.dtt_share_list(text,int)','EXECUTE') OR has_function_privilege('anon','public.dtt_share_revoke(text)','EXECUTE') THEN RAISE EXCEPTION 'share privileges invalid'; END IF;
END $$;
COMMIT;
