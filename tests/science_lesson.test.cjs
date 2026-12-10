const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('RC32 existing 45-minute earth science lesson has 10 exact supplementary launch routes',()=>{
 const l=D.lessons.find(l=>l.id==='earth-science');assert.ok(l);assert.equal(l.stages.reduce((sum,s)=>sum+s.minutes,0),45);assert.deepEqual(l.stages.map(s=>s.minutes),[5,15,15,10]);
 const list=l.stages.flatMap((_,i)=>E.scienceLessonLinks(D,l.id,i));
 assert.equal(list.length,10);assert.equal(new Set(list.map(x=>x.id)).size,10);assert.deepEqual(l.stages.map((_,i)=>E.scienceLessonLinks(D,l.id,i).length),[2,2,4,2]);
 assert.deepEqual(E.scienceLessonLinks(D,'science',0),[]);assert.deepEqual(E.scienceLessonLinks(D,l.id,4),[]);assert.deepEqual(E.scienceLessonLinks(D,l.id,'0'),[]);
 for(const x of list){assert.ok(['quake','volcano'].includes(x.topic));if(x.mode==='book'){assert.equal(x.stage,3);assert.ok(E.mechanismBook(D,E.MECHANISM_COMPARE_META[x.topic].book));}else{assert.ok(E.mechanismComparison(D,x.topic,x.pair));assert.equal(x.pair,x.topic==='quake'?'0~1':'0~3');if(x.mode==='board'){assert.equal(x.phase,x.stage);}else{assert.equal(x.mode,'sheet');assert.equal(x.stage,2);assert.ok(E.mechanismWorksheet(D,x.topic,x.pair,'student'));}}}
 assert.equal(D.lessons.length,8);assert.equal(D.encyclopedia.length,7);
});
