from pathlib import Path
import re, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def inline(name, fixture=None):
 html=(root/name).read_text()
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
 def script(m):
  js=(root/m[1]).read_text()
  if m[1]=='js/lessons.js':js=js.replace('location.href',json.dumps('https://example.com/dao-tri-thuc/index.html'))
  if m[1]=='js/lesson-player.js':js=js.replace('location.hash',"''").replace('location.search',json.dumps('?id=lesson-d5-hk2-08'))
  return '<script>'+js+'</script>'
 html=re.sub(r'<script src="([^"]+)"></script>',script,html)
 if fixture is not None:html=html.replace('<script>', '<script>window.fetch=async()=>({ok:true,text:async()=>'+json.dumps(json.dumps(fixture,ensure_ascii=False))+'});</script><script>',1)
 return html
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); t=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce'); errs=[]; t.on('pageerror',lambda e:errs.append(str(e))); t.on('dialog',lambda d:d.accept())
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})'); t.set_content(inline('index.html'));t.set_default_timeout(5000)
 t.evaluate('data.rosters={"4A":Array.from({length:24},(_,i)=>"Học sinh giả lập số "+(i+1)),"5A":Array.from({length:24},(_,i)=>"Học sinh lớp 3 số "+(i+1))}; cfg.voice=false;cfg.sound=false;save();home()'); old=t.evaluate('JSON.stringify(data)')
 for sub,grade,term,expected in [('D','1',1,15),('D','1',2,15),('D','2',1,8),('D','2',2,7),('D','4',1,5),('D','4',2,4),('D','5',1,5),('D','5',2,3)]:
  t.evaluate('home()');t.locator('#playSubject').select_option(sub);t.locator('#playGrade').select_option(grade);assert t.locator('#playGrade').input_value()==grade;t.locator('#hk'+str(term)).click();assert t.locator('#playGrade').input_value()==grade;t.locator('#playScope').select_option('lesson');assert t.locator('#playItem option').count()==expected
  t.locator('#mode').select_option('solo');t.locator('#playStart').click();assert t.evaluate('game.bank.id')==sub+grade;assert t.evaluate('game.qs.length')==10;assert t.evaluate('game.qs.filter(q=>q.type==="tl").length')==2
  t.evaluate('home()');t.locator('#playScope').select_option('review');assert t.locator('#playItem option').count()==1;t.locator('#playStart').click();assert t.evaluate('game.bank.kind')=='review' and t.evaluate('game.qs.length')==10
  print(sub+grade,'HK',term,'menu + play + review PASS',flush=True)
 # Test classless selection.
 t.evaluate('home()');t.locator('#playSubject').select_option('D');t.locator('#playGrade').select_option('5');t.locator('#cls').select_option('');t.locator('#playScope').select_option('lesson')
 for mode in ['solo','boat','swim','wheel']:
  t.locator('#mode').select_option(mode);t.locator('#playStart').click();assert t.evaluate('game.bank.id==="D5" && game.needsWheel===false');t.evaluate('choose(current().correct)');assert t.evaluate('game.scores[0]')==1;t.evaluate('home()')
 print('D5 4 modes without roster PASS',flush=True)
 # Start every new lesson and review through actual game engine (without sound)
 assert t.evaluate('''()=>{cfg.mode='solo';cfg.shuffle=false;let ls=[...CURRICULUM_LESSONS,...SEMESTER_REVIEWS].filter(l=>['D1','D2','D4','D5'].includes(l.bank)); for(const l of ls){startLessonGame(l);if(game.bank.sourceId!==l.id||game.qs.length!==10||game.qs.some((q,i)=>q.q!==l.questions[i].q))return false;}return ls.length===70}''')
 t.evaluate('home()');t.locator('#playSubject').select_option('D');t.locator('#playGrade').select_option('4');t.locator('#hk1').click();t.locator('#playScope').select_option('lesson');t.locator('#cls').select_option('4A');t.locator('#mode').select_option('boat');t.locator('#teams').select_option('2');t.locator('#raceWheel').check();t.locator('#playStart').click();assert t.locator('.wheel-stage').is_visible();t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000);assert t.evaluate('game.members[0].some(p=>p.i===game.picked.i)');t.evaluate('choose(current().correct)');assert t.evaluate('game.scores[0]')==1;t.locator('#next').click();assert t.locator('.wheel-stage').is_visible();print('D4 two-team race, wheel, score, next PASS',flush=True)
 t.evaluate('home()');t.locator('#lessonsHome').click();t.locator('#lessonBank').select_option('D5');t.locator('#lessonTerm').select_option('2');assert t.locator('[data-lesson-classroom]').count()==4;t.locator('[data-lesson-edit="lesson-d5-hk2-08"]').click();assert t.locator('#lessonCancel').is_visible();t.locator('#lessonCancel').click();t.locator('[data-lesson-share="lesson-d5-hk2-08"]').click();assert 'lesson-d5-hk2-08' in t.locator('#lessonShort').input_value();print('teacher edit/share PASS',flush=True)
 assert t.evaluate('JSON.stringify(data)')==old;assert not errs,errs
 print('data unchanged and no JS exceptions PASS',flush=True)
 # Student standalone page; mocked file fetch for short link; verify one full lesson incl TL and restart.
 lesson=json.loads((root/'lessons/lesson-d5-hk2-08.json').read_text()); st=b.new_page(); st.on('pageerror',lambda e:errs.append(str(e)))
 st.set_content(inline('lesson.html',lesson));st.set_default_timeout(5000);st.locator('#studentVoice').click();st.locator('#studentSound').click();st.locator('#studentStart').click()
 def answer(good):
  q=next(q for q in lesson['questions'] if ' '.join(q['q'].split())==' '.join(st.locator('.lesson-question').inner_text().split()))
  if q['type']=='tl':
   st.locator('#studentText').fill(q['answer'].upper() if good else 'sai 999');st.locator('#studentSubmit').click()
  else:
   buttons=st.locator('[data-choice]');idx=next(i for i in range(3) if buttons.nth(i).inner_text().split('. ',1)[1]==q['opts'][q['correct']]);buttons.nth(idx if good else (idx+1)%3).click()
  assert ('Chính xác!' in st.locator('#studentFeedback').inner_text())==good
  st.locator('#studentNext').click()
 answer(True);answer(False);assert 'Lượt 2 · Câu 1/10' in st.locator('.pill').inner_text()
 for _ in range(10):answer(True)
 assert '100%' in st.locator('.lesson-big').inner_text();assert not errs,errs
 print('student short-link fixture, wrong restart, 10/10 PASS',flush=True)
 b.close()
