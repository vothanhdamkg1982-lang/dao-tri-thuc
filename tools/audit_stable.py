#!/usr/bin/env python3
"""Đảo Tri Thức V2.5.0 — read-only release gate, Python 3 stdlib + Node (optional)."""
import argparse, hashlib, json, re, shutil, subprocess, sys, zipfile
from pathlib import Path
from urllib.parse import urlsplit, unquote
from html.parser import HTMLParser
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
TEXT = {'.js','.css','.html','.json','.webmanifest','.svg','.md','.sql','.txt','.py','.cjs'}
RUNTIME_DIRS = ('assets','css','data','js','lessons','supabase','templates')
ROOT_FILES = ('index.html','lesson.html','offline.html','manifest.webmanifest','sw.js','pwa-files.js','.gitignore','.nojekyll')
NODE_TESTS = ['cloud_mock_test.js','curriculum_test.js','english_test.js','ethics_test.js','experience_test.js','lsdl_test.js','math3_test.js','math45_test.js','math_test.js','release_v23_test.js','science_test.js','tnxh_test.js','vietnamese1_test.js','vietnamese2_test.js','vietnamese3_test.js','vietnamese4_test.js','vietnamese5_test.js','pwa_v2410_test.cjs','secure_backup_rc2_test.cjs']
BROWSER_TESTS = ['rewards_v249_test.py','classroom_analytics_v248_test.py','attendance_v2461_test.py','security_performance_v247_test.py','data_center_v246_regression.py','history_v244_test.py','presentation_rc3_test.py']
SECRET_PATTERNS = [re.compile(x) for x in (r'\bsb_secret_[A-Za-z0-9_-]{15,}',r'\bgh[pousr]_[A-Za-z0-9]{25,}',r'\bgithub_pat_[A-Za-z0-9_]{30,}',r'-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----',r'\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{15,}')]
PRIVATE_NAME = re.compile(r'(?i)(?:^|/)(?:\.env(?:\.|$)|private/|backups/|[^/]*(?:backup|sao_luu|saoluu|diem_danh|attendance|roster|student|danh_sach|khen_thuong|reward|history)[^/]*\.(?:json|csv|tsv|xlsx|xls|txt|zip)$)|\.(?:pem|key|db|sqlite\d*|bak|dttbackup|zip|7z|rar|pdf|docx|csv|tsv|xlsm)$')

def digest(p):
    b=p.read_bytes()
    if p.suffix.lower() in TEXT or p.name=='.gitignore': b=b.replace(b'\r\n',b'\n')
    return hashlib.sha256(b).hexdigest()

def run(cmd, timeout=120):
    try:
        r=subprocess.run(cmd,cwd=ROOT, capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=timeout)
        return r.returncode,r.stdout+'\n'+r.stderr
    except (OSError,subprocess.TimeoutExpired): return 125,''

class Refs(HTMLParser):
    def __init__(self): super().__init__(); self.refs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','img'): k='src'
        elif tag=='link': k='href'
        else: return
        if a.get(k): self.refs.append(a[k])

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--regression',action='store_true',help='Run Node suites (no network)');ap.add_argument('--no-git',action='store_true',help='Reconstructed source only; skip local Git verification');ap.add_argument('--browser',action='store_true',help='Run seven isolated Chromium regression scripts (requires Playwright; no real profile)'); args=ap.parse_args()
    counts={'PASS':0,'FAIL':0,'SKIP':0,'REVIEW':0}
    def result(status,name,detail=''):
        counts[status]+=1;print(f'{status:6} {name}'+(f' | {detail}' if detail else ''),flush=True)
    def check(name, ok, detail=''): result('PASS' if ok else 'FAIL',name,detail)
    baseline=json.loads((ROOT/'tools/stable_baseline.json').read_text(encoding='utf-8')); expected=baseline['files']
    actual={p.relative_to(ROOT).as_posix() for d in RUNTIME_DIRS for p in (ROOT/d).rglob('*') if p.is_file()};actual.update(p for p in ROOT_FILES if (ROOT/p).is_file())
    missing=sorted(set(expected)-actual); extra=sorted(actual-set(expected)); changed=sorted(k for k in set(expected)&actual if digest(ROOT/k)!=expected[k]);
    check('Runtime inventory',not missing and not extra,f'{len(actual)} files; missing={len(missing)}; extra={len(extra)}')
    check('SHA-256 baseline',not missing and not changed,f'{len(expected)-len(missing)-len(changed)}/{len(expected)} match (CRLF normalized for text)')
    for kind,items in [('MISSING',missing),('EXTRA',extra),('CHANGED',changed)]:
        for item in items[:40]: print('  '+kind+' '+item)
    check('Stable version labels',all('V2.5.0 –' in (ROOT/p).read_text(encoding='utf-8') and 'V2.5.0-RC3' not in (ROOT/p).read_text(encoding='utf-8') for p in ('index.html','lesson.html')) and "VERSION='2.5.0'" in (ROOT/'sw.js').read_text(encoding='utf-8'))
    check('Stable runtime delta from RC4', {p for p,h in json.loads((ROOT/'tools/rc4_baseline.json').read_text(encoding='utf-8'))['files'].items() if expected.get(p)!=h} == {'index.html','lesson.html','sw.js'})
    try:
        s=(ROOT/'pwa-files.js').read_text(encoding='utf-8'); core,pack=(json.loads(re.search(r'const DTT_'+n+r'\s*=\s*(\[[\s\S]*?\])\s*;',s).group(1)) for n in ('CORE','PACK'))
        allp=core+pack; safe=lambda p: isinstance(p,str) and not urlsplit(p).scheme and not p.startswith('/') and '..' not in Path(p).parts and '\\' not in p and '?' not in p and '#' not in p
        check('PWA inventory',len(core)==73 and len(pack)==1560 and len(set(allp))==len(allp) and all(safe(p) and (ROOT/p).is_file() for p in allp),f'core={len(core)}; pack={len(pack)}')
        check('PWA supplemental allowlist',all(re.fullmatch(r'lessons/lesson-[a-z0-9-]+\.json|assets/audio/[^/]+\.mp3',p,re.I) for p in pack) and sum(p.endswith('.json') for p in pack)==1427 and sum(p.endswith('.mp3') for p in pack)==133)
        check('PWA no private export in inventory',not any(PRIVATE_NAME.search(p) and p!='templates/MAU_DANH_SACH_HOC_SINH.xlsx' for p in allp))
        refs=[]
        for file in ('index.html','lesson.html','offline.html'):
            parser=Refs();parser.feed((ROOT/file).read_text(encoding='utf-8')); refs+=parser.refs
        local=[unquote(urlsplit(p).path) for p in refs if not urlsplit(p).scheme and not p.startswith('//')]
        check('HTML local resources present and cached',all((ROOT/p).is_file() and p in core for p in local),f'{len(local)} references')
        m=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8')); check('Manifest relative paths',m['scope']=='./' and m['start_url']=='./index.html' and m['display']=='standalone' and all(i['src'] in core for i in m['icons']))
        check('Static lesson JSON parse',all(isinstance(json.loads((ROOT/p).read_text(encoding='utf-8')),dict) for p in pack if p.endswith('.json')))
    except Exception as e: result('FAIL','PWA/HTML/JSON validation',type(e).__name__)
    # Examine known source files; never print matched secret content.
    candidates=[p for p in ROOT.rglob('*') if p.is_file() and not any(x in ('.git','node_modules','__pycache__','.venv','venv') for x in p.relative_to(ROOT).parts)]
    hits=[]
    for p in candidates:
        if p.suffix.lower() not in TEXT or p.stat().st_size>20*1024*1024 or p.parent==ROOT/'tools': continue
        t=p.read_text(encoding='utf-8',errors='replace')
        if any(rx.search(t) for rx in SECRET_PATTERNS): hits.append(p.relative_to(ROOT).as_posix())
    check('Secret pattern scan (limited)',not hits,f'{len(hits)} matching files');
    for p in hits: print('  REVIEW FILE '+p)
    private=[p.relative_to(ROOT).as_posix() for p in candidates if PRIVATE_NAME.search(p.relative_to(ROOT).as_posix()) and p.relative_to(ROOT).as_posix() not in expected]
    if private: result('REVIEW','Possible private files outside known runtime',str(len(private))); [print('  REVIEW FILE '+x) for x in private[:40]]
    else: result('PASS','Private filename heuristic','no additional matches')
    try:
        cfg=(ROOT/'data/cloud-config.js').read_text(encoding='utf-8'); check('Default cloud config is blank',bool(re.search(r"url\s*:\s*''\s*,\s*publishableKey\s*:\s*''",cfg)))
        sql=(ROOT/'supabase/01_workspace_setup.sql').read_text(encoding='utf-8');check('SQL source RLS markers (not live audit)',all(s in sql for s in ['enable row level security','revoke all on public.dao_tri_thuc_workspaces from public, anon, authenticated','using ((select auth.uid()) = owner_id','with check ((select auth.uid()) = owner_id']))
        with zipfile.ZipFile(ROOT/'templates/MAU_DANH_SACH_HOC_SINH.xlsx') as z:
            ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}; sheet=ET.fromstring(z.read('xl/worksheets/sheet1.xml')); nonempty=[r for r in sheet.findall('.//m:row',ns) if int(r.get('r','0'))>1 and any(c.find('m:v',ns) is not None or c.find('m:is',ns) is not None for c in r.findall('m:c',ns))];check('Student Excel template contains no filled rows',not nonempty)
    except Exception as e: result('FAIL','Cloud/template static validation',type(e).__name__)
    if shutil.which('node'):
        js=[p for d in ('js','data') for p in (ROOT/d).glob('*.js')]+[ROOT/'sw.js',ROOT/'pwa-files.js']; bad=[p.relative_to(ROOT).as_posix() for p in js if run(['node','--check',str(p)])[0]!=0];check('JavaScript syntax',not bad,f'{len(js)-len(bad)}/{len(js)}');[print('  FAIL FILE '+p) for p in bad]
        if args.regression:
            for t in NODE_TESTS:
                code,out=run(['node',str(ROOT/'tests'/t)]);check('Node '+t,code==0,f'exit={code}')
    else: result('SKIP','Node syntax/regression','Node.js not installed')
    if args.browser:
        for t in BROWSER_TESTS:
            code,out=run([sys.executable,'-u',str(ROOT/'tests'/t)],180);check('Browser '+t,code==0,f'exit={code}; PASS lines={len(re.findall(r"^PASS",out,re.M))}')
            if code!=0:
                print('  Browser diagnostic (synthetic test data):',flush=True)
                for line in out.splitlines()[-30:]: print('  '+line,flush=True)
                if not out.strip(): print('  No output captured; check timeout or launch failure.',flush=True)
    else: result('SKIP','Browser regression','Use --browser with installed Playwright/Chromium')
    if not args.no_git and shutil.which('git') and (ROOT/'.git').exists():
        code,tag=run(['git','rev-list','-n','1','v2.4.10']);check('Local Git tag points to recorded commit',code==0 and tag.strip().startswith('7545f4b'))
        code,out=run(['git','diff','--name-only','v2.4.10','--',*RUNTIME_DIRS,*ROOT_FILES]);result('REVIEW' if code==0 else 'FAIL','Git runtime changes since V2.4.10','RC2/RC3/Stable changes expected; compare Stable SHA-256 baseline and review diff')
        code,out=run(['git','diff','--cached','--name-only']);result('REVIEW' if out.strip() else 'PASS','Staged files review', 'review staged contents before public push' if out.strip() else 'no staged files')
    else: result('SKIP','Git tag check','Skipped or unavailable; verify on actual repository')
    result('REVIEW','Manual gates','Live Supabase RLS, Git history/secrets, content rights, real browser updates, mobile/TV, backup restore; not certified by this tool')
    print('SUMMARY '+' '.join(f'{k}={v}' for k,v in counts.items()),flush=True)
    return 1 if counts['FAIL'] else 0
if __name__=='__main__': sys.exit(main())
