const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('../js/core'),{fixture,cfg}=require('./core.test.cjs'),{createCanvas}=require('@napi-rs/canvas');
const canvas=createCanvas(100,50),ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,100,50);ctx.fillStyle='#2266aa';ctx.fillRect(10,10,40,30);
const url=canvas.toDataURL('image/png');
const media={imageRequired:true,imageUrl:url,imageAlt:'Hình kiểm thử màu xanh và trắng',imageSource:'Ảnh giả lập',imageStatus:'ready'};
function lesson(){
 if(process.env.RC12_B8_PATH){const l=JSON.parse(fs.readFileSync(process.env.RC12_B8_PATH,'utf8'));return {...l,lessonId:'rc12-b8',revision:1,reviewStatus:'draft'}}
 const l=fixture('Tin học',4,1,'rc12-media');l.lessonNumber='8';for(let i of [0,1,2,3])Object.assign(l.questions[i],media);return l
}
function run(){
 const l=lesson(),q=l.questions.find(x=>x.type==='mcq'),essay=l.questions.find(x=>x.type==='essay');
 const before=l.questions.filter(q=>q.imageUrl).length;assert.equal(before,4);const clean=C.cleanLesson(l);assert.equal(clean.questions.filter(q=>q.imageUrl).length,4);for(let i=0;i<l.questions.length;i++)assert.equal(clean.questions[i].imageUrl,l.questions[i].imageUrl);
 Object.assign(q.options.find(x=>x.id===q.correctOptionId),media);essay.answerImage={...media};
 assert.equal(C.cleanQuestion(q).options.find(o=>o.id===q.correctOptionId).imageUrl,url);assert.equal(C.cleanQuestion(essay).answerImage.imageUrl,url);
 const legacy=fixture();assert.deepEqual(C.cleanLesson(legacy).questions,legacy.questions);
 let missing=C.clone(l);missing.questions[0].imageUrl=null;missing.questions[0].imageStatus='missing';C.validateLesson(missing);assert.throws(()=>C.validateReady(missing.questions),/thiếu ảnh/);
 for(const bad of ['https://example.test/image.png','data:image/svg+xml;base64,PHN2Zz4=','data:image/png;base64,AAAA','data:image/png;base64,'+'A'.repeat(180004)]){
  let b=C.clone(l);b.questions[0].imageUrl=bad;assert.throws(()=>C.validateLesson(b));
 }
 const pool=C.flatten([l]),config=cfg('Tin học',4,1),matrix=C.buildMatrix(config,pool),review=C.buildReview(config,matrix,pool),codes=C.buildExam(config,matrix,review,pool);
 C.verifyExam({config,matrix,review,pool,codes,reviewApproved:true});
 // All shuffled options must match the full original object, not just answer text and ID.
 const mutated=C.clone(codes),m=mutated[0].questions.find(x=>x.type==='mcq');m.options[0].imageAlt='Tamper';assert.throws(()=>C.verifyExam({config,matrix,review,pool,codes:mutated,reviewApproved:true}));
 const a={schemaVersion:3,assignmentId:'media-test',title:'Test',subject:l.subject,grade:l.grade,semester:l.semester,keyPoints:l.keyPoints,questions:pool};C.validateAssignment(a);assert.equal(a.questions.filter(q=>q.imageUrl).length,4);
 console.log('PASS RC12: four image preservation, legacy, answer/option images, pending/unsafe/oversize rejection, option shuffle integrity, assignment');
}
if(require.main===module)run();module.exports={lesson,media};
