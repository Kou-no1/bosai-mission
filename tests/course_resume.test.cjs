const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
const item=(key,extra)=>['教材',key,'説明','room',extra];
test('resume first unsolved research/inquiry, never changes data',()=>{
 const s=E.blank();const before=JSON.stringify(s);
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:research')),['research:0']);
 assert.deepEqual(E.courseResumeActions(s,D,item('nav:inquiry')),['inq:0']);
 assert.equal(JSON.stringify(s),before);
 s.research[D.research[0].id]=D.research[0].choices.find(c=>c.safe).id;
 s.research[D.research[1].id]=D.research[1].choices.find(c=>!c.safe).id;
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:research')),['research:1']);
 for(const q of D.research)s.research[q.id]=q.choices.find(c=>c.safe).id;
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:research')),['research:0']);
 s.inquiry[D.inquiry[0].id]=D.inquiry[0].choices.find(c=>c.safe).id;
 assert.deepEqual(E.courseResumeActions(s,D,item('nav:inquiry')),['inq:1']);
});
test('resume mechanism/earth only when previously started, preserve explicit routes',()=>{
 const s=E.blank();assert.deepEqual(E.courseResumeActions(s,D,item('lab:mechanism')),[]);
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:earth')),[]);
 s.mechanisms[D.mechanisms[0].id]=true;
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:mechanism')),['model-open:'+D.mechanisms[1].id]);
 const lab=D.earthLabs[0];s.earthLab.passed[lab.id+':'+lab.steps[0].id]=true;
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:earth')),['earth-open:'+lab.id,'earth-step:1']);
 for(const l of D.earthLabs)for(const q of l.steps)s.earthLab.passed[l.id+':'+q.id]=true;
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:earth')),[]);
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:discovery','discovery:2')),['discovery:2']);
 assert.deepEqual(E.courseResumeActions(s,D,item('lab:storm')),[]);
 assert.deepEqual(E.courseResumeActions(s,D,item('nav:timeline')),[]);
});
test('existing validated records are unchanged by resume computation',()=>{
 const s=E.blank();s.completed['eq-school']=true;s.settings.learningPath='grade5';
 s.research[D.research[0].id]=D.research[0].choices.find(c=>c.safe).id;s.timeline.map='normal';
 const v=E.validate(s,D);const before=JSON.stringify(v);E.courseResumeActions(v,D,item('lab:research'));assert.equal(JSON.stringify(v),before);assert.deepEqual(v.timeline,{map:'normal'});assert.equal(v.settings.learningPath,'grade5');
});
