const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),C=require('../js/core'),{lesson,media}=require('./rc12-media.test.cjs');
GlobalFonts.registerFromPath(path.join(__dirname,'../assets/fonts/LiberationSerif-Regular.ttf'),'DTTSerif');GlobalFonts.registerFromPath(path.join(__dirname,'../assets/fonts/LiberationSerif-Bold.ttf'),'DTTSerif');
(async()=>{
const l=lesson();Object.assign(l.questions[0].options.find(o=>o.id===l.questions[0].correctOptionId),media);l.questions.find(q=>q.type==='essay').answerImage={...media};
const qs=C.flatten([l]),d={config:{school:'TEST',subject:l.subject,grade:l.grade,semester:l.semester,year:'TEST'},version:1,review:qs,keyPoints:l.keyPoints};
const output=process.argv[2]||'/tmp/dtt-rc12-export-test';fs.mkdirSync(output,{recursive:true});
const ctx=vm.createContext({DTT:C,TextEncoder,Uint8Array,DataView,atob,document:{createElement(){return createCanvas(1190,1684)}},RaceView:{decodeMedia:a=>loadImage(Buffer.from(a.imageUrl.split(',')[1],'base64'))},d,write:(n,b)=>fs.writeFileSync(path.join(output,n),b),console});
for(let name of ['report-xlsx.js','export.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',name),'utf8'),ctx);
const counts=vm.runInContext('({student:Docs.reviewBlocks(d,false).filter(x=>x.type==="image").length,key:Docs.reviewBlocks(d,true).filter(x=>x.type==="image").length})',ctx);assert.equal(counts.student,5);assert.equal(counts.key,11);
await vm.runInContext('(async()=>{const b=Docs.reviewBlocks(d,false);write("student.docx",Docs.docx(b));write("student.pdf",await Docs.pdfWithMedia(b));const k=Docs.reviewBlocks(d,true);write("teacher.docx",Docs.docx(k));write("teacher.pdf",await Docs.pdfWithMedia(k))})()',ctx);
assert.equal(fs.readFileSync(path.join(output,'student.pdf')).subarray(0,4).toString(),'%PDF');
assert(fs.readFileSync(path.join(output,'student.docx')).includes(Buffer.from('word/media/image5.png')));
assert(!fs.readFileSync(path.join(output,'student.docx')).includes(Buffer.from('word/media/image6.png')));
assert(fs.readFileSync(path.join(output,'teacher.docx')).includes(Buffer.from('word/media/image11.png')));
console.log('PASS RC12 exports: real embedded raster images in Word and raster PDF; answer-only image excluded from learner guide.');
})().catch(e=>{console.error(e);process.exitCode=1});
