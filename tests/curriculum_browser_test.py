from playwright.sync_api import sync_playwright
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
origin='https://example.com/dao-tri-thuc/'
lesson=json.loads((root/'lessons/lesson-c3-03.json').read_text())
def inline(name, query='', fixture=None):
 h=(root/name).read_text()
 h=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',h)
 def script(m):
  js=(root/m[1]).read_text()
  if m[1]=='js/lessons.js':js=js.replace('location.href',json.dumps(origin+'index.html'))
  if m[1]=='js/lesson-player.js':js=js.replace('location.hash',"''").replace('location.search',json.dumps(query))
  return '<script>'+js+'</script>'
 h=re.sub(r'<script src="([^"]+)"></script>',script,h)
 if fixture is not None:h=h.replace('<script>', '<script>window.fetch=async()=>({ok:true,text:async()=>'+json.dumps(json.dumps(fixture,ensure_ascii=False))+'});</script><script>',1)
 return h
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(viewport={'width':1366,'height':900});errs=[]
 t=ctx.new_page();t.on('pageerror',lambda e:errs.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(inline('index.html'))
 t.evaluate('data.rosters={"3A1":["Bạn A","Bạn B"]};data.lessons=[{v:1,id:"lesson-test-old",bank:"T3",term:1,title:"Bài cũ",questions:[{q:"Câu cũ?",opts:["A","B","C"],correct:0,explain:""}]}];save()');old=t.evaluate('JSON.stringify(data)');t.locator('#lessonsHome').click();assert t.locator('[data-lesson-share]').count()==9
 assert t.evaluate('JSON.stringify(data)')==old
 t.locator('#lessonBank').select_option('C3');assert t.locator('[data-lesson-share]').count()==6;t.locator('[data-lesson-share="lesson-c3-03"]').click();assert t.locator('#lessonShort').input_value()==origin+'lesson.html?id=lesson-c3-03';t.locator('#lessonShareBack').click();t.locator('[data-lesson-edit="lesson-c3-03"]').click();assert t.locator('[data-lq-edit]').count()==10;t.locator('[data-lq-edit="8"]').click();assert t.locator('#lqType').input_value()=='tl';assert t.locator('#lqAnswer').input_value()=='cánh quạt';t.locator('#lqAnswer').fill('cánh quạt điện');t.locator('#lessonAddManual').click();t.locator('#lessonSave').click();assert t.evaluate('data.lessons.length')==2;assert t.evaluate('data.rosters["3A1"].length')==2;assert t.evaluate('data.banks.reduce((n,b)=>n+b.questions.length,0)')==60;assert t.evaluate('CURRICULUM_LESSONS.find(l=>l.id==="lesson-c3-03").questions[8].answer')=='cánh quạt';print('teacher catalogue, short URL, edit TL copy, legacy data preserved PASS',flush=True)
 # browser student mix; reset deliberately on first question, then correct all
 s=b.new_page(viewport={'width':390,'height':844});s.on('pageerror',lambda e:errs.append(str(e)));s.set_content(inline('lesson.html','?id=lesson-c3-03',lesson));s.locator('#studentVoice').click();s.locator('#studentSound').click();s.locator('#studentStart').click()
 def answer(good):
  q=next(q for q in lesson['questions'] if q['q']==s.locator('.lesson-question').inner_text());
  if q['type']=='tl':
   val=q['answer'] if good else 'sai 999';s.locator('#studentText').fill(val.upper() if good else val);s.locator('#studentSubmit').click()
  else:
   buttons=s.locator('[data-choice]');correct=q['opts'][q['correct']];idx=next(i for i in range(3) if buttons.nth(i).inner_text().split('. ',1)[1]==correct);buttons.nth(idx if good else (idx+1)%3).click()
  assert ('Chính xác!' in s.locator('#studentFeedback').inner_text())==good
  return q['type']
 answer(True);s.locator('#studentNext').click();answer(False);s.locator('#studentNext').click();assert 'Lượt 2 · Câu 1/10' in s.locator('.pill').inner_text();types=[]
 for i in range(10):types.append(answer(True));s.locator('#studentNext').click()
 assert types.count('tl')==2 and types.count('mc')==8;assert '100%' in s.locator('.lesson-big').inner_text();s.close();s=b.new_page(viewport={'width':390,'height':844});s.on('pageerror',lambda e:errs.append(str(e)));tl_fixture={**lesson,'questions':[lesson['questions'][8],lesson['questions'][9]]};s.set_content(inline('lesson.html','?id=lesson-c3-03',tl_fixture));s.locator('#studentVoice').click();s.locator('#studentSound').click();s.locator('#studentStart').click();assert s.locator('#studentText').is_visible();s.locator('#studentText').fill('sai 999');s.locator('#studentSubmit').click();assert 'Chưa nhận diện' in s.locator('#studentFeedback').inner_text();s.locator('#studentNext').click();assert 'Lượt 2 · Câu 1/2' in s.locator('.pill').inner_text();assert s.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errs,errs;print('student mixed 8+2, incorrect restart, all-correct, mobile PASS',flush=True);b.close()
