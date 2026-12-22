/* Original cyclist illustrations and event audio. No third-party assets or transmitted learner data. */
const RaceView=(()=>{
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#FFD447','#33D6D5','#FF765E','#91B8FF','#B7F379','#E3A0F1','#FFB350','#F4F3F0'];
const palette=['#845700','#007278','#a53c29','#315baf','#357924','#843a9b','#965600','#465466'];
const themes=Object.freeze({NB:{level:'NB',name:'Marathon',icon:'🏃',label:'Nhận biết'},TH:{level:'TH',name:'Đua xe đạp',icon:'🚴',label:'Thông hiểu'},VD:{level:'VD',name:'Lái máy bay',icon:'✈️',label:'Vận dụng'}});
const train={level:'TRAIN',name:'Tàu hỏa siêu tốc',icon:'🚄',label:'Cả bài – NB · TH · VD'};
function theme(level){if(level==='TRAIN')return train;return Object.hasOwn(themes,level)?themes[level]:themes.TH}
function questionAt(qs,state){return qs[state.order[Math.min(state.position,qs.length-1)]]}
function stagePool(qs,racers,shared,pool,mode='auto'){
 if(mode==='train')return {level:'TRAIN',pool:pool.slice()};
 if(shared)return {level:theme(questionAt(qs,shared)?.level).level,pool:pool.slice()};
 const level=theme(questionAt(qs,racers[pool[0]]?.state||racers[0].state)?.level).level;
 return {level,pool:pool.filter(i=>questionAt(qs,racers[i].state)?.level===level)}
}
function ranking(racers){
 const rows=racers.map((r,i)=>{let counts=Object.fromEntries(Object.keys(themes).map(l=>[l,new Set(r.adventureCorrect?.[l]||[]).size]));return {name:r.name,i,counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}});
 rows.sort((a,b)=>b.total-a.total||a.i-b.i);
 return rows.map(r=>({...r,rank:rows.findIndex(a=>a.total===r.total)+1}))
}
function rankMarkup(racers){return '<div class="adventure-ranking"><h2>🏆 Bảng xếp hạng toàn hành trình</h2><p>Đếm số câu đúng khác nhau; bằng điểm đồng hạng.</p><div class="scroll"><table><thead><tr><th>Hạng</th><th>Học sinh / đội</th><th>🏃 NB</th><th>🚴 TH</th><th>✈️ VD</th><th>Tổng đúng</th></tr></thead><tbody>'+ranking(racers).map(r=>'<tr><td>'+r.rank+'</td><td>'+e(r.name)+'</td>'+Object.keys(themes).map(l=>'<td>'+r.counts[l]+'</td>').join('')+'<td><strong>'+r.total+'</strong></td></tr>').join('')+'</tbody></table></div></div>'}
function pageRange(count,size,requested,active=0){size=[0,4,6,8].includes(size)?size:4;let max=size?Math.max(1,Math.ceil(count/size)):1;let page=Math.max(0,Math.min(max-1,Number.isInteger(requested)?requested:size?Math.floor(active/size):0));return {size,page,max,start:size?page*size:0,end:size?Math.min(count,(page+1)*size):count}}
function track(racers,questions,active=0,opts={}){
 const n=Math.max(1,questions.length),range=pageRange(racers.length,opts.size??0,opts.page,active),done=racers.filter(r=>r.state.finished).length;
 return '<div class="race-board" data-adventure="'+theme(opts.level).level+'"><div class="race-board-heading"><strong>'+theme(opts.level).icon+' '+theme(opts.level).name+' · '+racers.length+' '+(opts.team?'đội':'tay đua')+'</strong><span>'+done+'/'+racers.length+' về đích</span></div><div class="race-track '+(range.size===0?'all-lanes':'')+'" data-race-scroll role="region" aria-label="Đường đua và tiến độ" tabindex="0">'+racers.slice(range.start,range.end).map((r,j)=>{
  let i=range.start+j,pos=Math.max(0,Math.min(n,r.state.position)),finish=r.state.finished,selected=i===active,color=colors[i%colors.length],dark=palette[i%palette.length],visual=opts.sprint?Math.max(0,Math.min(1,opts.positions?.[i]||0)):pos/n,from=opts.motion?.index===i?Math.max(0,Math.min(n,opts.motion.from))/n:visual;
  return '<div class="race-lane '+(opts.sprint?'sprint-lane ':'')+(selected?'is-active ':'')+(finish?'is-finished':'')+'" data-lane-index="'+i+'" style="--jersey:'+color+';--jersey-dark:'+dark+'"><div class="lane-meta"><span class="bib">'+(i+1)+'</span><div class="lane-person"><strong>'+e(r.name)+'</strong><span class="lane-score">'+pos+'/'+n+' chặng'+(finish?' · 🏁 Về đích':'')+'</span>'+(selected?'<span class="lane-turn">Đang trả lời</span>':opts.sprint&&opts.running&&!finish?'<span class="lane-turn">'+(opts.pool?.includes(i)?'Đang đua':'Chờ vòng sau')+'</span>':'')+'</div></div><div class="race-road"><span class="startmark" title="Xuất phát"></span><span class="finishmark" title="Về đích"></span><div class="road-progress" style="--fill:'+(100*pos/n)+'%"></div><div class="rider '+(selected?'active ':'')+(finish?'finished':'')+'" style="--progress:'+from+'" data-target="'+visual+'" title="'+e(r.name)+' · '+pos+'/'+n+'"><span class="rider-label">'+e(r.name)+'</span><canvas width="252" height="162" data-cyclist="'+i+'" data-adventure-avatar="'+theme(opts.level).level+'" aria-hidden="true"></canvas></div></div></div>'
 }).join('')+'</div><div class="race-board-footer"><span>│ Xuất phát</span><span>'+ (range.start+1)+'–'+range.end+' / '+racers.length+'</span><span>🏁 Đích</span></div></div>'
}
let raf=0,motionRaf=0;
function drawAdventure(canvas,color,angle,level){
 if(level==='TH')return draw(canvas,color,angle);
 const c=canvas.getContext('2d');if(!c)return;c.clearRect(0,0,252,162);c.save();c.scale(3,3);c.lineCap='round';c.lineJoin='round';
 const line=(p,w,col)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 const circle=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const poly=(p,col)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#17354a';c.lineWidth=1;c.stroke()};
 if(level==='NB'){
  let a=Math.sin(angle),b=-a;
  c.fillStyle='#17253644';c.beginPath();c.ellipse(43,51,23,2,0,0,7);c.fill();
  c.translate(0,Math.abs(a)*-2);
  for(const [v,col] of [[b,'#294868'],[a,'#16334f']]){let knee=[39+13*v,37],foot=[37+22*v,47-7*Math.max(0,-v)];line([[39,28],knee,foot],6,col);line([foot,[foot[0]+6,foot[1]]],4,'#fff7dd')}
  line([[38,28],[46,13]],12,'#18354b');line([[38,28],[46,13]],9,color);
  line([[46,15],[41-8*b,22],[51-8*b,22]],4,'#e4a879');
  line([[46,15],[43-8*a,21],[51-8*a,20]],4,'#ffc28c');
  circle(49,8,7,'#efb27e');poly([[42,7],[42,3],[48,1],[56,4],[56,7]],'#193747');circle(53,8,1,'#18303d');line([[53,11],[56,10]],1,'#a34d38');
  line([[43,16],[49,17]],2,'#f7fbff');
 }else if(level==='TRAIN'){
  for(let x of [18,29,48,62]){circle(x,40,4,'#1b3043');line([[x-2*Math.cos(angle),40-2*Math.sin(angle)],[x+2*Math.cos(angle),40+2*Math.sin(angle)]],1,'#b6c2ce')}
  poly([[4,20],[53,20],[65,23],[78,33],[76,38],[4,38]],'#f4f7fb');
  poly([[5,31],[69,31],[76,35],[76,37],[5,37]],color);
  for(let x of [9,20,31,42])poly([[x,23],[x+7,23],[x+7,29],[x,29]],'#2b5977');
  poly([[56,22],[63,24],[69,29],[56,29]],'#274b6a');line([[4,43],[81,43]],2,'#8996a5');
  for(let x of [2,13,24,35,46,57,68]){let y=(x+84-(angle*4)%11)%84;line([[y,46],[y+6,46]],2,'#8b7565')}
 }else{
  c.translate(0,Math.sin(angle*.5)*2);
  for(let i=0;i<3;i++)line([[3+i*4,15+i*11],[20+i*3,15+i*11]],1,'#e4f7ff');
  poly([[19,25],[9,13],[16,13],[30,25]],color);
  poly([[17,23],[55,20],[69,24],[65,30],[30,33],[15,28]],color);
  poly([[32,24],[24,43],[37,45],[49,27]],'#f6faff');
  poly([[36,23],[31,9],[41,8],[50,23]],color);
  poly([[47,21],[53,12],[60,15],[63,23]],'#274b6a');
  line([[52,16],[58,18]],2,'#a6e6ff');line([[27,28],[61,26]],2,'#f9f5dd');
  circle(69,26,3,'#25394a');line([[71,26-12*Math.cos(angle)],[71,26+12*Math.cos(angle)]],3,'#f2f6fa');circle(71,26,1.8,'#17354a');
 }
 c.restore()
}
function draw(canvas,color,angle){
 const c=canvas.getContext('2d');if(!c)return;c.clearRect(0,0,252,162);c.save();c.scale(3,3);c.lineCap='round';c.lineJoin='round';
 function line(points,w=3,col='#20383e'){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function circle(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 c.save();c.globalAlpha=.24;c.fillStyle='#0e2430';c.beginPath();c.ellipse(42,52,35,2.5,0,0,Math.PI*2);c.fill();c.restore();
 for(let x of [17,67]){circle(x,39,13,'#101e29');circle(x,39,10,'#e3ebec');circle(x,39,8.9,'#617982');for(let i=0;i<8;i++){let a=angle+i*Math.PI/4;line([[x,39],[x+8*Math.cos(a),39+8*Math.sin(a)]],.7,'#f7f6ed')}circle(x,39,2,'#172b36')}
 const frame=[[17,39],[37,39],[29,20],[17,39],[54,23],[37,39],[67,39],[55,17]];
 line(frame,5,'#183744');line(frame,3.1,color);line([[24,20],[34,20]],4.2,'#1e3044');line([[55,17],[62,14],[65,17]],3,'#1e3044');
 const pedal=[37+6*Math.cos(angle),39+6*Math.sin(angle)],other=[37-6*Math.cos(angle),39-6*Math.sin(angle)];
 line([[29,19],[43,28],other],6,'#273b58');line([other,[other[0]+4,other[1]]],3.8,'#e9e9e6');
 line([[29,19],[23,30],pedal],6,'#163048');line([pedal,[pedal[0]+5,pedal[1]]],3.6,'#fff4e3');
 line([[29,19],[40,9]],12,'#142d3b');line([[29,19],[40,9]],9.8,color);line([[40,10],[47,18],[58,16]],4.6,'#e4a879');circle(45.8,7,6.3,'#face9b');circle(49,7,1,'#18303d');line([[48,10],[51,9.5]],.7,'#964628');
 c.beginPath();c.arc(45,5.5,7.9,Math.PI,2*Math.PI);c.lineTo(54,6);c.lineTo(52,8);c.lineTo(37.5,8);c.closePath();c.fillStyle='#193747';c.fill();c.beginPath();c.arc(45,4.7,6.5,Math.PI,2*Math.PI);c.lineTo(53,5.5);c.lineTo(51,6.5);c.lineTo(39,6.5);c.closePath();c.fillStyle=color;c.fill();line([[45,7],[46,11]],.8,'#304b56');c.restore()
}
function animate(){
 cancelAnimationFrame(raf);cancelAnimationFrame(motionRaf);
 const canvases=[...document.querySelectorAll('canvas[data-cyclist]')],reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const c of canvases)drawAdventure(c,colors[+c.dataset.cyclist%colors.length],0,theme(c.dataset.adventureAvatar).level);
 motionRaf=requestAnimationFrame(()=>{motionRaf=requestAnimationFrame(()=>document.querySelectorAll('.rider[data-target]').forEach(x=>x.style.setProperty('--progress',x.dataset.target)))});
 let t=0;function frame(ts){if(ts-t>65){t=ts;for(const c of canvases){if(!c.isConnected)continue;let rider=c.closest('.rider');if(!rider)continue;if((rider.classList.contains('active')||(rider.closest('.sprint-lane')||rider.closest('.project-lane'))&&+rider.dataset.target>0&&+rider.dataset.target<1)&&!rider.classList.contains('finished'))drawAdventure(c,colors[+c.dataset.cyclist%colors.length],reduced?0:ts/140,theme(c.dataset.adventureAvatar).level)}}if(!reduced&&canvases.some(c=>c.isConnected))raf=requestAnimationFrame(frame)}
 if(!reduced&&canvases.length)raf=requestAnimationFrame(frame)
}
function sprintPool(eligible,served,lastServed){let pool=eligible.filter(i=>!served.includes(i));if(pool.length)return {pool,reset:false};return {pool:eligible.length>1?eligible.filter(i=>i!==lastServed):eligible.slice(),reset:true}}
function makeSprint(indices,random=Math.random){
 const list=[...new Set(indices)];if(!list.length)throw Error('Không còn tay đua đủ điều kiện.');
 for(let i=list.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 // Independent bursts; crossing times come from integrated forward motion, not an assigned winner.
 const paths={},durations={};
 for(let i=0;i<list.length;i++){
  let id=list[i],t=0,p=0,segment=0,points=[{t:0,p:0}],pace=.92+random()*.16;
  while(p<1){
   let dt=850+random()*550,v=(.000024+random()*.000102)*pace+(i+1)*1e-10;
   // Early, randomized-role breakaway and chase; no predetermined winner.
   if(list.length>1&&segment<3){dt=900;v=segment===0?(i===0?.000126:i===1?.000033:.000048+random()*.000035):(i===1?.000137:i===0?.000027:.000048+random()*.00004)}
   segment++;
   let travel=v*dt;
   if(p+travel>=1){t+=(1-p)/v;p=1}else{t+=dt;p+=travel}
   points.push({t,p});
  }
  paths[id]=points;durations[id]=t;
 }
 let winner=list.reduce((a,b)=>durations[b]<durations[a]?b:a,list[0]);
 const scale=(13000+random()*3500)/durations[winner];
 for(let id of list){for(let p of paths[id])p.t*=scale;durations[id]*=scale}
 return {indices:list,paths,durations,winner,duration:durations[winner]};
}
function positionAt(path,t){
 let i=1;while(i<path.length&&path[i].t<t)i++;
 if(i>=path.length)return 1;
 const a=path[i-1],b=path[i],f=(t-a.t)/(b.t-a.t);
 return Math.max(0,Math.min(1,a.p+(b.p-a.p)*f))
}
function sprintFrame(run,elapsed){
 let t=Math.max(0,Math.min(elapsed,run.duration)),done=elapsed>=run.duration;
 let positions=Object.fromEntries(run.indices.map(id=>[id,done&&id===run.winner?1:Math.min(.999999999,positionAt(run.paths[id],t))]));
 return {positions,winner:done?run.winner:null}
}
// Pick as few columns as possible, prioritising a long road over extra lane height.
function fitBoard(count,width,height){
 count=Math.max(1,count);width=Math.max(1,width);height=Math.max(1,height);
 let available=Math.max(1,Math.floor((height+2)/25)),maxCols=Math.max(1,Math.floor(width/460));
 let cols=Math.min(maxCols,Math.max(1,Math.ceil(count/available))),rows=Math.ceil(count/cols);
 return {cols,rows,laneHeight:Math.max(0,Math.floor((height-(rows-1)*2)/rows))}
}
function projectorTrack(racers,questions,active=-1,opts={}){
 const n=Math.max(1,questions.length),done=racers.filter(r=>r.state.finished).length;
 return '<div class="project-track" data-adventure="'+theme(opts.level).level+'" role="region" aria-label="Tất cả tay đua" data-project-track>'+racers.map((r,i)=>{
  const p=Math.max(0,Math.min(n,r.state.position)),selected=i===active,inRun=opts.pool?.includes(i),visual=Math.max(0,Math.min(1,opts.positions?.[i]||0));
  return '<div class="project-lane '+(selected?'project-lead ':'')+(r.state.finished?'project-complete ':'')+(opts.running&&!inRun?'project-wait':'')+'" data-lane-index="'+i+'" style="--jersey:'+colors[i%colors.length]+';--jersey-dark:'+palette[i%palette.length]+'">'+
   '<div class="project-name"><span class="project-bib">'+(i+1)+'</span><strong title="'+e(r.name)+'">'+e(r.name)+'</strong><span class="project-score">'+p+'/'+n+'</span></div>'+
   '<div class="project-road"><div class="project-start"></div><div class="project-finish"></div><div class="rider project-rider" style="--progress:'+visual+'" data-target="'+visual+'" title="'+e(r.name)+'"><span class="project-rider-name">'+e(r.name)+'</span><canvas width="252" height="162" data-cyclist="'+i+'" data-adventure-avatar="'+theme(opts.level).level+'" aria-label="'+e(r.name)+'"></canvas><span class="project-rider-bib" aria-hidden="true">'+(i+1)+'</span></div></div></div>'
 }).join('')+'</div>';
}
function questionSpeech(q,order){let text='Câu hỏi. '+q.question;if(q.type==='mcq')text+=' '+order.map((id,i)=>String.fromCharCode(65+i)+'. '+q.options.find(o=>o.id===id).text).join('. ');return text}
function readQuestion(q,order,allowBrowser=false,callbacks={}){let v=voiceInfo();return speakWith(questionSpeech(q,order),v.local||(allowBrowser?v.generic:null),callbacks)}
// Render raster images only, using the same validation as import. Never expose the essay answer in learner view.
function imageMarkup(a,cls=''){
 if(!a)return '';
 if(!a.imageUrl)return a.imageRequired||a.imageStatus==='missing'?'<span class="media-missing">Thiếu ảnh bắt buộc – cần giáo viên bổ sung</span>':'';
 if(!DTT.imageInfo(a.imageUrl))return '<span class="media-missing">Ảnh không hợp lệ</span>';
 return '<span class="question-media '+e(cls)+'"><img class="dtt-image" src="'+e(a.imageUrl)+'" alt="'+e(a.imageAlt||'Hình minh họa')+'" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="media-missing" hidden>Không tải được hình ảnh</span></span>';
}
function optionMarkup(q){return q.type==='mcq'?q.options.map((o,i)=>'<div class="media-option">'+String.fromCharCode(65+i)+'. '+e(o.text)+imageMarkup(o,'option-media')+'</div>').join(''):''}
function decodeMedia(a){return new Promise((resolve,reject)=>{if(!a?.imageUrl)return resolve(null);if(!DTT.imageInfo(a.imageUrl))return reject(Error('Ảnh không hợp lệ.'));let img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Không đọc được ảnh: '+(a.imageAlt||'Hình minh họa')));img.src=a.imageUrl})}
async function checkMedia(qs){DTT.validateReady(qs);for(const q of qs)for(const {media} of DTT.questionMedia(q))await decodeMedia(media)}
function inputValue(q){return q.smartKind==='multi'?[...document.querySelectorAll('[data-smart-option]:checked')].map(x=>x.value):document.getElementById('essay')?.value||''}
function card(q,order){if(q.smartKind==='multi')return '<div class="question">'+e(q.question)+'</div>'+imageMarkup(q)+'<p>Chọn tất cả phương án đúng.</p>'+order.map((id,i)=>{let o=q.options.find(x=>x.id===id);return '<label class="race-question-choice"><input type="checkbox" data-smart-option value="'+e(id)+'"><span>'+String.fromCharCode(65+i)+'. '+e(o.text)+imageMarkup(o,'option-media')+'</span></label>'}).join('')+'<button id="essaySubmit">Kiểm tra câu trả lời</button>';return '<div class="question">'+e(q.question)+'</div>'+imageMarkup(q)+(q.type==='mcq'?order.map((id,i)=>{let o=q.options.find(x=>x.id===id);return '<button class="option" data-option="'+e(id)+'">'+String.fromCharCode(65+i)+'. '+e(o.text)+imageMarkup(o,'option-media')+'</button>'}).join(''):'<label class="field">Câu trả lời của em<textarea id="essay" rows="3" placeholder="Trả lời bằng lời văn của em"></textarea></label><div class="row"><button id="essaySubmit">Kiểm tra câu trả lời</button></div>')}
function teacherAnswer(q,order){
 if(q.smartKind==='multi')return imageMarkup(q,'answer-question-media')+'<div class="teacher-answer-primary"><span>Đáp án đúng</span>'+q.options.filter(o=>q.correctOptionIds.includes(o.id)).map(o=>'<p>'+e(o.text)+'</p>'+imageMarkup(o,'answer-media')).join('')+'</div><p>'+e(q.explanation)+'</p>';
 const mc=q.type==='mcq',correct=mc?q.options.find(o=>o.id===q.correctOptionId):null,label=mc?String.fromCharCode(65+order.indexOf(q.correctOptionId))||'':'';
 const main=mc?(label?label+'. ':'')+(correct?.text||''):q.referenceAnswer;
 const list=(title,items)=>Array.isArray(items)&&items.length?'<section class="teacher-answer-section"><h3>'+e(title)+'</h3><ul>'+items.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul></section>':'';
 return imageMarkup(q,'answer-question-media')+'<div class="teacher-answer-primary"><span>'+(mc?'Đáp án đúng':'Đáp án tham khảo')+'</span><p>'+e(main)+'</p>'+imageMarkup(mc?correct:q.answerImage,'answer-media')+'</div>'+
 (q.explanation?'<section class="teacher-answer-section"><h3>Giải thích</h3><p>'+e(q.explanation)+'</p></section>':'')+
 (mc?'':list('Ý cần đạt',q.requiredConcepts)+list('Tiêu chí chấm',q.gradingCriteria))
}
const phrases={start:'Sẵn sàng! Xuất phát!',turn:'Mời tay đua tiếp theo sẵn sàng trả lời!',pass:'Chính xác! Tuyệt vời, tiến lên một chặng!',fail:'Chưa chính xác. Hãy cố gắng! Trở về vạch xuất phát và bắt đầu lại.',finish:'Chúc mừng tay đua đã hoàn thành tất cả câu hỏi! Thật xuất sắc!',winner:'Chúc mừng, tay đua đã cán đích đầu tiên!',end:'Cuộc đua đã kết thúc. Cảm ơn tất cả các tay đua!',test:'Xin chào các em! Chào mừng đến với hành trình Tri Adventure của Đường Đua Tri Thức.'};
const synth=()=>typeof window!=='undefined'?window.speechSynthesis:null;
function voices(){try{return (synth()?.getVoices()||[]).filter(v=>/^vi(?:[-_]|$)/i.test(v.lang||''))}catch{return []}}
function voiceInfo(){let all=voices(),local=all.find(v=>v.localService);return {local:local||null,generic:local||all[0]||null,supported:!!synth()}}
let speakingId=0,voiceState='';
function voiceStatus(){let v=voiceInfo();return voiceState||(v.local?'Giọng Việt trên máy: '+v.local.name:v.generic?'Giọng Việt của trình duyệt: '+v.generic.name+' (chỉ thông báo chung)':'Chưa phát hiện giọng tiếng Việt. Dùng âm hiệu hoặc cài giọng Việt trong Windows.')}
function updateVoiceStatus(){if(typeof document!=='undefined')document.querySelectorAll('[data-mc-status]').forEach(el=>el.textContent=voiceStatus())}
function cancelSpeech(){setMusicDuck(false);speakingId++;try{synth()?.cancel()}catch{}voiceState='';updateVoiceStatus()}
function speakWith(msg,v,callbacks={}){let s=synth();if(!s||!v||typeof SpeechSynthesisUtterance==='undefined'){voiceState='Chưa có giọng tiếng Việt phù hợp trên thiết bị.';updateVoiceStatus();return false}
 try{let id=++speakingId;s.cancel();let u=new SpeechSynthesisUtterance(msg);u.voice=v;u.lang=v.lang||'vi-VN';u.rate=.97;u.pitch=1.08;u.volume=1;voiceState='Đang phát MC: '+v.name;updateVoiceStatus();
 u.onstart=()=>{if(id===speakingId){setMusicDuck(true);voiceState='MC đang nói: '+v.name;updateVoiceStatus();callbacks.start?.()}};
 u.onend=()=>{if(id===speakingId){setMusicDuck(false);voiceState='';updateVoiceStatus();callbacks.end?.()}};
 u.onerror=event=>{if(id===speakingId){setMusicDuck(false);voiceState='Không phát được MC ('+event.error+'). Bấm Thử MC hoặc kiểm tra giọng Việt và loa.';updateVoiceStatus();callbacks.error?.(event.error)}};
 setMusicDuck(true);s.speak(u);return true}catch{setMusicDuck(false);voiceState='Không phát được MC. Hãy kiểm tra loa và giọng tiếng Việt.';updateVoiceStatus();return false}
}
function say(msg){return speakWith(msg,voiceInfo().local)} // arbitrary text / student names remain on-device
function readWinner(name,q,order,allowBrowser=false){let v=voiceInfo(),voice=v.local||(allowBrowser?v.generic:null);if(!voice){let ok=announce('winner',name);voiceState='MC chưa đọc được nội dung câu hỏi. Cài giọng Việt cục bộ hoặc bật tùy chọn giọng trình duyệt và bấm đọc lại.';updateVoiceStatus();return ok}return speakWith((v.local?name+'. ':'')+phrases.winner+' '+questionSpeech(q,order),voice)}
function announce(kind,name=''){let v=voiceInfo(),msg=phrases[kind];if(!msg)return false;let spoken=v.local&&name&&['turn','pass','finish','winner'].includes(kind)?name+'. '+msg:msg;return speakWith(spoken,v.generic)}
function startGate(opts){
 const schedule=opts.schedule||setTimeout,unschedule=opts.unschedule||clearTimeout,stopVoice=opts.cancelVoice||cancelSpeech;
 const startVoice=opts.startVoice||((cb)=>speakWith('Các tay đua sẵn sàng! Ba, hai, một, xuất phát!',voiceInfo().generic,cb));
 let closed=false,phase='voice',timer=null,voiceStarted=false;
 function clear(){if(timer!==null){unschedule(timer);timer=null}}
 function finish(){if(closed)return;closed=true;clear();opts.onStatus?.('Xuất phát!');opts.onGo()}
 function fallback(){
  if(closed||phase==='fallback')return;
  phase='fallback';clear();stopVoice();
  let remaining=3;
  function step(){if(closed)return;if(!remaining){finish();return}opts.onStatus?.('Đếm ngược: '+remaining);remaining--;timer=schedule(step,1000)}
  step()
 }
 function cancel(){if(closed)return;closed=true;clear();if(phase==='voice')stopVoice()}
 if(opts.useVoice){
  opts.onStatus?.('MC đang phát lệnh xuất phát…');
  let ok=startVoice({start(){if(!closed&&phase==='voice'){voiceStarted=true;clear();opts.onStatus?.('MC đang đếm ngược…')}},end(){if(!closed&&phase==='voice')finish()},error(){fallback()}});
  if(ok){if(!closed&&phase==='voice'&&!voiceStarted)timer=schedule(()=>{if(!voiceStarted)fallback()},6500)}
  else fallback()
 }else fallback()
 return {cancel,fallback}
}
try{synth()?.getVoices();synth()?.addEventListener('voiceschanged',()=>{voiceState='';updateVoiceStatus()})}catch{}
let ctx;
function unlock(){try{let A=window.AudioContext||window.webkitAudioContext;if(!A)return false;if(!ctx||ctx.state==='closed')ctx=new A();if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}}
const tones={start:[[392,.13],[494,.13],[659,.3]],pass:[[523,.1],[659,.1],[784,.19]],fail:[[392,.13],[294,.16],[247,.21]],finish:[[523,.13],[659,.13],[784,.13],[1047,.38]],turn:[[494,.10],[587,.13]]};
function beep(kind){kind=kind===true?'pass':kind===false?'fail':kind;try{if(!unlock())return;let when=ctx.currentTime+.02;for(const [frequency,duration]of tones[kind]||tones.turn){let o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(.001,when);g.gain.linearRampToValueAtTime(.075,when+.018);g.gain.exponentialRampToValueAtTime(.001,when+duration);o.connect(g).connect(ctx.destination);o.start(when);o.stop(when+duration+.02);when+=duration+.035}}catch{}}

let musicTimer=null,musicBus=null,musicStep=0,ducked=false;
function setMusicDuck(value){ducked=value;try{if(musicBus&&ctx)musicBus.gain.setTargetAtTime(value?.22:1,ctx.currentTime,.07)}catch{}}
function tone(f,d,gain,when,bus,type='sine'){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(gain,when+.014);g.gain.exponentialRampToValueAtTime(.0001,when+d);o.connect(g).connect(bus);o.start(when);o.stop(when+d+.02)}
function clockCue(progress,final=false,lastFive=false){try{if(!unlock())return;let t=ctx.currentTime+.015,g=.026+Math.max(0,Math.min(1,progress))*.095;if(final){tone(784,.22,.14,t,ctx.destination);tone(988,.22,.14,t+.25,ctx.destination);tone(523,.42,.14,t+.5,ctx.destination)}else{tone(530+progress*440,.09,g,t,ctx.destination);if(lastFive)tone(720+progress*430,.075,g,t+.15,ctx.destination)}}catch{}}
function musicStop(){clearInterval(musicTimer);musicTimer=null;try{musicBus?.disconnect()}catch{}musicBus=null}
function musicStart(level='TH'){if(musicTimer||!unlock())return;try{musicBus=ctx.createGain();musicBus.gain.value=ducked?.22:1;musicBus.connect(ctx.destination);musicStep=0;let theme=level==='NB'?[330,392,330,440,330,392,494,392]:level==='TRAIN'?[220,330,440,330,247,370,494,370]:level==='VD'?[196,294,392,523,440,392,294,392]:[262,330,392,330,294,349,440,349,330,392,494,392,294,349,392,349];let beat=()=>{if(!musicBus)return;let i=musicStep++,t=ctx.currentTime+.025;tone(theme[i%theme.length],.18,.035,t,musicBus,'triangle');if(i%2===0)tone(i%8<4?131:147,.19,.035,t,musicBus);if(i%2===1)tone(740,.045,.014,t,musicBus)};beat();musicTimer=setInterval(beat,245)}catch{musicStop()}}
function commentate(kind,name=''){let v=voiceInfo();if(!v.generic||synth()?.speaking||synth()?.pending)return false;let msg=({lead:'Một pha bứt tốc tuyệt vời!',mid:'Các tay đua đang bám sát nhau. Cố lên nào!',final:'Vạch đích ngay phía trước! Ai sẽ giành quyền trả lời?'})[kind];if(!msg)return false;if(kind==='lead'&&v.local&&name)msg=name+' đang dẫn đầu! '+msg;return speakWith(msg,v.generic)}

return {inputValue,theme,questionAt,stagePool,ranking,rankMarkup,drawAdventure,imageMarkup,optionMarkup,decodeMedia,checkMedia,clockCue,musicStart,musicStop,commentate,e,track,projectorTrack,fitBoard,startGate,teacherAnswer,pageRange,animate,sprintPool,makeSprint,sprintFrame,questionSpeech,readQuestion,readWinner,card,say,announce,voiceInfo,voiceStatus,updateVoiceStatus,cancelSpeech,unlock,beep}
})();
if(typeof module==='object'&&module.exports)module.exports=RaceView;

