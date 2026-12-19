const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const tests=fs.readdirSync(__dirname).filter(x=>x.endsWith('.test.cjs')&&!x.includes('browser')).sort();
let fail=0;for(const file of tests){console.log('\n=== '+file+' ===');let r=spawnSync(process.execPath,[path.join(__dirname,file)],{stdio:'inherit'});if(r.status!==0){fail++;console.error('FAIL '+file,r.error||r.status)}}
console.log(`Unit/DOM: ${tests.length-fail}/${tests.length} passed`);process.exitCode=fail?1:0;
