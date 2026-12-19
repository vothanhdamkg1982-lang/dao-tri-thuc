/* RC10: catalog, reusable blueprints, yearly roster snapshots and private import helpers. */
(function(g){
'use strict';
const C=g.DTT||(typeof require==='function'?require('./core'):null),SCH=g.School||(typeof require==='function'?require('./school'):null),{check,clone,id,norm}=C;
const grades=[1,2,3,4,5],upper=[3,4,5],all=grades.slice();
const catalog=[
 {name:'Tiếng Việt',grades:all,mode:'language'},{name:'Toán',grades:all,mode:'math'},
 {name:'Đạo đức',grades:all,mode:'formative'},{name:'Ngoại ngữ 1',grades:upper,optional:[1,2],mode:'language'},
 {name:'Tự nhiên và Xã hội',grades:[1,2,3],mode:'knowledge'},
 {name:'Tin học',grades:upper,mode:'standard16',ready:true},
 {name:'Công nghệ',grades:upper,mode:'standard16',ready:true},
 {name:'Khoa học',grades:[4,5],mode:'knowledge'},{name:'Lịch sử và Địa lí',grades:[4,5],mode:'knowledge'},
 {name:'Âm nhạc',grades:all,mode:'performance'},{name:'Mĩ thuật',grades:all,mode:'performance'},
 {name:'Giáo dục thể chất',grades:all,mode:'performance'},{name:'Hoạt động trải nghiệm',grades:all,mode:'formative'},
 {name:'Tiếng dân tộc thiểu số',grades:[],optional:all,mode:'language'}
];
const scopeKind=(subject,grade)=>{let s=catalog.find(x=>x.name===subject);return s?.grades.includes(grade)?'required':s?.optional?.includes(grade)?'optional':null};
const fields=['subject','grade','semester','kind','minutes','count','reviewCount','codes','levelPercent','typePercent','levelPoints','typePoints','reviewLevels','reviewTypes','rc14','exactCounts'];
const kinds=['school','practice','common'];
function blueprint(c){
 check(c&&fields.filter(k=>!['rc14','exactCounts'].includes(k)).every(k=>c[k]!==undefined),'Mẫu thiếu thông số.');
 check(kinds.includes(c.kind),'Loại hồ sơ không hợp lệ.');
 C.validateConfig({...c,school:'Mẫu cấu trúc',year:'Mẫu cấu trúc'});
 return Object.fromEntries(fields.filter(k=>c[k]!==undefined).map(k=>[k,clone(c[k])]));
}
function makeTemplate(name,c,prior=null){
 name=String(name||'').trim();check(name&&name.length<=120,'Tên mẫu phải có từ 1–120 ký tự.');
 return {id:prior?.id||id('mau'),name,config:blueprint(c),createdAt:prior?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()}
}
function applyTemplate(t,settings){return {...blueprint(t.config),school:settings.school||'',year:settings.year||'',lessonIds:[]}}
const classOK=k=>/^[1-5][A-Z0-9_-]{0,12}$/.test(k);
const codeOK=x=>typeof x==='string'&&x.length<=50&&!!x.trim()&&!/[\x00-\x1f]/.test(x);
function validate(s){
 check(Array.isArray(s.examTemplates)&&Array.isArray(s.rosterArchives),'Dữ liệu bổ sung RC10 không hợp lệ.');
 validatePlans(s.learningPlans);
 let tids=new Set();
 for(let t of s.examTemplates){check(t&&typeof t.id==='string'&&t.id&&!tids.has(t.id)&&typeof t.name==='string'&&t.name.trim()&&t.name.length<=120,'Mẫu cấu trúc bị trùng hoặc không hợp lệ.');blueprint(t.config);tids.add(t.id)}
 let years=new Set();
 for(let a of s.rosterArchives){
  check(a&&typeof a.year==='string'&&a.year.trim()&&a.year.length<=60&&!years.has(a.year)&&Array.isArray(a.classes),'Bản lưu năm học không hợp lệ.');years.add(a.year);
  let cls=new Set(),students=new Set();
  for(let r of a.classes){check(r&&classOK(r.className)&&!cls.has(r.className)&&Array.isArray(r.studentIds),'Danh sách lớp lưu trữ không hợp lệ.');cls.add(r.className);for(let sid of r.studentIds){check(!students.has(sid)&&SCH.findStudent(s,r.className,sid),'Mã học sinh trong năm học lưu trữ không hợp lệ.');students.add(sid)}}
 }
 for(let ps of Object.values(s.studentProfiles))for(let p of ps)check(p.externalCode===undefined||p.externalCode===''||codeOK(p.externalCode),'Mã học sinh ngoài không hợp lệ.');
 return s
}
function init(s){if(s.examTemplates===undefined)s.examTemplates=[];if(s.rosterArchives===undefined)s.rosterArchives=[];if(s.learningPlans===undefined)s.learningPlans=[];return validate(s)}
function normalizeYear(v){let m=/^(\d{4})\s*[-–—]\s*(\d{4})$/.exec(String(v||'').trim());check(m&&+m[2]===+m[1]+1,'Năm học phải có dạng 2026–2027.');return m[1]+'–'+m[2]}
function sameYear(a,b){try{return normalizeYear(a)===normalizeYear(b)}catch{return a===b}}
function snapshot(s){return {year:s.settings.year,classes:Object.keys(s.rosters).map(className=>({className,studentIds:SCH.students(s,className).map(p=>p.id)})),savedAt:new Date().toISOString()}}
function switchYear(s,target){
 target=normalizeYear(target);if(sameYear(s.settings.year,target))return false;
 const current=snapshot(s);check(current.year&&current.year.length<=60,'Năm học hiện tại chưa hợp lệ.');
 s.rosterArchives=s.rosterArchives.filter(x=>!sameYear(x.year,current.year));s.rosterArchives.push(current);
 const saved=s.rosterArchives.find(x=>sameYear(x.year,target));s.rosterArchives=s.rosterArchives.filter(x=>!sameYear(x.year,target));
 const activeByClass=new Map((saved?.classes||[]).map(r=>[r.className,r.studentIds]));
 // Preserve all existing identity records for historical assessments, only change active membership.
 for(let [cls,ps] of Object.entries(s.studentProfiles)){let selected=new Set(activeByClass.get(cls)||[]);for(let p of ps)p.active=selected.has(p.id)}
 s.rosters={};
 for(let [cls,ids] of activeByClass){let ps=ids.map(sid=>SCH.findStudent(s,cls,sid));check(ps.every(Boolean),'Mất mã học sinh trong bản lưu.');s.rosters[cls]=ps.map(p=>p.name);let selected=new Set(ids);s.studentProfiles[cls]=[...ps,...s.studentProfiles[cls].filter(p=>!selected.has(p.id))]}
 s.settings.year=saved?.year||target;return true
}
function importRoster(s,records){
 check(Array.isArray(records)&&records.length&&records.length<=40000,'Danh sách nhập không hợp lệ.');
 let byClass=new Map(),codes=new Set();
 for(let r of records){let cls=r.className,name=String(r.name||'').trim(),code=String(r.code||'').trim();check(classOK(cls)&&name&&name.length<=100&&!/[\r\n]/.test(name)&&(!code||codeOK(code)),'Dòng danh sách không hợp lệ.');if(code){let k=norm(code);check(!codes.has(k),'Trùng mã học sinh trong tệp: '+code);codes.add(k);for(let [other,ps] of Object.entries(s.studentProfiles))if(other!==cls)check(!ps.some(p=>p.active&&norm(p.externalCode||'')===k),'Mã '+code+' đang thuộc lớp '+other+'. Hãy xử lý chuyển lớp trước.');}if(!byClass.has(cls))byClass.set(cls,[]);byClass.get(cls).push({name,code})}
 for(let [cls,rows] of byClass){
  let previous=s.studentProfiles[cls]||[],active=previous.filter(p=>p.active),used=new Set(),next=[];
  for(let r of rows){let p=r.code?active.find(p=>!used.has(p.id)&&norm(p.externalCode||'')===norm(r.code)):null;
   if(!p)p=active.find(p=>!used.has(p.id)&&p.name===r.name&&(!r.code||!p.externalCode));
   if(p)used.add(p.id);
   next.push({...p,id:p?.id||id('hs'),name:r.name,active:true,...(r.code?{externalCode:r.code}:{})})
  }
  const keep=new Set(next.map(p=>p.id));s.studentProfiles[cls]=[...next,...previous.filter(p=>!keep.has(p.id)).map(p=>({...p,active:false}))];s.rosters[cls]=next.map(p=>p.name)
 }
 return {classes:byClass.size,students:records.length}
}
function dashboard(s,activeLessons){let approved=activeLessons.filter(x=>x.reviewStatus==='approved'),drafts=activeLessons.filter(x=>x.reviewStatus==='draft'),names=Object.values(s.rosters);let recent=s.attendance.filter(x=>x.year===s.settings.year).slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
 return {lessons:activeLessons.length,questions:activeLessons.reduce((n,l)=>n+l.questions.length,0),approvedQuestions:approved.reduce((n,l)=>n+l.questions.length,0),drafts:drafts.length,classes:names.length,students:names.reduce((n,l)=>n+l.length,0),dossiers:s.dossiers.filter(d=>d.config.year===s.settings.year).length,draftDossiers:s.dossiers.filter(d=>!d.final&&d.config.year===s.settings.year).length,recent:recent||null,templates:s.examTemplates.length}
}
/* RC11: confirmed, teacher-provided curriculum inventories; no generated lessons. */
const planNumber=x=>norm(String(x??'').trim().replace(/^bài\s+/i,''));
const planScopeKey=p=>JSON.stringify([p.subject,p.grade,p.semester,p.textbook]);
const planSupported=p=>C.subjects.includes(p.subject)&&[3,4,5].includes(p.grade);
function parsePlanRows(raw,semester){
 check([1,2].includes(semester),'Chọn học kỳ.');
 const lines=String(raw||'').split(/\r?\n/).filter(s=>s.trim());
 check(lines.length&&lines.length<=120,'Danh mục cần 1–120 bài.');
 return lines.map((line,i)=>{
  let f=line.split('|').map(x=>x.trim()),n=f.length===3?f.shift():null;
  check(f.length===2&&(n===null||/^(?:HK\s*)?[12]$/i.test(n)&&+n.slice(-1)===semester),'Dòng '+(i+1)+' cần dạng Số bài | Tên bài (hoặc HK'+semester+' | Số bài | Tên bài).');
  return {lessonNumber:f[0],lessonTitle:f[1]}
 })
}
function cleanPlan(p){
 check(p&&scopeKind(p.subject,p.grade)&&[1,2].includes(p.semester),'Môn / lớp / học kỳ chưa đúng danh mục cấp tiểu học.');
 check(typeof p.textbook==='string'&&typeof p.source==='string','Tên sách và nguồn phải là chuỗi.');const textbook=p.textbook.trim(),source=p.source.trim();
 check(textbook&&textbook.length<=250&&source&&source.length<=500,'Cần tên sách chính xác (tối đa 250 ký tự) và ghi nguồn mục lục / kế hoạch dạy học (tối đa 500 ký tự).');
 check(p.confirmed===true,'Giáo viên phải xác nhận đã đối chiếu danh mục và học kỳ.');
 check(Array.isArray(p.manifest)&&p.manifest.length>=1&&p.manifest.length<=120,'Danh mục cần 1–120 bài.');
 let seen=new Set(),manifest=p.manifest.map(m=>{
  check(m&&typeof m.lessonNumber==='string'&&typeof m.lessonTitle==='string','Số và tên bài phải là chuỗi.');let lessonNumber=m.lessonNumber.trim(),lessonTitle=m.lessonTitle.trim();
  check(lessonNumber&&lessonNumber.length<=80&&lessonTitle&&lessonTitle.length<=250&&!/[|\r\n]/.test(lessonNumber+lessonTitle),'Số / tên bài không hợp lệ (không dùng dấu | hoặc xuống dòng trong tên).');
  let k=planNumber(lessonNumber);check(k&&!seen.has(k),'Trùng số bài: '+lessonNumber);seen.add(k);
  return {lessonNumber,lessonTitle}
 });
 return {planVersion:1,subject:p.subject,grade:p.grade,semester:p.semester,textbook,source,confirmed:true,manifest}
}
function makeLearningPlan(p,prior=null){let clean=cleanPlan(p);return {...clean,id:prior?.id||id('plan'),createdAt:prior?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()}}
function validatePlans(plans){check(Array.isArray(plans)&&plans.length<=500,'Dữ liệu kế hoạch học liệu không hợp lệ.');let scopes=new Set(),ids=new Set();for(let p of plans){check(p&&p.planVersion===1&&typeof p.id==='string'&&p.id&&!ids.has(p.id),'ID kế hoạch trùng / không hợp lệ.');let x=cleanPlan(p),key=planScopeKey(x);check(!scopes.has(key),'Trùng kế hoạch môn / lớp / học kỳ / bộ sách.');ids.add(p.id);scopes.add(key)}return plans}
function saveLearningPlan(s,p,priorId=null){let prior=priorId?s.learningPlans.find(x=>x.id===priorId):null;check(!priorId||prior,'Không tìm thấy kế hoạch cần sửa.');let m=makeLearningPlan(p,prior);check(!s.learningPlans.some(x=>x.id!==m.id&&planScopeKey(x)===planScopeKey(m)),'Đã có kế hoạch của phạm vi này. Mở kế hoạch đó để chỉnh sửa.');if(prior)s.learningPlans[s.learningPlans.indexOf(prior)]=m;else s.learningPlans.push(m);return m}
function coverage(p,history){
 const clean=cleanPlan(p),latest=new Map();for(let l of history){let prev=latest.get(l.lessonId);if(!prev||l.revision>prev.revision)latest.set(l.lessonId,l)}
 const scope=[...latest.values()].filter(l=>l.reviewStatus!=='retired'&&l.subject===clean.subject&&l.grade===clean.grade&&l.semester===clean.semester&&l.textbook===clean.textbook);
 let used=new Set(),counts={approved:0,draft:0,missing:0,conflict:0};
 let rows=clean.manifest.map(m=>{
  let peers=scope.filter(l=>planNumber(l.lessonNumber)===planNumber(m.lessonNumber)||norm(l.lessonTitle)===norm(m.lessonTitle));
  peers.forEach(l=>used.add(l.lessonId));
  let status=peers.length===0?'missing':peers.length===1&&planNumber(peers[0].lessonNumber)===planNumber(m.lessonNumber)&&norm(peers[0].lessonTitle)===norm(m.lessonTitle)&&['draft','approved'].includes(peers[0].reviewStatus)?peers[0].reviewStatus:'conflict';
  counts[status]++;
  return {...m,status,lesson:status==='draft'||status==='approved'?peers[0]:null,matches:peers.map(l=>({lessonNumber:l.lessonNumber,lessonTitle:l.lessonTitle,revision:l.revision,reviewStatus:l.reviewStatus}))}
 });
 const extras=scope.filter(l=>!used.has(l.lessonId));
 return {rows,counts,total:rows.length,extras,supported:planSupported(p),questions:rows.filter(r=>r.status==='approved').reduce((n,r)=>n+r.lesson.questions.length,0),complete:planSupported(p)&&counts.approved===rows.length&&extras.length===0}
}
function planBatch(p){let x=cleanPlan(p);check(planSupported(x),'Môn này chỉ lập danh mục; chưa mở chuẩn nhập ngân hàng câu hỏi.');return {scope:{subject:x.subject,grade:x.grade,semesterScope:x.semester,textbook:x.textbook},manifest:x.manifest.map(m=>({semester:x.semester,...m}))}}
const api={catalog,scopeKind,blueprint,makeTemplate,applyTemplate,init,validate,normalizeYear,sameYear,snapshot,switchYear,importRoster,dashboard,planNumber,planScopeKey,planSupported,parsePlanRows,cleanPlan,makeLearningPlan,validatePlans,saveLearningPlan,coverage,planBatch};
if(typeof module==='object'&&module.exports)module.exports=api;else g.DTTWorkspace=api;
})(globalThis);
