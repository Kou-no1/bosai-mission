const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('three inquiry projects have twelve evidence activities with existing reference routes and sources',()=>{
 const ps=E.INQUIRY_PROJECTS;assert.equal(ps.length,3);assert.equal(new Set(ps.map(p=>p.id)).size,3);
 for(const p of ps){assert.ok(D.sceneMedia[p.media]);assert.equal(p.steps.length,4);assert.ok(p.goal&&p.grade&&p.subjects);for(const s of p.steps){assert.equal(s.cards.length,2);assert.equal(new Set(s.cards.map(c=>c[0])).size,2);assert.ok(s.prompt&&s.example&&s.subject);for(const sid of s.sources)assert.ok(D.sources[sid],sid);assert.ok(['lab:research','nav:inquiry','lab:region','nav:timeline','lab:mechanism','lesson-scene:room','lesson-mission:eq-school','practice-open','lab:stock'].includes(s.link[1]),s.link[1]);}}
 assert.equal(D.rain.slice(3).reduce((n,v)=>n+v.mm,0),107);assert.equal(Number((D.waterSeries.at(-1)-D.waterSeries[0]).toFixed(1)),2.2);assert.deepEqual(E.stockWater(4,3),{litres:36,bottles:18});assert.deepEqual(E.stockWater(4,7),{litres:84,bottles:42});
});
test('selection summary uses valid evidence only and never writes persistent state',()=>{
 const p=E.INQUIRY_PROJECTS[0],s=E.blank(),before=JSON.stringify(s);
 const record=Object.freeze({0:Object.freeze(['rain-change','rain-change','invalid']),2:Object.freeze(['destination']),3:'observed',99:['invalid']});
 const out=E.inquiryProjectSummary(p,record);assert.equal(out.selectedSteps,2);assert.deepEqual(out.rows.map(r=>r.cards.length),[1,0,1,0]);assert.equal(E.inquiryProjectSummary(p,{}).selectedSteps,0);assert.equal(JSON.stringify(s),before);assert.equal(Object.hasOwn(s,'projectRecords'),false);
});
