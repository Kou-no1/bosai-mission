const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('36 additional review questions in six grade sets and eight topics, valid sources and choices',()=>{
 assert.equal(D.reviewQuestions.length,36);assert.equal(new Set(D.reviewQuestions.map(q=>q.id)).size,36);
 assert.equal(D.reviewTopics.length,8);assert.equal(new Set(D.reviewTopics.map(t=>t.id)).size,8);
 for(let i=1;i<=6;i++){const qs=E.reviewSelection(D,'grade',String(i));assert.equal(qs.length,6);assert.equal(new Set(qs.map(q=>q.correct)).size,3);}
 const topics=new Set(D.reviewTopics.map(t=>t.id));
 for(const q of D.reviewQuestions){assert.ok(topics.has(q.topic),q.id);assert.ok(D.sceneMedia[q.media],q.id+' media');assert.ok(q.context&&q.prompt&&q.reason&&q.hint);assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3);for(const sid of q.sourceIds)assert.ok(D.sources[sid],q.id+': '+sid);}
 for(const t of D.reviewTopics){assert.ok(E.reviewSelection(D,'topic',t.id).length>0);assert.ok(D.sceneMedia[t.media]);for(const [,a] of t.learn){const [k,v]=a.split(':');if(k==='review-model')assert.ok(D.mechanisms.some(x=>x.id===v));else if(k==='lesson-mission')assert.ok(D.missions.some(x=>x.id===v));else if(k==='lesson-scene')assert.ok(D.discoveries.some(x=>x.id===v));else if(k==='lesson-book')assert.ok(D.encyclopedia.some(x=>x.id===v));else assert.ok(['lab:storm','lab:research','lab:earth','lab:map','lab:region','nav:timeline'].includes(a),a);}}
 assert.deepEqual(E.reviewSelection(D,'grade','7'),[]);assert.deepEqual(E.reviewSelection(D,'topic','unknown'),[]);
 assert.equal(D.actions.length,18);assert.equal(D.lessons.length,8);
});
test('numeric review agrees with existing observations; first answer tracking is pure',()=>{
 const get=id=>D.reviewQuestions.find(q=>q.id===id);
 assert.equal(Number.parseInt(get('rv5-01').options[get('rv5-01').correct]),D.rain[2].mm-D.rain[1].mm);
 assert.equal(Number.parseFloat(get('rv5-02').options[get('rv5-02').correct]),Number((D.waterSeries[4]-D.waterSeries[3]).toFixed(1)));
 assert.match(get('rv3-04').options[get('rv3-04').correct],/安全な場所から自分で119番/);
 const qs=E.reviewSelection(D,'grade','1'),first={[qs[0].id]:(qs[0].correct+1)%3,[qs[1].id]:qs[1].correct};
 const before=JSON.stringify(first);assert.deepEqual(E.reviewNeedsRevisit(qs,first),[qs[0].id]);assert.equal(JSON.stringify(first),before);
 const blank=E.blank();assert.ok(!Object.hasOwn(blank,'reviewQuestions')&&!Object.hasOwn(blank,'reviewRun'));
});

test('grade-topic subsets partition each grade; invalid and empty choices are rejected',()=>{
 for(let i=1;i<=6;i++){const grade=String(i),rows=E.reviewGradeTopics(D,grade),full=E.reviewSelection(D,'grade',grade);assert.ok(rows.length>0);assert.equal(rows.reduce((n,r)=>n+r.count,0),full.length);const ids=rows.flatMap(({topic,count})=>{const qs=E.reviewSelection(D,'grade-topic',grade+'~'+topic.id);assert.equal(qs.length,count);assert.ok(qs.every(q=>q.grade===i&&q.topic===topic.id));return qs.map(q=>q.id)});assert.deepEqual(ids.sort(),full.map(q=>q.id).sort());}
 for(const bad of ['7~fire','1~unknown','1~fire~extra','01~fire','1:fire','__proto__',null])assert.deepEqual(E.reviewSelection(D,'grade-topic',bad),[]);
 assert.deepEqual(E.reviewGradeTopics(D,'junior'),[]);assert.deepEqual(E.reviewGradeTopics(D,'7'),[]);
});
