const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const scope='https://fixture.test/dao-tri-thuc/v3/',prefix='dtt-v3:'+scope+':',lesson=scope+'published/a-legacy.json',privatePath=scope+'private.json',v2='dtt-v2:fixture',other='dtt-v3:https://fixture.test/alternate/:old';
function fixture(failCopy=false){
 let events={},deleted=[],claimed=false,db=new Map();
 const response=x=>({ok:true,text:x});
 const cache=(name,entries=[])=>{let m=new Map(entries);const c={keys:async()=>[...m.keys()].map(url=>({url})),match:async r=>m.get(r.url||r),put:async(r,v)=>{if(failCopy&&name.includes('rc158')&&r.url===lesson)throw Error('quota');m.set(r.url||r,v)},addAll:async xs=>{for(const x of xs)assert(fs.existsSync(path.join(root,new URL(x,scope).pathname.slice('/dao-tri-thuc/v3/'.length))))}};db.set(name,c);return c};
 const old=prefix+'old';cache(old,[[lesson,response('legacy published')],[privatePath,response('private')]]);cache(v2);cache(other);
 const ctx=vm.createContext({URL,location:{origin:'https://fixture.test'},self:{registration:{scope},addEventListener:(n,fn)=>events[n]=fn,skipWaiting(){},clients:{claim(){claimed=true}}},caches:{open:async n=>db.get(n)||cache(n),keys:async()=>[...db.keys()],delete:async n=>{deleted.push(n);return db.delete(n)}}});
 vm.runInContext(source+';globalThis.cacheName=CACHE;',ctx);return {ctx,events,db,deleted,old,claimed:()=>claimed};
}
async function trigger(event){let promise;event({waitUntil:p=>promise=p});await promise}
(async()=>{let a=fixture();await trigger(a.events.install);await trigger(a.events.activate);assert(a.claimed());assert(a.deleted.includes(a.old));assert(a.db.has(v2)&&a.db.has(other));assert.equal((await a.db.get(a.ctx.cacheName).match({url:lesson})).text,'legacy published');assert.equal(await a.db.get(a.ctx.cacheName).match({url:privatePath}),undefined);
 a=fixture(true);await trigger(a.events.install);await trigger(a.events.activate);assert(a.db.has(a.old));assert(a.db.has(v2)&&a.db.has(other));assert(a.claimed());
 const deployment=fs.readFileSync(path.join(root,'js/deployment.js'),'utf8'),store=fs.readFileSync(path.join(root,'js/store.js'),'utf8'),student=fs.readFileSync(path.join(root,'js/student.js'),'utf8'),app=fs.readFileSync(path.join(root,'js/app.js'),'utf8');
 assert(deployment.includes("storageKey:'daoTriThucV3'"));assert(store.includes("indexedDB.open(DB,1)"));assert(student.includes("get('a')"));assert(student.includes("fetch('published/'+id+'.json'"));assert(app.includes("lesson.html?a="));
 console.log('PASS RC15.7: SW shell paths, offline published cache carry-over, safe quota fallback, other cache scopes untouched, stable storage/link wiring (VM; not browser).');
})().catch(e=>{console.error(e);process.exitCode=1});
