// Đảo Tri Thức – roster import patch (V2.0.1 / V2.1A)
function names(){return DTTAttendance.state(cfg.cls).eligible}function rosterPage(){screen='rosters';if(!DTTAttendance.roster(cfg.cls).length&&classKeys().length)cfg.cls=classKeys()[0];app.innerHTML=`<section class="panel"><div class="row between"><h2>👥 Quản lý danh sách học sinh</h2><button class="ghost" id="back">Trang chủ</button></div><p class="muted">Danh sách lưu riêng theo địa chỉ web, trình duyệt và thiết bị. Khi chuyển từ localhost sang GitHub Pages, hãy nhập lại JSON hoặc Excel. Không đưa tệp danh sách lên GitHub.</p><div class="roster-overview"><strong>${Object.keys(data.rosters).filter(k=>data.rosters[k].length).length} lớp · ${Object.values(data.rosters).reduce((n,a)=>n+a.length,0)} học sinh</strong><small class="muted">Có thể chơi ngay cả khi chưa có danh sách lớp.</small></div><div class="dtt-roster-editor"><div class="dtt-roster-classes"><h3>Danh sách lớp</h3><p class="muted">Chọn lớp để xem hoặc chỉnh sửa.</p><div class="row" style="margin:10px 0">${Object.keys(data.rosters).map(k=>`<button data-class="${esc(k)}" aria-pressed="${k===cfg.cls}">${esc(k)} (${data.rosters[k].length})</button>`).join('')}</div></div><div class="dtt-roster-fields"><h3>Thông tin lớp</h3><label>Tên lớp<input id="className" value="${esc(cfg.cls)}" placeholder="5B"></label><label>Họ và tên<textarea id="nameList" rows="11" placeholder="Nguyễn Văn A&#10;Trần Thị B">${esc(DTTAttendance.roster(cfg.cls).join('\n'))}</textarea></label><div class="row" style="margin-top:12px"><button class="primary" id="saveNames">Lưu danh sách</button><button id="importNames">Nhập TXT/CSV một cột</button><input type="file" id="nameFile" accept=".txt,.csv" hidden><button class="danger" id="deleteClass">Xóa danh sách lớp</button></div></div></div><div class="dtt-action-group"><h3>Nhập và xuất dữ liệu</h3><div class="row"><button id="importAllRosters" class="gold">📥 Nhập tất cả danh sách lớp (JSON)</button><input type="file" id="allRosterFile" accept=".json,application/json" hidden><button id="importExcel" class="gold">📗 Nhập Excel (.xlsx)</button><input type="file" id="excelFile" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden><a class="roster-download" href="templates/MAU_DANH_SACH_HOC_SINH.xlsx" download>⬇ Tải mẫu Excel</a><button id="exportRosters">Xuất riêng danh sách JSON</button><button id="backup">Xuất bản sao JSON</button></div><p class="muted">Lưu các tệp sao lưu riêng, không đưa danh sách học sinh lên GitHub.</p></div><p role="status" id="rosterStatus" class="muted" style="margin-top:10px"></p></section>`;$('back').onclick=home;app.querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>{cfg.cls=b.dataset.class;rosterPage()});$('className').onchange=e=>{$('nameList').value=(Object.hasOwn(data.rosters,e.target.value.trim())?data.rosters[e.target.value.trim()]:[]).join('\n')};$('saveNames').onclick=()=>{let c=$('className').value.trim(),a=$('nameList').value.split(/\r?\n/).map(n=>n.trim()).filter(Boolean);if(!c||!a.length)return alert('Nhập tên lớp và ít nhất một học sinh.');if(a.length>200)return alert('Tối đa 200 học sinh mỗi danh sách.');if(a.some(n=>n.length>100))return alert('Mỗi tên tối đa 100 ký tự.');if(!/^[0-9]{1,2}[A-Za-z0-9_-]{0,12}$/.test(c))return alert('Tên lớp phải bắt đầu bằng số, ví dụ 4B hoặc 5A1.');c=c.toUpperCase();const old=data.rosters;if(Object.hasOwn(old,c)&&JSON.stringify(old[c])!==JSON.stringify(a)&&!confirm('Thay danh sách lớp '+c+'?'))return;data.rosters=Object.assign(Object.create(null),old,{[c]:a});if(!save()){data.rosters=old;return}cfg.cls=c;rosterPage();$('rosterStatus').textContent=`Đã lưu ${a.length} học sinh lớp ${c}.`};$('deleteClass').onclick=()=>{let c=$('className').value.trim();if(confirm('Xóa danh sách lớp '+c+'?')){const old=data.rosters;data.rosters=Object.assign(Object.create(null),old);delete data.rosters[c];if(!save()){data.rosters=old;return}rosterPage()}};$('importNames').onclick=()=>$('nameFile').click();$('nameFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>2*1024*1024){alert('Tệp danh sách tối đa 2 MB.');e.target.value='';return;}let txt;try{txt=(await f.text()).replace(/^\uFEFF/,'')}catch{alert('Không đọc được tệp danh sách.');return}finally{e.target.value=''}if(screen!=='rosters'||$('nameFile')!==e.target)return;$('nameList').value=txt.split(/\r?\n/).map(x=>x.trim().replace(/^"(.*)"$/,'$1').replace(/""/g,'"')).filter(x=>x&&!/^(họ và tên|họ tên|name)$/i.test(x)).join('\n')};$('backup').onclick=backup;$('exportRosters').onclick=()=>download('DANH_SACH_HOC_SINH_RIENG.json',{rosters:data.rosters});bindRosterImport();bindExcelImport();app.insertAdjacentHTML("afterbegin",attendanceMarkup());bindAttendance()}
function download(name,obj){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}function backup(){download('DAO_TRI_THUC_V2_BACKUP.json',data)}

// Import danh sách riêng, không thay đổi ngân hàng câu hỏi.
function prepareRosterImport(payload,current){
  if(!payload || !payload.rosters || typeof payload.rosters!=='object' || Array.isArray(payload.rosters)) throw Error('Tệp không có danh sách lớp hợp lệ.');
  const entries=Object.entries(payload.rosters);
  if(!entries.length || entries.length>200) throw Error('Số lớp không hợp lệ.');
  const next=Object.assign(Object.create(null),current);
  let count=0, replaced=[], seen=new Set();
  for(const [key,arr] of entries){
    if(!/^[0-9]{1,2}[A-Za-z0-9_-]{0,12}$/.test(key) || !Array.isArray(arr) || !arr.length || arr.length>200 || arr.some(n=>typeof n!=='string'||!n.trim()||n.trim().length>100||/[\r\n]/.test(n))) throw Error('Danh sách không hợp lệ: '+key);
    const clean=arr.map(n=>n.trim());
    const canonical=key.toUpperCase();
    if(seen.has(canonical))throw Error('Trùng mã lớp: '+canonical);seen.add(canonical);
    if(Object.hasOwn(current,canonical)&&JSON.stringify(current[canonical])!==JSON.stringify(clean))replaced.push(canonical);
    next[canonical]=clean; count+=clean.length;
  }
  if(Object.keys(next).length>200)throw Error('Tổng số lớp vượt quá 200.');
  return {next,count,classes:entries.map(e=>e[0].toUpperCase()),replaced};
}
function commitRosterImport(payload){
 const r=prepareRosterImport(payload,data.rosters);
 const total=Object.values(r.next).reduce((n,a)=>n+a.length,0);
 let msg=`Nhập ${r.classes.length} lớp, ${r.count} học sinh? Sau nhập: ${Object.keys(r.next).length} lớp, ${total} học sinh. Các lớp khác và ngân hàng câu hỏi được giữ nguyên.`;
 if(r.replaced.length)msg+='\nThay danh sách hiện có của lớp: '+r.replaced.join(', ')+'. Hãy kiểm tra trước khi xác nhận.';
 if(!confirm(msg))return false;
 const old=data.rosters; data.rosters=r.next;
 if(!save()){data.rosters=old;return false;}
 if(!Object.hasOwn(data.rosters,cfg.cls))cfg.cls=r.classes[0];
 rosterPage(); $('rosterStatus').textContent=`Đã nhập ${r.classes.length} lớp – ${r.count} học sinh. Tổng: ${Object.keys(r.next).length} lớp – ${total} học sinh. Ngân hàng câu hỏi không thay đổi.`;
 return true;
}
function bindRosterImport(){
 $('importAllRosters').onclick=()=>$('allRosterFile').click();
 $('allRosterFile').onchange=async e=>{const input=e.target,f=input.files[0];if(!f)return;try{if(f.size>2*1024*1024)throw Error('Tệp quá lớn.');commitRosterImport(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));}catch(err){alert('Không nhập được: '+err.message)}finally{input.value=''}};
}
function bindExcelImport(){
 $('importExcel').onclick=()=>$('excelFile').click();
 $('excelFile').onchange=async e=>{const input=e.target,f=input.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error('Tệp Excel tối đa 5 MB.');const payload=await DTTExcel.read(await f.arrayBuffer());commitRosterImport(payload);}catch(err){alert('Không nhập được Excel: '+err.message)}finally{input.value=''}};
}
