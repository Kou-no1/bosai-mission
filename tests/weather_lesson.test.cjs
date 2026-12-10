const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('RC33 weather projection reuses three existing fictional observations, no prediction or new scored questions',()=>{
 const l=D.lessons.find(x=>x.id==='science');assert.ok(l);assert.equal(l.stages.reduce((n,s)=>n+s.minutes,0),45);
 assert.deepEqual(l.stages.map((_,i)=>E.weatherLessonLinks(D,'science',i).length),[1,1,1,1]);
 assert.equal(E.WEATHER_LESSON_LINKS.length,4);assert.deepEqual(E.weatherLessonLinks(D,'earth-science',0),[]);assert.deepEqual(E.weatherLessonLinks(D,'science',4),[]);
 const stay=D.storm.steps.find(x=>x.id==='stay'),lag=D.storm.steps.find(x=>x.id==='lag'),up=D.storm.steps.find(x=>x.id==='upstream');
 const row=x=>({id:x.id,time:x.time,rain:x.rain,upstream:x.upstream,water:x.water});
 const p=E.weatherLessonView(D,0);assert.deepEqual(p.rows,[row(stay)]);assert.equal(p.difference,undefined);assert.equal(p.explanation,undefined);assert.equal(p.safety,undefined);
 const c=E.weatherLessonView(D,1);assert.deepEqual(c.rows,[row(up),row(stay),row(lag)]);assert.equal(c.difference,undefined);assert.equal(c.explanation,undefined);assert.equal(c.safety,undefined);
 const x=E.weatherLessonView(D,2);assert.deepEqual(x.difference,{rain:-39,upstream:-23,water:0.5});assert.equal(x.explanation,l.answers[1]);assert.equal(x.safety,undefined);
 const s=E.weatherLessonView(D,3);assert.deepEqual(s.rows,c.rows);assert.deepEqual(s.difference,x.difference);assert.equal(s.explanation,undefined);assert.equal(s.safety.action,lag.action);assert.equal(s.safety.notice,lag.notice);assert.equal(s.safety.location,lag.location);assert.equal(s.safety.information,l.answers[2]);assert.equal(s.safety.context,D.storm.family);
 for(const bad of [-1,4,0.5,'0',null])assert.equal(E.weatherLessonView(D,bad),null);
 for(let i=0;i<4;i++)assert.deepEqual(E.weatherLessonView(D,i).sourceIds,l.sourceIds);
 assert.equal(D.lessons.length,8);assert.equal(D.storm.steps.length,6);
});
