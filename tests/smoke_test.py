from playwright.sync_api import sync_playwright
import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
banks=json.loads((root/'data/questions.js').read_text().split('const ORIGINAL = ',1)[1].strip().removesuffix(';'))
import os, re, base64
url=os.environ.get('DAO_TEST_URL','http://localhost:8000/')
fixture=os.environ.get('DAO_TEST_FIXTURE')=='1'
if fixture:
 html=(root/'index.html').read_text()
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
 def inline(m):
  js=(root/m[1]).read_text()
  if m[1]=='data/audio-manifest.js':
   paths=json.loads(js.split('const CLIPS = ',1)[1].strip().removesuffix(';'))
   js='const CLIPS = '+json.dumps({k:'data:audio/mpeg;base64,'+base64.b64encode((root/v).read_bytes()).decode() for k,v in paths.items()})+';'
  return '<script>'+js+'</script>'
 html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox']); page=b.new_page(viewport={'width':1366,'height':900}); errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.on('dialog',lambda d:d.accept());(page.evaluate('Object.defineProperty(window, "localStorage", {value: {getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})'),page.set_content(html)) if fixture else (page.goto(url),page.evaluate('localStorage.clear()'),page.reload());page.locator('#voiceBtn').click();page.locator('#soundBtn').click();page.select_option('#mode','solo')
 for bank in banks:
  page.locator(f'[data-bank={bank["id"]}]').click()
  for q in bank['questions']:
   assert page.locator('.question').inner_text()==q['q']
   if q['type']=='mc':page.locator(f'[data-answer="{q["correct"]}"]').click();assert 'Chính xác' in page.locator('.feedback').inner_text()
   else:page.locator('#draft').fill(q['answer']);page.locator('#reveal').click();page.locator('#yes').click()
   page.locator('#next').click()
  assert page.locator('.bigscore').inner_text()=='10/10';page.locator('#menu').click();print(bank['id'],'10/10',flush=True)
 page.select_option('#mode','boat');page.locator('[data-bank=C3]').click();page.locator('[data-answer="1"]').click();assert page.locator('.lane').count()==2;assert page.locator('#racer0').evaluate('(e)=>getComputedStyle(e).left')!='auto';page.locator('#homeBtn').click();page.select_option('#mode','swim');page.locator('[data-bank=C3]').click();assert 'bơi lội' in page.locator('.race').inner_text();page.locator('#homeBtn').click()
 page.locator('#rosters').click();page.locator('#className').fill('3A');page.locator('#nameList').fill('Bạn An\nBạn Bình\nBạn Chi');page.locator('#saveNames').click();assert '3 học sinh' in page.locator('#rosterStatus').inner_text();page.locator('#back').click();page.select_option('#mode','wheel');page.locator('[data-bank=T3]').click();page.locator('#spin').click();page.wait_for_timeout(2800);n1=page.locator('#chosen').inner_text();assert '2/3' in page.locator('#wheelCount').inner_text();assert page.locator('#questionBody').is_visible();assert page.locator('#readAgain').is_enabled();page.locator('[data-answer="1"]').click();page.locator('#next').click();page.locator('#spin').click();page.wait_for_timeout(2800);assert n1!=page.locator('#chosen').inner_text();page.locator('#homeBtn').click();print('boat, swim, roster, wheel PASS',flush=True)
 page.locator('#manage').click();page.locator('#add').click();page.locator('#questionEdit').fill('Câu hỏi kiểm thử');page.locator('#opt0').fill('Một');page.locator('#opt1').fill('Hai');page.locator('#opt2').fill('Ba');page.locator('#saveQ').click();assert 'Câu hỏi kiểm thử' in page.locator('.listrow').inner_text();page.locator('#back').click();page.locator('#hk2').click();assert page.locator('[data-bank=T3]').is_enabled();page.select_option('#mode','solo');page.locator('[data-bank=T3]').click();page.locator('[data-answer="0"]').click();page.locator('#next').click();assert page.locator('.bigscore').inner_text()=='1/1';(page.evaluate('data=JSON.parse(localStorage.getItem("daoTriThucV2"));validateData(data);home()') if fixture else page.reload());page.locator('#hk2').click();assert page.locator('[data-bank=T3]').is_enabled();page.locator('#manage').click();page.locator('[data-del]').click();page.locator('#back').click();page.locator('#hk2').click();assert page.locator('[data-bank=T3]').is_disabled();page.locator('#hk1').click();page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print('HK2 CRUD, reload, mobile PASS',errs,flush=True);assert not errs;page.set_viewport_size({'width':1366,'height':900});page.evaluate('home();cfg.voice=true;cfg.mode="solo";window.voices=()=>[]');page.locator('[data-bank=T3]').click();page.wait_for_timeout(1000);assert page.evaluate('clipPlayer && clipPlayer.currentTime>0 && !clipPlayer.paused');assert page.evaluate('Object.keys(CLIPS).length')==133;print('MP3 fallback '+('inlined fixture' if fixture else 'over HTTP')+' PASS');b.close()
