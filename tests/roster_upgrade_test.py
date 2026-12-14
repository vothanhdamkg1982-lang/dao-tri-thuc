from pathlib import Path
import re, json, io, zipfile, xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
def inline():
 h=(root/'index.html').read_text();h=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',h)
 return re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text()+'</script>',h)
# Synthetic workbook filled using actual blank template. Includes shared string and inline-string cells.
def fixture():
 ns='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
 out=io.BytesIO()
 with zipfile.ZipFile(root/'templates/MAU_DANH_SACH_HOC_SINH.xlsx') as src,zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as dst:
  for path in src.namelist():
   b=src.read(path)
   if path=='xl/worksheets/sheet1.xml':
    x=ET.fromstring(b);rows=x.findall('.//'+ns+'row');
    for i,vals in enumerate([('1A','Bạn thử A'),('1A','Bạn thử B'),('2C','Bạn thử C')],1):
     for cell,val in zip(rows[i].findall(ns+'c'),vals):
      cell.set('t','inlineStr');it=ET.SubElement(cell,ns+'is');ET.SubElement(it,ns+'t').text=val
    b=ET.tostring(x,encoding='utf-8',xml_declaration=True)
   dst.writestr(path,b)
 return out.getvalue()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);t=browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');errs=[];dialogs=[]
 t.on('pageerror',lambda e:errs.append(str(e)))
 def dialog(d):
  dialogs.append(d.message);d.accept()
 t.on('dialog',dialog)
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{window.__mem??={};window.__mem[k]=v}}})');t.set_content(inline());t.set_default_timeout(5000);t.evaluate('cfg.voice=false;cfg.sound=false;home()')
 # No roster at all: use every question mode with Math 1, then answer one and advance.
 t.locator('#playSubject').select_option('M');t.locator('#playGrade').select_option('1');
 for mode in ['solo','boat','swim','wheel']:
  t.locator('#mode').select_option(mode);t.locator('#playStart').click();assert t.evaluate('screen==="quiz" && game.needsWheel===false && game.bank.id==="M1"');assert t.locator('.quiz').is_visible();
  t.evaluate('choose(current().correct)');assert t.evaluate('game.scores[0]===1');t.locator('#next').click();assert t.evaluate('game.pos===1');t.evaluate('home()');print('no roster',mode,'PASS',flush=True)
 # Full synthetic roster with exact original class counts.
 counts={'2C':7,'3A1':24,'3A2':25,'3B1':21,'3B2':21,'3C':12,'4A1':20,'4A2':22,'4B':33,'4C':8,'5A1':32,'5A2':33,'5B':32,'5C':9}
 payload={'rosters':{k:[f'Thử {k} {i+1}' for i in range(n)] for k,n in counts.items()}}
 old=t.evaluate('JSON.stringify([data.banks,data.lessons])');t.locator('#rosters').click();t.locator('#allRosterFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(payload).encode()});t.wait_for_function('Object.keys(data.rosters).length===14');assert t.evaluate('Object.values(data.rosters).reduce((s,a)=>s+a.length,0)')==299
 t.locator('#allRosterFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(payload).encode()});t.wait_for_function('document.querySelector("#rosterStatus").textContent.includes("299")');assert t.evaluate('Object.values(data.rosters).reduce((s,a)=>s+a.length,0)')==299
 print('JSON import 299 + repeat PASS',flush=True)
 # Excel new class only (preserve 299); fixture has overlapping class intentionally. Remove overlapping row for first import via parser data check then use actual import with explicit replacement.
 parsed=t.evaluate('async bytes=>DTTExcel.read(new Uint8Array(bytes).buffer)',list(fixture()));assert parsed=={'rosters':{'1A':['Bạn thử A','Bạn thử B'],'2C':['Bạn thử C']}}
 t.locator('#excelFile').set_input_files({'name':'test.xlsx','mimeType':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','buffer':fixture()});t.wait_for_function('Object.keys(data.rosters).length===15');assert t.evaluate('data.rosters["1A"].length===2 && data.rosters["2C"].length===1 && data.rosters["5B"].length===32');assert any('Thay danh sách hiện có của lớp: 2C' in x for x in dialogs)
 print('Excel .xlsx actual template reader/import + conflict confirmation PASS',flush=True)
 assert t.evaluate('JSON.stringify([data.banks,data.lessons])')==old
 assert t.evaluate('JSON.stringify(JSON.parse(window.__mem.daoTriThucV2).rosters)===JSON.stringify(data.rosters)')
 # restore original 299 roster from local simulated backup, keep new class
 t.locator('#allRosterFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(payload).encode()});t.wait_for_function('data.rosters["2C"].length===7');assert t.evaluate('Object.values(data.rosters).reduce((s,a)=>s+a.length,0)')==301
 t.locator('#back').click();t.locator('#playGrade').select_option('1');t.locator('#cls').select_option('1A');t.locator('#mode').select_option('boat');t.locator('#teams').select_option('2');t.locator('#raceWheel').check();t.locator('#playStart').click();assert t.locator('.wheel-stage').is_visible();t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000);assert t.evaluate('game.members[0].some(p=>p.i===game.picked.i)');print('new class + named wheel PASS',flush=True)
 assert not errs,errs
 print('question data preserved, local storage saved, no JS errors PASS',flush=True)
 browser.close()
