/* V2.4.2 — presentation only: page context, existing DOM controls and state untouched. */
(()=>{
 const pages={manage:['library','Ngân hàng câu hỏi'],questionEditor:['library','Ngân hàng câu hỏi / Soạn câu hỏi'],editor:['library','Bộ tự soạn / Soạn câu hỏi'],lessons:['link','Bài học và giao link'],lessonEditor:['link','Bài học / Soạn bài'],lessonShare:['link','Bài học / Chia sẻ'],rosters:['users','Quản lý lớp học'],wheel:['wheel','Vòng quay học sinh'],cloud:['cloud','Hệ thống / Đồng bộ tùy chọn'],history:['dashboard','Lịch sử và báo cáo']};
 function decorate(){
  app.dataset.uiPage=screen;
  const page=pages[screen];if(!page)return;
  const panel=app.querySelector(':scope > .panel');if(!panel||panel.querySelector(':scope > .dtt-page-path'))return;
  const path=document.createElement('div');path.className='dtt-page-path';
  path.innerHTML=(dttIcons[page[0]]||dttIcons.dashboard)+'<span>Không gian giáo viên</span><b aria-hidden="true">/</b>';
  path.append(document.createTextNode(page[1]));panel.prepend(path);
 }
 new MutationObserver(decorate).observe(app,{childList:true});decorate();
})();
