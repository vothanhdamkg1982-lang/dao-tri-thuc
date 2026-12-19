const assert=require('node:assert/strict'),C=require('../js/core');
function fixture(subject='Tin học',grade=3,semester=1,lessonId='test-lesson'){
 let n=0;let l={schemaVersion:3,subject,grade,semester,textbook:'Kết nối tri thức với cuộc sống',topic:'Dữ liệu kiểm thử',lessonNumber:'TEST',lessonTitle:'Bài kiểm thử '+lessonId,sourcePages:[],sourceNotes:'Dữ liệu giả lập kiểm thử kỹ thuật, không phải học liệu SGK.',learningOutcomes:['YCCĐ giả lập kiểm thử'],keyPoints:['Nội dung giả lập'],lessonId,revision:1,reviewStatus:'approved',questions:[]};
 for(let k of C.cells){let [level,type]=k.split('_');for(let i=0;i<C.lessonCounts[k];i++){n++;let q={id:'Q'+n,type,level,question:'Câu kiểm thử '+lessonId+' '+n,knowledgePoint:'Ý thử '+n,sourcePage:null,learningOutcome:'YCCĐ giả lập kiểm thử',sourceEvidence:'Fixture, không phải SGK',explanation:'Giải thích kiểm thử'};
 if(type==='mcq')Object.assign(q,{options:[{id:'A',text:'Đúng '+n},{id:'B',text:'Sai '+n},{id:'C',text:'Khác '+n}],correctOptionId:'A',distractorExplanations:{B:'Sai',C:'Sai'}});
 else Object.assign(q,{referenceAnswer:'Đúng ý '+n,requiredConcepts:['Ý '+n],acceptedVariants:['Diễn đạt '+n],commonMisconceptions:['Nhầm'],gradingCriteria:['Đạt khi đúng ý'],examplesAccepted:['Tương đương '+n],examplesRejected:['Không đúng ý '+n]});
 l.questions.push(q)}}return l
}
function cfg(subject='Tin học',grade=3,semester=1){return {school:'TEST',year:'2026–2027',subject,grade,semester,minutes:35,count:10,reviewCount:16,codes:2,levelPercent:[40,40,20],typePercent:[70,30],levelPoints:[40,40,20],typePoints:[70,30],reviewLevels:[37.5,37.5,25],reviewTypes:[62.5,37.5]}}
function run(){
 for(let subject of C.subjects)for(let grade of [3,4,5])for(let semester of [1,2]){
 let l=fixture(subject,grade,semester,'test-'+grade+'-'+semester),c=cfg(subject,grade,semester);C.validateLesson(l);let pool=C.flatten([l]),matrix=C.buildMatrix(c,pool),review=C.buildReview(c,matrix,pool),codes=C.buildExam(c,matrix,review,pool);assert(C.verifyExam({config:c,pool,matrix,review,reviewApproved:true,codes}));assert(review.every(q=>q.grade===grade&&q.subject===subject&&q.semester===semester));let a={schemaVersion:3,assignmentId:'test-assignment',title:'Fixture',subject,grade,semester,keyPoints:l.keyPoints,questions:review};C.validateAssignment(a)
 }
 let l=fixture(),pool=C.flatten([l]),c=cfg();let rejects=fn=>assert.throws(fn);
 rejects(()=>C.validateLesson({...l,questions:l.questions.slice(1)}));
 let duplicate=C.clone(l);duplicate.questions[1].id=duplicate.questions[0].id;rejects(()=>C.validateLesson(duplicate));
 let bad=C.clone(l);bad.questions.find(q=>q.type==='mcq').options.pop();rejects(()=>C.validateLesson(bad));bad=C.clone(l);bad.questions[0].level='VD';rejects(()=>C.validateLesson(bad));
 rejects(()=>C.buildMatrix({...c,reviewCount:100},pool));rejects(()=>C.buildMatrix({...c,levelPercent:[20,20,20]},pool));
 let m=C.buildMatrix(c,pool),r=C.buildReview(c,m,pool),codes=C.buildExam(c,m,r,pool),d={config:c,matrix:m,review:r,pool,codes,reviewApproved:true};
 let wrong=C.clone(d);wrong.codes[0].questions[0].ref='outside';rejects(()=>C.verifyExam(wrong));
 wrong=C.clone(d);wrong.codes[0].questions[0].question='modified';rejects(()=>C.verifyExam(wrong));
 wrong=C.clone(d);wrong.codes[0].questions[0].points++;rejects(()=>C.verifyExam(wrong));
 let s=C.raceState(pool),s2=C.raceState(pool);let before=s.order.slice();C.step(s,pool,'pass');assert.equal(s.position,1);C.step(s,pool,'fail');assert.equal(s.position,0);assert.equal(s.attempt,2);assert.notDeepEqual(s.order,before);assert.equal(s2.position,0);assert.equal(s2.attempt,1);
 let essay=pool.find(q=>q.type==='essay');assert.equal(C.evaluate(essay,essay.referenceAnswer),'pass');assert.equal(C.evaluate(essay,essay.acceptedVariants[0]),'pass');assert.equal(C.evaluate(essay,essay.examplesRejected[0]),'fail');assert.equal(C.evaluate(essay,'không '+essay.referenceAnswer),'fail');assert.equal(C.evaluate(essay,'?'),'unknown');C.step(s,pool,'unknown');assert.equal(s.position,0);
 for(let i=0;i<pool.length;i++)C.step(s,pool,'pass');assert(s.finished);rejects(()=>C.step(s,pool,'pass'));
 console.log('PASS: 12 scope combinations; invalid lesson/ma trận/coverage/score; essay states; independent race, shuffle, finish.')
}
if(require.main===module)run();module.exports={fixture,cfg};

// Classroom shared queue: full pass through all questions despite alternating results.
{const C=require("../js/core"),qs=fixture().questions,r=C.classroomState(qs),seen=new Set();C.classroomStep(r,qs,"unknown");assert.equal(r.position,0);for(let i=0;i<qs.length;i++){seen.add(r.order[r.position]);C.classroomStep(r,qs,i%2?"pass":"fail")}assert.equal(seen.size,qs.length);assert(r.finished);assert.throws(()=>C.classroomStep(r,qs,"pass"));}

// TEST.3: flexible teaching session subset and difficulty ordering in both modes.
{const qs=fixture().questions,rank=q=>C.levels.indexOf(q.level),isEasy=(r,pool)=>r.order.every((v,i)=>!i||rank(pool[r.order[i-1]])<=rank(pool[v]));
 for(let n=1;n<=16;n++){let picked=C.pickRaceQuestions(qs,n);assert.equal(picked.length,n);assert.equal(new Set(picked.map(q=>q.id)).size,n);let shared=C.classroomState(picked,'easy');assert(isEasy(shared,picked));for(let i=0;i<n;i++)C.classroomStep(shared,picked,i%2?'pass':'fail');assert(shared.finished);let solo=C.raceState(picked,'easy');assert(isEasy(solo,picked));C.step(solo,picked,'fail');assert.equal(solo.position,0);assert(isEasy(solo,picked))}
 let picked=C.pickRaceQuestions(qs,5,['NB','TH']);assert(picked.every(q=>q.level!=='VD'));assert.throws(()=>C.pickRaceQuestions(qs,7,['VD']));assert.throws(()=>C.pickRaceQuestions(qs,0));assert.equal(C.classroomState(qs,'random').order.length,16);
 console.log('PASS TEST.3: subset 1–16, scope, uniqueness, easy progression and retry, random mode.');
}
