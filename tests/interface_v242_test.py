"""Teacher interface regression. Synthetic data only; no network or real pupil records."""
from pathlib import Path
import re, base64, os, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+((root/m[1]).read_text().replace('location.href',json.dumps('https://example.com/dao-tri-thuc/index.html')) if m[1]=='js/lessons.js' else (root/m[1]).read_text())+'</script>',html)
html=html.replace('assets/brand.svg','data:image/svg+xml;base64,'+base64.b64encode((root/'assets/brand.svg').read_bytes()).decode())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);t=b.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce');errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(html);t.set_default_timeout(6000)
 t.evaluate('''()=>{data.rosters={'3A':['Học sinh mẫu 01','Học sinh mẫu 02','Học sinh mẫu 03'],'5B':Array.from({length:32},(_,i)=>'Học sinh mẫu '+(i+1))};cfg.cls='5B';cfg.voice=false;cfg.sound=false;save();home()}''')
 original=t.evaluate('JSON.stringify(data)'); mem=t.evaluate('localStorage.getItem("daoTriThucV2")')
 pages=[('manage','openQuestionBank()','#qmBank'),('questionEditor','openQuestionBank();qmEditor(qmFiltered()[0],0)','#qmSave'),('editor','legacyManager();document.getElementById("add").click()','#saveQ'),('lessons','lessonManager()','#lessonBank'),('lessonEditor','lessonManager();document.getElementById("newLesson").click()','#lessonSave'),('lessonShare','lessonShare(lessonList()[0])','#lessonLink'),('rosters','rosterPage()','#className'),('wheel','wheelPage()','#wheelClass'),('cloud','dttRender()','#cloudLogin')]
 for width in [1440,1024,768,390,320]:
  t.set_viewport_size({'width':width,'height':1000 if width==1440 else 844})
  for page,action,sel in pages:
   t.evaluate(action);t.wait_for_function('(page)=>app.dataset.uiPage===page',arg=page);t.locator(sel).wait_for(state='visible');assert t.locator('.dtt-page-path').count()==1,(width,page)
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(page,width,t.evaluate('[document.documentElement.scrollWidth,innerWidth]'))
   if page=='rosters':
    assert t.locator('.dtt-roster-classes').count()==1
    t.locator('[data-class="5B"]').click();assert t.locator('[data-class="5B"]').get_attribute('aria-pressed')=='true';assert t.locator('#nameList').input_value().count('\n')==31
    assert t.locator('[data-class="5B"]').evaluate('(el)=>getComputedStyle(el).backgroundColor') in ('rgb(8, 110, 121)','rgb(7, 92, 102)')
    assert t.locator('#saveNames').evaluate('(el)=>getComputedStyle(el).backgroundColor')=='rgb(8, 110, 121)'
    assert t.locator('#deleteClass').evaluate('(el)=>getComputedStyle(el).color')=='rgb(161, 38, 44)'
   if width==1440 and page in ('manage','rosters','lessonShare'):
    t.evaluate('window.scrollTo(0,0)');t.screenshot(path='/tmp/dtt242-'+page+'.png')
   if width==390 and page=='manage':
    t.evaluate('window.scrollTo(0,0)');t.screenshot(path='/tmp/dtt242-mobile.png')
  print('PASS',width,'px: 9 module / editor screens, no horizontal overflow',flush=True)
 assert t.evaluate('JSON.stringify(data)')==original;assert t.evaluate('localStorage.getItem("daoTriThucV2")')==mem;assert not errors,errors
 print('PASS: 45 responsive checks, roster selected state, primary/destructive styles, data unchanged, no JS errors',flush=True)
 b.close()
