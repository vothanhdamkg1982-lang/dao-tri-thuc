/* A monotonic countdown; elapsed time never depends on rendering frequency. */
const RaceClock=(()=>{
 function create(seconds,now=()=>performance.now()){
  let duration=Math.max(1,Number(seconds)||30)*1000,left=duration,deadline=0,state='waiting',last=null;
  function snap(){if(state==='running'){left=Math.max(0,deadline-now());if(left===0)state='expired'}return {state,seconds:Math.ceil(left/1000),fraction:1-left/duration}}
  return {start(){if(['waiting','paused'].includes(state)){deadline=now()+left;state='running'}},pause(){snap();if(state==='running')state='paused'},disable(){state='off'},snap,cue(){let s=snap();if(!['running','expired'].includes(s.state)||last===s.seconds)return null;last=s.seconds;return {fraction:s.fraction,final:s.state==='expired',lastFive:s.seconds<=5}}}
 }
 function stop(r){if(!r)return;clearInterval(r.clockInterval);clearTimeout(r.clockVoiceWait);r.clockInterval=null;r.clockToken=(r.clockToken||0)+1;r.clock=null;r.clockReading=false;r.clockAutoResume=false}
 function render(r){if(!r?.clock)return;let s=r.clock.snap(),el=document.getElementById('clockDisplay'),label=document.getElementById('clockLabel'),pause=document.getElementById('clockPause');if(el){el.textContent=s.state==='off'?'—':s.seconds+' s';el.classList.toggle('urgent',s.seconds<=5&&s.state==='running');el.classList.toggle('expired',s.state==='expired')}if(label)label.textContent=({waiting:'Chờ MC đọc xong',running:'Thời gian trả lời',paused:'Tạm dừng',expired:'Hết giờ – GV xác nhận',off:'Không giới hạn'})[s.state];if(pause){pause.textContent=s.state==='running'?'Tạm dừng':'Tiếp tục';pause.disabled=!['running','paused'].includes(s.state)}let toggle=document.getElementById('clockToggle');if(toggle)toggle.textContent=s.state==='off'?'Bật đồng hồ':'Tắt đồng hồ'}
 function tick(r){if(race!==r||r.phase!=='answer'||page!=='race'){clearInterval(r.clockInterval);r.clockInterval=null;return}let cue=r.clock?.cue();if(cue&&S().settings.sound)RaceView.clockCue(cue.fraction,cue.final,cue.lastFive);render(r)}
 function setup(r,q,enabled=S().settings.raceTimer!==false){stop(r);r.clock=create(q.type==='mcq'?(S().settings.timerMCQ||30):(S().settings.timerEssay||60));if(!enabled)r.clock.disable();r.clockInterval=setInterval(()=>tick(r),100);render(r)}
 function read(r,q,order,readVoice=S().settings.voice){
  if(!r.clock)return;
  clearTimeout(r.clockVoiceWait);const token=r.clockToken=(r.clockToken||0)+1,s=r.clock.snap().state;
  const resume=s==='running'||s==='waiting'||(r.clockReading&&r.clockAutoResume);r.clockAutoResume=resume;if(s==='running')r.clock.pause();
  r.clockReading=true;render(r);
  const finish=()=>{if(race!==r||r.phase!=='answer'||token!==r.clockToken)return;clearTimeout(r.clockVoiceWait);r.clockReading=false;r.clockAutoResume=false;if(resume){if(document.getElementById('teacherAnswerDialog')?.open)r.resumeAfterDialog=true;else r.clock?.start()}tick(r)};
  if(!readVoice){finish();return true}
  let started=false,ok=RaceView.readQuestion(q,order,r.allowBrowserVoice,{start(){started=true;clearTimeout(r.clockVoiceWait)},end:finish,error:finish});
  if(!ok){finish();return false}
  if(!started)r.clockVoiceWait=setTimeout(()=>{if(!started&&r.clockToken===token){RaceView.cancelSpeech();finish()}},6500)
  return true
 }
 function cancelRead(r){if(!r)return;clearTimeout(r.clockVoiceWait);r.clockToken=(r.clockToken||0)+1;let resume=r.clockAutoResume;r.clockAutoResume=false;r.clockReading=false;if(r.clock?.snap().state==='waiting'||resume)r.clock?.start();render(r)}
 return {create,stop,setup,render,tick,read,cancelRead}
})();
if(typeof module==='object'&&module.exports)module.exports=RaceClock;
