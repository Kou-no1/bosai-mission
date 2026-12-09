const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('explicit review scene policy covers 36 questions and avoids conflicting illustrations',()=>{
 assert.equal(Object.keys(E.REVIEW_SCENE_MEDIA).length,D.reviewQuestions.length);
 for(const q of D.reviewQuestions){assert.ok(Object.hasOwn(E.REVIEW_SCENE_MEDIA,q.id));const m=E.reviewSceneMedia(q);assert.ok(m===null||D.sceneMedia[m],q.id);if(m)assert.equal(m,q.media);}
 for(const id of ['rv1-03','rv1-04','rv1-06','rv2-01','rv2-06','rv3-02','rv3-06','rv5-01','rv5-05'])assert.equal(E.reviewSceneMedia(D.reviewQuestions.find(q=>q.id===id)),null);
 assert.equal(D.reviewQuestions.filter(q=>E.reviewSceneMedia(q)).length,14);assert.equal(E.reviewSceneMedia({id:'missing'}),null);
});
test('display and speech choices use same deterministic order, preserving all choice IDs',()=>{
 for(const [scope,q] of [...D.missions.flatMap(m=>m.steps.map(q=>[m.id,q])),...D.inquiry.map(q=>['inquiry',q])]){const expected=[...q.choices];const actual=E.orderedChoices(q,scope);assert.deepEqual(actual.map(c=>c.id).sort(),expected.map(c=>c.id).sort());assert.deepEqual(E.orderedChoices(q,scope),actual);assert.deepEqual(q.choices,expected);}
 assert.deepEqual(E.orderedChoices({id:'empty',choices:[]}),[]);
});
