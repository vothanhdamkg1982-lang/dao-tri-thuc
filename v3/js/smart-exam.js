/* RC15.8: additive portable exam bank. Never auto-publish or overwrite legacy lessons. */
(function(g){
'use strict';
const C=g.DTT||(typeof require==='function'?require('./core.js'):null),{check,clone,norm}=C;
const str=(x,max=150)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const safe=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,96}$/.test(x);
const kinds={single:'Trắc nghiệm một đáp án',essay:'Tự luận',fill:'Điền khuyết',boolean:'Đúng/Sai',multi:'Nhiều đáp án'};
const aliases={mcq:'single',essay:'essay',fill:'fill',boolean:'boolean',truefalse:'boolean',multi:'multi',single:'single'};
const catalogFields=['subject','grade','textbook','semester','examType'];
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x}
const stable=x=>JSON.stringify(canonical(x));
function scope(e){check(str(e.subject)&&Number.isInteger(e.grade)&&e.grade>=1&&e.grade<=12&&[1,2].includes(e.semester)&&str(e.textbook)&&str(e.examType)&&str(e.title,250),'Thiếu hoặc sai môn/lớp/kỳ/bộ sách/loại đề/tên.');return e}
function question(q){check(q&&Object.hasOwn(aliases,q.smartKind||q.type),'Dạng câu hỏi chưa hỗ trợ: '+String(q?.type));let x=clone(q),k=aliases[q.smartKind||q.type];x.smartKind=k;x.type=['single','boolean','multi'].includes(k)?'mcq':'essay';
 for(const f of ['ref','lessonId','lessonTitle','topic','subject','grade','semester','revision','learningOutcomes'])delete x[f];
 C.validateQuestion(x);return x}
function validate(e){check(e&&e.smartExamVersion===1&&safe(e.examId)&&e.examId.length<=70,'Sai schema SMART EXAM (mã đề tối đa 70 ký tự).');scope(e);check(Array.isArray(e.questions)&&e.questions.length>=1&&e.questions.length<=1000,'Cần 1–1000 câu (độc lập số câu 10/16).');check(Array.isArray(e.keyPoints)&&e.keyPoints.length<=1000&&e.keyPoints.every(v=>str(v,1500)),'Kiến thức trọng tâm không hợp lệ.');check(new Set(e.questions.map(q=>q.id)).size===e.questions.length&&new Set(e.questions.map(q=>norm(q.question))).size===e.questions.length,'Trùng ID hoặc nội dung câu hỏi.');for(const q of e.questions){check(q.smartKind!==undefined,'Thiếu loại câu SMART.');C.validateQuestion(q)}return e}
function detect(x,meta={}){
 check(x&&typeof x==='object'&&!Array.isArray(x),'JSON phải là đối tượng.');
 if(x.schemaVersion===3&&x.lessonTitle!==undefined&&x.lessonNumber!==undefined&&!x.assignmentId&&!x.smartExamVersion){C.validateLesson(x);return {kind:'lesson',lesson:C.cleanLesson(x)}}
 let isAssignment=x.schemaVersion===3&&safe(x.assignmentId)&&x.smartExamVersion!==1;
 if(isAssignment)C.validateAssignment(x);else check(x.smartExamVersion===1,'Không nhận diện được cấu trúc.');
 let e={smartExamVersion:1,examId:isAssignment?x.assignmentId:x.examId,title:x.title,subject:x.subject,grade:x.grade,semester:x.semester,textbook:x.textbook||meta.textbook||'Chưa xác định',examType:x.examType||meta.examType||'Ôn tập / kiểm tra',keyPoints:clone(x.keyPoints||[]),questions:(x.questions||[]).map(question)};
 // Imported statuses and versions are never trusted.
 return {kind:'exam',exam:validate(e)};
}
function signature(e){let x=clone(e);delete x.examId;delete x.revision;delete x.reviewStatus;delete x.createdAt;delete x.updatedAt;delete x.approvedAt;return stable(x)}
function bank(s){return s.smartExamBank||[]}
function latest(s){let m=new Map();for(const x of bank(s))if(!m.has(x.examId)||m.get(x.examId).revision<x.revision)m.set(x.examId,x);return [...m.values()]}
function validateState(s){if(s.smartExamBank===undefined)return s;check(Array.isArray(s.smartExamBank),'Kho đề không hợp lệ.');let ids=new Set();for(const e of bank(s)){validate(e);check(Number.isSafeInteger(e.revision)&&e.revision>=1&&['draft','approved','retired'].includes(e.reviewStatus),'Sai phiên bản/trạng thái đề.');let k=e.examId+'@'+e.revision;check(!ids.has(k),'Trùng phiên bản đề.');ids.add(k);if(e.reviewStatus==='approved')C.validateReady(e.questions)}return s}
function plan(s,items){let out=[],existing=latest(s),seen=new Set(existing.map(signature));let lessons=StorelessActive(s);
 for(const item of items){if(item.kind==='lesson'){let l=item.lesson,prior=lessons.find(v=>v.subject===l.subject&&v.grade===l.grade&&v.semester===l.semester&&norm(v.textbook)===norm(l.textbook)&&(norm(v.lessonTitle)===norm(l.lessonTitle)||norm(v.lessonNumber)===norm(l.lessonNumber)));if(prior){out.push({...item,action:'skip',reason:'Trùng bài học; dùng quy trình cũ để sửa phiên bản.'});continue}
  let v={...clone(l),lessonId:C.id('lesson'),revision:1,reviewStatus:'draft',updatedAt:new Date().toISOString()};lessons.push(v);out.push({...item,action:'new',record:v});continue}
 const e=item.exam,k=signature(e),prior=existing.find(v=>v.examId===e.examId);
 if(seen.has(k)){out.push({...item,action:'skip',reason:'Nội dung đã tồn tại.'});continue}
 if(prior&&catalogFields.some(f=>prior[f]!==e[f])){out.push({...item,action:'conflict',reason:'Mã đề trùng nhưng phạm vi khác.'});continue}
 if(existing.some(v=>v.examId!==e.examId&&norm(v.title)===norm(e.title)&&catalogFields.every(f=>v[f]===e[f]))){out.push({...item,action:'conflict',reason:'Tên và phạm vi đã tồn tại dưới mã khác.'});continue}
 let v={...clone(e),revision:prior?prior.revision+1:1,reviewStatus:'draft',createdAt:new Date().toISOString()};existing=existing.filter(x=>x.examId!==e.examId);existing.push(v);seen.add(k);out.push({...item,action:prior?'revision':'new',record:v})}
 return out}
function StorelessActive(s){let m=new Map();for(let l of s.lessons||[])if(!m.has(l.lessonId)||m.get(l.lessonId).revision<l.revision)m.set(l.lessonId,l);return [...m.values()]}
function apply(s,items,allowRevision=false){let rows=plan(s,items);check(!rows.some(r=>r.action==='conflict'),'Có xung đột mã đề; chưa lưu gì.');check(allowRevision||!rows.some(r=>r.action==='revision'),'Cần xác nhận tạo phiên bản mới.');for(const r of rows){if(!r.record)continue;if(r.kind==='lesson')s.lessons.push(r.record);else{ s.smartExamBank??=[];s.smartExamBank.push(r.record)}}validateState(s);return rows}
function approve(s,id,rev){let e=latest(s).find(x=>x.examId===id&&x.revision===rev);check(e&&e.reviewStatus==='draft','Chỉ duyệt phiên bản nháp mới nhất.');C.validateReady(e.questions);e.reviewStatus='approved';e.approvedAt=new Date().toISOString();return e}
function assignment(e){validate(e);check(e.reviewStatus==='approved','Cần giáo viên duyệt đề.');C.validateReady(e.questions);let id='se-'+e.examId+'-v'+e.revision;return C.validateAssignment({schemaVersion:3,smartExamVersion:1,assignmentId:id,version:e.revision,title:e.title,subject:e.subject,grade:e.grade,semester:e.semester,keyPoints:clone(e.keyPoints),questions:e.questions.map(q=>({...clone(q),ref:id+'@'+e.revision+'/'+q.id,lessonId:e.examId,lessonTitle:e.title,topic:e.examType,subject:e.subject,grade:e.grade,semester:e.semester,revision:e.revision,learningOutcomes:[]}))})}
function catalog(s){let c={};for(const f of catalogFields)c[f]=[...new Set(latest(s).map(e=>e[f]))];return c}
const api={kinds,detect,validate,validateState,latest,plan,apply,approve,assignment,catalog,signature};
g.SmartExam=api;if(typeof module==='object'&&module.exports)module.exports=api
})(globalThis);
