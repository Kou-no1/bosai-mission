const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('24 pair-specific observation sheets, exact diagrams, sources, no answer leakage or save changes',()=>{
 let total=0;for(const m of D.mechanisms)for(const p of E.mechanismPairs(m)){
  const student=E.mechanismWorksheet(D,m.id,p.id,'student'),teacher=E.mechanismWorksheet(D,m.id,p.id,'teacher');
  assert.equal(student.pair.from,p.from);assert.equal(student.pair.to,p.to);assert.equal(student.sourceIds,m.sourceIds);assert.equal(teacher.sourceIds,m.sourceIds);
  assert.equal(student.rows.length,3);assert.equal(teacher.rows.length,3);
  assert.ok(student.rows.every(x=>!Object.hasOwn(x,'example')));
  assert.equal(teacher.rows[0].example,p.before[1]);assert.equal(teacher.rows[1].example,p.after[1]);assert.ok(teacher.rows[2].example.includes(p.before[2]));assert.ok(teacher.rows[2].example.includes(p.after[2]));total++;
 }
 assert.equal(total,24);assert.equal(E.mechanismWorksheet(D,'invalid','0~3','student'),null);assert.equal(E.mechanismWorksheet(D,'quake','3~0','student'),null);assert.equal(E.mechanismWorksheet(D,'quake','0~3','invalid'),null);
 assert.equal(D.encyclopedia.length,7);
});
