from pathlib import Path
import re,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
mock='''<script>window.__spoken=[];window.__voices=[{name:'British test',lang:'en-GB',localService:true},{name:'Vietnamese test',lang:'vi-VN',localService:true}];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>window.__voices,cancel:()=>{},speak:u=>{window.__spoken.push({lang:u.lang,text:u.text,voice:u.voice?.name});u.onend?.()},onvoiceschanged:null}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};</script>'''
def inline(name,fixture=None):
 s=(root/name).read_text();s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',s)
 s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+((root/m[1]).read_text().replace('location.search',json.dumps('?id=lesson-e5-15')).replace('location.hash',"''") if m[1]=='js/lesson-player.js' else (root/m[1]).read_text())+'</script>',s)
 init=mock
 if fixture is not None:init+='<script>window.fetch=async()=>({ok:true,text:async()=>'+json.dumps(json.dumps(fixture,ensure_ascii=False))+'});</script>'
 return s.replace('<script>',init+'<script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);t=b.new_page();errs=[];t.on('pageerror',lambda e:errs.append(str(e)))
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>null,setItem:(k,v)=>{}}})');t.set_content(inline('index.html'))
 t.evaluate('''()=>{cfg.voice=true;cfg.sound=false;cfg.shuffle=false;cfg.mode='solo';cfg.cls='';startLessonGame(ENGLISH_LESSONS.find(l=>l.bank==='E5'));}''');assert t.evaluate('window.__spoken.at(-1).lang')=='en-GB';assert 'Choose the correct word' in t.evaluate('window.__spoken.at(-1).text')
 t.evaluate('choose(current().correct)');assert t.evaluate('window.__spoken.at(-1).lang')=='en-GB';assert 'correct answer' in t.evaluate('window.__spoken.at(-1).text')
 t.evaluate('''()=>{window.__voices=window.__voices.filter(v=>v.lang.startsWith('vi'));window.__spoken=[];startLessonGame(ENGLISH_LESSONS[0])}''');assert t.evaluate('window.__spoken.length')==0;assert 'giọng tiếng Anh' in t.locator('#voiceNotice').inner_text()
 t.evaluate('startLessonGame(CURRICULUM_LESSONS.find(l=>l.bank==="H2"))');assert t.evaluate('window.__spoken.at(-1).lang')=='vi-VN';assert not errs,errs
 print('teacher: English voice selected; no Vietnamese fallback for English content; Vietnamese lesson regression PASS',flush=True)
 st=b.new_page();st.on('pageerror',lambda e:errs.append(str(e)));fixture=json.loads((root/'lessons/lesson-e5-15.json').read_text());st.set_content(inline('lesson.html',fixture));st.locator('#studentStart').click();assert st.evaluate('window.__spoken.at(-1).lang')=='en-GB';st.locator('#studentRead').click();assert st.evaluate('window.__spoken.at(-1).lang')=='en-GB';st.evaluate('window.__voices=[];window.__spoken=[]');st.locator('#studentRead').click();assert st.evaluate('window.__spoken.length')==0;assert 'tiếng Anh' in st.locator('#studentVoiceNote').inner_text();assert not errs,errs
 print('student: English voice selected; missing voice warning PASS',flush=True);b.close()
