(function(root){'use strict';
const KEY='manabitane.bosai-mission.v4',PREVIOUS_KEY='manabitane.bosai-mission.v3',V2_KEY='manabitane.bosai-mission.v2',LEGACY_KEY='manabitane.bosai-mission.v1',VERSION=4;
const blank=()=>({schemaVersion:VERSION,completed:{},inquiry:{},timeline:{},settings:{level:'standard',mono:false},reflection:'',research:{},discovery:{},mapAnswer:null,stock:{people:4,days:3},family:{},bag:{},book:{},storm:{passed:[],first:{}},earthLab:{passed:{},first:{}},mechanisms:{},courseChecks:{},timelineReviewed:false});
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function validate(raw,data){if(!isObj(raw)||![1,2,3,VERSION].includes(raw.schemaVersion))throw Error('未対応の保存形式');const out=blank();for(const m of data.missions)if(raw.completed?.[m.id]===true)out.completed[m.id]=true;for(const q of data.inquiry){const a=raw.inquiry?.[q.id];if(q.choices.some(c=>c.id===a))out.inquiry[q.id]=a;}for(const a of data.actions){const v=raw.timeline?.[a.id];if(data.stages.some(s=>s.id===v))out.timeline[a.id]=v;}if(['easy','standard','advanced'].includes(raw.settings?.level))out.settings.level=raw.settings.level;out.settings.mono=raw.settings?.mono===true;if(['grade1','grade2','grade3','grade4','grade5','grade6','junior','family','teacher'].includes(raw.settings?.learningPath))out.settings.learningPath=raw.settings.learningPath;if(typeof raw.reflection==='string')out.reflection=raw.reflection.slice(0,400);for(const k of COURSE_MANUAL_KEYS)if(raw.courseChecks?.[k]===true)out.courseChecks[k]=true;out.timelineReviewed=raw.timelineReviewed===true&&checkTimeline(out.timeline,data).every(x=>x.ok);
if(raw.schemaVersion>=2){for(const q of data.research){if(q.choices.some(c=>c.id===raw.research?.[q.id]))out.research[q.id]=raw.research[q.id]}for(const scene of data.discoveries){const found=raw.discovery?.[scene.id];if(Array.isArray(found))out.discovery[scene.id]=scene.tiles.filter(t=>found.includes(t.id)).map(t=>t.id)}if(data.mapQuestion.choices.some(c=>c.id===raw.mapAnswer))out.mapAnswer=raw.mapAnswer;for(const item of data.familyChecks)if(raw.family?.[item.id]===true)out.family[item.id]=true;for(const item of data.bagItems)if(raw.bag?.[item.id]===true)out.bag[item.id]=true;if(Number.isInteger(raw.stock?.people)&&raw.stock.people>=1&&raw.stock.people<=8)out.stock.people=raw.stock.people;if([3,7].includes(raw.stock?.days))out.stock.days=raw.stock.days;}if(raw.schemaVersion>=3){for(const q of data.encyclopedia)if(raw.book?.[q.id]===true)out.book[q.id]=true;}if(raw.schemaVersion>=4){const st=raw.storm;for(const q of data.storm.steps){if(Array.isArray(st?.passed)&&st.passed.includes(q.id))out.storm.passed.push(q.id);else break;}for(const q of data.storm.steps.slice(0,Math.min(out.storm.passed.length+1,data.storm.steps.length))){const choice=st?.first?.[q.id];if(q.choices.some(c=>c.id===choice))out.storm.first[q.id]=choice;}for(const lab of data.earthLabs||[])for(const q of lab.steps){const id=lab.id+":"+q.id;if(raw.earthLab?.passed?.[id]===true)out.earthLab.passed[id]=true;const c=raw.earthLab?.first?.[id];if(q.choices.some(x=>x.id===c))out.earthLab.first[id]=c;}for(const m of data.mechanisms||[]){if(raw.mechanisms?.[m.id]===true)out.mechanisms[m.id]=true;}}return out;}
function load(storage,data){let raw;try{for(const key of [KEY,PREVIOUS_KEY,V2_KEY,LEGACY_KEY]){const value=storage.getItem(key);if(value===null)continue;raw=value;return {state:validate(JSON.parse(value),data),error:null,migrated:key!==KEY};}return {state:blank(),error:null,migrated:false};}catch(e){return {state:blank(),raw,error:'保存データを読み込めません。元データを上書きしないよう保存を停止しました。'};}}
function save(storage,state){try{storage.setItem(KEY,JSON.stringify(state));return true;}catch(e){return false;}}
function checkTimeline(plan,data){return data.actions.map(a=>{const assigned=plan[a.id]||null,required=a.required!==false;const result=!assigned?(required?'missing':'optional'):!a.allowed.includes(assigned)?'review':(a.preferred||a.allowed).includes(assigned)?'recommended':'acceptable';return {id:a.id,label:a.label,assigned,required,result,ok:['recommended','acceptable','optional'].includes(result),note:a.note||'',suggested:a.allowed.map(id=>data.stages.find(s=>s.id===id).name)};});}
function stockWater(people,days){if(!Number.isInteger(people)||people<1||people>8||![3,7].includes(days))throw Error('範囲外');const litres=people*days*3;return {litres,bottles:Math.ceil(litres/2)}}
function recordStorm(storm,index,choiceId,data){const q=data.storm.steps[index];if(!Number.isInteger(index)||!q||index>storm.passed.length)return false;const choice=q.choices.find(c=>c.id===choiceId);if(!choice)return false;if(!Object.hasOwn(storm.first,q.id))storm.first[q.id]=choiceId;if(choice.safe&&index===storm.passed.length)storm.passed.push(q.id);return true;}
function updateClassVotes(counts,choices,id,delta){if(!isObj(counts)||!Array.isArray(choices)||!choices.some(c=>c.id===id)||![1,-1].includes(delta))return null;const next=Object.fromEntries(choices.map(c=>[c.id,Number.isInteger(counts[c.id])&&counts[c.id]>=0&&counts[c.id]<=99?counts[c.id]:0]));const value=next[id]+delta;if(value<0||value>99||Object.values(next).reduce((a,b)=>a+b,0)+delta>99)return null;next[id]=value;return next;}
function recordEarth(progress,labId,qId,choiceId,data){const lab=data.earthLabs?.find(x=>x.id===labId),q=lab?.steps.find(x=>x.id===qId),c=q?.choices.find(x=>x.id===choiceId);if(!isObj(progress)||!isObj(progress.passed)||!isObj(progress.first)||!c)return false;const id=labId+":"+qId;if(!Object.hasOwn(progress.first,id))progress.first[id]=choiceId;if(c.safe)progress.passed[id]=true;return true;}

// Grade-course progress is based on completed activities, not on opening a page.
const COURSE_MANUAL_KEYS=['lab:region','lab:family','lab:stock','lab:lesson','lab:class','nav:guide'];
function courseStatus(state,data,item){
  const key=item?.[1],extra=item?.[4]||'';
  const make=(count,total,done=count===total&&total>0,manual=false,detail='')=>({count,total,done,manual,status:done?'done':count>0?'doing':'todo',detail});
  if(COURSE_MANUAL_KEYS.includes(key)){const done=state.courseChecks?.[key]===true;return make(done?1:0,1,done,true,done?'自分で確認した記録':'活動を終えたら、自分で確認しよう');}
  if(key?.startsWith('start:'))return make(state.completed?.[key.slice(6)]===true?1:0,1);
  if(key==='lab:discovery'){
    const scene=data.discoveries[Number(extra.split(':')[1])];
    const risks=scene?.tiles.filter(x=>x.risk)||[],found=state.discovery?.[scene?.id]||[];
    const n=risks.filter(x=>found.includes(x.id)).length;return make(n,risks.length,n===risks.length&&risks.length>0,false,n+' / '+risks.length+' 注意点を確認');
  }
  if(key==='lab:book')return make(state.book?.[extra.split(':')[1]]===true?1:0,1);
  if(key==='lab:map')return make(data.mapQuestion.choices.some(x=>x.safe&&x.id===state.mapAnswer)?1:0,1);
  if(key==='lab:research'||key==='nav:inquiry'){
    const questions=key==='lab:research'?data.research:data.inquiry,answers=key==='lab:research'?state.research:state.inquiry;
    const n=questions.filter(q=>q.choices.some(x=>x.safe&&x.id===answers?.[q.id])).length;return make(n,questions.length,n===questions.length,false,n+' / '+questions.length+' 課題を確認');
  }
  if(key==='lab:storm'){const n=data.storm.steps.filter(q=>state.storm?.passed?.includes(q.id)).length;return make(n,data.storm.steps.length,n===data.storm.steps.length,false,n+' / '+data.storm.steps.length+' 場面を確認');}
  if(key==='lab:mechanism'){const n=data.mechanisms.filter(m=>state.mechanisms?.[m.id]===true).length;return make(n,data.mechanisms.length,n===data.mechanisms.length,false,n+' / '+data.mechanisms.length+' テーマを確認');}
  if(key==='lab:earth'){const keys=data.earthLabs.flatMap(l=>l.steps.map(q=>l.id+':'+q.id)),n=keys.filter(k=>state.earthLab?.passed?.[k]===true).length;return make(n,keys.length,n===keys.length,false,n+' / '+keys.length+' 課題を確認');}
  if(key==='nav:timeline'){const rows=checkTimeline(state.timeline,data),required=rows.filter(x=>x.required),n=required.filter(x=>x.ok).length,done=rows.every(x=>x.ok)&&state.timelineReviewed===true;return make(n,required.length,done,false,done?'基本カードと配置の振り返りを確認':n+' / '+required.length+' 基本カードを確認・配置を振り返ろう');}
  return make(0,1,false);
}
function courseOverview(state,data,items){const rows=items.map(item=>courseStatus(state,data,item));return {rows,done:rows.filter(r=>r.done).length,total:rows.length,next:rows.findIndex(r=>!r.done)};}


/* Read-only recommendations from existing records; no schema changes. */
function courseResumeActions(state,data,item){
 const key=item?.[1],extra=item?.[4];
 if(extra)return [extra];
 if(key==='lab:research'||key==='nav:inquiry'){
   const qs=key==='lab:research'?data.research:data.inquiry,answers=key==='lab:research'?state.research:state.inquiry;
   const i=qs.findIndex(q=>!q.choices.some(c=>c.safe&&c.id===answers?.[q.id]));
   return [(key==='lab:research'?'research:':'inq:')+(i<0?0:i)];
 }
 if(key==='lab:mechanism'&&data.mechanisms.some(m=>state.mechanisms?.[m.id]===true)){
   const m=data.mechanisms.find(m=>state.mechanisms?.[m.id]!==true);
   return m?['model-open:'+m.id]:[];
 }
 if(key==='lab:earth'&&data.earthLabs.some(l=>l.steps.some(q=>state.earthLab?.passed?.[l.id+':'+q.id]===true))){
   for(const l of data.earthLabs){const i=l.steps.findIndex(q=>state.earthLab?.passed?.[l.id+':'+q.id]!==true);if(i>=0)return ['earth-open:'+l.id,'earth-step:'+i];}
 }
 return [];
}


/* Lesson filters reproduce the existing grade labels, not a new curriculum classification. */
const LESSON_META={
 science:{grades:['5'],topic:'rain',media:'road'},
 social:{grades:['4','5'],topic:'map',media:'town'},
 integrated:{grades:['5','6','junior'],topic:'plan',media:'room'},
 'earth-science':{grades:['6'],topic:'earth',media:'geo-fault'},
 'local-inquiry':{grades:['4','5','6'],topic:'map',media:'geo-coast'},
 'grade1-safety':{grades:['1'],topic:'life',media:'room'},
 'grade2-road':{grades:['2'],topic:'rain',media:'road'},
 'grade3-fire':{grades:['3'],topic:'fire',media:'school'}
};
function filterLessons(lessons,grade='all',topic='all'){return lessons.filter(l=>{const m=LESSON_META[l.id];return (grade==='all'||m?.grades.includes(grade))&&(topic==='all'||m?.topic===topic);});}


/* RC16: pure review-selection helpers. Review records are never written by the engine. */
function reviewSelection(data,kind,id){const bank=Array.isArray(data.reviewQuestions)?data.reviewQuestions:[];if(kind==='grade'&&/^[1-6]$/.test(String(id)))return bank.filter(q=>q.grade===Number(id));if(kind==='topic'&&data.reviewTopics?.some(t=>t.id===id))return bank.filter(q=>q.topic===id);if(kind==='grade-topic'&&typeof id==='string'){const m=/^([1-6])~([a-z]+)$/.exec(id);if(m&&data.reviewTopics?.some(t=>t.id===m[2]))return bank.filter(q=>q.grade===Number(m[1])&&q.topic===m[2]);}return [];}
function reviewGradeTopics(data,grade){if(!/^[1-6]$/.test(String(grade)))return [];return (data.reviewTopics||[]).map(topic=>({topic,count:reviewSelection(data,'grade-topic',String(grade)+'~'+topic.id).length})).filter(row=>row.count>0);}
function reviewNeedsRevisit(items,first){return items.filter(q=>Number.isInteger(first?.[q.id])&&first[q.id]!==q.correct).map(q=>q.id);}

const engine={reviewSelection,reviewNeedsRevisit,reviewGradeTopics,LESSON_META,filterLessons,courseResumeActions,courseStatus,courseOverview,COURSE_MANUAL_KEYS,recordEarth,updateClassVotes,recordStorm,KEY,PREVIOUS_KEY,V2_KEY,LEGACY_KEY,VERSION,blank,validate,load,save,checkTimeline,stockWater};if(typeof module!=='undefined')module.exports=engine;else root.BOSAI_ENGINE=engine;
})(globalThis);
