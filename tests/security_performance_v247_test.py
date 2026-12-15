"""Local browser tests: inline source and simulated shared storage, no cloud.
Install Playwright/Chromium in a test environment only (not required by the app).
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit, unquote
import mimetypes, json, os
root=Path(__file__).resolve().parents[1]
import re
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</script>',html)
with sync_playwright() as p:
    launch={'args':['--no-sandbox']}
    if Path('/usr/bin/chromium').exists(): launch['executable_path']='/usr/bin/chromium'
    b=p.chromium.launch(**launch)
    ctx=b.new_context(viewport={'width':1440,'height':900})
    errors=[]; alerts=[]
    def boot(t,mem):
        t.evaluate('(mem)=>{window.__mem=mem;Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>window.__mem[k]=String(v),removeItem:k=>delete window.__mem[k]}})}',mem)
        t.set_content(html);t.wait_for_selector('.dtt-welcome')
    def page(mem=None):
        t=ctx.new_page();t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:(alerts.append(d.message),d.accept()));boot(t,mem or {});return t
    def sync(source,destination):
        destination.evaluate('mem=>window.__mem=mem',source.evaluate('window.__mem'))
    def reopen(t,source):
        n=page(source.evaluate('window.__mem'));t.close();return n
    a=page(); assert a.locator('.dtt-version').inner_text()=='V2.5.0';print('PASS boot V2.5.0 / inline source')
    assert a.evaluate("localStorage.getItem('daoTriThucV2')===null");print('PASS boot performs no workspace write')
    assert a.evaluate('''()=>{data.rosters={'3A1':['Mẫu A','Mẫu B','Mẫu C']};return save()}''')
    c=page(a.evaluate("window.__mem"));assert c.evaluate('data.rosters["3A1"].length')==3;print('PASS existing workspace loaded in second tab')
    assert a.evaluate('''()=>{data.rosters['3A1'].push('Mẫu D');return save()}''')
    c.evaluate("window.__oldBackup=DTTDataCenter.snapshot()")
    sync(a,c)
    assert not c.evaluate('''()=>{data.rosters['3A1'].push('Mẫu E');return save()}''')
    assert c.evaluate('JSON.parse(localStorage.getItem("daoTriThucV2")).rosters["3A1"]')==['Mẫu A','Mẫu B','Mẫu C','Mẫu D'];print('PASS stale workspace save blocked / newer data intact')
    assert c.evaluate('''()=>{const old=window.__oldBackup;let a=false,b=false;try{DTTDataCenter.snapshot()}catch(e){a=e.message.includes('tab khác')}try{DTTDataCenter.apply(old,old)}catch(e){b=e.message.includes('tab khác')}return a&&b}''');print('PASS stale snapshot and full restore blocked')
    c=reopen(c,a);assert c.evaluate('data.rosters["3A1"].length')==4
    assert c.evaluate('''()=>{const old=DTTDataCenter.snapshot(),next=clone(old);next.workspace.rosters['3A1'].push('Mẫu E');DTTDataCenter.apply(next,old);data.rosters['3A1'].push('Mẫu F');return save()}''');print('PASS restore updates baseline / subsequent save works')
    a=reopen(a,c);a.evaluate('cfg.cls="3A1";rosterPage()');c.evaluate('cfg.cls="3A1";rosterPage()');
    a.locator('#attSearch').fill('1');a.locator('#attResults [data-att-state=excused]').click();a.locator('#attSave').click()
    sync(a,c)
    c.locator('#attSearch').fill('2');c.locator('#attResults [data-att-state=unexcused]').click();c.locator('#attSave').click();assert 'tab khác' in c.locator('#attStatus').inner_text()
    assert c.evaluate('DTTAttendance.state("3A1").eligible')==['Mẫu B','Mẫu C','Mẫu D','Mẫu E','Mẫu F'];print('PASS stale same-day attendance blocked / original absence preserved')
    c.evaluate('rosterPage()');c.locator('#attSearch').fill('2');c.locator('#attResults [data-att-state=unexcused]').click();c.locator('#attSave').click();assert c.evaluate('DTTAttendance.state("3A1").eligible')==['Mẫu C','Mẫu D','Mẫu E','Mẫu F'];print('PASS refreshed attendance saves both absences')
    c.locator('#nameFile').set_input_files({'name':'large.txt','mimeType':'text/plain','buffer':b'x'*(2*1024*1024+1)});assert any('2 MB' in m for m in alerts);assert c.locator('#nameList').input_value().splitlines()==['Mẫu A','Mẫu B','Mẫu C','Mẫu D','Mẫu E','Mẫu F'];print('PASS oversized TXT rejected without changing roster')
    c.evaluate('legacyManager()');c.locator('#bankFile').set_input_files({'name':'large.json','mimeType':'application/json','buffer':b'x'*(20*1024*1024+1)});assert any('20 MB' in m for m in alerts);print('PASS oversized question JSON rejected')
    result=c.evaluate('''()=>{let old=[...CURRICULUM_LESSONS,...SEMESTER_REVIEWS];let all=lessonList();return {same:JSON.stringify(old)===JSON.stringify(all),reviews:all.filter(builtInReview).length,lessons:all.filter(x=>!builtInReview(x)).length,questions:all.filter(x=>!builtInReview(x)).reduce((n,l)=>n+l.questions.length,0)+data.banks.reduce((n,b)=>n+b.questions.length,0)}}''')
    assert result['same'];assert result['lessons']==1355 and result['reviews']==72 and result['questions']==13610,result;print('PASS indexed catalogue unchanged: '+json.dumps(result))
    assert c.evaluate('''()=>{const l=clone(CURRICULUM_LESSONS[0]);l.title='Sửa thử';data.lessons=[l];return lessonList().find(x=>x.id===l.id).title==='Sửa thử'&&isBuiltIn(l)&&isLocalOverride(l)}''');print('PASS local lesson override still reflected')
    bench=c.evaluate('''()=>{const a=lessonList(),old=()=>a.filter(l=>SEMESTER_REVIEWS.some(x=>x.id===l.id)),next=()=>a.filter(builtInReview);old();next();let samples=[];for(let j=0;j<5;j++){let t=performance.now();for(let i=0;i<200;i++)old();let o=performance.now()-t;t=performance.now();for(let i=0;i<200;i++)next();samples.push([o,performance.now()-t]);}return samples}''');print('INFO microbenchmark ms, 200 catalogue filters, old/new: '+json.dumps(bench))
    assert c.evaluate('document.querySelector(\'meta[name="referrer"]\').content')=='no-referrer';print('PASS referrer meta policy present')
    assert not errors,errors;print('PASS no unhandled browser JS errors')
    b.close()
