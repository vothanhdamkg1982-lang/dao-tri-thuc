from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1].split('?')[0]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?')[0]).read_text()+'</script>',html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);t=b.new_page(viewport={'width':1440,'height':900});errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.on('dialog',lambda d:d.accept());t.evaluate("Object.defineProperty(window,'localStorage',{value:{getItem:k=>window.__mem?.[k]??null,setItem:(k,v)=>{if(window.__fail&&k==='dttAttendanceV1')throw Error('quota');window.__mem??={};window.__mem[k]=String(v)},removeItem:k=>{if(window.__mem)delete window.__mem[k]}}})");t.set_content(html);t.wait_for_selector('.dtt-welcome');t.evaluate('data.rosters={"5B":["A","B","C","D"],"5C":["E","F"]};cfg.cls="5B";save();home()');t.locator('[data-dtt-nav=rosters]').click();t.wait_for_selector('#attSave');assert t.locator('#attClass').input_value()=='5B';print('PASS boot and class attendance')
 t.locator('[data-att-index="1"]').select_option('excused');t.locator('[data-att-index="2"]').select_option('unexcused');t.locator('#attSave').click();assert t.locator('#att-present').inner_text()=='2';assert t.locator('#attHistory tbody tr').count()==2;assert t.evaluate('DTTAttendance.state("5B").eligible')==['A','D'];print('PASS save both absence types and history')
 assert t.locator('#nameList').input_value().splitlines()==['A','B','C','D'],repr(t.locator('#nameList').input_value());print('PASS full roster preserved')
 t.evaluate('classroomBank="T5";cfg.cls="5B";cfg.teams=2;cfg.mode="boat";home()');assert t.evaluate('planTeams().members.flat().map(p=>p.n).sort()')==['A','D'];assert t.evaluate('DTTAttendance.state("5C").eligible')==['E','F'];print('PASS team and class isolation')
 t.evaluate('cfg.cls="5B";wheelPage()');assert t.evaluate('wheelPool.map(p=>p.n)')==['A','D'];print('PASS standalone wheel filter')
 assert t.evaluate('''()=>{cfg.cls='5B';cfg.mode='wheel';cfg.voice=false;start('T5',1);return game&&game.attendanceNames.join(',')==='A,D'&&wheelPool.every(p=>['A','D'].includes(p.n))}''');print('PASS game wheel filter')
 t.evaluate('home();cfg.cls="5B";const rows=DTTAttendance.roster(cfg.cls).map(name=>({name,status:"excused"}));DTTAttendance.saveDay(cfg.cls,DTTAttendance.today(),rows);');assert t.evaluate('planTeams()') is None;assert t.evaluate('''()=>{cfg.mode='wheel';start('T5',1);return game===null}''');print('PASS all absent blocked')
 assert t.evaluate('''()=>{let r=DTTAttendance.record('5B');window.__fail=true;try{DTTAttendance.saveDay('5B',DTTAttendance.today(),r.students.map(s=>({...s,status:'present'})));return false}catch(e){return DTTAttendance.record('5B').students.every(s=>s.status==='excused')}finally{window.__fail=false}}''');print('PASS failed write preserves attendance')
 assert t.evaluate('''()=>{let old=DTTDataCenter.snapshot(),legacy=clone(old);delete legacy.attendance;return DTTDataCenter.plan(legacy,old).attendance.records.length===1}''');print('PASS legacy backup preserves history')
 assert t.evaluate('''()=>{let old=DTTDataCenter.snapshot(),incoming=clone(old);incoming.attendance.records[0].students[0].status='present';try{DTTDataCenter.plan(incoming,old);return false}catch(e){return e.message.includes('Xung đột')}}''');print('PASS backup conflict blocked')
 assert t.evaluate('''()=>{data.rosters['5B'].reverse();return !!DTTAttendance.state('5B').error}''');print('PASS roster change requires recheck')
 assert t.evaluate('''()=>{return DTTAttendance.state('5B','2026-01-01').eligible.length===4}''');print('PASS date isolation')
 assert not errors,errors;print('PASS no JS errors');b.close()
