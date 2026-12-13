// Đảo Tri Thức – roster import patch (V2.0.1 / V2.1A)
function names(){return Object.hasOwn(data.rosters,cfg.cls)?data.rosters[cfg.cls]:[]}function rosterPage(){screen='rosters';app.innerHTML=`<section class="panel"><div class="row between"><h2>👥 Quản lý danh sách học sinh</h2><button class="ghost" id="back">Trang chủ</button></div><p class="muted">Nhập mỗi học sinh trên một dòng, hoặc dán cột họ tên từ Excel. Danh sách lưu cục bộ. Nếu sử dụng Cloud, chỉ đồng bộ khi giáo viên chủ động. Không nhập thông tin nhạy cảm.</p><label style="margin-top:14px">Tên lớp<input id="className" value="${esc(cfg.cls)}" placeholder="5B"></label><div class="row" style="margin:10px 0">${Object.keys(data.rosters).map(k=>`<button data-class="${esc(k)}">${esc(k)} (${data.rosters[k].length})</button>`).join('')}</div><label>Họ và tên<textarea id="nameList" rows="11" placeholder="Nguyễn Văn A&#10;Trần Thị B">${esc(names().join('\n'))}</textarea></label><div class="row" style="margin-top:12px"><button class="primary" id="saveNames">Lưu danh sách</button><button id="importNames">Nhập TXT/CSV một cột</button><input type="file" id="nameFile" accept=".txt,.csv" hidden><button class="danger" id="deleteClass">Xóa danh sách lớp</button><button id="importAllRosters" class="gold">📥 Nhập tất cả danh sách lớp (JSON)</button><input type="file" id="allRosterFile" accept=".json,application/json" hidden><button id="backup">Xuất bản sao JSON</button></div><p id="rosterStatus" class="muted" style="margin-top:10px"></p></section>`;$('back').onclick=home;app.querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>{cfg.cls=b.dataset.class;rosterPage()});$('className').onchange=e=>{$('nameList').value=(Object.hasOwn(data.rosters,e.target.value.trim())?data.rosters[e.target.value.trim()]:[]).join('\n')};$('saveNames').onclick=()=>{let c=$('className').value.trim(),a=$('nameList').value.split(/\r?\n/).map(n=>n.trim()).filter(Boolean);if(!c||!a.length)return alert('Nhập tên lớp và ít nhất một học sinh.');if(a.length>200)return alert('Tối đa 200 học sinh mỗi danh sách.');if(a.some(n=>n.length>100))return alert('Mỗi tên tối đa 100 ký tự.');Object.defineProperty(data.rosters,c,{value:a,writable:true,enumerable:true,configurable:true});cfg.cls=c;let ok=save();rosterPage();$('rosterStatus').textContent=`${ok?'Đã lưu':'Đã nhập tạm'} ${a.length} học sinh lớp ${c}.`};$('deleteClass').onclick=()=>{let c=$('className').value.trim();if(confirm('Xóa danh sách lớp '+c+'?')){delete data.rosters[c];save();rosterPage()}};$('importNames').onclick=()=>$('nameFile').click();$('nameFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;let txt=(await f.text()).replace(/^\uFEFF/,'');$('nameList').value=txt.split(/\r?\n/).map(x=>x.trim().replace(/^"(.*)"$/,'$1').replace(/""/g,'"')).filter(x=>x&&!/^(họ và tên|họ tên|name)$/i.test(x)).join('\n')};$('backup').onclick=backup;bindRosterImport()}
function download(name,obj){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}function backup(){download('DAO_TRI_THUC_V2_BACKUP.json',data)}

// Import danh sách riêng, không thay đổi ngân hàng câu hỏi.
function prepareRosterImport(payload,current){
  if(!payload || !payload.rosters || typeof payload.rosters!=='object' || Array.isArray(payload.rosters)) throw Error('Tệp không có danh sách lớp hợp lệ.');
  const entries=Object.entries(payload.rosters);
  if(!entries.length || entries.length>200) throw Error('Số lớp không hợp lệ.');
  const next=Object.assign(Object.create(null),current);
  let count=0, replaced=[];
  for(const [key,arr] of entries){
    if(!/^[0-9]{1,2}[A-Za-z0-9_-]{0,12}$/.test(key) || !Array.isArray(arr) || !arr.length || arr.length>200 || arr.some(n=>typeof n!=='string'||!n.trim()||n.trim().length>100||/[\r\n]/.test(n))) throw Error('Danh sách không hợp lệ: '+key);
    const clean=arr.map(n=>n.trim());
    if(Object.hasOwn(current,key))replaced.push(key);
    next[key]=clean; count+=clean.length;
  }
  return {next,count,classes:entries.map(e=>e[0]),replaced};
}
function bindRosterImport(){
  $('importAllRosters').onclick=()=>$('allRosterFile').click();
  $('allRosterFile').onchange=async e=>{
    const input=e.target,f=input.files[0]; if(!f)return;
    try{
      if(f.size>2*1024*1024)throw Error('Tệp quá lớn.');
      const payload=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
      const r=prepareRosterImport(payload,data.rosters);
      let msg=`Nhập ${r.classes.length} lớp, ${r.count} học sinh? Ngân hàng câu hỏi được giữ nguyên.`;
      if(r.replaced.length)msg+='\nThay danh sách hiện có của lớp: '+r.replaced.join(', ')+'. Các lớp khác được giữ nguyên.';
      if(!confirm(msg))return;
      const old=data.rosters; data.rosters=r.next;
      if(!save()){data.rosters=old;return;}
      if(!Object.hasOwn(data.rosters,cfg.cls))cfg.cls=r.classes[0];
      rosterPage(); $('rosterStatus').textContent=`Đã nhập ${r.classes.length} lớp – ${r.count} học sinh. Ngân hàng câu hỏi không thay đổi.`;
    }catch(err){alert('Không nhập được: '+err.message)}finally{input.value=''}
  };
}
