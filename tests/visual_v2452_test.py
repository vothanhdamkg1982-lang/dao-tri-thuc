from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text()+'</script>',html)
import base64
html=re.sub(r'src="assets/(explorer-[a-z]+\.webp|brand\.svg)"',lambda m:'src="data:image/'+('webp' if m[1].endswith('webp') else 'svg+xml')+';base64,'+base64.b64encode((root/'assets'/m[1]).read_bytes()).decode()+'"',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); t=b.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference',accept_downloads=True)
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.evaluate("Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__mem?.[k]??null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=String(v)},removeItem:k=>{if(window.__mem)delete window.__mem[k]}}})")
 t.set_content(html);t.wait_for_selector('.dtt-welcome');assert 'V2.4.5.2' in t.title();assert t.locator('.dtt-explorer').count()==2; assert t.locator('.dtt-explorer').evaluate_all('els=>els.every(e=>e.complete&&e.naturalWidth>0)');print('PASS 01 boot + two approved artwork assets')
 assert t.locator('.dtt-motion-label').inner_text()=='Bật'; a=t.locator('.dtt-plane-fly').evaluate('e=>getComputedStyle(e).transform');t.wait_for_timeout(850);c=t.locator('.dtt-plane-fly').evaluate('e=>getComputedStyle(e).transform');assert a!=c,(a,c);assert t.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')>=5;print('PASS 02 actual animation transform changes')
 t.locator('.dtt-motion').click();assert t.locator('.dtt-motion-label').inner_text()=='Tắt';assert t.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')==0;t.locator('.dtt-motion').click();assert t.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')>=5;print('PASS 03 pause/resume')
 t.emulate_media(reduced_motion='reduce');t.wait_for_timeout(100);assert t.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')>=5;print('PASS 04 explicit motion override')
 t.locator('.dtt-motion').click();assert t.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')==0;t.locator('.dtt-motion').click();t.screenshot(path='/tmp/dtt2452-desktop.png');
 w=t.locator('#dttSidebar').evaluate('e=>e.getBoundingClientRect().width');t.locator('#dttMenuToggle').click();assert t.locator('#dttSidebar').evaluate('e=>e.getBoundingClientRect().width')<w;t.locator('#dttMenuToggle').click();print('PASS 05 compact sidebar')
 t.locator('.dtt-launch-data').click();assert t.locator('#dcExport').is_visible();assert t.locator('[data-dtt-nav=backup]').get_attribute('aria-current')=='page';print('PASS 06 backup navigation')
 t.locator('[data-dtt-nav=history]').click();assert t.locator('[data-dtt-nav=history]').get_attribute('aria-current')=='page';print('PASS 07 history navigation')
 t.locator('[data-dtt-nav=overview]').click();t.set_viewport_size({'width':390,'height':844});t.wait_for_timeout(300);assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1');t.locator('#dttMenuToggle').click();assert t.locator('[data-dtt-nav=history]').is_visible();t.locator('[data-dtt-nav=overview]').click();t.screenshot(path='/tmp/dtt2452-mobile.png');print('PASS 08 mobile sidebar and no horizontal overflow')
 assert not errors,errors;print('PASS 09 no JS errors')
 u=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');u.evaluate("Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})");u.set_content(html);u.wait_for_selector('.dtt-welcome');assert u.locator('.dtt-motion-label').inner_text()=='Tắt';assert u.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')==0;u.locator('.dtt-motion').click();assert u.locator('.dtt-welcome').evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length')>=5;print('PASS 10 reduced motion default and manual opt-in');b.close()
