const assert=require('node:assert/strict'),T=require('../js/race-clock');
let now=0,c=T.create(5,()=>now);
assert.equal(c.snap().state,'waiting');assert.equal(c.cue(),null);
c.start();assert.deepEqual(c.snap(),{state:'running',seconds:5,fraction:0});assert(c.cue());assert.equal(c.cue(),null);now=1100;assert.equal(c.snap().seconds,4);let cue=c.cue();assert(cue.fraction>0&&!cue.final);
c.pause();now+=30000;assert.equal(c.snap().seconds,4);assert.equal(c.cue(),null);c.start();now+=3900;assert.equal(c.snap().state,'expired');assert(c.cue().final);assert.equal(c.cue(),null);c.start();assert.equal(c.snap().state,'expired');
let off=T.create(30,()=>now);off.disable();off.start();assert.equal(off.snap().state,'off');assert.equal(off.cue(),null);
console.log('PASS clock: wait, pause, resume, expiry one-shot, disabled.');
