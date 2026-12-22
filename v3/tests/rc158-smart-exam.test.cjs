const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('../js/core'),SE=require('../js/smart-exam'),R=require('../js/race-view'),{fixture}=require('./core.test.cjs');
const legacy=fixture('Tin học',3,1,'legacy'),s={lessons:[legacy],history:[{id:'sentinel'}],assignments:[]};
const before=JSON.stringify(s),base=legacy.questions.find(q=>q.type==='mcq'),essay=legacy.questions.find(q=>q.type==='essay');
function make(id='exam-test',n=5){let q=[{...base,id:'q1',question:'Một đáp án',options:[...base.options,{id:'D',text:'Phương án D'}],distractorExplanations:{...base.distractorExplanations,D:'Sai'}},{...base,id:'q2',question:'Chọn nhiều đáp án',type:'multi',correctOptionIds:[base.options[0].id,base.options[1].id],distractorExplanations:{[base.options[2].id]:'Sai'}},{...base,id:'q3',question:'Đúng hay sai?',type:'boolean',options:[{id:'T',text:'Đúng'},{id:'F',text:'Sai'}],correctOptionId:'T',distractorExplanations:{F:'Sai'}},{...essay,id:'q4',question:'Điền từ',type:'fill'},{...essay,id:'q5',question:'Tự luận'}];return {smartExamVersion:1,examId:id,title:'Đề kiểm thử',subject:'Môn mở rộng',grade:12,semester:2,textbook:'Sách mới',examType:'Tùy chỉnh',keyPoints:['Ý chính'],questions:Array.from({length:n},(_,i)=>({...q[i%5],id:'q'+(i+1),question:q[i%5].question+' '+(i+1),points:0.5}))}}
const x=SE.detect(make());assert.equal(x.kind,'exam');assert.equal(JSON.stringify(s),before);
assert.equal(SE.detect(legacy).kind,'lesson');assert.throws(()=>SE.detect({...legacy,questions:legacy.questions.slice(0,10)}),/16/);
let row=SE.apply(s,[x]);assert.equal(row[0].action,'new');assert.equal(JSON.stringify(s.lessons),JSON.stringify([legacy]));assert.equal(s.smartExamBank[0].reviewStatus,'draft');
assert.throws(()=>SE.assignment(s.smartExamBank[0]),/duyệt/);
SE.approve(s,'exam-test',1);let a=SE.assignment(SE.latest(s)[0]);assert.equal(a.grade,12);assert.equal(a.questions.length,5);C.validateAssignment(a);
for(let q of a.questions){let correct=q.smartKind==='multi'?q.correctOptionIds:q.type==='mcq'?q.correctOptionId:q.referenceAnswer;assert.equal(C.evaluate(q,correct),'pass');if(q.smartKind==='multi'){assert.equal(C.evaluate(q,correct.slice(0,1)),'fail');assert.match(R.card(q,q.options.map(o=>o.id)),/data-smart-option/)}}
let race=C.raceState(a.questions,'easy');while(!race.finished){let q=a.questions[race.order[race.position]],v=q.smartKind==='multi'?q.correctOptionIds:q.type==='mcq'?q.correctOptionId:q.referenceAnswer;C.step(race,a.questions,C.evaluate(q,v))}assert.equal(race.position,5);
assert.equal(SE.apply(s,[x])[0].action,'skip');
let changed=make();changed.questions[0].question='Phiên bản sửa';let edit=SE.detect(changed);assert.throws(()=>SE.apply(s,[edit]),/xác nhận/);assert.equal(SE.apply(s,[edit],true)[0].record.revision,2);assert.equal(s.smartExamBank[0].reviewStatus,'approved');
let dup=make();dup.subject='Môn khác';assert.throws(()=>SE.apply(s,[SE.detect(dup)],true),/xung đột/);assert.equal(s.smartExamBank.length,2);
let invalid=make();invalid.questions[1].correctOptionIds=['X'];assert.throws(()=>SE.detect(invalid));
for(let n of [1,10,16,37,1000])assert.equal(SE.detect(make('size'+n,n)).exam.questions.length,n);
assert.throws(()=>SE.detect(make('too-large',1001)));
assert.deepEqual(s.history,[{id:'sentinel'}]);SE.validateState(s);
const legacyAssignment={schemaVersion:3,assignmentId:'legacy-a',title:'Ôn tập',subject:legacy.subject,grade:legacy.grade,semester:legacy.semester,version:1,keyPoints:legacy.keyPoints,questions:C.flatten([legacy]).slice(0,10)};
C.validateAssignment(legacyAssignment);let imp=SE.detect(legacyAssignment);assert.equal(imp.exam.questions.length,10);assert.equal(imp.exam.questions[0].smartKind,imp.exam.questions[0].type==='mcq'?'single':'essay');
const fixtureDir=process.env.RC158_PRIVATE_FIXTURES;
if(fixtureDir){let fileNames=fs.readdirSync(fixtureDir).filter(f=>f.endsWith('.json'));assert.equal(fileNames.length,6);let state={lessons:[],assignments:[],history:[]};let items=fileNames.map(f=>SE.detect(JSON.parse(fs.readFileSync(path.join(fixtureDir,f),'utf8'))));assert.equal(items.reduce((n,x)=>n+x.exam.questions.length,0),60);SE.apply(state,items);for(const e of SE.latest(state)){assert.equal(e.questions.filter(q=>q.type==='mcq').length,8);assert.equal(e.questions.filter(q=>q.type==='essay').length,2);SE.approve(state,e.examId,e.revision);let a=SE.assignment(e),r=C.raceState(a.questions);while(!r.finished){let q=a.questions[r.order[r.position]];C.step(r,a.questions,C.evaluate(q,q.type==='mcq'?q.correctOptionId:q.referenceAnswer))}assert.equal(r.position,10)}console.log('PASS private fixtures 6/6, 60/60: draft → approval → assignment → correct answers → 10/10 each; no fixture uploaded.')}
console.log('PASS RC15.8: 5 types, dynamic scope, sizes, old schema, duplicate/version gates, review gate, no legacy mutation, practice.')
// IndexedDB transaction stub integration, not real Chromium persistence.
const vm=require('node:vm'),School=require('../js/school'),DTTWorkspace=require('../js/workspace'),makeIDB=require('./idb-stub.cjs');
(async()=>{
 const idb=makeIDB(),legacyRaw=JSON.stringify({rosters:{'3A':['Thử nghiệm riêng']}}),data=new Map([['daoTriThucV2',legacyRaw]]);
 function open(){const ctx=vm.createContext({DTT:C,SmartExam:SE,School,DTTWorkspace,navigator:{},indexedDB:idb,localStorage:{getItem:k=>data.get(k)??null,setItem:()=>{throw Error('no legacy writes')}}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/store.js'),'utf8'),ctx);return {ctx,run:x=>vm.runInContext(x,ctx)}}
 const t=open();await t.run('Store.ready');t.ctx.input=SE.detect(make('storage-test',5));
 await t.run('Store.change(s=>SmartExam.apply(s,[input]))');assert.equal(await t.run('Store.whenIdle()'),true);
 await t.run("Store.change(s=>SmartExam.approve(s,'storage-test',1))");assert.equal(await t.run('Store.whenIdle()'),true);
 const reopened=open();await reopened.run('Store.ready');assert.equal(reopened.run('Store.error()'),'');assert.equal(reopened.run("SmartExam.latest(Store.current())[0].reviewStatus"),'approved');assert.equal(reopened.run("Store.current().rosters['3A'][0]"),'Thử nghiệm riêng');assert.equal(data.get('daoTriThucV2'),legacyRaw);assert.equal(reopened.run('Store.current().assignments.length'),0);
 const snapshot=reopened.run('Store.raw()');assert.throws(()=>reopened.run("Store.change(s=>s.smartExamBank[0].questions[0].correctOptionId='BAD')"));assert.equal(reopened.run('Store.raw()'),snapshot);assert.equal(reopened.run('Store.current().smartExamBank[0].questions[0].correctOptionId')=== 'BAD',false);
 console.log('PASS RC15.8 Store transaction stub: save/approve/reopen, legacy snapshot preserved, invalid mutation rolled back.')
})().catch(e=>{console.error(e);process.exitCode=1})
