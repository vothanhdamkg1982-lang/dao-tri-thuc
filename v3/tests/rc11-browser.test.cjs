const {chromium}=require('playwright'),assert=require('node:assert/strict'),{fixture}=require('./core.test.cjs'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true});
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 try{
  await p.goto(process.env.DTT_TEST_BASE||'http://127.0.0.1:8765/');await p.locator('h1').waitFor();
  // Simulate additive migration from RC10 without touching a different local storage key.
  await p.evaluate(()=>{let s=JSON.parse(localStorage.getItem(DTT_DEPLOYMENT.storageKey));delete s.learningPlans;localStorage.setItem(DTT_DEPLOYMENT.storageKey,JSON.stringify(s))});await p.reload();
  await p.locator('[data-page=plans]').click();await p.locator('#planNew').click();
  await p.locator('#plSource').fill('Mục lục giả lập (TEST)');
  await p.locator('#plRows').fill('1 | Bài kiểm thử a\n2 | Bài kiểm thử b');
  await p.locator('#plConfirm').check();await p.locator('#planSave').click();
  assert.equal(await p.locator('[data-plan-status=missing]').count(),2);
  await p.locator('#planBatch').click();
  assert.equal(await p.locator('#batchSemester').inputValue(),'1');
  assert.equal(await p.locator('#batchCount').inputValue(),'2');
  assert(await p.locator('#batchCount').isDisabled());
  assert.match(await p.locator('#batchExpected').inputValue(),/HK1 \| 2 \| Bài kiểm thử b/);
  const a={...fixture('Tin học',3,1,'a'),lessonNumber:'1'},b={...fixture('Tin học',3,1,'b'),lessonNumber:'2'};
  const manifest=[a,b].map(({semester,lessonNumber,lessonTitle})=>({semester,lessonNumber,lessonTitle}));
  const batch={batchVersion:1,subject:a.subject,grade:a.grade,textbook:a.textbook,semesterScope:1,manifest,lessons:[a,b]};
  await p.locator('#batchInput').fill(JSON.stringify({...batch,lessons:[a],manifest:manifest.slice(0,1)}));await p.locator('#batchCheck').click();assert.match(await p.locator('#batchResult').textContent(),/dự kiến|khớp danh mục/);
  await p.locator('#batchInput').fill(JSON.stringify(batch));await p.locator('#batchCheck').click();assert.match(await p.locator('#batchResult').textContent(),/32 câu/);
  await p.locator('#batchConfirmed').check();await p.locator('#batchSave').click();await p.locator('[data-edit]').first().click();await p.locator('#approve').click();
  await p.locator('[data-page=plans]').click();await p.locator('[data-plan-open]').click();
  assert.equal(await p.locator('[data-plan-status=approved]').count(),1);assert.equal(await p.locator('[data-plan-status=draft]').count(),1);
  // Extra book must not pollute the inventory or the plan's bank view.
  const outsider={...a,lessonId:'test-other-book',textbook:'Bộ sách GIẢ LẬP khác'};
  await p.evaluate(l=>Store.change(s=>s.lessons.push(l)),outsider);
  await p.locator('#planBank').click();assert.equal(await p.locator('[data-edit]').count(),2);
  await p.locator('[data-page=plans]').click();await p.locator('[data-plan-open]').click();
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#planExport').click()]);fs.mkdirSync('test-output',{recursive:true});await download.saveAs('test-output/rc11-manifest.json');
  const exp=JSON.parse(fs.readFileSync('test-output/rc11-manifest.json'));assert.equal(exp.manifest.length,2);assert(!exp.questions&&!exp.rosters&&!exp.id);
  await p.screenshot({path:'test-output/rc11-plan.png',fullPage:true});
  await p.reload();await p.locator('[data-page=plans]').click();await p.locator('[data-plan-open]').click();assert.equal(await p.locator('[data-plan-status=approved]').count(),1);
  await p.locator('#planDelete').click();assert.equal(await p.evaluate(()=>Store.current().lessons.length),3);
  assert.deepEqual(errors,[]);console.log('PASS RC11: confirmed plan, additive migration, locked batch, scope error, draft/approval tracking, book isolation, export, reload, safe deletion.');
 }catch(e){fs.mkdirSync('test-output',{recursive:true});await p.screenshot({path:'test-output/rc11-failure.png',fullPage:true}).catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
