from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);t=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(html)
 t.evaluate('data.rosters={"3A1":Array.from({length:24},(_,i)=>"Học sinh "+(i+1))};cfg.voice=false;cfg.sound=false;save();home()');old=t.evaluate('JSON.stringify(data)')
 def fit():
  assert t.evaluate('window.scrollY===0 && document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1'),t.evaluate('[scrollY,document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]')
 def start(mode,wheel=True):
  t.evaluate('''([mode,wheel])=>{home();cfg.mode=mode;cfg.teams=4;cfg.raceWheel=wheel;cfg.cls='3A1';cfg.shuffle=false;const l=CURRICULUM_LESSONS.find(l=>l.bank==='T3'&&l.questions.some(q=>q.type==='tl'&&q.q.includes('menu New')))||CURRICULUM_LESSONS.find(l=>l.bank==='T3');const b=bank(l.bank,l.term);const tl=l.questions.find(q=>q.type==='tl'&&q.q.includes('menu New'))||l.questions.find(q=>q.type==='tl');const mc=l.questions.find(q=>q.type!=='tl');const qs=[{...tl,id:1},{...mc,id:2,type:'mc'},{...tl,id:3},{...mc,id:4,type:'mc'}];start(b.id,b.term,null,{...b,title:l.title,kind:'lesson',questions:qs})}''',[mode,wheel])
 def spin():
  assert t.locator('.wheel-stage').is_visible() and not t.locator('.quiz').is_visible();fit();t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=7000);assert t.locator('.quiz').is_visible() and not t.locator('.wheel-stage').is_visible();fit()
 for mode in ['boat','swim','wheel']:
  start(mode);spin();assert t.evaluate('current().type')=='tl';t.locator('#draft').fill('New Folder');t.locator('#reveal').click();assert t.locator('#yes').is_visible();assert t.locator('.feedback').inner_text().startswith('Đáp án mẫu');assert t.locator('#draft').input_value()=='New Folder';fit();t.locator('#yes').click();assert t.evaluate('game.results[0].response')=='New Folder';assert t.evaluate('game.scores[0]')==1;fit();t.locator('#next').click();assert t.locator('.wheel-stage').is_visible();fit();spin();t.locator('[data-answer="0"]').click();assert t.locator('#next').is_visible();fit();print(mode,'TL after wheel, score, next, MC PASS',flush=True)
 start('boat',False);assert t.locator('.quiz').is_visible();t.locator('#draft').fill('Folder');t.locator('#reveal').click();t.locator('#no').click();assert t.evaluate('game.results[0].ok')==False;fit();t.locator('#next').click();assert t.locator('.quiz').is_visible();fit();print('no wheel & teacher marks incorrect PASS',flush=True)
 t.set_viewport_size({'width':390,'height':844});start('swim');spin();t.locator('#draft').fill('Folder');t.locator('#reveal').click();t.locator('#yes').click();fit();t.locator('#next').click();fit();print('mobile viewport PASS',flush=True)
 t.evaluate('home()');assert t.evaluate('JSON.stringify(data)')==old;assert not errors,errors
 print('data unchanged; no JS exceptions PASS',flush=True);b.close()
