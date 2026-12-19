const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),C=require('../js/core'),{fixture}=require('./core.test.cjs');
let old=JSON.stringify({rosters:{'3A':['Tên thử']},banks:[{questions:[{q:'Câu cũ không được tải'}]}],lessons:[{questions:[{q:'Câu cũ'}]}]});
const School=require('../js/school'),DTTWorkspace=require('../js/workspace');
let data=new Map([['daoTriThucV2',old]]),ctx=vm.createContext({DTT:C,School,DTTWorkspace,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/store.js'),'utf8'),ctx);
let run=x=>vm.runInContext(x,ctx);
assert.equal(run('Store.active().length'),0);assert.equal(run('Store.current().rosters["3A"][0]'),'Tên thử');assert.equal(data.get('daoTriThucV2'),old);
ctx.l=fixture();run('Store.change(s=>s.lessons.push(l))');assert.equal(run('Store.active().length'),1);assert.equal(data.get('daoTriThucV2'),old);
let raw=data.get('daoTriThucV3');data.set('daoTriThucV3',raw+' ');assert.throws(()=>run('Store.change(s=>s.rosters["3A"].push("Thử"))'));assert.equal(run('Store.current().rosters["3A"].length'),1);
console.log('PASS: V2 intact; only rosters migrate; zero questions initially; conflicting tabs rejected.');

// RC1 to RC2: all existing V3 data persists, only new school tables initialized.
let rc1=JSON.parse(raw);for(let k of ['studentProfiles','attendance','assessments','examScores','periodReports','schoolSettings'])delete rc1[k];
data.set('daoTriThucV3',JSON.stringify(rc1));ctx=vm.createContext({DTT:C,School,DTTWorkspace,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/store.js'),'utf8'),ctx);
assert.equal(run('Store.active().length'),1);
assert.equal(run('Store.current().studentProfiles["3A"].length'),1);
run('Store.change(s=>s.settings.voice=false)');
assert.equal(JSON.parse(data.get('daoTriThucV3')).lessons.length,1);
assert.equal(JSON.parse(data.get('daoTriThucV3')).studentProfiles['3A'].length,1);
console.log('PASS: RC1 lessons, settings, roster kept; RC2 identity records stored.');
const baseline=data.get('daoTriThucV3');ctx.localStorage.setItem=()=>{let e=Error('quota');e.name='QuotaExceededError';throw e};
assert.throws(()=>run('Store.change(s=>s.settings.teacher="Không được lưu")'),/Bộ nhớ trình duyệt đã đầy/);
assert.equal(data.get('daoTriThucV3'),baseline);assert.notEqual(run('Store.current().settings.teacher'),'Không được lưu');
console.log('PASS RC12 quota failure rolls back without changing saved data.');
