/* Teacher-only authenticated reporting. No teacher credential or student list published. */
const ResultsTeacher=(()=>{
 function mount(a,app,{readOnly=false}={}){
  let old=document.getElementById('homeworkResults');if(old)old.remove();
  const box=document.createElement('section');box.className='panel';box.id='homeworkResults';app.append(box);
  const h=document.createElement('h2');h.textContent='Theo dõi lượt ôn tập tại nhà';box.append(h);
  const note=document.createElement('p');note.textContent='Một lượt bắt đầu = một phiên làm bài mới. Sai và phải quay lại vạch xuất phát được tính riêng là lượt thử lại. Tên, lớp do học sinh tự khai; điểm tiến độ = tỷ lệ số chặng đã qua × 10, không phải điểm kiểm tra chính thức; thời gian tính từ lúc bắt đầu (kể cả nghỉ).';box.append(note);
  if(!ResultsSync.configured){note.textContent+=' Máy chủ chưa cấu hình; chưa thể nhận tự động.';return}
  const controls=document.createElement('div'),status=document.createElement('p'),content=document.createElement('div');status.setAttribute('role','status');box.append(controls,status,content);
  const button=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.className='secondary';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status.textContent=e.message}finally{b.disabled=false}};controls.append(b);return b};
  let email=document.createElement('input'),password=document.createElement('input');email.type='email';email.placeholder='Email giáo viên';email.autocomplete='username';password.type='password';password.placeholder='Mật khẩu giáo viên';password.autocomplete='current-password';email.setAttribute('aria-label','Email giáo viên');password.setAttribute('aria-label','Mật khẩu giáo viên');
  if(!ResultsSync.loggedIn()){controls.append(email,password);button('Đăng nhập',async()=>{try{await ResultsSync.login(email.value.trim(),password.value);mount(a,app,{readOnly})}finally{password.value=''}});return}
  if(!readOnly){button('Bật nhận kết quả cho bài giao',async()=>{await ResultsSync.register(a);status.textContent='Đã đăng ký nhận kết quả cho phiên bản bài giao này.'});
  button('Ngừng nhận kết quả',async()=>{if(!confirm('Ngừng nhận kết quả cho bài giao này? Học sinh vẫn có thể ôn tập và tải phiếu.'))return;await ResultsSync.setEnabled(a,false);status.textContent='Đã ngừng nhận kết quả; dữ liệu cũ vẫn được giữ.'});
  button('Mở lại nhận kết quả',async()=>{await ResultsSync.setEnabled(a,true);status.textContent='Đã mở lại nhận kết quả.'});}
  let data=[];
  const td=(tr,value)=>{let cell=document.createElement('td');cell.textContent=String(value??'');tr.append(cell)};
  button('Cập nhật kết quả',async()=>{
   data=await ResultsSync.rows(a);content.replaceChildren();let grouped=new Map();
   for(let r of data){let k=r.student_class+'|'+r.student_name.normalize('NFC').toLocaleLowerCase('vi');let x=grouped.get(k)||{name:r.student_name,cls:r.student_class,started:0,done:0,full:0,retry:0,best:null,totalSeconds:0};x.started++;x.done+=Number(r.finished);x.full+=Number(r.finished&&['all','TRAIN'].includes(r.mode));x.retry+=r.wrong;x.totalSeconds+=Number(r.elapsed_seconds||0);if(['all','TRAIN'].includes(r.mode)&&r.progress_score!=null)x.best=Math.max(x.best??0,Number(r.progress_score));grouped.set(k,x)}
   let summary=document.createElement('p');summary.textContent=grouped.size+' học sinh tự khai · '+data.length+' lượt bắt đầu · '+data.filter(r=>r.finished).length+' lượt hoàn thành';content.append(summary);
   let table=document.createElement('table');table.className='school-table';let tr=document.createElement('tr');['Họ và tên','Lớp','Lượt làm','Hoàn thành','Hoàn thành cả bài','Thử lại do sai','Điểm tiến độ cả bài cao nhất /10','Tổng thời gian (phút)'].forEach(t=>td(tr,t));table.append(tr);
   for(let x of [...grouped.values()].sort((a,b)=>a.cls.localeCompare(b.cls,'vi')||a.name.localeCompare(b.name,'vi'))){let r=document.createElement('tr');[x.name,x.cls,x.started,x.done,x.full,x.retry,x.best===null?'–':x.best.toFixed(2),(x.totalSeconds/60).toFixed(1)].forEach(v=>td(r,v));table.append(r)}let wrap=document.createElement('div');wrap.className='scroll';wrap.append(table);content.append(wrap);status.textContent=data.length?'Đã nhận dữ liệu từ máy chủ.':'Chưa có lượt làm được máy chủ ghi nhận.'
  });
  button('Xuất CSV chi tiết',async()=>{if(!data.length)throw Error('Cập nhật kết quả trước.');const q=v=>{let s=String(v??'');if(/^[\s\uFEFF]*[=+@\-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};let cols=['student_name','student_class','run_id','mode','questions','position','attempts','wrong','finished','progress_score','elapsed_seconds','received_at','updated_at'];let csv='\ufeff'+[cols.map(q).join(','),...data.map(r=>cols.map(k=>q(r[k])).join(','))].join('\r\n');let u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));let l=document.createElement('a');l.href=u;l.download='KET_QUA_'+a.assignmentId+'.csv';l.click();setTimeout(()=>URL.revokeObjectURL(u),3000)});
  button('Đăng xuất',()=>{ResultsSync.logout();mount(a,app,{readOnly})})
 }
 return {mount}
})();
