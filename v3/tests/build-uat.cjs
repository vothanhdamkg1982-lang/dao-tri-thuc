/* RC15.3: standalone, synthetic acceptance preview. Never deploy on the official Pages origin. */
const fs=require('node:fs'),path=require('node:path'),C=require('../js/core'),{fixture}=require('./core.test.cjs');
const out=path.resolve(process.argv[2]||'');
if(!process.argv[2]||fs.existsSync(out))throw Error('Specify a NEW empty output directory; no existing directory will be overwritten.');
const v3=path.resolve(__dirname,'..'),target=path.join(out,'v3');
fs.mkdirSync(target,{recursive:true});
for(const n of ['index.html','lesson.html','manifest.webmanifest','sw.js','css','js','assets','data'])fs.cpSync(path.join(v3,n),path.join(target,n),{recursive:true});
const lesson=fixture('Tin học',3,1,'rc153-uat-fixture');
lesson.lessonTitle='RC15.3 – Bài nghiệm thu giả lập';
lesson.questions.forEach((q,i)=>{q.question='Câu thử '+(i+1)+' – '+C.names[q.level]+': '+(q.type==='mcq'?'Chọn phương án có chữ Đúng.':'Nhập câu trả lời: '+q.referenceAnswer)+'.'});
C.validateLesson(lesson);
const a={schemaVersion:3,assignmentId:'rc153-uat-demo',version:1,title:'RC15.3 – Ôn tập giả lập',subject:lesson.subject,grade:3,semester:1,keyPoints:lesson.keyPoints,questions:C.flatten([lesson])};
C.validateAssignment(a);
fs.mkdirSync(path.join(target,'published'));
fs.writeFileSync(path.join(target,'published',a.assignmentId+'.json'),JSON.stringify(a));
fs.writeFileSync(path.join(target,'js','deployment.js'),"/* UAT only: distinct DB; legacy migration disabled */\nconst DTT_DEPLOYMENT=Object.freeze({mode:'uat',storageKey:'daoTriThucV3-RC153-UAT',migrateLegacy:false,publishDir:'v3/published/'});\n");
const adapter=`(()=>{const mode=new URLSearchParams(location.search).get('uat');if(!['NB','TH','VD','TRAIN','all','team','check'].includes(mode))return;
const lesson=${JSON.stringify(lesson)};
const official=location.hostname==='vothanhdamkg1982-lang.github.io';
if(official)throw Error('UAT không được chạy trên website chính thức.');
const wait=async(id)=>{for(let i=0;i<120;i++){let el=document.getElementById(id);if(el)return el;await new Promise(r=>setTimeout(r,50))}throw Error('Không thấy '+id)};
const click=async(id)=>{let el=await wait(id);if(el.disabled)throw Error(id+' đang bị khóa');el.click()};
const set=async(id,v)=>{let el=await wait(id);el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))};
(async()=>{await Store.ready;if(Store.error())throw Error(Store.error());if(!Store.active().some(x=>x.lessonId===lesson.lessonId)){
 Store.change(s=>{s.lessons.push(lesson);s.rosters['3A']=['HS Giả lập 01','HS Giả lập 02','HS Giả lập 03','HS Giả lập 04'];Object.assign(s.settings,{voice:true,sound:true,raceMusic:true,raceTimer:true})});
 if(!await Store.whenIdle())throw Error('Không lưu được fixture IndexedDB');
}
if(mode==='check'){
 const dbs=typeof indexedDB.databases==='function'?await indexedDB.databases():[];
 const sw=await Promise.race([navigator.serviceWorker?.ready||Promise.resolve(null),new Promise(r=>setTimeout(()=>r(null),8000))]);
 const response=await fetch('published/rc153-uat-demo.json',{cache:'no-store'});let assignment=response.ok?DTT.validateAssignment(await response.json()):null;
 document.getElementById('app').innerHTML='<section class="panel"><h1>Chẩn đoán RC15.3</h1><pre id="uatDiag" style="white-space:pre-wrap"></pre><a href="../">Quay về nghiệm thu</a></section>';
 document.getElementById('uatDiag').textContent=JSON.stringify({fixture:Store.active().find(x=>x.lessonId===lesson.lessonId)?.questions.length,storageKey:DTT_DEPLOYMENT.storageKey,migrateLegacy:DTT_DEPLOYMENT.migrateLegacy,dbVisible:dbs.some(x=>x.name==='dtt-rc13:'+DTT_DEPLOYMENT.storageKey),serviceWorkerActive:!!sw?.active,serviceWorkerScope:sw?.scope||null,assignmentQuestions:assignment?.questions.length||0,voice:RaceView.voiceStatus(),reloadInstruction:'F5 để kiểm tra fixture vẫn còn 16 câu. Đây là dữ liệu giả lập.'},null,2);return;
}
go('race');await set('raceClass','3A');await click('raceAttendance');await click('atAll');await click('atSaveRace');await Store.whenIdle();await wait('raceAdventureMode');
await set('raceLesson',lesson.lessonId);await set('raceAdventureMode',mode==='TRAIN'||mode==='team'?'train':'auto');
if(mode==='team'){await set('mode','team');await set('teamCount','2')}
await click('raceClearQuestions');
for(const level of ['NB','TH','VD'])if(!['NB','TH','VD'].includes(mode)||level===mode){
 let q=lesson.questions.find(x=>x.level===level&&x.type==='mcq');let el=document.querySelector('[data-race-question="'+q.id+'"]');if(!el)throw Error('Thiếu câu '+level);el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));
}
await click('startRace');document.title='RC15.3 UAT – '+mode;
})().catch(e=>{console.error(e);const box=document.createElement('div');box.setAttribute('role','alert');box.style.cssText='position:fixed;top:8px;right:8px;background:#fff0f0;color:#891b1b;padding:16px;z-index:99999';box.textContent='UAT chưa sẵn sàng: '+e.message;document.body.append(box)});
})();`;
fs.writeFileSync(path.join(target,'js','uat-preview.js'),adapter);
if(fs.existsSync(path.join(target,'js','results-config.js')))fs.writeFileSync(path.join(target,'js','results-config.js'),"const DTT_RESULTS_CONFIG=Object.freeze({url:'',key:''});\n");
const index=path.join(target,'index.html');
fs.writeFileSync(index,fs.readFileSync(index,'utf8').replace('</body>','<script src="js/uat-preview.js"></script></body>'));
const swPath=path.join(target,'sw.js');
fs.writeFileSync(swPath,fs.readFileSync(swPath,'utf8').replace("'20261219-rc15-tri-adventure'","'rc153-uat-20261222'").replace("SHELL=['./'","SHELL=['js/uat-preview.js','./'"));
const links=[['NB','🏃','Marathon','Nhận biết · 1 lượt'],['TH','🚴','Đua xe đạp','Thông hiểu · 1 lượt'],['VD','✈️','Lái máy bay','Vận dụng · 1 lượt'],['TRAIN','🚄','Tàu hỏa siêu tốc','Cả 3 mức · 3 lượt'],['all','🏆','Liên hoàn tự động','NB → TH → VD · 3 lượt'],['team','👥','Đua theo đội','Tàu hỏa · 2 đội']];
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>RC15.3 – Nghiệm thu độc lập</title><style>
:root{font:16px/1.5 system-ui,sans-serif;color:#152e42;background:#edf5f8}*{box-sizing:border-box}body{margin:0}main{max-width:960px;margin:auto;padding:32px 20px}header{background:#10354e;color:white;padding:28px;border-radius:18px}h1{margin:4px 0;font-size:clamp(30px,5vw,46px)}p{margin:.65rem 0}h2{margin:1.5rem 0 .7rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px}a{color:#125c77;font-weight:700}a.tile{display:block;background:white;border:1px solid #bdd4df;border-radius:14px;padding:18px;text-decoration:none;color:#152e42}a.tile:hover,a.tile:focus-visible{outline:3px solid #17a3a0}a.tile span{font-size:32px;display:block}a.tile small{display:block;font-weight:400;color:#426072;font-size:14px}.panel{background:white;border-radius:14px;padding:18px;margin-top:16px}button{background:#086d70;color:white;border:0;border-radius:9px;padding:12px;font:inherit;font-weight:bold}label{display:block;margin:10px 0}select{font:inherit;padding:6px}footer{color:#426072;margin-top:20px}</style><main><header><p>ĐƯỜNG ĐUA TRI THỨC • RC15.3 FINAL UAT</p><h1>Nghiệm thu đường đua</h1><p>Dữ liệu giả lập · Không kết nối ngân hàng câu hỏi hiện hành · Không phát hành chính thức.</p></header><section class="panel"><h2 style="margin-top:0">Thầy kiểm tra trên Windows</h2><ol><li>Mở Marathon; chọn mục “MC & âm thanh”, bấm “Thử MC” và “Thử âm hiệu”.</li><li>Bấm “Xuất phát lượt đua”; xem chuyển động, câu hỏi, đồng hồ, chấm đúng/sai.</li><li>Quay lại trang này để mở các đường đua khác. Có thể dùng nút toàn màn hình.</li></ol></section><h2>Chọn kịch bản mở sẵn</h2><div class="grid">${links.map(([m,e,t,d])=>'<a class="tile" href="v3/index.html?uat='+m+'"><span>'+e+'</span><strong>'+t+'</strong><small>'+d+'</small></a>').join('')}</div><div class="panel"><h2 style="margin:0">Học sinh và dữ liệu</h2><p><a href="v3/lesson.html?a=rc153-uat-demo">Mở link ôn tập giả lập (16 câu)</a></p><p><a href="v3/index.html?uat=check">Kiểm tra IndexedDB, Service Worker, link và trạng thái MC</a></p></div><section class="panel"><h2 style="margin:0">Phiếu nghiệm thu của thầy</h2><p>Chọn theo quan sát thực tế. Không mục nào được đánh dấu đạt sẵn.</p><form id="feedback">${['MC tiếng Việt nghe rõ','Âm hiệu / nhạc nền','Marathon','Đua xe đạp','Máy bay','Tàu hỏa / liên hoàn','Giao diện trình chiếu'].map(x=>'<label>'+x+' <select data-item="'+x+'"><option>Chưa thử</option><option>Đạt</option><option>Chưa đạt</option></select></label>').join('')}<label>Ghi chú<br><textarea rows="3" id="notes" style="width:100%;font:inherit"></textarea></label><button type="button" id="copy">Sao chép kết quả</button><p id="result" role="status"></p><textarea id="report" hidden rows="8" style="width:100%;font:inherit"></textarea></form></section><footer>Kết quả chỉ sao chép tại máy, không gửi dữ liệu đi. Bản thử độc lập.</footer></main><script>document.getElementById('copy').onclick=async()=>{const msg='RC15.3 UAT Windows\\n'+[...document.querySelectorAll('[data-item]')].map(x=>x.dataset.item+': '+x.value).join('\\n')+'\\nGhi chú: '+document.getElementById('notes').value;const r=document.getElementById('report');r.hidden=false;r.value=msg;try{await navigator.clipboard.writeText(msg);document.getElementById('result').textContent='Đã sao chép. Dán vào cuộc trò chuyện với em.'}catch{r.select();document.getElementById('result').textContent='Chọn và sao chép nội dung bên dưới.'}};</script></html>`);
console.log('UAT preview generated:',out,'(only synthetic published assignment; isolated deployment key).');
