from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright
import re,base64,json,openpyxl,io
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split("?")[0]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split("?")[0]).read_text(encoding='utf-8')+'</script>',html)
html=html.replace('assets/brand.svg','data:image/svg+xml;base64,'+base64.b64encode((root/'assets/brand.svg').read_bytes()).decode())
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if Path('/usr/bin/chromium').exists() else {}));t=b.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce',accept_downloads=True);errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.set_default_timeout(7000)
 t.evaluate('Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]||null,setItem:(k,v)=>{if(window.__fail&&k==="daoTriThucHistoryV1")throw Error("QuotaExceededError");window.__mem??={};window.__mem[k]=v}}})');t.set_content(html)
 t.evaluate('data.rosters={"3A1":Array.from({length:24},(_,i)=>"Học sinh mẫu "+(i+1))};cfg.voice=false;cfg.sound=false;save();home()');old=t.evaluate('localStorage.getItem("daoTriThucV2")')
 def start(mode,bank='T3',term=2,cls='3A1'):
  t.evaluate('''([mode,bankId,term,cls])=>{home();cfg.mode=mode;cfg.teams=2;cfg.raceWheel=false;cfg.cls=cls;cfg.shuffle=false;cfg.seconds=0;const l=CURRICULUM_LESSONS.find(l=>l.bank===bankId&&l.term===term);const b=bank(l.bank,l.term);const mc=l.questions.find(q=>q.type!=='tl'),tl=l.questions.find(q=>q.type==='tl');start(b.id,b.term,null,{...b,title:l.title,kind:'lesson',questions:[{...mc,type:'mc'},tl]})}''',[mode,bank,term,cls])
 def complete(mode,correct=True):
  if mode=='wheel':
   t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  i=t.evaluate('current().correct');t.locator(f'[data-answer="{i if correct else (i+1)%3}"]').click();t.locator('#next').click()
  if mode=='wheel':
   t.locator('#spin').click();t.wait_for_function('app.dataset.phase==="question"',timeout=8000)
  t.locator('#draft').fill('Không lưu nội dung cá nhân');t.locator('#reveal').click();t.locator('#yes').click();t.locator('#next').click();assert t.locator('#reportHistory').is_visible()
 for mode in ['solo','boat','swim','wheel']:
  start(mode,'T3' if mode!='solo' else 'M3',1 if mode=='solo' else 2,'3A1' if mode!='swim' else '');complete(mode,mode!='boat');print('PASS auto-save',mode,flush=True)
 r=t.evaluate('DTTReports.read().records');assert len(r)==4 and sum(x['correct'] for x in r)==7;assert all(x['total']==2 for x in r);assert 'Học sinh mẫu' not in json.dumps(r,ensure_ascii=False);assert 'Không lưu nội dung' not in json.dumps(r,ensure_ascii=False)
 t.evaluate('finish()');assert t.evaluate('DTTReports.read().records.length')==4
 t.locator('#reportHistory').click();assert t.locator('[data-dtt-nav="history"]').get_attribute('aria-current')=='page';assert t.locator('.report-metrics strong').all_text_contents()==['4','8','7','1','87,5%'];assert t.locator('.report-table tbody tr').count()==4
 t.locator('#r_bank').select_option('T3');assert t.locator('.report-table tbody tr').count()==3;t.locator('#r_term').select_option('1');assert t.locator('.report-table tbody tr').count()==0;t.locator('#historyReset').click();t.locator('#r_cls').select_option('__none');assert t.locator('.report-table tbody tr').count()==1;t.locator('#historyReset').click();t.locator('#r_query').fill('thu muc');assert t.locator('.report-table tbody tr').count()>=1;t.locator('#historyReset').click();t.locator('#r_from').fill('2099-01-01');assert t.locator('#historyXlsx').is_disabled();t.locator('#historyReset').click();print('PASS filters, weighted aggregate, duplicate completion blocked',flush=True)
 t.locator('[data-report-detail]').first.click();assert t.locator('.report-team-grid article').count()>=1;t.locator('#reportCloseDetail').click()
 with t.expect_download() as dl:t.locator('#historyXlsx').click()
 wb=openpyxl.load_workbook(io.BytesIO(Path(dl.value.path()).read_bytes()));assert wb.sheetnames==['Lượt chơi','Kết quả đội'];assert wb.worksheets[0].max_row==5;assert sum(x[8].value for x in list(wb.worksheets[0].rows)[1:])==7;assert wb.worksheets[1].max_row==7;print('PASS genuine XLSX two sheets read by openpyxl',flush=True)
 with t.expect_download() as dl:t.locator('#historyBackup').click()
 backup=Path(dl.value.path()).read_bytes();assert len(json.loads(backup)['records'])==4
 t.locator('#historyFile').set_input_files({'name':'history.json','mimeType':'application/json','buffer':backup});t.wait_for_timeout(250);assert t.evaluate('DTTReports.read().records.length')==4
 bad=json.loads(backup);bad['records'][0]['correct']=99;t.locator('#historyFile').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(bad).encode()});t.wait_for_timeout(250);assert t.evaluate('DTTReports.read().records.length')==4
 t.locator('[data-report-delete]').first.click();assert t.evaluate('DTTReports.read().records.length')==3
 t.locator('#historyFile').set_input_files({'name':'history.json','mimeType':'application/json','buffer':backup});t.wait_for_function('DTTReports.read().records.length===4');t.wait_for_timeout(500);print('PASS JSON restore merge, invalid import, delete',flush=True)
 t.evaluate('window.__printed=0;Object.defineProperty(window,"print",{configurable:true,value:()=>window.__printed++})');t.locator('#historyPrint').evaluate('el=>el.click()');assert t.evaluate('window.__printed')==1,t.evaluate('[window.__printed,typeof window.print,document.getElementById("historyPrint").disabled,document.getElementById("historyPrint").onclick.toString()]');t.emulate_media(media='print');assert t.locator('.report-print-heading').is_visible() and t.locator('#dttSidebar').is_hidden();t.emulate_media(media='screen');t.screenshot(path=str(Path(gettempdir())/'dtt244-history.png'))
 for w,h in [(320,720),(390,844),(768,1024),(1024,768),(1440,1000)]:
  t.set_viewport_size({'width':w,'height':h});assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),t.evaluate('[innerWidth,document.documentElement.scrollWidth]')
 print('PASS print layout and five responsive widths',flush=True)
 t.evaluate('localStorage.setItem(DTTReports.key,"broken-history");home()');start('solo');complete('solo');assert t.evaluate('localStorage.getItem(DTTReports.key)')=='broken-history';assert t.locator('#reportPending').is_visible();t.locator('#reportHistory').click();assert t.locator('#historyRaw').is_visible();t.locator('#historyFile').set_input_files({'name':'history.json','mimeType':'application/json','buffer':backup});t.wait_for_function('DTTReports.read().records.length===4')
 t.evaluate('window.__fail=true');start('solo');complete('solo');assert t.locator('#reportPending').is_visible();assert t.evaluate('DTTReports.read().records.length')==4;t.evaluate('window.__fail=false');start('solo');t.locator('#back').click();assert t.evaluate('DTTReports.read().records.length')==4
 assert t.evaluate('localStorage.getItem("daoTriThucV2")')==old;assert not errors,errors;print('PASS corruption/failed write/incomplete game; main data unchanged; no page errors',flush=True);b.close()
