/* V3 cache distinct from legacy. No private workspace data or exam files. */
const PREFIX='dtt-v3:'+self.registration.scope+':',CACHE=PREFIX+'20261222-rc159-auto-share',SHELL=['js/auto-share.js','js/auto-share-ui.js','js/smart-classroom.js','js/smart-classroom-ui.js','js/smart-exam.js','js/smart-exam-ui.js','data/schema-smart-exam.json','js/results-config.js','js/results-sync.js','js/results-teacher.js','js/app.js?v=rc154-homework','js/student.js?v=rc154-homework','./','index.html','lesson.html','css/app.css','css/app.css?v=rc15-tri-adventure','js/core.js','js/core.js?v=rc15-tri-adventure','js/school.js','js/comment-bank.js','js/school-ui.js','js/school-ui.js?v=rc15-tri-adventure','js/deployment.js','js/workspace.js','js/workspace-ui.js','js/store.js','js/store.js?v=rc15-tri-adventure','js/prompt.js','js/json-import.js','js/roster-excel.js','js/report-xlsx.js','js/export.js','js/qr.js','js/race-view.js','js/race-view.js?v=rc15-tri-adventure','js/batch.js','js/batch-ui.js','js/race-clock.js','js/media-editor.js','js/media-editor.js?v=rc15-tri-adventure','js/app.js','js/app.js?v=rc15-tri-adventure','js/student.js','js/student.js?v=rc15-tri-adventure','assets/brand.svg','assets/race-hero.webp','manifest.webmanifest','assets/pwa/icon-192.png','assets/pwa/icon-512.png','assets/pwa/icon-maskable-512.png','data/schema-v3.json','assets/fonts/LiberationSerif-Regular.ttf','assets/fonts/LiberationSerif-Bold.ttf'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
// Keep already cached public lesson JSON through a shell upgrade. If quota/copy fails,
 // retain the old scoped cache so offline links still have a fallback. Never touch V2 caches.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const next=await caches.open(CACHE),published=new URL('published/',self.registration.scope).href;
 for(const n of (await caches.keys()).reverse()){
  if(n===CACHE||!(n.startsWith(PREFIX)||n.startsWith('dtt-pwa:'+self.registration.scope+':')))continue;
  try{
   const old=await caches.open(n);
   for(const req of await old.keys())if(req.url.startsWith(published)&&!new URL(req.url).searchParams.has('verify')&&!await next.match(req)){
    const response=await old.match(req);if(response?.ok)await next.put(req,response);
   }
   await caches.delete(n);
  }catch{/* preserve old cache if copying failed */}
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;if(u.pathname.includes('/published/')&&u.searchParams.has('verify')){e.respondWith(fetch(e.request));return}if(u.pathname.includes('/published/')){e.respondWith(fetch(e.request).then(r=>{if(r.ok){let clone=r.clone();caches.open(CACHE).then(c=>c.put(e.request,clone))}return r}).catch(()=>caches.match(e.request).then(r=>r||new Response('Offline',{status:503}))));return}e.respondWith(fetch(e.request).then(r=>{if(r.ok&&SHELL.some(x=>new URL(x,self.registration.scope).pathname===u.pathname)){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||new Response('Offline',{status:503}))))});

