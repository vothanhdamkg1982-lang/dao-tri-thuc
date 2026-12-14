"""Browser regression with inlined local assets and simulated localStorage/URL."""
from pathlib import Path
import os,json,mimetypes
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
import re
# Browser fixture inlines the actual HTML, CSS, JS; storage and URL are simulated.
url='https://example.com/dao-tri-thuc/index.html'
def inline(name,hash_value=''):
 html=(root/name).read_text()
 html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
 def script(m):
  js=(root/m[1]).read_text()
  if m[1]=='js/lessons.js':js=js.replace('location.href',json.dumps(url))
  if m[1]=='js/lesson-player.js':js=js.replace('location.hash',json.dumps(hash_value)).replace('location.search',"''")
  return '<script>'+js+'</script>'
 return re.sub(r'<script src="([^"]+)"></script>',script,html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 c=b.new_context(viewport={'width':1366,'height':900},reduced_motion='reduce');errs=[]
 def teacher(mem=None):
  t=c.new_page();t.on('pageerror',lambda e:errs.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate('(m)=>{window.__mem=m||{};Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>{window.__mem[k]=v}}})}',mem);t.set_content(inline('index.html'));t.set_default_timeout(5000);return t
 def reload_teacher(t):
  mem=t.evaluate('window.__mem');t.close();return teacher(mem)
 page=teacher()
 assert 'V2.4.4' in page.title()
 page.evaluate('cfg.voice=false;cfg.sound=false;home()')
 page.locator('#hk2').click();page.locator('#manage').click();assert page.locator('#qmTerm').input_value()=='2';assert page.locator('#qmBank option').count()==38
 rows=page.evaluate('''()=>Object.keys(DTTLesson.bankNames).flatMap(bank=>[1,2].map(term=>({bank,term,count:lessonList().filter(l=>l.bank===bank&&l.term===term).length,questions:lessonList().filter(l=>l.bank===bank&&l.term===term).reduce((n,l)=>n+l.questions.length,0)})))''')
 for r in rows:
  page.locator('#qmBank').select_option(r['bank']);page.locator('#qmTerm').select_option(str(r['term']));assert page.locator('#qmLesson option').count()==r['count'],r
  assert page.locator('[data-qm-row]').count()==10,r
  assert f"{r['count']} bộ" in page.locator('#qmCount').inner_text()
  assert page.evaluate('qmFiltered().reduce((n,l)=>n+l.questions.length,0)')==r['questions']
 print('PASS: 76/76 subject-semester combinations; 38 subject-grade pairs; all lesson/review menus',flush=True)
 page.locator('#qmBank').select_option('M5');page.locator('#qmTerm').select_option('0');assert page.evaluate('qmEligible().some(l=>l.term===1)&&qmEligible().some(l=>l.term===2)')
 page.locator('#qmSearch').fill('phan so');assert page.locator('#qmLesson').is_enabled();page.locator('#qmSearch').fill('zznotfound42');assert page.locator('#qmLesson').is_disabled();page.locator('#qmSearch').fill('')
 print('PASS: full-year, accent-insensitive search, empty result',flush=True)
 # A synthetic roster, never actual student data.
 page.evaluate('''()=>{data.rosters={'5A':Array.from({length:25},(_,i)=>'HS kiểm thử '+i),'4A':['HS thử 1','HS thử 2']};save()}''')
 before=page.evaluate('JSON.stringify(data.rosters)');banks=page.evaluate('JSON.stringify(data.banks)')
 page.locator('#qmBank').select_option('E5');page.locator('#qmTerm').select_option('2');page.locator('#qmSource').select_option('lesson');page.locator('#qmLesson').select_option('lesson-e5-15')
 base=page.evaluate('JSON.stringify(baseLessons().find(l=>l.id===qmLesson))');original=page.evaluate('lessonList().find(l=>l.id===qmLesson).questions[0].q')
 page.locator('[data-qm-edit="0"]').click();page.locator('#qmText').fill('V23 regression: choose the answer.');page.locator('#qmSave').click();assert 'V23 regression' in page.locator('[data-qm-row="0"]').inner_text()
 assert page.evaluate('lessonList().find(l=>l.id===qmLesson).questions[0].q')=='V23 regression: choose the answer.'
 assert page.evaluate('JSON.stringify(baseLessons().find(l=>l.id===qmLesson))')==base
 assert page.evaluate('lessonList().filter(l=>l.id===qmLesson).length')==1
 assert page.evaluate('JSON.stringify(data.rosters)')==before
 assert page.evaluate('JSON.stringify(data.banks)')==banks
 page.locator('#qmPlay').click();page.locator('#mode').select_option('solo');page.locator('#playStart').click();assert page.evaluate('game.qs[0].q')=='V23 regression: choose the answer.'
 page.evaluate('home()');page.locator('#manage').click();assert page.locator('#qmLesson').input_value()=='lesson-e5-15'
 page.locator('#qmShare').click();assert 'lesson-e5-15' not in page.locator('#lessonShort').input_value();assert page.evaluate('DTTLesson.decode(document.getElementById("lessonLink").value.split("#d=")[1]).questions[0].q')=='V23 regression: choose the answer.'
 link=page.locator('#lessonLink').input_value();student=c.new_page();student.on('pageerror',lambda e:errs.append(str(e)));student.set_content(inline('lesson.html','#'+link.split('#',1)[1]));student.locator('#studentVoice').click();student.locator('#studentSound').click();student.locator('#studentStart').click();assert student.locator('.lesson-question').is_visible();student.close()
 page.locator('#lessonShareBack').click();page.locator('#qmAdd').click();page.locator('#qmType').select_option('tl');page.locator('#qmText').fill('What is two plus two?');page.locator('#qmAnswer').fill('four');page.locator('#qmAccepted').fill('4');page.locator('#qmSave').click();assert page.locator('[data-qm-row]').count()==11
 page.locator('[data-qm-delete="10"]').click();assert page.locator('[data-qm-row]').count()==10
 page=reload_teacher(page);assert page.evaluate('JSON.stringify(data.rosters)')==before;assert page.evaluate('lessonList().find(l=>l.id==="lesson-e5-15").questions[0].q')=='V23 regression: choose the answer.'
 page.locator('#manage').click();page.locator('#qmBank').select_option('E5');page.locator('#qmTerm').select_option('2');page.locator('#qmLesson').select_option('lesson-e5-15');page.locator('#qmRestore').click();assert page.evaluate('lessonList().find(l=>l.id===qmLesson).questions[0].q')==original
 print('PASS: edit/add/delete, classroom shared source, edited share snapshot, persistence, restore original, roster/legacy preservation',flush=True)
 # Review also shares source, and its edit does not affect the regular lesson or original review.
 page.locator('#qmSource').select_option('review');review_id=page.locator('#qmLesson').input_value();page.locator('[data-qm-edit="0"]').click();page.locator('#qmText').fill('Review regression only');page.locator('#qmSave').click();page.locator('#qmPlay').click();page.locator('#playStart').click();assert page.evaluate('game.bank.kind==="review"&&game.qs[0].q==="Review regression only"')
 page.evaluate('home()');page.locator('#manage').click();page.locator('#qmRestore').click();assert page.evaluate('(data.lessons||[]).length')==0
 print('PASS: semester review edit/play/restore',flush=True)
 # Legacy banks remain accessible; backup format is unchanged.
 page.locator('#qmLegacy').click();page.locator('#mbank').select_option('T3');page.locator('#mterm').select_option('2');page.locator('#add').click();page.locator('#questionEdit').fill('Legacy regression');page.locator('#opt0').fill('A');page.locator('#opt1').fill('B');page.locator('#opt2').fill('C');page.locator('#saveQ').click();assert 'Legacy regression' in page.locator('.listrow').inner_text();page.locator('[data-del]').click();assert page.evaluate('JSON.stringify(data.banks)')==banks
 page.locator('#managerLessons').click();assert page.locator('#qmBank').is_visible()
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.locator('[data-qm-edit="0"]').click();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');page.locator('#qmCancel').click();assert not errs,errs
 print('PASS: legacy CRUD, responsive 390px, zero JS page errors',flush=True)
 # Damaged storage must not be overwritten without explicit validated recovery.
 page.evaluate('localStorage.setItem("daoTriThucV2", "broken-json")');page=reload_teacher(page);assert page.evaluate('storageReadError===true');assert page.evaluate('save()')==False;assert page.evaluate('localStorage.getItem("daoTriThucV2")')=='broken-json';assert page.locator('#recoverData').is_visible()
 print('PASS: unreadable original storage preserved',flush=True)
 b.close()
