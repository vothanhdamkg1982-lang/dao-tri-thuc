/* RC8.1: pure read-only audit of shipped learning content. No network or storage. */
const DTTQuality=(()=>{
 const labels={STRUCT:'Cấu trúc không hợp lệ',OPTIONS:'Phương án trùng',EXPLAIN:'Thiếu giải thích',LEVEL:'Thiếu/không rõ mức nhận thức',SOURCE:'Thiếu nguồn tham chiếu cấp câu',HINT:'Dấu hiệu gợi đáp án',SAFETY:'Chủ đề an toàn cần GV duyệt',DUP:'Thân câu lặp ngoài ôn cuối kỳ',CONFLICT:'Cùng thân câu, đáp án khác – cần đối chiếu',REVIEW:'Ôn cuối kỳ chưa khớp nguyên văn bài cùng lớp/kỳ',TEMPLATE:'Mẫu câu chỉ thay số – cần xem xét',ID:'Mã định danh bộ/câu trùng hoặc thiếu'};
 const norm=x=>String(x??'').normalize('NFC').trim().replace(/\s+/gu,' ');
 const answer=q=>q.type==='tl'?q.answer:q.opts?.[q.correct];
 const sig=q=>JSON.stringify([q.type||'mc',norm(q.q),norm(answer(q)),q.type==='tl'?(q.accepted||[]).map(norm).sort():(q.opts||[]).map(norm).sort()]);
 const add=(r,k)=>{if(!r.flags.includes(k))r.flags.push(k)};
 function audit(lessons,reviews,original,core){
  const rows=[],groups=new Map(),templates=new Map(),lessSig=new Set(),seen=new Map(),stats={},sets=[];
  const inputs=[...lessons.map(l=>[l,'lesson']),...reviews.map(l=>[l,'review']),...original.map(b=>[{id:'original-'+b.id,bank:b.id,term:1,title:'Luyện tập mặc định HK I',questions:b.questions},'original'])];
  for(const [l,scope] of inputs){const group=l.bank+'|'+l.term,stat=stats[group]??={bank:l.bank,term:l.term,lesson:0,review:0,original:0,mc:0,tl:0,other:0,levels:{1:0,2:0,3:0,unknown:0},positions:[0,0,0],flagged:0};const s={id:l.id,bank:l.bank,term:l.term,scope,count:l.questions.length,flags:[]};sets.push(s);if(seen.has(l.id)||!l.id){s.flags.push('ID');seen.get(l.id)?.flags.push('ID')}seen.set(l.id,s);const qids=new Map();
   l.questions.forEach((q,i)=>{const r={key:l.id+'#'+(i+1),setId:l.id,bank:l.bank,term:l.term,scope,title:l.title,index:i+1,id:q.id??null,type:q.type||'mc',q:q.q,opts:q.opts??null,answer:answer(q)??null,accepted:q.accepted??null,explain:q.explain??'',level:q.level??null,sourceRef:q.sourceRef??null,flags:[],reviewMatch:null};rows.push(r);stat[scope]++;stat[r.type==='mc'||r.type==='tl'?r.type:'other']++;stat.levels[[1,2,3].includes(q.level)?q.level:'unknown']++;
    // Original bank has a different TL schema. Do not misclassify valid legacy TL as broken lesson TL.
    const valid=scope==='original'&&r.type==='tl'?typeof q.q==='string'&&!!norm(q.q)&&typeof q.answer==='string'&&!!norm(q.answer):core.validQ(q,l.bank);
    if(!valid)add(r,'STRUCT');if(r.type==='mc'&&Array.isArray(q.opts)){const opts=q.opts.map(x=>/^V|^E/.test(l.bank)?norm(x):norm(x).toLocaleLowerCase('vi'));if(new Set(opts).size!==opts.length)add(r,'OPTIONS');if(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3)stat.positions[q.correct]++;}
    if(!norm(q.explain))add(r,'EXPLAIN');if(![1,2,3].includes(q.level))add(r,'LEVEL');if(!norm(q.sourceRef))add(r,'SOURCE');if(/cách xử l[íý]\s*:/iu.test(q.q||''))add(r,'HINT');if(/điện giật|cháy nổ|xâm hại|đuối nước|bỏng|ngộ độc|\b111\b|\b114\b|bạo lực|sơ cứu|thuốc chữa/iu.test(q.q||''))add(r,'SAFETY');
    if(q.id!=null){if(qids.has(String(q.id))){add(r,'ID');add(qids.get(String(q.id)),'ID')}qids.set(String(q.id),r)}else if(scope==='original')add(r,'ID');
    const k=group+'|'+norm(q.q);if(scope==='lesson'){lessSig.add(group+'|'+sig(q));const a=groups.get(k)||[];a.push(r);groups.set(k,a);const stem=norm(q.q);if(/^M/.test(l.bank)&&/\d/.test(stem)){const t=group+'|'+stem.replace(/\d+/g,'#');const a=templates.get(t)||[];a.push(r);templates.set(t,a)}}
    if(scope==='review')r._sig=group+'|'+sig(q);
   });
  }
  for(const a of groups.values())if(a.length>1){const conflict=new Set(a.map(r=>norm(r.answer))).size>1;for(const r of a){add(r,'DUP');if(conflict)add(r,'CONFLICT')}}
  for(const a of templates.values())if(new Set(a.map(r=>norm(r.q))).size>1&&a.length>=3)for(const r of a)add(r,'TEMPLATE');
  const counts=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));let reviewMatched=0,reviewUnmatched=0;
  for(const r of rows){if(r.scope==='review'){r.reviewMatch=lessSig.has(r._sig);delete r._sig;if(r.reviewMatch)reviewMatched++;else{reviewUnmatched++;add(r,'REVIEW')}}if(seen.get(r.setId)?.flags.includes('ID'))add(r,'ID');if(r.flags.length)stats[r.bank+'|'+r.term].flagged++;for(const f of r.flags)counts[f]++;}
  const summary={total:rows.length,lessons:lessons.length,reviews:reviews.length,originalBanks:original.length,scopes:Object.fromEntries(['lesson','review','original'].map(s=>[s,rows.filter(r=>r.scope===s).length])),mc:rows.filter(r=>r.type==='mc').length,tl:rows.filter(r=>r.type==='tl').length,flagged:rows.filter(r=>r.flags.length).length,structural:rows.filter(r=>r.flags.some(f=>['STRUCT','OPTIONS','ID'].includes(f))).length,reviewMatched,reviewUnmatched,counts,groups:Object.values(stats),pedagogicalStatus:'NOT_REVIEWED'};return {summary,rows,sets};
 }
 return {audit,labels};
})();
