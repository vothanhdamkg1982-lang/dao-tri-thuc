/* V2.4.1 — presentation and navigation only. No changes to storage schema. */
const dttIcons={"dashboard": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/></svg>", "game": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"7\" width=\"18\" height=\"12\" rx=\"4\"/><path d=\"M7 13h6m-3-3v6m6-4h.01m2 3h.01\"/></svg>", "library": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 4h4v16H4zM10 4h4v16h-4zM16 5l3-1 3 15-3 1z\"/></svg>", "link": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 6 6l2-2\"/></svg>", "users": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5\"/></svg>", "wheel": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 3v7m0 4v7M3 12h7m4 0h7M6 6l4 4m4 4 4 4m0-12-4 4m-4 4-4 4\"/></svg>", "settings": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1\"/></svg>", "backup": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4\"/></svg>", "cloud": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 19h12a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0-1 10z\"/></svg>", "menu": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg>", "book": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zM12 5v15\"/></svg>", "arrow": "<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12h14m-6-6 6 6-6 6\"/></svg>"};
function dashboardOverview(){
 const h=new Date().getHours(),greeting=h<11?"Chào buổi sáng":h<14?"Chào buổi trưa":h<18?"Chào buổi chiều":"Chào buổi tối";
 const ls=lessonList(), lessons=ls.filter(l=>!builtInReview(l)), reviews=ls.length-lessons.length;
 const rosters=Object.values(data.rosters).filter(a=>Array.isArray(a)&&a.length);
 const metrics=[['library','Lượt câu hỏi',lessons.reduce((n,l)=>n+l.questions.length,0)+data.banks.reduce((n,b)=>n+b.questions.length,0)],['book','Bộ bài học',lessons.length],['users','Lớp học',rosters.length],['users','Học sinh',rosters.reduce((n,a)=>n+a.length,0)]];
 return `<section class="dtt-overview" id="dttOverview"><div class="dtt-breadcrumb">Không gian giáo viên <span>/</span> Tổng quan</div><div class="dtt-welcome"><div><div class="dtt-eyebrow">NĂM HỌC 2026–2027</div><h1>${greeting}, nhà khám phá!</h1><p>Khám phá tri thức · Kết nối lớp học · Học tập chủ động</p><div class="dtt-hero-motto">Mỗi ngày đến lớp là một chuyến phiêu lưu!</div><div class="dtt-welcome-meta"><span>${classroomSubjects.length} môn / hoạt động giáo dục</span><span>${reviews} bộ ôn cuối kỳ</span></div></div><div class="dtt-hero-art dtt-explorer-scene" aria-hidden="true"><img class="dtt-explorer dtt-explorer-girl" src="assets/explorer-girl.webp" alt="" draggable="false"><img class="dtt-explorer dtt-explorer-boy" src="assets/explorer-boy.webp" alt="" draggable="false"><svg class="dtt-island-scene" viewBox="0 0 460 220" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dttSea" x2="0" y2="1"><stop stop-color="#7ce7ed"/><stop offset="1" stop-color="#22b9cf"/></linearGradient><linearGradient id="dttSand" x2="0" y2="1"><stop stop-color="#fff0ad"/><stop offset="1" stop-color="#f5bd59"/></linearGradient></defs><circle cx="350" cy="54" r="35" fill="#ffd96b" opacity=".95"/><g class="dtt-drift"><path d="M8 45 Q6 31 24 30 Q27 10 49 16 Q66 6 78 28 Q101 27 99 45Z" fill="#e7fbff"/><path d="M260 24 Q262 12 276 13 Q290 -4 305 12 Q323 10 328 24Z" fill="#e7fbff" opacity=".8"/></g><path d="M0 160 Q70 135 140 160T280 160T460 160V220H0Z" fill="url(#dttSea)" opacity=".8"/><g class="dtt-sea-wave"><path d="M-55 178 Q-5 159 45 178T145 178T245 178T345 178T445 178T545 178" fill="none" stroke="#d7fbff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M-55 201 Q-5 182 45 201T145 201T245 201T345 201T445 201T545 201" fill="none" stroke="#a7f4f1" stroke-width="3" opacity=".7"/></g><ellipse cx="230" cy="169" rx="143" ry="25" fill="#086f88" opacity=".25"/><ellipse cx="230" cy="161" rx="129" ry="25" fill="url(#dttSand)"/><ellipse cx="231" cy="147" rx="104" ry="19" fill="#55cb91"/><path d="M305 147 Q288 112 311 68" stroke="#b77743" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M310 70Q269 32 241 63Q282 54 310 70M310 70Q340 28 380 55Q340 51 310 70M310 70Q273 73 267 104Q292 79 310 70M310 70Q350 70 355 101Q334 79 310 70" fill="#86e69c" stroke="#2b9d75" stroke-width="2"/><g class="dtt-book-bob"><rect x="154" y="121" width="106" height="19" rx="6" fill="#1a4e98"/><rect x="163" y="124" width="88" height="12" rx="3" fill="#ebfaff"/><rect x="165" y="102" width="95" height="18" rx="5" fill="#f5b83d"/><rect x="173" y="105" width="78" height="11" rx="3" fill="#fff9e6"/><path d="M152 66 Q180 57 211 76Q240 57 269 66V104Q240 96 211 112Q180 96 152 104Z" fill="#fff" stroke="#154f83" stroke-width="3"/><path d="M211 76V111M163 78Q185 73 201 83M163 89Q185 84 201 94M222 83Q241 73 258 78M222 94Q241 84 258 89" stroke="#75bdd8" stroke-width="2.5" fill="none" stroke-linecap="round"/></g><g class="dtt-plane-fly"><path d="M65 103L128 72L107 117L94 101L65 103Z" fill="#fff" stroke="#b8edff" stroke-width="2"/><path d="M94 101L128 72" stroke="#75c3eb" stroke-width="2"/><path d="M51 115Q27 125 12 114" fill="none" stroke="#d5faff" stroke-width="2" stroke-dasharray="4 6"/></g><g class="dtt-sparkle" fill="#ffe67a"><path d="M140 42L145 54L157 59L145 64L140 76L135 64L123 59L135 54Z"/><path d="M389 106L393 115L402 119L393 123L389 132L385 123L376 119L385 115Z"/></g></svg></div><button type="button" class="dtt-motion" aria-pressed="false" onclick="dttMotion()">Chuyển động: <span class="dtt-motion-label">Bật</span></button></div><div class="dtt-metrics">${metrics.map(([ic,label,n])=>`<article class="dtt-metric"><span class="dtt-metric-icon">${dttIcons[ic]}</span><div><strong>${n.toLocaleString('vi-VN')}</strong><span>${label}</span></div></article>`).join('')}</div><div class="dtt-launchpad" aria-label="Truy cập nhanh"><button type="button" class="dtt-launch-game" onclick="dttNavigate('play')"><span>${dttIcons.game}</span><div><b>Khám phá trò chơi</b><small>Bắt đầu thử thách học tập</small></div>${dttIcons.arrow}</button><button type="button" class="dtt-launch-data" onclick="dttNavigate('backup')"><span>${dttIcons.backup}</span><div><b>Sao lưu &amp; phục hồi</b><small>Quản lý dữ liệu an toàn</small></div>${dttIcons.arrow}</button></div></section>`;
}
function dashboardQuickLinks(){return `<section class="dtt-quick" aria-label="Truy cập nhanh"><div class="dtt-section-heading"><h2>Truy cập nhanh</h2></div><div class="dtt-quick-grid">${[['manage','library','Ngân hàng câu hỏi','Xem, tìm kiếm và chỉnh sửa'],['lessonsHome','link','Bài học & giao link','Giao bài luyện tập tại nhà'],['rosters','users','Quản lý lớp học','Danh sách · Excel / JSON'],['wheelHome','wheel','Vòng quay học sinh','Gọi tên ngẫu nhiên']].map(([id,ic,title,desc])=>`<button id="${id}" class="dtt-quick-link"><span class="dtt-quick-icon">${dttIcons[ic]}</span><span><b>${title}</b><small>${desc}</small></span>${dttIcons.arrow}</button>`).join('')}</div></section>`;}
let dttActive='overview';
const dttMobile=matchMedia('(max-width: 1000px)');
function dttDrawer(open,restore=false){
 const visible=Boolean(open&&dttMobile.matches&&screen!=='quiz');
 document.body.classList.toggle('dtt-drawer-open',visible);
 $('dttMenuToggle').setAttribute('aria-expanded',String(visible));
 $('dttMenuToggle').setAttribute('aria-label',visible?'Đóng menu':'Mở menu');
 $('dttBackdrop').hidden=!visible;
 $('dttSidebar').inert=screen==='quiz'||(dttMobile.matches&&!visible);
 if(visible)$('dttSidebar').querySelector('button[data-dtt-nav]').focus();
 else if(restore&&dttMobile.matches)$('dttMenuToggle').focus();
}
function dttMark(){
 let active=({manage:'library',questionEditor:'library',editor:'library',lessons:'lessons',lessonEditor:'lessons',lessonShare:'lessons',rosters:'rosters',wheel:'wheel',cloud:'cloud',result:'play',quiz:'play',history:'history',backup:'backup',quality:'quality'})[screen]||dttActive;
 if(screen==='manage'&&dttActive==='backup'&&$('qmBackup'))active='backup';
 if(screen==='home'&&!['overview','play','settings'].includes(active))active='overview';
 if(screen==='home')dttActive=active;
 for(const btn of document.querySelectorAll('[data-dtt-nav]')){const on=btn.dataset.dttNav===active;btn.classList.toggle('is-active',on);if(on)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');}
 if(screen==='quiz')dttDrawer(false);
 else $('dttSidebar').inert=dttMobile.matches&&!document.body.classList.contains('dtt-drawer-open');
}
function dttNavigate(key){
 if(!canLeave())return;
 dttDrawer(false);dttActive=key;
 if(['overview','play','settings'].includes(key)){
  if(screen!=='home')nav(home);
  dttActive=key;
  const dest=key==='overview'?'dttOverview':'dttSetup';
  requestAnimationFrame(()=>{if(key==='overview')window.scrollTo(0,0);else {$(dest)?.scrollIntoView({block:'start'});if(key==='settings')$('voiceSelect')?.focus({preventScroll:true});}});
 }else{
  const action={library:openQuestionBank,lessons:lessonManager,rosters:rosterPage,wheel:wheelPage,history:reportPage,cloud:dttRender,backup:dttDataCenter,quality:dttQualityPage}[key];
  if(action){nav(action);window.scrollTo(0,0);if(dttMobile.matches&&key!=='backup')app.focus({preventScroll:true});}
 }
 dttMark();
}
$('dttMenuToggle').onclick=()=>dttDrawer(!document.body.classList.contains('dtt-drawer-open'),true);
$('dttBackdrop').onclick=()=>dttDrawer(false,true);
for(const btn of document.querySelectorAll('[data-dtt-nav]'))btn.onclick=()=>dttNavigate(btn.dataset.dttNav);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('dtt-drawer-open')){e.preventDefault();dttDrawer(false,true);}});
dttMobile.addEventListener('change',()=>dttDrawer(false));
new ResizeObserver(()=>document.documentElement.style.setProperty('--dtt-header-height',$('dttMenuToggle').closest('header').offsetHeight+'px')).observe($('dttMenuToggle').closest('header'));
new MutationObserver(dttMark).observe(app,{childList:true});
dttDrawer(false);

const dttMotionMedia=matchMedia('(prefers-reduced-motion: reduce)');
let dttMotionChoice=null;
try{const v=sessionStorage.getItem('dttHeroMotion');if(v==='on'||v==='off')dttMotionChoice=v;}catch(e){}
function dttMotionLabel(){
 const on=dttMotionChoice===null?!dttMotionMedia.matches:dttMotionChoice==='on';
 document.body.classList.toggle('dtt-motion-off',!on);
 document.body.classList.toggle('dtt-motion-explicit',on&&dttMotionChoice==='on');
 const b=document.querySelector('.dtt-motion'),e=b?.querySelector('.dtt-motion-label');
 if(e)e.textContent=on?'Bật':'Tắt';if(b){b.setAttribute('aria-pressed',String(on));b.title=on?'Dừng chuyển động banner':'Bật chuyển động banner';}
}
function dttMotion(){dttMotionChoice=document.body.classList.contains('dtt-motion-off')?'on':'off';try{sessionStorage.setItem('dttHeroMotion',dttMotionChoice)}catch(e){}dttMotionLabel();}
dttMotionMedia.addEventListener('change',dttMotionLabel);
new MutationObserver(dttMotionLabel).observe(app,{childList:true});dttMotionLabel();
$('dttMenuToggle').onclick=()=>{if(dttMobile.matches)dttDrawer(!document.body.classList.contains('dtt-drawer-open'),true);else{const compact=document.body.classList.toggle('dtt-compact');$('dttMenuToggle').setAttribute('aria-expanded',String(!compact));}};
for(const btn of document.querySelectorAll('[data-dtt-nav]'))btn.title=btn.textContent.trim();
