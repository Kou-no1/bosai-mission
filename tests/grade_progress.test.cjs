const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
const item=(key,extra)=>['教材',key,'説明','room',extra];
test('opening is not completion; old mission and observation records inform recommendations',()=>{
 const s=E.blank(),steps=[item('lab:discovery','discovery:0'),item('start:eq-school'),item('start:eq-home')];
 assert.equal(E.courseOverview(s,D,steps).done,0);
 assert.equal(E.courseOverview(s,D,steps).next,0);
 s.completed['eq-school']=true;
 assert.equal(E.courseOverview(s,D,steps).done,1);
 assert.equal(E.courseOverview(s,D,steps).next,0);
 const d=D.discoveries[0];s.discovery[d.id]=d.tiles.filter(x=>x.risk).map(x=>x.id);
 assert.equal(E.courseOverview(s,D,steps).next,2);
 s.completed['eq-home']=true;assert.deepEqual([E.courseOverview(s,D,steps).done,E.courseOverview(s,D,steps).next],[3,-1]);
});
test('correct answers only; self-confirmed tasks and their validation',()=>{
 const s=E.blank();s.research[D.research[0].id]=D.research[0].choices.find(x=>!x.safe).id;
 assert.equal(E.courseStatus(s,D,item('lab:research')).count,0);
 for(const q of D.research)s.research[q.id]=q.choices.find(x=>x.safe).id;
 assert.equal(E.courseStatus(s,D,item('lab:research')).done,true);
 assert.equal(E.courseStatus(s,D,item('lab:region')).done,false);
 s.courseChecks={'lab:region':true,'lab:family':false,'lab:earth':true,arbitrary:true};
 const v=E.validate(s,D);assert.deepEqual(v.courseChecks,{'lab:region':true});assert.equal(E.courseStatus(v,D,item('lab:region')).done,true);
 const old=E.blank();delete old.courseChecks;delete old.timelineReviewed;old.completed['eq-school']=true;
 const migrated=E.validate(old,D);assert.equal(migrated.completed['eq-school'],true);assert.equal(migrated.timelineReviewed,false);assert.deepEqual(migrated.courseChecks,{});
});
test('timeline requires valid placements and an explicit review; stale flags rejected',()=>{
 const s=E.blank();for(const a of D.actions.filter(a=>a.required))s.timeline[a.id]=a.allowed[0];
 assert.equal(E.courseStatus(s,D,item('nav:timeline')).done,false);
 s.timelineReviewed=true;assert.equal(E.courseStatus(E.validate(s,D),D,item('nav:timeline')).done,true);
 s.timeline.evacuate='urgent';assert.equal(E.validate(s,D).timelineReviewed,false);assert.equal(E.courseStatus(s,D,item('nav:timeline')).done,false);
});
