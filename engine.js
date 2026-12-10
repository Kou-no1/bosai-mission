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

/* RC18: discussion cards derived from the existing eight family-check IDs.
   Separate session status, never part of the persistent learner state. */
const FAMILY_PRACTICE_TASKS=[
  {
    "id": "room",
    "title": "へやの きけんを見つける",
    "media": "room",
    "goal": "家具や通り道を大人と確認する",
    "checks": [
      "furniture"
    ],
    "talk": "いつも通る場所を見て、家族に気づいたことを伝えよう。重い物を動かしたり、家具を固定したりするのは大人と相談しよう。",
    "link": [
      "絵で危険を探す",
      "lesson-scene:room"
    ],
    "sources": [
      "furniture",
      "family"
    ]
  },
  {
    "id": "stock",
    "title": "おうちの備蓄を調べる",
    "media": "room",
    "goal": "水・食料・トイレなどを家族と点検する",
    "checks": [
      "stock"
    ],
    "talk": "家族が使う物を確認し、足りない物や点検したい物について話そう。水の計算は目安。必要な量は家族の事情に合わせよう。",
    "link": [
      "水の備蓄量を計算する",
      "lab:stock"
    ],
    "sources": [
      "stock",
      "water",
      "family"
    ]
  },
  {
    "id": "bag",
    "title": "持ち出し袋を見直す",
    "media": "family-emergency-bag",
    "goal": "必要な持ち物と持てる重さを話し合う",
    "checks": [
      "bag"
    ],
    "talk": "家族と持ち出し品を点検しよう。必要な物や持ち運べる重さを相談し、持ち出し袋と家庭備蓄を区別しよう。",
    "link": [
      "持ち出し品を点検する",
      "lab:stock"
    ],
    "sources": [
      "stock",
      "family"
    ]
  },
  {
    "id": "map",
    "title": "まちの防災地図を読む",
    "media": "town",
    "goal": "災害別の地図と避難先を調べる",
    "checks": [
      "hazard",
      "destination"
    ],
    "talk": "大人と自治体の公式資料を読み、災害の種類・地図の凡例・避難先の指定や開設の確認方法を話し合おう。危険な場所に見に行く活動ではありません。",
    "link": [
      "地域の公式資料を探す",
      "lab:region"
    ],
    "sources": [
      "map",
      "evacPlaces",
      "family"
    ]
  },
  {
    "id": "talk",
    "title": "家族の防災会議をする",
    "media": "family-disaster-meeting",
    "goal": "連絡方法・支援・学校の情報を話し合う",
    "checks": [
      "contact",
      "support",
      "school"
    ],
    "talk": "離れている時の連絡方法、手助けが必要な場合、学校や自治体の情報の確認方法を相談しよう。実際の災害時は連絡や集合より命を守ることを優先します。",
    "link": [
      "家族の防災会議を開く",
      "lab:family"
    ],
    "sources": [
      "family",
      "homePrepare",
      "timeline"
    ]
  }
];
function familyPracticeOverview(record,data){
 const rows=FAMILY_PRACTICE_TASKS.map(t=>({id:t.id,status:Object.hasOwn(record||{},t.id)&&['discussed','later'].includes(record[t.id])?record[t.id]:'pending',checks:t.checks.map(id=>data.familyChecks.find(c=>c.id===id)).filter(Boolean)}));
 return {rows,discussed:rows.filter(r=>r.status==='discussed').length,later:rows.filter(r=>r.status==='later').length,pending:rows.filter(r=>r.status==='pending').length};
}
/* RC19: evidence-building projects based on existing fictional records and reference activities.
   Selection is a learning note, not a correct-answer/safety assessment. */
const INQUIRY_PROJECTS=[
  {
    "id": "rain",
    "title": "大雨に備える町を考えよう",
    "grade": "小4〜6・中学生の目安",
    "media": "road",
    "subjects": "理科・算数・社会・国語・総合",
    "goal": "雨量・水位の記録と地図を読み、説明の根拠を組み立てる。",
    "steps": [
      {
        "title": "雨の記録を観察",
        "subject": "理科",
        "prompt": "8時から13時の架空の記録にはどんな変化がある？",
        "cards": [
          [
            "rain-change",
            "雨量：3 mm → 48 mm（1時間雨量）"
          ],
          [
            "river-change",
            "水位：0.6 m → 2.8 m"
          ]
        ],
        "example": "この記録では雨量と水位がともに増えた。雨量だけから氾濫時刻は予測できない。",
        "link": [
          "雨量と水位の資料を見る",
          "lab:research"
        ],
        "sources": [
          "rain",
          "curriculum"
        ]
      },
      {
        "title": "変化を数で説明",
        "subject": "算数",
        "prompt": "数を使うと変化をどのように説明できる？",
        "cards": [
          [
            "rain-total",
            "11〜13時の1時間雨量：23＋36＋48＝107 mm"
          ],
          [
            "water-diff",
            "8〜13時の水位の差：2.8−0.6＝2.2 m"
          ]
        ],
        "example": "107 mmは3時間分の雨量の合計。2.2 mは水位の差で、浸水深ではない。",
        "link": [
          "グラフを使って確かめる",
          "nav:inquiry"
        ],
        "sources": [
          "curriculum",
          "rain"
        ]
      },
      {
        "title": "地図の条件を読む",
        "subject": "社会",
        "prompt": "町の備えを考えるには、どのような情報を確かめたい？",
        "cards": [
          [
            "hazard-legend",
            "災害別ハザードマップの想定条件と凡例"
          ],
          [
            "destination",
            "災害の種類に合った避難場所・経路・開設状況"
          ]
        ],
        "example": "一枚の地図や近さだけで判断せず、災害の種類に合った公式資料を確認する。",
        "link": [
          "地域の資料を探す",
          "lab:region"
        ],
        "sources": [
          "map",
          "evacPlaces",
          "level"
        ]
      },
      {
        "title": "根拠をつないで発表",
        "subject": "国語・総合",
        "prompt": "資料からわかったこと、まだ調べたいこと、家族と相談することを順に伝えよう。",
        "cards": [
          [
            "observed",
            "架空の記録では雨量と水位が増加"
          ],
          [
            "condition",
            "家族の移動時間などは家庭によって違う"
          ]
        ],
        "example": "観察した事実と家族の条件を区別して、平常時の備えについて話し合いたい。",
        "link": [
          "行動計画を練習する",
          "nav:timeline"
        ],
        "sources": [
          "timeline",
          "level",
          "curriculum"
        ]
      }
    ]
  },
  {
    "id": "quake",
    "title": "地震と学校・家の備えを考えよう",
    "grade": "小3〜6・中学生の目安",
    "media": "geo-fault",
    "subjects": "理科・社会・国語・特別活動・家庭科",
    "goal": "自然現象と生活の場面を比べ、備えについて説明する。",
    "steps": [
      {
        "title": "揺れと土地の変化を考える",
        "subject": "理科",
        "prompt": "地震の仕組みを学ぶとき、どんな資料を使いたい？",
        "cards": [
          [
            "mechanism",
            "断層の動きを示す学習用モデル"
          ],
          [
            "observations",
            "観測資料を比べる大地の変化研究室"
          ]
        ],
        "example": "モデルと実際の観測は区別し、揺れや土地の変化の仕組みを考える。",
        "link": [
          "地震の仕組みを見る",
          "lab:mechanism"
        ],
        "sources": [
          "earthquake",
          "quakeFaq",
          "curriculum"
        ]
      },
      {
        "title": "部屋の条件を比べる",
        "subject": "家庭科・生活",
        "prompt": "架空の部屋のどの条件が備えの話し合いにつながる？",
        "cards": [
          [
            "shelf",
            "固定していない背の高い棚"
          ],
          [
            "door",
            "荷物でふさがれた出口"
          ]
        ],
        "example": "家具の固定や通り道を平常時に大人と確認する。児童だけで重い物を動かさない。",
        "link": [
          "絵の中を観察する",
          "lesson-scene:room"
        ],
        "sources": [
          "furniture",
          "family"
        ]
      },
      {
        "title": "学校と家の場面を比べる",
        "subject": "社会・特別活動",
        "prompt": "学校と家庭の学習場面では、どんな条件が違う？",
        "cards": [
          [
            "school",
            "学校：丈夫な机、窓や棚、先生の指示"
          ],
          [
            "home",
            "家：食器棚から離れた近くの丈夫なテーブル"
          ]
        ],
        "example": "場面によって周囲の条件が違う。架空の例と実際の学校・家庭の計画を区別する。",
        "link": [
          "教室の場面を体験する",
          "lesson-mission:eq-school"
        ],
        "sources": [
          "earthquake",
          "curriculum"
        ]
      },
      {
        "title": "家族に説明してみる",
        "subject": "国語・総合",
        "prompt": "調べた条件と、家族で確認したいことをつないで説明しよう。",
        "cards": [
          [
            "furniture",
            "家具と通り道の確認"
          ],
          [
            "school-plan",
            "学校や自治体の情報を確認する方法"
          ]
        ],
        "example": "気づいた点を家族と話し合い、実際の備えを平常時に確認したい。",
        "link": [
          "おうち防災ミッションへ",
          "practice-open"
        ],
        "sources": [
          "family",
          "furniture",
          "curriculum"
        ]
      }
    ]
  },
  {
    "id": "stock",
    "title": "家族の備蓄を考える研究",
    "grade": "小4〜6・中学生・家庭の目安",
    "media": "room",
    "subjects": "算数・家庭科・国語・総合",
    "goal": "架空の人数と日数から量を計算し、生活に必要な備えの違いを考える。",
    "steps": [
      {
        "title": "計算の条件を読む",
        "subject": "算数",
        "prompt": "4人家族・3日分の架空の条件で、水の量を考えるときに使う数は？",
        "cards": [
          [
            "people-days",
            "4人・3日分という架空の条件"
          ],
          [
            "water-rate",
            "飲料・調理用の目安：1人1日約3 L"
          ]
        ],
        "example": "人数×日数×1人1日分の量で計算する。これは実際の家庭の必要量を決める診断ではない。",
        "link": [
          "備蓄研究室へ",
          "lab:stock"
        ],
        "sources": [
          "water",
          "stock",
          "curriculum"
        ]
      },
      {
        "title": "必要量を比べる",
        "subject": "算数",
        "prompt": "同じ4人の例で、3日分と7日分の量はどう違う？",
        "cards": [
          [
            "three",
            "4×3×3＝36 L（2 Lボトル18本分）"
          ],
          [
            "seven",
            "4×7×3＝84 L（2 Lボトル42本分）"
          ]
        ],
        "example": "この計算例では7日分は48 L多い。水の用途や家族の事情に応じた備えは別に考える。",
        "link": [
          "人数と日数を変えて比べる",
          "lab:stock"
        ],
        "sources": [
          "water",
          "stock",
          "curriculum"
        ]
      },
      {
        "title": "生活の備えを分類",
        "subject": "家庭科",
        "prompt": "飲料・調理用の水以外に、どんな備えを家族と話し合いたい？",
        "cards": [
          [
            "toilet",
            "トイレ・衛生用品など、別に必要な生活の備え"
          ],
          [
            "bag",
            "持ち出し品と家庭備蓄の違い"
          ]
        ],
        "example": "計算した飲料・調理用の水だけで生活の備え全体は決まらない。家庭の事情を考えて話し合う。",
        "link": [
          "持ち出し品を点検する",
          "lab:stock"
        ],
        "sources": [
          "stock",
          "water",
          "family"
        ]
      },
      {
        "title": "備えの提案をまとめる",
        "subject": "国語・総合",
        "prompt": "計算例と家庭で確認したいことを区別して発表しよう。",
        "cards": [
          [
            "example",
            "4人・3日分は36 Lという架空の計算例"
          ],
          [
            "discussion",
            "家族の事情に応じた水・食料・衛生用品の相談"
          ]
        ],
        "example": "計算で求めたのは一例。実際の備えは家族で確認し、見直したい。",
        "link": [
          "家族と話し合う",
          "practice-open"
        ],
        "sources": [
          "water",
          "stock",
          "family",
          "curriculum"
        ]
      }
    ]
  }
];
function inquiryProjectSummary(project,record){const rows=project.steps.map((s,i)=>{const chosen=Array.isArray(record?.[i])?record[i]:[];return {index:i,cards:s.cards.filter(c=>chosen.includes(c[0]))};});return {rows,selectedSteps:rows.filter(r=>r.cards.length>0).length};}
/* RC20: teacher-only lesson preparation workflow, no student records. */
const TEACHER_KIT_CHECKS=[
  {
    "phase": "before",
    "title": "授業前",
    "items": [
      [
        "official",
        "学校の防災計画・自治体の公式情報を確認"
      ],
      [
        "materials",
        "投影画面・ワークシート・読みやすい表示を確認"
      ],
      [
        "care",
        "被災経験等への配慮・別活動や中断の方法を準備"
      ]
    ]
  },
  {
    "phase": "during",
    "title": "授業中",
    "items": [
      [
        "fiction",
        "架空の場面・数値と実際の情報を区別して提示"
      ],
      [
        "reasons",
        "選択の速さや多数決でなく、理由や資料に注目"
      ],
      [
        "participation",
        "発言・口頭回答・別活動など参加方法に配慮"
      ]
    ]
  },
  {
    "phase": "after",
    "title": "授業後",
    "items": [
      [
        "reflect",
        "根拠・理解・次に調べたいことを振り返る"
      ],
      [
        "family",
        "家庭で確認する活動を案内（個人情報の発表は不要）"
      ],
      [
        "revise",
        "授業・教材の改善点を次の実践につなげる"
      ]
    ]
  }
];
function teacherKitOverview(record){const groups=TEACHER_KIT_CHECKS.map(g=>({phase:g.phase,title:g.title,items:g.items.map(([id,label])=>({id,label,checked:Object.hasOwn(record||{},id)&&record[id]===true}))}));return {groups,checked:groups.flatMap(g=>g.items).filter(i=>i.checked).length,total:groups.reduce((n,g)=>n+g.items.length,0)};}
/* RC24: explicit visual policy; no image when it risks contradicting the question. */
const REVIEW_SCENE_MEDIA=Object.freeze({
  "rv1-01": "room",
  "rv1-02": "room",
  "rv1-03": "review-quake-classroom",
  "rv1-04": "review-quake-after-classroom",
  "rv1-05": "room",
  "rv1-06": null,
  "rv2-01": "review-quake-road",
  "rv2-02": "road",
  "rv2-03": "road",
  "rv2-04": "road",
  "rv2-05": "road",
  "rv2-06": "review-lightning-schoolyard",
  "rv3-01": "school",
  "rv3-02": "review-corridor-before-fire",
  "rv3-03": null,
  "rv3-04": null,
  "rv3-05": "review-fire-call-safe",
  "rv3-06": null,
  "rv4-01": null,
  "rv4-02": null,
  "rv4-03": null,
  "rv4-04": null,
  "rv4-05": "family-disaster-meeting",
  "rv4-06": null,
  "rv5-01": null,
  "rv5-02": null,
  "rv5-03": null,
  "rv5-04": null,
  "rv5-05": null,
  "rv5-06": null,
  "rv6-01": "geo-fault",
  "rv6-02": "geo-fault",
  "rv6-03": "geo-coast",
  "rv6-04": "geo-coast",
  "rv6-05": "geo-volcano",
  "rv6-06": "geo-slope"
});
function reviewSceneMedia(q){return q&&Object.hasOwn(REVIEW_SCENE_MEDIA,q.id)?REVIEW_SCENE_MEDIA[q.id]:null;}
function orderedChoices(q,scope='inquiry'){const choices=q.choices;if(!choices.length)return [];const salt=scope+q.id,offset=[...salt].reduce((n,c)=>n+c.charCodeAt(0),0)%choices.length;return [...choices.slice(offset),...choices.slice(0,offset)];}
/* RC27: compare exact existing model stages, never compute actual disaster predictions. */
const MECHANISM_COMPARE_META=Object.freeze({
  "quake": {
    "book": "earthquake",
    "focus": "断層・岩盤・地震波",
    "prompt": "同じ色の地層の位置と、波の広がり方に注目して、違いを説明しよう。"
  },
  "tsunami": {
    "book": "tsunami",
    "focus": "海底・海面・浅い海",
    "prompt": "海底と海面の形、波が広がる様子に注目して、違いを説明しよう。"
  },
  "volcano": {
    "book": "volcano",
    "focus": "マグマ・火口・噴出物",
    "prompt": "地下、火口、山の表面に注目して、どこがどう変わったか説明しよう。"
  },
  "slope": {
    "book": "landslide",
    "focus": "雨水・土の層・斜面",
    "prompt": "斜面の形や水のしみ込む様子に注目して、変わった部分を説明しよう。"
  }
});
function mechanismPairs(model){if(!model||!Array.isArray(model.stages))return [];const out=[];for(let from=0;from<model.stages.length;from++)for(let to=from+1;to<model.stages.length;to++)out.push({id:from+'~'+to,from,to,label:(from+1)+' → '+(to+1),before:model.stages[from],after:model.stages[to]});return out;}
function mechanismComparison(data,id,pairId){if(!Object.hasOwn(MECHANISM_COMPARE_META,id))return null;const model=data.mechanisms.find(x=>x.id===id),pair=mechanismPairs(model).find(x=>x.id===pairId);if(!model||!pair)return null;const meta=MECHANISM_COMPARE_META[id];return {model,meta,pair};}
/* Volcano is a reading-only supplement derived from the existing model, not a new scored question. */
function mechanismBook(data,id){const existing=data.encyclopedia.find(q=>q.id===id);if(existing)return {kind:'question',entry:existing};if(id!=='volcano')return null;const model=data.mechanisms.find(m=>m.id==='volcano');return model?{kind:'supplement',entry:{id:'volcano',title:'火山',reading:'かざん',media:'geo-'+model.image,summary:model.summary,stages:model.stages,action:model.action,sourceIds:model.sourceIds}}:null;}
/* RC28.1: observation worksheets use exactly the selected pair, never new assessment data. */
function mechanismWorksheet(data,id,pairId,format){if(!['student','teacher'].includes(format))return null;const c=mechanismComparison(data,id,pairId);if(!c)return null;const p=c.pair;const rows=[{title:'前の図から読み取れること',prompt:'前の図の形や位置、様子を言葉で表そう。',example:p.before[1]},{title:'後の図から読み取れること',prompt:'後の図の変わったところを言葉で表そう。',example:p.after[1]},{title:'どこを見て、そう考えた？',prompt:c.meta.prompt,example:'前：'+p.before[2]+' 後：'+p.after[2]}];return {title:c.model.title,modelId:id,pair:p,format,rows:rows.map(r=>format==='teacher'?r:{title:r.title,prompt:r.prompt}),sourceIds:c.model.sourceIds};}
/* RC29: visual exploration of an explicitly fictional, non-scale artwork. */
const VOLCANO_CUTAWAY_VIEWS=Object.freeze([
  {
    "id": "overview",
    "label": "全体を見る",
    "scale": 1,
    "x": 50,
    "y": 50,
    "stage": null,
    "prompt": "地表と地下を見比べよう。"
  },
  {
    "id": "crater",
    "label": "火口・噴出物",
    "scale": 2,
    "x": 55,
    "y": 6,
    "stage": 2,
    "prompt": "山頂の火口や噴出物の描かれ方を見よう。"
  },
  {
    "id": "conduit",
    "label": "地下の通り道",
    "scale": 2,
    "x": 52,
    "y": 50,
    "stage": 1,
    "prompt": "地下から火口へつながる赤橙色の部分に注目しよう。"
  },
  {
    "id": "magma",
    "label": "地下のマグマ",
    "scale": 2,
    "x": 48,
    "y": 100,
    "stage": 0,
    "prompt": "地下に描かれたマグマのイメージを見よう。"
  },
  {
    "id": "surface",
    "label": "地表の変化",
    "scale": 2,
    "x": 85,
    "y": 38,
    "stage": 3,
    "prompt": "山の表面に描かれた流れた溶岩や岩石に注目しよう。"
  }
]);
function volcanoCutawayView(data,id){const v=VOLCANO_CUTAWAY_VIEWS.find(x=>x.id===id),m=data.mechanisms.find(x=>x.id==='volcano');if(!v||!m)return null;return {...v,explanation:v.stage===null?m.summary:m.stages[v.stage][1],sourceIds:m.sourceIds};}
/* RC32: explicit lesson-to-existing-material mapping; no new question or stored state. */
const SCIENCE_LESSON_LINKS=Object.freeze([
  {
    "id": "quake-predict",
    "stage": 0,
    "label": "地震の変化を予想",
    "mode": "board",
    "topic": "quake",
    "pair": "0~1",
    "phase": 0
  },
  {
    "id": "volcano-predict",
    "stage": 0,
    "label": "火山の変化を予想",
    "mode": "board",
    "topic": "volcano",
    "pair": "0~3",
    "phase": 0
  },
  {
    "id": "quake-compare",
    "stage": 1,
    "label": "地震の前後を比較",
    "mode": "board",
    "topic": "quake",
    "pair": "0~1",
    "phase": 1
  },
  {
    "id": "volcano-compare",
    "stage": 1,
    "label": "火山の前後を比較",
    "mode": "board",
    "topic": "volcano",
    "pair": "0~3",
    "phase": 1
  },
  {
    "id": "quake-sheet",
    "stage": 2,
    "label": "地震の観察ワーク",
    "mode": "sheet",
    "topic": "quake",
    "pair": "0~1",
    "phase": null
  },
  {
    "id": "volcano-sheet",
    "stage": 2,
    "label": "火山の観察ワーク",
    "mode": "sheet",
    "topic": "volcano",
    "pair": "0~3",
    "phase": null
  },
  {
    "id": "quake-explain",
    "stage": 2,
    "label": "地震の解説を提示",
    "mode": "board",
    "topic": "quake",
    "pair": "0~1",
    "phase": 2
  },
  {
    "id": "volcano-explain",
    "stage": 2,
    "label": "火山の解説を提示",
    "mode": "board",
    "topic": "volcano",
    "pair": "0~3",
    "phase": 2
  },
  {
    "id": "quake-book",
    "stage": 3,
    "label": "地震の防災図鑑",
    "mode": "book",
    "topic": "quake",
    "pair": null,
    "phase": null
  },
  {
    "id": "volcano-book",
    "stage": 3,
    "label": "火山の防災図鑑",
    "mode": "book",
    "topic": "volcano",
    "pair": null,
    "phase": null
  }
].map(x=>Object.freeze(x)));
function scienceLessonLinks(data,lessonId,stage){if(lessonId!=='earth-science'||!Number.isInteger(stage)||stage<0||stage>3||!data.lessons.some(l=>l.id===lessonId&&l.stages[stage]))return [];return SCIENCE_LESSON_LINKS.filter(x=>x.stage===stage&&(x.mode==='book'?!!mechanismBook(data,MECHANISM_COMPARE_META[x.topic]?.book):!!mechanismComparison(data,x.topic,x.pair)));}
/* RC33: teacher-only exploration of the existing fictional storm data. */
const WEATHER_LESSON_LINKS=Object.freeze([
 {id:'weather-predict',stage:0,label:'15時の資料から予想する',mode:'weather',phase:0},
 {id:'weather-compare',stage:1,label:'9時・15時・18時を比較する',mode:'weather',phase:1},
 {id:'weather-explain',stage:2,label:'数値の変化と考察を確認する',mode:'weather',phase:2},
 {id:'weather-safety',stage:3,label:'生活と安全確認につなげる',mode:'weather',phase:3}
].map(x=>Object.freeze(x)));
function weatherLessonView(data,phase){
 if(!Number.isInteger(phase)||phase<0||phase>3)return null;
 const lesson=data.lessons.find(x=>x.id==='science'),steps=['upstream','stay','lag'].map(id=>data.storm.steps.find(x=>x.id===id));
 if(!lesson||steps.some(x=>!x))return null;
 const [morning,early,late]=steps;
 const view={phase,rows:(phase===0?[early]:steps).map(x=>({id:x.id,time:x.time,rain:x.rain,upstream:x.upstream,water:x.water})),prompt:phase===0?'町の雨が弱くなったら、川の水位はどうなると予想しますか？':phase===1?'9時・15時・18時の資料を読み取り、町・上流の雨量と水位を比べよう。':phase===2?lesson.question:'雨が弱くなったとき、安全を確かめるために何を調べますか？',sourceIds:lesson.sourceIds};
 if(phase>=2)view.difference={rain:late.rain-early.rain,upstream:late.upstream-early.upstream,water:Math.round((late.water-early.water)*10)/10};
 if(phase===2)view.explanation=lesson.answers[1];
 if(phase===3)view.safety={context:data.storm.family,location:late.location,notice:late.notice,action:late.action,information:lesson.answers[2]};
 return view;
}
function weatherLessonLinks(data,lessonId,stage){return lessonId==='science'&&weatherLessonView(data,stage)?WEATHER_LESSON_LINKS.filter(x=>x.stage===stage):[];}
const engine={WEATHER_LESSON_LINKS,weatherLessonView,weatherLessonLinks,SCIENCE_LESSON_LINKS,scienceLessonLinks,VOLCANO_CUTAWAY_VIEWS,volcanoCutawayView,mechanismWorksheet,mechanismBook,MECHANISM_COMPARE_META,mechanismPairs,mechanismComparison,REVIEW_SCENE_MEDIA,reviewSceneMedia,orderedChoices,TEACHER_KIT_CHECKS,teacherKitOverview,INQUIRY_PROJECTS,inquiryProjectSummary,FAMILY_PRACTICE_TASKS,familyPracticeOverview,reviewSelection,reviewNeedsRevisit,reviewGradeTopics,LESSON_META,filterLessons,courseResumeActions,courseStatus,courseOverview,COURSE_MANUAL_KEYS,recordEarth,updateClassVotes,recordStorm,KEY,PREVIOUS_KEY,V2_KEY,LEGACY_KEY,VERSION,blank,validate,load,save,checkTimeline,stockWater};if(typeof module!=='undefined')module.exports=engine;else root.BOSAI_ENGINE=engine;
})(globalThis);
