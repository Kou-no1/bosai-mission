const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js'),E=require('../engine.js');
test('lesson catalog filters use existing published lesson IDs and grade ranges',()=>{
 assert.deepEqual(E.filterLessons(D.lessons).map(l=>l.id),D.lessons.map(l=>l.id));
 assert.equal(D.lessons.length,5);
 for(const l of D.lessons)assert.ok(E.LESSON_META[l.id],l.id);
 assert.deepEqual(E.filterLessons(D.lessons,'4').map(l=>l.id),['social','local-inquiry']);
 assert.deepEqual(E.filterLessons(D.lessons,'5').map(l=>l.id),['science','social','integrated','local-inquiry']);
 assert.deepEqual(E.filterLessons(D.lessons,'6').map(l=>l.id),['integrated','earth-science','local-inquiry']);
 assert.deepEqual(E.filterLessons(D.lessons,'junior').map(l=>l.id),['integrated']);
 for(const g of ['1','2','3'])assert.equal(E.filterLessons(D.lessons,g).length,0);
 assert.deepEqual(E.filterLessons(D.lessons,'6','earth').map(l=>l.id),['earth-science']);
 assert.equal(E.filterLessons(D.lessons,'4','earth').length,0);
 const before=JSON.stringify(D.lessons);E.filterLessons(D.lessons,'5','rain');assert.equal(JSON.stringify(D.lessons),before);
});
