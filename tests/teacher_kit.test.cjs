const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('eight existing 45-minute lessons with resource references; teacher checks use no personal data',()=>{
 assert.equal(D.lessons.length,8);
 for(const l of D.lessons){assert.ok(E.LESSON_META[l.id]);assert.ok(l.prep&&l.goal&&l.question);assert.equal(l.stages.reduce((n,s)=>n+s.minutes,0),45);for(const s of l.stages)assert.ok(s.action&&s.label&&s.activity&&s.teacher);for(const id of l.sourceIds)assert.ok(D.sources[id],id);}
 const groups=E.TEACHER_KIT_CHECKS,ids=groups.flatMap(g=>g.items.map(x=>x[0]));assert.equal(groups.length,3);assert.equal(ids.length,9);assert.equal(new Set(ids).size,9);
 const record=Object.freeze({official:true,materials:false,fiction:true,unknown:true,revise:'true'}),s=E.blank(),before=JSON.stringify(s);const result=E.teacherKitOverview(record);assert.equal(result.total,9);assert.equal(result.checked,2);assert.equal(E.teacherKitOverview(null).checked,0);assert.equal(E.teacherKitOverview(Object.create({official:true})).checked,0);assert.equal(JSON.stringify(s),before);assert.equal(Object.hasOwn(s,'kitRecords'),false);
});
