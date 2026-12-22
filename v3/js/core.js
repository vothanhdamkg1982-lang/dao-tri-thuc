/* Đường Đua Tri Thức V3.0 — core nghiệp vụ, dùng chung giáo viên/học sinh. */
(function(g){
'use strict';
const levels=['NB','TH','VD'], types=['mcq','essay'], cells=levels.flatMap(l=>types.map(t=>l+'_'+t));
const names={NB:'Nhận biết',TH:'Thông hiểu',VD:'Vận dụng',mcq:'Trắc nghiệm',essay:'Tự luận'};
const subjects=['Tin học','Công nghệ'];
const clone=x=>JSON.parse(JSON.stringify(x));
const id=(prefix='dtt')=>prefix+'-'+(g.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const norm=x=>String(x??'').normalize('NFC').toLocaleLowerCase('vi').trim().replace(/[.!?;,:]+$/u,'').replace(/\s+/gu,' ');
const text=(x,min=1,max=2500)=>typeof x==='string'&&x.trim().length>=min&&x.length<=max;
const list=(x,max=40,min=1)=>Array.isArray(x)&&x.length>=min&&x.length<=max&&x.every(s=>text(s,1,1500));
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(x);
const fail=m=>{throw new Error(m)};
const check=(p,m)=>{if(!p)fail(m)};
function shuffle(a){let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function shuffled(a,previous=[]){let b=shuffle(a);if(b.length>1&&b.every((x,i)=>x===previous[i]))b.push(b.shift());return b}

// Optional V3 media extension. Only self-contained raster data; never fetch arbitrary URLs.
const mediaFields=['imageRequired','imageUrl','imagePrompt','imageAlt','imageSource','imageStatus'];
const maxImageChars=180000;
function imageInfo(url){
 if(typeof url!=='string'||url.length>maxImageChars)return null;
 const m=/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);
 if(!m||m[2].length%4)return null;
 try{
  const b=atob(m[2]),u=i=>b.charCodeAt(i);
  if(m[1]==='png'){
   if(b.length<45||b.slice(0,8)!=='\x89PNG\r\n\x1a\n'||b.slice(12,16)!=='IHDR'||b.slice(-8,-4)!=='IEND')return null;
   const n=i=>u(i)*16777216+u(i+1)*65536+u(i+2)*256+u(i+3);
   const width=n(16),height=n(20);
   return width>0&&height>0&&width<=2400&&height<=2400?{mime:'image/png',width,height}:null;
  }
  if(b.length<20||u(0)!==255||u(1)!==216||u(b.length-2)!==255||u(b.length-1)!==217)return null;
  for(let i=2;i+4<b.length;){
   if(u(i++)!==255)return null;while(u(i)===255)i++;
   const tag=u(i++);if(tag===218||tag===217)return null;
   const len=u(i)*256+u(i+1);if(len<2||i+len>b.length)return null;
   if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(tag)){
    const height=u(i+3)*256+u(i+4),width=u(i+5)*256+u(i+6);
    return width>0&&height>0&&width<=2400&&height<=2400?{mime:'image/jpeg',width,height}:null;
   }i+=len;
  }
 }catch{}return null;
}
function validateMedia(a,p='Ảnh: '){
 if(!a||!mediaFields.some(k=>Object.hasOwn(a,k)))return;
 check(a.imageRequired===undefined||typeof a.imageRequired==='boolean',p+'imageRequired không hợp lệ.');
 for(const f of ['imagePrompt','imageAlt','imageSource'])check(a[f]==null||text(a[f],1,1500),p+f+' không hợp lệ.');
 check(a.imageUrl==null||imageInfo(a.imageUrl),p+'Chỉ nhận ảnh PNG/JPEG nhúng hợp lệ, tối đa 180.000 ký tự, kích thước không quá 2400 px.');
 check(a.imageStatus===undefined||['ready','missing','not_required'].includes(a.imageStatus),p+'Trạng thái ảnh không hợp lệ.');
 if(a.imageUrl){check(text(a.imageAlt,1,1500),p+'Cần mô tả ảnh.');check(a.imageStatus===undefined||a.imageStatus==='ready',p+'Ảnh đã có nhưng trạng thái không khớp.')}
 else check(a.imageStatus!=='ready',p+'Thiếu dữ liệu ảnh.');
}
function mediaCopy(a){let out={};for(let k of mediaFields)if(Object.hasOwn(a,k))out[k]=clone(a[k]);return out}
function questionMedia(q){return [{media:q,label:'Câu '+q.id},...(q.options||[]).map(o=>({media:o,label:'Câu '+q.id+', phương án '+o.id})),...(q.answerImage?[{media:q.answerImage,label:'Câu '+q.id+', đáp án'}]:[])]}
function validateReady(qs){for(const q of qs)for(const {media,label} of questionMedia(q)){validateMedia(media,label+': ');check(!(media.imageRequired||media.imageStatus==='missing')||!!media.imageUrl,label+': thiếu ảnh bắt buộc.')}return qs}

function validateQuestion(q,i=1){
 const p='Câu '+i+': ';
 if(q?.smartKind!==undefined){
  const k=q.smartKind;
  check(['single','essay','fill','boolean','multi'].includes(k),p+'Dạng đề linh hoạt chưa hỗ trợ.');
  check(q.type===(['single','boolean','multi'].includes(k)?'mcq':'essay'),p+'Loại câu không khớp.');
  check(q.points==null||(Number.isFinite(q.points)&&q.points>=0&&q.points<=1000),p+'Điểm không hợp lệ.');
  if(q.type==='essay'){const copy=clone(q);delete copy.smartKind;return validateQuestion(copy,i)&&q}
  check(safeId(q.id)&&levels.includes(q.level),p+'ID/mức độ không hợp lệ.');
  for(const f of ['question','knowledgePoint','sourceEvidence','explanation'])check(text(q[f]),p+'thiếu '+f+'.');
  check(q.sourcePage===null||text(q.sourcePage,1,80),p+'Sai trang nguồn.');
  validateMedia(q,p);check(q.answerImage==null,p+'Ảnh đáp án dùng ở phương án.');
  check(Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=26&&(k!=='boolean'||q.options.length===2)&&q.options.every(o=>o&&safeId(o.id)&&text(o.text,1,1200)),p+'Cần 2–26 lựa chọn; đúng/sai cần 2.');
  check(new Set(q.options.map(o=>o.id)).size===q.options.length&&new Set(q.options.map(o=>norm(o.text))).size===q.options.length,p+'Phương án trùng.');
  q.options.forEach(o=>validateMedia(o,p+'Phương án '+o.id+': '));
  const ids=k==='multi'?q.correctOptionIds:[q.correctOptionId];
  check(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(id=>q.options.some(o=>o.id===id)),p+'Đáp án không hợp lệ.');
  check(q.distractorExplanations&&q.options.filter(o=>!ids.includes(o.id)).every(o=>text(q.distractorExplanations[o.id],1,1200)),p+'Thiếu giải thích nhiễu.');
  return q;
 }
 check(q&&safeId(q.id)&&types.includes(q.type)&&levels.includes(q.level),p+'ID, loại hoặc mức độ không hợp lệ.');
 for(const f of ['question','knowledgePoint','sourceEvidence','explanation'])check(text(q[f]),p+'thiếu '+f+'.');
 check(q.sourcePage===null||text(q.sourcePage,1,80),p+'sourcePage phải là chuỗi hoặc null.');
 validateMedia(q,p);if(q.answerImage!=null){check(q.type==='essay'&&typeof q.answerImage==='object'&&!Array.isArray(q.answerImage),p+'answerImage chỉ dùng cho tự luận.');validateMedia(q.answerImage,p+'Đáp án: ')}
 check(q.learningOutcome===undefined||q.learningOutcome===null||text(q.learningOutcome,1,1500),p+'learningOutcome phải là chuỗi hoặc null.');
 if(q.type==='mcq'){
  check(Array.isArray(q.options)&&q.options.length===3&&q.options.every(o=>o&&safeId(o.id)&&text(o.text,1,1200)),p+'cần đúng 3 lựa chọn.');
  q.options.forEach(o=>validateMedia(o,p+'Phương án '+o.id+': '));
  check(new Set(q.options.map(o=>o.id)).size===3&&new Set(q.options.map(o=>norm(o.text))).size===3,p+'phương án trùng.');
  check(q.options.some(o=>o.id===q.correctOptionId),p+'đáp án không có trong phương án.');
  check(q.distractorExplanations&&q.options.filter(o=>o.id!==q.correctOptionId).every(o=>text(q.distractorExplanations[o.id],1,1200)),p+'thiếu giải thích phương án nhiễu.');
 }else{
  check(text(q.referenceAnswer,1,1500),p+'thiếu đáp án tham khảo.');
  for(const f of ['requiredConcepts','acceptedVariants','commonMisconceptions','gradingCriteria','examplesAccepted','examplesRejected'])check(list(q[f],30,f==='commonMisconceptions'?0:1),p+'thiếu hoặc sai '+f+'.');
  let accepted=[q.referenceAnswer,...q.acceptedVariants,...q.examplesAccepted].map(norm);
  check(!q.examplesRejected.some(v=>accepted.includes(norm(v))),p+'ví dụ đạt và chưa đạt mâu thuẫn.');
 }
 return q
}
const lessonCounts={NB_mcq:4,NB_essay:2,TH_mcq:4,TH_essay:2,VD_mcq:2,VD_essay:2};
function validateLesson(l){
 check(l&&l.schemaVersion===3,'schemaVersion phải là 3.');
 check(subjects.includes(l.subject)&&[3,4,5].includes(l.grade)&&[1,2].includes(l.semester),'Sai môn, lớp hoặc học kỳ.');
 for(const f of ['textbook','topic','lessonNumber','lessonTitle','sourceNotes'])check(text(l[f],1,2500),'Thiếu '+f+'.');
 check(Array.isArray(l.sourcePages)&&l.sourcePages.every(x=>text(x,1,80)),'sourcePages phải là mảng chuỗi.');
 check(Array.isArray(l.learningOutcomes)&&list(l.learningOutcomes,50,0),'learningOutcomes phải là mảng chuỗi (rỗng nếu chưa xác minh).');
 check(list(l.keyPoints,40),'Cần kiến thức trọng tâm từ ảnh.');
 check(Array.isArray(l.questions)&&l.questions.length===16,'Bài học phải có đúng 16 câu.');
 l.questions.forEach((q,i)=>{check(q.smartKind===undefined,'Không nhập bộ đề linh hoạt vào bài học 16 câu.');validateQuestion(q,i+1);check(!q.learningOutcome||l.learningOutcomes.includes(q.learningOutcome),'Câu '+(i+1)+': YCCĐ không nằm trong danh sách đã cung cấp.')});
 check(new Set(l.questions.map(q=>q.id)).size===16,'ID câu hỏi bị trùng.');
 check(new Set(l.questions.map(q=>norm(q.question))).size===16,'Câu hỏi trùng nội dung.');
 for(const k of cells)check(l.questions.filter(q=>key(q)===k).length===lessonCounts[k],'Sai ma trận bài học: '+k+' cần '+lessonCounts[k]+' câu.');
 return l
}
function cleanQuestion(q){validateQuestion(q);let out={};for(let f of ['id','type','level','question','knowledgePoint','sourcePage','sourceEvidence','explanation'])out[f]=clone(q[f]);out.learningOutcome=q.learningOutcome??null;Object.assign(out,mediaCopy(q));if(q.answerImage)out.answerImage=mediaCopy(q.answerImage);if(q.type==='mcq'){out.options=q.options.map(o=>({id:o.id,text:o.text,...mediaCopy(o)}));out.correctOptionId=q.correctOptionId;out.distractorExplanations=Object.fromEntries(q.options.filter(o=>o.id!==q.correctOptionId).map(o=>[o.id,q.distractorExplanations[o.id]]))}else for(let f of ['referenceAnswer','requiredConcepts','acceptedVariants','commonMisconceptions','gradingCriteria','examplesAccepted','examplesRejected'])out[f]=clone(q[f]);return out}
function cleanLesson(l){validateLesson(l);let out={};for(let f of ['schemaVersion','subject','grade','semester','textbook','topic','lessonNumber','lessonTitle','sourcePages','sourceNotes','learningOutcomes','keyPoints'])out[f]=clone(l[f]);out.questions=l.questions.map(cleanQuestion);return out}
const key=q=>q.level+'_'+q.type;
const qref=(l,q)=>l.lessonId+'@'+l.revision+'/'+q.id;
function flatten(lessons){return lessons.flatMap(l=>validateReady(l.questions).map(q=>({...cleanQuestion(q),ref:qref(l,q),lessonId:l.lessonId,lessonTitle:l.lessonTitle,topic:l.topic,subject:l.subject,grade:l.grade,semester:l.semester,revision:l.revision,learningOutcomes:clone(l.learningOutcomes)})))}
function evaluate(q,input){if(q.smartKind==='multi'){if(!Array.isArray(input)||!input.length)return 'unknown';return new Set(input).size===input.length&&input.length===q.correctOptionIds.length&&input.every(x=>q.correctOptionIds.includes(x))?'pass':'fail'}if(q.type==='mcq')return input===q.correctOptionId?'pass':'fail';let n=norm(input);if(!n)return 'unknown';if(q.examplesRejected?.some(x=>norm(x)===n))return 'fail';if([q.referenceAnswer,...(q.acceptedVariants||[]),...(q.examplesAccepted||[])].some(x=>norm(x)===n))return 'pass';return q.smartKind==='fill'?'fail':'unknown'}
// Select a proportional, unique subset; order is a separate session setting.
function pickRaceQuestions(questions,count,allowed=levels){
 check(Array.isArray(questions)&&Array.isArray(allowed)&&allowed.length&&allowed.every(l=>levels.includes(l)),'Phạm vi mức độ không hợp lệ.');
 let groups=levels.map(l=>allowed.includes(l)?questions.filter(q=>q.level===l):[]),total=groups.reduce((n,a)=>n+a.length,0);
 int(count,1,total,'Số câu trong tiết');let quotas=groups.map(a=>count*a.length/total),take=quotas.map(Math.floor);
 let rest=count-take.reduce((a,b)=>a+b,0),priority=quotas.map((v,i)=>({i,r:v-take[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);
 for(let {i} of priority)if(rest&&take[i]<groups[i].length){take[i]++;rest--}
 return groups.flatMap((a,i)=>shuffle(a).slice(0,take[i]));
}
function raceOrder(questions,ordering='random',previous=[]){
 check(['random','easy'].includes(ordering),'Thứ tự câu không hợp lệ.');
 const all=questions.map((_,i)=>i);if(ordering==='random')return shuffled(all,previous);
 return levels.flatMap(l=>shuffled(all.filter(i=>questions[i].level===l),previous.filter(i=>questions[i]?.level===l)));
}
function raceState(questions,ordering='random'){check(Array.isArray(questions)&&questions.length>0,'Không có câu hỏi.');return {order:raceOrder(questions,ordering),ordering,position:0,attempt:1,wrong:0,finished:false,startedAt:Date.now(),errors:[],optionOrders:questions.map(q=>q.type==='mcq'?shuffle(q.options.map(o=>o.id)):[])}}
// Shared classroom queue: each evaluated question is consumed once, independent of individual practice.
function classroomState(questions,ordering='random'){return {order:raceOrder(questions,ordering),position:0,optionOrders:questions.map(q=>q.type==='mcq'?shuffle(q.options.map(o=>o.id)):[]),finished:false}}
function classroomStep(r,questions,result){check(!r.finished,'Đã hết câu hỏi.');check(['pass','fail','unknown'].includes(result),'Kết quả không hợp lệ.');if(result!=='unknown'){r.position++;r.finished=r.position===questions.length}return r}
function step(r,questions,result){
 check(!r.finished,'Đã cán đích.');check(['pass','fail','unknown'].includes(result),'Kết quả không hợp lệ.');
 if(result==='unknown')return r;
 if(result==='pass'){r.position++;if(r.position===questions.length){r.finished=true;r.completedAt=Date.now()}}
 else {r.errors.push(questions[r.order[r.position]].ref||questions[r.order[r.position]].id);r.wrong++;r.position=0;r.attempt++;r.order=raceOrder(questions,r.ordering||'random',r.order);r.optionOrders=questions.map((q,i)=>q.type==='mcq'?shuffled(q.options.map(o=>o.id),r.optionOrders[i]):[])}
 return r
}
function pct(p,len){check(Array.isArray(p)&&p.length===len&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&Math.abs(p.reduce((a,b)=>a+b,0)-100)<1e-7,'Tổng tỷ lệ phải bằng 100%.');return p}
function allocate(total,p){pct(p,p.length);check(Number.isInteger(total)&&total>=0,'Tổng phải là số nguyên.');let vs=p.map(x=>x*total/100),a=vs.map(Math.floor);let rem=total-a.reduce((s,x)=>s+x,0);let ord=vs.map((x,i)=>({i,r:x-a[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);for(let i=0;i<rem;i++)a[ord[i].i]++;return a}
function int(x,min,max,label){check(Number.isInteger(x)&&x>=min&&x<=max,label+' không hợp lệ.');return x}
function validateConfig(c){int(c.count,1,200,'Số câu kiểm tra');int(c.reviewCount,c.count,1000,'Số câu đề cương');int(c.codes,1,10,'Số mã đề');int(c.minutes,1,180,'Thời gian');pct(c.levelPercent,3);pct(c.typePercent,2);pct(c.levelPoints,3);pct(c.typePoints,2);pct(c.reviewLevels,3);pct(c.reviewTypes,2);check(subjects.includes(c.subject)&&[3,4,5].includes(c.grade)&&[1,2].includes(c.semester),'Sai phạm vi');check(text(c.school)&&text(c.year),'Thiếu trường hoặc năm học.');if(c.rc14){let e=c.exactCounts;check(e&&Array.isArray(e.levels)&&e.levels.length===3&&Array.isArray(e.types)&&e.types.length===2,'Thiếu chỉ tiêu số câu RC14.');for(let [a,p] of [[e.levels,c.levelPercent],[e.types,c.typePercent]]){a.forEach((v,i)=>{int(v,0,c.count,'Chỉ tiêu số câu');check(Math.abs(v*100/c.count-p[i])<1e-6,'Tỷ lệ và số câu không khớp.')});check(a.reduce((s,v)=>s+v,0)===c.count,'Tổng chỉ tiêu phải đúng '+c.count+' câu.')}if(c.lessonIds?.length){check(new Set(c.lessonIds).size===c.lessonIds.length,'Chọn bài học không trùng.');check(c.lessonCounts&&Object.keys(c.lessonCounts).length===c.lessonIds.length&&c.lessonIds.every(id=>Object.hasOwn(c.lessonCounts,id)),'Thiếu chỉ tiêu theo bài.');c.lessonIds.forEach(id=>int(c.lessonCounts[id],0,c.count,'Số câu theo bài'));check(Object.values(c.lessonCounts).reduce((s,v)=>s+v,0)===c.count,'Tổng số câu theo bài phải đúng '+c.count+'.')}}return c}
const zero=()=>Object.fromEntries(cells.map(k=>[k,0]));
function counts(pool){let a=zero();for(let q of pool)a[key(q)]++;return a}
function pairSolve(rows,cols,cap,min=zero()){
 let lo=[],hi=[];
 for(const [i,l] of levels.entries()){
  let r=rows[i],a=l+'_mcq',b=l+'_essay';
  lo[i]=Math.max(min[a],r-cap[b]);hi[i]=Math.min(cap[a],r-min[b]);
  check(lo[i]<=hi[i],'Không đủ dữ liệu cho mức '+names[l]+'.');
 }
 check(cols[0]>=lo.reduce((a,b)=>a+b,0)&&cols[0]<=hi.reduce((a,b)=>a+b,0),'Không thể đồng thời đáp ứng tỷ lệ mức độ và hình thức câu hỏi/điểm.');
 let target=levels.map((l,i)=>{let n=min[l+'_mcq']+min[l+'_essay'];return n?rows[i]*min[l+'_mcq']/n:rows[i]*(cols[0]/Math.max(1,rows.reduce((a,b)=>a+b,0)))});
 let selected=target.map((v,i)=>Math.max(lo[i],Math.min(hi[i],Math.round(v))));
 let need=cols[0]-selected.reduce((a,b)=>a+b,0);
 while(need!==0){let dir=Math.sign(need),poss=[0,1,2].filter(i=>dir>0?selected[i]<hi[i]:selected[i]>lo[i]);check(poss.length,'Không thể đồng thời đáp ứng tỷ lệ mức độ và hình thức câu hỏi/điểm.');poss.sort((i,j)=>(Math.abs(selected[i]+dir-target[i])-Math.abs(selected[i]-target[i]))-(Math.abs(selected[j]+dir-target[j])-Math.abs(selected[j]-target[j])));selected[poss[0]]+=dir;need-=dir}
 let out=zero();for(let [i,l] of levels.entries()){out[l+'_mcq']=selected[i];out[l+'_essay']=rows[i]-selected[i];}

 return out
}
function pick(pool,requirements){let result=[];for(let k of cells){
 let by=new Map();for(let q of shuffle(pool.filter(q=>key(q)===k))){if(!by.has(q.lessonId))by.set(q.lessonId,[]);by.get(q.lessonId).push(q)}
 let n=requirements[k];while(n){let found=false;for(let a of by.values()){if(a.length&&n){result.push(a.pop());n--;found=true}}check(found,'Không đủ câu '+k);}
 }return result
}
function allocateLessons(c,pool,targets){let ids=c.lessonIds,cap=ids.map(id=>counts(pool.filter(q=>q.lessonId===id))),n=ids.length,source=0,sink=1+n+cells.length,size=sink+1,flow=Array.from({length:size},()=>Array(size).fill(0)),capacity=Array.from({length:size},()=>Array(size).fill(0));ids.forEach((id,i)=>{capacity[source][1+i]=c.lessonCounts[id];cells.forEach((k,j)=>capacity[1+i][1+n+j]=cap[i][k])});cells.forEach((k,j)=>capacity[1+n+j][sink]=targets[k]);let sent=0;while(true){let parent=Array(size).fill(-1),queue=[source];parent[source]=source;for(let h=0;h<queue.length&&parent[sink]<0;h++)for(let v=0;v<size;v++)if(parent[v]<0&&capacity[queue[h]][v]-flow[queue[h]][v]>0){parent[v]=queue[h];queue.push(v)}if(parent[sink]<0)break;let amount=Infinity;for(let v=sink;v!==source;v=parent[v])amount=Math.min(amount,capacity[parent[v]][v]-flow[parent[v]][v]);for(let v=sink;v!==source;v=parent[v]){flow[parent[v]][v]+=amount;flow[v][parent[v]]-=amount}sent+=amount}if(sent!==c.count)return null;return Object.fromEntries(ids.map((id,i)=>[id,Object.fromEntries(cells.map((k,j)=>[k,flow[1+i][1+n+j]]))]))}
function buildMatrix(c,pool){
 validateConfig(c);if(c.rc14)check(c.lessonIds?.length&&c.lessonCounts&&Object.keys(c.lessonCounts).length===c.lessonIds.length,'Chọn bài và nhập chỉ tiêu câu hỏi.');check(pool.length>=c.reviewCount,'Kho không đủ '+c.reviewCount+' câu hợp lệ.');
 // Try all feasible 3x2 count allocations to also satisfy point and review margins.
 const r=c.rc14?c.exactCounts.levels:allocate(c.count,c.levelPercent),col=c.rc14?c.exactCounts.types:allocate(c.count,c.typePercent),cap=counts(pool),rr=allocate(c.reviewCount,c.reviewLevels),rc=allocate(c.reviewCount,c.reviewTypes),pr=allocate(1000,c.levelPoints),pc=allocate(1000,c.typePoints);
 let candidates=[];
 for(let a=Math.max(0,r[0]-cap.NB_essay);a<=Math.min(r[0],cap.NB_mcq);a++)for(let b=Math.max(0,r[1]-cap.TH_essay);b<=Math.min(r[1],cap.TH_mcq);b++){
  let d=col[0]-a-b;if(d<0||d>r[2]||d>cap.VD_mcq||r[2]-d>cap.VD_essay)continue;
  let x={NB_mcq:a,NB_essay:r[0]-a,TH_mcq:b,TH_essay:r[1]-b,VD_mcq:d,VD_essay:r[2]-d};
  if(cells.some(k=>x[k]>cap[k]))continue;
  try{let max=Object.fromEntries(cells.map(k=>[k,x[k]?1000:0])),points=pairSolve(pr,pc,max,x),review=pairSolve(rr,rc,cap,x),lessons=c.rc14?allocateLessons(c,pool,x):null;if(c.rc14&&!lessons)continue;let cost=levels.reduce((s,l,i)=>s+Math.abs(x[l+'_mcq']-r[i]*col[0]/c.count),0);candidates.push({x,points,review,lessons,cost})}catch{}
 }
 check(candidates.length,'Không tìm được ma trận phù hợp với số câu, tỷ lệ điểm và đề cương. Hãy chỉnh tỷ lệ hoặc bổ sung học liệu.');
 candidates.sort((a,b)=>a.cost-b.cost);
 let best=candidates[0],samples=c.rc14?c.lessonIds.flatMap(id=>pick(pool.filter(q=>q.lessonId===id),best.lessons[id])):pick(pool,best.x);
 let matrix={};for(let q of samples){let row=matrix[q.lessonId]??={lessonId:q.lessonId,title:q.lessonTitle,topic:q.topic,counts:zero(),points:zero()};row.counts[key(q)]++}
 // Include all selected lessons so teachers can allocate manually.
 for(let q of pool)matrix[q.lessonId]??={lessonId:q.lessonId,title:q.lessonTitle,topic:q.topic,counts:zero(),points:zero()};
 for(let k of cells){let rows=Object.values(matrix).filter(r=>r.counts[k]);let remaining=best.points[k],n=best.x[k];for(let [i,row] of rows.entries()){let v=i===rows.length-1?remaining:Math.floor(best.points[k]*row.counts[k]/n);row.points[k]=v;remaining-=v}}
 return Object.values(matrix)
}
function matrixTotals(matrix){let n=zero(),p=zero();for(let row of matrix)for(let k of cells){n[k]+=row.counts[k];p[k]+=row.points[k]}return {n,p}}
function validateMatrix(c,matrix,pool){
 validateConfig(c);check(Array.isArray(matrix)&&matrix.length>0,'Chưa có ma trận.');check(new Set(matrix.map(r=>r.lessonId)).size===matrix.length,'Trùng bài trong ma trận.');
 for(let row of matrix){let cap=counts(pool.filter(q=>q.lessonId===row.lessonId));for(let k of cells){int(row.counts[k],0,200,'Số câu');int(row.points[k],0,1000,'Điểm');check(row.counts[k]<=cap[k],row.title+': thiếu câu '+k);check(row.counts[k]?row.points[k]>=row.counts[k]:row.points[k]===0,row.title+': điểm ô '+k+' không hợp lệ.')}if(c.rc14)check(c.lessonCounts[row.lessonId]!==undefined&&cells.reduce((s,k)=>s+row.counts[k],0)===c.lessonCounts[row.lessonId],row.title+': sai chỉ tiêu số câu theo bài.')}if(c.rc14)check(matrix.length===c.lessonIds.length,'Thiếu bài trong ma trận.');
 let {n,p}=matrixTotals(matrix);let ns=c.rc14?c.exactCounts.levels:allocate(c.count,c.levelPercent),nt=c.rc14?c.exactCounts.types:allocate(c.count,c.typePercent),ps=allocate(1000,c.levelPoints),pt=allocate(1000,c.typePoints);
 for(let [i,l] of levels.entries()){check(n[l+'_mcq']+n[l+'_essay']===ns[i],'Sai tổng số câu '+names[l]);check(p[l+'_mcq']+p[l+'_essay']===ps[i],'Sai tổng điểm '+names[l])}
 for(let [i,t] of types.entries()){check(levels.reduce((s,l)=>s+n[l+'_'+t],0)===nt[i],'Sai tổng số câu '+names[t]);check(levels.reduce((s,l)=>s+p[l+'_'+t],0)===pt[i],'Sai tổng điểm '+names[t])}
 return {n,p}
}
function buildReview(c,matrix,pool){
 let {n}=validateMatrix(c,matrix,pool),review=pairSolve(allocate(c.reviewCount,c.reviewLevels),allocate(c.reviewCount,c.reviewTypes),counts(pool),n),out=[];
 for(let row of matrix)out.push(...pick(pool.filter(q=>q.lessonId===row.lessonId),row.counts));
 let have=new Set(out.map(q=>q.ref)),extras=zero();for(let k of cells)extras[k]=review[k]-n[k];
 out.push(...pick(pool.filter(q=>!have.has(q.ref)),extras));check(out.length===c.reviewCount,'Sai số câu đề cương.');return clone(out)
}
function validateReview(c,matrix,review,pool){
 check(Array.isArray(review)&&review.length===c.reviewCount,'Sai tổng số câu ôn tập.');
 check(new Set(review.map(q=>q.ref)).size===review.length,'Trùng câu ôn tập.');
 let refs=new Map(pool.map(q=>[q.ref,JSON.stringify(q)]));check(review.every(q=>refs.get(q.ref)===JSON.stringify(q)),'Đề cương khác dữ liệu hoặc sai phiên bản.');
 validateMatrix(c,matrix,review);
 let ct=counts(review),lr=allocate(c.reviewCount,c.reviewLevels),tr=allocate(c.reviewCount,c.reviewTypes);
 levels.forEach((l,i)=>check(ct[l+'_mcq']+ct[l+'_essay']===lr[i],'Sai tỷ lệ mức độ đề cương.'));types.forEach((t,i)=>check(levels.reduce((s,l)=>s+ct[l+'_'+t],0)===tr[i],'Sai tỷ lệ loại câu đề cương.'));
 return true
}
function buildExam(c,matrix,review,pool){validateReview(c,matrix,review,pool);let codes=[];
 for(let m=0;m<c.codes;m++){let qs=[];for(let row of matrix)for(let k of cells){let a=shuffle(review.filter(q=>q.lessonId===row.lessonId&&key(q)===k)).slice(0,row.counts[k]),total=row.points[k];a.forEach((q,i)=>{let points=Math.floor(total/a.length)+(i<total%a.length?1:0);qs.push({...clone(q),points,options:q.type==='mcq'?shuffle(q.options):undefined,...(c.rc14&&q.type==='essay'?{rubricPoints:q.requiredConcepts.map((_,j)=>Math.floor(points/q.requiredConcepts.length)+(j<points%q.requiredConcepts.length?1:0))}:{})})})}
 // preserve equivalent rubric and point allocation by cells; each code may sample other questions.
 qs=types.flatMap(t=>shuffle(qs.filter(q=>q.type===t)));codes.push({code:String(101+m),questions:qs})}
 return codes
}
function verifyExam(d){validateReview(d.config,d.matrix,d.review,d.pool);check(d.reviewApproved,'Đề cương chưa duyệt.');let ref=new Map(d.review.map(q=>[q.ref,q]));check(d.codes?.length===d.config.codes,'Sai số mã đề.');for(let code of d.codes){check(code.questions.length===d.config.count&&new Set(code.questions.map(q=>q.ref)).size===code.questions.length,'Sai số câu hoặc trùng câu mã '+code.code);
 if(d.config.rc14){for(let [i,l] of levels.entries())check(code.questions.filter(q=>q.level===l).length===d.config.exactCounts.levels[i],'Sai số câu '+names[l]);for(let [i,t] of types.entries())check(code.questions.filter(q=>q.type===t).length===d.config.exactCounts.types[i],'Sai số câu '+names[t])}for(let q of code.questions){let src=ref.get(q.ref);check(src,'Câu ngoài đề cương: '+q.ref);let copy=clone(q);delete copy.points;delete copy.rubricPoints;if(q.type==='essay'&&(d.config.rc14||q.rubricPoints!==undefined))check(Array.isArray(q.rubricPoints)&&q.rubricPoints.length===q.requiredConcepts.length&&q.rubricPoints.every(x=>Number.isInteger(x)&&x>=0)&&q.rubricPoints.reduce((a,b)=>a+b,0)===q.points,'Thiếu hoặc sai điểm từng ý tự luận.');if(q.type==='mcq')copy.options=src.options;check(JSON.stringify(copy)===JSON.stringify(src),'Không khớp phiên bản câu '+q.ref);if(q.type==='mcq')check(q.options.length===3&&q.options.every(o=>src.options.some(x=>o.id===x.id&&JSON.stringify(o)===JSON.stringify(x)))&&new Set(q.options.map(o=>o.id)).size===3,'Phương án bị chỉnh sửa.')}
 for(let row of d.matrix)for(let k of cells){let qs=code.questions.filter(q=>q.lessonId===row.lessonId&&key(q)===k);check(qs.length===row.counts[k]&&qs.reduce((s,q)=>s+q.points,0)===row.points[k],'Mã '+code.code+' lệch ma trận.')}
 check(code.questions.reduce((a,q)=>a+q.points,0)===1000,'Tổng điểm khác 10.')
 }return true}
function validateAssignment(a){check(a&&a.schemaVersion===3&&(a.smartExamVersion===undefined||a.smartExamVersion===1)&&safeId(a.assignmentId)&&text(a.title)&&(a.smartExamVersion===1?text(a.subject,1,150)&&Number.isInteger(a.grade)&&a.grade>=1&&a.grade<=12:subjects.includes(a.subject)&&[3,4,5].includes(a.grade))&&[1,2].includes(a.semester),'Link/học liệu không hợp lệ.');check(Array.isArray(a.questions)&&a.questions.length>=1&&a.questions.length<=1000&&new Set(a.questions.map(q=>q.ref)).size===a.questions.length,'Số lượng hoặc ID câu không hợp lệ.');a.questions.forEach((q,i)=>{check((a.smartExamVersion===1)===(q.smartKind!==undefined),'Dạng câu không đúng cấu trúc bài giao.');validateQuestion(q,i+1);check(typeof q.ref==='string'&&q.subject===a.subject&&q.grade===a.grade&&q.semester===a.semester,'Câu hỏi không đúng phạm vi.')});validateReady(a.questions);check(list(a.keyPoints,1000,0),'Kiến thức trọng tâm không hợp lệ.');return a}
const api={mediaFields,maxImageChars,imageInfo,validateMedia,questionMedia,validateReady,levels,types,cells,names,subjects,clone,id,norm,check,shuffle,shuffled,validateQuestion,validateLesson,cleanQuestion,cleanLesson,lessonCounts,key,qref,flatten,evaluate,pickRaceQuestions,raceOrder,raceState,classroomState,classroomStep,step,allocate,validateConfig,zero,counts,buildMatrix,validateMatrix,matrixTotals,buildReview,validateReview,buildExam,verifyExam,validateAssignment};
g.DTT=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
