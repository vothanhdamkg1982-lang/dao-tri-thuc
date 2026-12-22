/* Chromium integration: UI + simulated REST. Never uses real Supabase URL or credentials. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fixture}=require('./core.test.cjs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const base=process.env.DTT_TEST_BASE, db=new Map(),registered=new Set(),closed=new Set(),errors=[];let published,networkFail=false,submits=0;
 async function context(viewport){
  const c=await browser.newContext({viewport,acceptDownloads:true,serviceWorkers:'block'});
  await c.route('**/js/results-config.js',route=>route.fulfill({contentType:'application/javascript',body:"const DTT_RESULTS_CONFIG=Object.freeze({url:'https://fixture.supabase.co',key:'sb_publishable_fixture'});"}));
  await c.route('https://fixture.supabase.co/**',async route=>{
   const req=route.request(),u=new URL(req.url()),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, POST, OPTIONS'},body=req.postDataJSON?.()||{},auth=req.headers()['authorization'];
   const reply=(status,value)=>route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(value)});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(u.pathname.includes('/auth/v1/token'))return reply(200,{access_token:'fixture-teacher-token'});
   if(u.pathname.endsWith('/dtt_is_teacher'))return reply(200,auth==='Bearer fixture-teacher-token');
   if(u.pathname.endsWith('/dtt_register_homework')){if(auth!=='Bearer fixture-teacher-token')return reply(403,{});registered.add(body.p_assignment_id);return reply(200,true)}
   if(u.pathname.endsWith('/dtt_set_homework_enabled')){if(auth!=='Bearer fixture-teacher-token')return reply(403,{});if(body.p_enabled)closed.delete(body.p_assignment_id);else closed.add(body.p_assignment_id);return reply(200,true)}
   if(u.pathname.endsWith('/dtt_submit_homework')){
    if(networkFail)return route.abort('internetdisconnected');
    let p=body.p;assert(!auth,'no teacher token on student write');if(!registered.has(p.assignmentId)||closed.has(p.assignmentId))return reply(400,{});assert.match(p.proof,/^[0-9a-f]{64}$/);
    submits++;let old=db.get(p.runId);if(old)assert.equal(p.proof,old.proof);if(!old||old.seq<p.seq)db.set(p.runId,{...p,run_id:p.runId,student_name:p.name,student_class:p.cls,progress_score:p.position*10/p.questions,elapsed_seconds:p.elapsedSeconds,received_at:'2026-12-22T00:00:00Z',updated_at:'2026-12-22T00:00:01Z'});
    return reply(200,true)
   }
   if(u.pathname.endsWith('/dtt_homework_runs'))return auth==='Bearer fixture-teacher-token'?reply(200,[...db.values()]):reply(403,{});
   return reply(404,{})
  });
  return c
 }
 try{
  const tc=await context({width:1440,height:900}),p=await tc.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.evaluate(()=>Store.ready);
  const l=fixture('Tin học',3,1,'rc155-fixture');
  await p.evaluate(l=>{Store.change(s=>s.lessons.push(l))},l);await p.evaluate(()=>Store.whenIdle());
  const a=await p.evaluate(()=>{let l=Store.active().find(x=>x.lessonId==='rc155-fixture');let all=DTT.flatten([l]);let qs=['NB','TH','VD'].map(level=>all.find(q=>q.level===level&&q.type==='mcq'));let a=createAssignment('RC155 giả lập',l,qs,l.keyPoints);openAssignment(a);return a});
  published=path.join(__dirname,'../published',a.assignmentId+'.json');fs.writeFileSync(published,JSON.stringify(a));
  await p.getByRole('textbox',{name:'Email giáo viên'}).fill('fixture@example.test');await p.locator('input[type=password]').fill('fixture-not-real');
  await p.getByRole('button',{name:'Đăng nhập',exact:true}).click();
  await p.getByRole('button',{name:'Bật nhận kết quả cho bài giao'}).click();await p.getByText('Đã đăng ký nhận kết quả cho phiên bản bài giao này.').waitFor();
  assert(registered.has(a.assignmentId));
  const sc=await context({width:390,height:844}),stu=await sc.newPage();stu.on('pageerror',e=>errors.push(e.message));
  const link=base+'lesson.html?a='+a.assignmentId;
  async function answer(pass){let q=await stu.evaluate(()=>assignment.questions[racer.state.order[racer.state.position]]);await stu.locator('[data-option="'+(pass?q.correctOptionId:q.options.find(x=>x.id!==q.correctOptionId).id)+'"]').click()}
  for(const mode of ['NB','TH','VD','TRAIN']){
   await stu.goto(link);await stu.locator('#practiceLevel').selectOption(mode);await stu.locator('#studentName').fill('Học sinh giả lập');await stu.locator('#studentClass').fill('4A');await stu.locator('#start').click();assert(await stu.locator('#studentClass').isVisible());
   await stu.locator('#studentClass').fill('3A');await stu.locator('#start').click();await stu.locator('[data-adventure-avatar="'+mode+'"]').first().waitFor();
   if(mode==='TRAIN'){
    await stu.getByText('Đã gửi kết quả lên máy chủ.',{exact:true}).waitFor({timeout:30000});
    networkFail=true;await sc.setOffline(true);await answer(false);await answer(true);await stu.getByText('Chưa gửi được; dữ liệu đang chờ gửi lại.',{exact:true}).waitFor({timeout:30000});await sc.setOffline(false);networkFail=false;await stu.evaluate(()=>ResultsSync.flush());
   }
   while(!await stu.locator('#result').count())await answer(true);
   await stu.getByText('Đã gửi kết quả lên máy chủ.',{exact:true}).waitFor({timeout:30000});
  }
  assert.equal(db.size,4);assert.equal([...db.values()].filter(x=>x.finished).length,4);assert.equal([...db.values()].find(x=>x.mode==='TRAIN').wrong,1);
  assert([...db.values()].every(x=>x.elapsed_seconds>=0&&x.progress_score===10));
  await p.getByRole('button',{name:'Cập nhật kết quả'}).click();await p.getByText('1 học sinh tự khai · 4 lượt bắt đầu · 4 lượt hoàn thành').waitFor();
  const dlP=p.waitForEvent('download');await p.getByRole('button',{name:'Xuất CSV chi tiết'}).click();const dl=await dlP;const csv=fs.readFileSync(await dl.path(),'utf8');assert.match(csv,/progress_score/);assert.match(csv,/elapsed_seconds/);assert.equal(csv.trim().split(/\r?\n/).length,5);
  assert.equal(new Set([...db.values()].map(x=>x.proof)).size,4);assert(!csv.includes([...db.values()][0].proof));p.on('dialog',d=>d.accept());await p.getByRole('button',{name:'Ngừng nhận kết quả'}).click();await p.getByText('Đã ngừng nhận kết quả; dữ liệu cũ vẫn được giữ.').waitFor();assert(closed.has(a.assignmentId));await p.getByRole('button',{name:'Mở lại nhận kết quả'}).click();await p.getByText('Đã mở lại nhận kết quả.').waitFor();assert(!closed.has(a.assignmentId));assert.deepEqual(errors,[]);console.log('PASS RC15.5 Chromium mocked REST: teacher auth/register, stable student link, grade validation, four modes, offline retry, 4 deduplicated runs, score/time, teacher summary and CSV. No real backend writes.');
 }finally{if(published&&fs.existsSync(published))fs.unlinkSync(published);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
