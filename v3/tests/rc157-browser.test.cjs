/* Chromium offline migration of a synthetic cached public lesson. No Supabase writes. */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),C=require('../js/core'),{fixture}=require('./core.test.cjs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const context=await browser.newContext(),p=await context.newPage(),base=process.env.DTT_TEST_BASE;
 try{
  const lesson=fixture('Tin học',3,1,'rc157-cache'),a={schemaVersion:3,assignmentId:'rc157-cached-link',version:1,title:'RC157 Bài giao giả lập',subject:lesson.subject,grade:3,semester:1,keyPoints:lesson.keyPoints,questions:C.levels.map(level=>C.flatten([lesson]).find(q=>q.level===level&&q.type==='mcq'))};C.validateAssignment(a);
  await p.goto(base+'published/nonexistent-rc157.html'); // 404 without registering a SW
  const old='dtt-v3:'+base+':rc156-fixture',other='dtt-v2:rc157-sentinel';
  await p.evaluate(async({a,base,old,other})=>{const c=await caches.open(old);await c.put(base+'published/'+a.assignmentId+'.json',new Response(JSON.stringify(a),{headers:{'Content-Type':'application/json'}}));await caches.open(other);localStorage.setItem('daoTriThucV2','{"sentinel":"keep"}')},{a,base,old,other});
  await p.goto(base);await p.evaluate(()=>Store.ready);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert(await p.evaluate(async({base,a})=>!!await (await caches.open('dtt-v3:'+base+':20261222-rc158-uat-final-integration')).match(base+'published/'+a.assignmentId+'.json'),{base,a}));
  assert(await p.evaluate(async({old,other})=>{let k=await caches.keys();return !k.includes(old)&&k.includes(other)},{old,other}));
  assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV2')),'{"sentinel":"keep"}');
  await context.setOffline(true);await p.goto(base+'lesson.html?a='+a.assignmentId);await p.getByText(a.title,{exact:true}).waitFor();await p.locator('#studentName').fill('Học sinh giả lập');await p.locator('#studentClass').fill('3A');await p.locator('#start').click();await p.locator('[data-option]').first().waitFor();const correct=await p.evaluate(()=>assignment.questions[racer.state.order[racer.state.position]].correctOptionId);await p.locator('[data-option='+JSON.stringify(correct)+']').click();assert.equal(await p.evaluate(()=>racer.state.position),1);
  console.log('PASS RC15.7 Chromium: published cache preserved on activation, V2 sentinel unchanged, old-format link opens and starts offline. Synthetic fixture only.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
