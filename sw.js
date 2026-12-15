/* Đảo Tri Thức V2.5.0 — explicit public static assets only. */
importScripts('./pwa-files.js');
const VERSION='2.5.0', PREFIX='dtt-pwa:'+self.registration.scope+':', CORE=PREFIX+VERSION+':core', PACK=PREFIX+VERSION+':pack';
const scope=new URL(self.registration.scope), url=p=>new URL(p,scope).href;
const coreSet=new Set(DTT_CORE.map(url)),packSet=new Set(DTT_PACK.map(url));
const marker=url('__dtt_pack_ready__');
let job=null;
const request=p=>new Request(p,{cache:'reload',credentials:'omit',redirect:'error'});
// Reuse only verified supplemental assets from the known RC3, RC2 or V2.4.10 cache.
async function reusePack(){const keysBefore=await caches.keys();const previous=['2.5.0-RC3','2.5.0-RC2','2.4.10'].map(v=>PREFIX+v+':pack').find(k=>keysBefore.includes(k));if(!previous)return;const old=await caches.open(previous),next=await caches.open(PACK);for(const rel of DTT_PACK){const k=url(rel),r=await old.match(k);if(!r||!r.ok||r.redirected)continue;const raw=await r.clone().arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');if(hash===DTT_PACK_SHA256[rel])await next.put(k,r);}const keys=new Set((await next.keys()).map(r=>r.url));if([...packSet].every(k=>keys.has(k)))await next.put(marker,new Response(VERSION));}
self.addEventListener('install',e=>e.waitUntil((async()=>{try{const c=await caches.open(CORE);await c.addAll([...coreSet].map(request));await reusePack();}catch(err){await caches.delete(CORE);await caches.delete(PACK);throw err;}})()));
// No automatic skipWaiting; an open lesson stays on its old release.
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CORE&&k!==PACK)await caches.delete(k);await self.clients.claim();})()));
function assetKey(u){if(u.search && !/^\?v=\d+$/.test(u.search))return null;return u.origin+u.pathname;}
async function audioRange(res,range){const b=await res.arrayBuffer(),len=b.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);let start,end;if(m&&(m[1]||m[2])){if(!m[1]){start=Math.max(0,len-Number(m[2]));end=len-1;}else{start=Number(m[1]);end=m[2]?Math.min(len-1,Number(m[2])):len-1;}}if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=len||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${len}`}});return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${len}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||r.headers.has('Authorization')||r.headers.has('apikey'))return;
 if(r.mode==='navigate'){
  const rel=u.pathname.slice(scope.pathname.length);const page=rel===''||rel==='index.html'?'index.html':rel==='lesson.html'?'lesson.html':null;
  if(page)e.respondWith((async()=>{const c=await caches.open(CORE);return await c.match(url(page))||fetch(r);})());
  else e.respondWith(fetch(r).catch(async()=> await (await caches.open(CORE)).match(url('offline.html'))||Response.error()));return;
 }
 const key=assetKey(u);if(!key||(!coreSet.has(key)&&!packSet.has(key)))return;
 e.respondWith((async()=>{const c=await caches.open(coreSet.has(key)?CORE:PACK),cached=await c.match(key);if(!cached)return fetch(r);const range=r.headers.get('Range');return range&&key.endsWith('.mp3')?audioRange(cached,range):cached;})());
});
async function status(){const c=await caches.open(PACK),keys=new Set((await c.keys()).map(r=>r.url)),count=[...packSet].filter(k=>keys.has(k)).length;const shellKeys=new Set((await (await caches.open(CORE)).keys()).map(r=>r.url));return {version:VERSION,coreReady:[...coreSet].every(k=>shellKeys.has(k)),count,total:packSet.size,ready:count===packSet.size&&keys.has(marker),busy:!!job};}
async function download(port){const c=await caches.open(PACK);await c.delete(marker);const existing=new Set((await c.keys()).map(r=>r.url));let count=[...packSet].filter(k=>existing.has(k)).length;port.postMessage({progress:count,total:packSet.size});const missing=[...packSet].filter(k=>!existing.has(k));for(let i=0;i<missing.length;i+=12){const batch=missing.slice(i,i+12);await c.addAll(batch.map(request));count+=batch.length;port.postMessage({progress:count,total:packSet.size});}await c.put(marker,new Response(VERSION));}
self.addEventListener('message',e=>{const port=e.ports[0],source=e.source;if(!port||!source?.url||!source.url.startsWith(scope.href))return;const type=e.data?.type;e.waitUntil((async()=>{try{if(type==='download'){if(job)throw Error('Gói đang tải ở cửa sổ khác.');job=download(port);try{await job}finally{job=null}}else if(type==='remove'){if(job)throw Error('Đang tải, chưa thể xóa.');await caches.delete(PACK);}else if(type!=='status')throw Error('Yêu cầu không hợp lệ.');port.postMessage({ok:true,...await status()});}catch(err){port.postMessage({ok:false,error:String(err.message||err),...await status()});}})());});
