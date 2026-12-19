/* Whole-subject transfer envelope: every inner lesson remains schemaVersion 3. */
(function(g){
'use strict';
const C=typeof module==='object'&&module.exports?require('./core'):g.DTT;
const ck=C.check, norm=C.norm, MAX=120;
const key=l=>l.semester+'|'+norm(String(l.lessonNumber??'').replace(/^bài\s*/i,''));
const sameScope=(x,sc)=>x.subject===sc.subject&&x.grade===sc.grade&&x.textbook===sc.textbook;
const validSemester=(semester,scope)=>[1,2].includes(semester)&&(!scope||semester===scope);
const manifestSignature=items=>JSON.stringify(items.map(l=>[key(l),norm(l.lessonTitle)]).sort((a,b)=>a[0].localeCompare(b[0],'vi',{numeric:true})));
function validateManifest(m,sc){
 ck(Array.isArray(m)&&m.length>0&&m.length<=MAX,'Danh mục bài học phải có từ 1 đến '+MAX+' bài.');
 let seen=new Set();
 for(let x of m){ck(x&&validSemester(x.semester,sc.semesterScope)&&typeof x.lessonNumber==='string'&&x.lessonNumber.trim()&&x.lessonNumber.length<=80&&typeof x.lessonTitle==='string'&&x.lessonTitle.trim()&&x.lessonTitle.length<=250,'Danh mục có số bài, tên hoặc học kỳ không hợp lệ.');let k=key(x);ck(!seen.has(k),'Trùng số bài trong danh mục: HK'+x.semester+' · '+x.lessonNumber);seen.add(k)}
 return m
}
function validateParts(parts,sc,expectedCount=0,expectedList=[]){
 ck(C.subjects.includes(sc.subject)&&[3,4,5].includes(sc.grade)&&[0,1,2].includes(sc.semesterScope)&&typeof sc.textbook==='string'&&sc.textbook.trim(),'Chọn đúng môn, lớp, phạm vi và bộ sách.');
 ck(Array.isArray(parts)&&parts.length&&parts.length<=MAX,'Chọn ít nhất một tệp JSON kết quả.');
 let manifest=null,lessons=[],seen=new Set();
 for(let x of parts){
  ck(x&&x.batchVersion===1&&sameScope(x,sc)&&x.semesterScope===sc.semesterScope,'Tệp không đúng định dạng gói hoặc sai môn / lớp / bộ sách / phạm vi học kỳ.');
  let m=validateManifest(x.manifest,sc);if(!manifest)manifest=m;else ck(manifestSignature(m)===manifestSignature(manifest),'Các tệp có danh mục bài học không giống nhau.');
  ck(Array.isArray(x.lessons)&&x.lessons.length>0&&x.lessons.length<=MAX,'Gói không chứa danh sách bài học.');
  const byKey=new Map(m.map(v=>[key(v),v]));
  for(let l of x.lessons){
   let label='HK'+(l?.semester??'?')+' · '+(l?.lessonTitle||'Bài chưa rõ');
   try{C.validateLesson(l)}catch(e){throw Error(label+': '+e.message)}
   ck(sameScope(l,sc)&&validSemester(l.semester,sc.semesterScope),label+': sai môn, lớp, bộ sách hoặc học kỳ.');
   let k=key(l),expect=byKey.get(k);
   ck(expect&&norm(expect.lessonTitle)===norm(l.lessonTitle),label+': không khớp số và tên bài trong danh mục.');
   ck(!seen.has(k),label+': trùng bài trong các tệp kết quả.');seen.add(k);lessons.push(C.cleanLesson(l));
  }
 }
 ck(manifest.length===lessons.length,'Thiếu '+manifest.filter(x=>!seen.has(key(x))).length+' bài: '+manifest.filter(x=>!seen.has(key(x))).map(x=>'HK'+x.semester+' bài '+x.lessonNumber+' '+x.lessonTitle).join('; '));
 if(expectedCount)ck(manifest.length===expectedCount,'Giáo viên dự kiến '+expectedCount+' bài nhưng AI trả '+manifest.length+' bài.');
 if(expectedList.length){validateManifest(expectedList,sc);ck(manifestSignature(expectedList)===manifestSignature(manifest),'Danh mục AI không khớp danh sách bài học giáo viên cung cấp. Hãy đối chiếu mục lục.')}
 if(sc.semesterScope===0)ck(new Set(manifest.map(m=>m.semester)).size===2,'Phạm vi cả năm cần có bài học của cả học kỳ I và II.');
 return {manifest:C.clone(manifest),lessons:lessons.sort((a,b)=>a.semester-b.semester||String(a.lessonNumber).localeCompare(String(b.lessonNumber),'vi',{numeric:true})),total:lessons.length*16}
}
function parseExpected(raw){
 if(!String(raw||'').trim())return [];
 return String(raw).trim().split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{
  const a=line.split('|').map(s=>s.trim()),m=a[0]?.match(/^(?:HK\s*)?([12])$/i);
  ck(a.length===3&&m&&a[1]&&a[2],'Danh mục GV dòng '+(i+1)+' cần dạng HK1 | 1 | Tên bài.');
  return {semester:Number(m[1]),lessonNumber:a[1],lessonTitle:a[2]};
 })
}
function plan(batch,history,mode='skip'){
 ck(['skip','revision'].includes(mode),'Chế độ lưu không hợp lệ.');
 let latest=new Map();for(let l of history){let p=latest.get(l.lessonId);if(!p||p.revision<l.revision)latest.set(l.lessonId,l)}
 return batch.lessons.map(l=>{
  let peers=[...latest.values()].filter(v=>sameScope(v,l)&&v.semester===l.semester);
  let matches=peers.filter(v=>norm(v.lessonTitle)===norm(l.lessonTitle)||key(v)===key(l));
  ck(matches.length<=1,'Bài '+l.lessonTitle+' trùng nhiều hồ sơ; xử lý thủ công trước.');
  let prior=matches[0];
  if(prior)ck(norm(prior.lessonTitle)===norm(l.lessonTitle)&&key(prior)===key(l),'Số/tên bài khác học liệu hiện có: '+l.lessonTitle+'. Không tự ghi đè; dùng nhập từng bài để xử lý.');
  return {lesson:l,prior:prior||null,action:prior?(mode==='skip'?'skip':'revision'):'new'}
 })
}
function drafts(planRows,makeId=()=>C.id('lesson'),now=()=>new Date().toISOString()){
 return planRows.filter(x=>x.action!=='skip').map(x=>({...C.cleanLesson(x.lesson),lessonId:x.prior?.lessonId||makeId(),revision:x.prior?x.prior.revision+1:1,reviewStatus:'draft',updatedAt:now()}))
}
const api={validateParts,parseExpected,plan,drafts,key,manifestSignature};
if(typeof module==='object'&&module.exports)module.exports=api;else g.DTTBatch=api;
})(typeof globalThis==='object'?globalThis:this);
