const assert=require('node:assert/strict'),{chromium}=require('playwright'),{fixture}=require('./core.test.cjs'),{media}=require('./rc12-media.test.cjs');
(async()=>{const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});const ctx=await browser.newContext();const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const base=process.env.DTT_TEST_BASE||'http://127.0.0.1:8765/';
try{
 const l=fixture('Tin học',3,1,'migration');Object.assign(l.questions[0],media);Object.assign(l.questions[1],media);
 const raw=JSON.stringify({schemaVersion:3,lessons:[l],rosters:{'3A':['HS GIẢ LẬP']},dossiers:[],assignments:[],history:[{id:'test',name:'Giả lập',count:1}],settings:{school:'Trường thử',year:'2026–2027',voice:false,sound:false,publicBase:'',principal:'',teacher:'GV thử'}});
 // Seed old state BEFORE loading the app. No real student data.
 await p.addInitScript(r=>{if(localStorage.getItem('rc13-test-seeded')===null){localStorage.setItem('daoTriThucV3',r);localStorage.setItem('daoTriThucV2',JSON.stringify({rosters:{'5A':['CŨ']},lessons:[{old:true}]}));localStorage.setItem('rc13-test-seeded','1')}},raw);
 await p.goto(base);await p.evaluate(()=>Store.ready);assert.equal(await p.evaluate(()=>Store.error()),'');assert.deepEqual(await p.evaluate(()=>Store.active()[0].questions[0].imageUrl),media.imageUrl);assert.equal(await p.evaluate(()=>Store.current().rosters['3A'][0]),'HS GIẢ LẬP');assert.equal(await p.evaluate(()=>Store.current().history[0].id),'test');assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV3')),raw);
 const count=()=>p.evaluate(()=>new Promise((res,rej)=>{const r=indexedDB.open('dtt-rc13:daoTriThucV3');r.onsuccess=()=>{let db=r.result,t=db.transaction('media'),q=t.objectStore('media').count();q.onsuccess=()=>{res(q.result);db.close()}};r.onerror=()=>rej(r.error)}));assert.equal(await count(),1);
 // Use large synthetic records; data above localStorage quota, only one shared image.
 const many=Array.from({length:700},(_,i)=>({...l,lessonId:'large-'+i,questions:l.questions.map(q=>({...q}))}));
 await p.evaluate(m=>{Store.change(s=>s.lessons.push(...m));return Store.whenIdle()},many);
 assert.equal(await p.evaluate(()=>Store.error()),'');assert(await p.evaluate(()=>JSON.stringify(Store.current()).length>5*1024*1024));assert.equal(await count(),1);assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV3')),raw);
 await p.reload();await p.evaluate(()=>Store.ready);assert.equal(await p.evaluate(()=>Store.active().length),701);
 // Save via normal UI (draft import) and verify after reload.
 let extra=fixture('Tin học',3,1,'extra');await p.locator('[data-page=ai]').click();await p.locator('#inputJson').fill(JSON.stringify(extra));await p.locator('#checkAI').click();await p.locator('#saveAI').click();await p.evaluate(()=>Store.whenIdle());assert.equal(await p.evaluate(()=>Store.active().length),702);
 // Concurrent stale-tab write rejected atomically. Backup recovery contains unsaved draft.
 const other=await ctx.newPage();await other.goto(base);await other.evaluate(()=>Store.ready);
 assert.equal(await p.evaluate(()=>{Store.change(s=>s.settings.teacher='GV đã lưu');return Store.whenIdle()}),true);
 assert.equal(await other.evaluate(()=>{Store.change(s=>s.settings.teacher='Không ghi đè');return Store.whenIdle()}),false);assert.match(await other.evaluate(()=>Store.error()),/tab khác/);assert.match(await other.evaluate(()=>Store.recovery()),/Không ghi đè/);await other.close();
 await p.reload();await p.evaluate(()=>Store.ready);assert.equal(await p.evaluate(()=>Store.current().settings.teacher),'GV đã lưu');assert.equal(await p.evaluate(()=>Store.active().length),702);assert.equal(await p.evaluate(()=>localStorage.getItem('daoTriThucV3')),raw);
 // Backups remain conventional V3 with images embedded. Restore validates data.
 assert.equal(await p.evaluate(()=>{let v=JSON.parse(Store.raw());Store.restore(v);return Store.whenIdle()}),true);assert.deepEqual(await p.evaluate(()=>Store.active()[0].questions[0].imageUrl),media.imageUrl);
 // A quota failure must not overwrite the successfully saved state.
 await p.evaluate(()=>{window.realPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw new DOMException('Simulated quota','QuotaExceededError')}});
 assert.equal(await p.evaluate(()=>{Store.change(s=>s.settings.teacher='Không đủ dung lượng');return Store.whenIdle()}),false);
 assert.match(await p.evaluate(()=>Store.error()),/dung lượng/);assert.match(await p.evaluate(()=>Store.recovery()),/Không đủ dung lượng/);
 await p.reload();await p.evaluate(()=>Store.ready);assert.equal(await p.evaluate(()=>Store.current().settings.teacher),'GV đã lưu');
 assert.deepEqual(errors,[]);console.log('PASS RC13 migration; >5 MiB data; media deduplication; import/reload; stale tab protection; V3 backup/restore; old RC12 retained.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
