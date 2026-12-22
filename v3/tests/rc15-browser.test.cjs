/* Real Chromium UI; all fixtures local to the test server/browser context. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{fixture}=require('./core.test.cjs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());const base=process.env.DTT_TEST_BASE;let published;
 fs.mkdirSync('test-output',{recursive:true});
 const confirmLevel=async(page,level)=>{await page.locator('[data-adventure-avatar="'+level+'"]').first().waitFor();assert(await page.locator('[data-adventure="'+level+'"]').count());};
 const shot=async(page,name)=>page.screenshot({path:'test-output/rc15-'+name+'.png'});
 try{
  await p.addInitScript(()=>{window.testOscillatorStarts=0;const original=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.testOscillatorStarts++;return original.apply(this,a)};});
  await p.goto(base);await p.locator('h1').waitFor();await p.evaluate(()=>Store.ready);
  const l=fixture('Tin học',3,1,'rc15-browser-fixture'),oldV2='{"test":"V2 untouched"}';await p.evaluate(({l,oldV2})=>{localStorage.setItem('daoTriThucV2',oldV2);Store.change(s=>{s.lessons.push(l);s.rosters['3A']=['HS Test 1','HS Test 2','HS Test 3','HS Test 4'];Object.assign(s.settings,{voice:false,sound:true,raceMusic:true,raceTimer:true})})},{l,oldV2});await p.evaluate(()=>Store.whenIdle());
  await p.locator('[data-page=race]').click();await p.locator('#raceClass').selectOption('3A');await p.locator('#raceAttendance').click();await p.locator('#atAll').click();await p.locator('#atSaveRace').click();
  await p.locator('#raceClearQuestions').click();await p.locator('.race-question-config summary').click();for(const level of ['NB','TH','VD'])await p.locator('[data-race-question="'+l.questions.find(q=>q.level===level&&q.type==='mcq').id+'"]').check();
  await p.locator('#startRace').click();assert.equal(await p.locator('[data-lane-index]').count(),4);
  const seen=[],winners=[];
  for(const level of ['NB','TH','VD']){
   await confirmLevel(p,level);await shot(p,level+'-desktop');
   await p.locator('#nextRacer').click();await p.locator('#raceStage.stage-running').waitFor({timeout:20000});
   await p.waitForFunction(()=>Object.values(race.positions).some(x=>x>0));await confirmLevel(p,level);
   await p.locator('#revealQuestion').waitFor({timeout:35000});await p.locator('#revealQuestion').click();
   assert.equal(await p.evaluate(()=>race.qs[race.lessonState.order[race.lessonState.position]].level),level);
   seen.push(await p.evaluate(()=>race.qs[race.lessonState.order[race.lessonState.position]].id));winners.push(await p.evaluate(()=>race.active));
   if(level==='NB'){await p.waitForFunction(()=>race.clock?.snap().state==='running');let sec=await p.evaluate(()=>race.clock.snap().seconds);await p.waitForFunction(n=>race.clock.snap().seconds<n,sec);await p.locator('#clockPause').click();assert.equal(await p.evaluate(()=>race.clock.snap().state),'paused');await p.locator('#clockToggle').click();assert.equal(await p.evaluate(()=>race.clock.snap().state),'off');await p.locator('#clockToggle').click();await p.waitForFunction(()=>race.clock.snap().state==='running');await p.locator('#teacherAnswer').click();assert(await p.locator('#teacherAnswerDialog[open]').isVisible());await p.locator('#closeTeacherAnswer').click();}
   await p.locator('#pass').click();await p.locator('#continueRace').click();
  }
  assert.equal(new Set(seen).size,3);assert.equal(new Set(winners).size,3);assert(await p.locator('#nextRacer').isDisabled());assert(await p.locator('.adventure-ranking').first().isVisible());await shot(p,'rank');
  assert(await p.evaluate(()=>window.testOscillatorStarts>0),'real WebAudio oscillators scheduled');
  console.log('PASS RC15: NB/TH/VD real sprints, automatic switching, distinct winners/questions, timer, answer dialog, ranking, WebAudio scheduling.');
  await p.locator('#newRace').click();await p.locator('#raceAdventureMode').selectOption('train');await p.locator('#mode').selectOption('team');await p.locator('#teamCount').selectOption('2');await p.locator('#startRace').click();
  await confirmLevel(p,'TRAIN');assert.equal(await p.locator('[data-lane-index]').count(),2);await shot(p,'TRAIN-desktop');await p.locator('.stage-audio summary').click();await p.locator('#testRaceMC').click();let voice=await p.locator('[data-mc-status]').textContent();assert(voice.trim());console.log('MC on runner: '+voice+' (voice output not acoustically verified)');await p.locator('.stage-audio summary').click();
  await p.locator('#nextRacer').click();await p.locator('#raceStage.stage-running').waitFor({timeout:20000});await confirmLevel(p,'TRAIN');await p.locator('#revealQuestion').waitFor({timeout:35000});await p.locator('#revealQuestion').click();assert.equal(await p.locator('#respondent').inputValue(),'');await p.locator('#respondent').selectOption({index:1});await p.locator('#pass').click();await p.locator('#continueRace').click();await confirmLevel(p,'TRAIN');await p.locator('#newRace').click();
  console.log('PASS RC15: TRAIN actual sprint, two teams, explicit responder, train persists across levels, MC control status.');
  const a=await p.evaluate(()=>{let l=Store.active().find(x=>x.lessonId==='rc15-browser-fixture');return createAssignment(l.lessonTitle,l,DTT.flatten([l]),l.keyPoints)});
  published=path.join(__dirname,'../published',a.assignmentId+'.json');fs.writeFileSync(published,JSON.stringify(a));
  await p.evaluate(()=>Store.whenIdle());await p.reload();await p.evaluate(()=>Store.ready);assert(await p.evaluate(()=>Store.active().some(x=>x.lessonId==='rc15-browser-fixture'&&x.questions.length===16)));assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV2')),oldV2);
  const stu=await browser.newPage({viewport:{width:390,height:844}});stu.on('pageerror',e=>errors.push(e.message));
  const url=base+'lesson.html?a='+a.assignmentId;
  for(const level of ['NB','TH','VD','TRAIN','all']){
   await stu.goto(url);await stu.locator('#practiceLevel').selectOption(level);await stu.locator('#studentName').fill('HS test');await stu.locator('#studentClass').fill('3A');await stu.locator('#start').click();await confirmLevel(stu,level==='all'?'NB':level);
   assert(await stu.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile horizontal overflow '+level);await shot(stu,level+'-mobile');
   let act=async(pass)=>{let q=await stu.evaluate(()=>assignment.questions[racer.state.order[racer.state.position]]);if(q.type==='mcq'){await stu.locator('[data-option="'+(pass?q.correctOptionId:q.options.find(o=>o.id!==q.correctOptionId).id)+'"]').click()}else{await stu.locator('#essay').fill(pass?q.referenceAnswer:q.examplesRejected[0]);await stu.locator('#essaySubmit').click()}};
   await stu.locator('#homeTimer').click();assert.match(await stu.locator('#homeClock').textContent(),/Không giới hạn/);await stu.locator('#homeSound').click();await act(true);assert.equal(await stu.evaluate(()=>racer.state.position),1);await act(false);assert.equal(await stu.evaluate(()=>racer.state.position),0);
   if(level==='all'){let levels=[];for(let i=0;i<a.questions.length;i++){let current=await stu.evaluate(()=>assignment.questions[racer.state.order[racer.state.position]].level);levels.push(current);await confirmLevel(stu,current);await act(true)}assert.deepEqual([...new Set(levels)],['NB','TH','VD']);assert(await stu.locator('#result').isVisible());await stu.reload();await stu.locator('#start').click();assert(await stu.locator('#result').isVisible());}
  }
  assert.deepEqual(errors,[]);console.log('PASS RC15: 5 learner modes mobile, timer/sound toggle, correct/wrong, full 16-question chain & reload, stable assignment URL, real IndexedDB reload + unchanged V2 sentinel, no JS page errors.');
 }catch(e){await shot(p,'failure').catch(()=>{});throw e}finally{if(published&&fs.existsSync(published))fs.unlinkSync(published);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
