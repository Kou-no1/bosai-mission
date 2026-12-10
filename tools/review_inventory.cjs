/* Review packet derived from the exact release candidate, never an approval.
 * Run: node tools/review_inventory.cjs --out _review
 * With no --out, emit JSON for the fail-closed production gate. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
function build(root){
 const D=require(path.resolve(root,'data/content.js')),E=require(path.resolve(root,'engine.js'));
 const raw=fs.readFileSync(path.join(root,'release-manifest.json')),manifest=JSON.parse(raw),rows=[];
 const add=(kind,id,title,payload,sourceIds=[])=>{
   const refs=[...new Set(sourceIds)].map(sid=>{const s=D.sources[sid];if(!s)throw Error('Unknown source '+sid+' / '+id);if(new URL(s.url).protocol!=='https:')throw Error('Invalid source URL '+sid);return {id:sid,...s};});
   const body={id:kind+'/'+id,kind,title,payload,refs};
   rows.push({...body,sha256:sha(JSON.stringify(body))});
 };
 const q=(id,title,payload,refs)=>add('question',id,title,payload,refs);
 for(const m of D.missions)for(const s of m.steps)q('mission/'+m.id+'/'+s.id,m.title+' / '+s.question,{context:m.context,clues:m.clues,place:m.place,hazard:m.hazard,easy:D.easyMissions[m.id]??null,question:s},s.sourceIds);
 for(const s of D.inquiry)q('inquiry/'+s.id,s.title,{question:s,rain:D.rain},s.sourceIds);
 for(const s of D.research)q('research/'+s.id,s.title,{question:s,rain:D.rain,waterSeries:D.waterSeries},s.sourceIds);
 q('map/'+D.mapQuestion.id,D.mapQuestion.question,{question:D.mapQuestion,cells:D.mapCells},D.mapQuestion.sourceIds);
 for(const s of D.encyclopedia)q('book/'+s.id,s.title,s,s.sourceIds);
 for(const s of D.storm.steps)q('storm/'+s.id,s.time+' / '+s.question,{family:D.storm.family,question:s},s.sourceIds);
 for(const l of D.earthLabs)for(const s of l.steps)q('earth/'+l.id+'/'+s.id,l.title+' / '+s.title,s,s.sourceIds);
 for(const s of D.mechanisms){q('model/'+s.id,s.title,s,s.sourceIds);for(const p of E.mechanismPairs(s))add('mechanism-comparison',s.id+'/'+p.id,s.title+' / '+p.label,{pair:p,meta:E.MECHANISM_COMPARE_META[s.id],modelId:s.id,note:'模式図、縮尺なし。実際の予測には使わない。'},s.sourceIds);}
 for(const m of D.mechanisms)for(const p of E.mechanismPairs(m)){const sheet=E.mechanismWorksheet(D,m.id,p.id,'teacher');add('science-worksheet',m.id+'/'+p.id,m.title+' / 観察シート '+p.label,{...sheet,papers:['A4','A3'],formats:['student','teacher'],note:'児童用は空欄。先生用は観察の手がかり。縮尺なし。'},m.sourceIds);}
 const volcano=E.mechanismBook(D,'volcano');if(volcano?.kind!=='supplement')throw Error('Missing volcano supplement');add('science-reading','volcano','火山の読み物',volcano.entry,volcano.entry.sourceIds);
 for(const x of E.VOLCANO_CUTAWAY_VIEWS){const v=E.volcanoCutawayView(D,x.id);add('cutaway-view','volcano/'+x.id,'火山の断面 / '+v.label,{...v,asset:manifest.sha256['assets/science-volcano-cutaway.webp'],note:'生成概念図。縮尺、形、位置、量は観測ではない。'},v.sourceIds);}
 for(const s of D.reviewQuestions)q('review/'+s.id,s.grade+'年 / '+s.prompt,{question:s,displayMedia:E.reviewSceneMedia(s),caption:D.sceneMedia[E.reviewSceneMedia(s)]?.dedicated?'この問題に合わせた生成イラスト。実際の写真ではない。文の条件を優先。':E.reviewSceneMedia(s)?'関連する絵。問題の場面そのものではない。文の条件を優先。':'文・数字で考える'},s.sourceIds);
 for(const s of D.actions)add('timeline-card',s.id,s.label,s,['timeline','level']);
 for(const s of D.stages)add('timeline-stage',s.id,s.name,s,['timeline','level']);
 for(const l of D.lessons)add('lesson',l.id,l.title,l,l.sourceIds);
 for(const s of D.discoveries)add('discovery',s.id,s.title,{scene:s,media:D.sceneMedia[s.id]},s.sourceIds);
 for(const s of D.familyChecks)add('family-check',s.id,s.label,s,['family','homePrepare']);
 for(const s of D.bagItems)add('bag-item',s.id,s.label,s,['stock','family']);
 for(const s of D.regionHazards)add('region-hazard',s.id,s.label,s,['map','evacPlaces']);
 for(const s of D.regionFields)add('region-field',s.id,s.label,s,['map','mapTerms']);
 for(const s of D.familyPlanFields)add('family-plan',s.id,s.label,s,['homePrepare','timeline']);
 for(const s of D.reviewTopics)add('review-topic',s.id,s.title,s);
 for(const s of E.FAMILY_PRACTICE_TASKS)add('family-practice',s.id,s.title,s,s.sources);
 for(const p of E.INQUIRY_PROJECTS)p.steps.forEach((s,i)=>add('inquiry-project',p.id+'/'+(i+1),p.title+' / '+s.title,{project:p.title,grade:p.grade,goal:p.goal,step:s},s.sources));
 for(const g of E.TEACHER_KIT_CHECKS)for(const [id,label] of g.items)add('teacher-check',id,g.title+' / '+label,{phase:g.phase,label});
 for(const [pref,portal] of Object.entries(D.prefecturePortals))add('regional-link',pref,pref+'の防災情報',portal);
 for(const [id,s] of Object.entries(D.sources))add('source',id,s.name,s,[id]);
 for(const [id,media] of Object.entries(D.sceneMedia))add('illustration',id,media.alt,{...media,fileSHA256:manifest.sha256[media.path],review:'Confirm actual asset, educational accuracy, alt text and rights.'});
 // UI copy, numerical demonstrations, worksheet text, and route-specific conditions
 // in app.js are not entirely covered by the data objects above.
 for(const [id,title,checklist] of [
 ['all-screen-text','全画面・印刷・やさしい表示の安全文言',['学習と実際の災害情報の区別','場面の条件・複数の妥当な行動','ルビ・読み上げ・図の意味','授業用・家庭用印刷の注意書き','科学観察教材一覧から選んだテーマ・比較組・用紙・形式の一致、児童用と先生用の読み上げの区別','授業投影の予想・比較・解説の段階、未表示内容を読み上げないこと、注意書きと終了導線、学習記録を変更しないこと','6年理科の授業段階・10教材への直接導線・テーマ/比較/表示段階の対応・授業案/パッケージへの復帰','5年理科の4段階投影・架空データの数値と差の一致・後の資料と考察の先出し防止・安全判定との区別・授業への復帰']],
 ['curriculum','学年・単元・説明の適合性',['学年のおすすめと必修の区別','実際の授業での扱い','学習の目標と発達段階']],
 ['calculation','架空の数値・モデル・計算',['雨量と水位、水位と浸水深の区別','備蓄量の条件','予測・安全判定にしない']],
 ['privacy','保存・表示・家庭調査の配慮',['個人情報を必須にしない','タブと永続保存の区別','児童への強制や危険な現地確認をしない']]
 ])add('screen-review',id,title,{checklist,runtimeSHA256:Object.fromEntries(['index.html','guide.html','app.js','data/content.js','engine.js','style.css'].map(f=>[f,manifest.sha256[f]]))});
 const ids=rows.map(r=>r.id);if(new Set(ids).size!==ids.length)throw Error('Duplicate review IDs');
 const counts={};for(const r of rows)counts[r.kind]=(counts[r.kind]||0)+1;
 for(const [k,n] of Object.entries({question:85,'timeline-card':18,'timeline-stage':5,lesson:8,'family-practice':5,'inquiry-project':12,'teacher-check':9,'regional-link':47,illustration:17,'mechanism-comparison':24,'science-reading':1,'science-worksheet':24,'cutaway-view':5}))if(counts[k]!==n)throw Error('Review scope changed: '+k+' '+counts[k]+' expected '+n+'; update review policy explicitly');
 if(D.prefectureGroups.flatMap(g=>g[1]).some(p=>!Object.hasOwn(D.prefecturePortals,p)))throw Error('Missing prefecture');
 for(const r of rows.filter(r=>r.kind==='illustration'))if(!r.payload.fileSHA256)throw Error('Missing asset hash '+r.id);
 return {schemaVersion:1,runtimeVersion:manifest.version,manifestSHA256:sha(raw),inventorySHA256:sha(JSON.stringify(rows)),counts,rows};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function approvalTemplate(inv){return {schemaVersion:2,approvedManifestSHA256:inv.manifestSHA256,approvedInventorySHA256:inv.inventorySHA256,reviewedQuestionCount:0,deviceQA:false,pwaQA:false,regionalLinkQA:false,accessibilityQA:false,contentReviewQA:false,printQA:false,assetRightsQA:false,learnerUsabilityQA:false,ownerApprovalQA:false,reviewedItems:inv.rows.map(r=>({id:r.id,sha256:r.sha256,decision:'pending',reviewDate:''}))};}
function html(inv){
 const css='body{font-family:system-ui,sans-serif;max-width:1100px;margin:24px auto;padding:0 16px;line-height:1.55;color:#18354b}h1{margin-bottom:8px}section{border:1px solid #b9cbd6;border-radius:8px;padding:12px;margin:10px 0}h2{font-size:17px;margin:0 0 6px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f3f6f8;padding:10px;font-size:13px}small{overflow-wrap:anywhere}a{overflow-wrap:anywhere}nav{display:flex;gap:10px;flex-wrap:wrap} .pending{font-weight:bold;color:#755414}';
 const groups=Object.entries(inv.counts).map(([k,n])=>'<a href="#'+esc(k)+'">'+esc(k)+' ('+n+')</a>').join(' ');
 return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>防災ミッション 独立レビュー台帳</title><style>'+css+'</style></head><body><h1>防災ミッション 独立レビュー台帳</h1><p class="pending">未確認・正式公開の承認ではありません。確認済みのチェックは一切付けていません。</p><p>版 '+esc(inv.runtimeVersion)+' ／ 全 '+inv.rows.length+' 項目（設問 '+inv.counts.question+' 問）。各項目の前提・選択肢・理由・公式資料を確認し、実際に教材を操作してください。個人名・学校名・児童の情報は記録しないでください。</p><p><small>manifest: '+esc(inv.manifestSHA256)+'<br>inventory: '+esc(inv.inventorySHA256)+'</small></p><nav>'+groups+'</nav>'+Object.keys(inv.counts).map(k=>'<h2 id="'+esc(k)+'">'+esc(k)+' ('+inv.counts[k]+')</h2>'+inv.rows.filter(r=>r.kind===k).map(r=>'<section><h2>'+esc(r.title)+'</h2><p class="pending">未確認</p><small>'+esc(r.id)+' / '+esc(r.sha256)+'</small><pre>'+esc(JSON.stringify(r.payload,null,2))+'</pre>'+r.refs.map(s=>'<p><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a>（教材台帳の確認日 '+esc(s.checkedAt||'未記載')+'）</p>').join('')+'</section>').join('')).join('')+'</body></html>';
}
function run(){
 const args=process.argv.slice(2);let root=path.resolve(__dirname,'..'),out;
 for(let i=0;i<args.length;i++){if(args[i]==='--root'&&args[i+1])root=path.resolve(args[++i]);else if(args[i]==='--out'&&args[i+1])out=path.resolve(args[++i]);else throw Error('Unknown/missing argument '+args[i]);}
 const inv=build(root);if(!out){process.stdout.write(JSON.stringify(inv));return;}
 fs.mkdirSync(out,{recursive:false});
 fs.writeFileSync(path.join(out,'review-inventory.json'),JSON.stringify(inv,null,2)+'\n');
 fs.writeFileSync(path.join(out,'review-inventory.html'),html(inv));
 fs.writeFileSync(path.join(out,'release-approval.PENDING.json'),JSON.stringify(approvalTemplate(inv),null,2)+'\n');
 const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const csv=['ID,分類,教材名,内容,出典,項目SHA256,判定,確認日,指摘（個人情報不要）',...inv.rows.map(r=>[r.id,r.kind,r.title,JSON.stringify(r.payload),r.refs.map(s=>s.url+' ('+(s.checkedAt||'')+')').join(' / '),r.sha256,'未確認','',''].map(quote).join(','))].join('\r\n');
 fs.writeFileSync(path.join(out,'review-list.csv'),'\uFEFF'+csv+'\r\n','utf8');
 console.log('UNREVIEWED inventory: '+inv.counts.question+' questions, '+inv.rows.length+' total review items. No approval.');
}
module.exports={build,approvalTemplate,html};
if(require.main===module)run();
