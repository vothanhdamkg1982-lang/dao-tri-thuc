-- Disposable local API harness: no Supabase secrets.
CREATE ROLE authenticator LOGIN NOINHERIT PASSWORD 'fixture-only';
GRANT anon,authenticated TO authenticator;
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid
$$;
GRANT USAGE ON SCHEMA public TO anon,authenticated;
