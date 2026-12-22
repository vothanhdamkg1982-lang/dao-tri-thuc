const {chromium}=require('playwright'),assert=require('node:assert/strict'),{lesson,media}=require('./rc12-media.test.cjs'),{fixture}=require('./core.test.cjs'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true}),err=[];p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.accept());const base=process.env.DTT_TEST_BASE||'http://127.0.0.1:8765/';let published;
 fs.mkdirSync('test-output',{recursive:true});
 try{
  const l=lesson();await p.goto(base);await p.locator('h1').waitFor();
  assert.equal(await p.evaluate(()=>DTT_DEPLOYMENT.storageKey),'daoTriThucV3');
  assert.equal(await p.evaluate(()=>new URL(assignmentLink({assignmentId:'test123'})).pathname),'/dao-tri-thuc/v3/lesson.html');
  const oldV2=JSON.stringify({rosters:{'3A':['Giả lập V2']},history:[{note:'Chỉ dữ liệu giả lập'}]});
  await p.evaluate(raw=>localStorage.setItem('daoTriThucV2',raw),oldV2);
  await p.waitForFunction(async()=>{let reg=await navigator.serviceWorker.getRegistration();return !!reg&&reg.scope.endsWith('/dao-tri-thuc/v3/')});const old=fixture('Tin học',3,1,'legacy-rc12');await p.evaluate(old=>Store.change(s=>{s.lessons.push(old);s.rosters['4A']=['Học sinh giả lập 1','Học sinh giả lập 2','Học sinh giả lập 3'];s.settings.voice=false;s.settings.sound=false}),old);
  await p.locator('[data-page=ai]').click();await p.locator('#aigrade').selectOption('4');await p.locator('#inputJson').fill(JSON.stringify(l));await p.locator('#checkAI').click();
  assert.equal(await p.locator('#aiResult .dtt-image').count(),4);await p.waitForFunction(()=>[...document.querySelectorAll('#aiResult .dtt-image')].every(x=>x.complete&&x.naturalWidth>0));await p.screenshot({path:'test-output/rc12-import.png',fullPage:false});
  await p.locator('#saveAI').click();await p.locator('[data-images]').click();assert.equal(await p.locator('[data-media-question]').count(),16);await p.locator('[data-media-question="1"]').click();assert.equal(await p.locator('#mediaQ').inputValue(),'1');await p.locator('[data-media-question="0"]').click();assert.equal(await p.locator('#editPreview .dtt-image').count(),4);await p.locator('#approve').click();await p.locator('.badge.approved').waitFor();
  await p.reload();await p.evaluate(()=>Store.ready);await p.evaluate(()=>{bankFilter={subject:'Tin học',grade:4,semester:1};go('bank')});await p.locator('[data-edit]').click();
  // Remove required question image, save, and verify approval blocked. Re-add actual original PNG through file picker.
  await p.locator('#mediaRemove').click();await p.locator('#saveEdit').click();await p.locator('#approve').click();await p.waitForFunction(()=>document.getElementById('toast').textContent.includes('thiếu ảnh'));assert.match(await p.locator('#toast').textContent(),/thiếu ảnh/);
  const original=l.questions[0];await p.locator('#mediaAlt').fill(original.imageAlt);await p.locator('#mediaFile').setInputFiles({name:'restored.png',mimeType:'image/png',buffer:Buffer.from(original.imageUrl.split(',')[1],'base64')});
  await p.waitForFunction(()=>JSON.parse(document.getElementById('editJson').value).questions[0].imageStatus==='ready');
  await p.locator('#mediaTarget').selectOption(l.questions[0].correctOptionId);await p.locator('#mediaAlt').fill(media.imageAlt);await p.locator('#mediaFile').setInputFiles({name:'option.png',mimeType:'image/png',buffer:Buffer.from(media.imageUrl.split(',')[1],'base64')});
  await p.waitForFunction(()=>JSON.parse(document.getElementById('editJson').value).questions[0].options.some(o=>o.imageUrl));
  const essayIdx=l.questions.findIndex(q=>q.type==='essay');await p.locator('#mediaQ').selectOption(String(essayIdx));await p.locator('#mediaTarget').selectOption('answer');await p.locator('#mediaAlt').fill(media.imageAlt);await p.locator('#mediaFile').setInputFiles({name:'answer.png',mimeType:'image/png',buffer:Buffer.from(media.imageUrl.split(',')[1],'base64')});await p.waitForFunction(i=>!!JSON.parse(document.getElementById('editJson').value).questions[i].answerImage?.imageUrl,essayIdx);
  await p.locator('#saveEdit').click();await p.locator('#approve').click();await p.locator('.badge.approved').waitFor();
  assert.equal(await p.evaluate(()=>Store.active().find(x=>x.grade===4).questions.filter(q=>q.imageUrl).length),4);
  assert(await p.evaluate(()=>Store.active().find(x=>x.lessonId==='legacy-rc12').questions.length===16));
  // Use real projector UI and saved option-to-ID mapping, force first question only for deterministic testing.
  await p.evaluate(()=>{raceScope={subject:'Tin học',grade:4,semester:1};go('race')});
  await p.locator('#raceClass').selectOption('4A');await p.locator('#raceAttendance').click();await p.locator('#atAll').click();await p.locator('#atSaveRace').click();await p.locator('#startRace').click();
  // Race engine state uses shuffled indices. Ensure Q1 first in this isolated test.
  await p.evaluate(()=>{const r=race.lessonState,idx=race.qs.findIndex(q=>q.id==='Q01'||q.id==='Q1');if(idx>=0)r.order=[idx,...r.order.filter(i=>i!==idx)]});
  await p.locator('#nextRacer').click();await p.locator('#revealQuestion').waitFor({timeout:35000});await p.locator('#revealQuestion').click();await p.locator('#projectQuestion .dtt-image').first().waitFor();assert.equal(await p.locator('#projectQuestion .dtt-image').count(),2);
  await p.locator('#teacherAnswer').click();await p.locator('#teacherAnswerDialog[open] .dtt-image').first().waitFor();await p.screenshot({path:'test-output/rc12-answer.png'});await p.locator('#closeTeacherAnswer').click();await p.screenshot({path:'test-output/rc12-race.png'});
  // Run shared classroom queue through all 16 real judge UI events. First sprint above is actual; subsequent winners are controlled deterministically.
  const seen=[],called=[];
  for(let i=0;i<16;i++){
    if(i>0)await p.evaluate(()=>{const pool=RaceView.sprintPool(race.racers.map((_,i)=>i),race.served,race.lastServed);if(pool.reset)race.served=[];race.active=pool.pool[0];race.phase='winner';revealRaceQuestion(race)});
    seen.push(await p.evaluate(()=>race.qs[race.lessonState.order[race.lessonState.position]].id));called.push(await p.evaluate(()=>race.active));
    await p.locator(i%2?'#fail':'#pass').click();await p.locator('#continueRace').click();
  }
  assert.equal(new Set(seen).size,16);assert(await p.locator('#nextRacer').isDisabled());assert.equal(await p.evaluate(()=>race.lessonState.position),16);
  for(let i=0;i<15;i+=3)assert.equal(new Set(called.slice(i,i+3)).size,3);
  assert(called.every((v,i)=>i===0||v!==called[i-1]));
  await p.locator('#newRace').click();
  // Flexible teaching session: filter by learned levels, choose 5, then choose explicit questions, run exactly three.
  assert.equal(await p.locator('#raceOrdering').inputValue(),'easy');
  await p.locator('#raceQuestionScope').selectOption('NB,TH');await p.locator('#raceQuestionCount').selectOption('5');
  assert.equal(await p.locator('[data-race-question]:checked').count(),5);
  await p.locator('#raceClearQuestions').click();assert(await p.locator('#startRace').isDisabled());
  await p.locator('.race-question-config summary').click();
  const boxes=p.locator('[data-race-question]');const total=await boxes.count();assert.equal(total,12);
  for(let idx of [0,1,total-1])await boxes.nth(idx).check();
  assert.equal(await p.locator('#raceQuestionCount').inputValue(),'3');
  const selected=await p.locator('[data-race-question]:checked').evaluateAll(xs=>xs.map(x=>x.dataset.raceQuestion));
  await p.locator('#startRace').click();
  assert.deepEqual(await p.evaluate(()=>race.qs.map(q=>q.id).sort()),selected.sort());
  assert(await p.evaluate(()=>race.lessonState.order.every((v,i,a)=>!i||DTT.levels.indexOf(race.qs[a[i-1]].level)<=DTT.levels.indexOf(race.qs[v].level))));
  for(let i=0;i<3;i++){await p.evaluate(()=>{let s=RaceView.sprintPool(race.racers.map((_,i)=>i),race.served,race.lastServed);if(s.reset)race.served=[];race.active=s.pool[0];race.phase='winner';revealRaceQuestion(race)});await p.locator(i===1?'#fail':'#pass').click();await p.locator('#continueRace').click()}
  assert(await p.locator('#nextRacer').isDisabled());assert.equal(await p.evaluate(()=>race.lessonState.position),3);
  await p.locator('#newRace').click();await p.locator('#raceFlow').selectOption('practice');await p.locator('#startRace').click();
  assert.equal(await p.evaluate(()=>race.qs.length),3);assert(await p.evaluate(()=>race.racers.every(r=>r.state.order.every((v,i,a)=>!i||DTT.levels.indexOf(race.qs[a[i-1]].level)<=DTT.levels.indexOf(race.qs[v].level)))));
  await p.locator('#newRace').click();
  // Actual file bytes and media blocks for Word/PDF; only question/option media in student guide.
  const exportResult=await p.evaluate(async()=>{let ll=Store.active().find(x=>x.grade===4),qs=DTT.flatten([ll]),d={config:{school:'TEST',subject:ll.subject,grade:4,semester:1,year:'TEST'},version:1,review:qs,keyPoints:ll.keyPoints};let b=Docs.reviewBlocks(d,false),key=Docs.reviewBlocks(d,true);return {studentCount:b.filter(x=>x.type==='image').length,keyCount:key.filter(x=>x.type==='image').length,doc:Array.from(Docs.docx(b)),pdf:Array.from(await Docs.pdfWithMedia(b))}});
  assert.equal(exportResult.studentCount,5);assert.equal(exportResult.keyCount,11);fs.writeFileSync('test-output/rc12-images.docx',Buffer.from(exportResult.doc));fs.writeFileSync('test-output/rc12-images.pdf',Buffer.from(exportResult.pdf));assert(Buffer.from(exportResult.doc).includes(Buffer.from('word/media/image5.png')));assert.equal(Buffer.from(exportResult.pdf).subarray(0,4).toString(),'%PDF');
  const ass=await p.evaluate(()=>{let ll=Store.active().find(x=>x.grade===4);return createAssignment(ll.lessonTitle,ll,DTT.flatten([ll]),ll.keyPoints)});published=path.join(__dirname,'../published',ass.assignmentId+'.json');fs.writeFileSync(published,JSON.stringify(ass));
  let stu=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});stu.on('pageerror',e=>err.push(e.message));await stu.goto(base+'lesson.html?a='+ass.assignmentId);await stu.locator('#readGuide').click();assert.equal(await stu.locator('#guide .dtt-image').count(),5);await stu.locator('#studentName').fill('Học sinh thử');await stu.locator('#studentClass').fill('4A');await stu.locator('#start').click();await stu.locator('.question').waitFor();await stu.evaluate(()=>{const i=assignment.questions.findIndex(q=>q.imageUrl);racer.state.order=[i,...racer.state.order.filter(j=>j!==i)];render()});assert.equal(await stu.locator('main .dtt-image').count(),2);await stu.screenshot({path:'test-output/rc12-mobile.png'});
  // Original data survives reload and backup/restore round-trip without loss.
  await p.reload();await p.evaluate(()=>Store.ready);assert(await p.evaluate(async()=>{let before=Store.current(),copy=JSON.parse(JSON.stringify(before));Store.restore(copy);await Store.whenIdle();return Store.current().lessons.length===copy.lessons.length&&Store.active().find(x=>x.grade===4).questions.filter(q=>q.imageUrl).length===4&&Store.active().some(x=>x.lessonId==='legacy-rc12')}));
  assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV2')),oldV2);assert.deepEqual(err,[]);console.log('PASS RC12 browser: import, required-image guard, editor upload (question/option/essay answer), approval, projector, DOCX/PDF, mobile learner, reload/restore, old data.');
 }catch(e){await p.screenshot({path:'test-output/rc12-failure.png',fullPage:true}).catch(()=>{});throw e}finally{if(published&&fs.existsSync(published))fs.unlinkSync(published);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

