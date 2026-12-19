const assert=require('node:assert/strict'),C=require('../js/core'),SCH=require('../js/school'),{fixture}=require('./core.test.cjs');
const s=SCH.init({rosters:{'3A':['HS A','HS B','HS C']}}),[a,b,c]=SCH.students(s,'3A'),today=SCH.localDate(),yesterday=SCH.localDate(new Date(Date.now()-86400000)),year='2026–2027',subject='Tin học';
const scope={year,cls:'3A',subject,period:'GK1',from:yesterday,to:today};
const marks={[a.id]:'present',[b.id]:'present',[c.id]:'absent'};
let att=SCH.saveAttendance(s,{...scope,semester:1,date:today,slot:'1'},marks);
const qs=C.flatten([fixture()]),nb=qs.find(q=>q.level==='NB'),th=qs.find(q=>q.level==='TH'),vd=qs.find(q=>q.level==='VD');
const answer=(p,q,result,extra={})=>SCH.recordAnswer(s,{attendanceId:att.id,studentId:p.id,q,result,...extra});
for(let q of [nb,th,vd]){let x=SCH.answerSuggestion(q,'pass');assert.equal(x.rating,q.level==='VD'?'T':'H');assert(x.comment.includes(C.names[q.level].toLowerCase()));assert.equal(SCH.answerSuggestion(q,'fail').rating,'C')}
assert.throws(()=>SCH.answerSuggestion(nb,'unknown'));assert.throws(()=>answer(c,nb,'pass'));
const first=answer(a,nb,'pass',{time:'2026-12-18T01:00:00.000Z'});assert.equal(first.rating,'H');
const second=answer(a,th,'fail',{time:'2026-12-18T02:00:00.000Z'});assert.equal(second.rating,'C');
const third=answer(b,vd,'pass',{time:'2026-12-18T02:00:00.000Z'});assert.equal(third.rating,'T');
let d=SCH.draftReport(s,scope);assert.equal(d.rows[0].latest.id,second.id);assert.equal(d.rows[0].rating,'C');assert.equal(d.rows[0].comment,second.comment);
assert.equal(d.rows[0].passCount,1);assert.equal(d.rows[0].failCount,1);assert.equal(d.rows[2].rating,'');assert.equal(d.rows[2].comment,'');
let old=SCH.saveReport(s,d,d.rows.map((r,i)=>({...r,confirmed:i===1})));assert(old.rows[1].confirmed);
const fourth=answer(a,vd,'pass',{time:'2026-12-18T03:00:00.000Z'});let newDraft=SCH.refreshReport(s,scope,old);
assert.equal(newDraft.rows[0].latest.id,fourth.id);assert.equal(newDraft.rows[0].rating,'T');assert.equal(newDraft.rows[0].comment,fourth.comment);
assert(newDraft.rows[0].reviewUpdate);assert(newDraft.rows[1].confirmed);assert.equal(s.periodReports[0].rows[0].latest.id,second.id);assert.notEqual(newDraft.id,old.id);
assert(!SCH.reportDrift(s,newDraft));
// A teacher's manual note and rating survive, with new suggestion for review.
newDraft.rows[0].comment='Nhận xét riêng của giáo viên';newDraft.rows[0].rating='H';newDraft.rows[0].otherEvidence='Quan sát thực hành';newDraft.rows[0].confirmed=true;
const fifth=answer(a,nb,'pass',{time:'2026-12-18T04:00:00.000Z'});let merged=SCH.refreshReport(s,scope,newDraft);
assert.equal(merged.rows[0].comment,'Nhận xét riêng của giáo viên');assert.equal(merged.rows[0].autoComment,fifth.comment);assert.equal(merged.rows[0].rating,'H');assert(!merged.rows[0].confirmed);assert(merged.rows[0].reviewUpdate);assert.equal(merged.rows[0].otherEvidence,'Quan sát thực hành');
assert(merged.rows[1].confirmed);assert(!SCH.reportDrift(s,merged));
let final={...scope,period:'CK1'},f=SCH.draftReport(s,final);
SCH.writeScores(s,final,{[a.id]:9,[b.id]:5,[c.id]:0});f=SCH.refreshReport(s,final,f);
assert.equal(f.rows[0].rating,'T');assert(f.rows[0].comment.includes(fifth.comment));assert(f.rows[0].comment.includes('9/10'));assert(f.rows[0].conflict);assert.equal(f.rows[1].scoreLevel,'H');assert.equal(f.rows[2].score,0);assert(f.rows[2].comment.includes('0/10'));
assert.throws(()=>SCH.saveReport(s,f,f.rows.map(r=>({...r,confirmed:true})))); // no auto official confirmation, missing other evidence/conflicts
// score change regenerates untouched comments; manual note kept.
f.rows[1].comment='Giáo viên đã ghi riêng cho B';
SCH.writeScores(s,final,{[a.id]:8,[b.id]:10});let f2=SCH.refreshReport(s,final,f);
assert.equal(f2.rows[0].rating,'H');assert(f2.rows[0].comment.includes('8/10'));assert(!f2.rows[0].comment.includes('9/10'));assert.equal(f2.rows[1].comment,'Giáo viên đã ghi riêng cho B');assert(f2.rows[1].autoComment.includes('10/10'));
assert.equal(f2.rows[1].autoRating,'T');assert.equal(f2.rows[1].rating,'T');
SCH.writeScores(s,final,{[c.id]:null});let f3=SCH.refreshReport(s,final,f2);assert.equal(f3.rows[2].rating,'');assert.equal(f3.rows[2].comment,'');
// RC3 migration: old untouched generated text updates but confirmed snapshot stays until input changes.
const legacy=C.clone(SCH.draftReport(s,final));for(let row of legacy.rows){delete row.autoComment;delete row.autoRating;delete row.autoBaseline;delete row.passCount;delete row.failCount;row.comment=[row.latest?.comment||'',row.score!==null?'Bài kiểm tra định kỳ: '+row.score+'/10. '+(row.scoreLevel==='T'?'Kết quả bài kiểm tra tốt.':row.scoreLevel==='H'?'Kết quả bài kiểm tra đạt ngưỡng tham khảo.':'Cần củng cố các nội dung chưa đạt trong bài kiểm tra.'):''].filter(Boolean).join(' ')}
legacy.rows[0].confirmed=true;const legacyText=legacy.rows[0].comment;
let migrated=SCH.refreshReport(s,final,legacy);assert.equal(migrated.rows[0].comment,legacyText);assert(migrated.rows[0].confirmed);
SCH.writeScores(s,final,{[a.id]:10});migrated=SCH.refreshReport(s,final,migrated);assert(!migrated.rows[0].confirmed);assert(migrated.rows[0].comment.includes('10/10'));assert(!migrated.rows[0].comment.includes('8/10'));
const other=SCH.saveAttendance(s,{...scope,subject:'Công nghệ',semester:1,date:today,slot:'2'},marks);
SCH.recordAnswer(s,{attendanceId:other.id,studentId:a.id,q:C.flatten([fixture('Công nghệ')])[0],result:'fail',time:'2026-12-18T05:00:00.000Z'});
assert.equal(SCH.draftReport(s,scope).rows[0].latest.id,fifth.id);
SCH.validate(s);
console.log('PASS: per-task auto T/H/C, latest and count, score+evidence draft, auto refresh, manual text preservation, old snapshot unchanged, legacy migration, missing data, scope isolation.');
