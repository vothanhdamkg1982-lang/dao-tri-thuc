"""RC3 actual layout in Chromium with inline assets and synthetic storage; no real student data."""
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</script>',html)
with sync_playwright() as p:
 launch={'args':['--no-sandbox']}
 if Path('/usr/bin/chromium').exists():launch['executable_path']='/usr/bin/chromium'
 b=p.chromium.launch(**launch); t=b.new_page(viewport={'width':1920,'height':1080},reduced_motion='reduce');errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.set_default_timeout(5000)
 t.evaluate('''()=>{window.__mem={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>window.__mem[k]=String(v),removeItem:k=>delete window.__mem[k]}})}''');t.set_content(html)
 t.evaluate('data.rosters={"3A1":Array.from({length:32},(_,i)=>"Học sinh mẫu "+(i+1))};cfg.cls="3A1";cfg.mode="boat";cfg.teams=4;cfg.voice=false;cfg.sound=false;save();home()');old=t.evaluate('JSON.stringify(data)');assert t.locator('.dtt-version').inner_text()=='V2.5.0';print('PASS boot and sample data')
 t.locator('#dttShowTeams').click();d=t.locator('.dtt-team-project');assert d.is_visible();assert d.locator('li').count()==32;assert d.locator('li').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>=40;plan=t.evaluate('JSON.stringify(teamPlan)');d.locator('[data-team-index="0"]').click();assert d.locator('li').count()==8;assert d.locator('li').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>=60;assert t.evaluate('JSON.stringify(teamPlan)')==plan;assert t.evaluate('JSON.stringify(data)')==old;print('PASS all teams / single team / no mutation')
 t.screenshot(path=str(Path(gettempdir())/'rc3-teams.png'))
 d.locator('[data-team-close]').click()
 # dialog.close() queues the close event; DOM removal happens in its handler.
 # Wait for actual removal, not merely hidden state, before checking invariants.
 d.wait_for(state='detached',timeout=10000)
 assert d.count()==0
 assert t.evaluate('JSON.stringify(teamPlan)')==plan
 assert t.evaluate('JSON.stringify(data)')==old
 print('PASS close retains team plan')
 def start(mode):
  t.evaluate('''mode=>{home();cfg.mode=mode;cfg.teams=4;cfg.raceWheel=false;cfg.cls=mode==='wheel'?'3A1':'';cfg.shuffle=false;cfg.seconds=0;const l=CURRICULUM_LESSONS.find(l=>l.bank==='T3'&&l.term===2);const b=bank(l.bank,l.term);start(b.id,b.term,null,{...b,title:l.title,kind:'lesson',questions:[{type:'mc',q:'Thông tin giúp em làm gì?',opts:['Đưa ra quyết định phù hợp','Không cần suy nghĩ','Bỏ qua mọi việc'],correct:0,explain:'Thông tin giúp em quyết định.'},{type:'tl',q:'Nêu một ví dụ về thông tin.',answer:'Nghe tiếng trống để biết giờ vào lớp.'}]})}''',mode)
 for mode in ['solo','boat','swim','wheel']:
  t.set_viewport_size({'width':1920,'height':1080});start(mode)
  if mode=='wheel':t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  assert t.locator('#stageText').get_attribute('aria-pressed')=='true';assert t.locator('.question').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>=60;assert t.locator('.option').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>=45
  if mode=='boat':
   for w,h in [(1920,1080),(1366,768),(1280,720),(390,844),(320,720),(844,390)]:
    t.set_viewport_size({'width':w,'height':h}); assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1');box=t.locator('.quiz').bounding_box();assert box['height']>80
    print('SIZE',w,h,'question',t.locator('.question').evaluate('e=>getComputedStyle(e).fontSize'),'answer',t.locator('.option').first.evaluate('e=>getComputedStyle(e).fontSize'),'panel',round(box['height']),'scroll',t.locator('.quiz').evaluate('e=>e.scrollHeight-e.clientHeight'))
    if w==1920:t.screenshot(path=str(Path(gettempdir())/'rc3-question.png'))
   t.set_viewport_size({'width':1920,'height':1080});t.locator('#stageText').click();assert t.locator('.question').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')<60;t.locator('#stageText').click();print('PASS TV layouts / standard toggle')
  t.locator('[data-answer="0"]').click();assert t.evaluate('game.results[0].ok');t.locator('#next').click()
  if mode=='wheel':t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  t.locator('#draft').fill('Ví dụ');t.locator('#reveal').click();t.locator('#yes').click();t.locator('#next').click();assert t.locator('.bigscore').inner_text()=='2/2';print('PASS',mode,'MC/TL and score')
 assert t.evaluate('JSON.stringify(data)')==old;assert not errors,errors;print('PASS base data unchanged and no uncaught JS errors');b.close()
