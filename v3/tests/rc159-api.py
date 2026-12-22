"""Actual local PostgREST HTTP, synthetic JWT, no live service credentials."""
import base64, hashlib, hmac, json, time, urllib.request, urllib.error
base='http://127.0.0.1:3000'
secret=b'rc159-disposable-postgrest-fixture-key-2026'
def token(sub):
    enc=lambda x:base64.urlsafe_b64encode(json.dumps(x,separators=(',',':')).encode()).rstrip(b'=')
    p=enc({'alg':'HS256','typ':'JWT'})+b'.'+enc({'role':'authenticated','sub':sub,'exp':int(time.time())+600})
    return (p+b'.'+base64.urlsafe_b64encode(hmac.new(secret,p,hashlib.sha256).digest()).rstrip(b'=')).decode()
t1=token('00000000-0000-0000-0000-000000000001');t2=token('00000000-0000-0000-0000-000000000002')
def rpc(name,body,t=None,ok=True):
    h={'Content-Type':'application/json'}
    if t:h['Authorization']='Bearer '+t
    req=urllib.request.Request(base+'/rpc/'+name,json.dumps(body).encode(),h)
    try:
        with urllib.request.urlopen(req,timeout=10) as r:
            result=json.load(r)
            assert ok,(name,'unexpected success')
            return result
    except urllib.error.HTTPError as e:
        assert not ok,(name,e.code,e.read().decode())
        return e.code
a=dict(schemaVersion=3,assignmentId='a-http-fixture',version=1,title='HTTP fixture',subject='Tin học',grade=3,semester=1,keyPoints=['fixture'],questions=[dict(question='fixture',level='NB',grade=3,subject='Tin học',semester=1)])
p=dict(p_payload=a,p_classes=['3A','3B'],p_expires=None)
assert rpc('dtt_share_ready',{}) is True
assert rpc('dtt_share_publish',p,ok=False) in (401,403,404)
r=rpc('dtt_share_publish',p,t1); assert len(r['code'])==32
assert rpc('dtt_share_publish',p,t1)==r
assert rpc('dtt_share_get',{'p_code':r['code']})==r
assert rpc('dtt_share_list',dict(p_source=a['assignmentId'],p_version=1),t2)==[]
assert rpc('dtt_share_revoke',{'p_code':r['code']},t2,ok=False)>=400
assert rpc('dtt_share_revoke',{'p_code':r['code']},t1) is True
assert rpc('dtt_share_get',{'p_code':r['code']}) is None
print('PASS real disposable PostgREST HTTP: anon denial, teacher JWT, idempotency, public resolution, cross-owner denial, revocation.')
