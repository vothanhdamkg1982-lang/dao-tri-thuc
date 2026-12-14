from pathlib import Path
from playwright.sync_api import sync_playwright
import re,base64
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text()+'</script>',html)
html=html.replace('assets/brand.svg','data:image/svg+xml;base64,'+base64.b64encode((root/'assets/brand.svg').read_bytes()).decode())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);t=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.set_default_timeout(5000)
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(html)
 t.evaluate('data.rosters={"3A1":Array.from({length:24},(_,i)=>"Học sinh mẫu "+(i+1))};cfg.voice=false;cfg.sound=false;save();home()');old=t.evaluate('JSON.stringify(data)')
 def start(mode):
  t.evaluate('''mode=>{home();cfg.mode=mode;cfg.teams=4;cfg.raceWheel=false;cfg.cls=mode==='wheel'?'3A1':'';cfg.shuffle=false;cfg.seconds=0;const l=CURRICULUM_LESSONS.find(l=>l.bank==='T3'&&l.term===2);const b=bank(l.bank,l.term);const mc=l.questions.find(q=>q.type!=='tl'),tl=l.questions.find(q=>q.type==='tl');start(b.id,b.term,null,{...b,title:l.title,kind:'lesson',questions:[{...mc,type:'mc'},tl]})}''',mode)
 def fit():
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1'),t.evaluate('[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]')
  visible=t.locator('.quiz:visible,.wheel-stage:visible');assert visible.count()==1 and visible.bounding_box()['height']>=80,visible.bounding_box()
 for mode in ['solo','boat','swim','wheel']:
  t.set_viewport_size({'width':1366,'height':768});start(mode);fit();assert t.locator('#dttSidebar').is_hidden();assert t.locator('.stage-mode').is_visible()
  if mode=='wheel':
   t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  assert t.locator('.quiz').is_visible();t.evaluate('if(dttLargeText)document.getElementById("stageText").click()');base=t.locator('.question').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)');t.locator('#stageText').click();assert t.locator('.question').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>base
  assert t.locator('#stageText').get_attribute('aria-pressed')=='true';t.evaluate('()=>{window.__full=0;document.getElementById("fullBtn").onclick=()=>{window.__full++}}');t.locator('#stageFull').click();assert t.evaluate('window.__full')==1,t.evaluate('[window.__full,document.getElementById("stageFull").outerHTML,document.getElementById("fullBtn").onclick.toString()]')
  if mode=='boat':t.screenshot(path='/tmp/dtt243-stage.png')
  if mode!='wheel':
   for w,h in [(1920,1080),(1280,720),(1024,768),(390,844),(320,720),(844,390)]:
    t.set_viewport_size({'width':w,'height':h});fit()
  t.set_viewport_size({'width':1366,'height':768});correct=t.evaluate('current().correct');t.locator(f'[data-answer="{correct}"]').click();assert t.locator('.option.correct').count()==1;assert t.locator('.progress').get_attribute('aria-valuenow')=='1';assert t.evaluate('game.results[0].ok');assert t.locator('#stageText').get_attribute('aria-pressed')=='true';t.locator('#next').click()
  if mode=='wheel':t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  t.locator('#draft').fill('Câu mẫu');t.locator('#reveal').click();t.locator('#yes').click();t.locator('#next').click();assert t.locator('.bigscore').inner_text()=='2/2';assert '100%' in t.locator('.stage-result-rate').inner_text();print(mode,'PASS: MC, TL, result, large text, TV button',flush=True)
 t.set_viewport_size({'width':390,'height':844});start('boat');fit();t.screenshot(path='/tmp/dtt243-mobile.png');t.evaluate('home()');assert t.evaluate('JSON.stringify(data)')==old;assert not errors,errors;print('PASS: stored data unchanged; no JS exceptions',flush=True);b.close()
