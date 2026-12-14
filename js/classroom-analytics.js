/* V2.4.8 — read-only, local analytics over saved daily attendance snapshots. */
const DTTClassroomAnalytics=(()=>{
 const statuses=['present','excused','unexcused'];
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/gi,'d').toLowerCase().trim();
 const counter=()=>({present:0,excused:0,unexcused:0,total:0});
 const bump=(o,s)=>{o[s]++;o.total++;};
 const rate=o=>o.total?o.present/o.total*100:null;
 const cmp=(a,b)=>a.localeCompare(b,'vi',{numeric:true});
 const key=(cls,name)=>JSON.stringify([cls,name]);
 function summarize(store,f={}){
  if((f.from&&!validDate(f.from))||(f.to&&!validDate(f.to))||(f.from&&f.to&&f.from>f.to))throw Error('Khoảng ngày không hợp lệ.');
  const records=DTTAttendance.validate(store).records.filter(r=>(!f.cls||r.cls===f.cls)&&(!f.from||r.date>=f.from)&&(!f.to||r.date<=f.to));
  const tokens=norm(f.query).split(/\s+/).filter(Boolean), match=s=>tokens.every(t=>norm(s.name).includes(t));
  const duplicate=new Set();
  for(const r of store.records){const seen=new Set();for(const s of r.students){const k=key(r.cls,s.name);if(seen.has(k))duplicate.add(k);seen.add(k);}}
  const total=counter(),classes=new Map(),days=new Map(),students=new Map(),absences=[];let classDays=0;
  function get(map,k,meta){if(!map.has(k))map.set(k,{...meta,...counter()});return map.get(k);}
  for(const r of records){const selected=r.students.filter(match);if(!selected.length)continue;classDays++;
   const c=get(classes,r.cls,{cls:r.cls,days:0});c.days++;
   const d=get(days,r.date,{date:r.date,classes:0});d.classes++;
   for(const s of selected){const k=key(r.cls,s.name),ambiguous=duplicate.has(k),p=get(students,k,{cls:r.cls,name:s.name,ambiguous});for(const target of [total,c,d,p])bump(target,s.status);if(s.status!=='present')absences.push({cls:r.cls,date:r.date,name:s.name,status:s.status,ambiguous});}
  }
  return {total,classDays,classes:[...classes.values()].sort((a,b)=>cmp(a.cls,b.cls)),days:[...days.values()].sort((a,b)=>a.date.localeCompare(b.date)),students:[...students.values()].sort((a,b)=>cmp(a.cls,b.cls)||cmp(a.name,b.name)),absences:absences.sort((a,b)=>b.date.localeCompare(a.date)||cmp(a.cls,b.cls)||cmp(a.name,b.name))};
 }
 function range(period,today){if(!validDate(today))throw Error('Ngày không hợp lệ.');const dt=new Date(today+'T00:00:00Z'),iso=x=>x.toISOString().slice(0,10);if(period==='today')return [today,today];if(period==='week'){dt.setUTCDate(dt.getUTCDate()-((dt.getUTCDay()+6)%7));return [iso(dt),today];}if(period==='month')return [today.slice(0,7)+'-01',today];return ['',''];}
 return {summarize,rate,range,norm};
})();
function classroomAnalyticsPage(initialClass=''){
 screen='rosters';
 const A=DTTClassroomAnalytics,fmt=n=>n.toLocaleString('vi-VN'),rate=o=>A.rate(o)===null?'—':A.rate(o).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%',dateLabel=d=>d?d.split('-').reverse().join('/'):'Tất cả';
 let store,summary,filters,threshold=3,detailPage=0;const pageSize=40;
 app.innerHTML=`<section class="panel dtt-analytics" id="classAnalytics"><div class="dtt-section-heading"><div><div class="dtt-kicker">SMART CLASSROOM ANALYTICS · V2.4.8</div><h2>Thống kê chuyên cần</h2><p class="muted">Tổng hợp từ những ngày đã lưu điểm danh. Dữ liệu chỉ nằm trên thiết bị.</p></div><button id="caBack">Quay lại quản lý lớp</button></div><div class="ca-tools row"><button class="primary" id="caExport">Xuất Excel (.xlsx)</button><button id="caPrint">In báo cáo / PDF</button><button id="caRefresh">Làm mới dữ liệu</button></div><div class="ca-filters"><label>Lớp<select id="caClass"></select></label><label>Thời gian<select id="caPeriod"><option value="all">Toàn bộ lịch sử</option><option value="today">Hôm nay</option><option value="week">Tuần này (đến hôm nay)</option><option value="month">Tháng này (đến hôm nay)</option><option value="custom">Khoảng tùy chọn / học kỳ</option></select></label><label>Từ ngày<input type="date" id="caFrom"></label><label>Đến ngày<input type="date" id="caTo"></label><label>Tìm học sinh<input type="search" id="caQuery" placeholder="Họ tên có dấu hoặc không dấu" autocomplete="off"></label><label>Ngưỡng nhắc theo dõi (ngày vắng)<input type="number" id="caThreshold" min="1" max="365" value="3"></label><button id="caReset">Bỏ bộ lọc</button></div><p id="caStatus" role="status" aria-live="polite"></p><div id="caBody"></div></section>`;
 const el=id=>$(id),today=DTTAttendance.today();el('caFrom').max=today;el('caTo').max=today;
 const table=(headers,rows,cls='')=>rows.length?`<div class="ca-table-wrap ${cls}"><table class="ca-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="muted">Chưa có dữ liệu phù hợp.</p>';
 const counts=o=>[o.total,o.present,o.excused,o.unexcused,rate(o)];
 const studentName=s=>s.name+(s.ambiguous?' (trùng tên; nhóm)':'');
 const warning=s=>s.ambiguous?'Không quy về cá nhân':s.excused+s.unexcused>=threshold?'Cần theo dõi':'—';
 const studentHeaders=['Lớp','Họ tên','Lượt ghi nhận','Có mặt','Vắng P','Vắng KP','Tỷ lệ','Nhắc theo dõi'];
 const studentRows=()=>summary.students.map(s=>[s.cls,studentName(s),...counts(s),warning(s)]);
 const classHeaders=['Lớp','Ngày đã ghi','Lượt ghi nhận','Có mặt','Vắng P','Vắng KP','Tỷ lệ'];
 const classRows=()=>summary.classes.map(c=>[c.cls,c.days,...counts(c)]);
 const dayHeaders=['Ngày','Lớp đã ghi','Lượt ghi nhận','Có mặt','Vắng P','Vắng KP','Tỷ lệ'];
 const dayRows=()=>summary.days.map(d=>[d.date,d.classes,...counts(d)]);
 const absHeaders=['Ngày','Lớp','Họ tên','Trạng thái'];
 const absRows=()=>summary.absences.map(s=>[s.date,s.cls,studentName(s),dttAttendanceLabels[s.status]]);
 function fail(e){summary=null;el('caBody').textContent='';el('caStatus').textContent='Không thể thống kê: '+e.message;el('caExport').disabled=true;el('caPrint').disabled=true;}
 function load(preferred=el('caClass').value){try{store=DTTAttendance.read();const keys=[...new Set([...classKeys(),...store.records.map(r=>r.cls)])].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}));el('caClass').innerHTML=options([['','Tất cả lớp'],...keys.map(k=>[k,k])],keys.includes(preferred)?preferred:'');render();}catch(e){fail(e);}}
 function render(){try{store=DTTAttendance.read();filters={cls:el('caClass').value,from:el('caFrom').value,to:el('caTo').value,query:el('caQuery').value.trim()};threshold=Number(el('caThreshold').value);if(!Number.isInteger(threshold)||threshold<1||threshold>365)throw Error('Ngưỡng nhắc theo dõi phải từ 1 đến 365 ngày.');if(filters.from>today||filters.to>today)throw Error('Không chọn ngày trong tương lai.');summary=A.summarize(store,filters);detailPage=0;const t=summary.total,flag=summary.students.filter(s=>!s.ambiguous&&s.excused+s.unexcused>=threshold).length;el('caExport').disabled=!t.total;el('caPrint').disabled=!t.total;el('caStatus').textContent=t.total?'Đã thống kê dữ liệu điểm danh đã lưu.':'Chưa có bản ghi phù hợp. Ngày chưa điểm danh không được tính.';
 const bars=(items,label)=>items.length?items.map(o=>`<div class="ca-bar"><span>${esc(label(o))}</span><div class="report-track"><i style="width:${A.rate(o)||0}%"></i></div><b>${rate(o)}</b><small>${fmt(o.total)} lượt ghi nhận</small></div>`).join(''):'<p class="muted">Chưa có dữ liệu.</p>';
 el('caBody').innerHTML=`<div class="ca-report-title"><h2>Báo cáo chuyên cần</h2><p>ĐẢO TRI THỨC · TH-THCS-THPT Lại Sơn</p><p>${esc(filters.cls||'Tất cả lớp')} · ${dateLabel(filters.from)} – ${dateLabel(filters.to)}${filters.query?' · Tìm: '+esc(filters.query):''} · Ngưỡng nhắc: ${threshold} ngày</p></div><div class="ca-metrics">${[['Lượt ghi nhận',t.total,'neutral'],['Có mặt',t.present,'present'],['Vắng có phép',t.excused,'excused'],['Vắng không phép',t.unexcused,'unexcused'],['Tỷ lệ chuyên cần',rate(t),'neutral']].map(([l,v,c])=>`<article class="att-${c}"><small>${l}</small><strong>${typeof v==='number'?fmt(v):v}</strong></article>`).join('')}</div><p class="muted">${fmt(summary.classDays)} lượt lớp-ngày đã điểm danh · ${fmt(summary.days.length)} ngày có dữ liệu · ${fmt(flag)} nhóm tên không trùng đạt ngưỡng nhắc theo dõi. Tỷ lệ = lượt có mặt / tổng lượt ghi nhận; không suy ra tỷ lệ trên ngày chưa điểm danh. Dữ liệu cũ giữ theo danh sách tại thời điểm lưu.</p>${summary.students.some(s=>s.ambiguous)?'<p class="notice">Có tên trùng trong cùng lớp: gộp thành nhóm tên trùng, không dùng để đánh giá cá nhân. Chưa có mã học sinh ổn định.</p>':''}<div class="ca-charts"><section><h3>Chuyên cần theo lớp</h3><div class="ca-chart-scroll">${bars(summary.classes,c=>c.cls)}</div></section><section><h3>Xu hướng theo ngày (30 ngày có dữ liệu gần nhất)</h3><div class="ca-chart-scroll">${bars(summary.days.slice(-30),d=>dateLabel(d.date))}</div></section></div><h3>Tổng hợp theo lớp</h3>${table(classHeaders,classRows())}<h3>Tổng hợp theo ngày</h3>${table(dayHeaders,dayRows())}<h3>Thống kê theo học sinh / nhóm tên</h3>${table(studentHeaders,studentRows())}<p class="muted">Ngưỡng nhắc do giáo viên chọn, không phải kết luận vi phạm. Tên được đối chiếu chính xác trong cùng lớp; đổi tên/chuyển lớp tạo nhóm lịch sử riêng.</p><section class="ca-details"><h3>Chi tiết học sinh vắng (${fmt(summary.absences.length)} lượt)</h3><p class="muted">Excel chứa toàn bộ chi tiết theo bộ lọc. PDF in các bảng tổng hợp, không in danh sách chi tiết vắng.</p><div id="caAbsences"></div><div class="row ca-pagination"><button id="caPrev">Trang trước</button><span id="caPage"></span><button id="caNext">Trang sau</button></div></section>`;
 el('caPrev').onclick=()=>{detailPage--;details();};el('caNext').onclick=()=>{detailPage++;details();};details();}catch(e){fail(e);}}
 function details(){const n=summary.absences.length,pages=Math.max(1,Math.ceil(n/pageSize));detailPage=Math.max(0,Math.min(detailPage,pages-1));el('caAbsences').innerHTML=table(absHeaders,summary.absences.slice(detailPage*pageSize,(detailPage+1)*pageSize).map(s=>[s.date,s.cls,studentName(s),dttAttendanceLabels[s.status]]));el('caPage').textContent=`${detailPage+1}/${pages}`;el('caPrev').disabled=detailPage===0;el('caNext').disabled=detailPage>=pages-1;}
 el('caBack').onclick=()=>{rosterPage();window.scrollTo(0,0);};el('caRefresh').onclick=()=>load();el('caClass').onchange=render;el('caQuery').oninput=render;el('caThreshold').onchange=render;
 for(const id of ['caFrom','caTo'])el(id).onchange=()=>{el('caPeriod').value='custom';render();};
 el('caPeriod').onchange=()=>{if(el('caPeriod').value!=='custom'){const [a,b]=A.range(el('caPeriod').value,today);el('caFrom').value=a;el('caTo').value=b;}render();};
 el('caReset').onclick=()=>{el('caClass').value='';el('caPeriod').value='all';el('caFrom').value=el('caTo').value=el('caQuery').value='';el('caThreshold').value='3';render();};
 el('caPrint').onclick=()=>{render();if(summary?.total.total)window.print();};
 el('caExport').onclick=()=>{render();if(!summary?.total.total)return;try{const t=summary.total;const meta=[['Thông tin','Giá trị'],['Lớp',filters.cls||'Tất cả'],['Từ ngày',filters.from||'Tất cả'],['Đến ngày',filters.to||'Tất cả'],['Tìm tên',filters.query],['Ngưỡng nhắc theo dõi',threshold],['Lượt lớp-ngày',summary.classDays],['Ngày đã ghi',summary.days.length],['Lượt ghi nhận',t.total],['Có mặt',t.present],['Vắng có phép',t.excused],['Vắng không phép',t.unexcused],['Tỷ lệ chuyên cần (%)',A.rate(t)],['Lưu ý','Chỉ ngày đã lưu; nhóm trùng tên không quy về cá nhân. Dữ liệu riêng tư.']];const bytes=DTTReportXlsx.buildSheets([['Tổng quan',meta],['Theo lớp',[classHeaders,...classRows()]],['Theo ngày',[dayHeaders,...dayRows()]],['Theo học sinh',[studentHeaders,...studentRows()]],['Chi tiết vắng',[absHeaders,...absRows()]]]);reportDownload('CHUYEN_CAN_RIENG_'+today+'.xlsx',bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}catch(e){el('caStatus').textContent='Không xuất được Excel: '+e.message;}};
 load(initialClass);window.scrollTo(0,0);
}
