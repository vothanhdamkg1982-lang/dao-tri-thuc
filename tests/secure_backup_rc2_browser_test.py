"""Isolated Chromium against a running local RC2 server; real Web Crypto, no real student data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if Path('/usr/bin/chromium').exists() else {}))
 ctx=b.new_context(accept_downloads=True,service_workers='block');t=ctx.new_page();t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5500/');t.wait_for_selector('.dtt-welcome');assert t.evaluate('DTTSecureBackup.available()');print('PASS secure context Web Crypto',flush=True)
 t.evaluate('data.rosters={"MẪU":["Học sinh thử A"]};save();home()');t.locator('[data-dtt-nav=backup]').click();pw='Mat khau gia lap 123456';t.locator('#dcPassword').fill(pw);t.locator('#dcPasswordAgain').fill('different');t.locator('#dcSecureExport').click();assert 'không khớp' in t.locator('#dcStatus').inner_text();print('PASS confirmation mismatch blocked',flush=True)
 t.locator('#dcPassword').fill(pw);t.locator('#dcPasswordAgain').fill(pw)
 with t.expect_download() as d:t.locator('#dcSecureExport').click()
 raw=Path(d.value.path()).read_bytes();assert b'DTT_ENCRYPTED_BACKUP' in raw and b'Hoc sinh' not in raw and pw.encode() not in raw;assert t.locator('#dcPassword').input_value()=='';print('PASS encrypted export and field cleared',flush=True)
 t.evaluate('data.rosters["MẪU"].push("Mẫu B");save()');old=t.evaluate('localStorage.getItem("daoTriThucV2")');t.locator('#dcPassword').fill('wrong');t.locator('#dcFile').set_input_files({'name':'test.dttbackup','mimeType':'application/json','buffer':raw});t.wait_for_function('document.querySelector("#dcStatus").textContent.includes("Sai mật khẩu")');assert t.locator('#dcPreview').is_hidden() and t.evaluate('localStorage.getItem("daoTriThucV2")')==old;print('PASS wrong password does not write storage',flush=True)
 t.locator('#dcPassword').fill(pw);t.locator('#dcFile').set_input_files({'name':'test.dttbackup','mimeType':'application/json','buffer':raw});t.wait_for_selector('#dcPreview');assert t.locator('#dcApply').is_disabled() and t.evaluate('localStorage.getItem("daoTriThucV2")')==old;print('PASS authenticated preview no writes',flush=True)
 t.locator('#dcPassword').fill(pw);t.locator('#dcPasswordAgain').fill(pw)
 with t.expect_download() as point:t.locator('#dcSecurePoint').click()
 assert json.loads(Path(point.value.path()).read_text())['format']=='DTT_ENCRYPTED_BACKUP';t.locator('#dcAck').check();t.once('dialog',lambda x:x.accept());t.locator('#dcApply').click();assert t.evaluate('data.rosters["MẪU"].length')==1;print('PASS encrypted recovery point and confirmed restore',flush=True)
 b.close()
