from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys,time,json,tempfile,re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</script>',html)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  b=p.chromium.launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if Path('/usr/bin/chromium').exists() else {}));t=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True,reduced_motion='no-preference');errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate("Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__mem?.[k]??null,setItem:(k,v)=>{if(window.__fail&&k==='daoTriThucHistoryV1')throw Error('quota');window.__mem??={};window.__mem[k]=String(v)},removeItem:k=>{if(window.__mem)delete window.__mem[k]}}})");t.set_content(html);t.wait_for_selector('.dtt-welcome');assert 'V2.5.0' in t.title();print('PASS boot and banner')
  t.locator('.dtt-motion').click();assert t.locator('body').evaluate("e=>e.classList.contains('dtt-motion-off')");t.locator('#dttMenuToggle').click();assert t.locator('body').evaluate("e=>e.classList.contains('dtt-compact')");t.locator('#dttMenuToggle').click();print('PASS animation and sidebar controls')
  t.evaluate('data.rosters={"5B":["Mẫu A","Mẫu B"]};save();home()');t.locator('[data-dtt-nav=backup]').click();assert t.locator('#dcExport').is_visible();assert t.locator('[data-dtt-nav=backup]').get_attribute('aria-current')=='page';print('PASS backup center navigation')
  with t.expect_download() as d:t.locator('#dcExport').click()
  raw=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert raw['workspace']['rosters']['5B']==['Mẫu A','Mẫu B'];assert 'history' in raw and 'token' not in raw;print('PASS combined export')
  old=t.evaluate('localStorage.getItem("daoTriThucV2")');raw['workspace']['rosters']['5B'].append('Mẫu C');payload=json.dumps(raw).encode();t.locator('#dcFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':payload});t.wait_for_selector('#dcPreview');assert t.evaluate('localStorage.getItem("daoTriThucV2")')==old;assert t.locator('#dcApply').is_disabled();print('PASS preview is read-only and confirmation gate')
  with t.expect_download() as d:t.locator('#dcPoint').click()
  assert json.loads(Path(d.value.path()).read_text(encoding='utf-8'))['workspace']['rosters']['5B']==['Mẫu A','Mẫu B'];t.locator('#dcAck').check();t.locator('#dcApply').click();assert t.evaluate('data.rosters["5B"].length')==3;assert t.evaluate('JSON.parse(localStorage.getItem("daoTriThucV2")).rosters["5B"].length')==3;print('PASS recovery point and restore persists')
  t.locator('[data-dtt-nav=backup]').click();t.locator('#dcFile').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"format":"bad"}'});t.wait_for_function('document.getElementById("dcStatus").textContent.includes("Không đúng")');assert t.locator('#dcPreview').is_hidden();assert t.evaluate('data.rosters["5B"].length')==3;print('PASS invalid file blocked')
  assert t.evaluate('''()=>{let old=DTTDataCenter.snapshot(),x=clone(old);x.workspace.rosters['5B'].push('D');window.__fail=true;let failed=false;try{DTTDataCenter.apply(x,old)}catch(e){failed=true}finally{window.__fail=false}return failed&&data.rosters['5B'].length===3&&JSON.parse(localStorage.getItem('daoTriThucV2')).rosters['5B'].length===3}''');print('PASS simulated quota failure rollback')
  t.set_viewport_size({'width':390,'height':844});t.locator('#dttMenuToggle').click();t.locator('[data-dtt-nav=overview]').click();assert t.locator('.dtt-welcome').is_visible();assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS mobile menu and layout');assert not errors,errors;print('PASS no browser JS errors');b.close()
finally:pass
