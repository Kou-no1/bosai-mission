(function(root){
'use strict';
const checkedAt='2026-12-07';
const sources={
 earthquake:{name:'気象庁｜地震から身を守るために',url:'https://www.jma.go.jp/jma/kishou/know/jishin/jishin_bosai/',checkedAt},
 fire:{name:'消防庁｜火災に遭遇した場合',url:'https://www.fdma.go.jp/relocation/bousai_manual/lat/later32.html',checkedAt},
 call:{name:'消防庁｜119番緊急通報',url:'https://www.fdma.go.jp/mission/enrichment/kyukyumusen_kinkyutuhou/119.html',checkedAt},
 fireSafety:{name:'消防庁｜火災事故について（安全確保と通報）',url:'https://www.fdma.go.jp/relocation/lithium-ion/accident/',checkedAt},
 rain:{name:'気象庁｜新たな防災気象情報（令和8年〜）',url:'https://www.jma.go.jp/jma/kishou/know/bosai/keiho-update2026/',checkedAt},
 level:{name:'防災情報のページ｜避難情報に関するガイドライン（令和8年3月改定）',url:'https://www.bousai.go.jp/oukyu/hinanjouhou/r3_hinanjouhou_guideline/index.html',checkedAt},
 timeline:{name:'国土交通省｜マイ・タイムライン',url:'https://www.mlit.go.jp/river/bousai/main/saigai/tisiki/syozaiti/mytimeline/index.html',checkedAt},
 map:{name:'国土地理院・国土交通省｜ハザードマップポータル',url:'https://disaportal.gsi.go.jp/',checkedAt},
 mapTerms:{name:'ハザードマップポータル利用規約',url:'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/copyright.html',checkedAt},
 curriculum:{name:'文部科学省｜平成29年告示 小学校学習指導要領解説',url:'https://www.mext.go.jp/a_menu/shotou/new-cs/1387014.htm?type=preview',checkedAt}
};
const C=(id,text,safe,reason)=>({id,text,safe,reason});
const Q=(id,question,choices,principle,sourceIds)=>({id,question,choices,principle,sourceIds});
const S=(id,hazard,place,title,context,clues,steps,subjects)=>({id,hazard,place,title,context,clues,steps,subjects,version:1,kind:'fictional-training',review:'draft-source-checked'});
const missions=[
 S('eq-school','earthquake','学校','授業中にゆれた！','教室で授業中。強いゆれを感じた。丈夫な机が目の前にあり、窓や棚もある。',['丈夫な机','窓ガラス','背の高い棚'],[
 Q('protect','まず、どうする？',[C('desk','机の下で頭と体を守る',true,'丈夫な机が近くにあるので、落下物から身を守りやすい。'),C('run','すぐ廊下に走り出す',false,'ゆれている間に移動すると、落下物や転倒の危険がある。'),C('window','窓のそばへ行く',false,'ガラスが割れたり落ちたりすることがある。')],'ゆれている間は、まず身の安全を確保する。',['earthquake']),
 Q('after','ゆれが収まり、先生が安全な避難経路を確認した。どうする？',[C('follow','先生の指示を聞いて避難する',true,'安全が確認された経路を使い、落ち着いて移動する。'),C('bag','荷物を全部取りに行く',false,'物より命を優先する。'),C('solo','友達と別の出口を探しに行く',false,'確認されていない経路は危険な場合がある。')],'学校では訓練と先生の指示を大切にする。',['earthquake'])],['理科6年','特別活動']),
 S('eq-home','earthquake','自宅','リビングで地震','家で強いゆれ。食器棚から離れた、自分のすぐそばに丈夫なテーブルがある。',['食器棚','丈夫なテーブル','玄関'],[
 Q('protect','どこで身を守る？',[C('table','丈夫なテーブルの下で頭を守る',true,'食器棚から離れ、落下物から頭を守れる。'),C('shelf','食器棚をおさえる',false,'家具の転倒に巻き込まれる危険がある。'),C('out','あわてて外へ飛び出す',false,'屋外にも落下物があり、移動が危険なことがある。')],'家具を支えるより、自分の安全を優先する。近くに丈夫な机がなければ、無理に移動せず落下物から頭と体を守る。',['earthquake'])],['理科6年','家庭科']),
 S('eq-road','earthquake','通学路','帰り道の地震','歩いていると地面がゆれた。近くにブロック塀があり、反対側には車や落下物の危険がない広い場所がある。',['ブロック塀','看板','安全を確認できる広い場所'],[
 Q('protect','どこへ移動する？',[C('open','周囲を確認し、塀から離れた広い場所へ',true,'倒れる塀や落下物から距離をとれる。'),C('wall','塀に寄りかかる',false,'塀が倒れる危険がある。'),C('sign','看板の下に入る',false,'看板などが落ちることがある。')],'外では倒れる物・落ちる物・交通に注意する。',['earthquake'])],['社会','特別活動']),
 S('fire-school','fire','学校','学校で火災の知らせ','先生から火災の知らせ。廊下の一方に煙があり、先生が煙のない別の避難経路を確認した。',['煙がある廊下','先生','煙のない経路'],[
 Q('route','どう避難する？',[C('safe','先生の指示で煙のない経路へ',true,'煙のある場所を避け、安全が確認された経路を使う。'),C('smoke','近道だから煙のある廊下へ',false,'煙には有害な成分があり、視界も悪くなる。'),C('bag','教室に戻って荷物を取る',false,'持ち物のために避難を遅らせない。')],'煙を避け、命を優先する。',['fire'])],['理科6年','特別活動']),
 S('fire-home','fire','自宅','家で煙を見つけた','別の部屋で火が出ている。自分の近くには煙のない安全な出口があり、大人が外にいる。',['火と煙','安全な出口','外にいる大人'],[
 Q('leave','まず、どうする？',[C('leave','周りに知らせ、安全な出口から外へ',true,'火から離れて身を守り、安全な所で119番通報につなげる。'),C('fight','一人で火を消しに行く',false,'子どもだけで火に近づかない。'),C('collect','大事な物を先に集める',false,'避難が遅れる危険がある。')],'自分の安全を確保し、周囲へ知らせる。',['fireEvac','call']),
 Q('call','安全な場所に出た。まだ通報していない。どうする？',[C('call','大人に知らせ、119番通報を頼む',true,'火災の場所や状況を伝え、消防の助けを求める。大人がいない、または通報できない場合は、安全な場所から自分で119番する。'),C('return','火の様子を確かめに戻る',false,'危険な場所へ戻らない。'),C('film','動画を撮ってから連絡する',false,'安全確保と通報を優先する。')],'119番は実際の緊急時だけ。練習では電話をかけない。',['call','fireEvac'])],['社会3年','理科6年','家庭科']),
 S('fire-road','fire','通学路','道で火事を見かけた','通学路の店から煙が出ている。離れた安全な場所に大人がいる。',['煙が出る建物','安全な場所','近くの大人'],[
 Q('alert','どう行動する？',[C('alert','近づかず、安全な場所で大人に知らせる',true,'危険から離れ、必要な119番通報につなげる。大人がいない、または通報できない場合は、安全な場所から自分で119番する。'),C('enter','店の中へ見に行く',false,'火や煙のある場所に近づかない。'),C('wait','その場で見物する',false,'自分の安全を確保し、助けを求めることが先。')],'危険な場所には入らず、安全な所から助けを求める。',['fire','call'])],['社会3年','道徳']),
 S('rain-school','rain','学校','大雨で下校が心配','下校前に大雨。学校は安全を確認中で、通学路の一部に冠水の情報がある。',['冠水した道','学校からのお知らせ','保護者との連絡'],[
 Q('wait','どうする？',[C('teacher','先生の指示を聞き、安全な下校方法を確認する',true,'学校と保護者が情報を確認して判断する。'),C('usual','いつも通り冠水した道を通る',false,'水深や流れ、見えない側溝などの危険がある。'),C('river','川の様子を見に行く',false,'増水した川に近づかない。')],'大雨のときは、普段の道が安全とは限らない。',['rain','level'])],['理科5年','社会4年','特別活動']),
 S('rain-home','rain','自宅','早めの避難を考えよう','家は洪水の危険がある区域。自治体から警戒レベル3・高齢者等避難が出た。家族には歩くのに時間がかかる人がいる。安全な避難経路は今のところ確認できている。',['警戒レベル3','避難に時間がかかる家族','安全を確認した経路'],[
 Q('early','家族とどう行動する？',[C('now','家族と早めに避難を始める',true,'避難に時間がかかる人は危険な場所から早めに避難する段階。'),C('five','レベル5まで待つ',false,'レベル5は命の危険が切迫している。待たない。'),C('look','川の水位を近くで確かめる',false,'川には近づかず、公式の情報を確認する。')],'レベル4までに危険な場所から避難。状況に応じてさらに早く行動する。',['rain','level','timeline'])],['理科5年','社会4・5年','総合']),
 S('rain-road','rain','通学路','いつもの道が水びたし','帰り道。目の前の道路が冠水して深さがわからない。後方には安全な建物と先生がいる。',['冠水した道路','深さが不明','安全な建物'],[
 Q('avoid','どちらへ進む？',[C('back','冠水した道に入らず、安全な所で先生に相談',true,'水の深さや足元が見えない道を避けられる。'),C('wade','水の中を歩いて渡る',false,'流れや側溝など、見えない危険がある。'),C('river','川沿いへ近道する',false,'増水や氾濫の危険がある。')],'安全が確認できない水のある場所に入らない。',['rain','level'])],['理科5年','社会4年','特別活動'])
];
const rain=[3,7,12,23,36,48].map((mm,i)=>({hour:8+i,mm}));
const inquiry=[
 {id:'science',subject:'理科',title:'雨の変化を読み取る',question:'この架空の記録から、確実に読み取れることは？',choices:[C('rise','8時から13時まで1時間雨量が増えている',true,'3、7、12、23、36、48mmと増えている。'),C('flood','13時に必ず川があふれる',false,'雨量だけでは氾濫の発生を断定できない。'),C('level','雨量48mmなら必ずレベル4になる',false,'警戒レベルはこのグラフだけから決められない。')],sourceIds:['rain','curriculum']},
 {id:'math',subject:'算数',title:'合計雨量を計算',question:'11時〜13時の3つの1時間雨量を足すと？',choices:[C('107','107 mm',true,'23＋36＋48＝107 mm。'),C('84','84 mm',false,'3つの値をすべて足そう。'),C('48','48 mm',false,'48mmは13時の1時間分。')],sourceIds:['curriculum']},
 {id:'society',subject:'社会',title:'地図で危険を知る',question:'架空の町で、川沿いの家から避難先を選ぶ前に何を確認する？',choices:[C('hazard','災害の種類に合う避難場所と経路、最新の自治体情報',true,'避難場所がすべての災害に対応するとは限らない。経路も確認する。'),C('near','一番近い建物だけ',false,'場所の近さだけでは安全を判断できない。'),C('photo','町の写真だけ',false,'地形や浸水リスク、公式情報も必要。')],sourceIds:['map','mapTerms','level']},
 {id:'language',subject:'国語',title:'根拠を示して説明',question:'早めの避難が必要だと伝える説明はどれ？',choices:[C('evidence','雨量は増えている。家族に時間がかかる人がいるので、公式情報を確認し早く行動したい。',true,'資料の事実、家族の条件、判断が結び付いている。'),C('guess','なんとなく大丈夫だと思う。',false,'資料の事実や理由を加えて考えよう。'),C('claim','雨量から洪水の時刻が分かる。',false,'この架空の資料では時刻を予測できない。')],sourceIds:['curriculum','timeline','rain']},
 {id:'home',subject:'家庭科・道徳',title:'家族で考える',question:'避難に時間がかかる家族がいる。平常時にすることは？',choices:[C('discuss','家族と移動手段・連絡方法・必要な支援を相談する',true,'必要な備えや早めの行動を家族で決めておける。'),C('solo','自分一人で全部決める',false,'家族ごとの必要な支援は話し合って考える。'),C('wait','雨が強くなってから考える',false,'余裕がある平常時に相談しておく。')],sourceIds:['timeline','level']}
];
const stages=[{id:'normal',name:'平常時',description:'危険な場所・避難先・家族の事情を確認。'},{id:'prepare',name:'レベル1・2相当',description:'気象情報を確認し、早めの準備。'},{id:'early',name:'レベル3相当／高齢者等避難',description:'危険な場所から避難に時間がかかる人などは避難。ほかの人も必要に応じて早めに避難。'},{id:'evacuate',name:'レベル4相当／避難指示',description:'危険な場所から全員避難。レベル5を待たない。'},{id:'urgent',name:'レベル5相当／緊急安全確保',description:'命の危険が迫る。直ちに最善の安全確保をする。外への移動が危険なら無理に移動しない。レベル5を待たない。'}];
const actions=[
  {
    "id": "map",
    "label": "避難先・経路を家族と確認",
    "category": "family",
    "icon": "🏡",
    "required": true,
    "allowed": [
      "normal"
    ],
    "preferred": [
      "normal"
    ],
    "note": "災害の種類に合う避難先と安全な経路を平常時に確認する。"
  },
  {
    "id": "supplies",
    "label": "必要な備え・連絡方法を確認",
    "category": "prep",
    "icon": "🎒",
    "required": true,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "雨風が強まる前に、家族に必要な備えと連絡方法を確認する。"
  },
  {
    "id": "forecast",
    "label": "公式の気象・自治体情報を確認",
    "category": "info",
    "icon": "📱",
    "required": true,
    "allowed": [
      "normal",
      "prepare",
      "early"
    ],
    "preferred": [
      "prepare"
    ],
    "note": "情報の確認を続ける。情報を待つことで避難を遅らせない。"
  },
  {
    "id": "support",
    "label": "時間がかかる家族と早めに避難",
    "category": "evac",
    "icon": "🤝",
    "required": true,
    "allowed": [
      "prepare",
      "early"
    ],
    "preferred": [
      "prepare",
      "early"
    ],
    "note": "危険な場所にいる、避難に時間がかかる人などはレベル3までを目安に、安全なうちに避難する。"
  },
  {
    "id": "evacuate",
    "label": "危険な場所から安全な場所へ避難",
    "category": "evac",
    "icon": "🚶",
    "required": true,
    "allowed": [
      "prepare",
      "early",
      "evacuate"
    ],
    "preferred": [
      "prepare",
      "early"
    ],
    "note": "危険な場所からレベル4までに避難する。状況に応じてさらに早く行動する。"
  },
  {
    "id": "safety",
    "label": "危険が切迫した場合は直ちに身の安全確保",
    "category": "urgent",
    "icon": "🛡",
    "required": true,
    "allowed": [
      "urgent"
    ],
    "preferred": [
      "urgent"
    ],
    "note": "危険が切迫した場合の行動。レベル5の発表を待つという意味ではない。外への移動が危険なら無理に移動しない。"
  },
  {
    "id": "hazard-map",
    "label": "ハザードマップを確認",
    "category": "info",
    "icon": "🗺",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "地域の公式地図を家族と読み、想定条件・凡例を確かめる。"
  },
  {
    "id": "contacts",
    "label": "家族の連絡・集合方法を相談",
    "category": "family",
    "icon": "☎",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "離れている場合の連絡・集合方法を平常時に話し合う。"
  },
  {
    "id": "bag-ready",
    "label": "非常持ち出し品をまとめる",
    "category": "prep",
    "icon": "🎒",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "持ち出し品は早めに準備する。避難を遅らせて集めない。"
  },
  {
    "id": "water-stock",
    "label": "飲み水・食料を確認",
    "category": "prep",
    "icon": "💧",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "家庭備蓄は普段から。危険が迫ってから買いに出ない。"
  },
  {
    "id": "power",
    "label": "充電・懐中電灯を点検",
    "category": "prep",
    "icon": "🔋",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "停電に備え、安全なうちに充電や電池を確かめる。"
  },
  {
    "id": "meds",
    "label": "必要な薬や個別の用品を準備",
    "category": "family",
    "icon": "＋",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "家族・専門職と必要な用品を確認しておく。"
  },
  {
    "id": "outdoor-check",
    "label": "窓やベランダの備えを確認",
    "category": "prep",
    "icon": "🏠",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "雨風が強まる前、安全にできるうちに大人と確認する。危険なら作業しない。"
  },
  {
    "id": "school-info",
    "label": "学校からの連絡を確認",
    "category": "community",
    "icon": "🏫",
    "required": false,
    "allowed": [
      "normal",
      "prepare",
      "early"
    ],
    "preferred": [
      "prepare"
    ],
    "note": "学校・保護者の安全な引き渡しや下校方法を確認する。危険な経路に出ない。"
  },
  {
    "id": "support-plan",
    "label": "支援が必要な人の備えを相談",
    "category": "family",
    "icon": "🤝",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "平常時に、必要な支援・移動方法を家族や関係者と考える。"
  },
  {
    "id": "pets",
    "label": "ペットの避難先や用品を確認",
    "category": "family",
    "icon": "🐾",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "平常時に自治体の方針や同行避難の備えを確認する。"
  },
  {
    "id": "route-safe",
    "label": "川や冠水道路を避ける経路を確認",
    "category": "evac",
    "icon": "🚧",
    "required": false,
    "allowed": [
      "normal",
      "prepare",
      "early"
    ],
    "preferred": [
      "normal"
    ],
    "note": "危険な川や道路を見に行かず、事前に公式地図などで調べる。"
  },
  {
    "id": "outage",
    "label": "停電・断水・トイレの備えを確認",
    "category": "prep",
    "icon": "🔦",
    "required": false,
    "allowed": [
      "normal",
      "prepare"
    ],
    "preferred": [
      "normal"
    ],
    "note": "普段から水・携帯トイレ・衛生用品などを確認しておく。"
  }
];
Object.assign(sources,{"inlandTerms":{"name":"国土交通省｜下水道による浸水対策","url":"https://www.mlit.go.jp/mizukokudo/sewerage/crd_sewerage_tk_000117.html","checkedAt":"2026-12-07"},
 stock:{name:'農林水産省｜災害時のために、備えていますか？',url:'https://www.maff.go.jp/j/syokuiku/plan/4_plan/togo/html/part8.html',checkedAt},
 water:{name:'農林水産省｜大事な水、どうやって備えますか？',url:'https://www.maff.go.jp/j/zyukyu/foodstock/imadoki/imadoki02_10.html',checkedAt},
 family:{name:'防災庁｜自然災害への備えは万全ですか？',url:'https://www.bousai.go.jp/kyoiku/hokenkyousai/check.html',checkedAt},
 furniture:{name:'消防庁｜家具の転倒防止',url:'https://www.fdma.go.jp/relocation/bousai_manual/pre/preparation121.html',checkedAt},
 fdma:{name:'消防庁｜防災に関する質問',url:'https://www.fdma.go.jp/about/question/cat3/',checkedAt}
});
// All numbers/locations are fictional instructional data; no forecast or risk algorithm.
const waterSeries=[0.6,0.7,0.9,1.4,2.1,2.8];
const research=[
 {id:'compare',title:'雨量と水位を比べよう',question:'2つの記録から言えることは？',choices:[C('both','この記録では雨量も水位も増えている',true,'どちらも記録された時刻に沿って増えている。川の水位は上流の雨や地形などにも影響される。'),C('guarantee','同じ雨量なら、どの川も同じ水位になる',false,'流域の地形、河川の形、上流の雨などによって異なる。'),C('predict','次の時刻の水位が正確にわかる',false,'この6点だけでは次の水位は決まらない。')],sourceIds:['rain','curriculum']},
 {id:'difference',title:'水位の差を計算しよう',question:'8時の0.6mと13時の2.8mの差は？',choices:[C('2.2','2.2 m',true,'2.8−0.6＝2.2m。水位の基準からの高さの差で、水深や浸水深とは別の量。'),C('3.4','3.4 m',false,'足し算ではなく、後の値から前の値を引く。'),C('0.6','0.6 m',false,'8時の記録だけでなく、13時との差を求める。')],sourceIds:['curriculum']},
 {id:'time',title:'移動に必要な時間を考えよう',question:'架空の条件：家族の準備に20分、移動に25分。合わせて何分かかる？',choices:[C('45','45分',true,'20＋25＝45分。これは計算練習の条件で、実際にはさらに余裕をもって安全なうちに行動する。'),C('5','5分',false,'2つの時間を合わせる。'),C('25','25分',false,'移動の前の準備時間も含める。')],sourceIds:['timeline','curriculum']}
];
const discoveries=[
 {id:'room',title:'地震に備える部屋',subtitle:'平常時に家具や通り道を確認しよう。',sourceIds:['furniture','fdma'],tiles:[
  {id:'shelf',label:'固定していない背の高い棚',risk:true,reason:'揺れで倒れたり、通り道をふさいだりする。大人と固定方法を確認する。'},
  {id:'heavy',label:'棚の上の重い箱',risk:true,reason:'落下を防ぐため、重い物は低い場所に移すことを大人と相談する。'},
  {id:'table',label:'棚から離れた丈夫な机',risk:false,reason:'揺れから身を守る候補になる。周りの落下物も確認しよう。'},
  {id:'door',label:'荷物でふさがれた出口',risk:true,reason:'避難を妨げるので、普段から通り道を整理する。'},
  {id:'light',label:'手の届く懐中電灯',risk:false,reason:'停電への備えになる。電池も確認しよう。'},
  {id:'wall',label:'大人と固定を確認した棚',risk:false,reason:'固定は転倒防止に役立つが、絶対に倒れない保証ではない。'}]},
 {id:'school',title:'火災から身を守る学校',subtitle:'煙がある場所には近づかない。',sourceIds:['fire','call'],tiles:[
  {id:'smoke',label:'煙が出ている廊下',risk:true,reason:'有害な煙や熱が危険。近づかず、確認された安全な経路を使う。'},
  {id:'bag',label:'廊下に置かれた荷物',risk:true,reason:'通路を狭める荷物は避難の妨げになる。普段から片付ける。'},
  {id:'route',label:'先生が安全を確認した経路',risk:false,reason:'学校の指示に従って移動する。この架空の条件での例。'},
  {id:'return',label:'荷物を取りに戻る行動',risk:true,reason:'物を取りに戻るより命を守ることを優先。'},
  {id:'adult',label:'安全な場所にいる先生',risk:false,reason:'困ったときは安全を確保し、先生に知らせる。'},
  {id:'practice',label:'避難訓練で確認した集合方法',risk:false,reason:'平常時の練習が大切。実際は先生の指示を優先する。'}]},
 {id:'road',title:'大雨の通学路',subtitle:'水の深さが見えない場所はどうする？',sourceIds:['rain','level','map'],tiles:[
  {id:'water',label:'水がたまって深さ不明の道',risk:true,reason:'水深、流れ、足元の穴が分からない。入らず安全な所で大人に相談。'},
  {id:'river',label:'増水した川のそば',risk:true,reason:'川の様子を見に近づかない。公式情報を確認。'},
  {id:'under',label:'冠水したアンダーパス',risk:true,reason:'低い場所には水が集まりやすい。冠水した場所には入らない。'},
  {id:'teacher',label:'安全を確認して待つ先生',risk:false,reason:'学校や大人の指示に従う。'},
  {id:'notice',label:'学校の下校連絡',risk:false,reason:'連絡で安全な下校方法を確認する。'},
  {id:'map',label:'平常時に調べたハザードマップ',risk:false,reason:'事前の備えに役立つ。実際は最新情報も確認する。'}]}
];
const mapCells=[
 {id:'hill',label:'高い土地',detail:'この架空の地図で想定浸水区域外。土砂災害等は別に確認する。',zone:'outside'},
 {id:'shelter',label:'北の公民館',detail:'架空の条件では洪水に対応する指定緊急避難場所。開設情報や経路も確認が必要。',zone:'outside'},
 {id:'park',label:'公園',detail:'この練習では洪水の対応先として指定されていない。',zone:'outside'},
 {id:'road',label:'北の道路',detail:'練習上は想定浸水区域外。実際の安全は当日の状況次第。',zone:'outside'},
 {id:'home',label:'川沿いの家',detail:'想定浸水区域内。平常時から家族の避難計画を検討する。',zone:'flood'},
 {id:'bridge',label:'川を渡る橋',detail:'練習では通行の安全を確認できていない。川の近くに向かわない。',zone:'river'},
 {id:'underpass',label:'低い道路',detail:'想定浸水区域内。冠水したら立ち入らない。',zone:'flood'},
 {id:'gym',label:'南の体育館',detail:'架空の設定では地震向けに指定されているが洪水向けではない。',zone:'flood'},
 {id:'river',label:'川',detail:'増水時は近づかない。',zone:'river'}
];
const mapQuestion={id:'map-plan',question:'平常時に家族と避難計画を考える。洪水に対応する場所として、まず確認する候補は？',choices:[C('shelter','北の公民館',true,'この架空の設定で洪水に対応している。実際には開設状況、道の安全、家族の条件を確認する。'),C('gym','南の体育館',false,'地震向けでも洪水に対応するとは限らない。この設定では想定浸水区域内。'),C('bridge','川を渡る橋',false,'避難先ではなく、安全確認もできていない。')],sourceIds:['map','timeline','level']};
const familyChecks=[{id:'hazard',label:'家と学校周辺の災害別ハザードマップを確認する'},{id:'destination',label:'災害の種類に合う避難先を家族と確認する'},{id:'contact',label:'安否の確認方法・連絡方法を決める'},{id:'support',label:'移動や生活に支援が必要な人の備えを相談する'},{id:'furniture',label:'家具の固定・出口の通り道を確認する'},{id:'stock',label:'水・食料・トイレ・衛生用品を点検する'},{id:'bag',label:'持ち出し品と持てる重さを確認する'},{id:'school',label:'学校や自治体の情報を確認する方法を決める'}];
const bagItems=[{id:'water',label:'飲料水',note:'持ち運べる量を考え、家庭備蓄とは分ける。'},{id:'food',label:'すぐ食べられる食品',note:'アレルギーなどを考慮し、食べ慣れた物を。'},{id:'light',label:'懐中電灯・予備電池',note:'停電に備えて点検する。'},{id:'radio',label:'携帯ラジオ・充電手段',note:'情報を得る手段を複数用意する。'},{id:'toilet',label:'携帯トイレ・衛生用品',note:'断水にも備える。'},{id:'medicine',label:'必要な薬・個別の用品',note:'必要な物や管理方法を大人・専門職と確認する。'},{id:'clothes',label:'衣類・防寒具',note:'季節や家族の事情に合わせる。'},{id:'contact',label:'連絡先・必要書類',note:'家族で保管方法を決める。教材には入力しない。'}];

Object.assign(sources,{"inlandTerms":{"name":"国土交通省｜下水道による浸水対策","url":"https://www.mlit.go.jp/mizukokudo/sewerage/crd_sewerage_tk_000117.html","checkedAt":"2026-12-07"},"tsunami": {"name": "気象庁｜津波から身を守るために", "url": "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami_bosai/", "checkedAt": "2026-12-07"}, "landslide": {"name": "首相官邸｜土砂災害の前兆と早めの避難", "url": "https://www.kantei.go.jp/jp/headline/bousai/doshyasaigai.html", "checkedAt": "2026-12-08"}, "heavyRain": {"name": "首相官邸｜大雨・台風の被害と早めの避難", "url": "https://www.kantei.go.jp/jp/headline/bousai/taifu_ooame.html", "checkedAt": "2026-12-07"}, "thunder": {"name": "気象庁｜雷から身を守るには", "url": "https://www.jma.go.jp/jma/kishou/know/toppuu/thunder4-3.html", "checkedAt": "2026-12-07"}, "mytown": {"name": "国土地理院・国土交通省｜わがまちハザードマップ", "url": "https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/index.html", "checkedAt": "2026-12-07"}, "gunma": {"name": "群馬県｜洪水浸水想定区域図", "url": "https://www.pref.gunma.jp/site/shinsuisoutei/", "checkedAt": "2026-12-07"}, "saitama": {"name": "埼玉県｜洪水浸水想定区域図", "url": "https://www.pref.saitama.lg.jp/a1007/shinsuisouteikuiki/", "checkedAt": "2026-12-07"}, "fireEvac": {"name": "消防庁｜火災からの避難", "url": "https://www.fdma.go.jp/relocation/e-college/cat65/cat64/cat49/7-4.html", "checkedAt": "2026-12-07"}, "quakeFaq": {"name": "気象庁｜地震について", "url": "https://www.jma.go.jp/jma/kishou/know/faq/faq7.html", "checkedAt": "2026-12-07"}, "kikikuru": {"name": "気象庁｜土砂キキクル", "url": "https://www.jma.go.jp/jma/kishou/know/bosai/doshakeikai.html", "checkedAt": "2026-12-07"}, "mapCsv": {"name": "国土地理院｜ハザードマップのリンク先情報", "url": "https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html", "checkedAt": "2026-12-07"}});
const sceneMedia={"room": {"path": "assets/room.webp", "alt": "背の高い棚の上に箱が置かれ、玄関の通り道に荷物が積まれた部屋。手前に机と懐中電灯。", "hotspots": [{"id": "shelf", "x": 14, "y": 48}, {"id": "heavy", "x": 26, "y": 9}, {"id": "door", "x": 86, "y": 48}, {"id": "light", "x": 13, "y": 83}]}, "school": {"path": "assets/school.webp", "alt": "奥に煙が広がる学校の廊下と、廊下の端に積まれたランドセル。", "hotspots": [{"id": "smoke", "x": 19, "y": 25}, {"id": "bag", "x": 57, "y": 67}]}, "road": {"path": "assets/road.webp", "alt": "大雨で増水した川、手前に水のたまった道、右奥に冠水したアンダーパス。", "hotspots": [{"id": "river", "x": 27, "y": 47}, {"id": "water", "x": 49, "y": 83}, {"id": "under", "x": 79, "y": 60}]}, "town": {"path": "assets/town.webp", "alt": "川と橋、住宅、学校、田畑、丘がある架空の町の俯瞰イラスト。", "hotspots": []}};
const encyclopedia=[{"id": "earthquake", "title": "地震", "reading": "じしん", "subject": "理科6年・特別活動", "media": "room", "easy": "地面がゆれると、家具がたおれたり、物がおちたりすることがあるよ。頭を守ろう。", "standard": "地下の岩盤がずれるなどして地面が揺れます。揺れの強さや建物の状態によって、危険は変わります。", "advanced": "震度はその場所の揺れの強さ、マグニチュードは地震そのものの規模を表します。家具固定や安全な空間の確認は平常時に行います。", "action": "揺れている間は、落下物・倒れる家具から身を守る。安全な丈夫な机が近くにある場合はその下などで頭を守る。", "condition": "屋内外や周囲の状況によって行動は変わる。揺れの最中に無理な移動や火の始末をしない。", "question": "地震が起きる前に、家でできることは？", "options": ["棚の上に重い箱を増やす", "大人と家具の固定や通り道を確認する", "出口に荷物を積む"], "correct": 1, "reason": "家具が倒れたり物が落ちたりする危険を減らし、通り道を確保するため。", "sourceIds": ["quakeFaq", "furniture"]}, {"id": "fire", "title": "火災", "reading": "かさい", "subject": "理科6年・社会3年", "media": "school", "easy": "火事のけむりは危ないよ。物を取りにもどらず、安全な場所へ。", "standard": "燃焼で熱や煙が発生します。煙には有害な気体が含まれることがあります。", "advanced": "煙が急速に広がることがあるため、火や煙から離れた安全な経路を確保し、学校や施設の指示に従います。", "action": "荷物を取りに戻らず、火や煙のない安全な経路で避難する。安全な場所から周囲に知らせ、必要に応じて119番する。", "condition": "煙の中へ進むことを勧めない。経路が使えない場合は大人・消防等の指示を受ける。", "question": "学校で火災。先生が安全な経路を確認したら？", "options": ["ランドセルを取りに戻る", "煙の方へ見に行く", "先生の指示で安全な経路から避難する"], "correct": 2, "reason": "火や煙を避け、持ち物より命を優先する。", "sourceIds": ["fireEvac", "call"]}, {"id": "flood", "title": "洪水", "reading": "こうずい", "subject": "理科5年・社会5年", "media": "road", "easy": "雨で川の水がふえ、まちに水があふれることがあるよ。川や水びたしの道に近づかない。", "standard": "流域に降った雨などで河川の水量が増え、河川から水があふれたり堤防が決壊したりすると浸水することがあります。", "advanced": "流域の地形、降雨の場所や時間、河川や堤防の状態も影響します。雨量だけで氾濫時刻を推定できません。", "action": "危険な場所にいる人は、危険が迫る前に安全な場所へ。警戒レベル4を待たずに必要に応じて早めに行動する。", "condition": "移動に時間がかかる人はレベル3など早めの段階で避難。すでに冠水した道には入らない。", "question": "水びたしの道の深さが分からないときは？", "options": ["入らず安全な所で大人と相談する", "歩いて深さを調べる", "川の近くへ様子を見に行く"], "correct": 0, "reason": "足元や流れが分からず危険。入らない判断が大切。", "sourceIds": ["heavyRain", "level", "map"]}, {"id": "inland", "title": "内水氾濫", "reading": "ないすいはんらん", "subject": "理科5年・社会4年", "media": "road", "easy": "雨の水を流しきれず、低い道路などに水がたまることがあるよ。", "standard": "降った雨を下水道などで排水しきれない場合や、河川に排水しにくくなった場合に浸水することがあります。", "advanced": "河川から水があふれる洪水とは区別して考えますが、同時に発生する場合もあります。地形と排水設備の両方が関係します。", "action": "水がたまった道路や地下、アンダーパスに入らない。平常時に内水のハザードマップを確認する。", "condition": "絵は冠水のイメージ。内水・河川氾濫の原因や水深は絵だけでは判断できない。", "question": "冠水したアンダーパスを見つけたら？", "options": ["自転車で通る", "入らず安全な場所から大人に相談する", "水深を見に降りる"], "correct": 1, "reason": "低い場所には水が集まり、深さや足元の状態が分からないため。", "sourceIds": ["map", "heavyRain", "mytown", "inlandTerms"]}, {"id": "tsunami", "title": "津波", "reading": "つなみ", "subject": "理科6年・社会5年", "easy": "海の近くで強いゆれや長いゆれを感じたら、海からはなれて高い安全な場所へ。", "standard": "海底が大きく動くなどして海水に波が生じ、海岸に押し寄せます。何度も繰り返す場合があります。", "advanced": "海底地形や沿岸の形で津波の高さが変わります。第1波が最大とは限らず、潮が引くとは限りません。", "action": "海岸近くで強い揺れや弱くても長い揺れを感じたら、警報を待たず、より高い安全な場所へ避難する。警報等の解除まで戻らない。", "condition": "揺れを感じなくても津波警報が出た沿岸・川沿いでは直ちに高い安全な場所へ。津波注意報でも海から上がり海岸から離れる。海を見に行かない。", "question": "海の近くで強い揺れ。まだ警報を聞いていない。どうする？", "options": ["海を見に行く", "安全を確保し、揺れがおさまったらすぐ高い安全な場所へ", "警報が聞こえるまで待つ"], "correct": 1, "reason": "警報が間に合わない場合がある。津波を見てからの避難では遅いことがある。", "sourceIds": ["tsunami", "quakeFaq"]}, {"id": "landslide", "title": "土砂災害", "reading": "どしゃさいがい", "subject": "理科5・6年・総合", "easy": "大雨などで、がけや山の土がくずれることがあるよ。近くへ見に行かない。", "standard": "大雨や地震などがきっかけとなって、がけ崩れ・土石流・地すべりが起こることがあります。", "advanced": "降雨による地中の水分や斜面の性質も関係します。前兆が見えない場合もあるので、危険度情報と区域を確認し早めに避難します。", "action": "警戒区域を事前に確認し、危険が迫る前に区域外の安全な場所へ。危険な斜面や渓流には近づかない。", "condition": "避難経路が危険なら無理に移動せず、少しでも安全な場所へ移るなど状況に合わせて安全確保する。", "question": "雨が続く日、がけの近くで小石が落ちるのに気づいた。安全な場所へ移動できる状況。", "options": ["近くで写真を撮る", "がけの下を通って確認する", "がけから離れ、安全な場所で大人に知らせる"], "correct": 2, "reason": "前兆の可能性があり、確認のために近づくのは危険。", "sourceIds": ["landslide", "kikikuru"]}, {"id": "lightning", "title": "雷", "reading": "かみなり", "subject": "理科5年・特別活動", "easy": "雷の音が聞こえたら、外あそびをやめ、安全な建物に入ろう。", "standard": "発達した積乱雲から雷が発生することがあります。開けた場所や高い場所では落雷の危険があります。", "advanced": "雷鳴は雷雲が近づいている手がかりです。高い木の近くも危険であり、屋外の活動は早めに中断します。", "action": "雷鳴が聞こえたら速やかに安全な建物などへ避難する。木の下で雨宿りをしない。", "condition": "建物に入れる状況の教材。雷が迫る前に避難先を確認しておく。雷鳴が聞こえたら情報を待たず安全確保を優先する。", "question": "校庭で雷の音。近くに安全な校舎があるときは？", "options": ["先生に知らせ、速やかに安全な校舎へ入る", "大きな木の下へ行く", "雷が光るまで遊ぶ"], "correct": 0, "reason": "屋外の活動をやめ、安全な建物に入る。先生の指示や気象情報を待つために屋外にとどまらない。", "sourceIds": ["thunder"]}];
const prefectureGroups=[["北海道", ["北海道"]], ["東北", ["青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県"]], ["関東", ["茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県"]], ["中部", ["新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県"]], ["近畿", ["三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県"]], ["中国", ["鳥取県", "島根県", "岡山県", "広島県", "山口県"]], ["四国", ["徳島県", "香川県", "愛媛県", "高知県"]], ["九州・沖縄", ["福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"]]];
const localSourceIds={"群馬県":"gunma","埼玉県":"saitama"};
// Phase 2C: fictional observations at unequal intervals, not a weather/hydraulic model.
Object.assign(sources,{typhoon:{name:'気象庁｜台風情報の種類と表現方法',url:'https://www.jma.go.jp/jma/kishou/know/typhoon/7-1.html',checkedAt},rainPortal:{name:'気象庁｜台風や大雨に関する最新の防災気象情報',url:'https://www.jma.go.jp/jma/bosaiinfo/rain_portal.html',checkedAt},teacherFlood:{name:'国土交通省｜防災教育ポータル（教員向け）',url:'https://www.mlit.go.jp/river/bousai/education/teacher.html',checkedAt}});
const storm={id:'river-town-v1',title:'台風が近づく町',version:1,kind:'fictional-training',family:'川の近くの低い土地に住む4人家族。移動に時間がかかる祖母がいます。指定緊急避難場所（洪水に対応）と経路を事前に確認しています。',steps:[
 {id:'forecast',time:'2日前 9時',hours:0,distance:-900,rain:0,upstream:2,water:0.5,info:'台風の接近が予想されています。まだ町は晴れています。',notice:'町からの避難情報はまだありません。',location:'自宅',subject:'理科・国語',question:'台風の予報円は何を表している？',choices:[C('center','予報時刻に台風の中心が入ると予想される範囲',true,'予報円は中心位置の不確かさを表し、中心が入る確率は約70％。台風の大きさや雨・風の範囲そのものではありません。'),C('size','台風そのものの大きさ',false,'予報円は中心の予想範囲です。台風の大きさではありません。'),C('safe','円の外なら雨も風も絶対に安全',false,'円の外でも雨や風の影響が出ることがあります。')],action:'予報を確認し、家族と避難先・連絡方法を確認する。',stage:'normal',sourceIds:['typhoon','timeline']},
 {id:'prepare',time:'前日 9時',hours:24,distance:-450,rain:2,upstream:8,water:0.6,info:'台風は近づき、翌日には雨風が強まる見込みです。',notice:'町からは事前の備えを呼びかけています。',location:'自宅',subject:'家庭科・総合',question:'今のうちに家族で何をしておく？',choices:[C('plan','避難先・経路、必要な持ち物、祖母の移動方法を確認する',true,'雨風が強くなる前に備えることで、時間に余裕をもって行動しやすくなります。'),C('wait','雨が強くなるまで何もしない',false,'準備や移動には時間がかかるため、早めに計画することが大切です。'),C('river','川の様子を見に行っておく',false,'増水する可能性がある川に近づく必要はありません。安全な場所で公式情報を確認します。')],action:'持ち出し品や連絡方法を確認し、公式情報を調べる。',stage:'prepare',sourceIds:['timeline','rainPortal','level']},
 {id:'upstream',time:'当日 9時',hours:48,distance:-220,rain:9,upstream:28,water:0.9,info:'町より上流の雨が強いという架空の観測記録が届きました。',notice:'気象情報を確認し、早めの行動を検討するよう呼びかけています。',location:'自宅',subject:'理科・算数',question:'町の雨量は9 mm、上流は28 mm。どう考える？',choices:[C('up','上流の雨も川の水位に影響しうるので、公式の河川情報も確認する',true,'この例では上流の雨量の方が多い。流域に降った雨が川に集まるため、町の雨だけで判断できません。'),C('local','町の雨量が少なければ川の増水は絶対にない',false,'上流の雨や流域の条件も水位に影響します。'),C('formula','雨量の数字だけで避難が必要な時刻を正確に計算する',false,'雨量と水位の関係は河川や地形によって異なり、数字だけで安全な時刻を決められません。')],action:'上流の雨・河川情報・町の情報を確認し、早めの行動を考える。',stage:'prepare',sourceIds:['rainPortal','timeline','curriculum']},
 {id:'leave',time:'当日 12時',hours:51,distance:-140,rain:30,upstream:42,water:1.5,info:'雨が強まりました。家族の避難先は開設済みで、現時点の移動経路は安全と確認された架空の条件です。',notice:'架空の町：警戒レベル3 高齢者等避難（この家族の地区）。',location:'自宅',subject:'社会・特別活動',question:'避難に時間のかかる祖母と、今どうする？',choices:[C('leave','祖母と一緒に、確認した安全な経路で早めに避難する',true,'危険な場所にいる避難に時間のかかる人はレベル3で避難。支援する家族も一緒に行動します。実際は経路や周囲の状況も確認します。'),C('level5','レベル5が出るまで待つ',false,'レベル5を待たず、早めに避難することが大切です。'),C('solo','子どもだけで川を見に行く',false,'増水した川へは近づかず、家族と安全確保を優先します。')],action:'祖母と安全な避難先へ早めに移動する。',stage:'early',sourceIds:['level','timeline']},
 {id:'stay',time:'当日 15時',hours:54,distance:-90,rain:45,upstream:35,water:2.4,info:'家族は前の場面で早めに移動し、洪水に対応した安全な避難先に到着しています。',notice:'架空の町：警戒レベル4 避難指示（自宅の地区）。',location:'避難先',subject:'社会・道徳',question:'家に忘れた物があります。どうする？',choices:[C('stay','安全な避難先にとどまり、公式情報や係の人の指示を確認する',true,'危険な地区に戻る必要はありません。安全な場所にいる人は避難指示が出ても移動が不要な場合があります。'),C('return','急いで自宅に戻る',false,'危険な地区への移動は避け、命を優先します。'),C('look','川を見に行って、あふれるか確かめる',false,'増水した川に近づかず、公式の情報を確認します。')],action:'避難先にとどまり、安全を確認する。',stage:'evacuate',sourceIds:['level','rainPortal']},
 {id:'lag',time:'当日 18時',hours:57,distance:180,rain:6,upstream:12,water:2.9,info:'町の雨は弱くなりましたが、この架空の川の観測水位はさらに上がっています。',notice:'架空の町：自宅の地区の避難指示は継続中。',location:'避難先',subject:'理科・算数・国語',question:'15時から18時、雨量は45→6 mm、水位は2.4→2.9 m。どんなことが言える？',choices:[C('lag','雨が弱まっても水位は上がる場合があり、帰宅は公式情報と指示を確認する',true,'この記録では雨量が39 mm減り、水位は0.5 m上がっています。流域から水が集まる時間差などがあり、雨が弱まっただけで安全とは判断できません。'),C('home','雨が弱まったので必ず帰宅できる',false,'水位や道路の安全、避難情報も確認します。この地区の避難指示は継続中です。'),C('zero','雨量が減ったら水位も必ずすぐ下がる',false,'この架空の記録では水位は上がっています。必ず同じ変化になるわけではありません。')],action:'雨が弱まっても帰宅を急がず、最新情報を確認する。',stage:null,sourceIds:['rainPortal','level','timeline','curriculum']}
]};
// Phase 2D: independent teacher-led lessons; timings and evaluation examples are proposals.
Object.assign(sources,{curriculum2017:{name:'文部科学省｜平成29年改訂学習指導要領（本文・解説）',url:'https://www.mext.go.jp/a_menu/shotou/new-cs/1384661.htm',checkedAt},evac2026:{name:'防災情報のページ｜避難情報に関するガイドライン（令和8年3月改定）',url:'https://www.bousai.go.jp/oukyu/hinanjouhou/r3_hinanjouhou_guideline/',checkedAt}});
const lessons=[
 {id:'science',subject:'理科・算数',grade:'小5目安',title:'雨がやんだら、川は安全？',unit:'天気の変化／流れる水の働きと土地の変化',goal:'雨量と川の水位を別々の資料として比較し、雨量だけで安全を判断できない理由を説明する。',question:'町の雨が弱くなっても、川の水位が上がることがあるのはなぜ？',prep:'投影画面・ワークシート・筆記用具。天気や流域の既習事項を確認する。',stages:[{minutes:5,title:'問題を見つける',activity:'町の雨が弱くなったら川はどうなるか予想する。',teacher:'予想が異なる理由を聞く。',action:'class-mode:storm',label:'台風資料を投影'},{minutes:15,title:'資料を比べる',activity:'台風体験の9時・15時・18時を比べ、町と上流の雨量・水位を読む。',teacher:'15時から18時の差に着目。架空の値であり、予測式ではないことを確認する。',action:'lab:storm',label:'台風接近を体験'},{minutes:15,title:'根拠をもって考察する',activity:'雨量と水位の変化を根拠に、予想と考察をペアで伝える。',teacher:'水が集まる時間差は考えられる理由の一つ。水位の変化には複数の要因がある。',action:'lab:research',label:'豪雨研究室'},{minutes:10,title:'生活に結び付ける',activity:'安全を確認するための情報と、これから調べたいことを書く。',teacher:'危険な川を実際に観察しに行かない。公式情報で確認する。',action:'nav:timeline',label:'タイムラインへ'}],criteria:['資料から雨量・水位の変化を正しく読み取っている。','数値や流域の考え方を根拠に、自分の考察を説明している。','実際の安全判断には公式情報と状況確認も必要と理解している。'],prompts:['15時から18時に、町の雨量は何mm、水位は何m変化しましたか。','その変化が起きる理由として考えられることを書こう。','雨が弱くなったとき、安全を確かめるには何を調べますか。'],answers:['町の雨量は39 mm減少、水位は0.5 m上昇。','上流など流域に降った雨が川に集まるまで時間差がある場合がある。地形等も関係する。','河川・気象・自治体の最新情報や道路等の状況を確認する。'],sourceIds:['curriculum2017','teacherFlood','rainPortal','evac2026']},
 {id:'social',subject:'社会・総合',grade:'小4〜5目安',title:'地域の地形と避難先を調べよう',unit:'自然災害と地域・国土の防災',goal:'ハザードマップを災害の種類ごとに読み、避難先と経路の確認が必要な理由を説明する。',question:'どんな災害にも同じ避難場所が使えるのかな？',prep:'架空の町の地図とワークシート。事前に学校所在地の自治体ハザードマップを確認する。',stages:[{minutes:5,title:'地図から疑問を見つける',activity:'川・低い土地・高い土地・施設の位置を見比べる。',teacher:'地形だけで安全を決めないことを確認する。',action:'lab:map',label:'架空の防災マップ'},{minutes:15,title:'地図を読み取る',activity:'洪水に対応した指定緊急避難場所と浸水想定区域を確認する。',teacher:'指定緊急避難場所は災害の種類によって異なる。指定避難所との区別にも触れる。',action:'lab:map',label:'地図を調べる'},{minutes:15,title:'地域の資料に広げる',activity:'自治体等の公式地図で、洪水・土砂災害などの資料と凡例を見る。',teacher:'実際の避難先・開設・経路は自治体資料と当日の状況を確認。児童の自宅住所の公開を求めない。',action:'lab:region',label:'地域防災探究'},{minutes:10,title:'理由を説明する',activity:'避難先を選ぶときに必要な情報と理由を共有する。',teacher:'安全な場所や行動は、災害やその時の状況により変わる。',action:'class-mode:mission',label:'防災判断を話し合う'}],criteria:['地図の凡例と施設の種類を読み取っている。','災害の種類によって避難先の条件が変わることを説明している。','公式資料を使い、追加で調べるべき情報を挙げている。'],prompts:['架空の町で、洪水に対応する指定緊急避難場所はどこですか。','低い道路・橋などを通る前に何を確かめますか。','自分の地域の地図で、災害の種類と確認する情報をまとめよう。'],answers:['北の公民館（この架空の設定に限る）。','浸水想定・道路の状況・通行可否・安全な経路など。冠水した道に入らない。','地域の公式ハザードマップ、災害別の指定緊急避難場所、開設情報など。'],sourceIds:['curriculum2017','map','mytown','evac2026']},
 {id:'integrated',subject:'総合・特別活動',grade:'小5〜中学生目安',title:'家族のマイ・タイムラインをつくろう',unit:'地域防災／命を守る行動計画',goal:'家庭の状況や公式情報をもとに、災害が迫る前の備えと早めの避難行動を計画し、見直す。',question:'大切な人と一緒に、いつ、何をしておけばいい？',prep:'架空家族の条件とワークシート。家庭で確認する項目は学校で個人情報を発表させない。',stages:[{minutes:5,title:'家族の条件を考える',activity:'移動に時間のかかる人がいる架空家族を例に、必要な準備を考える。',teacher:'家庭の状況を無理に公開させない。架空設定を利用してよい。',action:'class-mode:storm',label:'台風の場面を投影'},{minutes:15,title:'行動を判断する',activity:'気象情報、自治体情報、家族の条件を読み、早めの避難を考える。',teacher:'警戒レベル3は危険な場所から高齢者等避難、4は危険な場所から全員避難。5を待たない。',action:'lab:storm',label:'台風を体験する'},{minutes:15,title:'計画を立てる',activity:'行動カードを段階に配置し、理由を話し合って修正する。',teacher:'架空の教材の正解をそのまま家庭の避難計画にしない。家族や自治体資料で確認する。',action:'nav:timeline',label:'マイ・タイムライン'},{minutes:10,title:'家庭での備えにつなげる',activity:'確認したい情報と家族で話す内容を記録する。',teacher:'必要な支援や代替の避難先、連絡方法などを家庭で考える。',action:'lab:family',label:'家族の防災会議'}],criteria:['家族の条件を踏まえて、早い段階の備えを考えている。','レベル5を待たず、危険な場所からの早めの避難を説明できる。','公式資料・家族との話し合いを通じて計画を見直そうとしている。'],prompts:['どんな情報を、いつ、だれと確認しますか。','行動カードをもとに、自分の計画と理由を書こう。','家族と話し合い、見直したいことを書こう。'],answers:['平常時から家族と避難先・経路・連絡手段を確認。','危険が迫る前に安全な場所へ。レベル3で時間がかかる人は避難、4で危険な場所から全員避難。','実際の自治体情報、家族の事情、支援、開設・経路など。'],sourceIds:['curriculum2017','teacherFlood','timeline','evac2026']}
];

// Phase 2E: independent learning examples; no forecasting.
Object.assign(sources,{
  "geoScience": {
    "name": "気象庁｜地震・津波・火山を知る",
    "url": "https://www.jma.go.jp/jma/kishou/know/svd/text/chapter_2.html",
    "checkedAt": "2026-12-07"
  },
  "geoIntensity": {
    "name": "気象庁｜震度・マグニチュード・地震情報",
    "url": "https://www.jma.go.jp/jma/kishou/know/faq/faq27.html",
    "checkedAt": "2026-12-07"
  },
  "geoTsunami": {
    "name": "気象庁｜津波警報・注意報と避難",
    "url": "https://www.jma.go.jp/jma/kishou/know/jishin/joho/tsunamiinfo.html",
    "checkedAt": "2026-12-07"
  },
  "geoWave": {
    "name": "気象庁｜津波について",
    "url": "https://www.jma.go.jp/jma/kishou/know/faq/faq26.html",
    "checkedAt": "2026-12-07"
  },
  "geoVolcano": {
    "name": "気象庁｜火山災害の種類",
    "url": "https://www.jma.go.jp/jma/kishou/know/kazan/volsaigai/saigai.html",
    "checkedAt": "2026-12-07"
  },
  "geoVolcanoLevel": {
    "name": "気象庁｜噴火警戒レベルの判定基準",
    "url": "https://www.data.jma.go.jp/vois/data/filing/level_kijunn/keikailevelkijunn.html",
    "checkedAt": "2026-12-07"
  },
  "geoVolcanoWords": {
    "name": "気象庁｜火山に関する防災情報の用語",
    "url": "https://www.jma.go.jp/jma/kishou/know/kazan/kazanyougo/joho.html",
    "checkedAt": "2026-12-07"
  },
  "geoSlope": {
    "name": "首相官邸｜土砂災害の前兆と早めの避難",
    "url": "https://www.kantei.go.jp/jp/headline/bousai/doshyasaigai.html",
    "checkedAt": "2026-12-08"
  }
});
const earthLabs=[
  {
    "id": "quake",
    "title": "地震研究室",
    "reading": "じしん",
    "icon": "01",
    "subject": "小6理科・中学理科",
    "theme": "quake",
    "description": "地震の規模と、場所ごとの揺れを区別しよう。",
    "steps": [
      {
        "id": "magnitude",
        "title": "一つの地震、三つの揺れ",
        "context": "同じ架空の地震（M6.4）を3地点で観測した。震度は地点ごとに異なる。",
        "observations": [
          {
            "label": "A 地点",
            "value": "震度 5強",
            "detail": "震源に比較的近い地点。"
          },
          {
            "label": "B 地点",
            "value": "震度 4",
            "detail": "震源から離れた地点。"
          },
          {
            "label": "C 地点",
            "value": "震度 5弱",
            "detail": "Bと同程度の距離でも地盤が異なる地点。"
          }
        ],
        "question": "同じ地震でも震度が違うのはなぜ？",
        "choices": [
          {
            "id": "a",
            "text": "地震の規模は同じでも、場所や地盤で揺れが違う",
            "safe": true,
            "reason": "マグニチュードは地震の規模、震度はその地点の揺れの強さを表す。"
          },
          {
            "id": "b",
            "text": "地点ごとに地震の規模が変わる",
            "safe": false,
            "reason": "同じ地震の規模を比較している。違うのは観測地点の揺れ。"
          },
          {
            "id": "c",
            "text": "震度は必ずマグニチュードと同じ数字になる",
            "safe": false,
            "reason": "二つの指標は意味も尺度も異なる。"
          }
        ],
        "action": "地震情報を見るときは、自分の地域の震度も確認する。",
        "sourceIds": [
          "geoScience",
          "geoIntensity"
        ],
        "reflection": "Mと震度をそれぞれ一文で説明しよう。",
        "mode": "compare"
      },
      {
        "id": "ground",
        "title": "同じ距離でも揺れは違う",
        "context": "同じ架空の地震を、震源から同程度の距離にある2地点で観測した例。地盤だけで震度が決まるわけではない。",
        "observations": [
          {
            "label": "地点D 岩盤の地盤",
            "value": "震度 4",
            "detail": "比較的硬い岩盤の観測例。"
          },
          {
            "label": "地点E 軟らかい地盤",
            "value": "震度 5弱",
            "detail": "軟らかい地盤で揺れが強くなった例。"
          }
        ],
        "question": "資料からいえることは？",
        "choices": [
          {
            "id": "a",
            "text": "地盤の違いも揺れに影響することがある",
            "safe": true,
            "reason": "揺れは地震の規模、距離、地盤、地震波の性質などに左右される。"
          },
          {
            "id": "b",
            "text": "軟らかい地盤は必ず震度5弱になる",
            "safe": false,
            "reason": "数値は架空の一例であり、地盤だけで震度は予測できない。"
          },
          {
            "id": "c",
            "text": "震源から同じ距離なら必ず同じ震度",
            "safe": false,
            "reason": "地盤などの条件によって異なることがある。"
          }
        ],
        "action": "日頃から家具の固定や落下物への備えを確認する。",
        "sourceIds": [
          "geoIntensity",
          "geoScience"
        ],
        "reflection": "距離以外の条件を一つ挙げよう。",
        "mode": "compare"
      },
      {
        "id": "protect",
        "title": "教室で揺れが始まった",
        "context": "丈夫な机がすぐそばにあり、強い揺れが続く教室。先生もいる。",
        "observations": [
          {
            "label": "机",
            "value": "近くにある",
            "detail": "頭や体を守れる丈夫な机。"
          },
          {
            "label": "窓・棚",
            "value": "離れたい場所",
            "detail": "ガラスや落下物が危険。"
          },
          {
            "label": "廊下",
            "value": "揺れの最中",
            "detail": "あわてて移動すると危険が増える場合がある。"
          }
        ],
        "question": "この場面でまずどうする？",
        "choices": [
          {
            "id": "a",
            "text": "近くの丈夫な机の下などで頭と体を守る",
            "safe": true,
            "reason": "揺れている最中は身の安全を優先し、揺れが収まってから先生の指示で行動する。"
          },
          {
            "id": "b",
            "text": "窓の外を見に行く",
            "safe": false,
            "reason": "ガラスなどの危険がある。"
          },
          {
            "id": "c",
            "text": "荷物を取りに廊下へ走る",
            "safe": false,
            "reason": "揺れている間の移動は危険を増やしうる。"
          }
        ],
        "action": "揺れが収まったら周囲を確認し、学校の避難手順に従う。",
        "sourceIds": [
          "earthquake",
          "geoScience"
        ],
        "reflection": "自分の教室で落下物の危険がある場所を考えよう。",
        "mode": "compare"
      }
    ]
  },
  {
    "id": "tsunami",
    "title": "津波研究室",
    "reading": "つなみ",
    "icon": "02",
    "subject": "小6理科・社会・総合",
    "theme": "tsunami",
    "description": "海水の変化と、すぐに逃げる理由を考えよう。",
    "steps": [
      {
        "id": "origin",
        "title": "風の波と津波",
        "context": "二つの現象の仕組みを比較する。津波は地震以外の現象でも発生することがある。",
        "observations": [
          {
            "label": "風による波",
            "value": "海面付近",
            "detail": "主に風が海面を揺らして生じる。"
          },
          {
            "label": "地震による津波",
            "value": "海底から海面まで",
            "detail": "海底が急に上下するなどして海水全体が変動し、波が伝わる。"
          }
        ],
        "question": "津波の説明として適切なのは？",
        "choices": [
          {
            "id": "a",
            "text": "海水全体の変動が長い波となって広がる",
            "safe": true,
            "reason": "風による波とは成り立ちや波長が違う。"
          },
          {
            "id": "b",
            "text": "海面に風が吹くと必ず津波になる",
            "safe": false,
            "reason": "風で生じる波と津波は異なる。"
          },
          {
            "id": "c",
            "text": "地震が起きると必ず津波になる",
            "safe": false,
            "reason": "震源や断層の動きなどにより、津波が生じない場合もある。"
          }
        ],
        "action": "海辺の避難場所を平常時から調べておこう。",
        "sourceIds": [
          "geoWave",
          "geoScience"
        ],
        "reflection": "普通の波と津波の違いを説明しよう。",
        "mode": "compare"
      },
      {
        "id": "waves",
        "title": "第一波で終わらない",
        "context": "過去の観測を模した架空の波高例。実際の観測値・到達時刻・予報ではない。すでに安全な場所へ避難している設定。",
        "observations": [
          {
            "label": "第一波",
            "value": "0.4 m",
            "detail": "架空の観測例。"
          },
          {
            "label": "第二波",
            "value": "1.2 m",
            "detail": "この例では第一波より高い。"
          },
          {
            "label": "第三波",
            "value": "0.8 m",
            "detail": "津波は繰り返し到達することがある。"
          }
        ],
        "question": "第一波が小さく見えた。どう考える？",
        "choices": [
          {
            "id": "a",
            "text": "津波は繰り返すので、警報等が解除されるまで避難を続ける",
            "safe": true,
            "reason": "後の波の方が高い場合もあり、小さく見えても安全とはいえない。"
          },
          {
            "id": "b",
            "text": "第一波が小さいので海岸へ戻る",
            "safe": false,
            "reason": "次の波が来る危険がある。"
          },
          {
            "id": "c",
            "text": "次の波を海岸で観察する",
            "safe": false,
            "reason": "津波の流れに巻き込まれる危険がある。"
          }
        ],
        "action": "津波警報等が解除され、自治体の案内で安全を確認するまで戻らない。",
        "sourceIds": [
          "geoTsunami",
          "geoWave"
        ],
        "reflection": "後から波が来ることを家族に説明しよう。",
        "mode": "wave"
      },
      {
        "id": "escape",
        "title": "海辺で強い揺れ",
        "context": "海岸近くにいて強い揺れを感じた。揺れから身を守った後、安全に移動できる状況。",
        "observations": [
          {
            "label": "海岸",
            "value": "津波のおそれ",
            "detail": "海の様子を見に行かない。"
          },
          {
            "label": "高台など",
            "value": "事前に確認した避難先",
            "detail": "津波に対応する指定緊急避難場所等を事前に確認。"
          },
          {
            "label": "情報",
            "value": "発表を待たない",
            "detail": "強い揺れや弱くても長い揺れを感じたら避難を開始。"
          }
        ],
        "question": "揺れから身を守ったあと、何を優先する？",
        "choices": [
          {
            "id": "a",
            "text": "すぐに海から離れ、より高い安全な場所へ避難する",
            "safe": true,
            "reason": "警報が津波の到達に間に合わない場合もある。"
          },
          {
            "id": "b",
            "text": "警報が来るまで海岸で待つ",
            "safe": false,
            "reason": "強い揺れや長い揺れはすぐ避難する合図になりうる。"
          },
          {
            "id": "c",
            "text": "海が引いているか確かめる",
            "safe": false,
            "reason": "引き波がなくても津波は来ることがある。"
          }
        ],
        "action": "すぐに避難し、安全な場所で最新情報を確認する。",
        "sourceIds": [
          "geoTsunami",
          "geoWave"
        ],
        "reflection": "学校行事や旅行先でも避難先を確認しよう。",
        "mode": "compare"
      }
    ]
  },
  {
    "id": "volcano",
    "title": "火山研究室",
    "reading": "かざん",
    "icon": "03",
    "subject": "小6理科・中学理科",
    "theme": "volcano",
    "description": "火山がつくる土地と、噴火による危険を学ぼう。",
    "steps": [
      {
        "id": "phenomena",
        "title": "噴火で何が起きる？",
        "context": "火山現象の違いを比べる。どの現象が起こるかは火山や噴火によって異なる。",
        "observations": [
          {
            "label": "火山灰",
            "value": "細かい粒",
            "detail": "火山から出た細かな粒子が風などで運ばれる。"
          },
          {
            "label": "溶岩流",
            "value": "溶けた岩石",
            "detail": "地表を流れ、冷えると固まる。"
          },
          {
            "label": "火砕流",
            "value": "高温のガスと粒子",
            "detail": "地表に沿って高速で流れることがあり、非常に危険。"
          }
        ],
        "question": "火砕流について適切な説明は？",
        "choices": [
          {
            "id": "a",
            "text": "高温のガスと岩石の破片などが地表を流れる",
            "safe": true,
            "reason": "発生してからでは避難が間に合わないおそれがあり、事前の規制・避難が重要。"
          },
          {
            "id": "b",
            "text": "普通の雨水が流れる現象",
            "safe": false,
            "reason": "火山ガスや破片などが混ざる火山現象。"
          },
          {
            "id": "c",
            "text": "近くで見てから逃げればよい",
            "safe": false,
            "reason": "現象が起きる前の安全確保が必要。"
          }
        ],
        "action": "噴火警報・自治体の規制と避難計画に従う。",
        "sourceIds": [
          "geoVolcano",
          "geoScience"
        ],
        "reflection": "火山の噴出物で土地がどう変わるか考えよう。",
        "mode": "compare"
      },
      {
        "id": "level",
        "title": "噴火警戒レベルを読む",
        "context": "架空の活火山で、噴火警戒レベル3（入山規制）が発表され、予定ルートは規制区域に含まれる。",
        "observations": [
          {
            "label": "レベル1",
            "value": "活火山であることに留意",
            "detail": "最新情報と火山別の規制を確認する。"
          },
          {
            "label": "レベル2",
            "value": "火口周辺規制",
            "detail": "火口周辺の規制範囲を確認する。"
          },
          {
            "label": "レベル3",
            "value": "入山規制",
            "detail": "この設定では予定ルートが立入規制の対象。"
          }
        ],
        "question": "予定していた登山はどうする？",
        "choices": [
          {
            "id": "a",
            "text": "規制区域には入らず、計画を変更する",
            "safe": true,
            "reason": "規制範囲は火山ごとに異なる。現地の案内と公式情報に従う。"
          },
          {
            "id": "b",
            "text": "噴煙が見えないので入る",
            "safe": false,
            "reason": "噴煙が見えないことは安全の証明ではない。"
          },
          {
            "id": "c",
            "text": "警戒レベルの数字だけで全国同じ範囲と判断する",
            "safe": false,
            "reason": "警戒範囲や対応は火山ごとに確認する必要がある。"
          }
        ],
        "action": "火山別の情報と自治体の規制を確認する。大雨の警戒レベルとは別の制度。",
        "sourceIds": [
          "geoVolcanoLevel",
          "geoVolcanoWords"
        ],
        "reflection": "火山の名前と公式の規制情報をセットで調べよう。",
        "mode": "compare"
      },
      {
        "id": "ash",
        "title": "噴火のあとに雨",
        "context": "噴火で火山灰などが積もった架空の山で、後日大雨が予想されている。",
        "observations": [
          {
            "label": "斜面",
            "value": "火山灰が堆積",
            "detail": "火山灰などが積もった斜面。"
          },
          {
            "label": "天気",
            "value": "大雨の予想",
            "detail": "水と土砂が流れ下る現象に注意。"
          },
          {
            "label": "谷筋",
            "value": "立入規制の対象",
            "detail": "自治体が危険区域への立入を規制している設定。"
          }
        ],
        "question": "噴火がおさまっても気を付ける理由は？",
        "choices": [
          {
            "id": "a",
            "text": "雨で土石流や泥流が起こりやすくなることがある",
            "safe": true,
            "reason": "火山の噴出物が雨などと混ざり、下流に流れる場合がある。"
          },
          {
            "id": "b",
            "text": "火山灰は水を完全にはじくので安全",
            "safe": false,
            "reason": "堆積物と雨の影響による土砂移動が起こりうる。"
          },
          {
            "id": "c",
            "text": "雨の中で谷の様子を見に行く",
            "safe": false,
            "reason": "危険区域には立ち入らない。"
          }
        ],
        "action": "噴火後も気象・火山・自治体の情報を確認する。",
        "sourceIds": [
          "geoVolcano",
          "geoSlope"
        ],
        "reflection": "火山と流れる水の働きのつながりを考えよう。",
        "mode": "compare"
      }
    ]
  },
  {
    "id": "slope",
    "title": "土砂災害研究室",
    "reading": "どしゃさいがい",
    "icon": "04",
    "subject": "小5・6理科・社会",
    "theme": "slope",
    "description": "降り続く雨と土地の変化を資料から考えよう。",
    "steps": [
      {
        "id": "rain",
        "title": "1時間の雨量だけで比べてよい？",
        "context": "同じ1時間の雨量で、直前24時間の合計が異なる架空の観測例。24時間合計には直前1時間を含む。",
        "observations": [
          {
            "label": "斜面A",
            "value": "20 / 40 mm",
            "detail": "直前1時間20 mm、24時間合計40 mm。"
          },
          {
            "label": "斜面B",
            "value": "20 / 140 mm",
            "detail": "直前1時間20 mm、24時間合計140 mm。"
          }
        ],
        "question": "この資料から分かることは？",
        "choices": [
          {
            "id": "a",
            "text": "Bの方が24時間の合計雨量が多い。危険度は雨量だけでは決めない",
            "safe": true,
            "reason": "地質、地形、雨の経過なども関係する。公式の危険度情報を確認する。"
          },
          {
            "id": "b",
            "text": "1時間雨量が同じなら危険度も必ず同じ",
            "safe": false,
            "reason": "これまでの雨や土地の条件が異なる。"
          },
          {
            "id": "c",
            "text": "Aは絶対に崩れない",
            "safe": false,
            "reason": "この数字だけで安全かどうかは分からない。"
          }
        ],
        "action": "気象庁の防災気象情報と自治体情報を確認し、早めに避難する。",
        "sourceIds": [
          "geoSlope"
        ],
        "reflection": "24時間合計の差を求めよう（答え：100 mm）。",
        "mode": "rain"
      },
      {
        "id": "types",
        "title": "どんな土地の変化？",
        "context": "土砂災害につながる三つの現象を比較する。現地を見に行く課題ではない。",
        "observations": [
          {
            "label": "がけ崩れ",
            "value": "急な斜面",
            "detail": "斜面の土砂が急に崩れ落ちる。"
          },
          {
            "label": "土石流",
            "value": "谷や川の流れ",
            "detail": "土砂や石が水と混ざって勢いよく流れる。"
          },
          {
            "label": "地すべり",
            "value": "広い斜面",
            "detail": "地面のまとまりが斜面下方へ移動する。"
          }
        ],
        "question": "土石流の説明はどれ？",
        "choices": [
          {
            "id": "a",
            "text": "水と土砂や石が混ざって谷などを流れ下る",
            "safe": true,
            "reason": "土石流は流れる水の働きと土砂の移動が関係する。"
          },
          {
            "id": "b",
            "text": "海面だけに起こる風の波",
            "safe": false,
            "reason": "海の波ではない。"
          },
          {
            "id": "c",
            "text": "土がまったく移動しない現象",
            "safe": false,
            "reason": "水や土砂などが移動する現象。"
          }
        ],
        "action": "普段から土砂災害警戒区域などを公式地図で調べる。",
        "sourceIds": [
          "geoSlope"
        ],
        "reflection": "三つの現象の違いを自分の言葉で説明しよう。",
        "mode": "compare"
      },
      {
        "id": "signs",
        "title": "斜面から小石が落ちてきた",
        "context": "大雨が続く架空の地域。安全な避難先への道は確認済みで、今は安全に移動できる条件。斜面を見に行かず、そばにいる大人と屋内から異変に気づいた。",
        "observations": [
          {
            "label": "がけ",
            "value": "小石が落ちる",
            "detail": "土砂災害の前兆となる場合がある。"
          },
          {
            "label": "雨",
            "value": "降り続いている",
            "detail": "警報や避難情報がまだなくても危険な場合がある。"
          },
          {
            "label": "避難先",
            "value": "安全に移動できる設定",
            "detail": "斜面から離れた安全な避難場所を事前に確認済み。"
          }
        ],
        "question": "どう行動する？",
        "choices": [
          {
            "id": "a",
            "text": "大人と一緒に直ちに安全な場所へ避難し、自治体に連絡する",
            "safe": true,
            "reason": "異変がある場合、警報の発表を待つ必要はない。危険箇所には近づかない。"
          },
          {
            "id": "b",
            "text": "近くでひび割れを探す",
            "safe": false,
            "reason": "斜面へ近づくのは危険。"
          },
          {
            "id": "c",
            "text": "異変がさらに増えるまで待つ",
            "safe": false,
            "reason": "土砂災害は急に起こることがあり、前兆がない場合もある。"
          }
        ],
        "action": "大人がそばにいないときも待たずに安全を確保する。移動がすでに危険な場合は、自治体の情報を踏まえ直ちに少しでも安全な場所を確保する。",
        "sourceIds": [
          "geoSlope"
        ],
        "reflection": "異変がなくても早めの避難が大切な理由は？",
        "mode": "compare"
      }
    ]
  }
];

// Phase 2F: conceptual models, not physical simulations.
const mechanisms=[
  {
    "id": "quake",
    "title": "地震と断層",
    "reading": "じしんとだんそう",
    "image": "fault",
    "alt": "断層を境に地層がずれた露頭を描いた架空の風景。",
    "summary": "岩盤のずれと、地震波が伝わる様子を比べよう。",
    "stages": [
      [
        "力が加わる",
        "地下の岩盤に力が加わり、ひずみがたまる。",
        "地層の目印はまだ大きくずれていない。"
      ],
      [
        "岩盤がずれる",
        "岩盤が断層面を境に急激にずれることがある。",
        "地層の同じ色の層が断層を境にずれる。"
      ],
      [
        "地震波が広がる",
        "岩盤のずれによる揺れが地中を伝わる。P波はS波より速く伝わる。",
        "実線のP波と破線のS波の広がり方を比べよう。"
      ],
      [
        "地表が揺れる",
        "波が地表に達すると地面が揺れる。地表の断層の有無だけでは地震を判断できない。",
        "地震波が遠くまで伝わる。震源はずれが始まった場所。"
      ]
    ],
    "question": "地震で地表が揺れるのはなぜ？",
    "options": [
      "地下の岩盤のずれによる波が伝わるから",
      "地表のひびだけが揺れを作るから",
      "P波とS波がいつも同じ速さだから"
    ],
    "correct": 0,
    "reason": "地下で岩盤が急にずれ、その揺れが地震波として地中を伝わる。",
    "action": "揺れを感じたら、周りの状況に応じて頭を守り、無理に移動しない。",
    "sourceIds": [
      "modelFault",
      "modelEEW"
    ]
  },
  {
    "id": "tsunami",
    "title": "海底の変動と津波",
    "reading": "かいていのへんどうとつなみ",
    "image": "coast",
    "alt": "海に面する町と湾を高い場所から眺めた架空の風景。",
    "summary": "海底の上下の変化と、海水の波の伝わり方を観察しよう。",
    "stages": [
      [
        "地震の前",
        "海底と海面を横から見た模式図。",
        "沖の海は深く、岸に近い海は浅い。"
      ],
      [
        "海底が動く",
        "海底下の地震で海底が持ち上がる例。海水全体が動き、海面も変化する。",
        "海底の変形と海面の盛り上がりを比べよう。"
      ],
      [
        "沖へ・岸へ広がる",
        "海面の変動が周囲へ波として広がる。深い海ほど速く伝わる性質がある。",
        "左右に広がる波は概念図。海水全体の運動が関わる。"
      ],
      [
        "浅い海へ近づく",
        "浅い海では伝わる速さが低下し、波が高くなることがある。",
        "岸に近い波の高さを比べよう。実際の高さや到達時刻はこの図から求められない。"
      ]
    ],
    "question": "海の近くで強い揺れや長い揺れを感じたら？",
    "options": [
      "潮が引くまで海岸で待つ",
      "揺れから身を守った後、警報を待たず高い安全な場所へ避難する",
      "第1波を確認してから避難する"
    ],
    "correct": 1,
    "reason": "津波は潮が引くとは限らず、第1波が最大とも限らない。見てから逃げるのでは遅い場合がある。",
    "action": "海岸から離れ、より高い安全な場所へ。警報等が解除されるまで戻らない。",
    "sourceIds": [
      "modelTsunami",
      "modelTsunamiSafe"
    ]
  },
  {
    "id": "volcano",
    "title": "火山と噴出物",
    "reading": "かざんとふんしゅつぶつ",
    "image": "volcano",
    "alt": "山頂から噴煙が上がる架空の火山の遠景。",
    "summary": "地下のマグマと火口から出るものの関係を学ぼう。",
    "stages": [
      [
        "地下のマグマ",
        "地下に高温で溶けた岩石などが存在することがある。",
        "橙色の部分がマグマの存在する領域の概念図。"
      ],
      [
        "マグマが上がる",
        "マグマが上昇し、圧力が減ると内部のガスが泡になることがある。",
        "通り道と気泡のイメージを観察しよう。"
      ],
      [
        "噴火する例",
        "マグマやガス、岩石のかけらなどが火口から出る噴火がある。",
        "火口付近に噴出物。噴火の様式は一つではない。"
      ],
      [
        "土地が変化する",
        "溶岩が冷えて固まり、火山灰などが降り積もることがある。",
        "溶岩が流れた場所や堆積物が土地を変える。"
      ]
    ],
    "question": "火山灰とはどのようなもの？",
    "options": [
      "雲の中の水滴だけ",
      "燃えた木だけからできる灰",
      "噴火で放出された細かな固体粒子（直径2mm未満）"
    ],
    "correct": 2,
    "reason": "火山灰は噴火で出た細かな固形物で、風によって離れた場所へ運ばれることがある。",
    "action": "火山の近くでは、その火山の公式情報と立入規制に従う。図を見て安全距離を決めない。",
    "sourceIds": [
      "modelVolcano",
      "modelAsh",
      "geoVolcano"
    ]
  },
  {
    "id": "slope",
    "title": "雨水と斜面の変化",
    "reading": "あまみずとしゃめんのへんか",
    "image": "slope",
    "alt": "雨が降る山の斜面と露出した土、下にある小川の架空の風景。",
    "summary": "雨水が地中にしみ込むことと、がけ崩れの関係を考えよう。",
    "stages": [
      [
        "雨の前",
        "土や岩石からなる斜面。地質や傾き、水分の状態は場所で違う。",
        "斜面の形と土の層に注目しよう。"
      ],
      [
        "雨が降る",
        "雨水は地表を流れるものと地中へしみ込むものがある。",
        "青い矢印が水のしみ込む方向の例。"
      ],
      [
        "水分が増える例",
        "地中の水分が増えると、土の抵抗力が弱まる場合がある。",
        "湿った領域を青い点の模様で表す。これは水分量の計算ではない。"
      ],
      [
        "がけ崩れの例",
        "斜面の一部が急に崩れ落ちることがある。前兆がない場合もある。",
        "斜面の形と下にたまった土砂を比較しよう。"
      ]
    ],
    "question": "土砂災害から身を守る行動として適切なのは？",
    "options": [
      "雨が強いとき斜面を見に行く",
      "崩れ始めるまで待つ",
      "普段から危険区域を確認し、危険が迫る前に安全な場所へ避難する"
    ],
    "correct": 2,
    "reason": "がけ崩れは突然起こることがあり、雨量だけでは発生時刻を判断できない。危険な場所を見に行かない。",
    "action": "自治体・気象庁の情報や状況を確認し、早めに避難する。移動が危険な場合はその場で最善の安全確保を行う。",
    "sourceIds": [
      "modelSlope",
      "geoSlope"
    ]
  }
];
Object.assign(sources,{
  "modelFault": {
    "name": "気象庁｜地震発生のしくみ",
    "url": "https://www.jma.go.jp/jma/kishou/know/jishin/jishin/about_eq.html",
    "checkedAt": "2026-12-07"
  },
  "modelEEW": {
    "name": "気象庁｜緊急地震速報のしくみ",
    "url": "https://www.jma.go.jp/jma/kishou/know/jishin/eew/shikumi/shikumi.html",
    "checkedAt": "2026-12-07"
  },
  "modelTsunami": {
    "name": "気象庁｜津波発生と伝播のしくみ",
    "url": "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html",
    "checkedAt": "2026-12-07"
  },
  "modelTsunamiSafe": {
    "name": "気象庁｜津波から身を守るために",
    "url": "https://www.jma.go.jp/jma/kishou/know/jishin/tsunami_bosai/",
    "checkedAt": "2026-12-07"
  },
  "modelVolcano": {
    "name": "気象庁｜火山噴火の仕組み",
    "url": "https://www.jma.go.jp/jma/kishou/know/whitep/2-4.html",
    "checkedAt": "2026-12-07"
  },
  "modelAsh": {
    "name": "気象庁｜火山噴出物に関する用語",
    "url": "https://www.jma.go.jp/jma/kishou/know/kazan/kazanyougo/funshutsubutsu.html",
    "checkedAt": "2026-12-07"
  },
  "modelSlope": {
    "name": "国土交通省｜がけ崩れとその対策",
    "url": "https://www.mlit.go.jp/mizukokudo/sabo/gakekuzure_taisaku.html",
    "checkedAt": "2026-12-07"
  }
});
lessons.push({
  "id": "earth-science",
  "subject": "理科・総合",
  "grade": "小6目安",
  "title": "大地はどのように変化する？",
  "unit": "土地のつくりと変化／地震や火山の噴火による土地の変化",
  "goal": "地震と噴火による土地の変化を模式図から読み取り、自然現象の仕組みと命を守る行動を関連付けて説明する。",
  "question": "地震や火山の噴火によって土地はどのように変化するのだろう？",
  "prep": "電子黒板・端末・ワークシート。地層や岩石についての既習事項を確認。",
  "stages": [
    {
      "minutes": 5,
      "title": "予想する",
      "activity": "地層のずれた露頭と火山の絵を観察し、土地の変化を予想する。",
      "teacher": "生成された架空の挿絵で、実際の観測記録ではないと伝える。",
      "action": "lab:mechanism",
      "label": "仕組みを見る"
    },
    {
      "minutes": 15,
      "title": "段階を比べる",
      "activity": "地震と火山の模式図を1段階ずつ切り替え、前後で変化した部分を見つける。",
      "teacher": "断層のずれ方や噴火の様式は一例。全ての地震・噴火が同じ経過ではない。",
      "action": "lab:mechanism",
      "label": "地震・火山を観察"
    },
    {
      "minutes": 15,
      "title": "根拠を説明する",
      "activity": "図の変化を根拠に、岩盤のずれ・溶岩や火山灰による土地の変化を説明し合う。",
      "teacher": "津波・がけ崩れは関連する発展教材。数値や時刻の予測には使わない。",
      "action": "lab:earth",
      "label": "資料を比較する"
    },
    {
      "minutes": 10,
      "title": "命を守る行動につなぐ",
      "activity": "地震や火山で安全を確保するために何を調べ、どう行動するかまとめる。",
      "teacher": "学校と自治体の防災計画、気象庁の最新情報を優先する。",
      "action": "lab:book",
      "label": "防災図鑑を確認"
    }
  ],
  "criteria": [
    "地震や火山の噴火による土地の変化を資料から読み取る。",
    "変化前後を比べ、仕組みを根拠をもって説明する。",
    "実際の防災判断には公式情報が必要と理解する。"
  ],
  "prompts": [
    "地震が起こる前と岩盤がずれた後で、地層はどう変わりましたか。",
    "火山の噴火で、土地はどのように変化することがありますか。",
    "自然現象を知ることは、防災にどのように役立ちますか。"
  ],
  "answers": [
    "岩盤が断層面を境にずれ、同じ地層がずれて見える場合がある。地震波が伝わって地表が揺れる。",
    "溶岩が流れて冷え固まったり、火山灰などが積もったりして土地が変化する。",
    "災害の危険を理解し、危険な場所から離れることや、公式情報に基づく早めの行動につなげられる。"
  ],
  "sourceIds": [
    "curriculum2017",
    "modelFault",
    "modelVolcano",
    "modelAsh"
  ]
});
const modelAssetPaths={fault:"assets/geo-fault.webp",coast:"assets/geo-coast.webp",volcano:"assets/geo-volcano.webp",slope:"assets/geo-slope.webp"};
for(const m of mechanisms)sceneMedia["geo-"+m.image]={path:modelAssetPaths[m.image],alt:m.alt,hotspots:[]};
encyclopedia.find(x=>x.id==="tsunami").media="geo-coast";encyclopedia.find(x=>x.id==="landslide").media="geo-slope";

// Phase 2G: 47 links from MLIT directory, checked via web source; no live risk data.
Object.assign(sources,{
  "prefDirectory": {
    "name": "国土交通省｜都道府県の防災ポータル一覧",
    "url": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07"
  },
  "municipalDirectory": {
    "name": "防災庁｜各自治体防災情報",
    "url": "https://www.bousai.go.jp/simulator/list.html",
    "checkedAt": "2026-12-07"
  },
  "evacPlaces": {
    "name": "防災庁｜指定緊急避難場所と指定避難所",
    "url": "https://www.bousai.go.jp/taisaku/hinanbasyo.html",
    "checkedAt": "2026-12-07"
  },
  "gsiEvac": {
    "name": "国土地理院｜指定緊急避難場所・指定避難所データ",
    "url": "https://www.gsi.go.jp/bousaichiri/hinanbasho-help.html",
    "checkedAt": "2026-12-07"
  },
  "hazardGuide": {
    "name": "国土地理院｜ハザードマップの使い方",
    "url": "https://disaportal.gsi.go.jp/hazardmap/pamphlet/pamphlet.html",
    "checkedAt": "2026-12-07"
  },
  "homePrepare": {
    "name": "首相官邸｜災害への備え 事前にできること",
    "url": "https://www.kantei.go.jp/jp/headline/bousai/sonae.html?month=7",
    "checkedAt": "2026-12-07"
  }
});
const prefecturePortals={
  "北海道": {
    "url": "https://www.bousai-hokkaido.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "青森県": {
    "url": "https://bousai.pref.aomori.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "岩手県": {
    "url": "https://iwate-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "宮城県": {
    "url": "https://miyagi-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "秋田県": {
    "url": "https://www.bousai-akita.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "山形県": {
    "url": "https://www.pref.yamagata.jp/020072/bosai/kochibou/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "福島県": {
    "url": "https://www.pref.fukushima.lg.jp/site/bousai/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "茨城県": {
    "url": "https://www.bousai.ibaraki.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "栃木県": {
    "url": "https://www.pref.tochigi.lg.jp/kurashi/bousai/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "群馬県": {
    "url": "https://pref-gunma-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "埼玉県": {
    "url": "https://www.pref.saitama.lg.jp/theme/anzen/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "千葉県": {
    "url": "https://www.bousai.pref.chiba.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "東京都": {
    "url": "https://www.bousai.metro.tokyo.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "神奈川県": {
    "url": "https://www.bousai.pref.kanagawa.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "unavailable"
  },
  "新潟県": {
    "url": "https://www.bousai.pref.niigata.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "富山県": {
    "url": "https://d2800000147bueaq.my.salesforce-sites.com/bousai2/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "石川県": {
    "url": "https://pref-ishikawa.eye-bousai-plus.com/PTLC0010/top?init=",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "福井県": {
    "url": "https://www.bousai.pref.fukui.lg.jp/dis_portal/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "山梨県": {
    "url": "https://pref-yamanashi-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "長野県": {
    "url": "https://nagano-pref-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "岐阜県": {
    "url": "https://gifu-bousai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "静岡県": {
    "url": "https://www.bousai-portal.pref.shizuoka.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "unavailable"
  },
  "愛知県": {
    "url": "https://www-bousai1.kenbousai-cloud.pref.aichi.jp/pub_web/portal-top/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "三重県": {
    "url": "https://www.bosaimie.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "滋賀県": {
    "url": "https://dis-shiga.jp/pc/topdis-shiga.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "京都府": {
    "url": "https://www.bousai.pref.kyoto.lg.jp/dis_portal/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "大阪府": {
    "url": "https://www.osaka-bousai.net/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "兵庫県": {
    "url": "https://www.bousai.pref.hyogo.lg.jp/dis_portal/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "奈良県": {
    "url": "https://www.bosai.pref.nara.jp/dis_portal/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "和歌山県": {
    "url": "https://bousai-portal.pref.wakayama.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "unavailable"
  },
  "鳥取県": {
    "url": "https://www.pref.tottori.lg.jp/kikikanrihp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "島根県": {
    "url": "https://www.bousai-shimane.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "岡山県": {
    "url": "https://www.bousai.pref.okayama.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "広島県": {
    "url": "https://www.bousai.pref.hiroshima.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "山口県": {
    "url": "https://www.bousai.pref.yamaguchi.lg.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "徳島県": {
    "url": "https://www.pref.tokushima.lg.jp/anshin/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "香川県": {
    "url": "https://www.bousai-kagawa.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "愛媛県": {
    "url": "https://pref-ehime.eye-bousai-plus.com/PTLC0010/top?init=",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "高知県": {
    "url": "https://kochi-bousai.my.site.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "福岡県": {
    "url": "https://www.bousai.pref.fukuoka.jp/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "佐賀県": {
    "url": "https://www.pref.saga.lg.jp/bousai/default.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "長崎県": {
    "url": "https://www.bousai.pref.nagasaki.jp/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "熊本県": {
    "url": "https://portal.bousai.pref.kumamoto.jp/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "limited"
  },
  "大分県": {
    "url": "https://oita-bosai.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "unavailable"
  },
  "宮崎県": {
    "url": "https://www.pref.miyazaki.lg.jp/bosai/bosai_kikikanri_joho/index.html",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  },
  "鹿児島県": {
    "url": "https://www.bousai.pref.kagoshima.jp/pub_web/portal-top/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "unavailable"
  },
  "沖縄県": {
    "url": "https://bousai-okinawa.my.salesforce-sites.com/",
    "indexUrl": "https://www.mlit.go.jp/river/bousai/bousai-portal/helpful03/index.html",
    "checkedAt": "2026-12-07",
    "status": "retrieved"
  }
};
const regionHazards=[
  {
    "id": "flood",
    "label": "洪水",
    "clues": "川の近く・低地・想定浸水深",
    "guide": "川の氾濫を想定した条件と凡例を読み、洪水に対応する指定緊急避難場所を確認する。"
  },
  {
    "id": "inland",
    "label": "内水氾濫",
    "clues": "低い道路・地下・排水が追いつかない場所",
    "guide": "内水氾濫の資料の有無と想定条件を調べ、冠水した道を通らない計画を考える。"
  },
  {
    "id": "slope",
    "label": "土砂災害",
    "clues": "急な斜面・谷の出口・警戒区域",
    "guide": "土砂災害警戒区域などの種類を確かめ、斜面や谷から離れる行動を考える。"
  },
  {
    "id": "quake",
    "label": "地震",
    "clues": "地盤・建物・ブロック塀・落下物",
    "guide": "地震の資料と学校・自治体の計画を確認し、揺れから身を守った後の行動を考える。"
  },
  {
    "id": "tsunami",
    "label": "津波",
    "clues": "海岸・河口・低地・高い場所",
    "guide": "津波浸水想定と津波に対応する指定緊急避難場所を確認する。強い揺れや長い揺れを感じたら、警報を待たず速やかに避難。"
  },
  {
    "id": "surge",
    "label": "高潮",
    "clues": "海岸・港・低地",
    "guide": "高潮の想定と洪水・津波との違いを調べ、対応する避難先を確認する。"
  },
  {
    "id": "fire",
    "label": "大規模火災",
    "clues": "建物が密集する地域・避難経路",
    "guide": "自治体の大規模な火事に対応する指定緊急避難場所を調べる。実際の火災では煙や火から離れ、再入場しない。"
  },
  {
    "id": "volcano",
    "label": "火山現象",
    "clues": "火口周辺・谷・降灰・規制範囲",
    "guide": "火山ごとのハザードマップと自治体・気象庁の規制情報を確認する。"
  }
];
const regionFields=[
  {
    "id": "legend",
    "label": "地図の作成条件・凡例",
    "help": "どんな想定で、色や模様は何を表している？"
  },
  {
    "id": "land",
    "label": "土地の特徴と危険",
    "help": "地形と災害の関係を、地図から説明しよう。"
  },
  {
    "id": "place",
    "label": "災害に対応した避難先",
    "help": "指定の災害種別や開設状況をどう確かめる？"
  },
  {
    "id": "route",
    "label": "避難経路・別の方法",
    "help": "経路の危険、移動時間、別の選択肢を考えよう。"
  }
];
const familyPlanFields=[
  {
    "id": "before",
    "label": "ふだんから準備すること",
    "help": "備蓄、避難先の指定、学校の引き渡し方法など"
  },
  {
    "id": "go",
    "label": "早めに行動する条件",
    "help": "災害の種類・公式情報・家族の状況に応じて"
  },
  {
    "id": "meet",
    "label": "連絡・集合の方法",
    "help": "171などの方法を話し合う。実名・電話番号は書かない"
  },
  {
    "id": "review",
    "label": "見直すこと",
    "help": "別の経路、手助けが必要な場合、確認する公式情報"
  }
];
lessons.push({
  "id": "local-inquiry",
  "subject": "社会・総合",
  "grade": "小4〜6目安",
  "title": "わがまちの防災を調べよう",
  "unit": "自然災害から人々を守る活動／地域の防災探究",
  "goal": "公的な地図の凡例・条件を読み、災害に合った避難先を調べ、根拠を説明し、家庭での確認につなげる。",
  "question": "地域の地形と災害の特徴から、どんな備えが必要だろう？",
  "prep": "電子黒板、端末、ワークシート。先生が架空の地点または公共施設付近を選ぶ。住所・連絡先は入力・共有させない。",
  "stages": [
    {
      "minutes": 5,
      "title": "予想する",
      "activity": "架空の町の地図を見て、低地や斜面にどんな危険があるか考える。",
      "teacher": "地図の色だけで判断せず、条件を確かめる。",
      "action": "lab:map",
      "label": "架空の町を見る"
    },
    {
      "minutes": 15,
      "title": "公式資料を読む",
      "activity": "都道府県・災害種別を選び、市町村のハザードマップの凡例と作成条件を調べる。",
      "teacher": "学校指定の公共地点を利用。地図の未掲載・想定外の危険にも留意。",
      "action": "lab:region",
      "label": "地域防災探究"
    },
    {
      "minutes": 15,
      "title": "避難先と経路を考える",
      "activity": "指定緊急避難場所と指定避難所の違い、災害ごとの指定、経路上の危険を調べる。",
      "teacher": "指定と開設は別。児童に現地調査や単独避難の安全を保証しない。",
      "action": "lab:region",
      "label": "調査ノートを使う"
    },
    {
      "minutes": 10,
      "title": "家庭の備えにつなぐ",
      "activity": "調べた根拠を発表し、家族と確認したい行動・情報をまとめる。",
      "teacher": "個人情報を記録せず、家庭の事情を発表させない。家庭ごとの計画は保護者と確認。",
      "action": "lab:family",
      "label": "家族の防災会議"
    }
  ],
  "criteria": [
    "地図の凡例と想定条件を資料で確認する。",
    "災害種別に合う避難先と経路の注意点を根拠をもって説明する。",
    "家族や学校と確認すべきことを具体的に考える。"
  ],
  "prompts": [
    "調べた災害と資料名、資料の作成条件・凡例を書こう。",
    "土地の特徴と危険な場所、避難先の指定種別・経路の注意点を説明しよう。",
    "家族や学校で確認したい行動や情報を書こう。"
  ],
  "answers": [
    "例：洪水のハザードマップ。想定する雨の条件と浸水深の凡例を確認した。",
    "例：低地の浸水想定に注意し、洪水に対応する指定緊急避難場所を調べる。経路の冠水や開設状況も確認する。",
    "例：避難先と連絡方法を家族と確認し、自治体の情報を早めに調べる。資料にない危険もある。"
  ],
  "sourceIds": [
    "curriculum2017",
    "prefDirectory",
    "map",
    "hazardGuide",
    "evacPlaces",
    "gsiEvac",
    "homePrepare"
  ]
});
const easyMissions={"eq-school":{"title":"きょうしつで ゆれた！","context":"じゅぎょう中に、じめんが 大きく ゆれた。目の前には じょうぶな つくえが あるよ。まどや たなも ある。","steps":{"protect":["まず、どうする？",{"desk":"つくえの 下で 頭と 体を 守る","run":"すぐに ろうかへ 走る","window":"まどの そばへ 行く"}],"after":["ゆれが おさまった。先生が 安全な 道を たしかめたよ。どうする？",{"follow":"先生の 話を 聞いて にげる","bag":"にもつを 全部 とりに 行く","solo":"友だちと べつの 出口を さがしに 行く"}]}},"eq-home":{"title":"家で ゆれた！","context":"家で 大きく ゆれた。おさらの たなから はなれた、すぐ そばに じょうぶな テーブルが ある。","steps":{"protect":["どこで 体を 守る？",{"table":"じょうぶな テーブルの 下で 頭を 守る","shelf":"おさらの たなを おさえる","out":"あわてて 外へ 出る"}]}},"eq-road":{"title":"かえり道で ゆれた！","context":"歩いていたら、じめんが ゆれた。近くに ブロックの かべが ある。はんたい側には、車や 上から おちる物の きけんがない 広い場所が ある。","steps":{"protect":["どこへ 行く？",{"open":"まわりを たしかめ、かべから はなれた 広い場所へ","wall":"かべに よりかかる","sign":"かんばんの 下へ 入る"}]}},"fire-school":{"title":"学校で 火じの 知らせ","context":"先生から 火じの 知らせ。ろうかの 片方に けむりが ある。先生は、けむりのない べつの にげ道を たしかめた。","steps":{"route":["どう にげる？",{"safe":"先生の 話を 聞いて、けむりのない 道へ","smoke":"近道だから けむりのある ろうかへ","bag":"きょうしつへ もどり、にもつを とる"}]}},"fire-home":{"title":"家で けむりを 見つけた","context":"べつの へやで 火が 出ている。近くに けむりのない 安全な 出口が あり、外に 大人が いる。","steps":{"leave":["まず、どうする？",{"leave":"まわりの 人に 知らせ、安全な 出口から 外へ","fight":"ひとりで 火を 消しに 行く","collect":"大切な ものを 先に 集める"}],"call":["安全な 場所に 出た。まだ 消ぼうに 知らせていない。どうする？",{"call":"大人に 知らせ、119ばんに 電話してもらう","return":"火の ようすを 見に もどる","film":"動画を とってから 知らせる"}]}},"fire-road":{"title":"道で 火じを 見つけた","context":"かえり道の お店から けむりが 出ている。はなれた 安全な 場所に 大人が いる。","steps":{"alert":["どうする？",{"alert":"近づかず、安全な 場所で 大人に 知らせる","enter":"お店の 中を 見に 行く","wait":"そこで 見物する"}]}},"rain-school":{"title":"大雨で かえり道が 心ぱい","context":"学校から かえる 前に 大雨が ふった。学校は 安全か たしかめている。かえり道の 一部が 水びたしだという 知らせが ある。","steps":{"wait":["どうする？",{"teacher":"先生の 話を 聞き、安全な かえり方を たしかめる","usual":"いつもどおり、水びたしの 道を 通る","river":"川の ようすを 見に 行く"}]}},"rain-home":{"title":"早めに にげることを 考えよう","context":"家は 川の 水が あふれる おそれのある 場所に ある。まちから「けいかいレベル3・高れい者等ひなん」の 知らせが 出た。家族には 歩くのに 時間が かかる 人が いる。今は 安全な にげ道が たしかめられている。","steps":{"early":["家族と どうする？",{"now":"家族と 早めに にげはじめる","five":"レベル5まで まつ","look":"川の 水の 高さを 近くで 見に 行く"}]}},"rain-road":{"title":"道が 水びたし！","context":"かえり道が 水びたしで、深さが わからない。うしろに 安全な 建物と 先生が いる。","steps":{"avoid":["どちらへ 行く？",{"back":"水びたしの 道に 入らず、安全な 場所で 先生に そうだんする","wade":"水の 中を 歩いて わたる","river":"川の そばを 近道する"}]}}};
// RC15 DEV: additive lesson plans using existing verified-in-code activity IDs.
lessons.push(...[
  {
    "id": "grade1-safety",
    "subject": "生活・特別活動",
    "grade": "小1目安",
    "title": "きけんを みつけて、からだを まもろう",
    "unit": "身近な生活の安全／地震への備え（おすすめ活動）",
    "goal": "架空の部屋の注意点を絵や言葉で見つけ、学校や家で地震が起きたときに自分の身を守る行動を説明する。",
    "question": "ゆれた とき、じぶんの からだを どう まもる？",
    "prep": "電子黒板・児童用ワーク・筆記用具。学校の避難計画を確認する。実際の地震を再現する必要はない。",
    "stages": [
      {
        "minutes": 5,
        "title": "絵を見て気づく",
        "activity": "架空の部屋の絵を見て、気になる場所を指さす。",
        "teacher": "家具の固定状態などは絵だけで判断できないことを伝える。被災経験のある児童に発言を強制しない。",
        "action": "lesson-scene:room",
        "label": "部屋の絵を見せる"
      },
      {
        "minutes": 15,
        "title": "注意する場所を探す",
        "activity": "防災探偵で観察カードを確認し、理由を絵・身振り・言葉で伝える。",
        "teacher": "現物の家具を動かしたり登ったりしない。備えは大人と確認する。",
        "action": "lesson-scene:room",
        "label": "部屋の危険発見"
      },
      {
        "minutes": 15,
        "title": "場面で考える",
        "activity": "授業中の地震の架空場面で、選択肢と理由をみんなで考える。",
        "teacher": "丈夫な机が目の前にある設定を確かめる。揺れの最中に離れた机へ移動するような一般化をしない。実際は学校の計画を優先する。",
        "action": "lesson-project:eq-school",
        "label": "教室の地震を投影する"
      },
      {
        "minutes": 10,
        "title": "振り返る",
        "activity": "家や学校で確認したいことを絵や短い言葉で表す。",
        "teacher": "文字で書けない場合は口頭・絵でよい。家庭の住所や状況を発表させない。",
        "action": "worksheet-open",
        "label": "絵で振り返るワーク"
      }
    ],
    "criteria": [
      "絵や観察カードから注意点を見つけている。",
      "架空の条件に合う身を守る行動を理由とともに表現している。",
      "大人と普段から確認することを一つ考えている。"
    ],
    "prompts": [
      "へやの きになる ところを みつけよう。",
      "きょうしつで ゆれたら、どうする？",
      "おとなと たしかめたい ことを かこう。"
    ],
    "answers": [
      "既存の観察カードの注意点を参考にする。",
      "既存の地震ミッションの条件と安全な選択肢を確認する。",
      "家族・先生と家具や通り道などを確認する。"
    ],
    "sourceIds": [
      "curriculum",
      "earthquake",
      "furniture",
      "fdma"
    ],
    "picturePaper": {
      "scene": "room",
      "mission": "eq-school",
      "question": "protect",
      "title": "きけんを みつけよう",
      "observation": "えの なかで、きになる ところに まるを つけよう。",
      "reflection": "おとなと たしかめたい こと（えでも ことばでも OK）",
      "reflectionExample": "おとなと、たなや とおりみちを たしかめる。"
    }
  },
  {
    "id": "grade2-road",
    "subject": "生活・特別活動",
    "grade": "小2目安",
    "title": "かえり道で、自分の いのちを まもろう",
    "unit": "通学路の安全／地震・大雨（おすすめ活動）",
    "goal": "通学路の架空場面を比べ、地震と大雨で注意することが違う理由を考え、安全な場所で大人に相談する行動につなげる。",
    "question": "いつもの 道が あぶない とき、どうする？",
    "prep": "電子黒板・架空の通学路の絵・児童用ワーク。学校の安全な下校方法を事前に確認する。",
    "stages": [
      {
        "minutes": 5,
        "title": "通学路を思い浮かべる",
        "activity": "学校の帰り道で困ったら、どんなことを確認するか話す。",
        "teacher": "実在する児童の住所や通学経路の発表は求めない。架空の例を使う。",
        "action": "lesson-scene:road",
        "label": "大雨の通学路を見る"
      },
      {
        "minutes": 15,
        "title": "地震と大雨を比べる",
        "activity": "帰り道の地震の場面で、塀・落下物・交通の危険を考える。",
        "teacher": "反対側に安全な広い場所があるという設問の条件を明確にする。危険な道路を調べに出ない。",
        "action": "lesson-project:eq-road",
        "label": "帰り道の地震を投影"
      },
      {
        "minutes": 15,
        "title": "大雨の道を調べる",
        "activity": "水びたしの道の観察カードを選び、冠水した道に入らず大人に相談する理由を話す。",
        "teacher": "水深・流れ・足元が見えない条件を確認する。増水した川や冠水箇所に近づく体験は行わない。",
        "action": "lesson-scene:road",
        "label": "大雨の危険発見"
      },
      {
        "minutes": 10,
        "title": "安全な行動を考える",
        "activity": "架空の大雨のミッションを選び、ワークに絵や短い言葉で振り返る。",
        "teacher": "学校の下校判断や保護者との連絡を優先する。状況によって行動が変わることを伝える。",
        "action": "lesson-mission:rain-road",
        "label": "水びたしの道のミッション"
      }
    ],
    "criteria": [
      "地震と大雨の場面に応じた注意点を見つけている。",
      "安全が分からない道に入らない理由を表現している。",
      "大人と確認することを考えている。"
    ],
    "prompts": [
      "大雨の 道の きになる ところを みつけよう。",
      "水びたしの 道に きたら、どうする？",
      "学校や 家で たしかめたい ことを かこう。"
    ],
    "answers": [
      "観察カードの注意点を参考にする。",
      "既存の冠水道路ミッションの条件を確認する。",
      "安全な下校方法を先生や家族と確認する。"
    ],
    "sourceIds": [
      "curriculum",
      "earthquake",
      "rain",
      "level",
      "map"
    ],
    "picturePaper": {
      "scene": "road",
      "mission": "rain-road",
      "question": "avoid",
      "title": "大雨の かえり道を 考えよう",
      "observation": "水の ある 道や 川など、きになる ところに まるを つけよう。",
      "reflection": "先生や 家ぞくと たしかめたい こと（えでも ことばでも OK）",
      "reflectionExample": "安全な かえり方を、先生や 家ぞくと たしかめる。"
    }
  },
  {
    "id": "grade3-fire",
    "subject": "社会・特別活動",
    "grade": "小3目安",
    "title": "火災から命を守る行動と119番",
    "unit": "地域の安全を守る活動／火災への対応（関連学習）",
    "goal": "学校・家の火災の架空場面を通じて、煙や火から離れて身を守る理由を説明し、安全な場所から消防の助けにつなげる行動を考える。",
    "question": "火災に気づいたら、どう行動し、だれに知らせる？",
    "prep": "電子黒板・児童用ワーク・教師が確認した消防機関の公式資料。電話を実際にかける練習はしない。",
    "stages": [
      {
        "minutes": 5,
        "title": "火災について考える",
        "activity": "先生が確認した消防の公式資料をもとに、地域の安全を守る働きについて話す。",
        "teacher": "この授業案は社会の単元への関連学習であり、消防署の見学や地域の取材を代替するものではない。",
        "action": "lesson-book:fire",
        "label": "火災の図鑑を開く"
      },
      {
        "minutes": 15,
        "title": "煙のある場面を考える",
        "activity": "学校の架空場面で、先生が確認した安全な経路と注意点を比べる。",
        "teacher": "煙のない経路が確認された設定であることを強調する。煙に見立てた実物の煙や火を使わない。",
        "action": "lesson-project:fire-school",
        "label": "学校の火災を投影"
      },
      {
        "minutes": 15,
        "title": "安全な場所から知らせる",
        "activity": "家の火災ミッションの2問で、まず身を守る行動と通報について考える。",
        "teacher": "安全な場所に出てから知らせる。大人がいない、または通報できない場合の説明も確認する。練習では119番に発信しない。",
        "action": "lesson-mission:fire-home",
        "label": "家の火災・通報を考える"
      },
      {
        "minutes": 10,
        "title": "根拠を説明する",
        "activity": "消防の助けにつなぐまでに大切な行動を絵や言葉でまとめる。",
        "teacher": "学習活動としての振り返り。実際の火災時の経路や個別判断をこの教材で認定しない。",
        "action": "worksheet-open",
        "label": "児童用ワークを開く"
      }
    ],
    "criteria": [
      "架空場面で火や煙を避ける理由を説明している。",
      "安全な場所から知らせることと119番の役割を説明している。",
      "消防・学校・家庭で確認したいことを考えている。"
    ],
    "prompts": [
      "学校の絵から注意点を見つけよう。",
      "安全な場所に出たあと、どうする？",
      "消防や学校について、確かめたいことを書こう。"
    ],
    "answers": [
      "観察カードの注意点を参考にする。",
      "既存の火災ミッションの通報の解説を確認する。",
      "消防や学校の公式資料を先生と確認する。"
    ],
    "sourceIds": [
      "curriculum",
      "fire",
      "fireEvac",
      "call"
    ],
    "picturePaper": {
      "scene": "school",
      "mission": "fire-home",
      "question": "call",
      "title": "火災から命を守ろう",
      "observation": "学校の絵を見て、注意したい場所を見つけよう。",
      "reflection": "消防や学校について、もっと確かめたいこと",
      "reflectionExample": "消防が助けを求める通報を受けて行う活動について、先生と公式資料で確かめる。"
    }
  }
]);
// RC16 DEV: original review variants based on existing fictional observations and referenced learning materials.
const reviewTopics=[
  {
    "id": "earthquake",
    "title": "地震",
    "media": "room",
    "desc": "揺れと落下物から身を守る",
    "learn": [
      [
        "地震の場面を考える",
        "lesson-mission:eq-school"
      ],
      [
        "地震の仕組みを見る",
        "review-model:quake"
      ],
      [
        "地震の図鑑",
        "lesson-book:earthquake"
      ]
    ]
  },
  {
    "id": "fire",
    "title": "火災",
    "media": "school",
    "desc": "煙を避け、安全な場所から助けを求める",
    "learn": [
      [
        "学校の火災を考える",
        "lesson-mission:fire-school"
      ],
      [
        "家の火災を考える",
        "lesson-mission:fire-home"
      ],
      [
        "火災の図鑑",
        "lesson-book:fire"
      ]
    ]
  },
  {
    "id": "flood",
    "title": "大雨・洪水・内水氾濫",
    "media": "road",
    "desc": "雨・川・道路の変化を調べる",
    "learn": [
      [
        "台風接近を体験する",
        "lab:storm"
      ],
      [
        "大雨の道を観察する",
        "lesson-scene:road"
      ],
      [
        "雨量と水位を調べる",
        "lab:research"
      ]
    ]
  },
  {
    "id": "tsunami",
    "title": "津波",
    "media": "geo-coast",
    "desc": "海底の変化と波の伝わり方",
    "learn": [
      [
        "津波の仕組みを見る",
        "review-model:tsunami"
      ],
      [
        "津波の図鑑",
        "lesson-book:tsunami"
      ]
    ]
  },
  {
    "id": "slope",
    "title": "土砂災害",
    "media": "geo-slope",
    "desc": "雨水と斜面の変化を調べる",
    "learn": [
      [
        "斜面の仕組みを見る",
        "review-model:slope"
      ],
      [
        "土砂災害の図鑑",
        "lesson-book:landslide"
      ]
    ]
  },
  {
    "id": "lightning",
    "title": "雷",
    "media": "school",
    "desc": "雷に気づいたときの行動を考える",
    "learn": [
      [
        "雷の図鑑",
        "lesson-book:lightning"
      ]
    ]
  },
  {
    "id": "volcano",
    "title": "火山",
    "media": "geo-volcano",
    "desc": "噴出物と土地の変化を調べる",
    "learn": [
      [
        "火山の仕組みを見る",
        "review-model:volcano"
      ],
      [
        "大地の変化研究室",
        "lab:earth"
      ]
    ]
  },
  {
    "id": "prep",
    "title": "地域の防災・備え",
    "media": "town",
    "desc": "地図、備蓄、家族の計画を考える",
    "learn": [
      [
        "防災マップ",
        "lab:map"
      ],
      [
        "地域防災探究",
        "lab:region"
      ],
      [
        "家族の計画を作る",
        "nav:timeline"
      ]
    ]
  }
];
const reviewQuestions=[
  {
    "id": "rv1-01",
    "grade": 1,
    "topic": "earthquake",
    "media": "room",
    "context": "まだ じめんは ゆれていないよ。たなの 上に おもい はこが ある。",
    "prompt": "ふだん、どうして おくと よい？",
    "options": [
      "もっと 高い ところに おく",
      "おとなと ひくい ところに うつす",
      "はこを いくつも つむ"
    ],
    "correct": 1,
    "reason": "ゆれた ときに はこが おちる きけんを へらそう。おもい ものは おとなと かたづける。",
    "hint": "おもい ものが 上から おちたら？",
    "sourceIds": [
      "furniture"
    ]
  },
  {
    "id": "rv1-02",
    "grade": 1,
    "topic": "earthquake",
    "media": "room",
    "context": "げんかんへの とおりみちに、にもつが たくさん ある。",
    "prompt": "ゆれる まえに、何を する？",
    "options": [
      "にもつで 出口を ふさぐ",
      "そのままに する",
      "おとなと とおりみちを かたづける"
    ],
    "correct": 2,
    "reason": "とおりみちを あけて おくと、安全に うごきやすくなるよ。",
    "hint": "にげる とき、通れる みちが ひつようだね。",
    "sourceIds": [
      "furniture",
      "fdma"
    ]
  },
  {
    "id": "rv1-03",
    "grade": 1,
    "topic": "earthquake",
    "media": "review-quake-classroom",
    "context": "きょうしつで 大きく ゆれた。目の前に じょうぶな つくえが ある。",
    "prompt": "つくえの 下に 入ったら、どこを まもる？",
    "options": [
      "頭と 体",
      "ランドセルだけ",
      "つくえの 上の もの"
    ],
    "correct": 0,
    "reason": "おちてくる ものから、頭と 体を まもろう。近くに 安全な つくえが なければ、むりに うごかない。",
    "hint": "いちばん 大切なのは じぶんの からだ。",
    "sourceIds": [
      "earthquake"
    ]
  },
  {
    "id": "rv1-04",
    "grade": 1,
    "topic": "earthquake",
    "media": "review-quake-after-classroom",
    "context": "ゆれが おさまった。先生は 安全な 道を たしかめている。",
    "prompt": "先生が 道を たしかめた あと、どうする？",
    "options": [
      "にもつを さがしに もどる",
      "先生の 話を 聞いて うごく",
      "ともだちと べつの 道に 行く"
    ],
    "correct": 1,
    "reason": "学校では 安全な 道を たしかめた 先生の 話を 聞こう。にもつより 命が 大切。",
    "hint": "みんなで 安全に うごくには？",
    "sourceIds": [
      "earthquake"
    ]
  },
  {
    "id": "rv1-05",
    "grade": 1,
    "topic": "prep",
    "media": "room",
    "context": "へやの 手の とどく 場所に かいちゅうでんとうが ある。",
    "prompt": "どんな ときの そなえに なる？",
    "options": [
      "水が ふえる ときに 道を わたる",
      "ゆれを とめる",
      "でんきが つかなくなった とき"
    ],
    "correct": 2,
    "reason": "かいちゅうでんとうは 停電への そなえ。ふだんから おとなと でんちを たしかめよう。",
    "hint": "くらい ときに つかう ものだね。",
    "sourceIds": [
      "family",
      "stock"
    ]
  },
  {
    "id": "rv1-06",
    "grade": 1,
    "topic": "earthquake",
    "media": "room",
    "context": "おとなと たなの 固定を たしかめた。",
    "prompt": "これで どんな ゆれでも ぜったい 安全？",
    "options": [
      "ぜったいとは いえない",
      "どんな ときも たなの そばが 安全",
      "ゆれても 何も しなくて よい"
    ],
    "correct": 0,
    "reason": "固定は たおれる きけんを へらす そなえ。でも ぜったい 安全とは いえない。ゆれたら 身を まもろう。",
    "hint": "そなえを しても、ゆれた ときの 行動は 大切。",
    "sourceIds": [
      "furniture",
      "earthquake"
    ]
  },
  {
    "id": "rv2-01",
    "grade": 2,
    "topic": "earthquake",
    "media": "review-quake-road",
    "context": "かえり道で ゆれた。近くに ブロックの かべが ある。",
    "prompt": "かべに 近づかない ほうが よいのは なぜ？",
    "options": [
      "かべの 色が くらいから",
      "たおれる ことが あるから",
      "かべは ゆれないから"
    ],
    "correct": 1,
    "reason": "ゆれで かべが たおれる きけんが あるよ。まわりの 車や おちる ものも たしかめ、安全な 場所で 身を まもる。",
    "hint": "ゆれで 大きな ものが どうなるかな。",
    "sourceIds": [
      "earthquake"
    ]
  },
  {
    "id": "rv2-02",
    "grade": 2,
    "topic": "flood",
    "media": "road",
    "context": "いつもの 道に 水が たまった。深さも 足元も 見えない。",
    "prompt": "道の 何が 分からない？",
    "options": [
      "いつも 通るから 全部 分かる",
      "水の 色だけで 安全が 分かる",
      "水の 深さや 流れ、足元の ようす"
    ],
    "correct": 2,
    "reason": "水に かくれた 穴や 流れが 分からない。入らず、安全な 場所で 大人に そうだんしよう。",
    "hint": "水の 下に 何が あるか 見える？",
    "sourceIds": [
      "rain",
      "level",
      "map"
    ]
  },
  {
    "id": "rv2-03",
    "grade": 2,
    "topic": "flood",
    "media": "road",
    "context": "学校の 下校前に 大雨。いつもの 道に 水が たまっている という 知らせが ある。",
    "prompt": "どんな かえり方を 考える？",
    "options": [
      "学校と 家ぞくが たしかめた 安全な 方法",
      "友だちと 川を 見に 行く",
      "いつもの 道なら そのまま 帰る"
    ],
    "correct": 0,
    "reason": "いつもの 道が 安全とは かぎらない。学校や 家ぞくが 安全を たしかめた 方法を 選ぼう。",
    "hint": "いつもと 違う 道の ようすに 注意しよう。",
    "sourceIds": [
      "rain",
      "level"
    ]
  },
  {
    "id": "rv2-04",
    "grade": 2,
    "topic": "flood",
    "media": "road",
    "context": "雨で、川の 水が ふえている かもしれない。",
    "prompt": "川の ようすを 知りたい ときは？",
    "options": [
      "川の すぐそばへ 行く",
      "安全な 場所で 大人と 公式の 情報を 見る",
      "橋から のぞきこむ"
    ],
    "correct": 1,
    "reason": "川に 近づいて 調べない。安全な 場所で 大人と 気象庁や 自治体などの 情報を たしかめよう。",
    "hint": "見に 行かなくても 分かる 方法を 考えよう。",
    "sourceIds": [
      "rain",
      "rainPortal"
    ]
  },
  {
    "id": "rv2-05",
    "grade": 2,
    "topic": "flood",
    "media": "road",
    "context": "大雨の あと、低い 道が 水びたしに なっている。",
    "prompt": "川から 離れていても 水が たまる ことは ある？",
    "options": [
      "川の そば だけ",
      "ない。低い 道は いつも 安全",
      "ある。雨水を 流しきれない ことが ある"
    ],
    "correct": 2,
    "reason": "雨水が 流しきれない と、低い 道などにも 水が たまる ことが ある。水の 中には 入らない。",
    "hint": "雨は 川だけに ふる わけでは ないね。",
    "sourceIds": [
      "inlandTerms",
      "map"
    ]
  },
  {
    "id": "rv2-06",
    "grade": 2,
    "topic": "lightning",
    "media": "review-lightning-schoolyard",
    "context": "校庭で あそんでいたら 雷の 音。すぐ 入れる 安全な 校舎が 近くに ある。",
    "prompt": "光るのを 見てから にげる？",
    "options": [
      "音に 気づいたら 早く 安全な 校舎へ",
      "木の 下で 待つ",
      "もう少し あそぶ"
    ],
    "correct": 0,
    "reason": "雷の 音が 聞こえたら、外の 活動を やめて すぐ 安全な 建物へ。情報を 待つため 外に とどまらない。",
    "hint": "雷の 音も、早く 身を まもる 手がかり。",
    "sourceIds": [
      "thunder"
    ]
  },
  {
    "id": "rv3-01",
    "grade": 3,
    "topic": "fire",
    "media": "school",
    "context": "火災の知らせ。煙のない別の経路を先生が確認しました。",
    "prompt": "煙を避ける理由として適切なのは？",
    "options": [
      "煙があれば道がよく見える",
      "煙には有害な成分が含まれ、視界も悪くなることがある",
      "煙には危険がない"
    ],
    "correct": 1,
    "reason": "煙には有害な気体などが含まれることがあり、視界が悪くなる危険もある。安全が確認された経路を使う。",
    "hint": "煙の中では、息をすることや周囲を見ることはどうなる？",
    "sourceIds": [
      "fire",
      "fireEvac"
    ]
  },
  {
    "id": "rv3-02",
    "grade": 3,
    "topic": "fire",
    "media": "review-corridor-before-fire",
    "context": "まだ火災は起きていません。廊下にたくさん荷物があります。",
    "prompt": "学校で普段から確認することは？",
    "options": [
      "避難する道に荷物を置く",
      "通り道を気にしない",
      "通り道を片付け、先生と避難方法を確認する"
    ],
    "correct": 2,
    "reason": "通り道に荷物があると避難を妨げる。平常時の整理と学校の避難訓練が大切。",
    "hint": "みんなが通る道を想像しよう。",
    "sourceIds": [
      "fire",
      "fdma"
    ]
  },
  {
    "id": "rv3-03",
    "grade": 3,
    "topic": "fire",
    "media": "school",
    "context": "火災から安全な場所に出ました。教室に大事な物が残っています。",
    "prompt": "どうする理由を説明できる？",
    "options": [
      "命を優先し、取りに戻らない",
      "大事な物なら取りに戻る",
      "火が見えなくなるまで入口に近づく"
    ],
    "correct": 0,
    "reason": "危険な建物には戻らない。持ち物より命を優先し、安全な場所で先生などの指示を確認する。",
    "hint": "取りに戻ると、また危険に近づくことになるね。",
    "sourceIds": [
      "fireEvac"
    ]
  },
  {
    "id": "rv3-04",
    "grade": 3,
    "topic": "fire",
    "media": "room",
    "context": "家で火災が起き、煙のない安全な出口から外に出ました。まだ通報していません。",
    "prompt": "119番通報ができる大人が近くにいない場合は？",
    "options": [
      "大人が来るまで何もしない",
      "安全な場所から自分で119番する",
      "建物の中へ戻って電話を探す"
    ],
    "correct": 1,
    "reason": "安全を確保してから助けを求める。大人がいない、または通報できない場合は、安全な場所から自分で119番する。",
    "hint": "安全な場所から、消防の助けにつなげよう。",
    "sourceIds": [
      "call",
      "fireEvac"
    ]
  },
  {
    "id": "rv3-05",
    "grade": 3,
    "topic": "fire",
    "media": "review-fire-call-safe",
    "context": "火災から離れた安全な場所で119番通報をします。",
    "prompt": "消防に伝えることは？",
    "options": [
      "好きな食べ物だけ",
      "写真を撮ってから話す",
      "火災の場所や状況"
    ],
    "correct": 2,
    "reason": "場所や状況を伝え、消防の質問を聞く。通報は実際の緊急時だけ。授業中に本当に119番へ電話しない。",
    "hint": "助けに来る人が必要とする情報は何だろう。",
    "sourceIds": [
      "call"
    ]
  },
  {
    "id": "rv3-06",
    "grade": 3,
    "topic": "fire",
    "media": "school",
    "context": "社会の授業で119番の役割を学習しています。",
    "prompt": "通報の練習はどうする？",
    "options": [
      "電話をかけず、先生と役割を決めて練習する",
      "本当に119番に電話して練習する",
      "緊急でないのに消防を呼ぶ"
    ],
    "correct": 0,
    "reason": "緊急通報は実際の緊急時に利用する。授業では発信せず、先生と安全な場所から知らせる場面を話し合う。",
    "hint": "本当に助けが必要な人のための電話だね。",
    "sourceIds": [
      "call"
    ]
  },
  {
    "id": "rv4-01",
    "grade": 4,
    "topic": "prep",
    "media": "town",
    "context": "地域の洪水ハザードマップを調べています。",
    "prompt": "色や模様の意味を知るため、まず見るものは？",
    "options": [
      "地図の見た目のきれいさ",
      "凡例と地図の想定条件",
      "自分の好きな色"
    ],
    "correct": 1,
    "reason": "凡例は地図に使われる色や記号の意味を示す。何を想定した地図なのかも確認する。",
    "hint": "地図の説明部分に注目しよう。",
    "sourceIds": [
      "map",
      "mapTerms"
    ]
  },
  {
    "id": "rv4-02",
    "grade": 4,
    "topic": "prep",
    "media": "town",
    "context": "架空の町では、高い土地が洪水の想定浸水区域外とされています。",
    "prompt": "洪水の区域外なら、すべての災害で安全と言える？",
    "options": [
      "すべての災害で安全",
      "地図の外側なら何も調べなくてよい",
      "言えない。土砂災害など別の資料や状況も確認する"
    ],
    "correct": 2,
    "reason": "災害の種類や地図の想定条件は異なる。区域外でも別の災害や経路、当日の状況を確認する。",
    "hint": "洪水の地図は何を想定しているかな。",
    "sourceIds": [
      "map",
      "hazardGuide"
    ]
  },
  {
    "id": "rv4-03",
    "grade": 4,
    "topic": "prep",
    "media": "town",
    "context": "架空の地図で南の体育館は地震向けに指定され、洪水向けには指定されていません。",
    "prompt": "洪水への備えではどう考える？",
    "options": [
      "洪水に対応する指定の場所を別に確認する",
      "地震向けなら洪水でも必ず使える",
      "施設の名前だけで決める"
    ],
    "correct": 0,
    "reason": "指定緊急避難場所は災害の種類によって異なる。指定種別、開設状況、経路を自治体資料などで確認する。",
    "hint": "「何の災害に対応するか」が重要。",
    "sourceIds": [
      "map",
      "evacPlaces",
      "level"
    ]
  },
  {
    "id": "rv4-04",
    "grade": 4,
    "topic": "prep",
    "media": "town",
    "context": "平常時、家族で洪水に対応する避難先を確認しました。",
    "prompt": "実際の避難時、ほかに確認することは？",
    "options": [
      "建物の名前だけで出発する",
      "開設状況、道路の安全、家族の条件",
      "いつも通る橋なら必ず通れる"
    ],
    "correct": 1,
    "reason": "指定されていても、実際の開設や道の安全は当日の条件による。危険が迫る前に家族と計画し、無理な移動をしない。",
    "hint": "場所が分かることと、安全に行けることは別。",
    "sourceIds": [
      "evacPlaces",
      "timeline",
      "level"
    ]
  },
  {
    "id": "rv4-05",
    "grade": 4,
    "topic": "prep",
    "media": "family-disaster-meeting",
    "context": "家族で防災計画を話し合っています。",
    "prompt": "今のうちに確認することとして適切なのは？",
    "options": [
      "危険になってから初めて連絡方法を考える",
      "大人だけに任せて何も聞かない",
      "安否確認の方法や連絡方法を家族と相談する"
    ],
    "correct": 2,
    "reason": "平常時から連絡方法などを話し合うと備えになる。教材に個人の住所や電話番号を入力する必要はない。",
    "hint": "離れている場合にも考えられる備えを探そう。",
    "sourceIds": [
      "family",
      "homePrepare"
    ]
  },
  {
    "id": "rv4-06",
    "grade": 4,
    "topic": "prep",
    "media": "room",
    "context": "水の備蓄を計算する教材では、飲料・調理用の水を考えています。",
    "prompt": "この水以外に考える備えは？",
    "options": [
      "トイレや衛生用品、食料なども家族で確認する",
      "飲み水があれば他の備えはすべて不要",
      "必要な物はどの家庭も完全に同じ"
    ],
    "correct": 0,
    "reason": "飲料・調理用の水と生活用水などは区別する。季節や家族の状況に合わせ、食料、トイレ、衛生用品なども確認する。",
    "hint": "水を飲むこと以外にも生活に必要なものがあるね。",
    "sourceIds": [
      "stock",
      "water",
      "family"
    ]
  },
  {
    "id": "rv5-01",
    "grade": 5,
    "topic": "flood",
    "media": "road",
    "context": "架空の雨量記録：9時は7 mm、10時は12 mm。",
    "prompt": "1時間の記録どうしの差は？",
    "options": [
      "19 mm",
      "5 mm",
      "7 mm"
    ],
    "correct": 1,
    "reason": "12−7＝5 mm。記録した雨量の差で、川の増水時刻や避難時刻を決める計算ではない。",
    "hint": "後の数から前の数を引こう。",
    "sourceIds": [
      "curriculum",
      "rain"
    ]
  },
  {
    "id": "rv5-02",
    "grade": 5,
    "topic": "flood",
    "media": "road",
    "context": "架空の川の水位：11時は1.4 m、12時は2.1 m。",
    "prompt": "水位の変化は？",
    "options": [
      "3.5 m 下がった",
      "0.7 m 下がった",
      "0.7 m 上がった"
    ],
    "correct": 2,
    "reason": "2.1−1.4＝0.7 m。水位は決められた基準からの高さであり、水深や浸水深とは別の量。",
    "hint": "後の水位は前より大きいかな。",
    "sourceIds": [
      "curriculum",
      "rainPortal"
    ]
  },
  {
    "id": "rv5-03",
    "grade": 5,
    "topic": "flood",
    "media": "road",
    "context": "架空の台風資料。当日9時：町の雨量9 mm、上流の雨量28 mm。",
    "prompt": "どちらの記録が何mm多い？",
    "options": [
      "上流が19 mm多い",
      "町が19 mm多い",
      "上流が37 mm多い"
    ],
    "correct": 0,
    "reason": "28−9＝19 mm。町と上流は別の観測地点。上流の雨も川の水位に関係し、これだけでは安全を判断できない。",
    "hint": "28と9の差を求めよう。",
    "sourceIds": [
      "curriculum",
      "rainPortal"
    ]
  },
  {
    "id": "rv5-04",
    "grade": 5,
    "topic": "flood",
    "media": "road",
    "context": "架空の台風資料。15時：雨量45 mm、水位2.4 m。18時：雨量6 mm、水位2.9 m。",
    "prompt": "この記録の特徴は？",
    "options": [
      "雨量も水位も下がった",
      "雨量が減ったのに水位が上がった",
      "雨量も水位も変わらない"
    ],
    "correct": 1,
    "reason": "雨量は39 mm減り、水位は0.5 m上がった。上流など流域の水が集まる時間差も考えられる。雨が弱くなっただけで安全とは言えない。",
    "hint": "二つの数値の変化を別々に比べよう。",
    "sourceIds": [
      "rainPortal",
      "curriculum",
      "level"
    ]
  },
  {
    "id": "rv5-05",
    "grade": 5,
    "topic": "flood",
    "media": "road",
    "context": "台風の予報円を見ています。",
    "prompt": "予報円と雨・風の範囲の関係は？",
    "options": [
      "予報円の外は必ず安全",
      "予報円は雨が降る範囲そのもの",
      "予報円は台風の中心位置の予想範囲で、雨・風の範囲そのものではない"
    ],
    "correct": 2,
    "reason": "予報円は予報時刻の台風の中心位置の不確かさを示す。円の外でも雨や風の影響を受けることがある。",
    "hint": "円が何の位置を表すのかに注目。",
    "sourceIds": [
      "typhoon"
    ]
  },
  {
    "id": "rv5-06",
    "grade": 5,
    "topic": "prep",
    "media": "town",
    "context": "架空の家族は危険な場所に住み、移動に時間がかかる人がいます。安全な移動経路が確認され、警戒レベル3の高齢者等避難が出ました。",
    "prompt": "この場面での計画として適切なのは？",
    "options": [
      "時間がかかる家族と早めに安全な場所へ避難する",
      "警戒レベル5まで待つ",
      "川を近くで見てから決める"
    ],
    "correct": 0,
    "reason": "危険な場所にいる避難に時間がかかる人などは警戒レベル3を目安に早めに避難する。支援する人も安全を確かめて行動する。レベル5を待たない。",
    "hint": "移動に時間が必要な家族がいるという条件を考えよう。",
    "sourceIds": [
      "timeline",
      "level"
    ]
  },
  {
    "id": "rv6-01",
    "grade": 6,
    "topic": "earthquake",
    "media": "geo-fault",
    "context": "地震と断層の学習モデルで、P波とS波の広がりを比べました。",
    "prompt": "モデルで示した伝わる速さの関係は？",
    "options": [
      "S波はいつもP波より速い",
      "P波はS波より速く伝わる",
      "P波もS波も伝わらない"
    ],
    "correct": 1,
    "reason": "P波はS波より速く伝わる性質がある。模式図は概念を示すもので、実際の揺れの時刻や安全を計算するものではない。",
    "hint": "先に伝わる波と後から伝わる波を思い出そう。",
    "sourceIds": [
      "modelFault",
      "modelEEW"
    ]
  },
  {
    "id": "rv6-02",
    "grade": 6,
    "topic": "earthquake",
    "media": "geo-fault",
    "context": "地下で岩盤が急激にずれる例を学習しました。地表から断層が見えない場所もあります。",
    "prompt": "地表に断層が見えない場合、揺れないと言える？",
    "options": [
      "断層が見えない場所は必ず揺れない",
      "地表のひびだけが地震を起こす",
      "言えない。地下のずれによる地震波が地中を伝わる"
    ],
    "correct": 2,
    "reason": "地震波は地下から伝わるため、地表に断層が見えるかどうかだけでは揺れを判断できない。",
    "hint": "揺れを伝える波は地下から広がる。",
    "sourceIds": [
      "modelFault",
      "modelEEW"
    ]
  },
  {
    "id": "rv6-03",
    "grade": 6,
    "topic": "tsunami",
    "media": "geo-coast",
    "context": "津波のモデルで、海底の変形により海水が動く例を観察しました。",
    "prompt": "津波が浅い海へ近づくとどうなる場合がある？",
    "options": [
      "伝わる速さが低下し、波が高くなることがある",
      "必ず消える",
      "波の高さも速さも常に同じ"
    ],
    "correct": 0,
    "reason": "浅い海では伝わる速さが低下し、波が高くなる場合がある。実際の高さや到達時刻は模式図から決められない。",
    "hint": "海の深さと波の変化を比べよう。",
    "sourceIds": [
      "modelTsunami"
    ]
  },
  {
    "id": "rv6-04",
    "grade": 6,
    "topic": "tsunami",
    "media": "geo-coast",
    "context": "海岸近くで強い揺れを感じ、揺れから身を守った後、高い安全な場所へ避難しました。",
    "prompt": "第1波の後の行動として適切なのは？",
    "options": [
      "第1波の後は必ず海岸に戻れる",
      "警報等の解除まで戻らず、安全を確保する",
      "潮が引いたか確かめるため海へ行く"
    ],
    "correct": 1,
    "reason": "第1波が最大とは限らず、津波は繰り返す場合がある。海岸へ確認しに行かず、警報等が解除されるまで安全を確保する。",
    "hint": "津波は一度で終わるとは限らない。",
    "sourceIds": [
      "modelTsunamiSafe",
      "tsunami"
    ]
  },
  {
    "id": "rv6-05",
    "grade": 6,
    "topic": "volcano",
    "media": "geo-volcano",
    "context": "火山の学習モデルで、噴火後の土地の変化を観察しました。",
    "prompt": "土地が変化する例として適切なのは？",
    "options": [
      "噴出物は土地に影響しない",
      "噴火はすべて同じように進む",
      "溶岩が冷えて固まったり、火山灰などが積もったりする"
    ],
    "correct": 2,
    "reason": "溶岩や火山灰などによって土地が変化することがある。噴火の様式はさまざまで、図だけで安全な距離を決めない。",
    "hint": "火口から出た物がどこへ行くか考えよう。",
    "sourceIds": [
      "modelVolcano",
      "modelAsh"
    ]
  },
  {
    "id": "rv6-06",
    "grade": 6,
    "topic": "slope",
    "media": "geo-slope",
    "context": "雨水と斜面のモデルで、地中へ水がしみ込む例を見ました。",
    "prompt": "水分が増えた斜面について適切な説明は？",
    "options": [
      "土の抵抗力が弱まる場合があり、前兆なしに崩れることもある",
      "雨量だけで崩れる時刻を必ず予測できる",
      "前兆が見えなければ必ず安全"
    ],
    "correct": 0,
    "reason": "地質や傾き、水分などが関係し、崩壊が突然起こることもある。危険な斜面を見に行かず、公式情報と状況を確認して早めに安全を確保する。",
    "hint": "水分だけでなく場所による違いもある。",
    "sourceIds": [
      "modelSlope",
      "geoSlope"
    ]
  }
];
Object.assign(sceneMedia,{
  "review-quake-classroom": {
    "path": "assets/review-quake-classroom.webp",
    "alt": "教室で机に座った児童たちが、授業中に異変に気づいた架空の場面。机と窓、棚が見える。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "review-quake-road": {
    "path": "assets/review-quake-road.webp",
    "alt": "住宅街の通学路で、ランドセルを背負った児童がブロック塀の近くにいる架空の場面。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "review-lightning-schoolyard": {
    "path": "assets/review-lightning-schoolyard.webp",
    "alt": "暗い雲が広がる校庭で、児童が空の異変に気づいた架空の場面。近くに校舎が見える。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "review-corridor-before-fire": {
    "path": "assets/review-corridor-before-fire.webp",
    "alt": "平常時の学校の廊下に、箱やかばんが置かれている架空の場面。火や煙はない。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  }
});
Object.assign(sceneMedia,{
  "review-quake-after-classroom": {
    "path": "assets/review-quake-after-classroom.webp",
    "alt": "地震の揺れが収まった想定で、先生が教室の出入口から廊下を確認し、児童が先生を見ている。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "review-fire-call-safe": {
    "path": "assets/review-fire-call-safe.webp",
    "alt": "火災の場所から離れた屋外で、児童が電話で通報している想定。遠くに煙が見える。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "family-emergency-bag": {
    "path": "assets/family-emergency-bag.webp",
    "alt": "家族が開いた持ち出し袋と懐中電灯、水などを確認している架空の場面。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  },
  "family-disaster-meeting": {
    "path": "assets/family-disaster-meeting.webp",
    "alt": "家族が机を囲み、架空の地図とノートを前に防災の話し合いをしている。",
    "hotspots": [],
    "width": 768,
    "height": 512,
    "dedicated": true
  }
});
Object.assign(sceneMedia,{
  "science-volcano-cutaway": {
    "path": "assets/science-volcano-cutaway.webp",
    "alt": "火山の断面を想像して描いた生成イラスト。地表の火口・噴煙・溶岩、地下の色の異なる岩石と赤橙色で描かれたマグマの通り道が見える。縮尺・位置・形状は実際の観測ではない。",
    "hotspots": [],
    "width": 1672,
    "height": 941,
    "conceptual": true
  }
});
const content={reviewTopics,reviewQuestions,easyMissions,prefecturePortals,regionHazards,regionFields,familyPlanFields,mechanisms,earthLabs,lessons,storm,sceneMedia,encyclopedia,prefectureGroups,localSourceIds,checkedAt,sources,missions,rain,inquiry,stages,actions,waterSeries,research,discoveries,mapCells,mapQuestion,familyChecks,bagItems};
if(typeof module!=='undefined')module.exports=content;else root.BOSAI_CONTENT=content;
})(globalThis);
