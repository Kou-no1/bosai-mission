'use strict';
const D=window.BOSAI_CONTENT,E=window.BOSAI_ENGINE,main=document.querySelector('#main'),status=document.querySelector('#save-status');
let loaded;try{loaded=E.load(localStorage,D)}catch{loaded={state:E.blank(),error:'端末保存が利用できません。'}}
let state=loaded.state,locked=!!loaded.error,route='home',hazard='all',place='all',mission=null,step=0,answer=null,selection=null,checked=false,inq=0,inqFeedback=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h={earthquake:'地震',fire:'火災',rain:'大雨・洪水'};
const save=()=>{if(locked){status.textContent=loaded.error||'保存が停止されています。バックアップを利用してください。';return false}try{if(!E.save(localStorage,state)){status.textContent='端末に保存できませんでした。画面を閉じる前にバックアップを保存してください。';return false}status.textContent='';return true;}catch{status.textContent='端末保存が利用できません。';return false}};
if(locked)status.textContent=loaded.error;else if(loaded.migrated)save();
function sources(ids){return `<details><summary>この学習の出典</summary><ul class="source-list">${[...new Set(ids)].map(id=>{const s=D.sources[id];return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>（確認日 ${s.checkedAt}）</li>`}).join('')}</ul></details>`;}
function btn(label,action,cls='',attrs=''){return `<button class="${cls}" data-action="${action}" ${attrs}>${label}</button>`;}
let navigationFrame=0;
function focusPageTop(){
  if(navigationFrame)cancelAnimationFrame(navigationFrame);
  const current=route,tab=labTab;
  const top=()=>{window.scrollTo({top:0,left:0,behavior:'instant'});};
  main.focus({preventScroll:true});top();
  navigationFrame=requestAnimationFrame(()=>{navigationFrame=0;if(route!==current||labTab!==tab)return;top();});
}
function nav(name){if(name==='home')kitLinkOpen=false;stopModel();if('speechSynthesis'in window)speechSynthesis.cancel();route=name;mission=null;answer=null;selection=null;checked=false;inqFeedback=null;if(name==='inquiry')inq=0;if(name==='lab')labTab='research';render();focusPageTop();}
const learningPaths=[
  {
    "id": "grade1",
    "label": "1年生",
    "name": "きけんを みつけよう",
    "subject": "生活・特別活動",
    "media": "room",
    "desc": "絵をよく見て、あぶないところや、頭と体を守る方法を知ろう。",
    "steps": [
      [
        "へやの きけんを さがす",
        "lab:discovery",
        "絵の中のあぶないところを見つける",
        "room",
        "discovery:0"
      ],
      [
        "きょうしつで ゆれたら？",
        "start:eq-school",
        "地震のときの行動を選ぶ",
        "room"
      ],
      [
        "家で ゆれたら？",
        "start:eq-home",
        "家の中で身を守る",
        "room"
      ]
    ]
  },
  {
    "id": "grade2",
    "label": "2年生",
    "name": "学校と かえり道の 安全",
    "subject": "生活・特別活動",
    "media": "road",
    "desc": "いつも通る場所で、地震や大雨が起きたときの行動を考えよう。",
    "steps": [
      [
        "かえり道で 地震",
        "start:eq-road",
        "かべや落ちる物から身を守る",
        "town"
      ],
      [
        "大雨の かえり道",
        "lab:discovery",
        "水びたしの道や川を絵から調べる",
        "road",
        "discovery:2"
      ],
      [
        "水びたしの 道",
        "start:rain-road",
        "安全な行動を選ぶ",
        "road"
      ]
    ]
  },
  {
    "id": "grade3",
    "label": "3年生",
    "name": "火災から命を守ろう",
    "subject": "社会・特別活動",
    "media": "school",
    "desc": "地域の安全を守る働きと、火災のときに自分ができる行動を考えよう。",
    "steps": [
      [
        "学校で火災",
        "start:fire-school",
        "煙を避けて身を守る",
        "school"
      ],
      [
        "家で火災・119番",
        "start:fire-home",
        "安全な場所から助けを求める",
        "room"
      ],
      [
        "火災をもっと知る",
        "lab:book",
        "火と煙の特徴を復習する",
        "school",
        "book-open:fire"
      ]
    ]
  },
  {
    "id": "grade4",
    "label": "4年生",
    "name": "わたしたちのまちの防災",
    "subject": "社会・理科・総合",
    "media": "town",
    "desc": "土地の高さや水の集まり方、地域の備えと避難先を調べよう。",
    "steps": [
      [
        "防災マップ",
        "lab:map",
        "架空の町で地形と避難先を考える",
        "town"
      ],
      [
        "地域防災探究",
        "lab:region",
        "先生や家族と公式の地図を調べる",
        "geo-coast"
      ],
      [
        "家族の防災会議",
        "lab:family",
        "家で確認したい備えを話し合う",
        "room"
      ]
    ]
  },
  {
    "id": "grade5",
    "label": "5年生",
    "name": "大雨・台風と川の変化",
    "subject": "理科・算数・社会・総合",
    "media": "road",
    "desc": "雨量と水位の資料を読み、台風への備えを自分の計画につなげよう。",
    "steps": [
      [
        "豪雨研究室",
        "lab:research",
        "雨量と川の水位を比較する",
        "road"
      ],
      [
        "台風接近シミュレーター",
        "lab:storm",
        "時間とともに変わる情報を読む",
        "road"
      ],
      [
        "マイ・タイムライン",
        "nav:timeline",
        "早めの行動計画を作る",
        "town"
      ]
    ]
  },
  {
    "id": "grade6",
    "label": "6年生",
    "name": "大地の変化と自然災害",
    "subject": "理科・総合・特別活動",
    "media": "geo-fault",
    "desc": "地震・火山の仕組みから土地の変化を理解し、命を守る行動を考えよう。",
    "steps": [
      [
        "自然現象の仕組み",
        "lab:mechanism",
        "地震・津波・火山・土砂災害の模式図",
        "geo-fault"
      ],
      [
        "大地の変化研究室",
        "lab:earth",
        "観測資料を比較して考察する",
        "geo-volcano"
      ],
      [
        "地域防災探究",
        "lab:region",
        "地域の災害別の資料を読む",
        "geo-coast"
      ]
    ]
  },
  {
    "id": "junior",
    "label": "中学生",
    "name": "資料から防災を考える",
    "subject": "理科・社会・総合",
    "media": "geo-volcano",
    "desc": "複数の資料を比較して判断の根拠を説明しよう。",
    "steps": [
      [
        "大地の変化研究室",
        "lab:earth",
        "観測値と自然現象の関係を考察",
        "geo-fault"
      ],
      [
        "教科横断探究",
        "nav:inquiry",
        "資料・数値・判断の根拠を考える",
        "road"
      ],
      [
        "地域防災探究",
        "lab:region",
        "公式資料の想定条件を読み取る",
        "town"
      ]
    ]
  },
  {
    "id": "family",
    "label": "家族・保護者",
    "name": "家族で備えよう",
    "subject": "家庭学習",
    "media": "room",
    "desc": "家族で備蓄・連絡・避難行動を話し合おう。",
    "steps": [
      [
        "備蓄研究室",
        "lab:stock",
        "人数と日数から水の量を考える",
        "room"
      ],
      [
        "家族の防災会議",
        "lab:family",
        "備えのチェックと家庭計画",
        "town"
      ],
      [
        "マイ・タイムライン",
        "nav:timeline",
        "大雨への行動を練習する",
        "road"
      ]
    ]
  },
  {
    "id": "teacher",
    "label": "先生",
    "name": "授業で使おう",
    "subject": "教員向け",
    "media": "school",
    "desc": "授業案、印刷教材、電子黒板の活動を選ぼう。",
    "steps": [
      [
        "授業コース",
        "lab:lesson",
        "45分の授業案とワークシート",
        "school"
      ],
      [
        "授業モード",
        "lab:class",
        "電子黒板で意見を比べる",
        "school"
      ],
      [
        "先生・設定",
        "nav:guide",
        "出典・使い方・表示設定",
        "town"
      ]
    ]
  }
];

function gradeProgressSummary(p,progress){const all=progress.done===progress.total,partial=!all&&progress.rows[progress.next].status==='doing';return `<div class="grade-progress-summary"><div class="grade-progress-head"><div><small>選択中：${esc(p.label)}</small><strong>${esc(p.name)}</strong></div><span class="grade-progress-number">${progress.done} / ${progress.total}</span></div><div class="grade-progress-track" role="progressbar" aria-label="おすすめコースの進み具合" aria-valuemin="0" aria-valuemax="${progress.total}" aria-valuenow="${progress.done}"><span style="width:${progress.done/progress.total*100}%"></span></div>${all?'<p class="grade-progress-finished">✓ おすすめの3つを確認できたね！ 何度でも復習できます。</p>':`<p class="grade-progress-next">${partial?'つづき：':'次は「'}${esc(p.steps[progress.next][0])}${partial?'':'」'}</p>${btn(partial?'つづきから学ぶ':'次のおすすめをはじめる','grade-next','primary grade-next-cta')}${['grade1','grade2'].includes(p.id)&&state.settings.level!=='easy'?btn('やさしい もじで はじめる','grade-easy-start','grade-easy-start'):''}`}</div>`;}
function gradeContextStrip(){const current=currentCourseStep();if(!current)return '';const {p,i,progress,item}=current,r=progress.rows[i];return `<aside class="grade-context no-print" aria-label="学年別コースの現在地"><div><strong>${esc(p.label)}のおすすめ　${i+1} / ${progress.total}</strong><p>${esc(item[0])} ${r.done?'・✓ 確認済み':r.detail?'・'+esc(r.detail):''}</p></div><div class="grade-context-buttons">${btn('学年別コースへ','nav:home')}${btn(r.done?'結果・次の学び':'進み具合を見る','grade-details')}</div></aside>`;}

const courseManualPrompts={'lab:region':'先生や家族と公式の防災資料を調べ終えたら記録しよう。','lab:family':'家族と必要な備えについて話し合ったら記録しよう。','lab:stock':'人数・日数から必要な備蓄を考え、持ち出し品も確認したら記録しよう。','lab:lesson':'授業案や教材を確認したら記録できます。','lab:class':'授業モードの使い方を確認したら記録できます。','nav:guide':'使い方や出典を確認したら記録できます。'};
function currentCourseStep(){const p=learningPaths.find(x=>x.id===state.settings.learningPath);if(!p||route==='home'||(route==='lab'&&((labTab==='class'&&classProject)||(labTab==='lesson'&&worksheetOpen))))return null;const i=p.steps.findIndex(item=>{const a=item[1],extra=item[4];if(a.startsWith('start:'))return (route==='mission'||route==='done')&&mission?.id===a.slice(6);if(a.startsWith('nav:'))return route===a.slice(4);if(a!=='lab:'+labTab||route!=='lab')return false;if(extra?.startsWith('discovery:'))return discoveryIndex===Number(extra.split(':')[1]);if(extra?.startsWith('book-open:'))return bookId===extra.split(':')[1];return true;});return i<0?null:{p,i,item:p.steps[i],progress:E.courseOverview(state,D,p.steps)};}
function gradeActivityPanel(){const current=currentCourseStep();if(!current)return '';const {p,i,item,progress}=current,r=progress.rows[i];return `<section class="grade-activity no-print" aria-labelledby="grade-activity-title"><div class="grade-activity-head"><span class="grade-activity-step">${esc(p.label)}のおすすめ　${i+1} / ${progress.total}</span><strong>${progress.done} / ${progress.total} 確認済み</strong></div><h2 id="grade-activity-title" tabindex="-1">${r.done?'✓ この教材の記録ができたよ':'この学習を続けよう'}</h2><p>${esc(item[0])}：${r.done?(r.manual?'確認済み（自己記録）':'学習済み'):r.detail||'教材の確認問題や活動を終えよう。'}</p>${r.manual?`<p>${esc(courseManualPrompts[item[1]])}</p>${btn(r.done?'確認記録を取り消す':'活動を終えたので記録する','grade-confirm','',`aria-pressed="${r.done}"`)}`:''}${r.done?(progress.next<0?'<p>おすすめの3つを確認できました。復習も自由にできます。</p>':`<p>次のおすすめ：<strong>${esc(p.steps[progress.next][0])}</strong></p>${btn('次のおすすめへ','grade-next','primary grade-next-cta')}`):''}<div class="flex">${btn('学年別コースへ戻る','nav:home')}</div><p class="grade-note">学習の振り返り用の記録です。実際の災害時の安全や成績を保証しません。</p></section>`;}

function pathPicker(){const p=learningPaths.find(x=>x.id===state.settings.learningPath),progress=p?E.courseOverview(state,D,p.steps):null,choice=(x,i)=>`<button type="button" class="grade-choice" data-action="path:${x.id}" aria-pressed="${p?.id===x.id}"><span class="grade-number" aria-hidden="true">${i<6?i+1:'▸'}</span><strong>${esc(x.label)}</strong></button>`;
return `<section class="grade-entry panel" aria-labelledby="path-title"><div class="grade-entry-heading"><p class="eyebrow">STEP 1 / 学年をえらぶ</p><h2 id="path-title">あなたは 何年生？</h2><p>自分の学年をえらぶと、今おすすめの学習が出てくるよ。</p></div>${p?gradeProgressSummary(p,progress):''}<div class="grade-top-actions">${btn('学年を選ばず自由に学ぶ','grade-free','grade-free-btn')}</div><div class="grade-choices" role="group" aria-label="小学校の学年">${learningPaths.slice(0,6).map(choice).join('')}</div><div class="grade-other" role="group" aria-label="中学生・家庭・先生">${learningPaths.slice(6).map((x,i)=>choice(x,i+6)).join('')}</div>${p?`<div class="grade-recommendation" aria-labelledby="grade-route-title"><div class="grade-route-head"><img src="assets/${p.media}.webp" alt="" width="883" height="440"><div><p class="eyebrow">STEP 2 / ${esc(p.label)}のおすすめ</p><h3 id="grade-route-title">${esc(p.name)}</h3><p>${esc(p.desc)}</p><small>${esc(p.subject)}につながる学習</small></div></div>${['grade1','grade2'].includes(p.id)?`<div class="grade-reading">${btn(state.settings.level==='easy'?'標準の表示に戻す':'やさしい表示（文字大・ルビ）','path-reading','',`aria-pressed="${state.settings.level==='easy'}"`)}</div>`:''}<ol class="grade-steps">${p.steps.map(([name,action,desc,media],i)=>`<li><button type="button" class="grade-step ${i===progress.next?'grade-step-first':''} ${progress.rows[i].done?'grade-step-done':''}" data-action="path-go:${i}"><img src="assets/${media}.webp" alt="" loading="lazy"><span class="grade-step-copy"><small>${i+1}　${progress.rows[i].done?'✓ '+(progress.rows[i].manual?'確認済み':'学習済み'):i===progress.next?'次はこれ！':progress.rows[i].status==='doing'?'学習中':'おすすめの学習'}</small><strong>${esc(name)}</strong><span>${esc(desc)}</span>${progress.rows[i].detail?`<span class="grade-step-detail">${esc(progress.rows[i].detail)}</span>`:''}<b>${progress.rows[i].done?'もう一度学ぶ':progress.rows[i].status==='doing'?'つづきから':i===progress.next?'ここからはじめる':'この学習を開く'} ›</b></span></button></li>`).join('')}</ol><p class="grade-note">学習済みは教材内の記録です。調べ学習などは自分で確認します。安全認定や成績評価ではありません。学年・順番で教材を制限しません。</p>${btn('学年の選択を解除する','path-clear','grade-clear')}</div>`:`<div class="grade-unselected"><strong>学年を押してみよう！</strong><p>すぐに始められる3つのおすすめ教材が表示されます。</p></div>`}<p class="grade-note">選んだ学年・利用目的はこの端末にだけ保存します。名前や学校名の入力は不要です。</p></section>`;}
function rubyText(text){const readings={'防災':'ぼうさい','災害':'さいがい','危険':'きけん','地震':'じしん','津波':'つなみ','火山':'かざん','避難':'ひなん','豪雨':'ごうう','備蓄':'びちく','地域':'ちいき','探究':'たんきゅう','図鑑':'ずかん','授業':'じゅぎょう','自然現象':'しぜんげんしょう','仕組み':'しくみ','大地':'だいち','研究室':'けんきゅうしつ','家族':'かぞく','会議':'かいぎ','台風':'たいふう','接近':'せっきん','学年':'がくねん','目的':'もくてき','警戒レベル':'けいかいレベル','高齢者等避難':'こうれいしゃとうひなん','避難経路':'ひなんけいろ','避難先':'ひなんさき','避難指示':'ひなんしじ','安全':'あんぜん','確認':'かくにん','行動':'こうどう','判断':'はんだん','情報':'じょうほう','自治体':'じちたい','土砂災害':'どしゃさいがい','洪水':'こうずい','冠水':'かんすい','水位':'すいい','雨量':'うりょう','上流':'じょうりゅう','下流':'かりゅう','観測':'かんそく','予報':'よほう','警報':'けいほう','注意報':'ちゅういほう','火災':'かさい','煙':'けむり','雷鳴':'らいめい','雷':'かみなり','積乱雲':'せきらんうん','落雷':'らくらい','落下物':'らっかぶつ','家具':'かぐ','食器棚':'しょっきだな','窓':'まど','廊下':'ろうか','教室':'きょうしつ','丈夫':'じょうぶ','通学路':'つうがくろ','下校':'げこう','建物':'たてもの','出口':'でぐち','通報':'つうほう','準備':'じゅんび','計画':'けいかく','理由':'りゆう','説明':'せつめい','資料':'しりょう','比較':'ひかく','地形':'ちけい','凡例':'はんれい','指定':'してい','緊急':'きんきゅう','避難場所':'ひなんばしょ','避難所':'ひなんじょ','飲料水':'いんりょうすい','非常食':'ひじょうしょく','持ち出し品':'もちだしひん','浸水':'しんすい','噴火':'ふんか','火山灰':'かざんばい','断層':'だんそう','地層':'ちそう','地震波':'じしんは','斜面':'しゃめん','浸透':'しんとう','震度':'しんど','規模':'きぼ','発生':'はっせい','自然':'しぜん','観察':'かんさつ','模式図':'もしきず','学習':'がくしゅう','記録':'きろく','復習':'ふくしゅう','練習':'れんしゅう','選択':'せんたく','設定':'せってい','読み上げ':'よみあげ','標準':'ひょうじゅん','発展':'はってん','表示':'ひょうじ','保存':'ほぞん','出典':'しゅってん','印刷':'いんさつ','家庭':'かてい','理科':'りか','社会':'しゃかい','算数':'さんすう','総合':'そうごう','特別活動':'とくべつかつどう','命':'いのち','学校':'がっこう','先生':'せんせい','場所':'ばしょ','頭':'あたま','体':'からだ','地面':'じめん','強い':'つよい','近く':'ちかく','広い':'ひろい','大人':'おとな','家族':'かぞく','時間':'じかん','全員':'ぜんいん','周囲':'しゅうい','相談':'そうだん','再挑戦':'さいちょうせん','振り返り':'ふりかえり','年生':'ねんせい','始める':'はじめる','次':'つぎ','選ぶ':'えらぶ','部屋':'へや','火事':'かじ','帰り道':'かえりみち','押す':'おす','危ない':'あぶない','学習済み':'がくしゅうずみ','進み具合':'すすみぐあい','理由':'りゆう'};return text.split(new RegExp('('+Object.keys(readings).sort((a,b)=>b.length-a.length).join('|')+')','g')).map(v=>readings[v]?`<ruby>${esc(v)}<rp>（</rp><rt>${readings[v]}</rt><rp>）</rp></ruby>`:esc(v)).join('');}
function applyNavigationRuby(){if(state.settings.level!=='easy'&&!(route==='review'&&reviewMode==='quiz'&&reviewCurrent()?.grade<=2))return;const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode(node){const p=node.parentElement;if(!p||p.closest('ruby,script,style,textarea,select,option,canvas,[contenteditable],.print-only,.eyebrow,.teacher-only')||!/[一-龯]/.test(node.data))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const node of nodes){const html=rubyText(node.data);if(!html.includes('<ruby>'))continue;const t=document.createElement('template');t.innerHTML=html;node.replaceWith(t.content);}}
function missionText(m,q){const easy=state.settings.level==='easy'&&D.easyMissions[m?.id];const row=easy?.steps?.[q?.id];return {title:easy?.title||m?.title||'',context:easy?.context||m?.context||'',question:row?.[0]||q?.question||'',choices:row?.[1]||{}};}
function speechText(element){const c=element.cloneNode(true);c.querySelectorAll('rt,rp,input,textarea,select,canvas,script,style,[hidden],.reading-tools,.print-only,details:not([open]),[aria-hidden=true]').forEach(x=>x.remove());const choice=/^(answer|research-answer|storm-answer|earth-answer|model-answer|book-answer|map-answer):/;c.querySelectorAll('button').forEach(b=>{if(choice.test(b.dataset.action||'')){b.replaceWith(document.createTextNode('。選択肢：'+b.textContent.trim()+'。'));}else b.remove()});return c.innerText||c.textContent||'';}
function screenReadBar(){return `<div class="reading-tools no-print" role="group" aria-label="読み上げと表示設定">${btn(state.settings.level==='easy'?'標準の表示':'やさしい表示','toggle-easy','',`aria-pressed="${state.settings.level==='easy'}"`)}${btn('画面を読み上げる','read-screen')}${btn('読み上げを止める','stop-speech')}</div>`;}
function readScreen(){if(route==='review'&&reviewMode==='quiz'){const q=reviewCurrent(),r=reviewRun;if(q)speak([q.context,q.prompt,...q.options,r.hint?q.hint:'',r.pick!==null?(r.pick===q.correct||r.revealed?q.reason:q.hint):''].filter(Boolean).join('。'));return;}if(route==='timeline'){speak(['マイ・タイムライン。基本カードと必要な発展カードを選んで配置します。レベル4までに危険な場所から避難。レベル5を待たない。',...D.stages.map(s=>s.name+'。'+s.description+'。'+D.actions.filter(a=>state.timeline[a.id]===s.id).map(a=>a.label).join('。')),'未配置カード。'+D.actions.filter(a=>!state.timeline[a.id]).map(a=>a.label).join('。')].join('。'));return;}if(route==='home'){const p=learningPaths.find(x=>x.id===state.settings.learningPath);speak(['学び方を選べます。学年、目的、復習、家庭で実践、探究、先生向けの六つの入り口があります。','学年を選ぶとおすすめの学習が表示されます。',...(p?[p.label,p.name,p.desc,...p.steps.map((s,i)=>(i+1)+'。'+s[0]+'。'+(E.courseStatus(state,D,s).done?'確認済み。':'')+s[2])]:['小学一年生から六年生、中学生、家族、先生から選べます。']), '学年別の復習問題と、災害の種類から学ぶ入口もあります。','おうち防災ミッションで家族と実践する活動も選べます。','防災探究ラボで資料を選び、説明をまとめることもできます。','先生は授業パッケージを使えます。','好きな教材からも選べます。',...homePurposes.map(g=>[g.title,g.desc,...g.items.map(([name,,desc])=>name+'。'+desc)].join('。'))].join('。'));return;}if(route==='mission'&&mission){const q=mission.steps[step],t=missionText(mission,q),c=q.choices.find(x=>x.id===answer);speak([t.title,step===0?t.context:'',t.question,...q.choices.map(x=>t.choices[x.id]||x.text),c?.reason||'',c?q.principle:''].filter(Boolean).join('。'));return;}if(route==='lab'&&labTab==='book'&&bookId){const q=D.encyclopedia.find(x=>x.id===bookId);if(q){speak([q.title,state.settings.level==='easy'?q.easy:q.standard,q.action,q.condition,q.question,...q.options,bookAnswer===null?'':q.reason].join('。'));return;}}const text=speechText(main).trim().replace(/\s+/g,' ');if(text)speak(text);}

function downloadJson(text,name){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function saveReplacement(next){try{if(!E.save(localStorage,next)){status.textContent='端末に保存できません。元の学習記録は変更していません。';return false}}catch{status.textContent='端末に保存できません。元の学習記録は変更していません。';return false}state=next;locked=false;loaded={state,error:null};status.textContent='';return true;}
const homePurposes=[
 {
  "id": "protect",
  "label": "命を守る",
  "title": "危険に気づき、身を守りたい",
  "desc": "絵や場面を見て、自分ならどうするか考えよう。",
  "subject": "生活・特別活動",
  "media": "room",
  "items": [
   [
    "防災探偵",
    "lab:discovery",
    "絵から危険を見つける"
   ],
   [
    "防災ミッション",
    "nav:mission",
    "地震・火災・大雨での行動を選ぶ"
   ],
   [
    "防災図鑑",
    "lab:book",
    "7種類の災害を知る"
   ]
  ]
 },
 {
  "id": "rain",
  "label": "雨・台風",
  "title": "台風や大雨を調べたい",
  "desc": "雨量と川の水位、台風の変化を読み取ろう。",
  "subject": "5年理科・算数",
  "media": "road",
  "items": [
   [
    "台風接近シミュレーター",
    "lab:storm",
    "6つの時点で行動を考える"
   ],
   [
    "豪雨研究室",
    "lab:research",
    "雨量と水位のグラフを比べる"
   ],
   [
    "教科をつなぐ探究",
    "nav:inquiry",
    "5教科の課題に挑戦"
   ]
  ]
 },
 {
  "id": "earth",
  "label": "大地の変化",
  "title": "地震・津波・火山を学びたい",
  "desc": "自然現象が起こる仕組みと土地の変化を観察しよう。",
  "subject": "6年理科・中学",
  "media": "geo-fault",
  "items": [
   [
    "自然現象の仕組み",
    "lab:mechanism",
    "4テーマの模式図を観察"
   ],
   [
    "大地の変化研究室",
    "lab:earth",
    "12の資料比較課題"
   ]
  ]
 },
 {
  "id": "town",
  "label": "まちの防災",
  "title": "自分の住む地域を調べたい",
  "desc": "地形や地図から、避難先や地域の備えを考えよう。",
  "subject": "社会・総合",
  "media": "town",
  "items": [
   [
    "防災マップ",
    "lab:map",
    "架空の町で避難先を考える"
   ],
   [
    "地域防災探究",
    "lab:region",
    "公式地図・47都道府県の資料"
   ]
  ]
 },
 {
  "id": "plan",
  "label": "避難計画・備え",
  "title": "家族と防災の計画を作りたい",
  "desc": "いつ行動するか、何を備えるかを家族と考えよう。",
  "subject": "総合・家庭科",
  "media": "geo-coast",
  "items": [
   [
    "マイ・タイムライン",
    "nav:timeline",
    "大雨の行動カードを並べる"
   ],
   [
    "備蓄研究室",
    "lab:stock",
    "水の備蓄量を計算"
   ],
   [
    "家族の防災会議",
    "lab:family",
    "備えのチェックと家庭計画"
   ]
  ]
 },
 {
  "id": "teach",
  "label": "先生・保護者",
  "title": "授業や家庭学習で使いたい",
  "desc": "授業の準備や、みんなで考える活動に使おう。",
  "subject": "教員・保護者向け",
  "media": "school",
  "items": [
   [
    "授業コース・印刷教材",
    "lab:lesson",
    "45分の授業案とワークシート"
   ],
   [
    "電子黒板・授業モード",
    "lab:class",
    "場面を提示して話し合う"
   ],
   [
    "使い方・学習記録・設定",
    "nav:guide",
    "出典、保存、表示設定"
   ]
  ]
 }
];
let homePathOpen=false;


/* RC16 review is tab-local only, independent of the persistent learning history. */
let reviewMode='menu',reviewRun=null,reviewTopicGrade=null;
function reviewGrade(){const match=/^grade([1-6])$/.exec(state.settings.learningPath||'');return match?match[1]:null;}
function reviewHome(){const g=reviewGrade();return `<section class="review-home panel" aria-labelledby="review-home-title"><p class="eyebrow">復習・自由学習</p><h2 id="review-home-title">もう少し 学んでみよう</h2>${reviewCurrent()?`<div class="review-resume-home">${btn('このタブの復習をつづける','review-open-resume','primary')}</div>`:''}<div class="review-home-grid">${btn(`<img src="assets/room.webp" alt="" loading="lazy" width="883" height="440"><span><strong>${g?g+'年生の 復習6問':'学年別の 復習問題'}</strong><small>ヒントと解説で、学んだことを確かめよう。</small></span><b aria-hidden="true">›</b>`,g?'review-start:grade:'+g:'review-menu','review-entry')}${btn('<img src="assets/town.webp" alt="" loading="lazy" width="883" height="440"><span><strong>災害の種類から学ぶ</strong><small>8つのテーマから、知りたいことを選ぼう。</small></span><b aria-hidden="true">›</b>','review-topics','review-entry')}</div><div class="review-grade-theme-entry">${btn('学年とテーマをえらんで 復習する','review-grade-themes','review-grade-theme-cta')}</div><p class="muted">復習はこのタブ内だけの記録。学年別の学習済み記録は変わりません。</p></section>`;}
function reviewGradeThemePanel(){const g=reviewTopicGrade||reviewGrade(),rows=g?E.reviewGradeTopics(D,g):[];return `<section class="panel review-grade-theme-panel" aria-labelledby="review-grade-theme-title"><p class="eyebrow">学年 × テーマ</p><h2 id="review-grade-theme-title" tabindex="-1">知りたいテーマだけ 復習しよう</h2><p>学年を選んでから、絵と説明でテーマを見つけよう。単元名がわからなくても大丈夫。前の学年の復習や先取りも自由にできます。</p><div class="review-theme-grades" role="group" aria-label="復習する学年">${Array.from({length:6},(_,i)=>btn((i+1)+'年生','review-theme-grade:'+(i+1),'review-theme-grade',`aria-pressed="${g===String(i+1)}"`)).join('')}</div><div id="review-grade-topic-list" aria-live="polite">${g?`<h3>${esc(g)}年生向けのテーマ</h3><div class="review-grade-topic-grid">${rows.map(({topic:t,count})=>btn(`<img src="assets/${esc(t.media)}.webp" alt="" width="883" height="440" loading="lazy"><span><strong>${esc(t.title)}</strong><small>${esc(t.desc)}</small><b>${count}問を復習する ›</b></span>`,'review-start:grade-topic:'+g+'~'+t.id,'review-grade-topic-card')).join('')}</div>`:'<p>まず学年をえらんでね。絵付きのテーマが出てくるよ。</p>'}</div><p class="muted">この教材にある復習問題から選んでいます。学校の必修単元や今の授業進度を示すものではありません。学年の選択・学習記録は変更しません。</p></section>`;}
function reviewMenu(){const g=reviewGrade(),available=D.reviewTopics;return `<section class="review-head"><p class="eyebrow">学習の振り返り / 追加問題36問</p><h1>ぼうさい 復習ひろば</h1><p>学年や災害から選び、理由を考えよう。学年はおすすめの目安。何年生の問題も選べます。</p>${reviewRun&&reviewRun.index<reviewRun.items.length?btn('このタブの復習を続ける','review-resume','primary'):''}<p class="muted">成績評価ではありません。タブを閉じるか再読み込みすると、この復習の記録は消えます。</p></section><section class="panel review-grade-section"><h2>学年から復習する</h2><div class="review-grades">${Array.from({length:6},(_,i)=>btn(`<span class="review-grade-num">${i+1}</span><strong>${i+1}年生</strong><small>6問${g===String(i+1)?'・おすすめ':''}</small>`,'review-start:grade:'+(i+1),'review-grade',`data-recommended="${g===String(i+1)}"`)).join('')}</div></section>${reviewGradeThemePanel()}<section class="panel review-topic-section"><h2 id="review-topics-title" tabindex="-1">災害・備えのテーマから学ぶ</h2><p>既存の観察・体験・図鑑と、そのテーマの追加復習に進めます。</p><div class="review-topics">${available.map(t=>`<article class="review-topic"><img src="assets/${esc(t.media)}.webp" alt="" loading="lazy" width="883" height="440"><div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p><div class="review-topic-actions">${btn(E.reviewSelection(D,'topic',t.id).length+'問を復習する','review-start:topic:'+t.id,'primary')}${t.learn.map(([name,a])=>btn(esc(name),'review-learn:'+a)).join('')}</div></div></article>`).join('')}</div></section>`;}
function reviewCurrent(){return reviewRun?.items[reviewRun.index];}
function reviewQuiz(){const q=reviewCurrent(),r=reviewRun;if(!q||!r)return reviewMenu();const pick=r.pick,correct=pick===q.correct,canNext=correct||r.revealed;const topic=D.reviewTopics.find(t=>t.id===q.topic);const display=state.settings.level==='easy'||q.grade<=2;
return `<div class="review-quiz"><div class="review-quiz-bar"><div><p class="eyebrow">復習 / ${esc(r.title)}</p><h1 tabindex="-1" id="review-question-title">${display?'もんだい':'問題'} ${r.index+1} / ${r.items.length}</h1></div>${btn('復習ひろばへ','review-menu','review-back')}</div><div class="review-progress" role="progressbar" aria-label="確認した問題数" aria-valuemin="0" aria-valuemax="${r.items.length}" aria-valuenow="${r.index}"><span style="width:${100*r.index/r.items.length}%"></span></div><div class="review-quiz-grid"><section class="panel review-scenario"><img src="assets/${esc(q.media)}.webp" width="883" height="440" alt="" loading="eager"><p class="muted">生成イラスト・学習場面のイメージ</p><span class="review-topic-label">${esc(topic?.title||'復習')}</span><h2>場面を考えよう</h2><p class="review-context">${esc(q.context)}</p></section><section class="panel review-question"><h2>${esc(q.prompt)}</h2><div class="review-options">${q.options.map((option,i)=>btn(`<span class="review-option-letter">${i+1}</span><span>${esc(option)}</span>`,'review-answer:'+i,'review-option',`aria-pressed="${pick===i}" ${pick!==null||r.revealed?'disabled':''}`)).join('')}</div>${pick===null&&!r.revealed?`${btn('ヒントを見る','review-hint','review-secondary')}${r.hint?`<p class="review-hint" role="status">${esc(q.hint)}</p>`:''}`:`<div class="review-feedback" data-correct="${canNext}" role="status" tabindex="-1"><h3>${canNext?'理由を 確かめよう':'もう一度 考えよう'}</h3>${canNext?`<p><strong>${esc(q.options[q.correct])}</strong></p><p>${esc(q.reason)}</p>${btn(r.index===r.items.length-1?'振り返りを見る':'次の問題へ','review-next','primary')}`:`<p>${esc(q.hint)}</p><div class="flex">${btn('もう一度考える','review-retry','primary')}${btn('答えと解説を見る','review-reveal')}</div>`}</div>`}${sources(q.sourceIds)}</section></div><p class="muted">架空の場面・資料で考える教材です。実際の安全を判定・予測するものではありません。</p></div>`;}
function reviewResult(){const r=reviewRun;if(!r)return reviewMenu();const missed=E.reviewNeedsRevisit(r.items,r.first),items=r.items.filter(q=>missed.includes(q.id));return `<section class="panel review-result"><p class="eyebrow">復習 / ${esc(r.title)}</p><h1>解説を 確かめられたね</h1><div class="review-result-count"><strong>${r.items.length} / ${r.items.length}</strong><span>解説を確認</span></div><p>大切なのは、行動や資料の理由を考えられること。実際の安全や成績を保証する結果ではありません。</p>${items.length?`<h2>もう一度 確かめたい問題（${items.length}問）</h2><div class="review-revisit-list">${items.map(q=>`<article><strong>${esc(q.prompt)}</strong><p>${esc(q.reason)}</p></article>`).join('')}</div>${btn('この問題をもう一度考える','review-missed','primary')}`:'<p>この回の全問題で最初の選択を確認できました。何度でも復習できます。</p>'}<div class="flex">${btn('同じテーマを最初から','review-restart')}${btn('別の復習を選ぶ','review-menu')}${btn('ホームへ','nav:home')}</div></section>`;}
function reviewView(){return reviewMode==='quiz'?reviewQuiz():reviewMode==='result'?reviewResult():reviewMenu();}
function beginReview(kind,id,subset=null){const all=E.reviewSelection(D,kind,id);if(!all.length)return false;const items=subset?all.filter(q=>subset.includes(q.id)):all;if(!items.length)return false;const topic=D.reviewTopics.find(t=>t.id===all[0].topic),title=kind==='grade'?id+'年生':kind==='grade-topic'?id.split('~')[0]+'年生・'+topic.title:topic.title;reviewRun={kind,id,title,items,index:0,first:Object.create(null),pick:null,revealed:false,hint:false};reviewMode='quiz';return true;}
function reviewAction(key,v){if(!key.startsWith('review-'))return false;
 if(key==='review-open-resume'){if(reviewCurrent()){reviewMode='quiz';nav('review');}else{reviewMode='menu';nav('review');}return true;}
 if(key==='review-menu'||key==='review-topics'){reviewMode='menu';nav('review');if(key==='review-topics'){if(navigationFrame){cancelAnimationFrame(navigationFrame);navigationFrame=0;}const title=main.querySelector('#review-topics-title');title?.focus({preventScroll:true});title?.scrollIntoView({block:'start',behavior:'instant'});}return true;}
 if(key==='review-grade-themes'){reviewTopicGrade=reviewGrade();reviewMode='menu';nav('review');if(navigationFrame){cancelAnimationFrame(navigationFrame);navigationFrame=0;}const heading=main.querySelector('#review-grade-theme-title');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:'instant'});return true;}
 if(key==='review-theme-grade'){if(route!=='review'||reviewMode!=='menu'||!/^[1-6]$/.test(v))return true;reviewTopicGrade=v;render();main.querySelector('[data-action="review-theme-grade:'+v+'"]')?.focus({preventScroll:true});return true;}
 if(key==='review-start'){const [kind,id,...rest]=v.split(':');if(!rest.length&&beginReview(kind,id))nav('review');return true;}
 if(key==='review-model'){if(D.mechanisms.some(m=>m.id===v)){action('lab:mechanism');action('model-open:'+v);focusPageTop();}return true;}
 if(key==='review-learn'){if(route==='review'&&D.reviewTopics.some(t=>t.learn.some(x=>x[1]===v))){action(v);focusPageTop();}return true;}
 if(route!=='review'||!reviewRun)return true;
 const r=reviewRun,q=reviewCurrent();let focus='';
 if(key==='review-resume'){reviewMode=q?'quiz':'result';}
 else if(key==='review-restart'){if(!beginReview(r.kind,r.id))return true;}
 else if(key==='review-missed'){if(reviewMode!=='result'||!beginReview(r.kind,r.id,E.reviewNeedsRevisit(r.items,r.first)))return true;}
 else{if(reviewMode!=='quiz'||!q)return true;switch(key){
 case'review-hint':if(r.pick===null)r.hint=true;focus='.review-hint';break;
 case'review-answer':{const i=Number(v);if(!/^\d+$/.test(v)||!Number.isInteger(i)||i<0||i>=q.options.length||r.pick!==null||r.revealed)return true;if(!Object.hasOwn(r.first,q.id))r.first[q.id]=i;r.pick=i;focus='.review-feedback';break;}
 case'review-retry':if(r.pick===null||r.pick===q.correct||r.revealed)return true;r.pick=null;r.hint=true;focus='.review-option';break;
 case'review-reveal':if(r.pick===null||r.pick===q.correct)return true;r.revealed=true;focus='.review-feedback';break;
 case'review-next':if(r.pick!==q.correct&&!r.revealed)return true;r.index++;r.pick=null;r.revealed=false;r.hint=false;if(r.index===r.items.length)reviewMode='result';else focus='#review-question-title';break;
 default:return true;
 }}
 render();if(focus){const el=main.querySelector(focus);if(el){if(el.tagName!=='BUTTON')el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:'instant'});}}else focusPageTop();return true;
}

/* RC18: family discussion missions, deliberately tab-local. */
let practiceMode='menu',practiceIndex=0,practiceRecord=Object.create(null);
const practiceTasks=E.FAMILY_PRACTICE_TASKS;
const practiceStatusLabels={discussed:'話し合った',later:'これから相談',pending:'まだ選んでいない'};
function practiceHome(){const o=E.familyPracticeOverview(practiceRecord,D);return `<section class="practice-home panel" aria-labelledby="practice-home-title"><div><p class="eyebrow">家庭で実践 / 家族といっしょに</p><h2 id="practice-home-title">おうち防災ミッション</h2><p>5つの活動から選んで、家族と実際の備えを考えよう。話し合ったことと次に相談することを印刷できます。</p>${btn(o.discussed+o.later?'このタブの活動を続ける':'家族とミッションをえらぶ','practice-open','primary practice-open')}</div><img src="assets/room.webp" alt="家の中の備えを考える架空のイラスト" width="883" height="440" loading="lazy"></section>`;}
function practiceRows(){return E.familyPracticeOverview(practiceRecord,D);}
function practiceMenu(){const o=practiceRows();return `<section class="practice-header panel"><p class="eyebrow">家庭で実践 / 平常時の学習</p><h1 id="practice-title" tabindex="-1">おうち防災ミッション</h1><p>家族とできる活動をえらぼう。順番は自由。子どもだけで危険な作業や現地確認をしないでね。</p><p class="practice-privacy">このタブだけに話し合いの状態を保持します。再読み込みで消えます。個人情報の入力・外部送信はなく、既存の学習記録や備えチェックは変えません。</p><div class="practice-counts" aria-live="polite"><span>話し合った <strong>${o.discussed}</strong></span><span>これから相談 <strong>${o.later}</strong></span><span>未選択 <strong>${o.pending}</strong></span></div></section><div class="practice-grid">${practiceTasks.map((t,i)=>btn(`<img src="assets/${esc(t.media)}.webp" alt="" width="883" height="440" loading="lazy"><span><small>ミッション ${i+1}・${esc(practiceStatusLabels[o.rows[i].status])}</small><strong>${esc(t.title)}</strong><span>${esc(t.goal)}</span><b>この活動を開く ›</b></span>`,'practice-step:'+i,'practice-card')).join('')}</div><div class="flex practice-footer">${btn('話し合いシートを見る','practice-summary','primary')}${btn('ホームへ','nav:home')}${btn('このタブの記録を消す','practice-reset')}</div>`;}
function practiceStep(){const t=practiceTasks[practiceIndex],row=practiceRows().rows[practiceIndex];return `<section class="practice-header panel"><p class="eyebrow">おうち防災 / ミッション ${practiceIndex+1} / ${practiceTasks.length}</p><h1 id="practice-title" tabindex="-1">${esc(t.title)}</h1><p>${esc(t.goal)}</p>${btn('活動一覧へ','practice-menu')}</section><div class="practice-step-grid"><figure class="panel practice-image"><img src="assets/${esc(t.media)}.webp" alt="" width="883" height="440"><figcaption>生成イラスト・架空の学習場面</figcaption></figure><section class="panel practice-task"><h2>家族と話すこと</h2><ul>${row.checks.map(c=>`<li>${esc(c.label)}</li>`).join('')}</ul><p>${esc(t.talk)}</p>${btn(esc(t.link[0]),'practice-resource','practice-resource')}<p class="muted">参考教材を開くことは、この活動の完了ではありません。参考教材で操作した場合は、その教材の通常の記録が使われます。</p>${sources(t.sources)}</section></div><section class="panel practice-mark"><h2>いまの話し合いの状態</h2><p>どちらでも選べます。まだ準備が終わっていない場合は、これから相談にしよう。安全認定ではありません。</p><div class="practice-status-choices" role="group" aria-label="話し合いの状態">${btn('✓ 話し合った','practice-mark:discussed','',`aria-pressed="${row.status==='discussed'}"`)}${btn('これから相談する','practice-mark:later','',`aria-pressed="${row.status==='later'}"`)}${btn('選択を取り消す','practice-mark:pending','',`aria-pressed="${row.status==='pending'}"`)}</div><p class="practice-current" role="status">${esc(practiceStatusLabels[row.status])}</p><div class="flex">${practiceIndex>0?btn('前の活動へ','practice-step:'+(practiceIndex-1)):''}${btn(practiceIndex===practiceTasks.length-1?'話し合いシートを見る':'次の活動へ',practiceIndex===practiceTasks.length-1?'practice-summary':'practice-step:'+(practiceIndex+1),'primary')}${btn('活動一覧へ','practice-menu')}</div></section>`;}
function practiceSummary(){const o=practiceRows();return `<section class="panel practice-summary"><p class="eyebrow">まなびたね / 家庭で実践</p><h1 id="practice-title" tabindex="-1">家族の防災 話し合いシート</h1><p>話し合ったこと ${o.discussed}件 ／ これから相談 ${o.later}件 ／ 未選択 ${o.pending}件</p><p class="practice-sheet-warning">平常時に家族で考えるための記録です。実際の安全・備蓄の十分さ・避難先の安全を保証しません。災害時は自治体・学校・気象庁などの情報と周囲の状況を確認してください。</p><div class="practice-summary-rows">${practiceTasks.map((t,i)=>`<article class="practice-summary-row" data-state="${o.rows[i].status}"><div><h2>${i+1}. ${esc(t.title)}</h2><p>${esc(t.goal)}</p><p class="practice-sheet-state">${esc(practiceStatusLabels[o.rows[i].status])}</p></div>${btn('この活動を見直す','practice-step:'+i,'no-print practice-edit')}</article>`).join('')}</div><h2>次に家族と確認すること</h2><p>${o.discussed===practiceTasks.length?'すべてのテーマを話し合いました。備えは定期的に見直そう。':esc(practiceTasks.filter((t,i)=>o.rows[i].status!=='discussed').map(t=>t.title).join(' ／ '))}</p><div class="practice-writing-line" aria-hidden="true"></div><div class="practice-writing-line" aria-hidden="true"></div><p class="practice-source-note">参照：消防庁（家具の転倒防止）、農林水産省（家庭備蓄）、防災情報のページ、国土地理院・国土交通省（ハザードマップ）。各活動の出典から公式資料を確認してください。個人情報の記入・共有は不要です。</p><div class="flex no-print">${btn('話し合いシートを印刷・PDF保存','practice-print','primary')}${btn('活動一覧へ','practice-menu')}${btn('ホームへ','nav:home')}</div></section>`;}
function practiceView(){return practiceMode==='step'?practiceStep():practiceMode==='summary'?practiceSummary():practiceMenu();}
function practiceAction(key,v){if(!key.startsWith('practice-'))return false;
 if(key==='practice-open'){practiceMode='menu';nav('practice');return true;}
 if(route!=='practice')return true;
 if(key==='practice-resource'){if(practiceMode==='step')action(practiceTasks[practiceIndex].link[1]);return true;}
 if(key==='practice-print'){if(practiceMode==='summary')window.print();return true;}
 if(key==='practice-reset'){if(!confirm('このタブの話し合い状態を消去しますか？ 既存の学習記録と備えチェックは変わりません。'))return true;practiceRecord=Object.create(null);practiceMode='menu';}
 else if(key==='practice-menu'){practiceMode='menu';}
 else if(key==='practice-summary'){practiceMode='summary';}
 else if(key==='practice-step'){if(!/^[0-4]$/.test(v)||!practiceTasks[Number(v)])return true;practiceIndex=Number(v);practiceMode='step';}
 else if(key==='practice-mark'){if(practiceMode!=='step'||!['discussed','later','pending'].includes(v))return true;const id=practiceTasks[practiceIndex].id;if(v==='pending')delete practiceRecord[id];else practiceRecord[id]=v;render();main.querySelector('[data-action="practice-mark:'+v+'"]')?.focus({preventScroll:true});return true;}
 else return true;
 render();focusPageTop();return true;
}

/* RC19: evidence workshop; tab-local selections, no free-text personal data. */
let projectMode='menu',projectId=null,projectStepIndex=0,projectRecords=Object.create(null),projectExamples=Object.create(null);
const projects=E.INQUIRY_PROJECTS;
function currentProject(){return projects.find(p=>p.id===projectId);}
function projectRecord(p){return projectRecords[p.id]||{};}
function projectResult(p){return E.inquiryProjectSummary(p,projectRecord(p));}
function projectHome(){return `<section class="project-home panel" aria-labelledby="project-home-title"><div><p class="eyebrow">教科をつなぐ / 探究・発表</p><h2 id="project-home-title">防災探究ラボ</h2><p>3つの研究テーマから、資料を読み、根拠を選び、自分の考えをまとめよう。</p>${btn('研究テーマをえらぶ','project-open','primary project-open')}</div><img src="assets/road.webp" alt="架空の町の雨の学習場面" width="883" height="440" loading="lazy"></section>`;}
function projectMenu(){return `<section class="panel project-head"><p class="eyebrow">理科・社会・算数・国語・総合・家庭科</p><h1 id="project-title" tabindex="-1">防災探究ラボ</h1><p>資料を観察する → 数や条件を比べる → 根拠で説明する → 生活につなげる。自分の関心から選ぼう。</p><p class="project-note">学年は目安。架空の資料は実際の予測・避難判断には使えません。根拠の選択はこのタブだけに保持し、再読み込みで消えます。既存の学習記録に加えません。</p></section><div class="project-list">${projects.map(p=>{const n=projectResult(p).selectedSteps;return btn(`<img src="assets/${esc(p.media)}.webp" alt="" width="883" height="440" loading="lazy"><span><small>${esc(p.grade)} ｜ ${esc(p.subjects)}</small><strong>${esc(p.title)}</strong><span>${esc(p.goal)}</span><b>${n?n+' / 4 の活動で資料を選択・つづきへ':'研究をはじめる'} ›</b></span>`,'project-start:'+p.id,'project-card');}).join('')}</div><div class="flex project-footer">${btn('従来の豪雨探究5問へ','nav:inquiry')}${btn('ホームへ','nav:home')}</div>`;}
function projectStep(){const p=currentProject(),s=p.steps[projectStepIndex],result=projectResult(p),row=result.rows[projectStepIndex],seen=!!projectExamples[p.id]?.[projectStepIndex];return `<section class="panel project-head"><p class="eyebrow">探究 / ${esc(p.title)}</p><h1 id="project-title" tabindex="-1">${projectStepIndex+1} / 4　${esc(s.title)}</h1><p>${esc(s.subject)} ｜ 資料を選んだ活動 ${result.selectedSteps} / 4</p><div class="project-stepper" role="group" aria-label="研究の活動">${p.steps.map((step,i)=>btn(`${i+1}. ${esc(step.title)}`,'project-step:'+i,'project-step-button',`aria-pressed="${i===projectStepIndex}"`)).join('')}</div></section><div class="project-work-grid"><section class="panel project-material"><img src="assets/${esc(p.media)}.webp" alt="" width="883" height="440"><p class="muted">生成イラスト・架空の学習場面</p><h2>調べたいこと</h2><p>${esc(s.prompt)}</p>${btn(esc(s.link[0]),'project-resource','project-resource')}${sources(s.sources)}</section><section class="panel project-evidence"><h2>説明に使う資料を選ぼう</h2><p>使いたい根拠を1枚以上選べます。正答数や安全を評価するものではありません。</p><div class="project-evidence-grid">${s.cards.map(([id,label])=>{const chosen=row.cards.some(c=>c[0]===id);return btn(`<span class="project-check" aria-hidden="true">${chosen?'✓':'□'}</span><span>${esc(label)}</span>`,'project-evidence:'+id,'project-evidence-card',`aria-pressed="${chosen}"`);}).join('')}</div><p class="project-selected" role="status">${row.cards.length}枚を選択中</p>${btn(seen?'説明例を閉じる':'考え方・説明の例を見る','project-example','project-example',`aria-expanded="${seen}"`)}${seen?`<div class="project-example-box"><strong>説明の例（唯一の答えではありません）</strong><p>${esc(s.example)}</p></div>`:''}<p>選んだ根拠を使って、わかったことやまだ調べたいことを自分の言葉で説明してみよう。</p></section></div><div class="flex project-footer">${projectStepIndex>0?btn('前の活動へ','project-step:'+(projectStepIndex-1)):''}${btn(projectStepIndex===3?'研究シートを見る':'次の活動へ',projectStepIndex===3?'project-summary':'project-step:'+(projectStepIndex+1),'primary')}${projectStepIndex<3?btn('研究シートを見る','project-summary','project-sheet-link'):''}${btn('テーマ一覧へ','project-menu')}</div>`;}
function projectSummary(){const p=currentProject(),result=projectResult(p);return `<section class="panel project-sheet"><p class="eyebrow">まなびたね / 教科横断探究</p><h1 id="project-title" tabindex="-1">${esc(p.title)}</h1><p>${esc(p.subjects)} ｜ 選んだ根拠を使って説明しよう（資料選択 ${result.selectedSteps} / 4）</p><p class="project-sheet-warning">学習用の架空の資料・モデルです。実際の災害の予測、避難先の安全、備蓄の十分さを保証しません。個人情報は書かず、家族や先生と公式情報を確認しよう。</p>${p.steps.map((s,i)=>`<article class="project-sheet-row"><h2>${i+1}. ${esc(s.title)} <small>${esc(s.subject)}</small></h2><p>${esc(s.prompt)}</p><p class="project-sheet-evidence"><b>選んだ資料：</b>${result.rows[i].cards.length?esc(result.rows[i].cards.map(c=>c[1]).join(' ／ ')):'未選択（紙の上で考えてもよい）'}</p><div class="project-line"></div>${btn('資料を選び直す','project-step:'+i,'no-print project-edit')}</article>`).join('')}<h2>自分の考え・次に調べること</h2><div class="project-line"></div><div class="project-line"></div><p class="project-sheet-source">出典：${esc([...new Set(p.steps.flatMap(s=>s.sources))].map(id=>D.sources[id].name).join(' ／ '))}。各活動に公式資料へのリンクと確認日を掲載。</p><div class="flex no-print">${btn('研究シートを印刷・PDF保存','project-print','primary')}${btn('テーマ一覧へ','project-menu')}${btn('このテーマの記録を消す','project-reset')}</div></section>`;}
function projectView(){return projectMode==='step'&&currentProject()?projectStep():projectMode==='summary'&&currentProject()?projectSummary():projectMenu();}
function projectAction(key,v){if(!key.startsWith('project-'))return false;
 if(key==='project-open'){projectMode='menu';nav('project');return true;}
 if(route!=='project')return true;
 const p=currentProject();
 if(key==='project-menu'){projectMode='menu';}
 else if(key==='project-start'){const next=projects.find(x=>x.id===v);if(!next)return true;projectId=next.id;const first=projectResult(next).rows.findIndex(r=>!r.cards.length);projectStepIndex=first<0?0:first;projectMode='step';}
 else if(!p)return true;
 else if(key==='project-step'){if(!/^[0-3]$/.test(v)||!p.steps[Number(v)])return true;projectStepIndex=Number(v);projectMode='step';}
 else if(key==='project-summary'){projectMode='summary';}
 else if(key==='project-print'){if(projectMode==='summary')window.print();return true;}
 else if(key==='project-reset'){if(!confirm('このテーマの資料選択を消去しますか？ 他の記録は変わりません。'))return true;delete projectRecords[p.id];delete projectExamples[p.id];projectStepIndex=0;projectMode='step';}
 else if(key==='project-resource'){if(projectMode==='step')action(p.steps[projectStepIndex].link[1]);return true;}
 else if(key==='project-evidence'){if(projectMode!=='step'||!p.steps[projectStepIndex].cards.some(c=>c[0]===v))return true;const record=projectRecords[p.id]||=Object.create(null),old=record[projectStepIndex]||[];record[projectStepIndex]=old.includes(v)?old.filter(x=>x!==v):[...old,v];render();main.querySelector('[data-action="project-evidence:'+v+'"]')?.focus({preventScroll:true});return true;}
 else if(key==='project-example'){if(projectMode!=='step')return true;const examples=projectExamples[p.id]||=Object.create(null);examples[projectStepIndex]=!examples[projectStepIndex];render();main.querySelector('[data-action=project-example]')?.focus({preventScroll:true});return true;}
 else return true;
 render();focusPageTop();return true;
}

/* RC20: reusable teacher lesson kit. Session checks are separate from learner data. */
let kitMode='menu',kitLessonId=null,kitGrade='all',kitTopic='all',kitRecords=Object.create(null),kitLinkOpen=false;
function kitLesson(){return D.lessons.find(l=>l.id===kitLessonId);}
function kitOverview(l){return E.teacherKitOverview(kitRecords[l.id]);}
function kitMenu(){const list=E.filterLessons(D.lessons,kitGrade,kitTopic);return `<section class="panel kit-head teacher-only"><p class="eyebrow">先生用 / 45分の授業準備</p><h1 id="kit-title" tabindex="-1">防災授業パッケージ</h1><p>学年・題材から授業を選び、指導案・投影・ワーク・振り返りをまとめて準備できます。学年は目安です。</p><p class="kit-note">専門家レビュー前の教材です。学校の安全計画・自治体の資料・児童の実態を優先し、先生が内容を確認してから使用してください。</p><div class="kit-filters"><strong>学年</strong><div class="kit-filter-grid" role="group" aria-label="授業の対象学年">${lessonGrades.map(([id,t])=>btn(esc(t),'kit-grade:'+id,'kit-filter',`aria-pressed="${id===kitGrade}"`)).join('')}</div><strong>題材</strong><div class="kit-topic-grid" role="group" aria-label="授業の題材">${lessonTopics.map(([id,t])=>btn(esc(t),'kit-topic:'+id,'kit-filter',`aria-pressed="${id===kitTopic}"`)).join('')}</div><p role="status">${list.length} / ${D.lessons.length}件の授業パッケージ</p></div></section><div class="kit-catalog teacher-only">${list.map(l=>{const o=kitOverview(l);return btn(`<img src="assets/${E.LESSON_META[l.id]?.media||'town'}.webp" alt="" width="883" height="440" loading="lazy"><span><small>${esc(l.grade)} ｜ ${esc(l.subject)}</small><strong>${esc(l.title)}</strong><span>${esc(l.goal)}</span><b>45分・${o.checked?'確認 '+o.checked+' / '+o.total:'授業を準備する'} ›</b></span>`,'kit-select:'+l.id,'kit-card');}).join('')||'<p class="panel kit-empty">この条件に合う授業はまだ収録していません。絞り込みを解除して選べます。</p>'}</div><div class="flex kit-footer">${btn('絞り込みを解除','kit-filter-reset')}${btn('従来の授業案一覧へ','lab:lesson')}${btn('ホームへ','nav:home')}</div>`;}
function kitChecks(l){const o=kitOverview(l);return `<div class="kit-check-groups">${o.groups.map(g=>`<section class="panel kit-check-group"><h3>${esc(g.title)}</h3><div class="kit-check-list">${g.items.map(item=>btn(`<span aria-hidden="true">${item.checked?'✓':'□'}</span><span>${esc(item.label)}</span>`,'kit-check:'+item.id,'kit-check',`aria-pressed="${item.checked}"`)).join('')}</div></section>`).join('')}</div>`;}
function kitDetail(l){const o=kitOverview(l);return `<section class="panel kit-head teacher-only"><p class="eyebrow">${esc(l.grade)} / ${esc(l.subject)} / 45分</p><h1 id="kit-title" tabindex="-1">${esc(l.title)}</h1><p><b>単元・関連：</b>${esc(l.unit)}</p><p><b>ねらい：</b>${esc(l.goal)}</p><p><b>学習問題：</b>${esc(l.question)}</p><div class="flex">${btn('授業一覧へ','kit-menu')}${btn('準備・実施シートを見る','kit-sheet','primary')}</div></section><section class="panel kit-resources teacher-only"><h2>授業で使う教材を準備</h2><p>${esc(l.prep)}</p><div class="kit-resource-grid">${[['plan','指導案を開く','45分の展開と指導上の留意点'],['student','児童用ワークを開く','A4/A3・児童用印刷'],['teacher','先生用解答例を開く','解説と見取りの準備']].map(([id,t,d])=>btn(`<strong>${t}</strong><small>${d}</small>`,'kit-resource:'+id,'kit-resource')).join('')}</div><p class="muted">解答例は唯一の答えや成績判定ではありません。児童の名前・評価・成績を入力する機能はありません。</p></section><section class="panel kit-flow teacher-only"><h2>45分の授業を進める</h2><div class="kit-stage-list">${l.stages.map((s,i)=>`<article class="kit-stage"><div class="kit-minute"><small>STEP ${i+1}</small><strong>${s.minutes}分</strong></div><div><h3>${esc(s.title)}</h3><p>${esc(s.activity)}</p><p class="kit-teacher-note">${esc(s.teacher)}</p>${btn(esc(s.label),'kit-stage:'+i,'kit-stage-launch')}</div></article>`).join('')}</div><h3>見取りの例</h3><ul>${l.criteria.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${sources(l.sourceIds)}</section><section class="kit-checks teacher-only"><h2>授業前・中・後の確認</h2><p role="status">確認した項目：${o.checked} / ${o.total}（先生自身の確認用・安全認定ではありません）</p><p class="muted">このタブ内にだけ保持します。再読み込みすると消えます。児童の記録や既存の学習履歴には反映しません。</p>${kitChecks(l)}</section><div class="flex kit-footer teacher-only">${btn('準備・実施シートを見る','kit-sheet','primary')}${btn('家庭での実践教材を開く','kit-followup')}${btn('この授業の確認を消す','kit-reset')}${btn('授業一覧へ','kit-menu')}</div>`;}
function kitSheet(l){const o=kitOverview(l);return `<article class="panel kit-sheet teacher-only"><p class="eyebrow">まなびたね / 先生用・授業準備と実施記録</p><h1 id="kit-title" tabindex="-1">${esc(l.title)}</h1><p>${esc(l.grade)} / ${esc(l.subject)} / 45分</p><p><b>ねらい：</b>${esc(l.goal)}</p><p><b>準備：</b>${esc(l.prep)}</p><p class="kit-sheet-warning">架空の教材・資料は実際の災害予測や避難指示の代わりではありません。学校の防災計画と公式情報を確認し、児童の実態に配慮して利用してください。専門家による独立レビュー前。</p><h2>授業の展開（45分）</h2><table class="kit-sheet-table"><thead><tr><th>時間</th><th>活動</th><th>指導のポイント</th></tr></thead><tbody>${l.stages.map(s=>`<tr><td>${s.minutes}分</td><td><b>${esc(s.title)}</b><br>${esc(s.activity)}</td><td>${esc(s.teacher)}</td></tr>`).join('')}</tbody></table><h2>確認チェック（${o.checked} / ${o.total}）</h2><div class="kit-paper-checks">${o.groups.map(g=>`<section><h3>${esc(g.title)}</h3>${g.items.map(i=>`<p>${i.checked?'✓':'□'} ${esc(i.label)}</p>`).join('')}</section>`).join('')}</div><h2>振り返り・次の授業に向けて</h2><p>根拠を説明できた場面・次に調べること・改善点（児童の個人情報は記載しない）</p><div class="kit-writing"></div><div class="kit-writing"></div><p class="kit-source">参照：${esc(l.sourceIds.map(id=>D.sources[id].name).join(' ／ '))}。詳細のリンクと確認日は指導案に掲載。</p><div class="flex no-print">${btn('A4で印刷・PDF保存','kit-print','primary')}${btn('授業の準備へ戻る','kit-detail')}${btn('授業一覧へ','kit-menu')}</div></article>`;}
function kitView(){const l=kitLesson();return l&&kitMode==='detail'?kitDetail(l):l&&kitMode==='sheet'?kitSheet(l):kitMenu();}
function kitReturnStrip(){const l=kitLesson();if(!kitLinkOpen||!l||['home','teachkit'].includes(route)||route==='lab'&&labTab==='class'&&classProject)return '';return `<aside class="kit-return no-print teacher-only"><span>授業パッケージ：${esc(l.title)}</span><div class="flex">${btn('授業の進行に戻る','kit-return')}${btn('案内を閉じる','kit-dismiss')}</div></aside>`;}
function kitAction(key,v){if(!key.startsWith('kit-'))return false;
 if(key==='kit-open'){kitMode='menu';kitLinkOpen=false;nav('teachkit');return true;}
 if(key==='kit-return'){if(kitLesson()){kitMode='detail';kitLinkOpen=false;nav('teachkit');}return true;}
 if(key==='kit-dismiss'){kitLinkOpen=false;render();return true;}
 if(route!=='teachkit')return true;
 const l=kitLesson();
 if(key==='kit-menu'){kitMode='menu';}
 else if(key==='kit-grade'||key==='kit-topic'||key==='kit-filter-reset'){if(kitMode!=='menu')return true;if(key==='kit-grade'){if(!lessonGrades.some(x=>x[0]===v))return true;kitGrade=v;}else if(key==='kit-topic'){if(!lessonTopics.some(x=>x[0]===v))return true;kitTopic=v;}else{kitGrade='all';kitTopic='all';}render();main.querySelector('[data-action="'+key+(v?':'+v:'')+'"]')?.focus({preventScroll:true});return true;}
 else if(key==='kit-select'){if(!D.lessons.some(x=>x.id===v))return true;kitLessonId=v;kitMode='detail';}
 else if(!l)return true;
 else if(key==='kit-detail'){kitMode='detail';}
 else if(key==='kit-sheet'){kitMode='sheet';}
 else if(key==='kit-print'){if(kitMode==='sheet')window.print();return true;}
 else if(key==='kit-check'){if(kitMode!=='detail'||!E.TEACHER_KIT_CHECKS.some(g=>g.items.some(x=>x[0]===v)))return true;const rec=kitRecords[l.id]||=Object.create(null);if(rec[v])delete rec[v];else rec[v]=true;render();main.querySelector('[data-action="kit-check:'+v+'"]')?.focus({preventScroll:true});return true;}
 else if(key==='kit-reset'){if(!confirm('この授業の確認だけを消しますか？ 児童の学習記録は変わりません。'))return true;delete kitRecords[l.id];kitMode='detail';}
 else if(key==='kit-resource'){if(!['plan','student','teacher'].includes(v))return true;kitLinkOpen=true;action('guide-lesson:'+l.id);if(v!=='plan'){action('worksheet-open');if(v==='teacher')action('worksheet-key');}focusPageTop();return true;}
 else if(key==='kit-stage'){if(!/^\d+$/.test(v)||!l.stages[Number(v)])return true;kitLinkOpen=true;action(l.stages[Number(v)].action);focusPageTop();return true;}
 else if(key==='kit-followup'){kitLinkOpen=true;action('practice-open');return true;}
 else return true;
 render();focusPageTop();return true;
}

/* RC22: six compact entry points; existing grade and purpose routes remain intact. */
function homeShortcuts(){const continuing=!!reviewCurrent();const entries=[['grade','学年から学ぶ','学年別おすすめ'],['purpose','目的から学ぶ','すべての教材'],['review',continuing?'復習をつづける':'復習する',continuing?'このタブの続き':'学年・テーマ'],['practice','家族で実践','備えを考える'],['project','探究する','資料・研究'],['teacher','先生向け','授業準備']];return `<section class="home-shortcuts no-print" aria-labelledby="home-shortcuts-title"><h2 id="home-shortcuts-title">学び方をえらぼう</h2><div class="home-shortcut-grid">${entries.map(([id,label,desc])=>btn(`<strong>${esc(label)}</strong><small>${esc(desc)}</small>`,'home-shortcut:'+id,'home-shortcut',`data-kind="${id}"`)).join('')}</div></section>`;}
function focusHomeSection(id){if(route!=='home')return;const target=main.querySelector(id==='grade'?'#path-title':'#home-goals-title');if(!target)return;if(navigationFrame){cancelAnimationFrame(navigationFrame);navigationFrame=0;}target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}

function home(){
 return `<section class="home-intro"><div><p class="eyebrow">防災ミッション / 学習の入り口</p><h1>学年から、学びをはじめよう</h1><p>おすすめの順番で学ぶことも、好きな教材を選ぶこともできるよ。</p></div><figure class="hero-picture home-picture"><img src="assets/town.webp" alt="${esc(D.sceneMedia.town.alt)}" width="883" height="440" fetchpriority="high"><figcaption>架空の町・生成イラスト</figcaption></figure></section>
 ${homeShortcuts()}
 ${pathPicker()}
 ${reviewHome()}
 ${practiceHome()}
 ${projectHome()}
 <section class="home-goals" id="home-goals" aria-labelledby="home-goals-title"><div class="home-section-heading"><h2 id="home-goals-title" tabindex="-1">好きな教材からえらぶ</h2><p>教材のボタンを押すと、その学習が開きます。</p></div><div class="home-purpose-grid">${homePurposes.map(g=>`<article class="home-purpose-card" data-purpose="${g.id}" aria-labelledby="purpose-${g.id}"><div class="home-purpose-head"><div class="home-purpose-copy"><span class="home-purpose-tag">${esc(g.label)}</span><h3 id="purpose-${g.id}">${esc(g.title)}</h3><p>${esc(g.desc)}</p><small>${esc(g.subject)}</small></div><img src="assets/${g.media}.webp" alt="" width="860" height="428" loading="lazy"></div><div class="home-purpose-links">${g.items.map(([name,action,desc],i)=>`<button class="home-purpose-link${i===0?' home-purpose-first':''}" data-action="home-go:${action}"><span><strong>${esc(name)}</strong><small>${esc(desc)}</small></span><span class="home-go-arrow" aria-hidden="true">›</span></button>`).join('')}</div></article>`).join('')}</div></section>
 <section class="panel home-more"><h2>読みやすさ・学習記録</h2><p>自分に合う表示に変えたり、この端末の学習記録を確認したりできます。</p>${levelButtons()}<div class="flex">${btn('学習記録・出典・使い方','nav:guide')}${btn('先生：授業パッケージを準備','kit-open','kit-open')}</div></section>`;
}
function levelButtons(){return `<div class="flex">${[['easy','やさしく（文字大・図鑑）'],['standard','標準'],['advanced','発展（出典）']].map(([id,label])=>btn(label,'level:'+id,'',`aria-pressed="${state.settings.level===id}"`)).join('')}</div>`;}
function missionList(){const cards=D.missions.filter(m=>(hazard==='all'||m.hazard===hazard)&&(place==='all'||m.place===place));return `<h1>防災ミッション</h1><p class="muted">学びたい災害と場所を選ぼう。何度でも考え直せるよ。</p><div class="panel"><h3>災害を選ぶ</h3><div class="flex">${[['all','すべて'],...Object.entries(h)].map(([id,t])=>btn(t,'hazard:'+id,'',`aria-pressed="${hazard===id}"`)).join('')}</div><h3 style="margin-top:17px">場所を選ぶ</h3><div class="flex">${[['all','すべて'],['学校','学校'],['自宅','自宅'],['通学路','通学路']].map(([id,t])=>btn(t,'place:'+id,'',`aria-pressed="${place===id}"`)).join('')}</div></div><div class="grid">${cards.map(m=>`<button class="mode" data-action="start:${m.id}"><span class="tag">${h[m.hazard]} / ${m.place}</span><strong>${esc(missionText(m).title)}</strong><p>${esc(m.subjects.join('・'))}</p><small>${state.completed[m.id]?'学習済み・もう一度':'未学習'} ｜ ${m.steps.length}問</small></button>`).join('')||'<p>この条件の場面はありません。</p>'}</div>`;}
function choiceMarkup(q,selected){const salt=(mission?.id||"inquiry")+q.id;const offset=[...salt].reduce((n,c)=>n+c.charCodeAt(0),0)%q.choices.length;const ordered=[...q.choices.slice(offset),...q.choices.slice(0,offset)];return `<div class="choices">${ordered.map((c,i)=>btn(`<span>${String.fromCharCode(65+i)}</span>${esc(mission?missionText(mission,q).choices[c.id]||c.text:c.text)}`,'answer:'+c.id,'choice',`aria-pressed="${selected===c.id}" ${selected?'disabled':''}`)).join('')}</div>`;}
function speak(text){if(!('speechSynthesis'in window)){status.textContent='この端末では読み上げを利用できません。';return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=.85;speechSynthesis.speak(u);}
function scenePicture(id,cls="scene-picture"){const m=D.sceneMedia[id];return m?`<figure class="${cls}"><img src="${m.path}" alt="${esc(m.alt)}" width="883" height="440" loading="lazy"><figcaption>生成イラスト・状況のイメージ（実際の写真ではありません）</figcaption></figure>`:"";}
function missionView(){if(!mission)return missionList();const q=mission.steps[step],c=q.choices.find(x=>x.id===answer),t=missionText(mission,q);return `<div class="flex no-print">${btn('← 場面一覧','mission-list')}${btn('読み上げ','speak')}</div><p class="eyebrow">${h[mission.hazard]} / ${mission.place} / ${step+1}・${mission.steps.length}</p><h1>${esc(t.title)}</h1><div class="progress" role="progressbar" aria-label="進み具合" aria-valuemin="0" aria-valuemax="${mission.steps.length}" aria-valuenow="${step+1}"><div style="width:${(step+1)/mission.steps.length*100}%"></div></div><div class="layout"><section class="panel">${step===0?scenePicture(({"eq-home":"room","fire-school":"school","rain-road":"road","rain-home":"town"})[mission.id]):""}<div class="scene"><span class="scene-label">架空の場面・文章の条件を優先</span><h2>何が起きている？</h2><p>${esc(step===0?t.context:t.question)}</p></div><h3>注目すること</h3><div class="clues">${mission.clues.map(t=>`<span>${esc(t)}</span>`).join('')}</div><p class="muted" style="margin-top:15px">${esc(mission.subjects.join('・'))}</p></section><section class="panel"><h2>${esc(t.question)}</h2>${choiceMarkup(q,answer)}${c?`<div class="feedback" data-safe="${c.safe}" role="status"><strong>${c.safe?'よい判断です':'考え直してみよう'}</strong><p>${esc(c.reason)}</p><p><b>覚えておくこと：</b>${esc(q.principle)}</p>${c.safe?btn(step===mission.steps.length-1?'振り返りへ':'次の場面','next','primary'):btn('もう一度考える','retry','primary')}</div>`:''}${state.settings.level==='advanced'||c?sources(q.sourceIds):''}</section></div>`;}
function missionDone(){return `<section class="panel"><p class="eyebrow">学習の振り返り</p><h1>自分を守る判断ができたね</h1><p>大切なことを思い出して、身近な人にも話してみよう。</p><p><strong>${esc(mission.title)}</strong></p>${mission.steps.map(q=>`<p class="chip">${esc(q.principle)}</p>`).join(' ')}<div class="flex no-print">${btn('場面一覧へ','mission-list','primary')}${btn('教科をつなぐ探究へ','nav:inquiry')}</div></section>`;}
function chart(){return `<section class="panel"><p class="eyebrow">架空の気象データ / 理科・算数</p><h2>1時間ごとの雨量</h2><div class="bar-chart" aria-label="架空の雨量グラフ">${D.rain.map(x=>`<div class="bar-row"><strong>${x.hour}時</strong><div class="bar-track" aria-hidden="true"><div class="bar" style="width:${x.mm/50*100}%"></div></div><span>${x.mm} mm</span></div>`).join('')}</div><p class="muted">数値は教材用の例。雨量だけで川の氾濫時刻や警戒レベルを判断できません。</p></section>`;}
function inquiryView(){const q=D.inquiry[inq],c=q.choices.find(x=>x.id===inqFeedback);return `<h1>教科をつなぐ豪雨探究</h1><p>雨の変化を読み取り、判断の根拠を考えよう。</p><div class="no-print project-inquiry-link">${btn('3つの研究テーマから根拠を選ぶ','project-open','project-open')}</div><div class="subjects no-print">${D.inquiry.map((x,i)=>btn(`${i+1} ${x.subject}`,'inq:'+i,'',`aria-pressed="${inq===i}"`)).join('')}</div><div class="layout">${inq<2?chart():`<section class="panel"><p class="eyebrow">架空の町 / ${q.subject}</p><h2>${esc(q.title)}</h2><div class="scene"><p>川沿いに家がある町。雨が続いています。家族には移動に時間がかかる人がいます。</p><p class="muted">地域の危険や避難先は、自治体のハザードマップと最新の情報で確認します。</p></div><a class="map-link" href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener noreferrer">国のハザードマップを調べる ↗</a></section>`}<section class="panel"><p class="eyebrow">${inq+1} / ${D.inquiry.length}</p><h2>${esc(q.question)}</h2>${choiceMarkup(q,inqFeedback)}${c?`<div class="feedback" data-safe="${c.safe}" role="status"><strong>${c.safe?'根拠を確かめられたね':'もう一度考えよう'}</strong><p>${esc(c.reason)}</p>${c.safe?btn(inq===D.inquiry.length-1?'タイムラインを作る':'次の教科へ',inq===D.inquiry.length-1?'nav:timeline':'inq:'+(inq+1),'primary'):btn('考え直す','retry','primary')}</div>`:''}${sources(q.sourceIds)}</section></div>`;}
const tlCategories={"info":["情報","📱"],"prep":["備え","🎒"],"family":["家族","🏠"],"evac":["避難","🚶"],"urgent":["緊急","🛡"],"community":["学校・地域","🏫"]};
const tlStages={"normal":["平常時","普段の備え","🏠"],"prepare":["レベル1・2相当","注意・早めの準備","☁"],"early":["レベル3相当","高齢者等避難","🤝"],"evacuate":["レベル4相当","避難指示","🚶"],"urgent":["危険切迫時","レベル5相当・緊急安全確保","🛡"]};
let timelineFilter='all',timelineDrag=null,tlPractice=-1;
function timelinePractice(){return `<section class="tl-practice no-print" aria-label="カードの操作練習"><div class="tl-practice-head"><div><strong>はじめての人へ</strong><p>本番の計画に影響しない操作練習です。</p></div>${btn(tlPractice<0?'カードを置く練習':'練習を閉じる','tl-practice-toggle','',`aria-expanded="${tlPractice>=0}"`)}</div>${tlPractice<0?'':`<div class="tl-practice-steps"><span>1　選ぶ</span><span>2　置く</span><span>3　戻す</span></div><p role="status">${['練習カードを押そう。','置き場所を押そう。','置けたね！「カードを戻す」を押すと元に戻せます。'][tlPractice]}</p><div class="tl-practice-demo">${tlPractice<2?btn('▣ 練習カード','tl-practice-select','tl-practice-card',`aria-pressed="${tlPractice===1}"`):'<div class="tl-practice-empty">カード置き場</div>'}<span aria-hidden="true" class="tl-practice-arrow">→</span>${tlPractice===2?'<div class="tl-practice-placed">✓ 練習カード</div>':btn('＋ 置き場所','tl-practice-place','tl-practice-slot',tlPractice!==1?'disabled':'')}</div>${tlPractice===2?btn('カードを戻す','tl-practice-reset','primary'):''}<p class="muted">実際の教材ではPCはドラッグ、タッチ端末はカードと場所を順にタップして配置できます。</p>`}</section>`;}
function timelineTile(a,placed=false,row=null){const category=tlCategories[a.category];const mark=checked&&row?({recommended:"おすすめ",acceptable:"この例ではOK",review:"見直し",missing:"未配置"})[row.result]:"";return `<div class="tl-tile-wrap ${placed?'tl-placed':''}"><button type="button" class="tl-tile" data-cat="${a.category}" data-card="${a.id}" data-action="action:${a.id}" draggable="false" aria-pressed="${selection===a.id}" aria-label="${esc(a.label+'、'+category[0]+'、'+(placed?'配置済み・移動する':'未配置・選択する'))}"><span class="tl-tile-icon" aria-hidden="true">${a.icon}</span><span class="tl-tile-text"><span class="tl-tile-meta">${esc(category[0])} <span>${a.required?'基本':'発展'}</span></span><strong>${esc(a.label)}</strong>${mark?`<small class="tl-mark" data-result="${row.result}">${mark}</small>`:''}</span><span class="tl-grip" aria-hidden="true">⠿</span></button>${placed?`<button type="button" class="tl-return no-print" data-action="tl-return:${a.id}" aria-label="${esc(a.label+'をカード置き場へ戻す')}">戻す</button>`:''}</div>`;}
function timelineView(){const results=E.checkTimeline(state.timeline,D),byId=Object.fromEntries(results.map(x=>[x.id,x])),required=D.actions.filter(a=>a.required),basic=required.filter(a=>state.timeline[a.id]).length,extra=D.actions.filter(a=>!a.required&&state.timeline[a.id]).length,selected=D.actions.find(a=>a.id===selection),allPending=D.actions.filter(a=>!state.timeline[a.id]),pending=allPending.filter(a=>timelineFilter==='all'||timelineFilter==='basic'&&a.required||timelineFilter==='extra'&&!a.required||a.category===timelineFilter),filters=[['all','すべて'],['basic','基本6枚'],['extra','発展12枚'],...Object.entries(tlCategories).map(([k,v])=>[k,v[0]])],displayResults=results.filter(x=>x.required||x.assigned),reviewCount=displayResults.filter(x=>!x.ok).length;
return `<section class="tl-intro"><div><p class="eyebrow">理科・総合 / 大雨・洪水の避難計画</p><h1>マイ・タイムラインをつくろう</h1><p>行動カードを、いつ行うか考えて並べよう。</p><p class="tl-case">架空の家族：川の近くの低い土地に住み、避難に時間がかかる家族がいます。</p></div><div class="tl-progress"><strong>基本 ${basic} / ${required.length} 枚</strong><div class="tl-meter" role="progressbar" aria-label="基本カードの配置" aria-valuemin="0" aria-valuemax="${required.length}" aria-valuenow="${basic}"><span style="width:${basic/required.length*100}%"></span></div><small>発展 ${extra} / ${D.actions.length-required.length} 枚（自由に追加）</small></div></section>
<div class="tl-safety"><strong>レベル4までに危険な場所から避難。レベル5を待たない。</strong><p>練習用の段階です。実際は警戒レベルの順番どおりに進むとは限りません。情報を待って避難を遅らせず、状況に応じて早めに行動します。すでに移動が危険な場合は無理に移動せず、その時点で最善の安全確保を行います。</p></div>
${state.storm.passed.length===D.storm.steps.length?`<section class="panel storm-link no-print"><strong>台風接近シミュレーターの学びを生かそう</strong><p>体験の記録と計画は別に保存されます。</p>${btn('体験の振り返りを見る','lab:storm')}</section>`:''}
${timelinePractice()}
<section class="tl-bank no-print" aria-labelledby="tl-bank-title" data-drop-stage="pool"><div class="tl-heading"><div><h2 id="tl-bank-title">1　行動カードを選ぼう</h2><p>ドラッグして配置。タップの場合はカードを選んで置く場所を押そう。カードの色は行動の種類を示します。</p></div><span class="tl-count">未配置 ${allPending.length} 枚</span></div><div class="tl-filters" role="group" aria-label="行動カードの種類">${filters.map(([id,label])=>btn(esc(label),'tl-filter:'+id,'tl-filter',`aria-pressed="${timelineFilter===id}"`)).join('')}</div><div class="tl-bank-scroll" tabindex="0" aria-label="未配置の行動カード一覧"><div class="tl-bank-grid">${pending.map(a=>timelineTile(a)).join('')||'<p class="tl-empty">この種類の未配置カードはありません。「すべて」を押すと他のカードを確認できます。</p>'}</div></div><p class="tl-bank-tip">発展カードは必要なものだけ選ぼう。置いたカードはここへ戻せます。</p></section>
<section class="tl-work"><div class="tl-heading"><div><h2>2　タイムラインにはめこもう</h2><p class="no-print">同じ段階に何枚でも置けます。置いたカードもドラッグ・タップで移動できます。段階の見出しは警戒レベルの色（2：黄、3：赤、4：紫、5：黒）を参考にしています。</p></div></div>
<div class="tl-quick no-print" aria-label="タップで配置"><p id="tl-selection" role="status" aria-live="polite">${selected?`<strong>選択中：${esc(selected.label)}</strong>`:'カードを選ぶと、ここから置く場所を指定できます。'}</p>${selected?`<p class="tl-selection-note">${esc(selected.note)}</p>`:''}<div class="tl-quick-buttons">${D.stages.map(s=>btn(esc(tlStages[s.id][0]),'tl-quick:'+s.id,'tl-quick-button',`data-stage-color="${s.id}" ${selected?'':'disabled'} aria-label="${esc(s.name+'へ配置')}"`)).join('')}${btn('カード置き場に戻す','remove','tl-quick-return',selected&&state.timeline[selected.id]?'':'disabled')}</div></div>
<div class="tl-board" aria-label="5段階のタイムライン">${D.stages.map((s,i)=>{const meta=tlStages[s.id],assigned=D.actions.filter(a=>state.timeline[a.id]===s.id);return `<section class="tl-stage" data-stage-color="${s.id}" data-drop-stage="${s.id}" aria-labelledby="tl-stage-${s.id}"><div class="tl-stage-head"><span class="tl-stage-icon" aria-hidden="true">${meta[2]}</span><div><h3 id="tl-stage-${s.id}">${esc(meta[0])}</h3><p>${esc(meta[1])}</p></div><span class="tl-stage-count">${assigned.length}枚</span></div><p class="tl-stage-desc">${esc(s.description)}</p>${s.id==='urgent'?'<p class="tl-urgent-note">ここまで待つのではありません</p>':''}<div class="tl-stage-cards">${assigned.map(a=>timelineTile(a,true,byId[a.id])).join('')}</div><button type="button" class="tl-dropzone no-print" data-action="stage:${s.id}" ${selected?'':'aria-disabled="true"'} aria-label="${esc(s.name+'に置く')}"><span aria-hidden="true">＋</span> ${selected?'選んだカードを置く':'ここにカードをドラッグ'}</button>${assigned.length?'':'<p class="tl-print-empty print-only">未配置</p>'}</section>`}).join('')}</div>
<div class="tl-tools no-print">${btn('配置を振り返る','check','primary')}${btn('印刷・PDF保存','print')}${btn('バックアップ','export')}${btn('並べ直す（全カードを戻す）','tl-reset')}</div>
${checked?`<section id="tl-review" class="tl-review" aria-labelledby="tl-review-title"><h3 id="tl-review-title">${reviewCount?'配置を見直そう':'この練習場面の基本カードを確認できたね'}</h3><p>おすすめはこの架空の家族の一例です。実際の安全を保証しません。発展カードの未配置は評価しません。</p>${displayResults.map(x=>`<div class="tl-review-row"><strong>${({recommended:'✓ おすすめ',acceptable:'✓ この例ではOK',review:'△ 見直し推奨',missing:'□ 未配置'})[x.result]}：${esc(x.label)}</strong><p>${esc(x.note)}${!x.ok?'　配置の例：'+esc(x.suggested.join('／')):''}</p></div>`).join('')}</section>`:''}${sources(['timeline','rain','level','map','mapTerms','family','stock'])}</section>
<section class="panel tl-reflect"><h2>3　振り返り</h2><label for="reflection">なぜこの順番にしたかな？（名前・住所などは書かない）</label><textarea id="reflection" maxlength="400" placeholder="早めに行動する理由や家族と相談したいこと">${esc(state.reflection)}</textarea><p id="print-reflection" class="print-only">${esc(state.reflection)}</p><p class="muted">配置・振り返りはこの端末に自動保存します。実際の計画は家族・学校・自治体の情報と合わせて考えましょう。</p></section>`;}
function timelineRender(focus){const bank=main.querySelector('.tl-bank-scroll'),board=main.querySelector('.tl-board'),bs=bank?.scrollTop||0,xs=board?.scrollLeft||0,y=window.scrollY;render();const nb=main.querySelector('.tl-bank-scroll'),nd=main.querySelector('.tl-board');if(nb)nb.scrollTop=bs;if(nd)nd.scrollLeft=xs;window.scrollTo({top:y,left:0,behavior:'instant'});if(focus)main.querySelector(`[data-action="${focus}"]`)?.focus({preventScroll:true});}
function timelinePlace(id,dest){if(route!=='timeline'||!D.actions.some(a=>a.id===id)||!(dest==='pool'||D.stages.some(s=>s.id===dest)))return false;const before=state.timeline[id]||null;if(dest==='pool')delete state.timeline[id];else state.timeline[id]=dest;if(before!==(state.timeline[id]||null))state.timelineReviewed=false;selection=null;checked=false;save();if(dest==='pool'){const a=D.actions.find(x=>x.id===id);if(!(timelineFilter==='all'||timelineFilter==='basic'&&a.required||timelineFilter==='extra'&&!a.required||timelineFilter===a.category))timelineFilter='all';}timelineRender(dest==='pool'?'action:'+id:'action:'+id);return true;}
function timelineAction(key,v){if(route!=='timeline')return false;switch(key){case'tl-practice-toggle':tlPractice=tlPractice<0?0:-1;timelineRender('tl-practice-toggle');return true;case'tl-practice-select':if(tlPractice===0||tlPractice===1){tlPractice=1;timelineRender('tl-practice-place');}return true;case'tl-practice-place':if(tlPractice===1){tlPractice=2;timelineRender('tl-practice-reset');}return true;case'tl-practice-reset':tlPractice=0;timelineRender('tl-practice-select');return true;case'action':if(!D.actions.some(a=>a.id===v))return true;selection=selection===v?null:v;checked=false;timelineRender('action:'+v);return true;case'stage':case'tl-quick':if(selection)timelinePlace(selection,v);return true;case'remove':if(selection&&state.timeline[selection])timelinePlace(selection,'pool');return true;case'tl-return':if(state.timeline[v])timelinePlace(v,'pool');return true;case'tl-filter':if(!['all','basic','extra',...Object.keys(tlCategories)].includes(v))return true;timelineFilter=v;timelineRender('tl-filter:'+v);return true;case'check':checked=true;state.timelineReviewed=E.checkTimeline(state.timeline,D).every(x=>x.ok);save();timelineRender('check');main.querySelector('#tl-review')?.scrollIntoView({block:'nearest',behavior:'auto'});return true;case'tl-reset':if(!confirm('タイムラインのカードをすべて置き場に戻しますか？ 学習記録や振り返りは消えません。'))return true;state.timeline={};state.timelineReviewed=false;selection=null;checked=false;save();timelineFilter='all';timelineRender('tl-filter:all');return true;default:return false;}}
let timelinePointer=null,timelineSuppressClick=false;
function timelinePointerDown(e){timelineSuppressClick=false;if(route!=='timeline'||!e.isPrimary||e.button!==0)return;const tile=e.target.closest?.('.tl-tile[data-card]');if(!tile||!D.actions.some(a=>a.id===tile.dataset.card))return;if(e.pointerType==='touch'&&!e.target.closest('.tl-grip'))return;timelinePointer={id:tile.dataset.card,tile,pointerId:e.pointerId,x:e.clientX,y:e.clientY,active:false,target:null,ghost:null,raf:0};tile.setPointerCapture?.(e.pointerId);}
function timelinePointerTarget(p){if(!p.active)return;const target=document.elementFromPoint(p.x,p.y)?.closest('[data-drop-stage]');p.target=target&&main.contains(target)?target:null;main.querySelectorAll('.tl-over').forEach(el=>{if(el!==p.target)el.classList.remove('tl-over')});p.target?.classList.add('tl-over');}
function timelineAutoScroll(){const p=timelinePointer;if(!p?.active)return;const edge=48,dy=p.y<edge?-12:p.y>innerHeight-edge?12:0;if(dy)window.scrollBy({top:dy,behavior:'instant'});const board=main.querySelector('.tl-board'),r=board?.getBoundingClientRect();if(r&&p.y>=r.top&&p.y<=r.bottom){if(p.x<r.left+edge)board.scrollLeft-=10;else if(p.x>r.right-edge)board.scrollLeft+=10;}timelinePointerTarget(p);p.raf=requestAnimationFrame(timelineAutoScroll);}
function timelinePointerMove(e){const p=timelinePointer;if(!p||e.pointerId!==p.pointerId)return;const distance=Math.hypot(e.clientX-p.x,e.clientY-p.y);if(!p.active&&distance<7)return;if(!p.active){p.active=true;p.tile.classList.add('tl-dragging');document.body.classList.add('tl-is-dragging');p.ghost=document.createElement('div');p.ghost.className='tl-drag-ghost';p.ghost.textContent=D.actions.find(a=>a.id===p.id).label;document.body.append(p.ghost);p.raf=requestAnimationFrame(timelineAutoScroll);}e.preventDefault();p.x=e.clientX;p.y=e.clientY;p.ghost.style.transform='translate('+Math.max(4,Math.min(innerWidth-220,p.x+12))+'px,'+Math.max(4,p.y-26)+'px)';timelinePointerTarget(p);}
function timelinePointerEnd(e){const p=timelinePointer;if(!p||e.pointerId!==p.pointerId)return;if(p.active){p.x=e.clientX;p.y=e.clientY;timelinePointerTarget(p);}const dest=e.type==='pointerup'&&p.active?p.target?.dataset.dropStage:null;timelinePointer=null;if(p.raf)cancelAnimationFrame(p.raf);p.ghost?.remove();p.tile.classList.remove('tl-dragging');document.body.classList.remove('tl-is-dragging');main.querySelectorAll('.tl-over').forEach(x=>x.classList.remove('tl-over'));if(p.tile.hasPointerCapture?.(e.pointerId))p.tile.releasePointerCapture(e.pointerId);if(p.active){timelineSuppressClick=true;e.preventDefault();if(dest)timelinePlace(p.id,dest);}}

function teacherGuide(){return `<section class="panel teacher-only teacher-guide"><p class="eyebrow">TEACHER'S GUIDE</p><h2>教材活用ガイド</h2><p>${D.lessons.length}つの45分授業を、児童の実態・学校の防災計画に合わせて活用してください。</p><div class="flex">${btn('授業パッケージを準備する','kit-open','primary')}${btn('学年・題材から授業案を探す','lab:lesson')}</div><div class="guide-courses">${D.lessons.map(l=>`<article><p class="tag">${esc(l.grade)} / ${esc(l.subject)}</p><h3>${esc(l.title)}</h3><p>${esc(l.goal)}</p>${btn('この授業を開く','guide-lesson:'+l.id)}</article>`).join('')}</div><h3>授業の前・中・後</h3><ol><li><b>事前：</b>学校の避難計画と自治体の資料を確認し、架空の教材と実際の情報を区別する。被災経験のある児童に参加の強制をしない。</li><li><b>授業中：</b>「どの資料が根拠？」「条件が変わったら？」と問い、正答数・速さではなく、根拠と理由を見取る。投影とペア活動、読み上げを組み合わせる。</li><li><b>授業後：</b>家庭や地域で確認することを一つ決める。危険箇所に近づいて調べない。住所・連絡先・家庭の事情を公開させない。</li></ol><h3>配慮と評価</h3><p>低学年にはやさしい表示・口頭回答を、高学年には資料比較・記述を。学習者の発達や心理的負担に合わせて中断・別活動を選べるようにする。</p><p class="muted">評価の観点例：危険の特徴を理解する／資料を根拠に条件に応じて判断する／自分の計画を振り返り見直す。診断や自動成績評価は行いません。</p></section>`;}
function guide(){return `<h1>先生・保護者の方へ</h1>${teacherGuide()}<div class="panel"><h2>45分の授業例（5年理科・総合）</h2><p>導入 5分：大雨のとき何を調べる？</p><p>探究 15分：台風接近シミュレーターで雨量・水位・避難情報を読み取り、判断の根拠を説明。</p><p>計画 15分：マイ・タイムラインの行動カードを配置し、理由を話す。</p><p>振り返り 10分：家族と確認したいことをまとめる。</p><p class="muted">家庭では実際の自治体の資料と照らし合わせます。学校の避難計画を優先してください。</p>${btn('台風接近シミュレーターを開く','lab:storm','primary')}${btn('教科探究を開く','nav:inquiry')}${btn('授業で投影する','lab:class')}${btn('45分授業・ワークシート','lab:lesson','primary')}</div><div class="panel"><h2>表示・保存設定</h2>${levelButtons()}<div class="flex" style="margin-top:12px">${btn('色に頼らない白黒表示','mono','',`aria-pressed="${state.settings.mono}"`)}${btn('バックアップ保存','export')}${locked&&loaded.raw!==undefined?btn('読み込めなかった元データを保存','export-original'):''}${btn('バックアップを読み込む','import')}<input type="file" id="import-file" hidden accept="application/json,.json">${btn('学習記録を初期化','reset')}</div><p class="muted" style="margin-top:12px">ログインや外部送信はありません。別の端末へはJSONで移行できます。読み上げは端末の音声機能に依存し、やさしい表示では主要語のルビを本文にも付け、ミッション9場面・11問はやさしい文章を表示します。すべての漢字のルビには未対応です。読み上げは手動で開始・停止できます。自由記述に個人情報を書かないでください。</p></div><div class="panel"><h2>公式情報・出典</h2><a class="map-link" href="https://www.jma.go.jp/bosai/" target="_blank" rel="noopener noreferrer">気象庁・最新の防災情報</a><a class="map-link" href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener noreferrer">ハザードマップポータル</a>${sources(Object.keys(D.sources))}<p>資料は参照のみ。イラストはGPT Imagesによる独自の架空場面であり、実際の写真ではありません。公的資料の図・写真・既存教材本文の転載は行っていません。学習用データは架空の値です。防災専門家の公開前確認は未実施です。</p></div>`;}
let labTab='research',researchIndex=0,researchFeedback=null,discoveryIndex=0,selectedTile=null,mapCell=null,mapFeedback=null,classIndex=0,classRevealed=false;
const labRoutes=[['storm','台風接近シミュレーター','理科・総合'],['earth','大地の変化研究室','理科・社会'],['mechanism','自然現象の仕組み','理科'],['research','豪雨研究室','理科・算数'],['discovery','防災探偵','理科・社会'],['map','防災マップ','社会・総合'],['stock','備蓄研究室','算数・家庭科'],['family','家族の防災会議','家庭科・総合'],['book','防災図鑑','理科・社会'],['region','地域防災探究','社会・総合'],['lesson','授業コース','理科・社会・総合'],['class','授業モード','国語・道徳・特活']];
function labMenu(){return `<h1>防災ラボ</h1><p>教科で学んだことを、命を守るために使ってみよう。</p><div class="subjects lab-subjects no-print">${labRoutes.map(([id,t])=>btn(`<span class="lab-full">${esc(t)}</span><span class="lab-short" aria-hidden="true">${esc(({storm:"台風体験",earth:"大地研究",mechanism:"仕組み観察",research:"豪雨研究",discovery:"危険発見",map:"地図",stock:"備蓄",family:"家族会議",book:"図鑑",region:"地域探究",lesson:"授業案",class:"授業"})[id])}</span>`,'lab:'+id,'',`aria-label="${esc(t)}" aria-pressed="${labTab===id}"`)).join('')}</div>`}
function orderedChoices(q,salt){const off=[...salt].reduce((n,c)=>n+c.charCodeAt(0),0)%q.choices.length;return [...q.choices.slice(off),...q.choices.slice(0,off)]}
function researchView(){const q=D.research[researchIndex],c=q.choices.find(x=>x.id===researchFeedback);return `<div class="layout">${chart()}<section class="panel"><p class="eyebrow">架空の河川観測 / 理科・算数</p><h2>川の水位（基準からの高さ）</h2><div class="bar-chart" aria-label="架空の水位グラフ">${D.rain.map((x,i)=>`<div class="bar-row"><strong>${x.hour}時</strong><div class="bar-track" aria-hidden="true"><div class="water-bar" style="width:${D.waterSeries[i]/3*100}%"></div></div><span>${D.waterSeries[i].toFixed(1)} m</span></div>`).join('')}</div><p class="muted">水位は雨量とは別の架空の記録です。水位は水深・浸水深と同じではありません。氾濫時刻や警戒レベルは予測できません。</p></section></div><section class="panel"><p class="eyebrow">探究課題 ${researchIndex+1} / ${D.research.length}</p><div class="flex no-print">${D.research.map((r,i)=>btn(`${i+1} ${r.title}`,'research:'+i,'',`aria-pressed="${researchIndex===i}"`)).join('')}</div><h2>${esc(q.question)}</h2><div class="choices">${orderedChoices(q,q.id).map(x=>btn(esc(x.text),'research-answer:'+x.id,'choice',`aria-pressed="${researchFeedback===x.id}" ${researchFeedback?'disabled':''}`)).join('')}</div>${c?`<div class="feedback" data-safe="${c.safe}" role="status"><strong>${c.safe?'根拠を確認できたね':'もう一度考えよう'}</strong><p>${esc(c.reason)}</p>${c.safe?btn(researchIndex===D.research.length-1?'タイムラインを作る':'次の課題へ',researchIndex===D.research.length-1?'nav:timeline':'research:'+(researchIndex+1),'primary'):btn('考え直す','research-retry','primary')}</div>`:''}${sources(q.sourceIds)}</section>`}
function discoveryView(){const scene=D.discoveries[discoveryIndex],found=state.discovery[scene.id]||[],tile=scene.tiles.find(x=>x.id===selectedTile),riskCount=scene.tiles.filter(x=>x.risk&&found.includes(x.id)).length,total=scene.tiles.filter(x=>x.risk).length,media=D.sceneMedia[scene.id];return `<section class="panel"><p class="eyebrow">防災探偵 / 架空の場面</p><div class="flex no-print">${D.discoveries.map((x,i)=>btn(esc(["部屋","学校","通学路"][i]),'discovery:'+i,'',`aria-label="${esc(x.title)}" aria-pressed="${discoveryIndex===i}"`)).join('')}</div><h2>${esc(scene.title)}</h2><p>${esc(scene.subtitle)} 絵の番号を押して、何に注意するか考えよう。</p><p><strong>確認した危険箇所 ${riskCount} / ${total}</strong> ｜ 観察 ${found.length} / ${scene.tiles.length}</p><figure class="photo-observation"><div class="hotspot-scene"><img src="${media.path}" alt="${esc(media.alt)}" width="883" height="440" loading="eager">${media.hotspots.map((h,i)=>{const item=scene.tiles.find(t=>t.id===h.id);return btn(`${i+1}${found.includes(h.id)?'<span aria-hidden="true">✓</span>':''}`,'photo-tile:'+h.id,'hotspot',`style="--x:${h.x}%;--y:${h.y}%" aria-label="観察地点 ${i+1} ${esc(item.label)}" aria-pressed="${selectedTile===h.id}"`)}).join('')}</div><figcaption>GPT Imagesによる架空の場面。絵の見た目だけでは安全性や固定状況は判断できません。</figcaption></figure>${tile?`<div class="feedback" data-safe="${!tile.risk}" role="status"><strong>${esc(tile.label)} ｜ ${tile.risk?'注意したいところ':'備え・安全の手がかり'}</strong><p>${esc(tile.reason)}</p></div>`:''}${riskCount===total?'<p class="chip">すべての注意点を確認できたね。家でも大人と調べてみよう。</p>':''}<h3>文章で考える・すべての観察カード</h3><p class="muted">絵に写っていない行動や条件も含みます。画像を利用できない場合はこちらで学べます。</p><div class="observation-grid">${scene.tiles.map((x,i)=>btn(`<span class="tile-number">${i+1}</span><strong>${esc(x.label)}</strong><small>${found.includes(x.id)?(x.risk?'確認済み・注意点':'確認済み・備え'):'観察する'}</small>`,'tile:'+x.id,'observation',`aria-pressed="${selectedTile===x.id}"`)).join('')}</div>${sources(scene.sourceIds)}</section>`}
function mapView(){const chosen=D.mapCells.find(x=>x.id===mapCell),q=D.mapQuestion,c=q.choices.find(x=>x.id===mapFeedback);return `<div class="layout"><section class="panel"><p class="eyebrow">架空の町 / 位置関係の模式図</p><h2>町を調べよう</h2><p>地図の場所を押すと特徴が分かるよ。</p><div class="map-legend"><span class="zone-outside">区域外（洪水想定）</span><span class="zone-flood">想定浸水区域</span><span class="zone-river">河川・橋</span></div><div class="town-grid" aria-label="北が上の架空の町の模式図">${D.mapCells.map(x=>btn(`<strong>${esc(x.label)}</strong><small>${x.zone==='outside'?'洪水想定区域外':x.zone==='flood'?'浸水想定区域':'河川周辺'}</small>`,'map-cell:'+x.id,'town-cell zone-'+x.zone,`aria-pressed="${mapCell===x.id}"`)).join('')}</div>${chosen?`<div class="feedback" role="status"><strong>${esc(chosen.label)}</strong><p>${esc(chosen.detail)}</p></div>`:''}<p class="muted">距離・浸水深・実際の経路は表していません。避難のナビゲーションには使えません。</p></section><section class="panel"><h2>${esc(q.question)}</h2><div class="choices">${orderedChoices(q,q.id).map(x=>btn(esc(x.text),'map-answer:'+x.id,'choice',`aria-pressed="${mapFeedback===x.id}" ${mapFeedback?'disabled':''}`)).join('')}</div>${c?`<div class="feedback map-answer-feedback" data-safe="${c.safe}" role="status"><strong>${c.safe?'この条件での候補を確認できたね':'地図と指定条件を確認しよう'}</strong><p>${esc(c.reason)}</p>${c.safe?btn('タイムラインへ','nav:timeline','primary'):btn('もう一度考える','map-retry','primary')}</div>`:''}<h3>実際の地域を調べる</h3><a class="map-link" href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener noreferrer">国のハザードマップポータル ↗</a><a class="map-link" href="https://www.jma.go.jp/bosai/" target="_blank" rel="noopener noreferrer">気象庁の防災情報 ↗</a><p class="muted">地域の自治体が公表する災害別の資料も確認。位置情報や住所をこの教材に入力する必要はありません。</p>${sources(q.sourceIds)}</section></div>`}
function stockView(){const {people,days}=state.stock,{litres,bottles}=E.stockWater(people,days);return `<div class="layout"><section class="panel"><p class="eyebrow">算数 × 家庭科</p><h2>家庭の水の備蓄量を考えよう</h2><p>1人1日約3L（飲料・調理用）を目安に計算する練習です。</p><h3>人数</h3><div class="number-grid">${Array.from({length:8},(_,i)=>btn(`${i+1}人`,'people:'+(i+1),'',`aria-pressed="${people===i+1}"`)).join('')}</div><h3 style="margin-top:16px">備える日数</h3><div class="flex">${[3,7].map(n=>btn(`${n}日分`,'days:'+n,'',`aria-pressed="${days===n}"`)).join('')}</div><div class="stock-result" aria-live="polite"><p>${people}人 × ${days}日 × 3L</p><strong>${litres}<small> L</small></strong><p>2Lボトルで用意するなら ${bottles} 本分（切り上げ）</p></div><p class="muted">飲料・調理用の目安です。トイレや洗浄用の水などは別に必要。季節・体調・家族の事情や地域によって増やすこともあります。3日分を出発点に、1週間分を目標に考えよう。</p>${sources(['water','stock','family'])}</section><section class="panel"><h2>非常持ち出し品を点検</h2><p>避難時に持つものは家庭備蓄とは別。必要な物と持てる重さを家族で確認しよう。</p><div class="checklist">${D.bagItems.map(x=>btn(`<strong>${state.bag[x.id]?'✓ 確認済み：':'□ 未確認：'}${esc(x.label)}</strong><small>${esc(x.note)}</small>`,'bag:'+x.id,'check-item',`aria-pressed="${!!state.bag[x.id]}"`)).join('')}</div><p>${Object.keys(state.bag).length} / ${D.bagItems.length} 項目を確認。点検済みでも安全を保証するものではありません。</p>${btn('家族の防災会議へ','lab:family','primary')}</section></div>`}
function familyView(){if(localMode==='family')return localPlan();const n=Object.keys(state.family).length;return `<section class="panel"><h2>家族の防災会議</h2><p>一つずつ家族と相談し、確認できた項目に印を付けよう。</p><div class="no-print">${btn('5つの活動から家族と実践する','practice-open','practice-open')}</div><p><strong>${n} / ${D.familyChecks.length} 項目を確認済み</strong></p><div class="checklist">${D.familyChecks.map(x=>btn(`${state.family[x.id]?'✓ 確認済み：':'□ 未確認：'}${esc(x.label)}`,'family:'+x.id,'check-item',`aria-pressed="${!!state.family[x.id]}"`)).join('')}</div><p class="muted">名前・住所・連絡先・健康情報を記録する機能はありません。チェックは安全認定ではありません。</p><div class="flex no-print">${btn('印刷・PDF保存','print','primary')}${btn('マイ・タイムライン','nav:timeline')}${btn('わが家の防災計画を作る','local-mode:family','primary')}</div>${sources(['family','stock','timeline','furniture'])}</section>`}
let lessonId='science',worksheetOpen=false,paperSize='A4',worksheetKey=false,classMode='mission',classProject=false,classTally=false;
let classroomVotes=Object.create(null);
function activeClass(){const storm=classMode==='storm',item=storm?D.storm.steps[classIndex]:D.missions[classIndex],q=storm?item:item.steps[0];return {storm,item,q,id:(storm?'storm:':'mission:')+item.id,ordered:orderedChoices(q,item.id),length:storm?D.storm.steps.length:D.missions.length};}
function classView(){const {storm,item,q,id,ordered,length}=activeClass(),letters='ABC',counts=classroomVotes[id]||{},total=ordered.reduce((sum,c)=>sum+(counts[c.id]||0),0);return `<section class="panel classroom${classProject?' projector':''}"><p class="eyebrow">電子黒板用 / 先生の進行</p><div class="class-controls no-print"><div class="flex">${btn('防災判断9場面','class-mode:mission','',`aria-pressed="${!storm}"`)}${btn('台風接近6時点','class-mode:storm','',`aria-pressed="${storm}"`)}${btn(classProject?'投影を終了':'大きく投影する','class-project','',`aria-pressed="${classProject}"`)}${btn('授業案に戻る','lab:lesson')}</div><div class="flex">${btn('前の場面','class-prev','',classIndex===0?'disabled':'')}${btn('次の場面','class-next','',classIndex===length-1?'disabled':'')}<strong>${classIndex+1} / ${length}</strong>${btn(classTally?'挙手集計を隠す':'挙手を集計する','class-tally','',`aria-pressed="${classTally}"`)}</div></div><h2>${esc(storm?item.time:item.title)}</h2><p class="class-context">${esc(storm?D.storm.family:item.context)}</p><div class="class-body${storm?' class-storm-body':''}">${storm?`<div class="class-observation"><div class="storm-metrics"><div><span>町の雨量（直前1時間）</span><strong>${q.rain}<small> mm</small></strong></div><div><span>上流の雨量（直前1時間）</span><strong>${q.upstream}<small> mm</small></strong></div><div><span>川の水位</span><strong>${q.water.toFixed(1)}<small> m</small></strong></div></div><div class="storm-bulletin"><strong>${esc(q.notice)}</strong><p>${esc(q.info)}</p><p>家族の場所：${esc(q.location)}</p></div>${stormTable(D.storm.steps.slice(0,classIndex+1))}<p class="muted">架空の観測・避難情報。実際の予測ではありません。</p></div>`:''}<div class="class-prompt"><h3 class="class-question">${esc(q.question)}</h3><div class="class-options">${ordered.map((x,i)=>`<div class="class-option"><b>${letters[i]}</b><span>${esc(x.text)}</span>${classTally?`<section class="vote" aria-label="${letters[i]}の集計"><div class="vote-controls no-print">${btn('−','class-vote:-:'+x.id,'vote-button',`aria-label="${letters[i]}の人数を1減らす" ${(counts[x.id]||0)===0?'disabled':''}`)}<output aria-label="${letters[i]}の人数">${counts[x.id]||0} 人</output>${btn('＋','class-vote:+:'+x.id,'vote-button',`aria-label="${letters[i]}の人数を1増やす" ${total>=99?'disabled':''}`)}</div><div class="vote-track" aria-hidden="true"><i style="width:${total?((counts[x.id]||0)/total*100):0}%"></i></div><small>${counts[x.id]||0}人 ／ ${total?Math.round((counts[x.id]||0)/total*100):0}%</small></section>`:''}</div>`).join('')}</div>${classTally?`<div class="flex tally-total"><strong>集計人数：${total} 人</strong>${btn('この場面の集計を消す','class-reset','no-print',total?'':'disabled')}</div>`:''}<p class="class-context">どの情報を根拠に選んだ？　別の条件なら判断は変わる？</p><div class="flex no-print">${btn(classRevealed?'解説を隠す':'話し合いのあとで解説を表示','class-reveal','primary',`aria-pressed="${classRevealed}"`)}${btn('印刷・PDF保存','print')}</div>${classRevealed?`<div class="feedback" role="status"><h3>この架空の条件で考えた理由</h3>${ordered.map((x,i)=>`<p><strong>${letters[i]}：${x.safe?'推奨する行動':'注意が必要'}</strong>${esc(x.reason)}</p>`).join('')}<p>${esc(storm?q.action:q.principle)}</p>${sources(q.sourceIds)}</div>`:''}</div></div><p class="muted">教員が挙手人数を手動入力する集計です（最大99人）。人数・割合は正しさや成績ではありません。集計はこの画面の利用中のみ、再読込すると消去。児童端末との同期・氏名入力・外部送信はありません。</p></section>`;}

const lessonGrades=[['all','すべて'],['1','1年'],['2','2年'],['3','3年'],['4','4年'],['5','5年'],['6','6年'],['junior','中学生']];
const lessonTopics=[['all','すべての題材'],['life','身近な危険・地震'],['fire','火災・119番'],['rain','台風・雨・川'],['map','地図・地域の防災'],['plan','避難行動の計画'],['earth','地震・火山']];
let lessonGrade='all',lessonTopic='all',worksheetFormat='work';
function lessonFilterPanel(){const n=E.filterLessons(D.lessons,lessonGrade,lessonTopic).length;return `<div class="lesson-search"><h3>学年・題材から探す</h3><p>収録している45分授業案の対象学年は目安です。</p><div class="lesson-filter-group" role="group" aria-label="対象学年"><strong>学年</strong><div class="lesson-filter-buttons">${lessonGrades.map(([id,t])=>btn(esc(t),'lesson-grade:'+id,'lesson-filter',`aria-pressed="${lessonGrade===id}"`)).join('')}</div></div><div class="lesson-filter-group" role="group" aria-label="学習の題材"><strong>学習の題材</strong><div class="lesson-filter-buttons">${lessonTopics.map(([id,t])=>btn(esc(t),'lesson-topic:'+id,'lesson-filter',`aria-pressed="${lessonTopic===id}"`)).join('')}</div></div><div class="lesson-search-result"><strong role="status">${n} / ${D.lessons.length} 件の授業案</strong>${btn('絞り込みを解除','lesson-filter-reset','lesson-filter-reset')}</div></div>`;}
function lessonEmpty(){return `<div class="panel lesson-empty" role="status"><h3>条件に合う45分授業案はまだありません</h3><p>対象学年・題材を変更すると収録済みの授業案を表示できます。条件に合う専用授業案がない場合も、危険発見や防災ミッションを自由に活用できます。</p><div class="flex">${btn('すべての授業案を表示','lesson-filter-reset','primary')}${btn('危険発見の教材を開く','lab:discovery')}${btn('防災ミッションを開く','nav:mission')}</div></div>`;}
function lessonCatalogCard(x,l){return btn(`<img src="assets/${E.LESSON_META[x.id]?.media||'town'}.webp" alt="" loading="lazy" width="883" height="440"><span class="tag">${esc(x.subject)}・${esc(x.grade)}</span><strong>${esc(x.title)}</strong><span class="lesson-unit">${esc(x.unit)}</span><small>45分・指導案と印刷教材</small>`,'lesson-select:'+x.id,'lesson-card lesson-catalog-card',`aria-pressed="${x.id===l?.id}"`);}
function worksheetFormatControls(){return `<div class="ws-format-buttons" role="group" aria-label="印刷する教材">${[['work','記述ワーク'],['cards','行動カード18枚'],['board','タイムライン台紙']].map(([id,label])=>btn(label,'worksheet-format:'+id,'ws-format-btn',`aria-pressed="${worksheetFormat===id}"`)).join('')}</div>`;}
function timelinePaperView(){const board=worksheetFormat==='board';const titles=board?'マイ・タイムライン台紙':'防災ミッション 行動カード18枚';return `<div class="panel worksheet-controls no-print"><h3>印刷する教材</h3>${worksheetFormatControls()}<div class="flex">${['A4','A3'].map(x=>btn(x+(board?' 横':' 縦'),'worksheet-paper:'+x,'',`aria-pressed="${paperSize===x}"`)).join('')}${btn('印刷・PDF保存','print','primary')}${btn('指導案に戻る','worksheet-close')}</div><p class="muted">${board?'カード番号を書き込む台紙。切ったカードを机に広げ、番号と理由を記入します。':'点線に沿って切り取り、ペアやグループで並べ替えます。'} ${paperSize}${board?'横':'縦'}。紙面設定は印刷画面で確認してください。</p></div><article class="worksheet tl-paper-sheet ${paperSize.toLowerCase()} ${board?'tl-paper-board':'tl-paper-cards'}"><div class="ws-brand">まなびたね / 防災ミッション <span>児童用・架空の家族</span></div><h2>${titles}</h2><p class="tl-paper-instruction">${board?'カードを並べ、各段階に置く番号と理由を書こう。平常時から早めの行動を考える。':'基本6枚と、必要な発展12枚から選んで使います。カードの番号は台紙と共通です。'}</p><p class="tl-paper-safety"><strong>レベル4までに危険な場所から避難。レベル5を待たない。</strong> 実際は警戒レベルの順に進むとは限りません。移動が危険なら無理に移動せず、その時点で最善の安全確保を行います。</p>${board?`<div class="tl-paper-stage-grid">${D.stages.map((s,i)=>`<section class="tl-paper-stage" data-paper-stage="${s.id}"><h3>${i+1}　${esc(tlStages[s.id][0])}</h3><p class="tl-paper-stage-label">${esc(tlStages[s.id][1])}</p><p>${esc(s.description)}</p><strong>カード番号</strong><div class="tl-paper-blank"></div><div class="tl-paper-blank"></div><strong>この段階に置く理由</strong><div class="tl-paper-blank"></div><div class="tl-paper-blank"></div><div class="tl-paper-blank"></div></section>`).join('')}</div><div class="tl-paper-reflection"><b>家族と話し合って見直したいこと</b><div class="tl-paper-blank"></div><div class="tl-paper-blank"></div></div>`:`<div class="tl-paper-card-grid">${D.actions.map((a,i)=>`<div class="tl-paper-card" data-paper-card="${a.id}" data-cat="${a.category}"><div class="tl-paper-card-head"><b>${String(i+1).padStart(2,'0')}</b><small>${esc(tlCategories[a.category][0])} ・ ${a.required?'基本':'発展'}</small></div><strong>${esc(a.label)}</strong></div>`).join('')}</div>`}<p class="tl-paper-footer">この教材は架空の家族の学習用です。実際の災害時は自治体・気象庁・学校等の情報と周囲の安全を優先します。地域や家庭の状況に応じて計画を見直してください。出典：アプリのマイ・タイムライン・出典欄（専門家レビュー前の開発検証版）。</p></article>`;}

function lessonView(){const list=E.filterLessons(D.lessons,lessonGrade,lessonTopic),l=list.find(x=>x.id===lessonId)||list[0];return `<section class="lesson-head no-print"><p class="eyebrow">授業の準備 / 1単位時間45分</p><h2>教科別の防災探究コース</h2><p>学年・地域の実情に合わせて、教材を選んで使ってください。</p><div class="flex">${btn('授業パッケージへ','kit-open','kit-open')}</div>${lessonFilterPanel()}<div class="lesson-grid">${list.map(x=>lessonCatalogCard(x,l)).join('')}</div></section>${!l?lessonEmpty():worksheetOpen?worksheetView(l):`<section class="panel lesson-plan"><div class="lesson-plan-title"><p class="eyebrow">${esc(l.subject)} / ${esc(l.grade)}</p><h2>${esc(l.title)}</h2><p>${esc(l.unit)}</p></div><div class="lesson-goal"><h3>本時のめあて</h3><p>${esc(l.goal)}</p><strong>学習問題：${esc(l.question)}</strong></div><h3>準備するもの</h3><p>${esc(l.prep)}</p><h3>45分の授業展開</h3><div class="lesson-sequence">${l.stages.map((s,i)=>`<article><div class="lesson-min"><span>STEP ${i+1}</span><strong>${s.minutes}<small> 分</small></strong></div><div><h3>${esc(s.title)}</h3><p>${esc(s.activity)}</p><p class="teacher-note"><strong>指導上の留意点</strong> ${esc(s.teacher)}</p>${btn(esc(s.label),s.action,'no-print')}</div></article>`).join('')}</div><h3>見取りの例（評価規準の参考）</h3><ul>${l.criteria.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="flex no-print">${btn('ワークシートを準備','worksheet-open','primary')}${btn('指導案を印刷・PDF保存','print')}${l.picturePaper?btn('この学習場面を投影','lesson-project:'+l.picturePaper.mission):l.id==='earth-science'?btn('仕組みの観察画面','lab:mechanism'):btn('電子黒板モード','class-mode:'+ (l.id==='social'?'mission':'storm'))}</div>${sources(l.sourceIds)}</section>`}`;}

/* RC15: picture worksheet, using existing scenario and answer data directly. */
function pictureWorksheetView(l){
 const p=l.picturePaper,scene=D.discoveries.find(s=>s.id===p.scene),m=D.missions.find(x=>x.id===p.mission),q=m.steps.find(x=>x.id===p.question),easy=D.easyMissions[m.id],row=easy?.steps?.[q.id],media=D.sceneMedia[scene.id],choices=orderedChoices(q,l.id),risk=scene.tiles.filter(x=>x.risk),correct=choices.find(x=>x.safe);
 const refs=[...new Set([...scene.sourceIds,...q.sourceIds,...l.sourceIds])].map(id=>D.sources[id]).filter(Boolean);
 return `<div class="panel worksheet-controls no-print"><h3>絵で考えるワークシート</h3><div class="flex">${['A4','A3'].map(x=>btn(x+' 縦','worksheet-paper:'+x,'',`aria-pressed="${paperSize===x}"`)).join('')}${btn(worksheetKey?'児童用に切り替える':'先生用の解答例を見る','worksheet-key','',`aria-pressed="${worksheetKey}"`)}${btn('印刷・PDF保存','print','primary')}${btn('指導案に戻る','worksheet-close')}</div><p class="muted">絵・口頭・短い文で答えられます。印刷画面で用紙設定を確認してください。</p></div>
 <article class="worksheet picture-worksheet ${paperSize.toLowerCase()}" data-picture-lesson="${l.id}"><div class="ws-brand">まなびたね / 防災ミッション <span>${worksheetKey?'先生用・解答例':'児童用'} / ${esc(l.grade)}</span></div><h2>${esc(p.title)}</h2><div class="picture-paper-name">日付：　　　月　　　日　　　名前：</div>
 <section class="picture-paper-observe"><h3>1　${esc(p.observation)}</h3><figure class="picture-paper-figure"><img src="${esc(media.path)}" alt="${esc(media.alt)}" width="883" height="440" loading="eager"><figcaption>学習用の架空の絵。絵だけで実際の安全性は判断できません。</figcaption></figure>${worksheetKey?`<p class="picture-answer">注意点の例（観察カードより）：${risk.map(x=>esc(x.label)).join('／')}。絵にない条件も観察カードで説明する。</p>`:''}</section>
 <section class="picture-paper-choice"><h3>2　${esc(easy?.title||m.title)}　${esc(row?.[0]||q.question)}</h3><p class="picture-paper-context">${esc(easy?.context||m.context)}${q.id==='call'?' 安全な 場所に 出た あとの 問題です。':''}</p><div class="picture-options">${choices.map((c,i)=>`<div class="picture-option${worksheetKey&&c.safe?' picture-correct':''}" data-paper-choice="${c.id}"><span>${worksheetKey&&c.safe?'✓':'□'}</span><b>${i+1}</b><span>${esc(row?.[1]?.[c.id]||c.text)}</span></div>`).join('')}</div>${worksheetKey?`<p class="picture-answer"><strong>解答例：</strong>${esc(correct.reason)}　${esc(q.principle)}</p>`:''}</section>
 <section class="picture-paper-reflect"><h3>3　${esc(p.reflection)}</h3>${worksheetKey?`<div class="picture-answer">${esc(p.reflectionExample)}</div>`:'<div class="picture-draw-box"><span>え・ことば</span><i></i><i></i></div>'}</section>
 <div class="picture-paper-foot">架空の条件で考える学習用です。実際の災害時は周囲の安全と学校・自治体などの情報を優先します。名前欄は紙のみです。<br>参考：${refs.map(x=>esc(x.name)).join('／')}（出典URL・確認日はアプリ内の出典欄）。専門家レビュー前の開発検証版。</div></article>`;}

function worksheetView(l){if(l.picturePaper)return pictureWorksheetView(l);const timeline=l.id==='integrated',science=l.id==='science';if(timeline&&worksheetFormat!=='work')return timelinePaperView();return `<div class="panel worksheet-controls no-print"><h3>ワークシートの設定</h3>${timeline?worksheetFormatControls():''}<div class="flex">${['A4','A3'].map(x=>btn(x+' 縦','worksheet-paper:'+x,'',`aria-pressed="${paperSize===x}"`)).join('')}${btn(worksheetKey?'児童用に切り替える':'先生用の解答例を見る','worksheet-key','',`aria-pressed="${worksheetKey}"`)}${btn('印刷・PDF保存','print','primary')}${btn('指導案に戻る','worksheet-close')}</div><p class="muted">${paperSize}縦・${worksheetKey?'先生用解答例':'児童用（空欄）'}。印刷画面で用紙設定を確認してください。</p></div><article class="worksheet ${paperSize.toLowerCase()}${l.id==='local-inquiry'?' ws-local':''}"><div class="ws-brand">まなびたね / 防災ミッション <span>${worksheetKey?'先生用・解答例':'児童用'} / ${esc(l.subject)}</span></div><h2>${esc(l.title)}</h2><div class="ws-name">日付：　　　　月　　　日　　名前：</div><div class="ws-goal"><b>学習問題</b> ${esc(l.question)}</div>${science?stormTable(D.storm.steps):l.id==='social'?`<div class="ws-map"><p>架空の町・洪水の想定（模式図）</p><div class="ws-map-grid">${D.mapCells.map(c=>`<div class="ws-zone-${c.zone}">${esc(c.label)}<small>${({outside:'区域外',flood:'想定浸水区域',river:'川・通行注意'})[c.zone]}</small>${c.id==='shelter'?'<b>洪水に対応する指定緊急避難場所</b>':c.id==='gym'?'<b>地震向け（洪水向けではない）</b>':''}</div>`).join('')}</div><small>架空の設定です。区域外でも他の災害・経路・開設状況を確認する。</small></div>`:l.id==='earth-science'?`<div class="ws-models"><figure><canvas data-model="quake" data-step="0" width="800" height="400" role="img" aria-label="地層のずれの前"></canvas><figcaption>A 地震の前（模式図）</figcaption></figure><figure><canvas data-model="quake" data-step="1" width="800" height="400" role="img" aria-label="地層のずれの後"></canvas><figcaption>B 岩盤がずれた後（模式図）</figcaption></figure><figure><canvas data-model="volcano" data-step="0" width="800" height="400" role="img" aria-label="噴火の前"></canvas><figcaption>C 噴火の前（模式図）</figcaption></figure><figure><canvas data-model="volcano" data-step="3" width="800" height="400" role="img" aria-label="溶岩と堆積物による土地の変化"></canvas><figcaption>D 土地が変化した例（模式図）</figcaption></figure></div>`:''}${l.prompts.map((x,i)=>`<section class="ws-question"><h3>${i+1}　${esc(x)}</h3>${timeline&&i===1?`<table class="ws-timeline"><thead><tr><th>段階</th><th>行動と理由</th></tr></thead><tbody>${D.stages.map(s=>`<tr><th>${esc(s.name.replace('相当／','／'))}</th><td>${worksheetKey?esc(({normal:'家族で災害別の避難先・経路・連絡方法を確認する。',prepare:'公式情報を確かめ、持ち出し品や移動方法を確認する。状況に応じて早めに移動する。',early:'危険な場所から、移動に時間のかかる家族と早めに避難する。',evacuate:'危険な場所に残っている人は安全な場所へ避難する。すでに安全な場所なら状況を確認する。',urgent:'危険が切迫したときは、その場の状況で直ちに最善の安全確保。ここまで待たない。'})[s.id]):''}</td></tr>`).join('')}</tbody></table><small>レベル5を待たずに避難する。危険が迫る前の行動を考える。${worksheetKey?' 解答例は架空家族の条件に基づく。実際は家族・自治体情報と確認する。':''}</small>`:`<div class="ws-lines ${worksheetKey?'with-answer':''}">${worksheetKey?esc(l.answers[i]):Array.from({length:timeline?3: i===0?2:4},()=>'<span class="ws-line" aria-hidden="true"></span>').join('')}</div>`}${l.id==='local-inquiry'&&i===1?`<div class="ws-sketch"><b>地図スケッチ・凡例</b><small>${worksheetKey?'例：川、低地、洪水に対応する避難先、経路の注意点を記号で表す。地図の想定条件も確認する。':'調べた地点を簡単な図にし、地形・危険箇所・避難先と凡例を書き込もう。個人の住所は書かない。'}</small><div class="ws-sketch-box"></div></div>`:''}</section>`).join('')}<div class="ws-foot"><b>家族や地域で確かめよう</b>　実際の災害時は、自治体・気象庁・学校等の情報を確認。架空のデータは予報・避難時刻の計算に使えません。<br>参考：${l.id==='earth-science'?'文部科学省学習指導要領・気象庁 地震発生のしくみ／火山噴火の仕組み・火山噴出物に関する用語':l.id==='local-inquiry'?'国土交通省 防災ポータル・国土地理院 ハザードマップ／避難場所・防災庁 指定緊急避難場所・指定避難所':'文部科学省学習指導要領・国土交通省防災教育ポータル・内閣府避難情報ガイドライン'}（2026-12-07確認）</div></article>`;}
function lessonAction(key,v){const keys=['lesson-select','lesson-grade','lesson-topic','lesson-filter-reset','worksheet-format','worksheet-open','worksheet-close','worksheet-paper','worksheet-key','class-mode','class-project','class-tally','class-vote','class-reset','class-prev','class-next','class-reveal'];if(!keys.includes(key))return false;let focusAction=key+(v?':'+v:'');switch(key){case'lesson-grade':case'lesson-topic':case'lesson-filter-reset':{if(route!=='lab'||labTab!=='lesson')return true;if(key==='lesson-grade'){if(!lessonGrades.some(x=>x[0]===v))return true;lessonGrade=v;}else if(key==='lesson-topic'){if(!lessonTopics.some(x=>x[0]===v))return true;lessonTopic=v;}else {lessonGrade='all';lessonTopic='all';}const visible=E.filterLessons(D.lessons,lessonGrade,lessonTopic);if(visible.length&&!visible.some(x=>x.id===lessonId))lessonId=visible[0].id;worksheetOpen=false;worksheetKey=false;worksheetFormat='work';break;}case'lesson-select':if(!D.lessons.some(x=>x.id===v))return true;if(!E.filterLessons(D.lessons,lessonGrade,lessonTopic).some(x=>x.id===v)){lessonGrade='all';lessonTopic='all';}lessonId=v;worksheetOpen=false;worksheetKey=false;worksheetFormat='work';break;case'worksheet-open':if(!E.filterLessons(D.lessons,lessonGrade,lessonTopic).some(x=>x.id===lessonId))return true;worksheetOpen=true;worksheetKey=false;worksheetFormat='work';break;case'worksheet-format':if(!worksheetOpen||lessonId!=='integrated'||!['work','cards','board'].includes(v))return true;worksheetFormat=v;worksheetKey=false;break;case'worksheet-close':worksheetOpen=false;worksheetFormat='work';break;case'worksheet-paper':if(!['A4','A3'].includes(v))return true;paperSize=v;break;case'worksheet-key':worksheetKey=!worksheetKey;break;case'class-mode':if(!['storm','mission'].includes(v))return true;stopModel();classMode=v;classIndex=0;classRevealed=false;labTab='class';route='lab';break;case'class-project':classProject=!classProject;break;case'class-tally':classTally=!classTally;break;case'class-vote':{if(route!=='lab'||labTab!=='class'||!classTally)return true;const [direction,id]=v.split(':');if(!['+','-'].includes(direction))return true;const a=activeClass();const next=E.updateClassVotes(classroomVotes[a.id]||{},a.ordered,id,direction==='+'?1:-1);if(next)classroomVotes[a.id]=next;break;}case'class-reset':{if(!confirm('この場面の挙手集計だけを消しますか？'))return true;delete classroomVotes[activeClass().id];break;}case'class-prev':classIndex=Math.max(0,classIndex-1);classRevealed=false;break;case'class-next':classIndex=Math.min(activeClass().length-1,classIndex+1);classRevealed=false;break;case'class-reveal':classRevealed=!classRevealed;break;}
render();const b=[...main.querySelectorAll('[data-action]')].find(b=>b.dataset.action===focusAction&&!b.disabled);(b||main).focus({preventScroll:true});if(key==='class-mode'||key==='worksheet-open'||key==='worksheet-close'||key==='worksheet-format')window.scrollTo({top:0,left:0,behavior:'instant'});return true;}

let bookId=null,bookAnswer=null,regionGroup=0,prefecture=null;
function bookView(){const q=D.encyclopedia.find(x=>x.id===bookId);if(!q)return `<section class="panel"><h2>防災図鑑</h2><p>自然現象の仕組みと、命を守るための行動をつなげよう。</p><p class="chip">学習済み ${Object.keys(state.book).length} / ${D.encyclopedia.length}</p><div class="grid book-grid">${D.encyclopedia.map(t=>`<button class="mode book-card" data-action="book-open:${t.id}">${t.media?`<img class="mode-image" src="${D.sceneMedia[t.media].path}" alt="" width="883" height="440" loading="lazy">`:`<span class="book-letter" aria-hidden="true">${esc(t.title.slice(0,1))}</span>`}<span class="tag">${esc(t.subject)}</span><strong><ruby>${esc(t.title)}<rt>${esc(t.reading)}</rt></ruby></strong><small>${state.book[t.id]?'学習済み・復習':'調べる'}</small></button>`).join('')}</div></section>`;const easy=state.settings.level==='easy',advanced=state.settings.level==='advanced';return `<section class="panel"><div class="flex no-print">${btn('← 図鑑一覧','book-list')}${btn('読み上げ','book-speak')}</div><p class="eyebrow">防災図鑑 / ${esc(q.subject)}</p><h2><ruby>${esc(q.title)}<rt>${esc(q.reading)}</rt></ruby></h2><div class="layout"><div>${q.media?scenePicture(q.media):'<p class="chip">文章で学ぶテーマ</p>'}<h3>どんな災害？</h3><p>${esc(easy?q.easy:q.standard)}</p>${advanced?`<p class="detail-note">${esc(q.advanced)}</p>`:''}<div class="flex no-print">${levelButtons()}</div></div><div><h3>命を守る行動</h3><p>${esc(q.action)}</p><h3>条件によって変わること</h3><p>${esc(q.condition)}</p><div class="book-quiz"><h3>考えてみよう</h3><p>${esc(q.question)}</p><div class="choices">${q.options.map((t,i)=>btn(esc(t),'book-answer:'+i,'choice',`aria-pressed="${bookAnswer===i}" ${bookAnswer!==null?'disabled':''}`)).join('')}</div>${bookAnswer===null?'':`<div class="feedback" role="status" data-safe="${bookAnswer===q.correct}"><strong>${bookAnswer===q.correct?'大切なことを確認できたね':'もう一度考えてみよう'}</strong><p>${esc(q.reason)}</p>${btn(bookAnswer===q.correct?'図鑑一覧へ':'再挑戦',bookAnswer===q.correct?'book-list':'book-retry','primary')}</div>`}</div>${sources(q.sourceIds)}</div></div></section>`;}
// Region and family notes are memory-only: no localStorage, backup, GPS or URL params.
let regionHazard='flood',localMode='research',familyHazard='flood';
const localDrafts=new Map(),familyDrafts=new Map();
const hazardInfo=id=>D.regionHazards.find(h=>h.id===id)||D.regionHazards[0];
function draftFor(mode){const key=mode==='family'?familyHazard:prefecture+'|'+regionHazard;const bank=mode==='family'?familyDrafts:localDrafts;if(!bank.has(key))bank.set(key,Object.create(null));return bank.get(key);}
function localLink(url,title,subtitle=''){return `<a class="map-link local-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(title)} ↗</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</a>`;}
function hazardButtons(mode,id){return `<div class="hazard-grid no-print" aria-label="災害の種類">${D.regionHazards.map(h=>btn(esc(h.label),`local-hazard:${mode}:${h.id}`,'',`aria-pressed="${id===h.id}"`)).join('')}</div>`;}
function noteFields(mode,fields){const draft=draftFor(mode);return `<div class="local-notes">${fields.map((f,i)=>`<section class="local-note"><label for="local-${mode}-${f.id}"><span class="step-badge">${i+1}</span>${esc(f.label)}</label><p class="muted">${esc(f.help)}</p><textarea id="local-${mode}-${f.id}" data-local-note="${mode}:${f.id}" maxlength="120" autocomplete="off" spellcheck="false" placeholder="調べたこと・話し合ったこと（120字まで）">${esc(draft[f.id]||'')}</textarea><div class="print-only local-printed" data-local-print="${mode}:${f.id}">${esc(draft[f.id]||'')}</div></section>`).join('')}</div>`;}
function localPlan(){const h=hazardInfo(familyHazard);return `<section class="panel local-plan"><p class="eyebrow">家庭科・総合 / 家族と考える</p><h2>わが家の防災計画</h2><p>災害の種類ごとに家族で相談しよう。これは計画の下書きです。避難先・経路・開設状況を自治体に確認してください。</p>${hazardButtons('family',h.id)}<div class="local-context"><strong>${esc(h.label)}</strong><p>${esc(h.guide)}</p></div><p class="local-privacy no-print">入力はブラウザーのタブを開いている間だけ保持します。再読み込みで消えます。保存・バックアップ・外部送信されません。実名、住所、電話番号、健康情報は書かないでください。共有端末では印刷後に消去してください。</p>${noteFields('family',D.familyPlanFields)}<p>連絡・集合よりも命を守ることを優先します。災害の状況によって計画は見直してください。</p><div class="flex no-print">${btn('この計画を印刷・PDF保存','local-print:family','primary')}${btn('この災害の下書きを消去','local-clear:family')}${btn('全ての下書きを消去','local-clear-all')}${btn('備えチェックへ','local-mode:checks')}${btn('大雨のタイムラインを練習','nav:timeline')}</div>${sources(['homePrepare','evacPlaces','map','timeline'])}</section>`;}
function regionView(){const local=D.localSourceIds[prefecture],src=local?D.sources[local]:null,h=hazardInfo(regionHazard),portal=D.prefecturePortals[prefecture];return `<section class="panel region-start no-print"><p class="eyebrow">社会・総合 / 地域の防災を調べる</p><h2>地域防災探究</h2><p>先生や家族と公式資料を読み、地域の地形・危険・備えをつなげよう。調べる地域は保存・送信しません。</p><h3>1　地方を選ぶ</h3><div class="flex">${D.prefectureGroups.map(([name],i)=>btn(esc(name),'region-group:'+i,'',`aria-pressed="${regionGroup===i}"`)).join('')}</div><h3 style="margin-top:20px">2　都道府県を選ぶ</h3><div class="pref-grid">${D.prefectureGroups[regionGroup][1].map(name=>btn(esc(name),'pref:'+name,'',`aria-pressed="${prefecture===name}"`)).join('')}</div></section>${prefecture?`<section class="panel region-research"><p class="eyebrow">地域探究ノート / 公式資料を読む</p><h2>${esc(prefecture)}の防災資料を調べる</h2><div class="local-steps no-print"><span>01 資料を選ぶ</span><span>02 災害を選ぶ</span><span>03 根拠を記録</span></div><div class="local-sources no-print"><div><h3>公的な地図・地域情報</h3>${localLink(D.sources.mytown.url,'わがまちハザードマップ','市町村の資料を選ぶ')}${localLink(D.sources.map.url,'重ねるハザードマップ','リスク・土地の特徴を調べる')}${localLink(portal.url,prefecture+'の公式防災ポータル',portal.status==='retrieved'?'国土交通省リンク集掲載・取得済み（情報の最新性は現地で確認）':'国土交通省リンク集掲載・ページ内容未確認')}${src?localLink(src.url,src.name,'県の洪水資料'):''}${localLink(D.sources.prefDirectory.url,'全国の都道府県リンク集','個別のリンクが開けない場合')}</div><div><h3>避難先の調べ方</h3>${localLink(D.sources.gsiEvac.url,'国土地理院｜避難場所・避難所','災害種別と地図の表示方法')}${localLink(D.sources.hazardGuide.url,'地図の使い方','凡例、資料の選び方')}${localLink(D.sources.evacPlaces.url,'避難場所と避難所の違い','指定緊急避難場所は命を守る場所、指定避難所は滞在する施設')}${localLink(D.sources.municipalDirectory.url,'各自治体の防災情報','都道府県・市町村の情報を調べる')}</div></div><h3>3　調べる災害を選ぶ</h3>${hazardButtons('research',h.id)}<div class="local-context"><strong>${esc(h.label)}｜地形・場所の手がかり</strong><p>${esc(h.clues)}</p><p>${esc(h.guide)}</p></div><div class="local-distinction"><div><strong>指定緊急避難場所</strong><p>災害の危険から命を守るため、災害種別ごとに指定される場所。</p></div><div><strong>指定避難所</strong><p>被災した人が一定期間滞在する施設。同じ施設が両方に指定される場合もある。</p></div></div><h3>4　根拠を調査ノートにまとめる</h3><p class="local-privacy no-print">学校で指定された公共地点や架空の地点を調べよう。住所・実名・電話番号は入力しないでください。入力はタブ内の一時データで、再読み込みで消えます。保存・送信されません。</p>${noteFields('research',D.regionFields)}<p class="muted">地図の未掲載・区域外も安全とは限りません。指定と実際の開設状況は異なります。実災害時は最新の自治体・気象庁情報を確認してください。</p><div class="flex no-print">${btn('調査ノートを印刷・PDF保存','local-print:research','primary')}${btn('この下書きを消去','local-clear:research')}${btn('全ての下書きを消去','local-clear-all')}${btn('タイムラインの練習へ','nav:timeline')}${btn('わが家の防災計画へ','local-family')}</div>${sources(['prefDirectory','mytown','map','hazardGuide','evacPlaces','gsiEvac',...(local?[local]:[])])}</section>`:'<section class="panel"><p class="muted">都道府県を選ぶと、調べ学習の手順と公式リンクが表示されます。</p></section>'}`;}
function localAction(key,v){if(!key.startsWith('local-'))return false;const [mode,id]=v.split(':');if(key==='local-family'){route='lab';labTab='family';localMode='family';familyHazard=regionHazard;}else if(key==='local-mode'){if(!['checks','family'].includes(v)||route!=='lab'||labTab!=='family')return true;localMode=v;}else if(key==='local-hazard'){if(!D.regionHazards.some(h=>h.id===id))return true;if(mode==='research'&&route==='lab'&&labTab==='region'&&prefecture)regionHazard=id;else if(mode==='family'&&route==='lab'&&labTab==='family')familyHazard=id;else return true;}else if(key==='local-clear-all'){if(!confirm('すべての地域調査・家庭計画の下書きを消去しますか？'))return true;localDrafts.clear();familyDrafts.clear();}else if(key==='local-clear'){if(!['research','family'].includes(mode))return true;if(!confirm('この災害の下書きを消去しますか？'))return true;const draft=draftFor(mode);for(const k of Object.keys(draft))delete draft[k];}else if(key==='local-print'){if(!['research','family'].includes(mode))return true;window.print();return true;}else return true;render();const b=[...main.querySelectorAll('[data-action]')].find(x=>x.dataset.action===`${key}:${v}`);(b||main).focus();return true;}

let stormIndex=0,stormFeedback=null;
const stormDistance=d=>d===0?'町と同じ南北位置':`${d<0?'町の南':'町の北'} 約${Math.abs(d)} km`;
function stormTable(steps){return `<div class="storm-table-wrap"><table class="storm-table"><caption>架空の観測記録（各時点の直前1時間の雨量）</caption><thead><tr><th scope="col">時点</th><th scope="col">町<br>mm</th><th scope="col">上流<br>mm</th><th scope="col">水位<br>m</th></tr></thead><tbody>${steps.map(q=>`<tr><th scope="row">${esc(q.time)}</th><td>${q.rain}</td><td>${q.upstream}</td><td>${q.water.toFixed(1)}</td></tr>`).join('')}</tbody></table></div>`;}
function stormGraph(steps){return `<div class="storm-graph" aria-hidden="true"><div class="storm-legend"><span class="legend-town">町の雨</span><span class="legend-up">上流の雨</span></div>${steps.map(q=>`<div class="storm-graph-row"><span>${esc(q.time)}</span><div><div class="storm-track"><i class="storm-rain-town" style="width:${q.rain/50*100}%"></i></div><div class="storm-track"><i class="storm-rain-up" style="width:${q.upstream/50*100}%"></i></div></div><span class="storm-rain-values">${q.rain} / ${q.upstream}</span></div>`).join('')}<div class="storm-axis"><span>0</span><span>25</span><span>50 mm</span></div></div><div class="storm-graph storm-water-graph" aria-hidden="true"><div class="storm-legend"><span class="legend-water">川の水位</span></div>${steps.map(q=>`<div class="storm-graph-row"><span>${esc(q.time)}</span><div class="storm-track"><i class="storm-water-bar" style="width:${q.water/3*100}%"></i></div><span>${q.water.toFixed(1)} m</span></div>`).join('')}<div class="storm-axis"><span>0</span><span>1.5</span><span>3 m</span></div></div><p class="muted">横棒は各時点の値の比較。時点の間隔は一定ではありません。水位は基準からの高さで、水深や浸水深ではありません。</p>`;}
function stormView(){const steps=D.storm.steps,done=state.storm.passed.length,finished=stormIndex===steps.length,q=steps[stormIndex];const top=`<section class="storm-head"><p class="eyebrow">理科・算数・社会・総合 / 体験する</p><h2>台風接近シミュレーター</h2><p>台風が近づく架空の町で、情報を読み取って家族の行動を考えよう。</p><p class="storm-warning">教材用の架空データ・架空の避難情報です。実際の台風や川の予測ではありません。警戒レベルを雨量・水位から計算する仕組みはありません。</p><div class="storm-progress"><strong>${done} / ${steps.length} 場面を確認済み</strong><progress max="${steps.length}" value="${done}" aria-label="学習の進み具合"></progress></div><div class="storm-stepper no-print">${steps.map((x,i)=>btn(`<small>${i+1}</small>${esc(x.time)}<span>${i<done?'確認済み':i===done?'学習可能':'未解放'}</span>`,'storm-index:'+i,'storm-step',`aria-current="${stormIndex===i?'step':'false'}" ${i>done?'disabled':''}`)).join('')}${btn('振り返り','storm-index:'+steps.length,'storm-step',`aria-current="${finished?'step':'false'}" ${done<steps.length?'disabled':''}`)}</div></section>`;if(finished)return top+`<section class="panel storm-summary"><p class="eyebrow">学習の振り返り</p><h2>資料から、早めの行動を考えられたね</h2><p>町の雨が弱くなっても川の水位は上がることがあります。台風の進み方だけで判断せず、地域と家族の状況を確認しよう。</p>${stormGraph(steps)}${stormTable(steps)}<h3>この家族の行動の記録</h3><ol class="storm-actions">${steps.map(x=>`<li><strong>${esc(x.time)}</strong><p>${esc(x.action)}</p>${state.storm.first[x.id]?`<small>最初の選択：${esc(x.choices.find(c=>c.id===state.storm.first[x.id])?.text||'')}</small>`:''}</li>`).join('')}</ol><div class="detail-note"><h3>話し合ってみよう</h3><p>① 雨量が減ったのに水位が上がったのはなぜ？　② 避難に時間がかかる人がいると、いつ準備を始める？　③ 自分の地域では何を調べる？</p></div><p class="muted">ここではレベル5になる前に安全な場所へ移動できた例を学びました。実際に危険が切迫し外への移動が危険な場合は、その状況で最善の安全確保を行います。</p><div class="flex no-print">${btn('マイ・タイムラインを作る','nav:timeline','primary')}${btn('地域の資料を調べる','lab:region')}${btn('振り返りを印刷・PDF保存','print')}${btn('最初の場面を復習','storm-index:0')}</div>${sources(['typhoon','rainPortal','level','timeline','teacherFlood'])}</section>`;
const c=q.choices.find(x=>x.id===stormFeedback),seen=steps.slice(0,stormIndex+1),pos=(q.distance+1000)/1300*100,town=1000/1300*100;return top+`<section class="panel storm-scene"><div class="storm-scene-top"><div><p class="eyebrow">場面 ${stormIndex+1} / ${steps.length}・${esc(q.subject)}</p><h2>${esc(q.time)}</h2><p>${esc(D.storm.family)}</p></div><span class="storm-location">家族の場所：${esc(q.location)}</span></div><div class="storm-dash"><div class="storm-position"><h3>台風の中心位置（模式図）</h3><p class="storm-distance">${stormDistance(q.distance)}</p><div class="storm-ruler" aria-hidden="true"><span class="storm-town" style="left:${town}%"><b>町</b></span><span class="storm-center" style="left:${pos}%"><i></i></span></div><div class="storm-ruler-labels"><span>南 1000 km</span><span>北 300 km</span></div><p class="muted">架空の南北位置だけを表示。実地図・予報円・台風の大きさではありません。</p></div><div class="storm-metrics"><div><span>町の雨量</span><strong>${q.rain}<small> mm</small></strong></div><div><span>上流の雨量</span><strong>${q.upstream}<small> mm</small></strong></div><div><span>川の水位</span><strong>${q.water.toFixed(1)}<small> m</small></strong></div></div></div><div class="storm-bulletin"><span>架空の町からのお知らせ</span><strong>${esc(q.notice)}</strong><p>${esc(q.info)}</p></div></section><div class="storm-study"><section class="panel storm-observe"><h3>資料を読んでみよう</h3>${stormGraph(seen)}${stormTable(seen)}<p class="muted">各記録は独立した架空の教材データです。数値から実際の避難時刻・水位の変化は求められません。</p></section><section class="panel storm-question"><div class="flex no-print">${btn('読み上げ','storm-speak')}${stormIndex<done?'<span class="chip">確認済みの場面を復習中</span>':''}</div><h2>${esc(q.question)}</h2><div class="choices">${orderedChoices(q,q.id).map(x=>btn(esc(x.text),'storm-answer:'+x.id,'choice',`aria-pressed="${stormFeedback===x.id}" ${c?'disabled':''}`)).join('')}</div>${c?`<div class="feedback" role="status" data-safe="${c.safe}"><strong>${c.safe?'判断の根拠を確認できたね':'資料と状況をもう一度確認しよう'}</strong><p>${esc(c.reason)}</p>${c.safe?`<p><strong>この場面の行動例</strong>${esc(q.action)}</p>${btn(stormIndex===steps.length-1?'体験を振り返る':'次の時点へ','storm-next','primary')}`:btn('考え直す','storm-retry','primary')}</div>`:''}${stormIndex<done&&!c?`<div class="flex no-print">${btn('次の時点へ','storm-next')}</div>`:''}${sources(q.sourceIds)}</section></div>`;}

let earthId=null,earthIndex=0,earthObserved=0,earthFeedback=null;
function earthView(){const lab=D.earthLabs.find(x=>x.id===earthId),passed=state.earthLab.passed;const total=D.earthLabs.reduce((n,l)=>n+l.steps.length,0);
const top=`<section class="earth-head"><p class="eyebrow">理科・社会・総合 / 比較して考える</p><h2>大地の変化・防災研究室</h2><p>自然現象のしくみを調べ、資料を根拠に命を守る行動を考えよう。</p><span class="chip">全 ${Object.keys(passed).length} / ${total} 課題 確認済み</span></section>`;
if(!lab)return top+`<div class="earth-grid">${D.earthLabs.map(l=>`<button class="earth-card ${l.theme}" data-action="earth-open:${l.id}"><span class="earth-num">研究室 ${l.icon}</span><strong><ruby>${esc(l.title.replace('研究室',''))}<rt>${esc(l.reading)}</rt></ruby>研究室</strong><span class="earth-subject">${esc(l.subject)}</span><p>${esc(l.description)}</p><span class="earth-progress">${l.steps.filter(q=>passed[l.id+':'+q.id]).length} / ${l.steps.length} 課題　→</span></button>`).join('')}</div><p class="muted">架空の観測例と模式的な資料を使います。実測・予測・避難経路の判定ではありません。</p>`;
const q=lab.steps[earthIndex],picked=q.observations[earthObserved],c=q.choices.find(x=>x.id===earthFeedback),key=lab.id+':'+q.id;
return top+`<div class="flex no-print">${btn('← 研究室一覧','earth-list')}${btn('読み上げ','earth-speak')}${passed[key]?'<span class="chip">確認済み</span>':''}</div><section class="earth-banner ${lab.theme}"><div><p class="eyebrow">研究室 ${lab.icon} / ${esc(lab.subject)}</p><h2>${esc(lab.title)}</h2><p>${esc(lab.description)}</p></div><span>${earthIndex+1} / ${lab.steps.length}</span></section><div class="earth-steps no-print">${lab.steps.map((item,i)=>btn((i+1)+'　'+esc(item.title)+(passed[lab.id+':'+item.id]?' ✓':''),'earth-step:'+i,'',`aria-pressed="${earthIndex===i}"`)).join('')}</div><div class="earth-study"><section class="panel earth-observe"><p class="eyebrow">${q.mode==='wave'||q.mode==='rain'?'架空の数値資料':'学習用の比較資料'}</p><h2>${esc(q.title)}</h2><p>${esc(q.context)}</p><h3>資料を選んで比べよう</h3><div class="earth-observations">${q.observations.map((o,i)=>`<button data-action="earth-observe:${i}" aria-pressed="${earthObserved===i}" class="earth-observation"><span>${esc(o.label)}</span><strong>${esc(o.value)}</strong>${q.mode==='wave'?`<span class="earth-bar" aria-hidden="true"><i style="width:${(Number.parseFloat(o.value)/Math.max(...q.observations.map(x=>Number.parseFloat(x.value))))*100}%"></i></span>`:''}</button>`).join('')}</div><div class="earth-detail" role="status"><strong>${esc(picked.label)}</strong><p>${esc(picked.detail)}</p></div>${q.mode==='rain'?'<p class="muted">表示順：直前1時間 / 直前24時間の合計。観測例であり警報の基準ではありません。</p>':''}${q.mode==='wave'?'<p class="muted">棒の長さは例の波高を比較するための表示。到達時刻・安全性は示しません。</p>':''}</section><section class="panel earth-question"><p class="eyebrow">資料を根拠に考える</p><h2>${esc(q.question)}</h2><div class="choices">${orderedChoices(q,lab.id+q.id).map(x=>btn(esc(x.text),'earth-answer:'+x.id,'choice',`aria-pressed="${earthFeedback===x.id}" ${c?'disabled':''}`)).join('')}</div>${c?`<div class="feedback" role="status" data-safe="${c.safe}"><strong>${c.safe?'根拠を確認できたね':'もう一度、資料を見て考えよう'}</strong><p>${esc(c.reason)}</p>${c.safe?`<p><strong>命を守る行動</strong><br>${esc(q.action)}</p><p><strong>もっと考えよう</strong><br>${esc(q.reflection)}</p>${btn(earthIndex===lab.steps.length-1?'研究室一覧へ':'次の課題へ',earthIndex===lab.steps.length-1?'earth-list':'earth-next','primary')}`:btn('考え直す','earth-retry','primary')}</div>`:''}${sources(q.sourceIds)}<p class="muted">実際の災害時は、気象庁・自治体・学校などの最新情報を確認し、状況に応じて安全を確保してください。</p></section></div>`;
}
function earthAction(key,v){if(!key.startsWith('earth-'))return false;const lab=D.earthLabs.find(x=>x.id===earthId),q=lab?.steps[earthIndex];if(key==='earth-open'){if(!D.earthLabs.some(x=>x.id===v))return true;earthId=v;earthIndex=0;earthObserved=0;earthFeedback=null;}else if(key==='earth-list'){earthId=null;earthIndex=0;earthFeedback=null;earthObserved=0;}else if(!q)return true;else if(key==='earth-observe'){const i=Number(v);if(!Number.isInteger(i)||!q.observations[i])return true;earthObserved=i;}else if(key==='earth-step'||key==='earth-next'){const i=key==='earth-next'?earthIndex+1:Number(v);if(!Number.isInteger(i)||!lab.steps[i])return true;earthIndex=i;earthObserved=0;earthFeedback=null;}else if(key==='earth-answer'){if(earthFeedback!==null||!E.recordEarth(state.earthLab,lab.id,q.id,v,D))return true;earthFeedback=v;save();}else if(key==='earth-retry'){earthFeedback=null;}else if(key==='earth-speak'){speak(`${q.title}。${q.context}。${q.observations.map(o=>o.label+'。'+o.value+'。'+o.detail).join('。')}。${q.question}。${q.choices.map(c=>c.text).join('。')}`);return true;}else return false;render();const focus=key==='earth-answer'?main.querySelector('.earth-question .feedback'):key==='earth-observe'?[...main.querySelectorAll('[data-action]')].find(b=>b.dataset.action==='earth-observe:'+v):main.querySelector('.earth-banner h2')||main.querySelector('.earth-head h2');if(focus){if(focus.tagName!=='BUTTON')focus.tabIndex=-1;focus.focus();}return true;}

// Phase 2F: learner-controlled qualitative models; no physical or forecast calculations.
let modelId=null,modelStep=0,modelAnswer=null,modelSeen=new Set(),modelTimer=null,modelPlaying=false;
function stopModel(){if(modelTimer!==null)clearTimeout(modelTimer);modelTimer=null;modelPlaying=false;}
function modelList(){return `<section class="model-head"><p class="eyebrow">小6理科・中学理科 / 仕組みを観察</p><h2>大地と水の変化を見てみよう</h2><p>イラストと段階別の模式図から、どこがどう変わるか考えよう。</p><span class="chip">${Object.keys(state.mechanisms).length} / ${D.mechanisms.length} テーマ確認済み</span></section><div class="model-grid">${D.mechanisms.map(m=>`<button class="model-card" data-action="model-open:${m.id}"><img src="${D.sceneMedia['geo-'+m.image].path}" alt="" loading="lazy" width="860" height="428"><div><span class="tag">4段階の観察</span><strong><ruby>${esc(m.title)}<rt>${esc(m.reading)}</rt></ruby></strong><p>${esc(m.summary)}</p><small>${state.mechanisms[m.id]?'✓ 確認済み・復習する':'観察を始める →'}</small></div></button>`).join('')}</div><p class="muted">情景はGPT Imagesで生成した架空の挿絵です。模式図の時間、距離、形は縮尺なし。災害の発生や規模は予測しません。</p>`;}
function mechanismView(){const m=D.mechanisms.find(x=>x.id===modelId);if(!m)return modelList();const s=m.stages[modelStep],ready=modelSeen.size===m.stages.length,answered=modelAnswer!==null,correct=answered&&modelAnswer===m.correct;return `<section class="panel model-panel"><div class="flex no-print">${btn('← テーマ一覧','model-list')}${btn('読み上げ','model-speak')}${btn('資料比較へ','lab:earth')}</div><p class="eyebrow">自然現象の仕組み / ${modelStep+1}・4</p><h2><ruby>${esc(m.title)}<rt>${esc(m.reading)}</rt></ruby></h2><div class="model-tabs no-print">${m.stages.map((st,i)=>btn(`<span>${i+1}</span>${esc(st[0])}`,'model-step:'+i,'',`aria-pressed="${i===modelStep}"`)).join('')}</div><div class="model-layout"><figure class="model-figure"><canvas class="model-canvas" data-model="${m.id}" data-step="${modelStep}" width="800" height="400" role="img" aria-label="${esc(s[0]+'。'+s[1]+'。'+s[2])}">${esc(s[1])}</canvas><figcaption>しくみの模式図・縮尺なし／実際の発生時間・規模とは異なります。</figcaption></figure><div class="model-explain"><span class="tag">STEP ${modelStep+1} / 4</span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><div class="model-observe"><strong>観察ポイント</strong><p>${esc(s[2])}</p></div><div class="model-control no-print">${btn('← 前の段階','model-prev','',modelStep===0?'disabled':'')}${btn('次の段階 →','model-next','primary',modelStep===3?'disabled':'')}${btn(modelPlaying?'一時停止':'最初から再生','model-play','',`aria-pressed="${modelPlaying}"`)}</div><p class="muted">${modelSeen.size} / 4 段階を表示済み。自分のペースで繰り返し見よう。</p></div></div><details class="model-photo"><summary>情景イラストを見る（架空の風景）</summary>${scenePicture('geo-'+m.image)}</details><section class="model-quiz"><h3>考えてみよう</h3>${ready?`<p>${esc(m.question)}</p><div class="choices">${m.options.map((t,i)=>btn(esc(t),'model-answer:'+i,'choice',`${answered?'disabled':''} aria-pressed="${modelAnswer===i}"`)).join('')}</div>${answered?`<div class="feedback" role="status" data-safe="${correct}"><strong>${correct?'観察したことを確かめられたね':'もう一度、仕組みを考えよう'}</strong><p>${esc(m.reason)}</p>${correct?`<p><strong>命を守る行動</strong>${esc(m.action)}</p>${btn('テーマ一覧へ','model-list','primary')}`:btn('考え直す','model-retry','primary')}</div>`:''}`:'<p>4つの段階を表示してから確認問題に挑戦しよう。</p>'}</section>${sources(m.sourceIds)}<p class="muted">この図は現象の一例。実際の防災情報・避難先・規制区域の判断には使えません。</p></section>`;}
function scheduleModel(){if(!modelPlaying)return;modelTimer=setTimeout(()=>{modelTimer=null;if(route!=='lab'||labTab!=='mechanism'||!modelId){stopModel();return}if(modelStep===3){stopModel();render();return}modelStep++;modelSeen.add(modelStep);if(modelStep===3)stopModel();const hadFocus=document.activeElement?.dataset?.action;render();if(hadFocus==='model-play')main.querySelector('[data-action="model-play"]')?.focus({preventScroll:true});scheduleModel();},2600);}
function modelAction(key,v){if(!key.startsWith('model-'))return false;if(route!=='lab'||labTab!=='mechanism')return true;const m=D.mechanisms.find(x=>x.id===modelId);if(key==='model-open'){if(!D.mechanisms.some(x=>x.id===v))return true;stopModel();modelId=v;modelStep=0;modelAnswer=null;modelSeen=new Set([0]);}else if(key==='model-list'){stopModel();modelId=null;}else if(!m)return true;else if(key==='model-play'){if(modelPlaying)stopModel();else{stopModel();modelStep=0;modelSeen.add(0);modelPlaying=true;scheduleModel();}}else if(key==='model-step'||key==='model-prev'||key==='model-next'){stopModel();const n=key==='model-prev'?modelStep-1:key==='model-next'?modelStep+1:Number(v);if(!Number.isInteger(n)||n<0||n>3)return true;modelStep=n;modelSeen.add(n);}else if(key==='model-answer'){stopModel();const i=Number(v);if(modelSeen.size!==4||modelAnswer!==null||!Number.isInteger(i)||i<0||i>=m.options.length)return true;modelAnswer=i;if(i===m.correct){state.mechanisms[m.id]=true;save();}}else if(key==='model-retry'){modelAnswer=null;}else if(key==='model-speak'){const s=m.stages[modelStep];speak(`${m.title}。${s.join('。')}`);return true;}else return false;render();const f=key==='model-answer'?main.querySelector('.model-quiz .feedback'):key==='model-open'||key==='model-list'?main.querySelector('.model-panel h2,.model-head h2'):[...main.querySelectorAll('[data-action]')].find(b=>b.dataset.action===(key==='model-play'?'model-play':`model-step:${modelStep}`));if(f){if(f.tagName!=='BUTTON')f.tabIndex=-1;f.focus({preventScroll:true});}return true;}
// Draw all physical relationships from deterministic geometry, not generated pictures.
function drawMechanism(canvas,id,step){const c=canvas.getContext('2d');if(!c)return;const W=800,H=400;c.clearRect(0,0,W,H);c.fillStyle='#e5f1fa';c.fillRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';
 const poly=(a,fill,stroke='#324957',lw=2)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const line=(a,color='#304b59',lw=3,dash=[])=>{c.beginPath();c.setLineDash(dash);a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=lw;c.stroke();c.setLineDash([])};
 const circle=(x,y,r,fill,stroke=null,lw=2,dash=[])=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.setLineDash(dash);c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();c.setLineDash([])}};
 const label=(t,x,y,align='left')=>{c.font='bold 22px "BIZ UDPGothic", "Yu Gothic", sans-serif';c.textAlign=align;c.textBaseline='middle';const w=c.measureText(t).width;c.fillStyle='#fffef4ee';c.fillRect(x-(align==='center'?w/2:align==='right'?w:0)-7,y-15,w+14,30);c.fillStyle='#18354b';c.fillText(t,x,y)};
 const arrow=(x1,y1,x2,y2,color='#246a85')=>{line([[x1,y1],[x2,y2]],color,5);const a=Math.atan2(y2-y1,x2-x1);poly([[x2,y2],[x2-17*Math.cos(a-.48),y2-17*Math.sin(a-.48)],[x2-17*Math.cos(a+.48),y2-17*Math.sin(a+.48)]],color,null)};
 if(id==='quake'){
  const move=step>=1?35:0,colors=['#d9bb83','#a99b84','#e4ca95','#aa6954','#c5bca5'];
  function block(points,offset){c.save();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();for(let i=0;i<5;i++){c.fillStyle=colors[i];c.fillRect(0,105+i*65-offset,W,i===4?110:65);line([[0,105+i*65-offset],[W,105+i*65-offset]],'#6a5a48',2)}c.restore();poly(points,null,'#625444',3)}
  block([[0,105],[475,105],[315,400],[0,400]],0);block([[475+move*160/295,105-move],[800,105-move],[800,400],[315,400]],move);line([[475,105],[315,400]],'#483934',4,[10,6]);
  if(step===0){arrow(70,220,200,220,'#a34c34');arrow(730,220,600,220,'#a34c34');label('力',135,184,'center');label('力',665,184,'center');}
  if(step>=1){label('断層',512,153);arrow(500,220,500,160,'#9f4d36');circle(396,251,8,'#a13b35','#fff',2);label('震源',352,285,'right');}
  if(step>=2){c.save();c.beginPath();c.rect(0,105,W,295);c.clip();const rad=step===2?110:205;circle(396,251,rad,null,'#18687e',5);circle(396,251,rad*.56,null,'#9e492b',5,[10,8]);c.restore();label('P波（実線）',55,348);label('S波（破線）',550,348);}
  if(step===3){label('地表の揺れ',400,32,'center');arrow(220,75,180,75,'#a34c34');arrow(250,75,290,75,'#a34c34');}
 }else if(id==='tsunami'){
  const base=[[0,340],[170,340],[235,310],[400,310],[510,280],[630,220],[700,155],[800,85],[800,400],[0,400]];
  const land=base.map(([x,y],i)=>[x,step>0&&i===2?y-33:step>0&&i===3?y-33:y]);
  const water=[];for(let x=0;x<=800;x+=5){let y=120;if(step===1)y-=28*Math.exp(-((x-315)**2)/5000);if(step===2)y-=19*Math.exp(-((x-135)**2)/3500)+24*Math.exp(-((x-505)**2)/3500);if(step===3)y-=48*Math.exp(-((x-640)**2)/1800)+10*Math.exp(-((x-260)**2)/4000);water.push([x,y]);}poly([...water,[800,400],[0,400]],'#7cbddd','#246b85');line(water,'#246b85',4);poly(land,'#c9ac7e','#725d42');label('深い海',80,175);label('浅い海',590,175);label('陸地',737,236,'center');
  if(step===0)label('海底',305,365,'center');if(step===1){arrow(315,295,315,248);arrow(315,153,315,90);label('海底の隆起',210,365);}
  if(step===2){arrow(286,75,110,75);arrow(430,75,590,75);label('波が広がる',365,35,'center');}if(step===3){arrow(515,65,610,65);label('岸に近い波',640,35,'center');}
 }else if(id==='volcano'){
  const mountain=[[0,335],[125,315],[220,245],[310,136],[360,70],[395,96],[430,70],[490,155],[590,260],[705,315],[800,335],[800,400],[0,400]];poly(mountain,'#ad9b83','#655b53',3);line([[0,345],[125,325],[220,265],[315,170]],'#d9ccaf',12);line([[490,190],[590,283],[705,333]],'#d9ccaf',12);
  c.beginPath();c.ellipse(398,340,100,37,0,0,Math.PI*2);c.fillStyle='#ed8b44';c.fill();c.strokeStyle='#954125';c.lineWidth=3;c.stroke();label('マグマ',398,343,'center');
  if(step>=1){const top=step===1?173:95;poly([[374,308],[384,top],[409,top],[420,310]],'#ed8b44','#954125',3);for(let i=0;i<4;i++)circle(398,top+14+i*17,5,'#fff4cd','#954125');arrow(450,270,450,180,'#a64622');label('上昇する例',470,218);}
  if(step>=2){for(let i=0;i<7;i++)circle(396+Math.sin(i*2)*((i+1)*11),75-i*7,12+i*3,'#737e86','#56636b',1);label('火山灰など',565,40,'center');arrow(445,60,540,30,'#58656d');}
  if(step===3){line([[421,96],[456,133],[503,195],[577,271],[625,292]],'#a64825',18);line([[421,96],[456,133],[503,195],[577,271],[625,292]],'#f3a64e',8);for(let i=0;i<15;i++)circle(500+i*18,294+(i%3)*8,3,'#565e63');label('溶岩・堆積物',580,350,'center');}
 }else if(id==='slope'){
  const original=[[0,110],[220,110],[320,140],[410,215],[490,290],[600,330],[800,330],[800,400],[0,400]],after=[[0,110],[220,110],[290,148],[330,235],[460,315],[490,330],[800,330],[800,400],[0,400]],land=step===3?after:original;poly(land,'#c7a276','#7a5f43',3);c.save();c.beginPath();land.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();line([[0,215],[225,215],[430,330],[800,380]],'#94744f',38);if(step>=2){c.fillStyle='#78b9cf88';c.fillRect(0,235,570,150);for(let y=245;y<385;y+=18)for(let x=15;x<570;x+=21)circle(x,y,3,'#286d85');}c.restore();
  if(step>=1&&step<=2){for(let x=40;x<760;x+=46)line([[x,25],[x-15,65]],'#417d9a',3);for(const [x,y] of [[115,120],[240,134],[360,189]])arrow(x,y,x+8,y+60);label('雨水の浸透',115,85);}
  if(step===2)label('水分が増えた例',180,290);if(step===3){poly([[365,260],[420,292],[480,310],[565,316],[635,330],[635,357],[430,357],[380,320]],'#a98153','#6a503a',3);line(original.slice(2,6),'#766345',3,[8,7]);arrow(384,200,507,300,'#9d4a31');label('崩れた土砂',550,370,'center');label('変化前の斜面（破線）',488,180,'center');}if(step===0)label('土や岩石',115,195);
 }
}
function paintMechanisms(){for(const canvas of main.querySelectorAll('canvas[data-model]'))drawMechanism(canvas,canvas.dataset.model,Number(canvas.dataset.step));}

function labView(){const views={mechanism:mechanismView,earth:earthView,storm:stormView,research:researchView,discovery:discoveryView,map:mapView,stock:stockView,family:familyView,book:bookView,region:regionView,lesson:lessonView,class:classView};return labMenu()+views[labTab]();}
function labAction(key,v){if(localAction(key,v))return true;if(modelAction(key,v))return true;if(earthAction(key,v))return true;if(lessonAction(key,v))return true;switch(key){case'lab':if(!labRoutes.some(r=>r[0]===v))return false;stopModel();labTab=v;route='lab';if(v==='mechanism'){modelId=null;modelStep=0;modelAnswer=null;modelSeen=new Set();}if(v==='earth'){earthId=null;earthIndex=0;earthObserved=0;earthFeedback=null;}if(v==='lesson'){worksheetOpen=false;worksheetFormat='work';}if(v==='family')localMode='checks';if(v==='class')classRevealed=false;if(v==='book'){bookId=null;bookAnswer=null}if(v==='storm'){stormIndex=state.storm.passed.length;stormFeedback=null}break;case'storm-index':{const i=Number(v);if(!Number.isInteger(i)||i<0||i>state.storm.passed.length||i>D.storm.steps.length)return true;stormIndex=i;stormFeedback=null;break;}case'storm-answer':{if(stormFeedback!==null||!E.recordStorm(state.storm,stormIndex,v,D))return true;stormFeedback=v;save();break;}case'storm-retry':stormFeedback=null;break;case'storm-next':if(stormIndex>=D.storm.steps.length||stormIndex>=state.storm.passed.length)return true;stormIndex++;stormFeedback=null;break;case'storm-speak':{const q=D.storm.steps[stormIndex];if(q)speak(`${q.time}。${q.info}。${q.notice}。${q.question}。${q.choices.map(c=>c.text).join('。')}`);return true;}case'book-open':if(!D.encyclopedia.some(q=>q.id===v))return true;bookId=v;bookAnswer=null;break;case'book-list':bookId=null;bookAnswer=null;break;case'book-retry':bookAnswer=null;break;case'book-speak':{const q=D.encyclopedia.find(x=>x.id===bookId);if(q)speak(`${q.title}。${state.settings.level==='easy'?q.easy:q.standard}。${q.action}。${q.condition}。${q.question}`);return true;}case'book-answer':{const q=D.encyclopedia.find(x=>x.id===bookId),i=Number(v);if(!q||bookAnswer!==null||!Number.isInteger(i)||i<0||i>=q.options.length)return true;bookAnswer=i;if(i===q.correct){state.book[q.id]=true;save()}break;}case'region-group':{const i=Number(v);if(!Number.isInteger(i)||!D.prefectureGroups[i])return true;regionGroup=i;prefecture=null;break;}case'pref':if(!D.prefectureGroups[regionGroup][1].includes(v))return true;prefecture=v;break;case'research':researchIndex=Number(v);researchFeedback=null;break;case'research-answer':if(researchFeedback)return true;researchFeedback=v;state.research[D.research[researchIndex].id]=v;save();break;case'research-retry':researchFeedback=null;break;case'discovery':discoveryIndex=Number(v);selectedTile=null;break;case'photo-tile':case'tile':{const sc=D.discoveries[discoveryIndex];if(!sc.tiles.some(t=>t.id===v))return true;selectedTile=v;state.discovery[sc.id]=[...new Set([...(state.discovery[sc.id]||[]),v])];save();break;}case'map-cell':mapCell=v;break;case'map-answer':if(mapFeedback)return true;mapFeedback=v;state.mapAnswer=v;save();break;case'map-retry':mapFeedback=null;break;case'people':state.stock.people=Number(v);save();break;case'days':state.stock.days=Number(v);save();break;case'family':case'bag':if(state[key][v])delete state[key][v];else state[key][v]=true;save();break;case'class-prev':classIndex=Math.max(0,classIndex-1);classRevealed=false;break;case'class-next':classIndex=Math.min(D.missions.length-1,classIndex+1);classRevealed=false;break;case'class-reveal':classRevealed=!classRevealed;break;default:return false;}render();const f=['storm-answer','research-answer','map-answer','tile','photo-tile','book-answer','map-cell','class-reveal'].includes(key)?main.querySelector(key==='map-answer'?'.map-answer-feedback':'.feedback'):null;if(f){f.tabIndex=-1;f.focus()}else {const b=[...main.querySelectorAll('[data-action]')].find(b=>b.dataset.action===(v?`${key}:${v}`:key));(b||main).focus()}return true;}

function render(){const ws=route==='lab'&&labTab==='lesson'&&worksheetOpen;const ps=route==='practice'&&practiceMode==='summary',pj=route==='project'&&projectMode==='summary',kt=route==='teachkit'&&kitMode==='sheet';document.body.classList.toggle('printing-teachkit',kt);document.body.classList.toggle('printing-practice',ps);document.body.classList.toggle('printing-project',pj);document.body.classList.toggle('printing-local',route==='lab'&&(labTab==='region'&&!!prefecture||labTab==='family'&&localMode==='family'));document.body.classList.toggle('projecting',route==='lab'&&labTab==='class'&&classProject);document.body.classList.toggle('printing-worksheet',ws);let pageStyle=document.getElementById('worksheet-page-style');if(!pageStyle){pageStyle=document.createElement('style');pageStyle.id='worksheet-page-style';document.head.append(pageStyle)}pageStyle.textContent=ws?'@page { size: '+paperSize+(worksheetFormat==='board'?' landscape':' portrait')+'; margin: 12mm; }':(ps||pj||kt)?'@page { size: A4 portrait; margin: 12mm; }':'';document.body.classList.toggle('mono',state.settings.mono);document.body.classList.toggle('easy',state.settings.level==='easy');document.querySelectorAll('nav [data-nav]').forEach(b=>{const yes=b.dataset.nav===(route==='done'?'mission':route);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});main.innerHTML=route==='home'?home():route==='mission'?missionView():route==='done'?missionDone():route==='inquiry'?inquiryView():route==='timeline'?timelineView():route==='lab'?labView():route==='review'?reviewView():route==='practice'?practiceView():route==='project'?projectView():route==='teachkit'?kitView():guide();main.insertAdjacentHTML('afterbegin',screenReadBar());if(route!=='home'){const bar=main.querySelector('.reading-tools');bar?.insertAdjacentHTML('afterend',gradeContextStrip()+kitReturnStrip());main.insertAdjacentHTML('beforeend',gradeActivityPanel());}paintMechanisms();applyNavigationRuby();}
function action(a){const colon=a.indexOf(':'),key=colon<0?a:a.slice(0,colon),v=colon<0?'':a.slice(colon+1);if(!['read-screen','speak','book-speak','stop-speech'].includes(key)&&'speechSynthesis'in window)speechSynthesis.cancel();if(kitAction(key,v))return;if(projectAction(key,v))return;if(practiceAction(key,v))return;if(reviewAction(key,v))return;if(timelineAction(key,v))return;if(labAction(key,v))return;switch(key){case'home-shortcut':{if(route!=='home')return;if(v==='grade'||v==='purpose'){focusHomeSection(v);return;}const dest={review:reviewCurrent()?'review-open-resume':'review-menu',practice:'practice-open',project:'project-open',teacher:'kit-open'};if(Object.hasOwn(dest,v))action(dest[v]);return;}case'home-go':{if(!homePurposes.some(g=>g.items.some(i=>i[1]===v)))return;if(v==='nav:mission'){hazard='all';place='all'}action(v);focusPageTop();return;}case'path':{if(!learningPaths.some(p=>p.id===v))return;state.settings.learningPath=v;save();render();main.querySelector('[data-action="path:'+v+'"]')?.focus({preventScroll:true});main.querySelector('.grade-progress-summary')?.scrollIntoView({block:'nearest',behavior:'instant'});return;}case'grade-free':{focusHomeSection('purpose');return;}case'grade-details':{const h=main.querySelector('#grade-activity-title');h?.focus({preventScroll:true});h?.scrollIntoView({block:'start',behavior:'instant'});return;}case'grade-easy-start':{if(route!=='home'||!['grade1','grade2'].includes(state.settings.learningPath))return;state.settings.level='easy';save();action('grade-next');return;}case'grade-next':{const p=learningPaths.find(x=>x.id===state.settings.learningPath);if(!p)return;const n=E.courseOverview(state,D,p.steps).next;if(n>=0)action('path-go:'+n);else nav('home');return;}case'grade-confirm':{const c=currentCourseStep();if(!c||!c.progress.rows[c.i].manual)return;const key=c.item[1];if(state.courseChecks[key])delete state.courseChecks[key];else state.courseChecks[key]=true;save();render();main.querySelector('[data-action=grade-confirm]')?.focus({preventScroll:true});return;}case'path-clear':delete state.settings.learningPath;save();render();main.querySelector('.grade-choice')?.focus();return;case'path-go':{const p=learningPaths.find(x=>x.id===state.settings.learningPath);const item=p?.steps[Number(v)];if(!item)return;const resume=E.courseResumeActions(state,D,item);action(item[1]);for(const next of resume)action(next);focusPageTop();return;}case'path-reading':state.settings.level=state.settings.level==='easy'?'standard':'easy';save();render();main.querySelector('[data-action=path-reading]')?.focus();return;case'lesson-scene':{const i=D.discoveries.findIndex(s=>s.id===v);if(i<0)return;action('lab:discovery');action('discovery:'+i);focusPageTop();return;}case'lesson-mission':{if(!D.missions.some(m=>m.id===v))return;action('start:'+v);focusPageTop();return;}case'lesson-book':{if(!D.encyclopedia.some(b=>b.id===v))return;action('lab:book');action('book-open:'+v);focusPageTop();return;}case'lesson-project':{const i=D.missions.findIndex(m=>m.id===v);if(i<0)return;action('class-mode:mission');classIndex=i;classRevealed=false;render();focusPageTop();return;}case'guide-lesson':action('lab:lesson');action('lesson-select:'+v);return;case'nav':return nav(v);case'level':if(!['easy','standard','advanced'].includes(v))return;state.settings.level=v;save();break;case'mono':state.settings.mono=!state.settings.mono;save();break;case'hazard':hazard=v;break;case'place':place=v;break;case'start':mission=D.missions.find(m=>m.id===v);step=0;answer=null;route='mission';break;case'mission-list':mission=null;answer=null;route='mission';break;case'answer':if(route==='mission'&&mission&&!answer)answer=v;else if(route==='inquiry'&&!inqFeedback){inqFeedback=v;state.inquiry[D.inquiry[inq].id]=v;save();}break;case'retry':answer=null;inqFeedback=null;break;case'next':if(!mission||!mission.steps[step].choices.some(c=>c.id===answer&&c.safe))return;if(step===mission.steps.length-1){state.completed[mission.id]=true;save();route='done'}else{step++;answer=null;}break;case'inq':inq=Number(v);inqFeedback=null;break;case'action':selection=v;checked=false;break;case'stage':if(selection){state.timeline[selection]=v;selection=null;checked=false;save()}break;case'remove':if(selection){delete state.timeline[selection];selection=null;checked=false;save()}break;case'check':checked=true;break;case'print':window.print();return;case'speak':readScreen();return;case'read-screen':readScreen();return;case'stop-speech':if('speechSynthesis'in window)speechSynthesis.cancel();return;case'toggle-easy':state.settings.level=state.settings.level==='easy'?'standard':'easy';save();render();main.querySelector('[data-action=toggle-easy]')?.focus();return;case'export':downloadJson(JSON.stringify(state,null,2),'bosai-mission-backup.json');return;case'export-original':if(locked&&loaded.raw!==undefined)downloadJson(loaded.raw,'bosai-mission-original.json');return;case'import':document.querySelector('#import-file').click();return;case'reset':if(!confirm('この端末の防災ミッションの学習記録を初期化しますか？ 必要なら先にバックアップしてください。'))return;if(!saveReplacement(E.blank()))return;for(const k of [E.PREVIOUS_KEY,E.V2_KEY,E.LEGACY_KEY]){try{localStorage.removeItem(k)}catch{status.textContent='現在の学習記録は初期化しましたが、旧版の記録を消去できませんでした。'}}break;default:return;}render();if(key==='answer'){const f=main.querySelector('.feedback');if(f){f.tabIndex=-1;f.focus()}}else if(key==='action'){const b=main.querySelector(`[data-action="action:${v}"]`);b?.focus()}else if(key==='stage'||key==='remove'){main.querySelector('.action-list button')?.focus()}else main.focus();}
document.addEventListener('pointerdown',timelinePointerDown);
document.addEventListener('pointermove',timelinePointerMove,{passive:false});
document.addEventListener('pointerup',timelinePointerEnd);
document.addEventListener('pointercancel',timelinePointerEnd);
document.addEventListener('click',e=>{if(timelineSuppressClick&&e.detail!==0){timelineSuppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.nav)nav(b.dataset.nav);else if(b.dataset.action)action(b.dataset.action);});
document.addEventListener('toggle',e=>{if(e.target.isConnected&&e.target.matches?.('.home-paths'))homePathOpen=e.target.open},true);
document.addEventListener('input',e=>{if(e.target.dataset.localNote){const [mode,id]=e.target.dataset.localNote.split(':');if(!['research','family'].includes(mode))return;const fields=mode==='research'?D.regionFields:D.familyPlanFields;if(!fields.some(f=>f.id===id))return;const value=e.target.value.slice(0,120);draftFor(mode)[id]=value;const out=main.querySelector(`[data-local-print="${mode}:${id}"]`);if(out)out.textContent=value;return;}if(e.target.id==='reflection'){state.reflection=e.target.value.slice(0,400);const p=document.querySelector("#print-reflection");if(p)p.textContent=state.reflection;save()}});
document.addEventListener('change',async e=>{if(e.target.id!=='import-file'||!e.target.files[0])return;try{if(e.target.files[0].size>1000000)throw Error('ファイルが大きすぎます');const next=E.validate(JSON.parse(await e.target.files[0].text()),D);if(!confirm('現在の学習記録をこのバックアップに置き換えますか？'))return;if(!saveReplacement(next))return;render();status.textContent='バックアップを読み込みました。';}catch(err){status.textContent='読み込めませんでした。現在の記録は変更していません。';}finally{e.target.value=''}});
render();
const connection=document.querySelector('#connection-status');let offlineReady=false,offlineFailed=false,updateWaiting=false;
function connectionStatus(){if(!connection)return;connection.textContent=!navigator.onLine?'オフライン：最新の警報・外部の公式地図は取得できません。教材の架空データと区別してください。':(location.protocol==='file:'||document.querySelector('meta[name=standalone-preview]'))?'HTML閲覧版：PWAの準備・更新は行いません。':updateWaiting?'教材の新しい版が準備できました。学習記録をバックアップしてから、この教材を開いているすべてのタブ・ウィンドウを閉じ、開き直してください。':offlineReady?'オフライン教材の準備済み（最新の防災情報はオンラインで確認）':offlineFailed?'オフライン教材の準備ができませんでした。オンラインでご利用ください。':'オフライン教材の準備を確認中…';}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&'speechSynthesis'in window)speechSynthesis.cancel()});
window.addEventListener('online',connectionStatus);window.addEventListener('offline',connectionStatus);connectionStatus();
if('serviceWorker'in navigator&&['https:','http:'].includes(location.protocol)&&!document.querySelector('meta[name=standalone-preview]')){
 const sw=navigator.serviceWorker;
 function trackRegistration(reg){
  function refresh(){offlineReady=!!sw.controller;updateWaiting=!!(sw.controller&&reg.waiting);connectionStatus();}
  function trackWorker(worker){if(worker)worker.addEventListener('statechange',refresh);}
  refresh();trackWorker(reg.installing);reg.addEventListener('updatefound',()=>{trackWorker(reg.installing);refresh()});
  sw.addEventListener('controllerchange',refresh);
  sw.ready.then(refresh).catch(()=>{offlineFailed=true;connectionStatus()});
 }
 sw.register('./sw.js').then(trackRegistration).catch(()=>{offlineFailed=true;connectionStatus()});
}else if(location.protocol!=='file:'){offlineFailed=true;connectionStatus();}
