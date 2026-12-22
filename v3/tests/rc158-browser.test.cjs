/* Synthetic local UI test; no published real questions or backend writes. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),C=require('../js/core'),{fixture}=require('./core.test.cjs');
(async()=>{
 const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});const ctx=await b.newContext(),p=await ctx.newPage(),base=process.env.DTT_TEST_BASE;
 try{
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  let l=fixture('Tin học',3,1,'smart-synthetic'),a={schemaVersion:3,assignmentId:'rc158-synthetic',title:'Bộ đề RC158 giả lập',subject:l.subject,grade:3,semester:1,version:1,keyPoints:l.keyPoints,questions:C.flatten([l]).slice(0,10)};
  await p.goto(base);await p.evaluate(()=>Store.ready);let before=await p.evaluate(()=>JSON.stringify(Store.current().lessons));
  await p.locator('[data-page="smartExam"]').click();await p.locator('#seFiles').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(a))});await p.locator('#sePreview').getByText(/Bộ đề RC158 giả lập/).first().waitFor();
  await p.locator('#seSave').click();await p.locator('[data-se-edit]').waitFor();assert.equal(await p.evaluate(()=>SmartExam.latest(Store.current())[0].reviewStatus),'draft');
  await p.locator('[data-se-edit]').click();p.once('dialog',d=>d.accept());await p.locator('#seApprove').click();await p.locator('#sePractice').waitFor();
  assert.equal(await p.evaluate(()=>SmartExam.latest(Store.current())[0].reviewStatus),'approved');assert.equal(await p.evaluate(()=>JSON.stringify(Store.current().lessons)),before);
  await p.reload();await p.evaluate(()=>Store.ready);await p.locator('[data-page="smartExam"]').click();await p.locator('[data-se-edit]').click();await p.locator('#sePractice').waitFor();
  await p.locator('#sePractice').click();await p.locator('#seNames').fill('Tay đua thử');await p.locator('#seStart').click();await p.locator('#seSpeak').waitFor();assert.equal(await p.locator('#sePass,#seFail').count(),0);
  let wrongTested=false;
  for(let j=0;j<30;j++){let cur=await p.evaluate(()=>{let r=smartPractice.racers[0].state;return {finished:r.finished,q:smartPractice.qs[r.order[r.position]]}});if(cur.finished)break;let q=cur.q;if(q.type==='mcq'){if(!wrongTested){let wrong=q.options.find(o=>o.id!==q.correctOptionId);await p.locator('[data-option="'+wrong.id+'"]').click();await p.getByText(/Chưa đúng/).first().waitFor();assert.equal(await p.evaluate(()=>smartPractice.racers[0].state.position),0);wrongTested=true;continue}await p.locator('[data-option="'+q.correctOptionId+'"]').click()}else{await p.locator('#essay').fill(q.referenceAnswer);await p.locator('#essaySubmit').click()}}
  assert.equal(wrongTested,true);await p.getByText('Tất cả tay đua đã về đích!').waitFor();await p.locator('#seBack').click();await p.locator('#seAssign').waitFor();
  console.log('PASS RC15.8.1 Chromium SMART auto grade: wrong resets, correct advances, no teacher buttons.');
  await p.locator('#seAssign').click();assert.match(await p.locator('#seLink').inputValue(),/lesson.html\?a=se-rc158-synthetic-v1/);
  await p.locator('#seBack').click();await p.locator('#sePoints').click();p.once('dialog',d=>d.accept());await p.locator('#spOne').click();await p.locator('#spSave').click();await p.locator('#seApprove').waitFor();p.once('dialog',d=>d.accept());await p.locator('#seApprove').click();await p.locator('#seSession').waitFor();
  await p.locator('#seBack').click();await p.locator('#seClasses').click();await p.locator('#sclStudents').fill('HS001 | Học Sinh Thử');await p.locator('#sclSave').click();await p.locator('[data-scl-edit]').waitFor();await p.locator('#sclBack').click();await p.locator('[data-se-edit]').click();
  await p.locator('#seSession').click();await p.locator('#ssCreate').click();await p.locator('#sdAtt0').waitFor();await p.locator('#sdAtt0').selectOption('present');await p.locator('#sdAttendance').click();await p.locator('[data-sd-student]').click();for(let i=0;i<10;i++)await p.locator('#sm'+i).fill('1');await p.locator('#smSave').click();await p.locator('#smApprove').waitFor();p.once('dialog',d=>d.accept());await p.locator('#smApprove').click();await p.locator('#sdClose').waitFor();p.once('dialog',d=>d.accept());await p.locator('#sdClose').click();await p.waitForFunction(()=>Store.current().smartSessions[0].closed);assert.equal(await p.evaluate(()=>SmartClassroom.result(Store.current().smartSessions[0],Store.current().smartSessions[0].students[0]).score10),10);
  await p.reload();await p.evaluate(()=>Store.ready);assert.equal(await p.evaluate(()=>Store.current().smartSessions[0].closed),true);assert.equal(await p.evaluate(()=>JSON.stringify(Store.current().lessons)),before);
  console.log('PASS RC15.8 synthetic import → draft → review → persistence → homework link, old lessons unchanged.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
