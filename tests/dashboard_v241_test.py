"""V2.4.1: inlined local assets with simulated browser storage; synthetic roster only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);c=b.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce');errors=[]
 import re,base64
 html=(root/'index.html').read_text()
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
 html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',html)
 html=html.replace('assets/brand.svg','data:image/svg+xml;base64,'+base64.b64encode((root/'assets/brand.svg').read_bytes()).decode())
 def teacher(mem=None):
  t=c.new_page();t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate('(m)=>{window.__mem=m||{};Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>{window.__mem[k]=v}}})}',mem);t.set_content(html);t.set_default_timeout(7000);return t
 t=teacher()
 assert 'V2.4.4' in t.title();t.wait_for_selector('#dttOverview');assert t.locator('.dtt-metric strong').all_text_contents()==['13.610','1.355','0','0']
 assert t.locator('#dttSidebar').is_visible() and t.locator('#dttMenuToggle').is_hidden();assert t.locator('[data-dtt-nav="overview"]').get_attribute('aria-current')=='page'
 assert t.locator('.dtt-brand img').evaluate('(el)=>el.complete&&el.naturalWidth>0')
 t.evaluate('''()=>{data.rosters={'2C':Array.from({length:7},(_,i)=>'HS mẫu '+i)}; const keys=['3A','3B','3C','4A','4B','4C','5A','5B','5C','5D','3D','4D','5E'];for(let i=0;i<keys.length;i++)data.rosters[keys[i]]=Array.from({length:i<12?22:28},(_,j)=>'HS mẫu '+j);cfg.voice=false;cfg.sound=false;save();home()}''')
 assert t.locator('.dtt-metric strong').all_text_contents()==['13.610','1.355','14','299'];before=t.evaluate('localStorage.getItem("daoTriThucV2")')
 def fit():assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),t.evaluate('[document.documentElement.scrollWidth,innerWidth]')
 fit();t.screenshot(path='/tmp/dtt241-desktop.png',full_page=True);t.screenshot(path='/tmp/dtt241-viewport.png')
 for key,sel in [('library','#qmBank'),('lessons','#lessonBank'),('rosters','#className'),('wheel','#wheelClass'),('cloud','#cloudBack'),('backup','#qmBackup')]:
  t.locator(f'[data-dtt-nav="{key}"]').click();assert t.locator(sel).is_visible(),(key,sel);fit()
  print('PASS sidebar',key,flush=True)
 t.locator('[data-dtt-nav="overview"]').click();assert t.locator('#dttOverview').is_visible();t.locator('[data-dtt-nav="play"]').click();assert t.locator('#mode').is_visible();t.locator('#mode').select_option('solo');t.locator('#hk2').click();t.locator('#playSubject').select_option('V');t.locator('#playGrade').select_option('5');t.locator('#playStart').click();assert t.locator('.quiz').is_visible() and t.locator('#dttSidebar').is_hidden();fit();t.locator('#homeBtn').click();assert t.locator('#dttOverview').is_visible() and t.locator('#dttSidebar').is_visible();assert t.evaluate('localStorage.getItem("daoTriThucV2")')==before
 print('PASS desktop navigation, HK II, quiz sidebar hidden, stored data unchanged',flush=True)
 for w,h in [(1024,768),(768,1024),(390,844),(320,720)]:
  t.set_viewport_size({'width':w,'height':h});t.evaluate('home();window.scrollTo(0,0)');fit()
  if w<=1000:
   assert t.locator('#dttMenuToggle').is_visible() and t.locator('#dttSidebar').is_hidden();t.locator('#dttMenuToggle').click();assert t.locator('#dttSidebar').is_visible() and t.locator('#dttMenuToggle').get_attribute('aria-expanded')=='true';t.keyboard.press('Escape');assert t.locator('#dttSidebar').is_hidden();t.locator('#dttMenuToggle').click();t.locator('[data-dtt-nav="library"]').click();assert t.locator('#qmBank').is_visible() and t.locator('#dttSidebar').is_hidden();fit();t.locator('#qmHome').click()
  if w==390:
   t.screenshot(path='/tmp/dtt241-mobile.png',full_page=True);t.locator('#dttMenuToggle').click();t.screenshot(path='/tmp/dtt241-drawer.png');t.keyboard.press('Escape')
  print('PASS responsive',w,flush=True)
 assert t.evaluate('localStorage.getItem("daoTriThucV2")')==before
 assert not errors,errors
 # reload with preserved simulated localStorage
 mem=t.evaluate("window.__mem");t.close();t=teacher(mem);assert t.locator('.dtt-metric strong').all_text_contents()==['13.610','1.355','14','299'];assert t.evaluate('localStorage.getItem("daoTriThucV2")')==before
 print('PASS reload, local data unchanged, no page errors',flush=True);b.close()
