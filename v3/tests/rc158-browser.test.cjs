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
  await p.locator('#seAssign').click();assert.match(await p.locator('#seLink').inputValue(),/lesson.html\?a=se-rc158-synthetic-v1/);
  console.log('PASS RC15.8 synthetic import → draft → review → persistence → homework link, old lessons unchanged.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
