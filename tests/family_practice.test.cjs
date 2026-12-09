const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('five family activities cover every original check and refer to existing resources',()=>{
 const ts=E.FAMILY_PRACTICE_TASKS;assert.equal(ts.length,5);assert.equal(new Set(ts.map(t=>t.id)).size,5);assert.deepEqual(ts.flatMap(t=>t.checks).sort(),D.familyChecks.map(c=>c.id).sort());
 for(const t of ts){assert.ok(D.sceneMedia[t.media]);assert.ok(t.goal&&t.talk);for(const s of t.sources)assert.ok(D.sources[s],t.id+': '+s);const [key,id]=t.link[1].split(':');if(key==='lesson-scene')assert.ok(D.discoveries.some(d=>d.id===id));else assert.ok(key==='lab'&&['stock','region','family'].includes(id));}
});
test('discussion is not completion and status summary does not modify existing data',()=>{
 const s=E.blank(),before=JSON.stringify(s),r=Object.freeze({room:'discussed',bag:'later',stock:'invalid',unknown:'discussed'});
 const o=E.familyPracticeOverview(r,D);assert.deepEqual([o.discussed,o.later,o.pending],[1,1,3]);assert.equal(o.rows.find(x=>x.id==='stock').status,'pending');assert.equal(E.familyPracticeOverview(null,D).pending,5);assert.equal(JSON.stringify(s),before);assert.deepEqual(s.family,{});assert.equal(Object.hasOwn(s,'practiceRecord'),false);
 const inherited=Object.create({room:'discussed'});assert.equal(E.familyPracticeOverview(inherited,D).discussed,0);
});
