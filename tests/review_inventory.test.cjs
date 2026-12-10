const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),{build,approvalTemplate,html}=require('../tools/review_inventory.cjs');
const root=path.resolve(__dirname,'..'),inv=build(root);
test('inventory covers all 85 questions and expanded review scope, no implicit approval',()=>{
 assert.equal(inv.counts.question,85);assert.equal(inv.counts['timeline-card'],18);assert.equal(inv.counts.lesson,8);assert.equal(inv.counts['regional-link'],47);assert.equal(inv.counts['inquiry-project'],12);assert.equal(inv.counts.illustration,17);assert.equal(inv.counts['cutaway-view'],5);assert.equal(inv.counts['mechanism-comparison'],24);assert.equal(inv.counts['science-reading'],1);assert.equal(inv.counts['science-worksheet'],24);assert.equal(inv.counts['screen-review'],4);
 assert.equal(new Set(inv.rows.map(r=>r.id)).size,inv.rows.length);
 for(const r of inv.rows){assert.match(r.sha256,/^[a-f0-9]{64}$/);const {sha256,...body}=r;assert.equal(sha256,crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex'));for(const s of r.refs)assert.match(s.url,/^https:\/\//);}
 assert.equal(build(root).inventorySHA256,inv.inventorySHA256);
 assert.equal(inv.manifestSHA256,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'release-manifest.json'))).digest('hex'));
 const pending=approvalTemplate(inv);assert.equal(pending.reviewedQuestionCount,0);assert.equal(pending.contentReviewQA,false);assert.ok(pending.reviewedItems.every(r=>r.decision==='pending'&&!r.reviewDate));assert.equal(pending.reviewedItems.length,inv.rows.length);assert.match(html(inv),/未確認/);
 console.log('REVIEW INVENTORY',JSON.stringify(inv.counts),'total',inv.rows.length);
});
