/* Local-only attendance and subject assessment records. No personal data is published. */
(function(g){
'use strict';
const C=g.DTT||(typeof require==='function'?require('./core.js'):null),{check,clone,id}=C;
const statuses={present:'Có mặt',late:'Đi muộn',excused:'Vắng có phép',absent:'Vắng không phép'};
const levels={T:'Hoàn thành tốt',H:'Hoàn thành',C:'Chưa hoàn thành'};
const periods={GK1:{label:'Giữa học kỳ I',semester:1,final:false},CK1:{label:'Cuối học kỳ I',semester:1,final:true},GK2:{label:'Giữa học kỳ II',semester:2,final:false},CK2:{label:'Cuối năm học',semester:2,final:true}};
const criteria={
 'Tin học':[{id:'NLa',label:'Sử dụng và quản lí phương tiện CNTT-TT'},{id:'NLb',label:'Ứng xử phù hợp trong môi trường số'},{id:'NLc',label:'Giải quyết vấn đề với hỗ trợ CNTT-TT'},{id:'NLd',label:'Ứng dụng CNTT-TT trong học và tự học'},{id:'NLe',label:'Hợp tác trong môi trường số'}],
 'Công nghệ':[{id:'CN1',label:'Nhận thức công nghệ'},{id:'CN2',label:'Giao tiếp công nghệ'},{id:'CN3',label:'Sử dụng công nghệ'},{id:'CN4',label:'Đánh giá công nghệ'},{id:'CN5',label:'Thiết kế kĩ thuật'}]
};
const teamNames=['⚡ Tia Chớp','🚀 Tên Lửa','🐯 Hổ Dũng Mãnh','🦅 Đại Bàng','🐬 Cá Heo Thông Minh','🌈 Cầu Vồng','🌟 Sao Băng','🦁 Sư Tử','🐲 Rồng Xanh','🌊 Sóng Biển','🔥 Phượng Hoàng','🧭 Nhà Khám Phá'];
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const text=(x,limit=1000)=>typeof x==='string'&&x.trim().length>0&&x.length<=limit;
const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function dateOK(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
const gradeOf=k=>Number(String(k)[0]);
const validClass=k=>/^[1-5][A-Z0-9_-]{0,12}$/i.test(k);
const validSubject=s=>own(criteria,s);
const validLevel=l=>own(levels,l);
const validPeriod=p=>own(periods,p);
const validCriteria=(s,k)=>!k||criteria[s]?.some(q=>q.id===k);
const scopeKey=(year,cls,subject,period)=>JSON.stringify([year,cls,subject,period]);
const sessionKey=(year,cls,date,slot)=>JSON.stringify([year,cls,date,String(slot).trim()]);
const isHere=s=>s==='present'||s==='late';
function init(s){
 for(const [k,def] of Object.entries({studentProfiles:{},attendance:[],assessments:[],examScores:[],periodReports:[],schoolSettings:{excellent:9,pass:5}})){
  if(s[k]===undefined)s[k]=clone(def);
 }
 check(s.studentProfiles&&typeof s.studentProfiles==='object'&&!Array.isArray(s.studentProfiles),'Danh mục mã học sinh không hợp lệ.');
 for(let k of ['attendance','assessments','examScores','periodReports'])check(Array.isArray(s[k]),'Dữ liệu '+k+' không hợp lệ.');
 validateThresholds(s.schoolSettings);
 reconcile(s);validate(s);return s
}
function reconcile(s){
 // Keep IDs when names are unchanged/reordered and preserve archived profiles.
 for(let k of new Set([...Object.keys(s.studentProfiles),...Object.keys(s.rosters)])){
  check(validClass(k),'Mã lớp không hợp lệ.');let profiles=s.studentProfiles[k]||[];check(Array.isArray(profiles),'Danh mục học sinh không hợp lệ.');
  let active=profiles.filter(x=>x.active),used=new Set(),next=[];
  for(let n of s.rosters[k]||[]){let candidate=active.find(x=>x.name===n&&!used.has(x.id));if(candidate){used.add(candidate.id);next.push(candidate)}else {let p={id:id('hs'),name:n,active:true};next.push(p)}}
  let keep=new Set(next.map(x=>x.id));
  s.studentProfiles[k]=[...next.map(x=>({...x,active:true})),...profiles.filter(x=>!keep.has(x.id)).map(x=>({...x,active:false}))];
 }
 return s;
}
function students(s,k,archived=false){return (s.studentProfiles[k]||[]).filter(x=>archived||x.active)}
function display(s,k,p){let all=students(s,k,true),dupes=all.filter(x=>x.name===p.name);return dupes.length>1?p.name+' (#'+(dupes.findIndex(x=>x.id===p.id)+1)+')':p.name}
function findStudent(s,k,sid){return students(s,k,true).find(p=>p.id===sid)}
function validateThresholds(t){check(t&&Number.isInteger(t.excellent)&&Number.isInteger(t.pass)&&t.pass>=1&&t.excellent<=10&&t.excellent>t.pass,'Ngưỡng đề xuất phải là số nguyên: 1 ≤ H < T ≤ 10.');return t}
function checkScope(year,cls,subject){check(text(year,60)&&validClass(cls)&&validSubject(subject)&&[3,4,5].includes(gradeOf(cls)),'Phạm vi lớp/môn/năm học không hợp lệ.')}
function saveAttendance(s,params,marks){
 let {year,cls,date,slot,subject,semester}=params;checkScope(year,cls,subject);
 check(dateOK(date)&&text(slot,24)&&[1,2].includes(semester),'Ngày, tiết hoặc học kỳ không hợp lệ.');
 check(date<=localDate(),'Không điểm danh ngày tương lai.');
 let roster=students(s,cls);check(roster.length>0,'Lớp chưa có học sinh.');
 let key=sessionKey(year,cls,date,slot),prev=s.attendance.find(a=>a.key===key);
 if(prev)check(prev.subject===subject&&prev.semester===semester,'Tiết này đã có sổ điểm danh của môn hoặc học kỳ khác.');
 let rows=roster.map(p=>{let status=marks[p.id];check(own(statuses,status),'Cần điểm danh đủ: '+display(s,cls,p));return {studentId:p.id,name:p.name,status}});
 // Keep original students who left the roster; do not erase history.
 if(prev)rows.push(...prev.rows.filter(r=>!rows.some(x=>x.studentId===r.studentId)));
 let now=new Date().toISOString(),entry={id:prev?.id||id('dd'),key,year,cls,date,slot:String(slot).trim(),subject,semester,rows,createdAt:prev?.createdAt||now,updatedAt:now};
 if(prev)s.attendance[s.attendance.indexOf(prev)]=entry;else s.attendance.push(entry);
 return entry
}
function eligible(s,att){check(att&&s.attendance.some(a=>a.id===att.id),'Phải lưu điểm danh trước.');let current=s.attendance.find(a=>a.id===att.id);return students(s,current.cls).filter(p=>current.rows.some(r=>r.studentId===p.id&&isHere(r.status)))}
function buildTeams(members,n,names=teamNames,randomize=false){
 check(Number.isInteger(n)&&n>=2&&n<=12&&n<=members.length,'Số đội phải từ 2 đến 12 và không vượt quá số học sinh có mặt.');
 let a=randomize?C.shuffle(members):members.slice(),teams=Array.from({length:n},(_,i)=>({name:String(names[i]||teamNames[i]).trim(),members:[]}));
 a.forEach((p,i)=>teams[i%n].members.push(p));check(teams.every(t=>text(t.name,80))&&new Set(teams.map(t=>t.name.toLocaleLowerCase('vi'))).size===n,'Tên đội phải khác nhau.');return teams
}
// A T/H/C suggestion at the level of one task is not the official subject rating.
function answerSuggestion(q,result){
 check(q&&['pass','fail'].includes(result),'Kết quả câu hỏi chưa xác định.');
 let level=C.names[q.level]||'đã học',known=String(q.knowledgePoint||q.learningOutcome||q.lessonTitle||'nội dung đang học').trim().replace(/\s+/g,' ').slice(0,350);
 let rating=result==='fail'?'C':q.level==='VD'?'T':'H';
 let follow=result==='fail'?'Cần ôn lại nội dung này và luyện tập theo hướng dẫn.':q.level==='NB'?'Tiếp tục giải thích và vận dụng kiến thức.':q.level==='TH'?'Tiếp tục luyện vận dụng vào tình huống phù hợp.':'Tiếp tục rèn luyện qua các nhiệm vụ vận dụng khác.';
 return {rating,comment:'Em '+(result==='pass'?'trả lời đúng':'chưa trả lời đúng')+' câu hỏi '+(q.level?'mức '+level.toLowerCase():'')+' về “'+known+'”. '+follow}
}
function recordAnswer(s,{attendanceId,studentId,q,result,competency='',rating='',comment='',raceId,team='',source='auto',time}){
 let session=s.attendance.find(a=>a.id===attendanceId);check(session&&['pass','fail'].includes(result),'Không có buổi điểm danh hoặc kết quả chưa xác định.');
 let p=eligible(s,session).find(p=>p.id===studentId);check(p,'Học sinh chưa điểm danh có mặt, đã vắng hoặc không thuộc lớp.');
 check(q&&q.subject===session.subject&&q.grade===gradeOf(session.cls)&&q.semester===session.semester,'Câu hỏi không đúng môn/lớp/học kỳ.');
 check(validCriteria(session.subject,competency),'Tiêu chí không phù hợp môn học.');
 check(!rating||validLevel(rating),'Mức đánh giá không hợp lệ.');
 let auto=answerSuggestion(q,result),suggested=auto.rating;
 if(rating&&rating!==suggested)check(text(comment,2500),'Nếu đổi mức đề xuất, hãy ghi rõ căn cứ nhận xét.');
 let note=String(comment||'').trim()||auto.comment;
 check(text(note,2500),'Nhận xét quá dài.');
 let now=time||new Date().toISOString();check(Number.isFinite(Date.parse(now)),'Thời điểm không hợp lệ.');
 let e={id:id('dg'),raceId:raceId||'',attendanceId,cls:session.cls,year:session.year,semester:session.semester,subject:session.subject,date:session.date,recordedAt:now,studentId,name:p.name,team,lesson:q.lessonTitle,lessonId:q.lessonId,revision:q.revision,questionRef:q.ref,question:q.question,questionLevel:q.level,learningOutcome:q.learningOutcome||null,knowledgePoint:q.knowledgePoint||'',competency:competency||'',result,rating:rating||suggested,comment:note,teacherReviewed:source==='teacher'&&(!!rating||!!comment),source,autoRating:suggested,commentOrigin:String(comment||'').trim()?'teacher':'auto'};
 s.assessments.push(e);return e
}
function editAssessment(s,eid,{rating,comment,competency}){
 let e=s.assessments.find(e=>e.id===eid);check(e&&validLevel(rating)&&text(comment,2500)&&validCriteria(e.subject,competency),'Minh chứng, mức, tiêu chí hoặc nhận xét không hợp lệ.');
 Object.assign(e,{rating,comment:comment.trim(),competency:competency||'',teacherReviewed:true,commentOrigin:'teacher',reviewedAt:new Date().toISOString()});return e
}
function assessmentList(s,{year,cls,subject,semester,from='',to='',studentId}){
 return s.assessments.filter(e=>e.year===year&&e.cls===cls&&e.subject===subject&&e.semester===semester&&(!studentId||e.studentId===studentId)&&(!from||e.date>=from)&&(!to||e.date<=to)).map((e,i)=>({e,i})).sort((a,b)=>b.e.date.localeCompare(a.e.date)||b.e.recordedAt.localeCompare(a.e.recordedAt)||b.i-a.i).map(x=>x.e)
}
function validScore(v){return Number.isInteger(v)&&v>=0&&v<=10}
function scoreSuggestion(v,t){validateThresholds(t);if(!validScore(v))return '';return v>=t.excellent?'T':v>=t.pass?'H':'C'}
function scoreFor(s,scope,sid){return s.examScores.find(x=>x.key===scopeKey(scope.year,scope.cls,scope.subject,scope.period)&&x.studentId===sid)}
function writeScores(s,scope,points){
 checkScope(scope.year,scope.cls,scope.subject);check(validPeriod(scope.period)&&periods[scope.period].final,'Điểm định kỳ chỉ nhập ở CKI hoặc cuối năm.');
 let key=scopeKey(scope.year,scope.cls,scope.subject,scope.period),roster=students(s,scope.cls);check(roster.length,'Lớp chưa có học sinh.');
 for(let p of roster){if(!own(points,p.id))continue;let v=points[p.id],existing=scoreFor(s,scope,p.id);check(v===null||validScore(v),'Điểm của '+p.name+' phải là số nguyên 0–10 hoặc để trống.');
 if(v===null){if(existing)s.examScores.splice(s.examScores.indexOf(existing),1);continue}
 if(existing&&existing.score===v)continue;
 let record={key,year:scope.year,cls:scope.cls,subject:scope.subject,period:scope.period,studentId:p.id,name:p.name,score:v,updatedAt:new Date().toISOString()};
 if(existing)s.examScores[s.examScores.indexOf(existing)]=record;else s.examScores.push(record)
 }
}
function reportScope(scope){checkScope(scope.year,scope.cls,scope.subject);check(validPeriod(scope.period),'Kỳ đánh giá không hợp lệ.');check(dateOK(scope.from)&&dateOK(scope.to)&&scope.from<=scope.to&&scope.to<=localDate(),'Khoảng ngày phải hợp lệ, không vượt ngày hiện tại.');return scope}
const periodWording={GK1:'Giữa học kì I',CK1:'Cuối học kì I',GK2:'Giữa học kì II',CK2:'Cuối năm học'};
// Compose only from actual latest task evidence and actual exam score, never invent skills.
function autoPeriodComment(scope,latest,score,scoreLevel){
 let parts=[];
 if(latest)parts.push(String(latest.comment||'').trim());
 if(validScore(score)){
  let result=scoreLevel==='T'?'Kết quả kiểm tra tốt.':scoreLevel==='H'?'Kết quả kiểm tra đạt ngưỡng tham khảo.':'Cần củng cố những nội dung chưa đạt trong bài kiểm tra.';
  parts.push(periodWording[scope.period]+', điểm kiểm tra môn '+scope.subject+' của em là '+score+'/10. '+result);
 }
 return parts.filter(Boolean).join(' ');
}
// Detect untouched RC2/RC3 comments without treating teacher edits as automatic.
function legacyAutoComment(r){
 let scoreText=validScore(r.score)?'Bài kiểm tra định kỳ: '+r.score+'/10. '+(r.scoreLevel==='T'?'Kết quả bài kiểm tra tốt.':r.scoreLevel==='H'?'Kết quả bài kiểm tra đạt ngưỡng tham khảo.':'Cần củng cố các nội dung chưa đạt trong bài kiểm tra.'):'';
 return [r.latest?.comment||'',scoreText].filter(Boolean).join(' ');
}
function draftReport(s,scope){
 reportScope(scope);let roster=students(s,scope.cls),p=periods[scope.period];check(roster.length,'Lớp chưa có học sinh.');
 let ev=assessmentList(s,{...scope,semester:p.semester}),key=scopeKey(scope.year,scope.cls,scope.subject,scope.period),thresholds=clone(s.schoolSettings),byStudent=new Map();
 for(let e of ev){if(!byStudent.has(e.studentId))byStudent.set(e.studentId,[]);byStudent.get(e.studentId).push(e)}
 let rows=roster.map(st=>{
  let events=byStudent.get(st.id)||[],latest=events[0],score=p.final?scoreFor(s,scope,st.id):null,scoreLevel=scoreSuggestion(score?.score,thresholds);
  let suggested=p.final?(scoreLevel||latest?.rating||''):(latest?.rating||'');
  let autoComment=autoPeriodComment(scope,latest,score?.score,scoreLevel);
  return {studentId:st.id,name:st.name,latest:latest?clone(latest):null,eventCount:events.length,passCount:events.filter(e=>e.result==='pass').length,failCount:events.filter(e=>e.result==='fail').length,score:score?.score??null,scoreLevel,suggested,rating:suggested,autoRating:suggested,autoComment,autoBaseline:autoComment,comment:autoComment,otherEvidence:'',confirmed:false,conflict:!!(latest&&scoreLevel&&latest.rating!==scoreLevel)}
 });
 return {id:id('report'),key,year:scope.year,cls:scope.cls,subject:scope.subject,period:scope.period,from:scope.from,to:scope.to,semester:p.semester,thresholds,rows,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}
}
function rowSignature(r){return [r.studentId,r.name,r.latest?.id||'',r.latest?.rating||'',r.latest?.reviewedAt||'',r.latest?.comment||'',r.latest?.competency||'',r.eventCount,r.score,r.scoreLevel]}
function reportDrift(s,report){
 let fresh=draftReport(s,report);
 return JSON.stringify(fresh.rows.map(rowSignature))!==JSON.stringify(report.rows.map(rowSignature))||JSON.stringify(fresh.thresholds)!==JSON.stringify(report.thresholds)
}
// Draft refresh is read-only: it does not overwrite the stored report. New evidence/score
// updates untouched suggestions, preserves teacher text and clears only affected confirmations.
function refreshReport(s,scope,previous){
 let fresh=draftReport(s,scope);
 if(!previous||previous.key!==fresh.key)return fresh;
 let rangeChanged=previous.from!==fresh.from||previous.to!==fresh.to,thresholdsChanged=JSON.stringify(previous.thresholds)!==JSON.stringify(fresh.thresholds),oldRows=new Map(previous.rows.map(r=>[r.studentId,r]));
 let structuralChanged=rangeChanged||thresholdsChanged||JSON.stringify(fresh.rows.map(r=>r.studentId))!==JSON.stringify(previous.rows.map(r=>r.studentId));
 let changedCount=0;
 fresh.rows=fresh.rows.map(r=>{
  let old=oldRows.get(r.studentId);
  if(!old){changedCount++;return r}
  let changed=rangeChanged||JSON.stringify(rowSignature(old))!==JSON.stringify(rowSignature(r))||(thresholdsChanged&&validScore(r.score));
  if(changed)changedCount++;
  let baseComment=typeof old.autoBaseline==='string'?old.autoBaseline:typeof old.autoComment==='string'?old.autoComment:legacyAutoComment(old),baseRating=typeof old.autoRating==='string'?old.autoRating:old.suggested;
  let commentManual=String(old.comment||'').trim()!==String(baseComment||'').trim(),ratingManual=old.rating!==baseRating;
  let keepConfirmed=old.confirmed&&!changed;
  return {...r,autoBaseline:keepConfirmed&&!commentManual?baseComment:r.autoComment,comment:commentManual||keepConfirmed?old.comment:r.autoComment,rating:ratingManual||keepConfirmed?old.rating:r.autoRating,otherEvidence:old.otherEvidence||'',confirmed:!!keepConfirmed,...(keepConfirmed&&old.confirmedAt?{confirmedAt:old.confirmedAt}:{}),reviewUpdate:!keepConfirmed&&(changed||old.reviewUpdate===true)};
 });
 const changed=structuralChanged||changedCount>0;
 if(!changed){fresh.id=previous.id;fresh.createdAt=previous.createdAt}
 return {...fresh,refreshedCount:changedCount,rangeChanged,thresholdsChanged};
}
function saveReport(s,report,rows,confirmAll=false){
 reportScope(report);check(!reportDrift(s,report),'Bản tổng hợp đã cũ. Hãy cập nhật minh chứng mới nhất.');check(Array.isArray(rows)&&rows.length===report.rows.length,'Sai số dòng nhận xét.');
 check(JSON.stringify(report.rows.map(x=>x.studentId))===JSON.stringify(rows.map(x=>x.studentId)),'Thay đổi danh sách của báo cáo.');
 let final=periods[report.period].final;
 let out=clone(report);out.rows=rows.map((r,i)=>{
  let src=report.rows[i];check((!r.rating||validLevel(r.rating))&&typeof r.comment==='string'&&r.comment.length<=3500&&typeof r.otherEvidence==='string'&&r.otherEvidence.length<=1500,'Nhận xét không hợp lệ: '+src.name);
  let fresh={...src,rating:r.rating,comment:r.comment.trim(),otherEvidence:r.otherEvidence.trim(),confirmed:!!r.confirmed};
  if(fresh.comment===fresh.autoComment)fresh.autoBaseline=fresh.autoComment;
  if(confirmAll)fresh.confirmed=true;
  if(fresh.confirmed){
   check(validLevel(fresh.rating)&&text(fresh.comment,3500),'Chọn mức và nhập nhận xét cho '+src.name);
   check(src.latest||text(fresh.otherEvidence,1500),'Chưa có minh chứng: bổ sung nhận xét từ hoạt động khác cho '+src.name);
   check(!final||validScore(src.score),'Chưa nhập điểm cuối kỳ cho '+src.name);
   if(src.conflict||(!src.latest?.teacherReviewed&&(!src.latest||fresh.rating!==src.latest.rating)))check(text(fresh.otherEvidence,1500),'Cần ghi căn cứ đối chiếu/chỉnh mức cho '+src.name);
   fresh.reviewUpdate=false;fresh.confirmedAt=src.confirmed&&src.confirmedAt&&src.rating===fresh.rating&&src.comment===fresh.comment&&src.otherEvidence===fresh.otherEvidence?src.confirmedAt:new Date().toISOString()
  }else delete fresh.confirmedAt;
  return fresh
 });
 out.updatedAt=new Date().toISOString();let i=s.periodReports.findIndex(x=>x.key===out.key);if(i<0)s.periodReports.push(out);else s.periodReports[i]=out;return out
}
function attendanceSummary(s,{year,cls,from='',to='',subject=''}){let sessions=s.attendance.filter(a=>a.year===year&&a.cls===cls&&(!from||a.date>=from)&&(!to||a.date<=to)&&(!subject||a.subject===subject)).sort((a,b)=>a.date.localeCompare(b.date)||a.slot.localeCompare(b.slot,'vi',{numeric:true}));let people=new Map(students(s,cls).map(p=>[p.id,{id:p.id,name:p.name}]));for(let a of sessions)for(let r of a.rows)if(!people.has(r.studentId))people.set(r.studentId,{id:r.studentId,name:r.name});
 return {sessions,rows:[...people.values()].map(p=>{let ct={present:0,late:0,excused:0,absent:0};for(let a of sessions){let r=a.rows.find(x=>x.studentId===p.id);if(r)ct[r.status]++}return {...p,...ct,total:Object.values(ct).reduce((a,b)=>a+b,0)}})}
}
function validate(s){
 let ids=new Set();for(let [cls,ps] of Object.entries(s.studentProfiles)){check(validClass(cls)&&Array.isArray(ps),'Danh mục học sinh không hợp lệ.');for(let p of ps){check(p&&text(p.id,150)&&text(p.name,100)&&typeof p.active==='boolean'&&!ids.has(p.id),'Mã học sinh trùng hoặc không hợp lệ.');ids.add(p.id)}}
 let att=new Set(),ak=new Set();for(let a of s.attendance){checkScope(a.year,a.cls,a.subject);check(a&&text(a.id,150)&&!att.has(a.id)&&!ak.has(a.key)&&a.key===sessionKey(a.year,a.cls,a.date,a.slot)&&dateOK(a.date)&&text(a.slot,24)&&[1,2].includes(a.semester)&&Array.isArray(a.rows),'Buổi điểm danh không hợp lệ.');att.add(a.id);ak.add(a.key);let seen=new Set();for(let r of a.rows){check(text(r.name,100)&&!!findStudent(s,a.cls,r.studentId)&&own(statuses,r.status)&&!seen.has(r.studentId),'Dòng điểm danh không hợp lệ.');seen.add(r.studentId)}}
 let ea=new Set();for(let e of s.assessments){checkScope(e.year,e.cls,e.subject);let a=s.attendance.find(a=>a.id===e.attendanceId);check(e&&text(e.id,150)&&!ea.has(e.id)&&a&&a.cls===e.cls&&a.year===e.year&&a.subject===e.subject&&a.semester===e.semester&&a.date===e.date&&a.rows.some(r=>r.studentId===e.studentId)&&validLevel(e.rating)&&validCriteria(e.subject,e.competency)&&dateOK(e.date)&&Number.isFinite(Date.parse(e.recordedAt))&&text(e.comment,2500)&&['pass','fail'].includes(e.result),'Minh chứng đánh giá không hợp lệ.');ea.add(e.id)}
 let scores=new Set();for(let r of s.examScores){checkScope(r.year,r.cls,r.subject);let k=r.key+'|'+r.studentId;check(validPeriod(r.period)&&periods[r.period].final&&r.key===scopeKey(r.year,r.cls,r.subject,r.period)&&findStudent(s,r.cls,r.studentId)&&validScore(r.score)&&!scores.has(k),'Điểm kiểm tra không hợp lệ.');scores.add(k)}
 let reports=new Set();for(let r of s.periodReports){reportScope(r);check(r.key===scopeKey(r.year,r.cls,r.subject,r.period)&&!reports.has(r.key)&&Array.isArray(r.rows),'Báo cáo không hợp lệ.');reports.add(r.key);let seen=new Set();for(let row of r.rows){check(findStudent(s,r.cls,row.studentId)&&!seen.has(row.studentId)&&(!row.rating||validLevel(row.rating))&&typeof row.comment==='string'&&typeof row.confirmed==='boolean'&&(row.score===null||validScore(row.score)),'Dòng báo cáo không hợp lệ.');seen.add(row.studentId)}}return s
}
const api={statuses,levels,periods,criteria,teamNames,localDate,dateOK,gradeOf,scopeKey,sessionKey,isHere,init,reconcile,validate,students,display,findStudent,saveAttendance,eligible,buildTeams,answerSuggestion,recordAnswer,editAssessment,assessmentList,validScore,validateThresholds,scoreSuggestion,scoreFor,writeScores,reportScope,autoPeriodComment,draftReport,refreshReport,reportDrift,saveReport,attendanceSummary};
g.School=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
