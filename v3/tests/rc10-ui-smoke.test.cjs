/* Lightweight DOM stubs exercise renders and event binding; not browser visual testing. */
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
let dom=new Map(),app,storage=new Map();
function node(id,tagName='DIV',value=''){return {id,tagName,value,innerHTML:'',textContent:'',hidden:false,checked:false,dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){},contains(){return false}},events:{},addEventListener(e,fn){this.events[e]=fn}}}
function performRender(s){for(let k of [...dom.keys()])if(!['app','toast','menu','voice','full'].includes(k))dom.delete(k);for(let m of s.matchAll(/<(input|select|textarea|div|button)[^>]*\bid="([^"]+)"[^>]*>/g)){let val=/\bvalue="([^"]*)"/.exec(m[0])?.[1]||'';let el=node(m[2],m[1].toUpperCase(),val);if(m[1]==='select'){let after=s.slice(m.index+m[0].length),inside=after.split('</select>')[0],opts=[...inside.matchAll(/<option value="([^"]*)"([^>]*)>/g)];el.value=(opts.find(o=>o[2].includes('selected'))||opts[0])?.[1]||''}dom.set(m[2],el)}}
app=node('app');Object.defineProperty(app,'innerHTML',{get(){return this._html||''},set(s){this._html=s;performRender(s)}});dom.set('app',app);for(let id of ['toast','menu','voice','full'])dom.set(id,node(id));
let doc={getElementById:id=>dom.get(id)||null,querySelectorAll(){return []},querySelector(){return null},createElement(){return {...node("curtain"),setAttribute(){}}},body:{append(){},classList:{remove(){},toggle(){}}}};
let ctx=vm.createContext({document:doc,window:{scrollTo(){},addEventListener(){},dispatchEvent(){}},navigator:{},indexedDB:require("./idb-stub.cjs")(),CustomEvent:class {constructor(type,opts){this.type=type;this.detail=opts.detail}},location:{protocol:'file:'},setTimeout(){return 1},clearTimeout(){},console,TextEncoder,TextDecoder,URL,Blob,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},confirm:()=>true,innerWidth:1440});
const files=['core','school','workspace','deployment','smart-exam','smart-classroom','store','roster-excel','report-xlsx','export','prompt','json-import','race-view','comment-bank','school-ui','batch','batch-ui','race-clock','workspace-ui','smart-classroom-ui','smart-exam-ui','app'];
for(let f of files)vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8'),ctx,{filename:f+'.js'});
function run(s){return vm.runInContext(s,ctx)}
(async()=>{await run("Store.ready");await Promise.resolve();assert.match(app.innerHTML,/Xin chào/);assert.match(app.innerHTML,/Mẫu cấu trúc đề/);
run("go('workspace')");assert.match(app.innerHTML,/Thông tin giáo viên/);
run("go('catalog')");assert.match(app.innerHTML,/Hoạt động trải nghiệm/);assert.match(app.innerHTML,/Lộ trình/);
run("go('templates')");assert.match(app.innerHTML,/Chưa có mẫu/);dom.get('newTemplate').events.click();assert.match(app.innerHTML,/Tạo mẫu cấu trúc đề/);dom.get('tmName').value='Mẫu thử';dom.get('tmSave').events.click();assert.equal(run('Store.current().examTemplates.length'),1);assert.match(app.innerHTML,/Mẫu thử/);await run("Store.whenIdle()");
run("go('exam')");dom.get('newDossier').events.click();assert.match(app.innerHTML,/Áp dụng mẫu đã lưu/);assert.match(app.innerHTML,/Lưu cấu trúc thành mẫu/);assert.match(app.innerHTML,/Số câu bắt buộc theo mức độ và hình thức/);
run("go('roster')");assert.match(app.innerHTML,/Tải mẫu Excel/);
run("go('smartExam')");assert.match(app.innerHTML,/SMART EXAM IMPORT/);assert.match(dom.get('seBank').innerHTML,/Chưa có bộ đề/);
assert(!dom.get('toast').textContent.includes('is not defined'));console.log('PASS RC10 UI render and template creation using DOM stubs (no browser rendering).')})().catch(e=>{console.error(e);process.exitCode=1});

