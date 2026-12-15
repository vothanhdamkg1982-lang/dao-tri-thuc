/* RC1: pure planner for team competition. Does not edit the question bank. */
const DTTFairPlay=(()=>{
 const key=q=>String(q?.q??'').normalize('NFC').trim().replace(/\s+/gu,' ');
 const type=q=>q?.type==='tl'?'tl':(!q?.type||q.type==='mc')?'mc':'invalid';
 function plan(questions,teams,{shuffle=false,random=Math.random,limit=12}={}){
  if(!Array.isArray(questions)||![2,3,4].includes(teams)||!Number.isInteger(limit)||limit<teams)throw Error('Cấu hình chia câu không hợp lệ.');
  const pools={mc:[],tl:[]},seen=new Set(),duplicates=[],invalid=[];
  questions.forEach((q,i)=>{const k=key(q),t=type(q);if(!k||t==='invalid'||(t==='mc'&&(!Array.isArray(q.opts)||q.opts.length!==3||!q.opts.every(x=>typeof x==='string'&&x.trim())||!Number.isInteger(q.correct)||q.correct<0||q.correct>2))||(t==='tl'&&(typeof q.answer!=='string'||!q.answer.trim()))){invalid.push(i);return;}if(seen.has(k)){duplicates.push(i);return;}seen.add(k);pools[t].push({q,i});});
  // Each round has exactly one item of the same type for each team. Maximize total,
  // then prefer one TL round where feasible, then additional MC rounds.
  let best={mc:0,tl:0,total:0};
  for(let m=0;m<=Math.min(Math.floor(pools.mc.length/teams),Math.floor(limit/teams));m++)for(let t=0;t<=Math.min(Math.floor(pools.tl.length/teams),Math.floor(limit/teams)-m);t++){
   const total=(m+t)*teams;
   if(total>best.total||(total===best.total&&((t>0&&best.tl===0)||(t>0&&best.tl>0&&m>best.mc))))best={mc:m,tl:t,total};
  }
  function shuffled(a){a=a.slice();if(shuffle)for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  // Levels are provisional pedagogical tags, not measured difficulty. Only use
  // homogeneous rounds when every eligible question is tagged and the full plan fits.
  const labelled=[...pools.mc,...pools.tl].every(x=>[1,2,3].includes(x.q.level));
  const byLevel=(t)=>{const a=[];for(const lev of [1,2,3]){const group=shuffled(pools[t].filter(x=>x.q.level===lev));for(let i=0;i+teams<=group.length;i+=teams)a.push(group.slice(i,i+teams));}return a;};
  const lr=labelled?{mc:byLevel('mc'),tl:byLevel('tl')}:null;
  const levelBalanced=Boolean(best.total&&lr&&lr.mc.length>=best.mc&&lr.tl.length>=best.tl);
  const rounds=[];for(const t of ['mc','tl']){if(levelBalanced){rounds.push(...lr[t].slice(0,best[t]));continue;}const a=shuffled(pools[t]);for(let i=0;i<best[t];i++)rounds.push(a.slice(i*teams,(i+1)*teams));}
  // Keep source order within each type unless the teacher requested shuffle.
  if(!shuffle)rounds.sort((a,b)=>a[0].i-b[0].i);
  const ordered=rounds.flat(), used=new Set(ordered.map(x=>x.i));
  return {questions:ordered.map(x=>x.q),indices:ordered.map(x=>x.i),unused:questions.map((_,i)=>i).filter(i=>!used.has(i)),duplicates,invalid,teams,perTeam:best.total/teams,mcPerTeam:best.mc,tlPerTeam:best.tl,total:best.total,available:questions.length,levelBalanced};
 }
 function describe(p){if(p.invalid.length)return 'Có câu hỏi không hợp lệ. Hãy sửa ngân hàng trước khi thi đội.';if(!p.total)return `Không đủ ${p.teams} câu cùng loại, khác nhau để chia một vòng công bằng. Hãy bổ sung câu, giảm số đội hoặc chọn ôn cá nhân.`;return `Chia đều: ${p.total}/${p.available} câu · ${p.teams} đội · mỗi đội ${p.mcPerTeam} TN + ${p.tlPerTeam} TL (${p.perTeam} câu).`+(p.unused.length?` ${p.unused.length} câu chưa dùng, vẫn giữ trong ngân hàng.`:'')+(p.duplicates.length?` ${p.duplicates.length} câu trùng nội dung được loại khỏi lượt này.`:'')+ (p.levelBalanced?' Cân bằng theo nhãn mức nhận thức dự kiến; chưa đo độ khó thực tế.':' Chưa cân bằng mức nhận thức: thiếu nhãn hoặc không đủ câu cùng mức.');}
 return {plan,describe,key};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DTTFairPlay;
