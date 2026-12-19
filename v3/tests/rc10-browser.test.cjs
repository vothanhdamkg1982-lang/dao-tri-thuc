const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 try{
   await page.addInitScript(()=>{if(!localStorage.getItem('daoTriThucV2'))localStorage.setItem('daoTriThucV2',JSON.stringify({rosters:{'3A':['DỮ LIỆU CŨ GIẢ LẬP']}}))});
   await page.goto(process.env.DTT_TEST_BASE||'http://127.0.0.1:8765/');
   await page.locator('h1').waitFor();
   assert.equal(await page.locator('.stat strong').first().textContent(),'0');
   assert.equal(await page.evaluate(()=>DTT_DEPLOYMENT.storageKey),'daoTriThucV3');
   assert.equal(await page.evaluate(()=>Store.current().rosters['3A']?.[0]),'DỮ LIỆU CŨ GIẢ LẬP');
   assert.equal(await page.evaluate(()=>Store.current().lessons.length),0);
   await page.locator('[data-page="workspace"]').click();
   await page.locator('#wTeacher').fill('Giáo viên TEST');await page.locator('#wSchool').fill('Trường TEST');await page.locator('#wSave').click();
   assert.match(await page.locator('h1').textContent(),/Giáo viên TEST/);
   await page.locator('[data-page="roster"]').click();
   await page.locator('#className').fill('3A');await page.locator('#students').fill('HS GIẢ LẬP A\nHS GIẢ LẬP B');await page.locator('#saveRoster').click();
   assert.equal(await page.evaluate(()=>Store.current().rosters['3A'].length),2);
   let ids=await page.evaluate(()=>School.students(Store.current(),'3A').map(x=>x.id));
   const oldYear=await page.evaluate(()=>Store.current().settings.year);
   const n=Number(oldYear.slice(0,4))+1;
   await page.locator('[data-page="workspace"]').click();await page.locator('#wYear').fill(n+'–'+(n+1));await page.locator('#wYearGo').click();
   assert.equal(await page.evaluate(()=>Object.keys(Store.current().rosters).length),0);
   await page.locator('[data-year]').click();
   assert.deepEqual(await page.evaluate(()=>School.students(Store.current(),'3A').map(x=>x.id)),ids);
   await page.locator('[data-page="templates"]').click();await page.locator('#newTemplate').click();await page.locator('#tmName').fill('Cấu trúc TEST');await page.locator('#tmSave').click();
   assert.equal(await page.evaluate(()=>Store.current().examTemplates.length),1);
   await page.locator('[data-use-template]').click();await page.locator('#buildMatrix').waitFor();
   await page.locator('[data-page="catalog"]').click();assert.match(await page.locator('#app').textContent(),/Hoạt động trải nghiệm/);
   await page.reload();await page.evaluate(()=>Store.ready);assert.equal(await page.evaluate(()=>Store.current().examTemplates.length),1);
   assert.deepEqual(await page.evaluate(()=>School.students(Store.current(),'3A').map(x=>x.id)),ids);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('daoTriThucV2')).rosters['3A'][0]),'DỮ LIỆU CŨ GIẢ LẬP');
   assert.deepEqual(errors,[]);
   fs.mkdirSync('test-output',{recursive:true});await page.screenshot({path:'test-output/rc10-home.png',fullPage:true});
   console.log('PASS RC10: V2 roster copy and unchanged legacy data, profile, roster, year archive/restore, template, catalog, reload.');
 }catch(e){
   fs.mkdirSync('test-output',{recursive:true});await page.screenshot({path:'test-output/rc10-failure.png',fullPage:true}).catch(()=>{});throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
