"""Synthetic attendance only; inline Chromium and simulated localStorage. No production data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re, io, openpyxl, os
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text()+'</script>',html)
with sync_playwright() as p:
 launch={'args':['--no-sandbox']}
 if Path('/usr/bin/chromium').exists():launch['executable_path']='/usr/bin/chromium'
 b=p.chromium.launch(**launch);t=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.set_default_timeout(8000)
 t.evaluate('''()=>{window.__mem={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>window.__mem[k]=String(v),removeItem:k=>delete window.__mem[k]}})}''');t.set_content(html);t.wait_for_selector('.dtt-welcome');assert t.locator('.dtt-version').inner_text()=='V2.4.10';print('PASS boot V2.4.10')
 t.evaluate('''()=>{data.rosters={'5B':['Nguyễn Mẫu A','Mẫu B'],'5C':['Mẫu C']};cfg.cls='5B';save();rosterPage()}''');t.locator('#attAnalytics').click();assert t.locator('#caExport').is_disabled() and 'Chưa có' in t.locator('#caStatus').inner_text();print('PASS empty report, no phantom attendance')
 # Fixed synthetic dataset: two 5B days separated by unrecorded days, one 5C day; old roster includes departed name.
 t.evaluate('''()=>{const r=(cls,date,students)=>({cls,date,students:students.map(([name,status])=>({name,status})),updatedAt:date+'T08:00:00Z'});window.fixture={v:1,records:[r('5B','2026-01-05',[['Nguyễn Mẫu A','present'],['Mẫu B','excused'],['=1+1','present']]),r('5B','2026-01-08',[['Nguyễn Mẫu A','unexcused'],['Mẫu B','present']]),r('5C','2026-01-05',[['Mẫu C','present']])]};localStorage.setItem(DTTAttendance.key,JSON.stringify(fixture));window.before=JSON.stringify(window.__mem)}''');t.locator('#caRefresh').click();assert t.locator('.ca-metrics strong').all_inner_texts()==['5','3','1','1','60%'];print('PASS selected class: 3/5, historic roster retained')
 t.locator('#caClass').select_option('');assert t.locator('.ca-metrics strong').all_inner_texts()==['6','4','1','1','66,7%'];print('PASS weighted all-class attendance 4/6')
 assert t.evaluate('''()=>{const s=DTTClassroomAnalytics.summarize(fixture);return s.classDays===3&&s.days.length===2&&s.students.find(x=>x.name==='=1+1').total===1}''');print('PASS only saved class-days; former student retained')
 t.locator('#caQuery').fill('nguyen mau');assert t.locator('.ca-metrics strong').all_inner_texts()==['2','1','0','1','50%'];print('PASS name search ignores accents and filters all metrics')
 t.locator('#caReset').click();t.locator('#caFrom').fill('2026-01-06');t.locator('#caTo').fill('2026-01-08');assert t.locator('.ca-metrics strong').all_inner_texts()==['2','1','0','1','50%'];print('PASS inclusive date range, missing dates excluded')
 t.locator('#caFrom').fill('2026-01-09');assert t.locator('#caExport').is_disabled() and 'không hợp lệ' in t.locator('#caStatus').inner_text();print('PASS invalid reversed range blocked')
 t.locator('#caReset').click();assert t.evaluate('''()=>JSON.stringify(DTTClassroomAnalytics.range('week','2026-01-07'))==='["2026-01-05","2026-01-07"]'&&JSON.stringify(DTTClassroomAnalytics.range('month','2026-01-07'))==='["2026-01-01","2026-01-07"]' ''');print('PASS calendar presets')
 t.locator('#caThreshold').fill('1');t.locator('#caThreshold').press('Tab');assert t.locator('#caBody').inner_text().count('Cần theo dõi')==2;print('PASS configurable follow-up threshold')
 with t.expect_download() as dl:t.locator('#caExport').click()
 wb=openpyxl.load_workbook(io.BytesIO(dl.value.path().read_bytes()),data_only=False);assert wb.sheetnames==['Tổng quan','Theo lớp','Theo ngày','Theo học sinh','Chi tiết vắng'];assert wb['Chi tiết vắng'].max_row==3;assert wb['Theo học sinh'].max_row==5;formula_cell=next(c for row in wb['Theo học sinh'] for c in row if c.value=='=1+1');assert formula_cell.data_type=='s';assert wb['Tổng quan']['B9'].value==6;print('PASS real five-sheet XLSX and formula-like name remains text')
 t.evaluate('window.print=()=>{window.printCalled=true}');t.locator('#caPrint').click();assert t.evaluate('window.printCalled');t.emulate_media(media='print');assert t.locator('.ca-report-title').is_visible() and not t.locator('.ca-filters').is_visible() and not t.locator('.ca-details').is_visible();pdf=t.pdf(format='A4');assert pdf.startswith(b'%PDF');t.emulate_media(media='screen');print('PASS print layout and Chromium PDF rendering')
 assert t.evaluate('JSON.stringify(window.__mem)===window.before');print('PASS analytics and export do not write storage')
 t.evaluate('''()=>{const r=clone(fixture.records[0]);r.date='2026-01-09';r.students=[{name:'Mẫu B',status:'excused'},{name:'Mẫu B',status:'unexcused'}];localStorage.setItem(DTTAttendance.key,JSON.stringify({v:1,records:[...fixture.records,r]}));}''');t.locator('#caRefresh').click();assert 'trùng tên' in t.locator('#caBody').inner_text() and 'Không quy về cá nhân' in t.locator('#caBody').inner_text();assert t.evaluate('''()=>{const s=DTTClassroomAnalytics.summarize(DTTAttendance.read(),{from:'2026-01-05',to:'2026-01-08'});return s.students.find(x=>x.name==='Mẫu B').ambiguous}''');print('PASS duplicate names flagged even outside filtered dates')
 t.set_viewport_size({'width':390,'height':844});assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS mobile page fits viewport')
 t.evaluate('localStorage.setItem(DTTAttendance.key,"bad json")');t.locator('#caRefresh').click();assert t.locator('#caExport').is_disabled() and t.evaluate('localStorage.getItem(DTTAttendance.key)')=='bad json';print('PASS corrupt attendance blocked and untouched')
 t.evaluate('localStorage.setItem(DTTAttendance.key,JSON.stringify(fixture))');t.locator('#caBack').click();assert t.locator('#attAnalytics').is_visible();assert t.evaluate('data.rosters["5B"].length')==2;print('PASS return to attendance with roster unchanged')
 assert not errors,errors;print('PASS no uncaught browser JS errors');b.close()
