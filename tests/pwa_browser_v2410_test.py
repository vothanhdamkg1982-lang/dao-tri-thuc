"""Real service-worker integration. Run against localhost from isolated Playwright browser.
Requires: pip install playwright; python -m playwright install chromium.
Usage: python tests/pwa_browser_v2410_test.py http://127.0.0.1:5500/
Does not use personal browser profile or modify your real data.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
from urllib.parse import urljoin
base=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5500/').rstrip('/')+'/'
with sync_playwright() as p:
    opts={'args':['--no-sandbox']}
    if Path('/usr/bin/chromium').exists(): opts['executable_path']='/usr/bin/chromium'
    browser=p.chromium.launch(**opts)
    ctx=browser.new_context()
    page=ctx.new_page(); page.goto(base,timeout=60000)
    page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=120000)
    page.locator('#dttPwaOpen').click();page.wait_for_function("document.querySelector('#dttPwaStatus').textContent.includes('Gói cơ bản đã tải đủ')")
    assert page.locator('.dtt-version').inner_text()=='V2.4.10';print('PASS real worker controls page and core ready',flush=True)
    page.locator('#dttPwaDownload').click();page.wait_for_function("document.querySelector('#dttPwaMessage').textContent.includes('Đã tải đủ gói bổ sung')",timeout=300000);print('PASS supplemental pack complete',flush=True)
    page.locator('#dttPwaClose').click();page.evaluate("localStorage.setItem('dttPwaSyntheticProbe','preserve')")
    ctx.set_offline(True);page.reload(wait_until='load');page.wait_for_selector('.dtt-welcome');assert page.evaluate("localStorage.getItem('dttPwaSyntheticProbe')")=='preserve';print('PASS reload offline / storage retained',flush=True)
    page.goto(urljoin(base,'lesson.html?id=lesson-c3-01'),wait_until='load');page.wait_for_function("!document.querySelector('#lessonApp').textContent.includes('Đang tải bài học')");assert page.evaluate("document.querySelector('#lessonApp').textContent.includes('Đang tải bài học')===false");r=page.evaluate("async()=>{let r=await fetch('lessons/lesson-c3-01.json');return r.ok&&!!(await r.json())}");assert r;print('PASS student lesson asset cached offline',flush=True)
    page.goto(base);page.locator('#dttPwaOpen').click();page.once('dialog',lambda d:d.accept());page.locator('#dttPwaRemove').click();page.wait_for_function("document.querySelector('#dttPwaMessage').textContent.includes('Đã xóa gói bổ sung')");assert page.evaluate("localStorage.getItem('dttPwaSyntheticProbe')")=='preserve';print('PASS clearing pack does not clear storage',flush=True)
    ctx.close();browser.close()
