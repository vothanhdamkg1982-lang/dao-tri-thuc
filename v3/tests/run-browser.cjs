const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),mount='/dao-tri-thuc/v3/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};
const server=http.createServer((req,res)=>{
  try{
    const u=new URL(req.url,'http://127.0.0.1');
    if(!u.pathname.startsWith(mount)){res.writeHead(404);return res.end('Not found')}
    const rel=u.pathname.slice(mount.length)||'index.html';const f=path.resolve(root,decodeURIComponent(rel));
    if(!f.startsWith(root+path.sep)||!['GET','HEAD'].includes(req.method)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end('Not found')}
    res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
    if(req.method==='HEAD')return res.end();
    // Always disable real reporting in automated browser fixtures.
    if(rel==='js/results-config.js')return res.end("const DTT_RESULTS_CONFIG=Object.freeze({url:'',key:''});");
    fs.createReadStream(f).pipe(res);
  }catch{res.writeHead(400);res.end('Bad request')}
});
(async()=>{
  const allTests=['rc159-browser.test.cjs','rc158-browser.test.cjs','rc157-browser.test.cjs','rc155-browser.test.cjs','rc15-browser.test.cjs','rc13-storage-browser.test.cjs','rc12-browser.test.cjs','rc11-browser.test.cjs','rc10-browser.test.cjs','rc9-browser.test.cjs','browser.test.cjs'];
  const selected=process.env.DTT_BROWSER_FOCUS?.split(',').filter(Boolean);if(selected?.some(t=>!allTests.includes(t)))throw Error('Unknown browser test');const tests=selected?.length?allTests.filter(t=>selected.includes(t)):allTests;
  fs.mkdirSync(path.join(root,'test-output'),{recursive:true});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const base='http://127.0.0.1:'+server.address().port+mount;
  let fail=0;
  try{
    for(const file of tests){
      console.log('\n=== '+file+' ===');
      const status=await new Promise(resolve=>{
        const child=spawn(process.execPath,[path.join(__dirname,file)],{cwd:root,stdio:'inherit',env:{...process.env,DTT_TEST_BASE:base}});
        const timeout=setTimeout(()=>{console.error('Timeout '+file);child.kill('SIGKILL')},240000);
        child.on('error',e=>{console.error(e);clearTimeout(timeout);resolve(1)});
        child.on('close',c=>{clearTimeout(timeout);resolve(c===0?0:1)});
      });
      fail+=status;
    }
  }finally{server.close()}
  console.log(`Chromium: ${tests.length-fail}/${tests.length} passed`);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

