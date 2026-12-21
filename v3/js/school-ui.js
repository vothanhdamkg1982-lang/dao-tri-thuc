/* Teacher-only attendance, race eligibility and evaluation workspace. Loaded before app.js; render functions run after app initialization. */
let attendanceSelection=null,attendanceFromRace=false,assessmentSelection=null,assessmentTab='period',assessmentDraft=null,raceSetup=null,teamDraft=[],teamRandom=false;
const SCH=School;
function yearNow(){return S().settings.year}
function classOptions(grade=null){return Object.keys(S().rosters).filter(k=>[3,4,5].includes(SCH.gradeOf(k))&&(grade===null||SCH.gradeOf(k)===grade)).sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}))}
function firstClass(g=null){return classOptions(g)[0]||''}
function startYearDate(year,semester){let m=String(year||'').match(/\d{4}/),yr=m?+m[0]:new Date().getFullYear();let d=semester===1?yr+'-09-01':(yr+1)+'-01-01';return d>SCH.localDate()?SCH.localDate():d}
function statusBadge(status){return '<span class="badge att-'+E(status)+'">'+E(SCH.statuses[status]||'Chưa điểm danh')+'</span>'}
function levelBadge(l){return l?'<span class="badge level-'+E(l)+'">'+E(l+' – '+SCH.levels[l])+'</span>':'<span class="badge">Chưa có</span>'}
function attendanceParams(){return {year:yearNow(),cls:$('atClass').value,subject:$('atSubject').value,semester:+$('atSemester').value,date:$('atDate').value,slot:$('atSlot').value.trim()}}
function findAttendance(scope){return S().attendance.find(a=>a.key===SCH.sessionKey(scope.year,scope.cls,scope.date,scope.slot))}
function attendancePage(){
 let cls=classOptions(),today=SCH.localDate(),a=attendanceSelection||{year:yearNow(),cls:firstClass(),subject:'Tin học',semester:1,date:today,slot:'1',from:today.slice(0,7)+'-01',to:today,filterSubject:''};
 if(!cls.includes(a.cls))a.cls=firstClass();a.year=yearNow();a.from??=today.slice(0,7)+'-01';a.to??=today;attendanceSelection=a;
 html(head('Điểm danh và chuyên cần','Khóa danh sách đua theo điểm danh từng tiết học. Sổ chuyên cần lưu riêng trên máy giáo viên.')+
 (!cls.length?notice('Chưa có lớp 3–5. Hãy nhập danh sách trong Quản lý lớp học.','warning')+row(btn('atRoster','Mở quản lý lớp')):'')+
 '<section class="panel"><h2>Điểm danh buổi học</h2><div class="formgrid">'+sel('Lớp','atClass',cls,a.cls)+sel('Môn học','atSubject',C.subjects,a.subject)+sel('Học kỳ','atSemester',[[1,'Học kỳ I'],[2,'Học kỳ II']],a.semester)+field('Ngày học','atDate',a.date,'date','max="'+today+'"')+sel('Tiết học','atSlot',Array.from({length:10},(_,i)=>[String(i+1),'Tiết '+(i+1)]),a.slot)+'</div>'+row(btn('atLoad','Mở điểm danh')+(attendanceFromRace?btn('atBackRace','Quay về đường đua','secondary'):''))+'<div id="atSheet"></div></section>'+
 '<section class="panel"><h2>Sổ chuyên cần lớp</h2><div class="formgrid">'+field('Từ ngày','atFrom',a.from,'date')+field('Đến ngày','atTo',a.to,'date')+sel('Môn học thống kê','atFilterSubject',[['','Tất cả môn'],...C.subjects],a.filterSubject||'')+'</div>'+row(btn('atReport','Xem báo cáo','secondary')+btn('atExport','Xuất Excel chuyên cần'))+'<div id="atSummary"></div></section>');
 on('atRoster',()=>go('roster'));
 ['atClass','atSubject','atSemester','atDate','atSlot'].forEach(x=>on(x,()=>{let old=$('atSheet');old.innerHTML=notice('Thông tin đã thay đổi; nhấn Mở điểm danh trước khi lưu.');},'change'));
 on('atLoad',()=>{let q=attendanceParams();C.check(q.cls,'Chọn lớp.');attendanceSelection={...attendanceSelection,...q};renderAttendanceSheet(q);attendanceReport()});
 on('atBackRace',()=>{attendanceFromRace=false;go('race')});
 on('atReport',attendanceReport);
 on('atExport',()=>{let result=attendanceReport();C.check(result,'Không có báo cáo.');let {summary,scope}=result;let detail=[['Ngày','Tiết','Môn','HK','Lớp','Mã học sinh','Họ tên','Trạng thái'],...summary.sessions.flatMap(a=>a.rows.map(r=>[a.date,a.slot,a.subject,a.semester,a.cls,r.studentId,r.name,SCH.statuses[r.status]]))],totals=[['Mã học sinh','Họ tên','Có mặt','Đi muộn','Vắng có phép','Vắng không phép','Số tiết đã điểm danh'],...summary.rows.map(r=>[r.id,r.name,r.present,r.late,r.excused,r.absent,r.total])];dl('CHUYEN_CAN_'+scope.cls+'.xlsx',DTTReportXlsx.buildSheets([['Tong hop',totals],['Chi tiet',detail]]),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')});
 if(a.cls){renderAttendanceSheet(a);attendanceReport()}
}
function renderAttendanceSheet(scope){
 let ps=SCH.students(S(),scope.cls),entry=findAttendance(scope);let mismatch=entry&&(entry.subject!==scope.subject||entry.semester!==scope.semester);
 $('atSheet').innerHTML=(!ps.length?notice('Không có học sinh trong lớp.','warning'):mismatch?notice('Tiết này đã được lưu cho '+entry.subject+' · HK'+entry.semester+'. Chọn đúng môn và học kỳ.','warning'):
 (entry?notice('Đã lưu điểm danh '+entry.date+' · tiết '+entry.slot+'. Có thể hiệu chỉnh rồi lưu lại.','success'):notice('Mặc định chưa điểm danh. Bấm Tất cả có mặt rồi đánh dấu các em vắng, hoặc chọn từng em.'))+
 row(btn('atAll','Tất cả có mặt','secondary')+btn('atClear','Bỏ chọn tất cả','secondary'))+'<div class="scroll"><table class="school-table"><thead><tr><th>STT</th><th>Học sinh</th><th>Trạng thái</th></tr></thead><tbody>'+ps.map((p,i)=>'<tr><td>'+(i+1)+'</td><td><strong>'+E(SCH.display(S(),scope.cls,p))+'</strong></td><td><select aria-label="Điểm danh '+E(p.name)+'" data-att-id="'+E(p.id)+'"><option value="">Chưa điểm danh</option>'+Object.entries(SCH.statuses).map(([k,v])=>'<option value="'+k+'" '+(entry?.rows.find(r=>r.studentId===p.id)?.status===k?'selected':'')+'>'+v+'</option>').join('')+'</select></td></tr>').join('')+'</tbody></table></div><div id="atCounts" class="school-counts"></div>'+row(btn('atSave','Lưu điểm danh')+(attendanceFromRace?btn('atSaveRace','Lưu và về đường đua'):'') ));
 if(!ps.length||mismatch)return;
 function counts(){let els=[...document.querySelectorAll('[data-att-id]')],n={present:0,late:0,excused:0,absent:0,'':0};els.forEach(x=>n[x.value]++);$('atCounts').innerHTML=Object.entries(n).map(([k,v])=>'<span class="badge att-'+E(k||'unmarked')+'">'+E(SCH.statuses[k]||'Chưa điểm danh')+': '+v+'</span>').join('')}
 for(let el of document.querySelectorAll('[data-att-id]'))el.addEventListener('change',counts);counts();
 on('atAll',()=>{document.querySelectorAll('[data-att-id]').forEach(x=>x.value='present');counts()});on('atClear',()=>{document.querySelectorAll('[data-att-id]').forEach(x=>x.value='');counts()});
 function save(back){let current=attendanceParams();C.check(SCH.sessionKey(current.year,current.cls,current.date,current.slot)===SCH.sessionKey(scope.year,scope.cls,scope.date,scope.slot)&&current.subject===scope.subject&&current.semester===scope.semester,'Mở lại điểm danh trước khi lưu.');let marks=Object.fromEntries([...document.querySelectorAll('[data-att-id]')].map(x=>[x.dataset.attId,x.value]));Store.change(s=>SCH.saveAttendance(s,current,marks));attendanceSelection={...attendanceSelection,...current};toast('Đã lưu sổ chuyên cần.');if(back){attendanceFromRace=false;if(raceSetup)Object.assign(raceSetup,{cls:current.cls,date:current.date,slot:current.slot});go('race')}else{renderAttendanceSheet(current);attendanceReport()}}
 on('atSave',()=>save(false));on('atSaveRace',()=>save(true))
}
function attendanceReport(){let scope={year:yearNow(),cls:$('atClass').value,from:$('atFrom').value,to:$('atTo').value,subject:$('atFilterSubject').value};C.check(scope.cls&&SCH.dateOK(scope.from)&&SCH.dateOK(scope.to)&&scope.from<=scope.to,'Chọn lớp và khoảng ngày hợp lệ.');attendanceSelection={...attendanceSelection,from:scope.from,to:scope.to,filterSubject:scope.subject};let summary=SCH.attendanceSummary(S(),scope);
 $('atSummary').innerHTML='<p>'+summary.sessions.length+' tiết đã ghi nhận trong khoảng ngày.</p><div class="scroll"><table class="school-table"><thead><tr><th>Học sinh</th><th>Có mặt</th><th>Đi muộn</th><th>Vắng P</th><th>Vắng KP</th><th>Tổng tiết</th></tr></thead><tbody>'+summary.rows.map(r=>'<tr><td>'+E(r.name)+'</td><td>'+r.present+'</td><td>'+r.late+'</td><td>'+r.excused+'</td><td>'+r.absent+'</td><td>'+r.total+'</td></tr>').join('')+'</tbody></table></div>'+ (summary.sessions.length?'<details><summary>Chi tiết từng buổi</summary>'+summary.sessions.map(a=>'<div class="listitem row between"><div><strong>'+E(a.date)+' · Tiết '+E(a.slot)+' · '+E(a.subject)+'</strong><p>'+a.rows.map(r=>E(r.name)+' — '+E(SCH.statuses[r.status])).join('<br>')+'</p></div><button class="secondary" data-att-open="'+E(a.id)+'">Mở lại</button></div>').join('')+'</details>':'');
 bind('[data-att-open]',b=>{let a=S().attendance.find(x=>x.id===b.dataset.attOpen);attendanceSelection={...attendanceSelection,...{year:a.year,cls:a.cls,subject:a.subject,semester:a.semester,date:a.date,slot:a.slot}};attendancePage()});return {summary,scope}
}
/* Race setup: no free text participants; source from class attendance only. */
function racePage(){
 if(race){showRace();return}let ls=approved().filter(l=>match(l,raceScope)),today=SCH.localDate();
 if(!raceSetup)raceSetup={cls:firstClass(raceScope.grade),date:today,slot:'1',mode:'individual',adventureMode:'auto',flow:'classroom',ordering:'easy',questionScope:'all',questionCount:16,questionIds:null,count:2,lessonId:ls[0]?.lessonId||''};
 let classes=classOptions(raceScope.grade);if(!classes.includes(raceSetup.cls))raceSetup.cls=firstClass(raceScope.grade);
 if(!ls.some(l=>l.lessonId===raceSetup.lessonId))raceSetup.lessonId=ls[0]?.lessonId||'';
 html(head('Tri Adventure – Bốn đường đua','Dùng trong khởi động, hình thành kiến thức, luyện tập, vận dụng hoặc củng cố. Chỉ học sinh đã điểm danh có mặt hoặc đi muộn được tham gia.')+
 '<section class="panel"><h2>1. Chọn học liệu và lớp</h2>'+scope('r',raceScope)+row(btn('rfilter','Lọc bài học','secondary'))+
 sel('Bài học đã duyệt','raceLesson',ls.map(l=>[l.lessonId,l.lessonTitle]),raceSetup.lessonId)+(ls.length?'':notice('Chưa có học liệu đã duyệt cho phạm vi này.','warning'))+
 '<div class="formgrid">'+sel('Danh sách lớp','raceClass',classes,raceSetup.cls)+field('Ngày học','raceDate',raceSetup.date,'date','max="'+today+'"')+sel('Tiết học','raceSlot',Array.from({length:10},(_,i)=>[String(i+1),'Tiết '+(i+1)]),raceSetup.slot)+'</div>'+row(btn('raceAttendance','Điểm danh buổi đua','secondary'))+'<div id="raceAttendanceStatus"></div></section>'+
 '<section class="panel"><h2>2. Thiết lập đường đua</h2><div class="formgrid">'+sel('Chế độ','mode',[['individual','Đua cá nhân'],['team','Đua theo đội']],raceSetup.mode)+sel('Hình thức trò chơi','raceAdventureMode',[['auto','Tự đổi theo NB – TH – VD'],['train','🚄 Tàu hỏa siêu tốc – cả bài']],raceSetup.adventureMode||'auto')+sel('Cách chạy câu hỏi','raceFlow',[['classroom','Tương tác cả lớp – không lặp câu'],['practice','Luyện cá nhân/đội – sai làm lại từ đầu']],raceSetup.flow||'classroom')+sel('Số đội','teamCount',Array.from({length:11},(_,i)=>[i+2,(i+2)+' đội']),raceSetup.count)+sel('Thứ tự câu hỏi','raceOrdering',[['easy','Từ dễ đến khó (Nhận biết → Thông hiểu → Vận dụng)'],['random','Xáo trộn ngẫu nhiên']],raceSetup.ordering||'easy')+'</div><div class="race-question-config"><h3>Câu hỏi sử dụng trong tiết dạy</h3><p class="adventure-guide">🏃 Nhận biết: Marathon · 🚴 Thông hiểu: Đua xe đạp · ✈️ Vận dụng: Lái máy bay. Chọn một mức để chơi riêng, nhiều mức để tự chuyển trò chơi, hoặc 🚄 tàu hỏa siêu tốc cho cả ba mức.</p><div class="formgrid">'+sel('Phạm vi mức độ','raceQuestionScope',[['all','Tất cả mức độ'],['NB','Nhận biết'],['NB,TH','Nhận biết + Thông hiểu'],['TH','Thông hiểu'],['TH,VD','Thông hiểu + Vận dụng'],['VD','Vận dụng']],raceSetup.questionScope||'all')+sel('Số câu sử dụng','raceQuestionCount',Array.from({length:16},(_,i)=>[i+1,String(i+1)]),raceSetup.questionCount||16)+'</div>'+row(btn('raceAutoPick','Chọn lại tự động','secondary')+btn('raceClearQuestions','Bỏ chọn tất cả','secondary'))+'<div id="raceQuestionSummary"></div><details><summary>Chọn trực tiếp câu hỏi theo nội dung tiết dạy</summary><div id="raceQuestionList"></div></details></div><div id="raceParticipants"></div>'+row(btn('startRace','Bắt đầu đường đua'))+'</section>');
 function read(){Object.assign(raceSetup,{cls:$('raceClass').value,date:$('raceDate').value,slot:$('raceSlot').value,mode:$('mode').value,adventureMode:$('raceAdventureMode')?.value||'auto',flow:$('raceFlow').value,ordering:$('raceOrdering').value,questionScope:$('raceQuestionScope').value,questionCount:+$('raceQuestionCount').value,count:+$('teamCount').value,lessonId:$('raceLesson').value});return raceSetup}
 function scopeNow(){let s=read();return {year:yearNow(),cls:s.cls,subject:raceScope.subject,semester:raceScope.semester,date:s.date,slot:s.slot}}
 function attendanceNow(){let q=scopeNow(),a=findAttendance(q);return a&&a.subject===q.subject&&a.semester===q.semester?a:null}
 function captureNames(){for(let x of document.querySelectorAll('[data-team-name]'))if(teamDraft[+x.dataset.teamName])teamDraft[+x.dataset.teamName].name=x.value}

 function questionPool(){let l=ls.find(x=>x.lessonId===$('raceLesson').value),allowed=$('raceQuestionScope').value==='all'?C.levels:$('raceQuestionScope').value.split(',');return (l?.questions||[]).filter(q=>allowed.includes(q.level))}
 function questionSelection(reset=false){
  let list=questionPool(),key=$('raceLesson').value+'@'+(ls.find(x=>x.lessonId===$('raceLesson').value)?.revision||0)+'|'+$('raceQuestionScope').value;
  let n=Math.min(list.length,Math.max(1,Number($('raceQuestionCount').value)||raceSetup.questionCount||16));
  if(reset||raceSetup.questionKey!==key||!Array.isArray(raceSetup.questionIds)||raceSetup.questionIds.some(id=>!list.some(q=>q.id===id))){raceSetup.questionIds=n?C.pickRaceQuestions(list,n).map(q=>q.id):[];raceSetup.questionKey=key}
  $('raceQuestionCount').innerHTML=list.length?Array.from({length:list.length},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join(''):'<option value="0">0</option>';
  if(raceSetup.questionIds.length===0&&list.length)$('raceQuestionCount').insertAdjacentHTML('afterbegin','<option value="0">0 – Chưa chọn câu</option>');
  $('raceQuestionCount').value=String(raceSetup.questionIds.length);raceSetup.questionCount=raceSetup.questionIds.length;
  $('raceQuestionCount').disabled=!list.length;$('raceAutoPick').disabled=!list.length;$('raceClearQuestions').disabled=!raceSetup.questionIds.length;
  let chosen=list.filter(q=>raceSetup.questionIds.includes(q.id));
  $('raceQuestionSummary').innerHTML=notice('Đã chọn '+chosen.length+'/'+list.length+' câu phù hợp · '+C.levels.map(l=>C.names[l]+': '+chosen.filter(q=>q.level===l).length).join(' · '),chosen.length?'success':'warning');
  $('raceQuestionList').innerHTML=list.map(q=>'<label class="race-question-choice"><input type="checkbox" data-race-question="'+E(q.id)+'" '+(raceSetup.questionIds.includes(q.id)?'checked':'')+'><span><strong>'+E(q.id)+' · '+E(C.names[q.level])+'</strong> · '+E(q.question)+'</span></label>').join('');
  document.querySelectorAll('[data-race-question]').forEach(x=>x.addEventListener('change',()=>{raceSetup.questionIds=[...document.querySelectorAll('[data-race-question]:checked')].map(c=>c.dataset.raceQuestion);questionSelection();details(false)}));
 }
 function details(reset=true,shuffle=false){
  if(!reset)captureNames();let sc=scopeNow(),a=attendanceNow(),pool=a?SCH.eligible(S(),a):[],mode=raceSetup.mode;let n=pool.length;
  $('raceAttendanceStatus').innerHTML=a?notice('Đã điểm danh: '+n+' em được tham gia / '+SCH.students(S(),sc.cls).length+' học sinh.','success')+ '<div class="school-counts">'+a.rows.filter(r=>!SCH.isHere(r.status)).map(r=>'<span class="badge att-'+r.status+'">'+E(r.name)+' · '+E(SCH.statuses[r.status])+'</span>').join('')+'</div>':notice('Chưa có điểm danh đã lưu đúng lớp/môn/ngày/tiết. Hãy điểm danh trước.','warning');
  $('teamCount').disabled=mode!=='team';
  if(mode==='individual'){$('raceParticipants').innerHTML=n?'<h3>'+n+' học sinh được tham gia</h3><div class="school-counts">'+pool.map(p=>'<span class="badge att-present">'+E(SCH.display(S(),sc.cls,p))+'</span>').join('')+'</div>':notice('Chưa có học sinh đủ điều kiện.');teamDraft=[]}
  else if(n>=raceSetup.count){
   let oldNames=teamDraft.map(t=>t.name);
   if(reset||teamDraft.length!==raceSetup.count||shuffle){teamDraft=SCH.buildTeams(pool,raceSetup.count,oldNames.length===raceSetup.count?oldNames:SCH.teamNames,shuffle)}
   $('raceParticipants').innerHTML='<p class="muted">Chia cân bằng từ danh sách có mặt. Sửa tên đội tùy thích.</p>'+row(btn('shuffleTeams','Chia đội ngẫu nhiên','secondary')+btn('renameTeams','Tên đội gợi ý','secondary'))+'<div class="team-grid">'+teamDraft.map((t,i)=>'<article class="team-box"><label class="field">Tên đội '+(i+1)+'<input data-team-name="'+i+'" value="'+E(t.name)+'" maxlength="80"></label><strong>'+t.members.length+' thành viên</strong><ul>'+t.members.map(p=>'<li>'+E(SCH.display(S(),sc.cls,p))+'</li>').join('')+'</ul></article>').join('')+'</div>';
   on('shuffleTeams',()=>details(false,true));on('renameTeams',()=>{teamDraft.forEach((t,i)=>t.name=SCH.teamNames[i]);details(false,false);document.querySelectorAll('[data-team-name]').forEach((el,i)=>el.value=SCH.teamNames[i]);teamDraft.forEach((t,i)=>t.name=SCH.teamNames[i])})
  }else {$('raceParticipants').innerHTML=notice('Số học sinh có mặt chưa đủ để chia '+raceSetup.count+' đội. Chọn ít đội hơn hoặc đua cá nhân.','warning');teamDraft=[]}
  $('startRace').disabled=!a||n<1||!raceSetup.lessonId||(mode==='team'&&n<raceSetup.count)||n>60||!raceSetup.questionIds?.length
 }
 on('rfilter',()=>{raceScope=readScope('r');read();raceSetup.cls=firstClass(raceScope.grade);raceSetup.lessonId='';raceSetup.questionIds=null;teamDraft=[];racePage()});
 ['raceClass','raceDate','raceSlot','mode','raceFlow','teamCount','raceAdventureMode'].forEach(x=>on(x,()=>{captureNames();details()},'change'));
 ['raceLesson','raceQuestionScope','raceQuestionCount'].forEach(x=>on(x,()=>{questionSelection(true);details(false)},'change'));
 on('raceOrdering',()=>{read()},'change');on('raceAutoPick',()=>{questionSelection(true);details(false)});on('raceClearQuestions',()=>{raceSetup.questionIds=[];questionSelection();details(false)});
 on('raceAttendance',()=>{C.check(JSON.stringify(readScope('r'))===JSON.stringify(raceScope),'Lọc lại môn, lớp và học kỳ.');let sc=scopeNow();C.check(sc.cls,'Chọn lớp trước.');attendanceSelection={...sc,from:sc.date.slice(0,7)+'-01',to:sc.date,filterSubject:''};attendanceFromRace=true;go('attendance')});
 on('startRace',()=>{C.check(JSON.stringify(readScope('r'))===JSON.stringify(raceScope),'Hãy lọc lại đúng phạm vi trước.');let sc=scopeNow(),a=attendanceNow(),l=ls.find(x=>x.lessonId===raceSetup.lessonId);C.check(l&&a,'Chọn bài học và lưu điểm danh trước.');let pool=SCH.eligible(S(),a);C.check(pool.length&&pool.length<=60,'Cần 1–60 học sinh có mặt.');captureNames();let mode=raceSetup.mode,qs=C.flatten([l]).filter(q=>raceSetup.questionIds?.includes(q.id)),participants;C.check(qs.length&&qs.length===raceSetup.questionIds.length&&qs.length===raceSetup.questionCount,'Chọn ít nhất một câu phù hợp trước khi bắt đầu.');
 if(raceSetup.adventureMode==='train')C.check(C.levels.every(l=>qs.some(q=>q.level===l)),'Tàu hỏa cả bài cần chọn câu hỏi đủ NB, TH và VD.');
 if(mode==='team'){C.check(teamDraft.length===raceSetup.count&&teamDraft.every(t=>t.members.length&&String(t.name).trim()&&t.name.length<=80)&&new Set(teamDraft.map(t=>t.name.trim().toLowerCase())).size===teamDraft.length,'Số đội hoặc tên đội không hợp lệ.');let ids=teamDraft.flatMap(t=>t.members.map(p=>p.id));C.check(ids.length===pool.length&&new Set(ids).size===ids.length&&ids.every(id=>pool.some(p=>p.id===id)),'Danh sách điểm danh đã thay đổi. Hãy thiết lập lại đội.');participants=teamDraft.map(t=>({name:t.name.trim(),members:C.clone(t.members)}))}
 else participants=pool.map(p=>({name:SCH.display(S(),sc.cls,p),members:[p]}));
 race={id:C.id('race'),attendanceId:a.id,cls:sc.cls,subject:sc.subject,year:sc.year,semester:sc.semester,qs,racers:participants.map(x=>({...x,state:C.raceState(qs,raceSetup.ordering)})),active:0,mode,adventureMode:raceSetup.adventureMode,flow:raceSetup.flow,ordering:raceSetup.ordering,lessonState:raceSetup.flow==='classroom'?C.classroomState(qs,raceSetup.ordering):null,notice:'Sẵn sàng xuất phát!',selected:null,phase:'ready',projecting:true,served:[],respondentsServed:[],positions:{},round:0,allowBrowserVoice:false};showRace()});
 questionSelection();details()
}
let raceStageObserver=null;
function revealRaceQuestion(current){
 if(race!==current||current.phase!=='winner')return;
 clearTimeout(current.frameTimer);current.phase='answer';
 let s=current.lessonState||current.racers[current.active].state,q=current.qs[s.order[s.position]];if(page==='race'){RaceClock.setup(current,q);showRace();RaceClock.read(current,q,s.optionOrders[s.order[s.position]])}
}
function returnRaceBoard(current){
 if(race!==current||current.phase!=='result')return;
 clearTimeout(current.frameTimer);current.phase='ready';current.positions={};if(page==='race')showRace()
}
function showRace(){
 if(!race)return;
 raceStageObserver?.disconnect();raceStageObserver=null;
 let {racers,qs,active,notice:msg,mode}=race,r=racers[active],rs=r.state,shared=race.lessonState,questionState=shared||rs,q=qs[questionState.order[Math.min(questionState.position,qs.length-1)]],a=S().attendance.find(a=>a.id===race.attendanceId),validMembers=a?SCH.eligible(S(),a):[],available=r.members.filter(p=>validMembers.some(v=>v.id===p.id)&&(!shared||mode!=='team'||!race.respondentsServed.includes(p.id))),criterion=SCH.criteria[race.subject]||[];
 race.phase??='ready';race.projecting??=true;race.served??=[];race.positions??={};race.round??=0;
 const answering=race.phase==='answer',countdown=race.phase==='countdown',running=race.phase==='running',winner=race.phase==='winner',result=race.phase==='result',board=!answering&&!winner&&!result;
 if(answering&&!race.clock){RaceClock.setup(race,q);race.clock.start()}
 const eligible=shared?.finished?[]:racers.map((x,i)=>({x,i})).filter(({x})=>!x.state.finished&&x.members.some(p=>validMembers.some(v=>v.id===p.id)&&(!shared||mode!=='team'||!race.respondentsServed.includes(p.id)))).map(x=>x.i),done=racers.filter(x=>x.state.finished).length;
 const availablePool=RaceView.sprintPool(eligible,race.served,race.lastServed).pool;
 const level=race.adventureMode==='train'?'TRAIN':board&&race.phase==='ready'&&availablePool.length?RaceView.stagePool(qs,racers,shared,availablePool).level:answering||winner?q.level:race.adventureLevel||q.level;
 const sport=RaceView.theme(level), complete=!!shared?.finished||done===racers.length;
 const stageHeading='<header class="stage-head"><div><div class="stage-brand">ĐƯỜNG ĐUA TRI THỨC <span>· '+E(qs[0].lessonTitle)+'</span></div><div class="stage-sub">'+E(race.cls)+' · '+E(race.subject)+' · '+sport.icon+' '+sport.name+' ('+sport.label+') · Lượt đua '+race.round+'</div></div><div class="stage-head-buttons">'+btn('screenMode','Toàn màn hình','secondary')+btn('toggleProjection',race.projecting?'Thu gọn':'Trình chiếu','secondary')+(race.phase==='ready'?btn('showRank','Xếp hạng','secondary'):'')+btn('newRace','Kết thúc','secondary')+'</div></header>';
 let center='',footer='';
 if(board){
  center='<div class="stage-board"><div class="stage-board-label"><strong>'+sport.icon+' '+sport.name+' · '+racers.length+' '+(mode==='team'?'đội':'tay đua')+'</strong><span id="sprintStatus" role="status">'+E(msg)+'</span><strong>'+(shared?shared.position+'/'+qs.length+' câu đã thực hiện':done+'/'+racers.length+' hoàn thành kiến thức')+'</strong></div>'+RaceView.projectorTrack(racers,qs,-1,{positions:race.positions,running,pool:race.sprintPool,level})+'<div class="stage-track-key"><span>Xuất phát ┃</span><span>🏁 Đích</span></div></div>';
  footer='<div class="stage-footer-actions">'+btn('nextRacer',running?'Các tay đua đang thi đấu…':countdown?'Đang chờ hiệu lệnh…':eligible.length?'▶ Xuất phát lượt đua':shared?.finished?'Đã hoàn thành '+qs.length+' câu':'Đã kết thúc / Không còn lượt')+(countdown?btn('cancelStart','Hủy xuất phát','secondary'):'')+'<span class="stage-help">'+(running?'Tốc độ thay đổi liên tục · Tay đua cán đích đầu tiên giành quyền trả lời':countdown?'Các tay đua đứng yên cho đến khi MC nói dứt lệnh xuất phát.':'Tay đua thắng lượt được trả lời. Mỗi tay đua có một cơ hội trong một vòng luân phiên.')+'</span></div>';
  if(complete)center=RaceView.rankMarkup(racers);
 }else if(winner){
  center='<div class="stage-celebration"><div class="winner-trophy" aria-hidden="true">🏆</div><div class="stage-kicker">CÁN ĐÍCH ĐẦU TIÊN</div><h1>'+E(r.name)+'</h1><p>Giành quyền trả lời câu hỏi</p><div class="winner-line"></div><canvas width="252" height="162" data-cyclist="'+active+'" data-adventure-avatar="'+sport.level+'" aria-hidden="true"></canvas></div>';
  footer='<div class="stage-footer-actions">'+btn('revealQuestion','Hiện câu hỏi ngay')+'<span class="stage-help">Tự chuyển sang câu hỏi sau vài giây.</span></div>';
 }else if(answering){
  center='<div class="stage-question-wrap"><div class="stage-question-meta"><strong>🏁 '+E(r.name)+'</strong><span>Câu '+(questionState.position+1)+' / '+qs.length+' · '+E(C.names[q.level])+'</span><div class="stage-clock"><div class="clock-readout"><strong id="clockDisplay">—</strong><small id="clockLabel"></small></div>'+btn('clockToggle','Tắt đồng hồ','secondary')+btn('clockPause','Tạm dừng','secondary')+'</div></div><div class="stage-question-body" id="projectQuestion">'+RaceView.card(q,questionState.optionOrders[questionState.order[questionState.position]])+'<div id="teacherKey"></div></div></div>';
  footer='<div class="stage-answer-footer"><div class="stage-footer-actions">'+btn('readQ','🔊 MC đọc lại','secondary')+btn('teacherAnswer','Xem đáp án (GV)','secondary')+btn('pass','Đạt ✓')+btn('fail','Chưa đạt ✕','danger')+btn('skipSprint','Hủy lượt','secondary')+'</div><div class="stage-review-controls">'+sel('Học sinh trực tiếp trả lời','respondent',mode==='team'?[['','— Chọn em trực tiếp trả lời —'],...available.map(p=>[p.id,SCH.display(S(),race.cls,p)])]:available.map(p=>[p.id,SCH.display(S(),race.cls,p)]),mode==='team'?'':available[0]?.id)+
   '<details class="stage-pop"><summary>Ghi nhận chuyên môn (GV)</summary><div class="stage-pop-content">'+sel('Thành phần năng lực','answerCriterion',[['','Chưa gắn – theo YCCĐ câu hỏi'],...criterion.map(k=>[k.id,k.label])],'')+sel('Mức minh chứng','answerRating',[['','Tự đề xuất theo câu trả lời'],...Object.entries(SCH.levels)],'')+'<label class="field">Nhận xét của GV<input id="answerComment" maxlength="1200" placeholder="Để trống để tự ghi nhận"></label></div></details></div></div>';
 }else{
  const passed=race.lastResult==='pass';
  center='<div class="stage-celebration stage-result '+(passed?'result-pass':'result-fail')+'"><div class="winner-trophy" aria-hidden="true">'+(passed?'🎉':'💪')+'</div><div class="stage-kicker">'+(passed?'CHÍNH XÁC!':'CỐ GẮNG LÊN!')+'</div><h1>'+E(r.name)+'</h1><p>'+E(msg)+'</p><strong>'+questionState.position+'/'+qs.length+(shared?' câu đã thực hiện':' chặng kiến thức')+'</strong><div class="result-progress"><div style="width:'+100*questionState.position/qs.length+'%"></div></div></div>';
  footer='<div class="stage-footer-actions">'+btn('continueRace','Về đường đua ngay')+'<span class="stage-help">Đã ghi nhận minh chứng. Sẽ tự trở về đường đua.</span></div>';
 }
 const mc='<details class="stage-pop stage-audio"><summary>MC &amp; âm thanh</summary><div class="stage-pop-content"><small data-mc-status>'+E(RaceView.voiceStatus())+'</small>'+row(btn('testRaceMC','Thử MC','secondary')+btn('testRaceSound','Thử âm hiệu','secondary'))+'<label><input type="checkbox" id="stageVoice" '+(S().settings.voice?'checked':'')+'> Bật MC</label><label><input type="checkbox" id="stageSound" '+(S().settings.sound?'checked':'')+'> Bật âm hiệu</label><label><input type="checkbox" id="stageMusic" '+(S().settings.raceMusic!==false?'checked':'')+'> Nhạc nền đường đua</label><label><input type="checkbox" id="stageComment" '+(S().settings.raceCommentary!==false?'checked':'')+'> MC bình luận đường đua</label><label><input type="checkbox" id="stageTimer" '+(S().settings.raceTimer!==false?'checked':'')+'> Đồng hồ mặc định</label>'+sel('Thời gian trắc nghiệm (giây)','stageMCQ',[15,20,30,45,60,90],S().settings.timerMCQ||30)+sel('Thời gian tự luận (giây)','stageEssay',[30,45,60,90,120,180],S().settings.timerEssay||60)+'<small>Thời lượng mới áp dụng từ câu kế tiếp. Khi hết giờ, giáo viên quyết định.</small><label><input type="checkbox" id="allowBrowserVoice" '+(race.allowBrowserVoice?'checked':'')+'> Dùng giọng Việt trực tuyến để đọc học liệu nếu thiếu giọng cục bộ</label><small>Không đọc tên học sinh bằng giọng trực tuyến. Chỉ bật tùy chọn nếu chấp nhận trình duyệt có thể xử lý học liệu bên ngoài máy.</small></div></details>';
 html('<section id="raceStage" class="race-stage '+(race.projecting?'stage-full':'stage-inline')+' stage-'+race.phase+'" data-adventure="'+sport.level+'">'+stageHeading+'<div class="stage-center">'+center+'</div><footer class="stage-footer">'+footer+mc+'</footer>'+(race.phase==='ready'?'<dialog id="rankDialog" class="teacher-answer-dialog">'+RaceView.rankMarkup(racers)+'<footer>'+btn('closeRank','Đóng','secondary')+'</footer></dialog>':'')+(answering?'<dialog id="teacherAnswerDialog" class="teacher-answer-dialog" aria-labelledby="teacherAnswerTitle"><header><div><h2 id="teacherAnswerTitle">Đáp án và hướng dẫn chấm</h2><small>Đang hiển thị trên màn hình chiếu. Đóng để quay lại câu hỏi.</small></div>'+btn('closeTeacherAnswerTop','✕','secondary')+'</header><div class="teacher-answer-content">'+RaceView.teacherAnswer(q,questionState.optionOrders[questionState.order[questionState.position]])+'</div><footer>'+btn('closeTeacherAnswer','Đóng đáp án')+'</footer></dialog>':'')+'</section>');
 function adapt(){
  const track=document.querySelector('[data-project-track]');
  if(track){let fit=RaceView.fitBoard(racers.length,track.clientWidth,track.clientHeight);track.style.setProperty('--cols',fit.cols);track.style.setProperty('--rows',fit.rows);track.style.setProperty('--lane-h',Math.max(10,fit.laneHeight)+'px')}
  const box=$('projectQuestion');if(box){let f=Math.max(21,Math.min(56,Math.floor(box.clientWidth/30),Math.floor(box.clientHeight/7))),ans=Math.max(18,Math.min(40,Math.floor(f*.84)));box.style.setProperty('--q-font',f+'px');box.style.setProperty('--a-font',ans+'px');while(box.scrollHeight>box.clientHeight+2&&(f>21||ans>18)){f=Math.max(21,f-2);ans=Math.max(18,ans-2);box.style.setProperty('--q-font',f+'px');box.style.setProperty('--a-font',ans+'px')}}
 }
 // Fit the actual available rectangle; no fixed-height track or nested scroll for lanes.
 adapt();if(typeof ResizeObserver!=='undefined'){raceStageObserver=new ResizeObserver(adapt);let target=document.querySelector('.stage-center');if(target)raceStageObserver.observe(target)}
 RaceView.animate();RaceView.updateVoiceStatus();if(answering)RaceClock.render(race);
 if($('nextRacer'))$('nextRacer').disabled=running||countdown||!eligible.length;
 on('screenMode',()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>toast('Hãy nhấn F11 để bật toàn màn hình trình duyệt.'))});
 on('showRank',()=>{$('rankDialog')?.showModal()});on('closeRank',()=>{$('rankDialog')?.close()});
 on('toggleProjection',()=>{race.projecting=!race.projecting;showRace()});
 on('allowBrowserVoice',()=>{race.allowBrowserVoice=$('allowBrowserVoice').checked},'change');
 on('stageVoice',()=>{Store.change(s=>s.settings.voice=$('stageVoice').checked);if($('voice'))$('voice').textContent='MC: '+(S().settings.voice?'Bật':'Tắt');if(!S().settings.voice){if(race.phase==='countdown')race.startGate?.fallback();else {RaceView.cancelSpeech();if(answering)RaceClock.cancelRead(race)}}},'change');
 on('stageSound',()=>Store.change(s=>s.settings.sound=$('stageSound').checked),'change');
 on('stageMusic',()=>{Store.change(s=>s.settings.raceMusic=$('stageMusic').checked);if(race.phase==='running'&&S().settings.raceMusic)RaceView.musicStart(race.adventureLevel);else RaceView.musicStop()},'change');
 on('stageComment',()=>Store.change(s=>s.settings.raceCommentary=$('stageComment').checked),'change');
 on('stageTimer',()=>Store.change(s=>s.settings.raceTimer=$('stageTimer').checked),'change');
 on('stageMCQ',()=>Store.change(s=>s.settings.timerMCQ=+$('stageMCQ').value),'change');
 on('stageEssay',()=>Store.change(s=>s.settings.timerEssay=+$('stageEssay').value),'change');
 on('clockToggle',()=>{RaceView.unlock();let off=race.clock?.snap().state==='off';if(off){RaceView.cancelSpeech();RaceClock.setup(race,q,true);RaceClock.read(race,q,questionState.optionOrders[questionState.order[questionState.position]])}else{RaceClock.stop(race);race.clock=RaceClock.create(1);race.clock.disable()}RaceClock.render(race)});
 on('clockPause',()=>{if(race.clockReading)return toast('MC đang đọc, vui lòng chờ.');RaceView.unlock();if(race.clock?.snap().state==='running')race.clock.pause();else{race.clock?.start();if(!race.clockInterval)race.clockInterval=setInterval(()=>RaceClock.tick(race),100)}RaceClock.render(race)});

 on('testRaceMC',()=>{if(['countdown','answer'].includes(race.phase))return toast('Hãy thử MC trước khi đua hoặc sau lượt trả lời.');RaceView.unlock();if(!RaceView.announce('test'))toast(RaceView.voiceStatus())});on('testRaceSound',()=>RaceView.beep('start'));
 on('newRace',()=>{if(confirm('Kết thúc cuộc đua? Điểm danh và các lượt đánh giá đã ghi vẫn được giữ.')){clearTimeout(race.frameTimer);race.startGate?.cancel();raceStageObserver?.disconnect();RaceClock.stop(race);RaceView.musicStop();RaceView.cancelSpeech();if(S().settings.voice)RaceView.announce('end');race=null;racePage()}});
 on('cancelStart',()=>{race.startGate?.cancel();race.phase='ready';race.positions={};race.notice='Đã hủy xuất phát. Có thể bắt đầu lại.';showRace()});
 on('revealQuestion',()=>revealRaceQuestion(race));on('continueRace',()=>returnRaceBoard(race));
 on('nextRacer',()=>{
  if(race.phase!=='ready')return;
  let selection=RaceView.sprintPool(eligible,race.served,race.lastServed),pool=selection.pool;if(selection.reset)race.served=[];
  C.check(pool.length,'Không còn tay đua đủ điều kiện.');
  let current=race;let event=RaceView.stagePool(qs,racers,shared,pool,current.adventureMode);pool=event.pool;current.adventureLevel=event.level;current.phase='countdown';current.sprintPool=pool;current.positions={};current.lastAssessment=null;current.notice='Đang chờ hiệu lệnh…';
  RaceView.unlock();let run=null,start=0,lastLeader=-1,lastStatus=0,lastComment=0,saidFinal=false;showRace();
  current.startGate=RaceView.startGate({
   useVoice:S().settings.voice,
   onStatus(text){if(race!==current||current.phase!=='countdown')return;current.notice=text;if(page==='race'&&$('sprintStatus'))$('sprintStatus').textContent=text},
   onGo(){if(race!==current||current.phase!=='countdown')return;current.phase='running';current.round++;current.notice='Xuất phát!';run=RaceView.makeSprint(pool);start=performance.now();if(page==='race'){showRace();if(S().settings.sound)RaceView.beep('start');if(S().settings.raceMusic!==false)RaceView.musicStart(race.adventureLevel)}requestAnimationFrame(tick)}
  });
  function tick(now){
   if(race!==current||current.phase!=='running')return;
   let frame=RaceView.sprintFrame(run,now-start);current.positions=frame.positions;
   if(page==='race') {let lead=run.indices.reduce((best,i)=>frame.positions[i]>frame.positions[best]?i:best,run.indices[0]);
    document.querySelectorAll('[data-lane-index]').forEach(l=>{let i=+l.dataset.laneIndex,el=l.querySelector('.rider');if(el){let v=frame.positions[i]??0;el.style.setProperty('--progress',v);el.dataset.target=v}l.classList.toggle('project-lead',i===lead)});
    if(frame.winner===null&&S().settings.voice&&S().settings.raceCommentary!==false&&now-start>2700&&now-start-lastComment>3000){
      let kind=frame.positions[lead]>.76&&!saidFinal?'final':lastComment===0||lead!==lastLeader?'lead':'mid';
      if(RaceView.commentate(kind,racers[lead].name)){lastComment=now-start;if(kind==='final')saidFinal=true}
    }
    if(lead!==lastLeader||now-lastStatus>500){lastLeader=lead;lastStatus=now;if($('sprintStatus'))$('sprintStatus').textContent='Dẫn đầu: '+racers[lead].name+' · '+Math.floor((now-start)/1000)+' giây'}
   }
   if(frame.winner===null){requestAnimationFrame(tick);return}
   RaceView.musicStop();current.active=frame.winner;current.phase='winner';current.notice=racers[current.active].name+' đã cán đích đầu tiên!';
   if(page==='race'){showRace();if(S().settings.sound)RaceView.beep('finish');if(S().settings.voice)RaceView.announce('winner',racers[current.active].name)}
   current.frameTimer=setTimeout(()=>revealRaceQuestion(current),3600);
  }
 });
 on('skipSprint',()=>{RaceClock.stop(race);RaceView.musicStop();race.phase='ready';race.positions={};race.notice='Đã hủy lượt, chưa ghi đánh giá. Có thể xuất phát lại.';RaceView.cancelSpeech();showRace()});
 function judge(v,source='auto'){
  C.check(race.phase==='answer'&&race.active===active,'Chỉ tay đua cán đích đầu tiên được trả lời.');
  if(v==='unknown'){$('teacherKey').innerHTML=notice('Chưa đủ căn cứ. GV đọc câu trả lời và xác nhận Đạt / Chưa đạt; chưa ghi mức đánh giá.','warning');return}
  let respondent=$('respondent').value,rating=$('answerRating').value,comment=$('answerComment').value,competency=$('answerCriterion').value;
  C.check(respondent&&available.some(p=>p.id===respondent),'Chọn đúng học sinh trực tiếp trả lời có mặt.');
  let next=C.clone(rs),nextShared=shared?C.clone(shared):null;if(shared){C.classroomStep(nextShared,qs,v);if(v==='pass')next.position++;else next.wrong++}else C.step(next,qs,v);let recorded;
  Store.change(s=>{
   recorded=SCH.recordAnswer(s,{attendanceId:race.attendanceId,studentId:respondent,q,result:v,competency,rating,comment,raceId:race.id,team:mode==='team'?r.name:'',source:(rating||comment)?'teacher':source});
   if(next.finished&&!r.saved)s.history.push({id:C.id('result'),name:r.name,mode,title:qs[0].lessonTitle||'Ôn tập',count:qs.length,attempt:next.attempt,wrong:next.wrong,seconds:Math.round((next.completedAt-next.startedAt)/1000),date:new Date().toISOString(),classId:race.cls,raceId:race.id})
  });
  if(v==='pass'){r.adventureCorrect??={NB:[],TH:[],VD:[]};let set=r.adventureCorrect[q.level];let key=q.ref||q.id;if(!set.includes(key))set.push(key)}
  RaceClock.stop(race);RaceView.cancelSpeech();race.lastAssessment=recorded;r.state=next;if(next.finished)r.saved=true;race.served.push(active);race.lastServed=active;if(shared&&mode==='team'){race.respondentsServed.push(respondent);if(validMembers.every(p=>race.respondentsServed.includes(p.id))){race.respondentsServed=[];race.served=[]}}if(nextShared)race.lessonState=nextShared;race.lastResult=v;race.phase='result';race.notice=nextShared?(nextShared.finished?'Đã hoàn thành '+qs.length+' câu!':(v==='pass'?'Trả lời đúng. ':'Chưa chính xác. ')+'Chuyển câu tiếp theo, không lặp câu.'):v==='pass'?(next.finished?r.name+' đã hoàn thành tất cả câu hỏi!':r.name+' trả lời đúng, đã tiến một chặng kiến thức.'):'Chưa chính xác. '+r.name+' làm lại từ câu đầu, câu hỏi đã xáo trộn theo thứ tự đã chọn.';let event=v==='pass'?(next.finished?'finish':'pass'):'fail';if(S().settings.sound)RaceView.beep(event);if(S().settings.voice)RaceView.announce(event,r.name);let current=race;showRace();current.frameTimer=setTimeout(()=>returnRaceBoard(current),3400)
 }
 bind('[data-option]',b=>judge(C.evaluate(q,b.dataset.option)));on('essaySubmit',()=>judge(C.evaluate(q,$('essay').value)));on('pass',()=>judge('pass','teacher'));on('fail',()=>judge('fail','teacher'));on('readQ',()=>{if(!RaceClock.read(race,q,questionState.optionOrders[questionState.order[questionState.position]],true))toast('Chưa có giọng Việt phù hợp. Bấm Thử MC hoặc bật tùy chọn giọng trình duyệt.')});on('teacherAnswer',()=>{let d=$('teacherAnswerDialog');if(d&&!d.open){race.resumeAfterDialog=race.clock?.snap().state==='running';if(race.resumeAfterDialog)race.clock.pause();RaceClock.render(race);if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');$('closeTeacherAnswerTop')?.focus()}});let closeAnswer=()=>{let d=$('teacherAnswerDialog');if(d?.open){if(typeof d.close==='function')d.close();else {d.removeAttribute('open');resumeAfterAnswer()}}$('teacherAnswer')?.focus()};function resumeAfterAnswer(){if(race?.phase==='answer'&&race.resumeAfterDialog){race.resumeAfterDialog=false;race.clock?.start();RaceClock.render(race)}}$('teacherAnswerDialog')?.addEventListener('close',resumeAfterAnswer);on('closeTeacherAnswer',closeAnswer);on('closeTeacherAnswerTop',closeAnswer)
}
/* Period assessment: evidence list, final scores, editable draft and confirmed subject ratings. */
function assessmentPage(){
 let cls=classOptions(),today=SCH.localDate(),p=assessmentSelection||{year:yearNow(),cls:firstClass(),subject:'Tin học',period:'CK1',from:startYearDate(yearNow(),1),to:today,studentId:''};
 if(!cls.includes(p.cls))p.cls=firstClass();p.year=yearNow();assessmentSelection=p;
 html(head('Đánh giá học sinh theo môn học','Minh chứng từng lượt trả lời, nhập điểm định kỳ và tổng hợp nhận xét T/H/C theo kỳ.')+
 (!cls.length?notice('Chưa có lớp 3–5. Nhập danh sách trong Quản lý lớp học.','warning')+row(btn('dgRoster','Mở quản lý lớp')):'')+
 '<section class="panel"><div class="formgrid">'+sel('Lớp','dgClass',cls,p.cls)+sel('Môn học','dgSubject',C.subjects,p.subject)+sel('Kỳ đánh giá','dgPeriod',Object.entries(SCH.periods).map(([k,v])=>[k,v.label]),p.period)+field('Từ ngày','dgFrom',p.from,'date')+field('Ngày chốt minh chứng','dgTo',p.to,'date','max="'+today+'"')+'</div>'+
 row(btn('dgLoad','Áp dụng phạm vi')+btn('dgEvidence','Minh chứng từng lượt',assessmentTab==='evidence'?'':'secondary')+btn('dgPeriodView','Tổng hợp kỳ / điểm',assessmentTab==='period'?'':'secondary'))+notice('T/H/C của môn học: Hoàn thành tốt / Hoàn thành / Chưa hoàn thành. T: thực hiện tốt yêu cầu học tập, thường xuyên có biểu hiện năng lực phù hợp; H: thực hiện được yêu cầu học tập, có biểu hiện năng lực phù hợp; C: chưa thực hiện được một số yêu cầu học tập hoặc chưa có biểu hiện năng lực phù hợp. Điểm và minh chứng gần nhất chỉ là gợi ý; GV đối chiếu cả quá trình trước khi xác nhận.')+'</section><div id="dgContent"></div>');
 function read(){let result={year:yearNow(),cls:$('dgClass').value,subject:$('dgSubject').value,period:$('dgPeriod').value,from:$('dgFrom').value,to:$('dgTo').value};SCH.reportScope(result);return result}
 function reload(tab=assessmentTab){C.check($('dgClass').value,'Chọn lớp.');assessmentSelection={...read(),studentId:assessmentSelection.studentId||''};assessmentTab=tab;assessmentDraft=null;assessmentPage()}
 on('dgRoster',()=>go('roster'));on('dgLoad',()=>reload());on('dgEvidence',()=>reload('evidence'));on('dgPeriodView',()=>reload('period'));
 on('dgPeriod',()=>{$('dgFrom').value=startYearDate(yearNow(),SCH.periods[$('dgPeriod').value].semester);$('dgTo').value=today;},'change');
 for(let f of ['dgClass','dgSubject','dgFrom','dgTo','dgPeriod'])on(f,()=>{$('dgContent').innerHTML=notice('Phạm vi đã thay đổi. Nhấn Áp dụng phạm vi để tránh lưu nhầm lớp, môn, kỳ.','warning')},'change');
 // Both period and evidence tabs only use applied scope.
 if(!p.cls)return;
 try{SCH.reportScope(p);if(assessmentTab==='evidence')evidenceScreen(p);else periodScreen(p)}catch(e){$('dgContent').innerHTML=notice(e.message,'warning')}
}
function evidenceScreen(sc){
 let sem=SCH.periods[sc.period].semester,all=SCH.assessmentList(S(),{...sc,semester:sem}),studentChoices=[['','Tất cả học sinh'],...SCH.students(S(),sc.cls,true).map(p=>[p.id,SCH.display(S(),sc.cls,p)+(p.active?'':' (đã lưu trữ)')])],filter=studentChoices.some(([id])=>id===assessmentSelection.studentId)?assessmentSelection.studentId:'',ev=all.filter(e=>!filter||e.studentId===filter);
 $('dgContent').innerHTML='<section class="panel"><h2>Minh chứng từng lượt trả lời</h2>'+sel('Học sinh','evidenceStudent',studentChoices,filter)+row(btn('evidenceExport','Xuất Excel minh chứng','secondary'))+
 '<p>'+ev.length+' lượt ghi nhận'+(ev.length>150?' · Hiển thị 150 lượt gần nhất, Excel có đầy đủ.':'')+'</p>'+
 (ev.length?'<div class="scroll"><table class="school-table"><thead><tr><th>Học sinh / thời điểm</th><th>Bài học / minh chứng</th><th>Mức và nhận xét</th><th></th></tr></thead><tbody>'+ev.slice(0,150).map(e=>'<tr><td><strong>'+E(SCH.display(S(),sc.cls,SCH.findStudent(S(),sc.cls,e.studentId)||{id:e.studentId,name:e.name}))+'</strong><br><small>'+E(e.date)+' · '+E(new Date(e.recordedAt).toLocaleTimeString('vi-VN'))+(e.team?' · '+E(e.team):'')+'</small></td><td><strong>'+E(e.lesson||'Bài học')+'</strong><p>'+E(e.question)+'</p><small>'+E(e.learningOutcome||e.knowledgePoint||'YCCĐ chưa gắn')+' · '+E(SCH.criteria[e.subject].find(k=>k.id===e.competency)?.label||'Chưa chọn thành phần năng lực')+'</small></td><td>'+levelBadge(e.rating)+'<p>'+E(e.comment)+'</p><small>'+ (e.teacherReviewed?'GV đã rà soát':'Gợi ý tự động')+'</small></td><td><button class="secondary" data-evidence="'+E(e.id)+'">Rà soát</button></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Chưa có lượt trả lời nào trong phạm vi này. Chơi đường đua sau điểm danh để tạo minh chứng.</div>')+'<div id="evidenceEditor"></div></section>';
 on('evidenceStudent',()=>{assessmentSelection.studentId=$('evidenceStudent').value;evidenceScreen(sc)},'change');
 bind('[data-evidence]',b=>{let e=ev.find(x=>x.id===b.dataset.evidence);$('evidenceEditor').innerHTML='<div class="panel evidence-edit"><h3>Rà soát minh chứng – '+E(e.name)+'</h3><p>'+E(e.question)+'</p><div class="formgrid">'+sel('Thành phần năng lực','evCriterion',[['','Chưa gắn'],...SCH.criteria[e.subject].map(x=>[x.id,x.label])],e.competency)+sel('Mức minh chứng','evRating',Object.entries(SCH.levels),e.rating)+'</div><label class="field">Nhận xét<textarea id="evComment" rows="3" maxlength="2500">'+E(e.comment)+'</textarea></label>'+row(btn('evSave','Lưu nhận xét GV')+btn('evCancel','Đóng','secondary'))+'</div>';on('evSave',()=>{Store.change(s=>SCH.editAssessment(s,e.id,{rating:$('evRating').value,comment:$('evComment').value,competency:$('evCriterion').value}));assessmentDraft=null;evidenceScreen(sc);toast('Đã lưu minh chứng được giáo viên rà soát.')});on('evCancel',()=>$('evidenceEditor').innerHTML='');$('evidenceEditor').scrollIntoView({behavior:'smooth'})});
 on('evidenceExport',()=>{let rows=[['Lớp','Mã học sinh','Họ tên','Môn','Học kỳ','Ngày','Thời điểm ghi','Bài học','Câu hỏi','YCCĐ','Năng lực','Kết quả','Mức minh chứng','Nhận xét','Rà soát'],...ev.map(e=>[e.cls,e.studentId,e.name,e.subject,e.semester,e.date,e.recordedAt,e.lesson||'',e.question||'',e.learningOutcome||e.knowledgePoint||'',SCH.criteria[e.subject].find(k=>k.id===e.competency)?.label||'',e.result==='pass'?'Đạt câu hỏi':'Chưa đạt câu hỏi',e.rating,e.comment,e.teacherReviewed?'Đã rà soát':'Gợi ý'])];dl('MINH_CHUNG_'+sc.cls+'_'+sc.period+'.xlsx',DTTReportXlsx.buildSheets([['Minh chung',rows]]),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')})
}
function commentChoices(sc,level){
 let items=CommentBank.list(sc,level);
 return '<option value="">'+(items.length?'Chọn mẫu theo mức '+E(level):'Chọn mức T/H/C trước')+'</option>'+items.map(m=>'<option value="'+E(m.id)+'">'+E(m.topic)+'</option>').join('');
}
function commentBankView(sc){
 const levels=Object.entries(SCH.levels);
 return '<details class="comment-library"><summary>Ngân hàng nhận xét mẫu – '+E(sc.subject)+' lớp '+SCH.gradeOf(sc.cls)+' · '+E(SCH.periods[sc.period].label)+' (15 mẫu)</summary><p class="muted">Mỗi mức có một nhận xét tổng hợp và bốn mẫu theo nội dung môn học. Chỉ chọn nội dung đã dạy và đã có minh chứng. Không tự quy kết thành tích hay hạn chế theo điểm số.</p><div class="comment-library-grid">'+levels.map(([key,label])=>'<div><h3>'+levelBadge(key)+'</h3>'+CommentBank.list(sc,key).map(m=>'<div class="comment-sample"><strong>'+E(m.topic)+'</strong><p>'+E(m.text)+'</p></div>').join('')+'</div>').join('')+'</div></details>';
}
function commentPicker(sc,r,i){
 return '<div class="comment-picker"><label class="field">Nhận xét mẫu<select aria-label="Chọn nhận xét mẫu '+E(r.name)+'" data-comment-choice="'+i+'">'+commentChoices(sc,r.rating)+'</select></label><p class="comment-preview" data-comment-preview="'+i+'" hidden></p><button class="secondary" type="button" data-comment-apply="'+i+'" disabled>Dùng mẫu</button>'+ (r.latest?'<button class="secondary" type="button" data-comment-evidence="'+i+'">Ghép minh chứng gần nhất</button>':'')+'</div>';
}
function periodScreen(sc){
 let per=SCH.periods[sc.period],key=SCH.scopeKey(sc.year,sc.cls,sc.subject,sc.period),saved=S().periodReports.find(r=>r.key===key),roster=SCH.students(S(),sc.cls);
 let previous=assessmentDraft?.key===key?assessmentDraft:saved;
 assessmentDraft=SCH.refreshReport(S(),sc,previous);
 let d=assessmentDraft,confirmed=d.rows.filter(r=>r.confirmed).length,updates=d.rows.filter(r=>r.reviewUpdate).length,storedOutdated=!!saved&&(saved.from!==sc.from||saved.to!==sc.to||SCH.reportDrift(S(),saved));
 let scoreArea=per.final?'<section class="panel"><h2>1. Nhập điểm kiểm tra '+E(per.label.toLowerCase())+'</h2>'+notice('Chỉ nhập điểm nguyên 0–10, để trống nếu chưa có. Ngưỡng T/H/C bên dưới là cấu hình tham khảo của giáo viên, không phải tỷ lệ hay quy tắc bắt buộc của Bộ GD&ĐT. Điểm không tự quyết định mức môn học.')+
 '<div class="formgrid">'+field('Ngưỡng đề xuất T','scoreT',S().schoolSettings.excellent,'number','min=2 max=10 step=1')+field('Ngưỡng đề xuất H','scoreH',S().schoolSettings.pass,'number','min=1 max=9 step=1')+'</div>'+
 '<div class="scroll"><table class="school-table"><thead><tr><th>STT</th><th>Học sinh</th><th>Điểm / 10</th><th>Gợi ý theo điểm</th></tr></thead><tbody>'+roster.map((p,i)=>{let val=SCH.scoreFor(S(),sc,p.id)?.score;return '<tr><td>'+(i+1)+'</td><td>'+E(SCH.display(S(),sc.cls,p))+'</td><td><input class="score-input" type="number" min="0" max="10" step="1" aria-label="Điểm '+E(p.name)+'" data-score-id="'+E(p.id)+'" value="'+(val??'')+'"></td><td data-score-output="'+E(p.id)+'">'+levelBadge(SCH.scoreSuggestion(val,S().schoolSettings))+'</td></tr>'}).join('')+'</tbody></table></div>'+row(btn('scoreSave','Lưu điểm và tự cập nhật nhận xét'))+'</section>':'';
 $('dgContent').innerHTML=scoreArea+'<section class="panel"><div class="row between"><h2>'+(per.final?'2. ':'')+'Nhận xét và mức hoàn thành môn học</h2><span class="badge" id="confirmedCount">'+confirmed+'/'+d.rows.length+' đã đánh dấu rà soát</span></div>'+
 notice('Nhận xét dự thảo được điền tự động từ lượt đánh giá gần nhất trong đúng lớp, môn, học kỳ và khoảng ngày. '+(per.final?'Sau khi lưu điểm, hệ thống tự ghép điểm kiểm tra và đề xuất T/H/C theo ngưỡng. ': '')+'Không cần chọn mẫu thủ công. Các lượt cũ vẫn lưu; GV rà soát và xác nhận.')+
 (updates?notice(updates+' học sinh có dữ liệu/phạm vi mới và cần rà soát lại. Gợi ý tự động đã cập nhật; nhận xét do GV biên tập vẫn được giữ, có thể chọn sử dụng gợi ý mới.','warning'):'')+
 (storedOutdated?notice('Bản kỳ đã lưu chưa được thay thế. Lưu bản tổng hợp mới sau khi rà soát để xuất Excel.','warning'):'')+
 row(btn('reportRefresh','Làm mới nhận xét tự động','secondary')+btn('reportSave','Lưu bản tổng hợp')+btn('reportConfirmAll','Xác nhận tất cả','secondary')+btn('reportXlsx','Xuất Excel sổ đánh giá','secondary'))+
 commentBankView(sc)+'<div class="comment-bulk"><div><strong>Điền nhận xét mẫu theo mức đã chọn</strong><p class="muted">Chỉ áp dụng mẫu tổng hợp, bỏ qua học sinh chưa chọn mức hoặc đã xác nhận. Nội dung minh chứng và điểm không bị sửa.</p></div><div class="row">'+sel('Cách áp dụng','commentBulkMode',[['empty','Chỉ điền ô nhận xét trống'],['draft','Thay nhận xét dự thảo chưa xác nhận']],'draft')+btn('commentBulk','Điền mẫu cho cả lớp','secondary')+'</div></div>'+

 '<div class="scroll"><table class="school-table report-table"><thead><tr><th>Học sinh</th><th>Minh chứng gần nhất</th>'+(per.final?'<th>Điểm / gợi ý</th>':'')+'<th>Nhận xét và mức môn học</th><th>GV xác nhận</th></tr></thead><tbody>'+d.rows.map((r,i)=>'<tr><td><strong>'+E(SCH.display(S(),sc.cls,SCH.findStudent(S(),sc.cls,r.studentId)||{id:r.studentId,name:r.name}))+'</strong><br><small>'+r.eventCount+' lượt · '+(r.passCount??0)+' đạt / '+(r.failCount??0)+' chưa đạt</small></td>'+
 '<td>'+(r.latest?levelBadge(r.latest.rating)+'<br><small>'+E(r.latest.date)+' · '+E(r.latest.lesson||'')+'</small><p>'+E(r.latest.comment)+'</p><small>'+E(SCH.criteria[sc.subject].find(c=>c.id===r.latest.competency)?.label||'Chưa gắn thành phần năng lực')+'</small>':'<span class="badge">Chưa có minh chứng</span>')+'</td>'+
 (per.final?'<td><strong>'+(r.score===null?'—':r.score+'/10')+'</strong><br>'+levelBadge(r.scoreLevel)+(r.conflict?'<small class="assessment-warning">Lệch minh chứng gần nhất</small>':'')+'</td>':'')+
 '<td><select aria-label="Mức môn học '+E(r.name)+'" data-report-level="'+i+'"><option value="">Chưa đủ căn cứ</option>'+Object.entries(SCH.levels).map(([k,v])=>'<option value="'+k+'" '+(k===r.rating?'selected':'')+'>'+k+' – '+E(v)+'</option>').join('')+'</select><div class="auto-comment"><strong>Gợi ý tự động '+(r.autoRating?E(r.autoRating):'– chưa đủ dữ liệu')+'</strong><p>'+E(r.autoComment||'Chưa có minh chứng hoặc điểm phù hợp. Không tự xếp mức C.')+'</p><button class="secondary" type="button" data-auto-apply="'+i+'" '+(!r.autoComment?'disabled':'')+'>Dùng nhận xét tự động</button>'+(r.reviewUpdate?'<small class="assessment-warning">Cần rà soát do dữ liệu thay đổi.</small>':'')+'</div>'+commentPicker(sc,r,i)+'<textarea aria-label="Nhận xét '+E(r.name)+'" data-report-note="'+i+'" rows="4" maxlength="3500" placeholder="Nhận xét môn học...">'+E(r.comment)+'</textarea><label class="field">Căn cứ khác / giải trình<textarea data-report-other="'+i+'" rows="2" maxlength="1500" placeholder="Bài thực hành, quan sát, trường hợp lệch điểm...">'+E(r.otherEvidence)+'</textarea></label></td><td><label class="checkitem"><input type="checkbox" data-report-confirm="'+i+'" '+(r.confirmed?'checked':'')+'> Đã rà soát</label>'+'<div data-row-confirm-state="'+i+'">'+(r.confirmed?levelBadge(r.rating):'<span class="badge">Dự thảo</span>')+'</div></td></tr>').join('')+'</tbody></table></div></section>';
 if(per.final){
  function thresholds(){return SCH.validateThresholds({excellent:+$('scoreT').value,pass:+$('scoreH').value})}
  function previewScores(){try{let t=thresholds();document.querySelectorAll('[data-score-id]').forEach(x=>{let val=x.value.trim()===''?null:Number(x.value),target=[...document.querySelectorAll('[data-score-output]')].find(z=>z.dataset.scoreOutput===x.dataset.scoreId);target.innerHTML=val!==null&&!SCH.validScore(val)?'<span class="assessment-warning">Điểm không hợp lệ</span>':levelBadge(SCH.scoreSuggestion(val,t))})}catch(e){toast(e.message)}}
  document.querySelectorAll('[data-score-id],#scoreT,#scoreH').forEach(el=>el.addEventListener('input',previewScores));
  on('scoreSave',()=>{let t=thresholds(),points=Object.fromEntries([...document.querySelectorAll('[data-score-id]')].map(x=>[x.dataset.scoreId,x.value.trim()===''?null:Number(x.value)]));let current={...d,rows:readRows()};Store.change(s=>{s.schoolSettings=t;SCH.writeScores(s,sc,points)});assessmentDraft=SCH.refreshReport(S(),sc,current);periodScreen(sc);toast('Đã lưu điểm và cập nhật nhận xét tự động. Nhận xét GV sửa được giữ để rà soát.')})
 }
 function readRows(){return d.rows.map((r,i)=>{let comment=document.querySelector('[data-report-note="'+i+'"]').value;return {...r,comment,autoBaseline:comment===r.autoComment?r.autoComment:r.autoBaseline,rating:document.querySelector('[data-report-level="'+i+'"]').value,otherEvidence:document.querySelector('[data-report-other="'+i+'"]').value,confirmed:document.querySelector('[data-report-confirm="'+i+'"]').checked}})}
 const rowEl=(name,i)=>document.querySelector('[data-'+name+'="'+i+'"]');
 function reviewState(){
  let n=0;
  for(let i=0;i<d.rows.length;i++){
   const checked=rowEl('report-confirm',i).checked,level=rowEl('report-level',i).value;
   if(checked)n++;
   rowEl('row-confirm-state',i).innerHTML=checked?levelBadge(level):'<span class="badge">Dự thảo</span>';
  }
  $('confirmedCount').textContent=n+'/'+d.rows.length+' đã đánh dấu rà soát';
 }
 function invalidate(i){rowEl('report-confirm',i).checked=false;reviewState()}
 function updatePicker(i,reset=false){
  let level=rowEl('report-level',i).value,pick=rowEl('comment-choice',i),preview=rowEl('comment-preview',i);
  if(reset){pick.innerHTML=commentChoices(sc,level);pick.value=''}
  pick.disabled=!level;
  let sample=CommentBank.get(sc,level,pick.value);
  preview.hidden=!sample;preview.textContent=sample?.text||'';
  rowEl('comment-apply',i).disabled=!sample;
 }
 for(let [i,r] of d.rows.entries()){
  updatePicker(i);
  rowEl('report-level',i).addEventListener('change',()=>{invalidate(i);updatePicker(i,true)});
  rowEl('report-note',i).addEventListener('input',()=>invalidate(i));
  rowEl('report-other',i).addEventListener('input',()=>invalidate(i));
  rowEl('report-confirm',i).addEventListener('change',reviewState);
  rowEl('comment-choice',i).addEventListener('change',()=>updatePicker(i));
  rowEl('auto-apply',i).addEventListener('click',attempt(()=>{
   C.check(r.autoComment,'Chưa có dữ liệu để tạo nhận xét.');
   let note=rowEl('report-note',i),rating=rowEl('report-level',i);
   if((note.value.trim()!==r.autoComment||rating.value!==r.autoRating||rowEl('report-confirm',i).checked)&&!confirm('Dùng nhận xét và mức gợi ý mới nhất từ minh chứng/điểm? Nhận xét và mức đang chọn sẽ được thay trong bản dự thảo.'))return;
   note.value=r.autoComment;rating.value=r.autoRating;invalidate(i);updatePicker(i,true);toast('Đã áp dụng gợi ý tự động. Rà soát trước khi xác nhận.');
  }));

  rowEl('comment-apply',i).addEventListener('click',attempt(()=>{
   let sample=CommentBank.get(sc,rowEl('report-level',i).value,rowEl('comment-choice',i).value);
   C.check(sample,'Chọn mẫu phù hợp với mức đánh giá trước.');
   let note=rowEl('report-note',i),wasConfirmed=rowEl('report-confirm',i).checked;
   if(wasConfirmed&&!confirm('Thay nhận xét của học sinh đã xác nhận? Em sẽ chuyển về trạng thái dự thảo để rà soát lại.'))return;
   if(note.value.trim()&&note.value!==sample.text&&!wasConfirmed&&!confirm('Thay nội dung nhận xét hiện tại bằng mẫu đã chọn?'))return;
   note.value=sample.text;invalidate(i);toast('Đã áp dụng mẫu. Có thể chỉnh nội dung trước khi lưu.');
  }));
  const evidenceButton=rowEl('comment-evidence',i);
  if(evidenceButton)evidenceButton.addEventListener('click',attempt(()=>{
   let note=rowEl('report-note',i),evidence=r.latest?.comment||'';
   C.check(evidence,'Chưa có nhận xét gần nhất.');
   if(note.value.includes(evidence)){toast('Nhận xét đã có nội dung minh chứng gần nhất.');return}
   C.check(note.value.length+evidence.length<3460,'Nhận xét quá dài để ghép thêm.');
   if(rowEl('report-confirm',i).checked&&!confirm('Ghép minh chứng và chuyển nhận xét về dự thảo?'))return;
   note.value=(note.value.trim()?note.value.trim()+'\n':'')+'Minh chứng gần nhất: '+evidence;
   invalidate(i);
  }));
 }
 on('commentBulk',()=>{
  const mode=$('commentBulkMode').value,plan=CommentBank.planBulk(sc,readRows(),mode);
  if(!plan.changes.length){toast('Không có dòng phù hợp. Bỏ qua '+plan.skipped.confirmed+' đã xác nhận, '+plan.skipped.missingLevel+' chưa chọn mức, '+plan.skipped.existing+' đã có nhận xét.');return}
  const replace=plan.changes.filter(x=>x.previous.trim()).length;
  if(!confirm('Điền '+plan.changes.length+' nhận xét mẫu tổng hợp theo mức đã chọn? '+(replace?'Có '+replace+' nhận xét dự thảo sẽ được thay thế. ':'')+'GV cần rà soát từng em trước khi xác nhận.'))return;
  for(let x of plan.changes){rowEl('report-note',x.index).value=x.comment;rowEl('report-confirm',x.index).checked=false}
  reviewState();toast('Đã điền '+plan.changes.length+' mẫu dự thảo; dữ liệu minh chứng, điểm và mức đã chọn giữ nguyên.');
 });
 on('reportRefresh',()=>{assessmentDraft=SCH.refreshReport(S(),sc,{...d,rows:readRows()});periodScreen(sc);toast('Đã làm mới nhận xét theo dữ liệu gần nhất; không ghi đè nhận xét GV hoặc bản đã lưu.')});
 function apply(all=false){C.check(!SCH.reportDrift(S(),d),'Bản tổng hợp đã cũ. Hãy cập nhật minh chứng mới nhất.');if(all&&!confirm('Xác nhận đã đối chiếu quá trình học tập, yêu cầu cần đạt, điểm kiểm tra (nếu có) và nhận xét của từng học sinh?'))return;
 if(saved?.rows.some(r=>r.confirmed)&&saved.id!==d.id&&!confirm('Thay thế bản kỳ đã lưu bằng phiên bản nhận xét mới?'))return;
 let rows=readRows();let next;Store.change(s=>{next=SCH.saveReport(s,d,rows,all)});assessmentDraft=C.clone(next);periodScreen(sc);toast(all?'Đã xác nhận bản tổng hợp.':'Đã lưu nhận xét và mức môn học.')}
 on('reportSave',()=>apply(false));on('reportConfirmAll',()=>apply(true));
 on('reportXlsx',()=>{
 let stored=S().periodReports.find(x=>x.key===key);C.check(stored&&stored.from===sc.from&&stored.to===sc.to,'Hãy lưu bản tổng hợp trước khi xuất.');C.check(!SCH.reportDrift(S(),stored),'Bản lưu đã cũ, cập nhật và rà soát trước khi xuất.');
 let summary=[['Năm học','Lớp','Môn','Kỳ','Từ ngày','Đến ngày','Mã học sinh','Họ tên','Số lượt','Số lượt đạt','Số lượt chưa đạt','Ngày gần nhất','Bài gần nhất','Nhận xét gần nhất','Mức minh chứng','Điểm định kỳ','Gợi ý theo điểm','Nhận xét tự động','Nhận xét tổng hợp','Căn cứ khác','Mức đề xuất','Mức đã xác nhận','Trạng thái'],...stored.rows.map(r=>[stored.year,stored.cls,stored.subject,SCH.periods[stored.period].label,stored.from,stored.to,r.studentId,r.name,r.eventCount,r.passCount??'',r.failCount??'',r.latest?.date||'',r.latest?.lesson||'',r.latest?.comment||'',r.latest?.rating||'',r.score??'',r.scoreLevel||'',r.autoComment||'',r.comment,r.otherEvidence,r.suggested,r.confirmed?r.rating:'',r.confirmed?'GV xác nhận':'DỰ THẢO – chưa xác nhận'])];
 let evidence=SCH.assessmentList(S(),{...stored,semester:SCH.periods[stored.period].semester}),ev=[['Họ tên','Mã HS','Ngày','Bài','YCCĐ','Thành phần năng lực','Mức minh chứng','Nhận xét','Trạng thái'],...evidence.map(e=>[e.name,e.studentId,e.date,e.lesson||'',e.learningOutcome||e.knowledgePoint||'',SCH.criteria[e.subject].find(a=>a.id===e.competency)?.label||'',e.rating,e.comment,e.teacherReviewed?'GV rà soát':'Gợi ý'])];
 dl('SO_DANH_GIA_'+sc.cls+'_'+sc.period+'_'+sc.subject.replace(/\s+/g,'_')+'.xlsx',DTTReportXlsx.buildSheets([['Tong hop',summary],['Minh chung',ev],['Cau hinh',[['Năm học',stored.year],['Ngưỡng T tham khảo',stored.thresholds.excellent],['Ngưỡng H tham khảo',stored.thresholds.pass],['Lưu ý','T/H/C là mức môn học do GV xác nhận; không quy đổi chính thức chỉ theo điểm.']]]]),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
 })
}

