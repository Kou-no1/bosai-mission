const test=require('node:test'),assert=require('node:assert/strict'),D=require('../data/content.js');
test('49 stable questions and one safe option each',()=>{
 const rows=[];for(const m of D.missions)for(const q of m.steps)rows.push([m.id+'/'+q.id,q]);
 for(const q of D.inquiry)rows.push(['inquiry/'+q.id,q]);
 for(const q of D.research)rows.push(['research/'+q.id,q]);
 rows.push(['map/'+D.mapQuestion.id,D.mapQuestion]);
 for(const q of D.encyclopedia)rows.push(['book/'+q.id,q]);
 for(const q of D.storm.steps)rows.push(['storm/'+q.id,q]);
 for(const l of D.earthLabs)for(const q of l.steps)rows.push(['earth/'+l.id+'/'+q.id,q]);
 for(const q of D.mechanisms)rows.push(['model/'+q.id,q]);
 assert.equal(rows.length,49);assert.equal(new Set(rows.map(r=>r[0])).size,49);
 for(const [id,q] of rows){assert.ok(q.question&&q.sourceIds.length,id);for(const sid of q.sourceIds){assert.ok(D.sources[sid],id+': '+sid);assert.equal(new URL(D.sources[sid].url).protocol,'https:');}if(q.choices){assert.equal(q.choices.filter(c=>c.safe).length,1,id);assert.equal(new Set(q.choices.map(c=>c.id)).size,q.choices.length,id);}else{assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length,id)}}
});
test('RC5 scenario conditions and independent safety actions',()=>{
 const get=(m,q)=>D.missions.find(x=>x.id===m).steps.find(x=>x.id===q);
 assert.match(D.missions.find(m=>m.id==='eq-home').context,/すぐそば/);
 assert.match(D.easyMissions['eq-home'].context,/すぐ そば/);
 assert.match(get('eq-home','protect').principle,/無理に移動せず/);
 for(const [m,q] of [['fire-home','call'],['fire-road','alert']])assert.match(get(m,q).choices.find(c=>c.safe).reason,/自分で119番/);
 const b=D.encyclopedia.find(x=>x.id==='lightning');assert.match(b.options[b.correct],/速やかに安全な校舎/);assert.match(b.reason,/屋外にとどまらない/);
 const s=D.encyclopedia.find(x=>x.id==='landslide');assert.match(s.question,/安全な場所へ移動できる/);assert.match(s.options[s.correct],/がけから離れ/);
 assert.match(D.mechanisms.find(x=>x.id==='slope').question,/から身を守る/);
 assert.match(D.sources.geoSlope.url,/^https:\/\/www\.kantei\.go\.jp\//);
});
