"""Chromium, inline real app source, synthetic localStorage. No cloud."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re, json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text(encoding='utf-8')+'</script>',html)
with sync_playwright() as p:
 launch={'args':['--no-sandbox']}
 if Path('/usr/bin/chromium').exists():launch['executable_path']='/usr/bin/chromium'
 b=p.chromium.launch(**launch);t=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept())
 t.evaluate('''()=>{window.__mem={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__mem[k]??null,setItem:(k,v)=>{if(window.__fail&&k==='dttRewardsV1')throw Error('quota');window.__mem[k]=String(v)},removeItem:k=>delete window.__mem[k]}})}''');t.set_content(html);t.wait_for_selector('.dtt-welcome');assert t.locator('.dtt-version').inner_text()=='V2.5.0';print('PASS 01 boot banner',flush=True)
 t.evaluate('data.rosters={"3A1":["Mẫu An","Mẫu Bình","Mẫu Chi","Mẫu Dũng","Trùng","Trùng"]};cfg.cls="3A1";cfg.voice=false;cfg.sound=false;save();home()');old=t.evaluate('localStorage.getItem("daoTriThucV2")')
 assert t.evaluate('DTTRewards.scoring([true,true,true,true,true,true,false,true,true,true].map(ok=>({ok})),DTTRewards.defaults)')=={'total':10,'correct':9,'streak':6,'stars':18};print('PASS 02 correct and streak milestones',flush=True)
 assert t.evaluate('DTTRewards.scoring([{ok:false}],DTTRewards.defaults).stars')==0;print('PASS 03 wrong no negative stars',flush=True)
 def start(mode):
  t.evaluate('''mode=>{home();cfg.mode=mode;cfg.teams=2;cfg.raceWheel=false;cfg.cls='3A1';cfg.shuffle=false;cfg.seconds=0;const l=CURRICULUM_LESSONS.find(l=>l.bank==='T3'&&l.term===2);const b=bank(l.bank,l.term);const mc=l.questions.find(q=>q.type!=='tl');start(b.id,b.term,null,{...b,title:l.title,kind:'lesson',questions:Array.from({length:5},()=>({...mc,type:'mc'}))})}''',mode)
 start('boat');assert '0 sao' in t.locator('.reward-live').inner_text()
 for i in range(5):
  t.locator(f'[data-answer="{t.evaluate("current().correct")}"]').click();t.locator('#next').click()
 assert '+15 sao' in t.locator('.reward-celebrate').inner_text();r=t.evaluate('DTTRewards.read().records[0]');assert r['stars']==15 and all(x['winner'] for x in r['teams']);assert sorted(x['stars'] for x in r['teams'])==[10,13];print('PASS 04 game live and finish team tie',flush=True)
 assert 'Mẫu' not in json.dumps(r,ensure_ascii=False);assert t.evaluate('localStorage.getItem("daoTriThucV2")')==old;print('PASS 05 no student names in automatic record or workspace changes',flush=True)
 t.evaluate('finish()');assert t.evaluate('DTTRewards.read().records.length')==1;print('PASS 06 duplicate finish idempotent',flush=True)
 t.locator('#rewardPageOpen').click();assert t.locator('#rewardStats').is_visible();t.locator('#rewardClass').select_option('3A1');assert 'Nhà khám phá nhí' in t.locator('#rewardStats').inner_text();print('PASS 07 reward dashboard class filter and level',flush=True)
 t.locator('summary').filter(has_text='Quy tắc sao thưởng').click();t.locator('#rewardRule_correct').fill('2');t.locator('#rewardSaveRules').click();assert t.evaluate('DTTRewards.read().rules.correct')==2;print('PASS 08 custom rules',flush=True)
 t.locator('#rewardRule_correct').fill('21');t.locator('#rewardSaveRules').click();assert t.evaluate('DTTRewards.read().rules.correct')==2;print('PASS 09 invalid rule blocked',flush=True)
 t.evaluate('DTTAttendance.saveDay("3A1",DTTAttendance.today(),data.rosters["3A1"].map(name=>({name,status:name==="Mẫu Bình"?"excused":"present"})))');t.locator('summary').filter(has_text='Giáo viên khen thưởng').click();t.locator('#rewardManualClass').select_option('3A1');t.locator('#rewardNameSearch').fill('mau binh');assert t.locator('#rewardName option').count()==1;t.locator('#rewardNameSearch').fill('trung');assert t.locator('#rewardName option').count()==1;print('PASS 10 absent and duplicate names excluded',flush=True)
 t.locator('#rewardNameSearch').fill('mau an');t.locator('#rewardName').select_option('Mẫu An');t.locator('#rewardManualSave').click();assert t.evaluate('DTTRewards.read().records.length')==2;assert 'Mẫu An' in t.locator('#rewardList').inner_text();print('PASS 11 explicit private manual award',flush=True)
 t.locator('[data-reward-cert]').first.click();assert 'Mẫu An' in t.locator('.reward-certificate').inner_text();t.evaluate('document.body.classList.add("reward-printing")');pdf=t.pdf(format='A4',print_background=True);assert pdf.startswith(b'%PDF') and len(pdf)>1000;t.evaluate('document.body.classList.remove("reward-printing")');print('PASS 12 printable certificate PDF',flush=True)
 assert t.evaluate('''()=>{const old=DTTDataCenter.snapshot();const legacy=clone(old);delete legacy.rewards;return old.rewards.records.length===2&&DTTDataCenter.plan(legacy,old).rewards.records.length===2}''');print('PASS 13 full backup and legacy merge',flush=True)
 assert t.evaluate('''()=>{const old=DTTDataCenter.snapshot();const incoming=clone(old);incoming.rewards.records[0].stars++;try{DTTDataCenter.plan(incoming,old);return false}catch{return true}}''');print('PASS 14 conflicting record rejected',flush=True)
 assert t.evaluate('''()=>{const old=DTTDataCenter.snapshot();const incoming=clone(old);incoming.workspace.rosters['3A1'].push('Mẫu E');const raw=localStorage.getItem('daoTriThucV2');window.__fail=true;try{DTTDataCenter.apply(incoming,old);return false}catch{return localStorage.getItem('daoTriThucV2')===raw}finally{window.__fail=false}}''');print('PASS 15 reward quota rollback workspace',flush=True)
 start('solo');assert t.evaluate('game.rewardRules.correct')==2
 for i in range(5):
  t.locator(f'[data-answer="{t.evaluate("current().correct")}"]').click();t.locator('#next').click()
 assert '+20 sao' in t.locator('.reward-celebrate').inner_text();assert t.evaluate('DTTRewards.read().records.length')==3;print('PASS 16 new game custom rules',flush=True)
 t.locator('#rewardPageOpen').click();t.set_viewport_size({'width':390,'height':844});assert t.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS 17 mobile reward layout',flush=True)
 assert not errors,errors;print('PASS 18 no browser JS errors',flush=True);b.close()
