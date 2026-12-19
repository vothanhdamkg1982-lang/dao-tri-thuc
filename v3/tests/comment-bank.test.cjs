const assert=require('node:assert/strict'),B=require('../js/comment-bank'),SCH=require('../js/school');
const ids=new Set(),texts=new Set(),scope={subject:'Tin học',cls:'5B',period:'CK1'};
for(let subject of ['Tin học','Công nghệ'])for(let grade of [3,4,5])for(let period of ['GK1','CK1','GK2','CK2'])for(let level of ['T','H','C']){
 const sc={subject,grade,period},m=B.list(sc,level);
 assert.equal(m.length,5);assert.equal(m.filter(t=>t.overall).length,1);assert(m[0].overall);
 for(let x of m){assert(!ids.has(x.id));ids.add(x.id);texts.add(x.text);assert.equal(x.grade,grade);assert.equal(x.subject,subject);assert.equal(x.level,level);assert.equal(x.period,period);assert(x.text.length>30&&x.text.length<400);assert(!x.criterion||SCH.criteria[subject].some(c=>c.id===x.criterion));assert.deepEqual(B.get(sc,level,x.id),x)}
}
assert.equal(ids.size,360);
assert.equal(B.list({...scope,period:'NO'},'H').length,0);
assert.equal(B.list(scope,'').length,0);
assert.equal(B.list({...scope,cls:'2B'},'C').length,0);
assert.equal(B.get(scope,'T',B.list(scope,'C')[0].id),null);
assert.equal(B.get({...scope,subject:'Công nghệ'},'T',B.list(scope,'T')[0].id),null);
const rows=[{studentId:'a',rating:'T',comment:'',confirmed:false},{studentId:'b',rating:'H',comment:'GV riêng',confirmed:false},{studentId:'c',rating:'C',comment:'Riêng',confirmed:true},{studentId:'d',rating:'',comment:'',confirmed:false}];
let plan=B.planBulk(scope,rows,'empty');
assert.deepEqual(plan.changes.map(x=>x.studentId),['a']);assert.equal(plan.skipped.confirmed,1);assert.equal(plan.skipped.missingLevel,1);assert.equal(plan.skipped.existing,1);
plan=B.planBulk(scope,rows,'draft');assert.deepEqual(plan.changes.map(x=>x.studentId),['a','b']);assert.equal(rows[1].comment,'GV riêng');assert(!plan.changes.some(x=>x.studentId==='c'||x.studentId==='d'));
assert.equal(B.planBulk(scope,[{...rows[0],comment:plan.changes[0].comment}],'draft').changes.length,0);
assert.throws(()=>B.planBulk(scope,rows,'bad'));
// Applying a template cannot satisfy teacher-evidence or score validation.
const s=SCH.init({rosters:{'5B':['HS Thử']}}),sid=SCH.students(s,'5B')[0].id,today=SCH.localDate(),sc={...scope,year:'2026–2027',from:today,to:today};
let draft=SCH.draftReport(s,sc);draft.rows[0].rating='H';draft.rows[0].comment=B.list(sc,'H')[0].text;draft.rows[0].confirmed=true;
assert.throws(()=>SCH.saveReport(s,draft,draft.rows));
SCH.writeScores(s,sc,{[sid]:7});draft=SCH.draftReport(s,sc);draft.rows[0].comment=B.list(sc,'H')[0].text;draft.rows[0].confirmed=true;
assert.throws(()=>SCH.saveReport(s,draft,draft.rows));
draft.rows[0].otherEvidence='Minh chứng thực hành giả lập kiểm thử.';let saved=SCH.saveReport(s,draft,draft.rows);assert(saved.rows[0].confirmed);assert.equal(saved.rows[0].comment,B.list(sc,'H')[0].text);
console.log('PASS: 360 scoped templates, '+texts.size+' distinct texts; valid competency tags; no mismatched template; selective bulk; teacher/evidence confirmation guards; save template.');
