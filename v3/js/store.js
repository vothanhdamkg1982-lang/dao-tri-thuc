/* Private local workspace. Never load v2 question data. */
const Store=(()=>{
 const deployment=typeof DTT_DEPLOYMENT==='object'?DTT_DEPLOYMENT:{storageKey:'daoTriThucV3',migrateLegacy:true};
 const KEY=deployment.storageKey,OLD='daoTriThucV2';let baseline=null,s=null,error='';
 const fresh=()=>({schemaVersion:3,lessons:[],rosters:{},dossiers:[],assignments:[],history:[],settings:{school:'',year:'2026–2027',voice:true,sound:true,publicBase:'',principal:'',teacher:''}});
 function cleanRosters(r){let out={};if(r&&typeof r==='object'&&!Array.isArray(r))for(let [k,v] of Object.entries(r))if(/^[1-5][A-Z0-9_-]{0,12}$/i.test(k)&&Array.isArray(v)&&v.every(n=>typeof n==='string'&&n.trim()&&n.length<=100))out[k]=v.slice();return out}
 function validate(x){
  DTT.check(x&&x.schemaVersion===3&&Array.isArray(x.lessons)&&Array.isArray(x.dossiers)&&Array.isArray(x.assignments)&&Array.isArray(x.history)&&x.settings&&typeof x.rosters==='object','Sai bản sao V3.');
  let ids=new Set();for(let l of x.lessons){DTT.validateLesson(l);DTT.check(typeof l.lessonId==='string'&&Number.isInteger(l.revision)&&l.revision>=1&&['draft','approved','retired'].includes(l.reviewStatus),'Sai trạng thái bài.');let k=l.lessonId+'@'+l.revision;DTT.check(!ids.has(k),'Trùng phiên bản bài.');ids.add(k)}
  DTT.check(JSON.stringify(cleanRosters(x.rosters))===JSON.stringify(x.rosters),'Danh sách lớp không hợp lệ.');
  for(let a of x.assignments)DTT.validateAssignment(a);
  for(let d of x.dossiers){DTT.validateConfig(d.config);DTT.check(Array.isArray(d.pool)&&Array.isArray(d.matrix)&&Array.isArray(d.review)&&Array.isArray(d.codes),'Sai hồ sơ.');if(d.final)DTT.verifyExam(d)}
  return DTTWorkspace.init(School.init(x))
 }
 try{baseline=localStorage.getItem(KEY);if(baseline)s=validate(JSON.parse(baseline));else{s=fresh();let old=deployment.migrateLegacy?localStorage.getItem(OLD):null;if(old){try{s.rosters=cleanRosters(JSON.parse(old).rosters)}catch{}}DTTWorkspace.init(School.init(s));localStorage.setItem(KEY,JSON.stringify(s));baseline=localStorage.getItem(KEY)}}catch(e){error=e.message;s=DTTWorkspace.init(School.init(fresh()))}
 function save(){if(error)throw Error('Không ghi đè dữ liệu chưa đọc được: '+error);if(localStorage.getItem(KEY)!==baseline)throw Error('Dữ liệu thay đổi ở tab khác. Hãy tải lại.');School.reconcile(s);School.validate(s);DTTWorkspace.validate(s);let next=JSON.stringify(s);try{localStorage.setItem(KEY,next)}catch(e){if(e.name==='QuotaExceededError')throw Error('Bộ nhớ trình duyệt đã đầy. Bản lưu cũ được giữ nguyên. Sao lưu V3 và giảm dung lượng ảnh trước khi lưu lại.');throw e}baseline=next}
 function change(fn){let before=DTT.clone(s);try{fn(s);save()}catch(e){s=before;throw e}return s}
 function restore(x){let next=validate(DTT.clone(x));if(localStorage.getItem(KEY)!==baseline)throw Error('Dữ liệu đã thay đổi ở tab khác.');let raw=JSON.stringify(next);localStorage.setItem(KEY,raw);s=next;baseline=raw;error=''}
 function current(){return s}
 function active(){let latest=new Map();for(let l of s.lessons)if(!latest.has(l.lessonId)||l.revision>latest.get(l.lessonId).revision)latest.set(l.lessonId,l);return [...latest.values()].filter(l=>l.reviewStatus!=='retired')}
 return {current,active,change,restore,error:()=>error,cleanRosters,old:()=>deployment.migrateLegacy?localStorage.getItem(OLD):null,raw:()=>baseline}
})();
