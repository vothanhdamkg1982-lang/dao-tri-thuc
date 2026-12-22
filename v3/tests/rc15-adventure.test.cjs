const assert=require('node:assert/strict'),C=require('../js/core'),R=require('../js/race-view'),{fixture}=require('./core.test.cjs');
const qs=fixture().questions;
for(const [level,name] of [['NB','Marathon'],['TH','Đua xe đạp'],['VD','Lái máy bay'],['TRAIN','Tàu hỏa siêu tốc']]){
 assert.equal(R.theme(level).name,name);
 const racers=Array.from({length:60},(_,i)=>({name:'HS '+i,state:C.raceState(qs,'easy')}));
 for(let markup of [R.track(racers,qs,0,{level}),R.projectorTrack(racers,qs,-1,{level})]){
  assert.equal((markup.match(/data-lane-index=/g)||[]).length,60);
  assert.equal((markup.match(new RegExp('data-adventure-avatar="'+level+'"','g'))||[]).length,60);
 }
}
let s=C.classroomState(qs,'easy'),r=Array.from({length:3},(_,i)=>({name:'HS '+i,state:C.raceState(qs,'easy')}));
const seen=new Set(),levels=[];
while(!s.finished){let q=R.questionAt(qs,s),mode=R.stagePool(qs,r,s,[0,1,2]);assert.equal(mode.level,q.level);assert.equal(R.stagePool(qs,r,s,[0,1,2],'train').level,'TRAIN');assert(!seen.has(q.id));seen.add(q.id);levels.push(q.level);C.classroomStep(s,qs,'pass')}
assert.deepEqual([...new Set(levels)],['NB','TH','VD']);assert.equal(seen.size,qs.length);
r.forEach((x,i)=>x.state.position=x.state.order.findIndex(j=>qs[j].level===C.levels[i]));
for(let i=0;i<3;i++)assert.deepEqual(R.stagePool(qs,r,null,[i,...[0,1,2].filter(x=>x!==i)]),{level:C.levels[i],pool:[i]});
assert.deepEqual(R.stagePool(qs,r,null,[0,1,2],'train'),{level:'TRAIN',pool:[0,1,2]});
r[0].adventureCorrect={NB:['q1','q1'],TH:['q2']};r[1].adventureCorrect={VD:['q3','q4']};
assert.deepEqual(R.ranking(r).map(x=>[x.rank,x.total]),[[1,2],[1,2],[3,0]]);
assert.match(R.rankMarkup(r),/Tổng đúng/);
let p=C.raceState(qs,'easy');C.step(p,qs,'pass');C.step(p,qs,'fail');assert.equal(p.position,0);assert.equal(new Set(p.order).size,qs.length);
const {createCanvas}=require('@napi-rs/canvas');
const pictures=new Set();
for(let l of ['NB','TH','VD','TRAIN']){
 let canvas=createCanvas(252,162);R.drawAdventure(canvas,'#FFD447',0,l);let a=canvas.toBuffer('image/png');assert(a.length>900);
 R.drawAdventure(canvas,'#FFD447',1.4,l);let b=canvas.toBuffer('image/png');assert(!a.equals(b),'animated '+l);pictures.add(a.toString('base64'))
}
assert.equal(pictures.size,4);
console.log('PASS RC15: 4 distinct animated raster avatars, 60 lanes each, shared queue, per-level practice pool, all-level train, deduplicated tied rankings, retry integrity.');
