from playwright.sync_api import sync_playwright
from pathlib import Path
import json, mimetypes, re
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
origin='https://example.com/dao-tri-thuc/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=b.new_context(viewport={'width':1366,'height':900});errs=[];published={}
 def inline(name, hashval='', search='', fixture=None):
  h=(root/name).read_text()
  h=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',h)
  def script(m):
   js=(root/m[1]).read_text()
   if m[1]=='js/lessons.js':js=js.replace('location.href',json.dumps(origin+'index.html'))
   if m[1]=='js/lesson-player.js':js=js.replace('location.hash',json.dumps(hashval)).replace('location.search',json.dumps(search))
   return '<script>'+js+'</script>'
  h=re.sub(r'<script src="([^"]+)"></script>',script,h)
  if fixture is not None:h=h.replace('<script>', '<script>window.fetch=async()=>({ok:true,text:async()=>'+json.dumps(json.dumps(fixture,ensure_ascii=False))+'});</script><script>',1)
  return h
 t=ctx.new_page();t.on('pageerror',lambda e:errs.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(inline('index.html'))
 t.evaluate('data.rosters={"3A1":["Bạn A","Bạn B"]};save()');original=t.evaluate('JSON.stringify(data.banks)');t.locator('#lessonsHome').click();t.locator('#newLesson').click();t.locator('#lessonTitle').fill('Bài 1: Thử thách tiếng Việt');t.locator('[data-lq-pick]').nth(0).check();t.locator('[data-lq-pick]').nth(1).check();t.locator('#lessonAddPicked').click();t.locator('#lqText').fill('Câu riêng <b>kiểm thử</b>');[t.locator('#lqOpt'+str(i)).fill(v) for i,v in enumerate(['Đúng','Sai','Không đúng'])];t.locator('#lqExplain').fill('Giải thích thử.');t.locator('#lessonAddManual').click();t.locator('#lessonSave').click();assert t.locator('[data-lesson-share]').count()==1
 assert t.evaluate('JSON.stringify(data.banks)')==original;assert t.evaluate('data.rosters["3A1"].length')==2
 t.evaluate('data=JSON.parse(localStorage.getItem("daoTriThucV2"));validateData(data);home()');t.locator('#lessonsHome').click();t.locator('[data-lesson-share]').click();link=t.locator('#lessonLink').input_value();short=t.locator('#lessonShort').input_value();lesson=t.evaluate('DTTLesson.clean(data.lessons[0])');assert len(lesson['questions'])==3;assert 'rosters' not in lesson and 'banks' not in lesson;print('teacher CRUD / persistence / existing data preserved PASS',flush=True)
 # isolated browser context: no teacher data
 sctx=b.new_context(viewport={'width':390,'height':844});s=sctx.new_page();s.on('pageerror',lambda e:errs.append(str(e)));s.set_content(inline('lesson.html',hashval='#'+urlparse(link).fragment));s.locator('#studentVoice').click();s.locator('#studentSound').click();s.locator('#studentStart').click();assert s.evaluate('typeof data==="undefined"')
 def question():return s.locator('.lesson-question').inner_text()
 def answer(good):
  q=next(x for x in lesson['questions'] if x['q']==question());correct=q['opts'][q['correct']];buttons=s.locator('[data-choice]');idx=next(i for i in range(3) if (buttons.nth(i).inner_text().split('. ',1)[1])==correct);buttons.nth(idx if good else (idx+1)%3).click()
 old=[];old.append(question());answer(True);s.locator('#studentNext').click();old.append(question());answer(False);assert 'bắt đầu lại từ câu 1' in s.locator('#studentFeedback').inner_text();s.locator('#studentNext').click();assert 'Lượt 2 · Câu 1/3' in s.locator('.pill').inner_text();new=[]
 for i in range(3):new.append(question());answer(True);s.locator('#studentNext').click()
 assert '100%' in s.locator('.lesson-big').inner_text();assert len(set(new))==3;assert s.evaluate('document.documentElement.scrollWidth<=innerWidth');print('student wrong -> retry -> all correct / separate context / mobile PASS',flush=True)
 # short path
 id=urlparse(short).query.split('=',1)[1];published['lessons/'+id+'.json']=json.dumps(lesson,ensure_ascii=False);s.close();s=sctx.new_page();s.set_content(inline('lesson.html',search='?'+urlparse(short).query,fixture=lesson));assert s.locator('#studentStart').is_visible();s.close();s=sctx.new_page();s.set_content(inline('lesson.html',hashval='#d=invalid'));assert 'Không mở được bài học' in s.locator('h2').inner_text();print('static JSON link / invalid link PASS',flush=True)
 assert not errs,errs;b.close()
