/* Opt-in live RPC test: only synthetic assignment; never uses admin/teacher credentials. */
const fs=require('node:fs'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const cfg=fs.readFileSync(require.resolve('../js/results-config.js'),'utf8');
const [,url,key]=cfg.match(/url:'([^']+)',key:'([^']+)'/)||[];
if(process.env.DTT_LIVE_UAT!=='1'||url!=='https://ynfazxbozsmgarxipshv.supabase.co'||!key?.startsWith('sb_publishable_'))throw Error('Explicit DTT_LIVE_UAT=1 and dedicated project required.');
const assignmentId='rc155-live-uat-20261222';
let check=0;
async function request(path,body){const response=await fetch(url+path,{headers:{apikey:key,'Content-Type':'application/json'},...(body?{method:'POST',body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)});return {status:response.status,data:await response.json().catch(()=>null)}}
async function reject(label,path,body,status){let r=await request(path,body);assert.equal(r.status,status,label);check++;console.log('PASS',label,r.status,r.data?.code||'')}
async function accept(label,p){let r=await request('/rest/v1/rpc/dtt_submit_homework',{p});assert.equal(r.status,200,label+': '+JSON.stringify(r.data));assert.equal(r.data,true);check++;console.log('PASS',label,r.status)}
(async()=>{
 let r=await request('/auth/v1/settings');assert.equal(r.status,200);check++;console.log('PASS auth API; public signup disabled:',r.data?.disable_signup);
 for(const [label,table] of [['anonymous result read','dtt_homework_runs'],['anonymous assignment read','dtt_homework'],['anonymous teacher read','dtt_teachers']])await reject(label,'/rest/v1/'+table+'?select=*&limit=0',null,401);
 await reject('anonymous teacher check','/rest/v1/rpc/dtt_is_teacher',{},401);
 await reject('anonymous registration','/rest/v1/rpc/dtt_register_homework',{p_assignment_id:'rc155-denied-probe',p_version:1,p_title:'UAT no write',p_grade:3,p_nb:1,p_th:1,p_vd:1},401);
 const probe={assignmentId,version:1,runId:'run-'+randomUUID(),name:'Học sinh giả lập UAT',cls:'3A',mode:'all',questions:3,position:0,attempts:1,wrong:0,finished:false,seq:1,elapsedSeconds:0};
 await reject('unregistered assignment','/rest/v1/rpc/dtt_submit_homework',{p:{...probe,assignmentId:assignmentId+'-missing'}},400);
 for(const mode of ['NB','TH','VD','TRAIN','all']){
  const n=['TRAIN','all'].includes(mode)?3:1,p={...probe,runId:'run-'+randomUUID(),mode,questions:n};
  await accept(mode+' start',p);
  if(mode==='TRAIN'){
   await accept('TRAIN wrong/retry',{...p,seq:2,attempts:2,wrong:1,elapsedSeconds:10});
   Object.assign(p,{seq:2,attempts:2,wrong:1});
  }
  const final={...p,position:n,finished:true,seq:p.seq+1,elapsedSeconds:45};
  await accept(mode+' finish',final);await accept(mode+' idempotent replay',final);
  if(mode==='TRAIN'){
   await reject('same sequence conflicting finished result','/rest/v1/rpc/dtt_submit_homework',{p:{...final,finished:false,position:0}},400);
   await accept('stale previous seq ignored',p);
  }
 }
 await reject('wrong grade','/rest/v1/rpc/dtt_submit_homework',{p:{...probe,cls:'4A'}},400);
 await reject('wrong question count','/rest/v1/rpc/dtt_submit_homework',{p:{...probe,questions:99}},400);
 console.log('LIVE API:',check,'checks passed. Teacher-side read/aggregation still requires authenticated verification.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
