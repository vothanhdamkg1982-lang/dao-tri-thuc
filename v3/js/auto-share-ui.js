/* Shared teacher panel for both legacy assignment and SMART approved exam. */
const AutoShareUI=(()=>{
 const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el};
 function mount(a,root){
  const panel=make('section');panel.className='panel';panel.id='autoShare';root.prepend(panel);
  const title=make('h2','Công bố & tạo link tự động'),status=make('p','Kiểm tra máy chủ…'),controls=make('div'),list=make('div');
  status.setAttribute('role','status');panel.append(title,make('p','Chỉ giao bài ôn tập: người có link có thể xem đáp án. Không đưa đề thi bảo mật hoặc thông tin học sinh lên máy chủ.'),status,controls,list);
  const btn=(area,label,fn)=>{let b=make('button',label);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status.textContent=e.message}finally{b.disabled=false}};area.append(b);return b};
  const input=(type,placeholder)=>{let i=make('input');i.type=type;i.placeholder=placeholder;i.setAttribute('aria-label',placeholder);return i};
  function qr(area,link){let c=make('canvas');c.className='qr';let q=new DTTQRCode(-1,1);q.addData(link);q.make();let n=q.getModuleCount(),z=5;c.width=c.height=(n+8)*z;let x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,c.width,c.height);x.fillStyle='black';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+4)*z,(i+4)*z,z,z);area.append(c)}
  async function render(){if(!panel.isConnected)return;controls.replaceChildren();list.replaceChildren();
   if(!await ResultsSync.shareReady()){status.textContent='AUTO SHARE chưa cài đặt trên máy chủ. Link cũ và công bố thủ công vẫn khả dụng.';return}
   if(!ResultsSync.loggedIn()){status.textContent='Đăng nhập tài khoản giáo viên hiện có để công bố.';let email=input('email','Email giáo viên'),pw=input('password','Mật khẩu giáo viên');email.autocomplete='username';pw.autocomplete='current-password';controls.append(email,pw);btn(controls,'Đăng nhập',async()=>{try{await ResultsSync.login(email.value.trim(),pw.value);await render()}finally{pw.value=''}});return}
   status.textContent='Sẵn sàng công bố; không cần GitHub.';let cl=input('text','Lớp, ví dụ '+a.grade+'A, '+a.grade+'B (trống = cả khối)'),ex=input('datetime-local','Hết hạn (không bắt buộc)');cl.id='shareClasses';ex.id='shareExpires';let label=make('label','Hết hạn (không bắt buộc)');label.append(ex);let cb=input('checkbox','Xác nhận đây là bài ôn tập');cb.id='shareConfirm';let ok=make('label',' Xác nhận đây là bài ôn tập, đáp án được phép chia sẻ');ok.prepend(cb);controls.append(cl,label,ok);
   let publish=btn(controls,'Công bố & tạo link',async()=>{DTT.check(cb.checked,'Cần xác nhận đây là bài ôn tập.');const classes=AutoShare.classes(cl.value,a.grade),expires=ex.value?new Date(ex.value).toISOString():null;await RaceView.checkMedia(a.questions);let r=AutoShare.verify(await ResultsSync.publishShare(a,classes,expires),a),fresh=AutoShare.verify(await ResultsSync.getShare(r.code),a);DTT.check(AutoShare.same(r,fresh),'Máy chủ trả dữ liệu khác.');await render();status.textContent='Đã công bố và xác minh link.'});publish.id='sharePublish';
   btn(controls,'Đăng xuất',()=>{ResultsSync.logout();return render()});
   const rows=await ResultsSync.listShares(a);for(const r of rows){let box=make('div');box.className='listitem';list.append(box);let inactive=!!r.revokedAt||(r.expiresAt&&Date.parse(r.expiresAt)<=Date.now());box.append(make('p',(inactive?'Đã thu hồi/hết hạn':'Đã công bố')+' · '+(r.classes.join(', ')||'Cả khối')+' · '+(r.expiresAt?new Date(r.expiresAt).toLocaleString('vi-VN'):'Không giới hạn')));
    if(!r.revokedAt){const revoke=btn(box,'Thu hồi link',async()=>{if(!confirm('Thu hồi link? Kết quả cũ vẫn giữ.'))return;await ResultsSync.revokeShare(r.code);DTT.check(await ResultsSync.getShare(r.code)===null,'Chưa xác minh thu hồi.');await render();status.textContent='Đã thu hồi và xác minh.'});revoke.dataset.shareRevoke=r.code}
    if(inactive)continue;
    let verified;try{verified=AutoShare.verify(await ResultsSync.getShare(r.code),a)}catch(e){box.append(make('p','Chưa xác minh: '+e.message));continue}
    const link=AutoShare.link(verified.code,new URL('./',location.href)),i=input('url','Link đã xác minh');i.value=link;i.readOnly=true;i.dataset.shareLink=r.code;box.append(i);
    const recheck=async()=>{AutoShare.verify(await ResultsSync.getShare(r.code),a);return link};
    btn(box,'Sao chép link',async()=>copy(await recheck()));btn(box,'Mở link',async()=>{await recheck();window.open(link,'_blank','noopener')});btn(box,'Tạo mã QR',async()=>{await recheck();qr(box,link)});btn(box,'Xem kết quả',()=>ResultsTeacher.mount(verified.assignment,root,{readOnly:true}));
   }
  }
  render().catch(e=>{status.textContent=e.message});
 }
 return {mount}
})();
