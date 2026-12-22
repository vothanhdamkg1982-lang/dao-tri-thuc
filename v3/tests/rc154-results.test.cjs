const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
async function main(){
 let calls=[],memory=new Map(),fail=false,authorized=true,events=[];
 const context=vm.createContext({DTT_RESULTS_CONFIG:{url:'https://demo.supabase.co',key:'sb_publishable_fixture'},URLSearchParams,atob,Date,JSON,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},window:{addEventListener(){},dispatchEvent:e=>events.push(e.detail)},CustomEvent:class{constructor(n,o){this.detail=o.detail}},setInterval(){},fetch:async(url,o)=>{calls.push({url,o});return {ok:!fail,status:fail?503:200,json:async()=>url.includes('/auth/')?{access_token:'teacher-jwt'}:url.includes('dtt_is_teacher')?authorized:url.includes('/rpc/')?true:[]}}});
 vm.runInContext(fs.readFileSync(require.resolve('../js/results-sync.js'),'utf8')+';globalThis.sync=ResultsSync;',context);const s=context.sync;assert.equal(s.configured,true);
 const a={assignmentId:'a-demo',version:1,title:'Fixture',grade:3,questions:[{level:'NB'},{level:'TH'},{level:'VD'}]};
 await assert.rejects(()=>s.register(a),/đăng nhập/);
 authorized=false;await assert.rejects(()=>s.login('teacher@example.test','fixture'),/chưa được cấp quyền/);assert.equal(s.loggedIn(),false);authorized=true;await s.login('teacher@example.test','fixture');await s.register(a);assert.equal(calls.at(-1).o.headers.Authorization,'Bearer teacher-jwt');await s.rows(a);s.logout();await assert.rejects(()=>s.rows(a),/đăng nhập/);
 const receipt={runId:'run-demo12345',assignmentId:'a-demo',version:1,name:'Học sinh thử',cls:'3A',mode:'all',questions:3,position:0,attempts:1,wrong:0,finished:false,seq:1};
 const wait=()=>new Promise(r=>setImmediate(r));fail=true;s.enqueue(receipt);await wait();assert.match(s.status(),/chờ gửi lại/);assert.equal(JSON.parse(memory.values().next().value).length,1);
 fail=false;s.enqueue({...receipt,seq:2,position:1});await wait();assert.equal(JSON.parse(memory.values().next().value).length,0);assert.match(s.status(),/Đã gửi/);const submit=calls.at(-1);assert.equal(submit.o.headers.Authorization,undefined);assert.equal(JSON.parse(submit.o.body).p.seq,2);
 const source=fs.readFileSync(require.resolve('../js/student.js'),'utf8'),fn=source.match(/function studentIdentity\(.*?\nfunction newStudentRun/s)[0].replace(/\nfunction newStudentRun$/,'');
 const identity=vm.runInNewContext(fn+';studentIdentity',{C:{check:(ok,m)=>{if(!ok)throw Error(m)}}});assert.equal(identity('  Nguyễn Văn An ','lớp 3a',3).cls,'3A');assert.throws(()=>identity('', '3A',3));assert.throws(()=>identity('Nguyễn Văn An','4A',3));assert.throws(()=>identity('<script>','3A',3));
 console.log('PASS RC15.4 mock: required identity, teacher auth, anonymous submit, deduplicated outbox/retry, no teacher token on learner write. Not live Supabase.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
