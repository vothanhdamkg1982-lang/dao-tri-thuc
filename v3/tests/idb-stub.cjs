// Minimal transaction stub for Node DOM tests; real semantics covered by Chromium tests.
module.exports=function makeIDB(){
 let stores=new Map(),created=false;
 const db={createObjectStore(n){stores.set(n,new Map())},close(){},transaction(names,mode){
  let tx={},draft=new Map([...stores].map(([n,m])=>[n,new Map(m)])),queue=[],aborted=false,running=false;
  function enqueue(fn){let r={};queue.push(()=>{r.result=fn();r.onsuccess?.()});return r}
  tx.objectStore=n=>({get:k=>enqueue(()=>structuredClone(draft.get(n).get(k))),getAll:()=>enqueue(()=>structuredClone([...draft.get(n).values()])),clear:()=>enqueue(()=>draft.get(n).clear()),put:(v,k)=>enqueue(()=>draft.get(n).set(k,structuredClone(v)))});
  tx.abort=()=>{aborted=true};setImmediate(()=>{try{while(queue.length&&!aborted)queue.shift()();if(aborted)tx.onabort?.();else{if(mode==='readwrite')stores=draft;tx.oncomplete?.()}}catch(e){tx.error=e;tx.onabort?.()}});return tx}};
 return {open(){let r={result:db};setImmediate(()=>{if(!created){created=true;r.onupgradeneeded?.()}r.onsuccess?.()});return r}};
}
