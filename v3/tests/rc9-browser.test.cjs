const {chromium}=require('playwright'),assert=require('node:assert/strict'),{fixture}=require('./core.test.cjs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());let base=process.env.DTT_TEST_BASE||'http://127.0.0.1:8799/';
 await p.goto(base);await p.locator('h1').waitFor();
 await p.locator('[data-page=batch]').click();
 assert.match(await p.locator('#batchPrompt').inputValue(),/batchVersion/);
 const a={...fixture('Tin học',3,1,'a'),lessonNumber:'1'},b={...fixture('Tin học',3,2,'b'),lessonNumber:'2'},manifest=[a,b].map(({semester,lessonNumber,lessonTitle})=>({semester,lessonNumber,lessonTitle}));
 const batch={batchVersion:1,subject:a.subject,grade:a.grade,textbook:a.textbook,semesterScope:0,manifest,lessons:[a,b]};
 await p.locator('#batchInput').fill(JSON.stringify({...batch,lessons:[a]}));await p.locator('#batchCheck').click();assert.match(await p.locator('#batchResult').textContent(),/Thiếu/);
 await p.locator('#batchInput').fill(JSON.stringify(batch));await p.locator('#batchCheck').click();assert.match(await p.locator('#batchResult').textContent(),/32 câu/);
 await p.locator('#batchConfirmed').check();await p.locator('#batchSave').click();assert.equal(await p.locator('.badge.draft').count(),1);
 assert.equal(await p.evaluate(()=>Store.current().lessons.length),2);
 await p.locator('[data-edit]').click();await p.locator('#approve').click();await p.locator('.badge.approved').waitFor();
 await p.evaluate(async()=>{await Store.whenIdle();Store.change(s=>{s.rosters['3A']=['HS thử A','HS thử B'];s.settings.voice=false;s.settings.sound=false;s.settings.raceMusic=false;s.settings.timerMCQ=2;s.settings.timerEssay=2});return Store.whenIdle()});
 await p.locator('[data-page=race]').click();await p.locator('#raceClass').selectOption('3A');await p.locator('#raceAttendance').click();await p.locator('#atAll').click();await p.locator('#atSaveRace').click();await p.locator('#startRace').click();await p.locator('#nextRacer').click();
 await p.locator('#revealQuestion').click({timeout:30000});await p.locator('#clockDisplay').waitFor();assert.match(await p.locator('#clockDisplay').textContent(),/\d s/);
 await p.locator('#clockPause').click();assert.match(await p.locator('#clockLabel').textContent(),/Tạm dừng/);await p.locator('#clockPause').click();await p.waitForFunction(()=>document.querySelector('#clockLabel')?.textContent.includes('Hết giờ'),{},{timeout:5000});
 assert.equal(await p.evaluate(()=>Store.current().evidence?.length||0),0);await p.locator('#clockToggle').click();assert.match(await p.locator('#clockLabel').textContent(),/Không giới hạn/);
 await p.locator('#teacherAnswer').click();assert(await p.locator('#teacherAnswerDialog[open]').isVisible());await p.locator('#closeTeacherAnswer').click();await p.locator('#pass').click();assert.match(await p.locator('#raceStage .stage-celebration.stage-result strong').textContent(),/1\/16/);
 assert.deepEqual(errors,[]);console.log('PASS RC9 browser: batch check/import/draft/approval, attendance/racing, clock pause/expiry/off, answer and judgement.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
