/* Explicit opt-in. No writes even if fixture is accidentally enabled: invalid proof and position. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const [,url,key]=fs.readFileSync(require.resolve('../js/results-config.js'),'utf8').match(/url:'([^']+)',key:'([^']+)'/)||[];
if(process.env.DTT_LIVE_UAT!=='1'||url!=='https://ynfazxbozsmgarxipshv.supabase.co'||!key?.startsWith('sb_publishable_'))throw Error('Explicit DTT_LIVE_UAT=1 and dedicated project required.');
let count=0,fail=0;
async function request(path,body){const r=await fetch(url+path,{headers:{apikey:key,'Content-Type':'application/json'},...(body?{method:'POST',body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)});return {status:r.status,data:await r.json().catch(()=>null)}}
async function check(label,path,body,test){try{const r=await request(path,body);assert(test(r),label+' HTTP '+r.status+' '+(r.data?.code||'')+' '+(r.data?.message||''));count++;console.log('PASS',label,r.status,r.data?.code||'')}catch(e){fail++;console.error('FAIL',label,e.message)}}
const denied=r=>[401,403].includes(r.status)&&r.data?.code==='42501';
(async()=>{
 await check('public signup disabled','/auth/v1/settings',null,r=>r.status===200&&r.data?.disable_signup===true);
 for(const table of ['dtt_homework_runs','dtt_homework','dtt_teachers','dtt_run_proofs'])await check('anonymous cannot read '+table,'/rest/v1/'+table+'?select=*&limit=0',null,denied);
 await check('anonymous cannot check teacher','/rest/v1/rpc/dtt_is_teacher',{},denied);
 await check('anonymous cannot register homework','/rest/v1/rpc/dtt_register_homework',{p_assignment_id:'rc157-denied-probe',p_version:-1,p_title:'',p_grade:0,p_nb:0,p_th:0,p_vd:0},denied);
 await check('anonymous cannot change acceptance','/rest/v1/rpc/dtt_set_homework_enabled',{p_assignment_id:'rc157-denied-probe',p_version:-1,p_enabled:false},denied);
 const p={assignmentId:'rc155-live-uat-20261222',version:1,runId:'run-rc157-invalid-probe',name:'Học sinh giả lập UAT',cls:'3A',mode:'all',questions:3,position:-1,attempts:1,wrong:0,finished:false,seq:1,elapsedSeconds:0,proof:'intentionally-invalid'};
 await check('closed RC155 fixture rejects submission','/rest/v1/rpc/dtt_submit_homework',{p},r=>r.status===400&&r.data?.code==='P0001'&&r.data?.message==='assignment not registered');
 await check('unknown assignment rejected','/rest/v1/rpc/dtt_submit_homework',{p:{...p,assignmentId:'rc157-nonexistent-probe'}},r=>r.status===400&&r.data?.code==='P0001'&&r.data?.message==='assignment not registered');
 console.log('RC157 live negative gate: '+count+' passed, '+fail+' failed. No successful writes attempted. Proof and quota positive cases are covered by transactional RC156 SQL UAT, not this HTTP probe.');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1});
