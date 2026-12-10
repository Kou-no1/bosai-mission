const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('four models, six unique pairs each, existing stage data and related routes',()=>{
 assert.equal(D.mechanisms.length,4);
 for(const m of D.mechanisms){const meta=E.MECHANISM_COMPARE_META[m.id];assert.ok(meta.focus&&meta.prompt);const book=E.mechanismBook(D,meta.book);assert.ok(book,m.id+' missing book');assert.equal(book.kind,m.id==='volcano'?'supplement':'question');assert.ok(D.earthLabs.some(x=>x.id===m.id));const pairs=E.mechanismPairs(m);assert.equal(pairs.length,6);assert.equal(new Set(pairs.map(p=>p.id)).size,6);for(const p of pairs){assert.ok(p.from<p.to);assert.equal(p.before,m.stages[p.from]);assert.equal(p.after,m.stages[p.to]);assert.equal(E.mechanismComparison(D,m.id,p.id).pair.id,p.id);}for(const id of ['3~0','1~1','4~5','__proto__',''])assert.equal(E.mechanismComparison(D,m.id,id),null);}
 assert.equal(E.mechanismComparison(D,'unknown','0~1'),null);assert.equal(E.mechanismComparison(D,'__proto__','0~1'),null);
 const state=E.blank(),before=JSON.stringify(state);E.mechanismComparison(D,'quake','0~3');assert.equal(JSON.stringify(state),before);
});

test('volcano reading reuses the reviewed-scope model and has no new question or save flag',()=>{const m=D.mechanisms.find(x=>x.id==='volcano'),b=E.mechanismBook(D,'volcano');assert.equal(b.kind,'supplement');assert.equal(b.entry.stages,m.stages);assert.equal(b.entry.action,m.action);assert.equal(b.entry.sourceIds,m.sourceIds);assert.equal(D.encyclopedia.length,7);assert.equal(E.mechanismBook(D,'missing'),null);assert.equal(b.entry.correct,undefined);});
