/* RC15.4 Homework reporting: no student data sent until a dedicated project is configured. */
const ResultsSync=(()=>{
 const cfg=typeof DTT_RESULTS_CONFIG==='object'?DTT_RESULTS_CONFIG:{};
 const readOnly=cfg.readOnly===true,key=String(cfg.key||''),url=String(cfg.url||'').replace(/\/$/,'');
 let legacyAnon=false;try{legacyAnon=key.startsWith('eyJ')&&JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'}catch{}
 const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)||legacyAnon);
 const smartConfigured=configured&&cfg.smartExamSync===true;
 const shareConfigured=configured&&!readOnly;
 const isShare=id=>/^(a-share-|se-share-)/.test(id||'');
 let token='',busy=false,last='';const byRun=new Map();const queueKey='dtt-rc154-homework-outbox:'+url;
 async function req(path,options={},teacher=false){
  if(!configured)throw Error('Chưa cấu hình máy chủ Đường Đua Tri Thức.');
  if(teacher&&!token)throw Error('Giáo viên cần đăng nhập.');
  const headers={apikey:key,'Content-Type':'application/json',...(teacher?{Authorization:'Bearer '+token}:key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{})};
  const signal=typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined;
  const r=await fetch(url+path,{...options,headers:{...headers,...options.headers},cache:'no-store',...(signal?{signal}:{})});
  if(!r.ok)throw Error(r.status===401||r.status===403?'Chưa được cấp quyền hoặc phiên đăng nhập hết hạn.':'Máy chủ chưa nhận (HTTP '+r.status+').');
  return r.status===204?null:r.json()
 }
 const rpc=(name,body,teacher=false)=>req('/rest/v1/rpc/'+name,{method:'POST',body:JSON.stringify(body)},teacher);
 async function login(email,password){let data=await req('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});if(!data.access_token)throw Error('Đăng nhập không thành công.');token=data.access_token;try{if(await rpc('dtt_is_teacher',{},true)!==true)throw Error('Tài khoản chưa được cấp quyền giáo viên.')}catch(e){token='';throw e}}
 function logout(){token=''}
 async function register(a){if(a.smartExamVersion===1&&!smartConfigured)throw Error('SMART sync chưa bật/duyệt migration.');if(readOnly)throw Error('Chỉ đọc.');let counts=['NB','TH','VD'].map(l=>a.questions.filter(q=>q.level===l).length);return rpc(a.smartExamVersion===1?'dtt_register_smart_homework':'dtt_register_homework',{p_assignment_id:a.assignmentId,p_version:a.version||1,p_title:a.title,p_grade:a.grade,p_nb:counts[0],p_th:counts[1],p_vd:counts[2]},true)}
 async function setEnabled(a,enabled){if(readOnly)throw Error('Chỉ đọc.');return rpc('dtt_set_homework_enabled',{p_assignment_id:a.assignmentId,p_version:a.version||1,p_enabled:!!enabled},true)}
 async function rows(a){let result=[],start=0;while(true){let q=new URLSearchParams({assignment_id:'eq.'+a.assignmentId,version:'eq.'+(a.version||1),select:'run_id,student_name,student_class,mode,questions,position,attempts,wrong,finished,progress_score,elapsed_seconds,received_at,updated_at',order:'run_id.asc',limit:'500',offset:String(start)});let batch=await req('/rest/v1/dtt_homework_runs?'+q,{},true);result.push(...batch);if(batch.length<500)break;start+=500;if(start>100000)throw Error('Dữ liệu quá lớn; cần phân trang nâng cao.')}return result}
 async function shareReady(){if(!shareConfigured)return false;try{return await rpc('dtt_share_ready',{})===true}catch{return false}}
 async function publishShare(a,classes,expires){if(!shareConfigured||!await shareReady())throw Error('Máy chủ AUTO SHARE chưa được nghiệm thu/cài đặt.');return rpc('dtt_share_publish',{p_payload:a,p_classes:classes,p_expires:expires},true)}
 async function getShare(code){if(!shareConfigured||! /^[0-9a-f]{32}$/.test(code))throw Error('Link AUTO SHARE không hợp lệ hoặc chưa cấu hình.');return rpc('dtt_share_get',{p_code:code})}
 async function listShares(a){if(!shareConfigured)throw Error('AUTO SHARE chưa cấu hình.');return rpc('dtt_share_list',{p_source:a.assignmentId,p_version:a.version||1},true)}
 async function revokeShare(code){if(!shareConfigured||! /^[0-9a-f]{32}$/.test(code))throw Error('Mã link không hợp lệ.');return rpc('dtt_share_revoke',{p_code:code},true)}
 async function smartReady(a){if(!smartConfigured||readOnly||a?.smartExamVersion!==1||!a.assignmentId.startsWith('se-'))return false;try{return await rpc('dtt_smart_homework_ready',{p_assignment_id:a.assignmentId,p_version:a.version||1})===true}catch{return false}}
 function getQueue(){try{let a=JSON.parse(localStorage.getItem(queueKey)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.p&&Date.now()-x.t<7*86400000):[]}catch{return []}}
 function putQueue(a){localStorage.setItem(queueKey,JSON.stringify(a))}
 function status(s,runId){last=s;byRun.set(runId,s);window.dispatchEvent(new CustomEvent('dtt-homework-sync',{detail:{text:s,runId}}))}
 async function flush(){if(!configured||readOnly||busy)return;busy=true;try{const initial=getQueue();try{putQueue(initial)}catch{}for(const x of initial){if(x.p.assignmentId?.startsWith('se-')&&!smartConfigured&&!(shareConfigured&&isShare(x.p.assignmentId)))continue;try{await rpc('dtt_submit_homework',{p:x.p});putQueue(getQueue().filter(y=>y.p.runId!==x.p.runId||y.p.seq>x.p.seq));status(getQueue().some(y=>y.p.runId===x.p.runId)?'Đang chờ gửi tiến trình mới.':'Đã gửi kết quả lên máy chủ.',x.p.runId)}catch{status('Chưa gửi được; dữ liệu đang chờ gửi lại.',x.p.runId)}}}finally{busy=false}}
 function enqueue(p){if(!configured||readOnly||(p.assignmentId?.startsWith('se-')&&!smartConfigured&&!(shareConfigured&&isShare(p.assignmentId))))return;try{let existing=getQueue();if(existing.some(x=>x.p.runId===p.runId&&x.p.seq>p.seq))return;let a=existing.filter(x=>x.p.runId!==p.runId);if(a.length>=200)throw Error('queue full');a.push({t:Date.now(),p});putQueue(a);status('Đang gửi kết quả...',p.runId);void flush()}catch{status('Không lưu được hàng đợi; hãy tải phiếu kết quả.',p.runId);void rpc('dtt_submit_homework',{p}).then(()=>status('Đã gửi kết quả lên máy chủ.',p.runId)).catch(()=>status('Chưa gửi được; hãy tải phiếu kết quả.',p.runId))}}
 if(configured&&!readOnly){window.addEventListener('online',flush);window.addEventListener('load',flush);setInterval(flush,20000)}
 return {configured,smartConfigured,smartReady,shareConfigured,shareReady,publishShare,getShare,listShares,revokeShare,login,logout,register,setEnabled,rows,enqueue,flush,status:id=>id?byRun.get(id)||'':last,loggedIn:()=>!!token}
})();
