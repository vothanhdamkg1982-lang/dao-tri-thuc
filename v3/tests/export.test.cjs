/* Optional Node test, needs @napi-rs/canvas installed (not needed to run app). */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),C=require('../js/core'),{fixture,cfg}=require('./core.test.cjs');
GlobalFonts.registerFromPath(path.join(__dirname,'../assets/fonts/LiberationSerif-Regular.ttf'),'DTTSerif');GlobalFonts.registerFromPath(path.join(__dirname,'../assets/fonts/LiberationSerif-Bold.ttf'),'DTTSerif');
const output=process.argv[2]||'/tmp/dtt-export-test';
fs.mkdirSync(output,{recursive:true});
const l=fixture(),c=cfg(),pool=C.flatten([l]),matrix=C.buildMatrix(c,pool),review=C.buildReview(c,matrix,pool),codes=C.buildExam(c,matrix,review,pool),d={config:c,pool,matrix,review,reviewApproved:true,codes,final:true,keyPoints:l.keyPoints,version:1};
let sandbox={DTT:C,TextEncoder,Uint8Array,DataView,atob,document:{createElement(){return createCanvas(1190,1684)}},d,write:(n,b)=>fs.writeFileSync(path.join(output,n),b),console};
vm.createContext(sandbox);
for(let f of ['report-xlsx.js','export.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f),'utf8'),sandbox);
vm.runInContext("write('HOSO_TEST.zip',Docs.all(d,true));write('matrix.docx',Docs.docx(Docs.blocks(d)[2].b,true));write('matrix.pdf',Docs.pdf(Docs.blocks(d)[2].b,true));write('matrix.xlsx',Docs.xlsx(d));",sandbox);
for(let n of ['matrix.docx','matrix.xlsx','HOSO_TEST.zip'])assert.equal(fs.readFileSync(path.join(output,n)).subarray(0,2).toString(),'PK');
assert.equal(fs.readFileSync(path.join(output,'matrix.pdf')).subarray(0,4).toString(),'%PDF');
console.log('PASS: true DOCX, XLSX, PDF and ZIP signatures; generated with shared export functions.');
