const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const s=fs.readFileSync(require.resolve('../js/student.js'),'utf8');
const functions=s.match(/function newStudentRun\(.*?\nfunction show/s)[0].replace(/\nfunction show$/,'');
const ctx=vm.createContext({crypto:webcrypto,C:{id:()=> 'run-fixture',raceState:()=>({position:0,attempt:1,wrong:0,finished:false,startedAt:0})},assignment:{questions:[1]},originalAssignment:{assignmentId:'fixture',version:1},practiceLevel:'all',Date});
vm.runInContext(functions+';globalThis.make=newStudentRun;globalThis.receipt=runReceipt;',ctx);
const a=ctx.make({name:'Học sinh giả lập',cls:'3A'}),b=ctx.make({name:'Học sinh giả lập',cls:'3A'});assert.match(a.proof,/^[0-9a-f]{64}$/);assert.notEqual(a.proof,b.proof);ctx.racer=a;assert(!Object.hasOwn(ctx.receipt(),'proof'));assert(s.includes('HomeworkSync.enqueue({...runReceipt(),...(racer.proof?{proof:racer.proof}:{})})'));
const sql=fs.readFileSync(require.resolve('../supabase/003_security_release.sql'),'utf8');
for(const fragment of ['require_proof set default true','enabled for update','sha256(convert_to(proof','student hourly start limit','assignment daily start limit','assignment total start limit','owner_id=auth.uid()','revoke all on public.dtt_run_proofs'])assert(sql.includes(fragment),fragment);
console.log('PASS RC15.6: secure unique run proof, not exported in receipt, transport wiring, migration guard presence (not SQL execution).');
