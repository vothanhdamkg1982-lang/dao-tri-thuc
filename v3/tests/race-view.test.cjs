const assert=require('node:assert/strict'),R=require('../js/race-view'),C=require('../js/core'),{fixture}=require('./core.test.cjs');
let qs=fixture().questions, racers=Array.from({length:60},(_,i)=>({name:'Học sinh thử '+(i+1),state:C.raceState(qs)}));
racers[5].state.position=8;
let out=R.track(racers,qs,5,{size:4,page:1,sprint:true,positions:{5:0.75}});
assert.equal((out.match(/data-lane-index=/g)||[]).length,4);assert.match(out,/Học sinh thử 6/);assert.match(out,/8\/16 chặng/);assert.match(out,/data-target="0.75"/);assert.match(out,/is-active/);
assert.equal((R.track(racers,qs,0,{size:0}).match(/data-lane-index=/g)||[]).length,60);
assert.equal(R.pageRange(60,4,99).page,14);assert.equal(R.pageRange(23,6,undefined,22).page,3);
assert(!R.track([{name:'<script>alert(1)</script>',state:C.raceState(qs)}],qs).includes('<script>'));
const run=R.makeSprint([0,1,2,3],()=>0.39),first=R.sprintFrame(run,0),before=R.sprintFrame(run,run.duration-1),end=R.sprintFrame(run,run.duration);
assert.equal(first.winner,null);assert(Object.values(first.positions).every(x=>x===0));assert.equal(before.winner,null);assert.equal(end.winner,run.winner);assert.equal(end.positions[run.winner],1);assert.equal(Object.values(end.positions).filter(x=>x===1).length,1);
assert.equal(R.makeSprint([3],()=>.1).winner,3);assert.throws(()=>R.makeSprint([]));
const q=qs.find(q=>q.type==='mcq'),order=['C','A','B'],said=R.questionSpeech(q,order);
assert(said.includes(q.question));assert(said.includes('A. '+q.options[2].text));assert(said.includes('B. '+q.options[0].text));assert(said.includes('C. '+q.options[1].text));assert(said.indexOf('A. ')<said.indexOf('B. '));
const essay=qs.find(q=>q.type==='essay');assert.equal(R.questionSpeech(essay,[]),'Câu hỏi. '+essay.question);
console.log('PASS: 60 visible named racers, pagination, escaping, timed sprint winner, progress isolation, MC shuffled options.');
assert.deepEqual(R.sprintPool([0,1,2],[0,2]),{pool:[1],reset:false});
assert.deepEqual(R.sprintPool([0,1,2],[0,1,2]),{pool:[0,1,2],reset:true});
// Fake the Web Speech API to verify exact narrated text and privacy decisions (not audio playback).
let spoken=[],list=[{lang:'vi-VN',name:'Giọng Việt thử trực tuyến',localService:false}];
global.window={speechSynthesis:{getVoices:()=>list,cancel(){},speak(u){spoken.push(u.text)}}};
global.SpeechSynthesisUtterance=class {constructor(t){this.text=t}};
assert(R.readWinner('Tên riêng học sinh',q,order,true));assert(spoken.at(-1).includes(q.question));assert(!spoken.at(-1).includes('Tên riêng học sinh'));
assert(!R.readQuestion(q,order,false));
list=[{lang:'vi-VN',name:'Giọng Việt thử cục bộ',localService:true}];
assert(R.readWinner('Tên riêng học sinh',q,order,false));assert(spoken.at(-1).includes('Tên riêng học sinh'));assert(spoken.at(-1).includes('A. '+q.options[2].text));
list=[];assert(!R.announce('test'));
console.log('PASS: fair cycle, local-only names, browser voice opt-in, absent voice detection (mock API).');
// Projector all lanes and integrated variable speed: actual crossing, varied leaders, forward-only.
const projector=R.projectorTrack(racers,qs,-1,{positions:{1:.3},running:true,pool:[1,2]});
assert.equal((projector.match(/data-lane-index=/g)||[]).length,60);assert.equal((projector.match(/data-cyclist=/g)||[]).length,60);
assert.match(projector,/Học sinh thử 60/);assert.match(projector,/data-target="0.3"/);
assert.equal(R.fitBoard(23,1850,800).cols,1);assert.equal(R.fitBoard(23,1850,800).rows,23);assert.equal(R.fitBoard(23,1366,600).cols,1);
assert(R.fitBoard(60,1850,800).cols>1);assert(R.fitBoard(60,1850,800).rows*R.fitBoard(60,1850,800).cols>=60);
let seed=61;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
let sim=R.makeSprint(Array.from({length:23},(_,i)=>i),rng);
assert(sim.duration>=13000&&sim.duration<=16500);let leaders=new Set(),prev=R.sprintFrame(sim,0).positions;
for(let t=150;t<sim.duration;t+=150){let frame=R.sprintFrame(sim,t);assert.equal(frame.winner,null);let lead=sim.indices.reduce((a,b)=>frame.positions[b]>frame.positions[a]?b:a);leaders.add(lead);for(let i of sim.indices)assert(frame.positions[i]>=prev[i]-1e-12);prev=frame.positions}
assert(leaders.size>1,'leaders overtake during the race');const final=R.sprintFrame(sim,sim.duration);assert.equal(final.winner,sim.winner);assert.equal(final.positions[sim.winner],1);assert.equal(Object.values(final.positions).filter(x=>x===1).length,1);
console.log('PASS: full projector 60 lanes, adaptive width, 13–16.5s variable-speed sprint, overtaking, actual first crossing.');
// Moving labels are generated inside the cyclist element, not just in a stationary list.
assert.equal((projector.match(/class="project-rider-name"/g)||[]).length,60);
assert.match(projector,/class="project-rider-name">Học sinh thử 60/);
const correct=q.options.find(o=>o.id===q.correctOptionId);
const key=R.teacherAnswer(q,order);
assert(key.includes(['A','B','C'][order.indexOf(q.correctOptionId)]+'. '+correct.text));
assert(R.teacherAnswer(essay,[]).includes('Ý cần đạt'));
assert(!R.teacherAnswer({...essay,referenceAnswer:'<script>bad</script>'},[]).includes('<script>'));
function fakeClock(){let now=0,n=0,jobs=new Map();return {schedule(fn,ms){let i=++n;jobs.set(i,{t:now+ms,fn});return i},unschedule(i){jobs.delete(i)},advance(ms){let end=now+ms;while(true){let k=[...jobs.entries()].filter(([,v])=>v.t<=end).sort((a,b)=>a[1].t-b[1].t)[0];if(!k)break;jobs.delete(k[0]);now=k[1].t;k[1].fn()}now=end}}}
let clock=fakeClock(),callbacks,starts=0,statuses=[],cancelled=0;
let gate=R.startGate({useVoice:true,startVoice:c=>(callbacks=c,true),cancelVoice:()=>cancelled++,schedule:clock.schedule,unschedule:clock.unschedule,onStatus:s=>statuses.push(s),onGo:()=>starts++});
assert.equal(starts,0);clock.advance(1000);callbacks.start();clock.advance(20000);assert.equal(starts,0,'must not move while speech is active');callbacks.end();assert.equal(starts,1);callbacks.end();clock.advance(10000);assert.equal(starts,1,'only race once');
clock=fakeClock();starts=0;gate=R.startGate({useVoice:true,startVoice:()=>false,cancelVoice:()=>{},schedule:clock.schedule,unschedule:clock.unschedule,onGo:()=>starts++});clock.advance(2999);assert.equal(starts,0);clock.advance(1);assert.equal(starts,1,'fallback after 3s');
clock=fakeClock();starts=0;gate=R.startGate({useVoice:true,startVoice:c=>(callbacks=c,true),cancelVoice:()=>{},schedule:clock.schedule,unschedule:clock.unschedule,onGo:()=>starts++});clock.advance(1000);gate.cancel();callbacks.end();clock.advance(10000);assert.equal(starts,0,'cancel prevents stale speech event launch');
clock=fakeClock();starts=0;gate=R.startGate({useVoice:true,startVoice:c=>(callbacks=c,true),cancelVoice:()=>{},schedule:clock.schedule,unschedule:clock.unschedule,onGo:()=>starts++});clock.advance(6500);clock.advance(3000);assert.equal(starts,1,'voice never starts falls back safely');callbacks.end();assert.equal(starts,1);
console.log('PASS: moving names, correct shuffled answer/essay rubric, speech onend gate, fallback countdown, stale callback cancellation.');

{const assert=require("node:assert/strict");const R=require("../js/race-view");assert.deepEqual(R.sprintPool([0,1,2],[0,1,2],2),{pool:[0,1],reset:true});}
