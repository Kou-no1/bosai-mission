"""Stage RC35 social map worksheets in an isolated runtime; never deploy."""
from pathlib import Path
import argparse, hashlib, json, re, shutil
from stage_rc34_weather_integration import scoped_css

ROOT=Path(__file__).resolve().parents[1]
SOURCE_VERSION="v1.0.0-rc34-dev"
VERSION="v1.0.0-rc35-dev"

def once(s,old,new):
    if s.count(old)!=1: raise ValueError("Unexpected RC34 anchor: "+old[:120])
    return s.replace(old,new,1)

def stage(out):
    out=out.resolve()
    if out.exists() or out==ROOT or ROOT in out.parents:
        raise ValueError("Use a new directory outside the repository")
    raw=(ROOT/"release-manifest.json").read_bytes()
    m=json.loads(raw)
    if m["version"] not in (SOURCE_VERSION,VERSION) or m["status"]!="unapproved-release-candidate" or len(m["sha256"])!=28:
        raise ValueError("Expected unapproved RC34/RC35 runtime")
    for path,digest in m["sha256"].items():
        src=ROOT/path
        if not src.is_file() or src.is_symlink() or ROOT not in src.resolve().parents or hashlib.sha256(src.read_bytes()).hexdigest()!=digest:
            raise ValueError("Source integrity mismatch: "+path)
    out.mkdir()
    for path in m["sha256"]:
        dst=out/path;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/path,dst)
    if m["version"]==VERSION:
        (out/"release-manifest.json").write_bytes(raw)
        print("Copied verified RC35 candidate (not approval or deployment)")
        return
    proto=(ROOT/"docs/worksheets/rc35-social-map-worksheet.html").read_text(encoding="utf-8")
    renderer=proto[proto.index("const head="):proto.index("const renderers=")]
    helper="""/* RC35: existing fictional town data, separate from scored learning. */
function isSocialPaperFormat(v){return ['social-read','social-research','social-teacher'].includes(v);}
function socialPaperEntry(){return '<div class="flex social-paper-entry">'+btn('地図読解・地域探究の図解ワーク（A4）','worksheet-format:social-read')+'</div>';}
function socialPaperStageLinks(l,i,kit=false){
 if(l.id!=='social')return '';
 const modes=[['read','地図読解ワークを開く'],['read','指定条件の比較ワークを開く'],['research','地域探究ワークを開く'],['teacher','先生用の解答・指導資料を開く']];
 const pair=modes[i];if(!pair)return '';
 return '<div class="flex social-stage-paper no-print">'+btn(pair[1],(kit?'kit-social-paper:':'social-paper-open:')+pair[0])+'</div>';
}
function socialPaperView(lesson){
 const cells=D.mapCells||[],expected=['hill','shelter','park','road','home','bridge','underpass','gym','river'];
 if(cells.map(x=>x.id).join(',')!==expected.join(',')||!D.mapQuestion||cells.some(x=>!['outside','flood','river'].includes(x.zone)))return '<p role="alert">教材データの構成を確認してください。</p>'+btn('従来のワークへ','worksheet-format:work');
 """+renderer+"""
 const mode=worksheetFormat.slice(7),renderers={read,research,teacher};
 const controls=[['read','1 地図読解（児童）'],['research','2 地域探究（児童）'],['teacher','3 解答・指導（先生）']].map(([id,label])=>btn(label,'worksheet-format:social-'+id,'social-paper-choice','aria-pressed="'+(mode===id)+'"')).join('');
 return '<div class="panel worksheet-controls social-paper-controls no-print"><h3>地図読解・地域探究の図解ワーク（A4縦）</h3><p>必要な教材を選び、学習する災害の種類と資料の条件を確認して配布します。</p><div class="flex" role="group" aria-label="配布する教材">'+controls+'</div><div class="flex">'+btn('印刷・PDF保存（A4）','print','primary')+btn('従来のワークへ','worksheet-format:work')+btn('指導案に戻る','worksheet-close')+'</div></div><article class="worksheet a4 social-paper" data-mode="'+mode+'" aria-labelledby="sheet-title">'+renderers[mode]()+'</article>';
}
"""
    app=(ROOT/"app.js").read_text(encoding="utf-8")
    app=once(app,"function worksheetView(l){if(l.id==='science'&&isWeatherPaperFormat(worksheetFormat))return weatherPaperView(l);",
        helper+"function worksheetView(l){if(l.id==='social'&&isSocialPaperFormat(worksheetFormat))return socialPaperView(l);if(l.id==='science'&&isWeatherPaperFormat(worksheetFormat))return weatherPaperView(l);")
    app=once(app,"$"+"{timeline?worksheetFormatControls():science?weatherPaperEntry():''}","$"+"{timeline?worksheetFormatControls():science?weatherPaperEntry():l.id==='social'?socialPaperEntry():''}")
    app=once(app,"'worksheet-format','weather-paper-open','worksheet-open'","'worksheet-format','weather-paper-open','social-paper-open','worksheet-open'")
    app=once(app,"case'weather-paper-open':","case'social-paper-open':if(route!=='lab'||labTab!=='lesson'||lessonId!=='social'||!E.filterLessons(D.lessons,lessonGrade,lessonTopic).some(x=>x.id==='social')||!isSocialPaperFormat('social-'+v))return true;worksheetOpen=true;worksheetFormat='social-'+v;worksheetKey=false;paperSize='A4';focusAction='worksheet-format:'+worksheetFormat;break;case'weather-paper-open':")
    app=once(app,"if(lessonId==='science'){if(v!=='work'&&!isWeatherPaperFormat(v))","if(lessonId==='social'){if(v!=='work'&&!isSocialPaperFormat(v))return true;worksheetFormat=v;worksheetKey=false;if(isSocialPaperFormat(v))paperSize='A4';break;}if(lessonId==='science'){if(v!=='work'&&!isWeatherPaperFormat(v))")
    app=once(app,"case'worksheet-paper':if(isWeatherPaperFormat(worksheetFormat)||","case'worksheet-paper':if(isSocialPaperFormat(worksheetFormat)||isWeatherPaperFormat(worksheetFormat)||")
    app=once(app,"case'worksheet-key':if(isWeatherPaperFormat(worksheetFormat))","case'worksheet-key':if(isSocialPaperFormat(worksheetFormat)||isWeatherPaperFormat(worksheetFormat))")
    app=once(app,"key==='worksheet-close'||key==='worksheet-format'||key==='weather-paper-open')","key==='worksheet-close'||key==='worksheet-format'||key==='weather-paper-open'||key==='social-paper-open')")
    app=once(app,"$"+"{l.id==='science'?btn('段階別の図解ワーク（A4）','weather-paper-open'):''}","$"+"{l.id==='science'?btn('段階別の図解ワーク（A4）','weather-paper-open'):l.id==='social'?btn('地図読解・地域探究の図解ワーク（A4）','social-paper-open:read','social-paper-direct'):''}")
    app=once(app,"$"+"{btn(esc(s.label),s.action,'no-print')}"+"$"+"{scienceLessonTools(l,i)}","$"+"{btn(esc(s.label),s.action,'no-print')}"+"$"+"{scienceLessonTools(l,i)}"+"$"+"{socialPaperStageLinks(l,i)}")
    app=once(app,"$"+"{btn(esc(s.label),'kit-stage:'+i,'kit-stage-launch')}"+"$"+"{scienceLessonTools(l,i)}","$"+"{btn(esc(s.label),'kit-stage:'+i,'kit-stage-launch')}"+"$"+"{scienceLessonTools(l,i)}"+"$"+"{socialPaperStageLinks(l,i,true)}")
    app=once(app,"$"+"{l.id==='science'?'<div class=\"flex weather-paper-entry\">'+btn('段階別の図解ワーク（A4）','kit-weather-paper')+'</div>':''}","$"+"{l.id==='science'?'<div class=\"flex weather-paper-entry\">'+btn('段階別の図解ワーク（A4）','kit-weather-paper')+'</div>':l.id==='social'?'<div class=\"flex social-paper-entry\">'+btn('地図読解・地域探究の図解ワーク（A4）','kit-social-paper:read','social-paper-direct')+'</div>':''}")
    app=once(app,"else if(key==='kit-weather-paper'){","else if(key==='kit-social-paper'){if(kitMode!=='detail'||l.id!=='social'||!isSocialPaperFormat('social-'+v))return true;kitLinkOpen=true;action('guide-lesson:social');action('social-paper-open:'+v);return true;}\n else if(key==='kit-weather-paper'){")
    app=once(app,"document.body.classList.toggle('printing-weather-paper',ws&&lessonId==='science'&&isWeatherPaperFormat(worksheetFormat));","document.body.classList.toggle('printing-weather-paper',ws&&lessonId==='science'&&isWeatherPaperFormat(worksheetFormat));document.body.classList.toggle('printing-social-paper',ws&&lessonId==='social'&&isSocialPaperFormat(worksheetFormat));")
    css=(ROOT/"style.css").read_text(encoding="utf-8")
    proto_css=re.sub(r"/\*.*?\*/","",proto.split("<style>",1)[1].split("</style>",1)[0],flags=re.S)
    css+="\n/* RC35: scoped social paper styles. */\n"+scoped_css(proto_css).replace(".weather-paper",".social-paper")+"""
.social-paper{font-family:"BIZ UDPGothic","Noto Sans JP","IPAGothic",sans-serif}
.social-paper .notice{position:static;max-width:none;background:white}
.social-paper .facility{overflow-wrap:anywhere}
.social-paper .map{min-width:0}
.social-paper .map .cell{min-width:0}
.social-paper .map .cell svg{flex:none}
.social-paper .legend span{min-width:0}
.social-paper .answer{color:#182c38}
.social-paper-controls button,.social-paper-entry button,.social-stage-paper button,.social-paper-direct{min-height:48px;min-width:48px;white-space:normal}
.social-stage-paper{margin-top:8px}
.social-paper-controls button[aria-pressed=true]{background:#18354b;color:white}
@media(max-width:480px){.social-paper{margin-left:0;margin-right:0}.social-paper .cell .type{font-size:9px}}
@media print{
 body.printing-social-paper>:not(main),body.printing-social-paper main>:not(.social-paper){display:none!important}
 body.printing-social-paper,body.printing-social-paper main{display:block!important;max-width:none!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;background:white!important}
 body.printing-social-paper .social-paper{display:block!important;font-size:10.5pt;line-height:1.3;background:white!important}
 body.printing-social-paper .social-paper .notice{display:block!important;font-size:8.5pt}
 body.printing-social-paper .social-paper .sources{display:block!important}
 body.printing-social-paper .social-paper .step{font-size:12pt;margin:2mm 0 1mm}
 body.printing-social-paper .social-paper h2{font-size:18pt}
}
"""
    for path,content in {"app.js":app,"style.css":css}.items():
        (out/path).write_text(content,encoding="utf-8")
    for path in ("index.html","guide.html","sw.js"):
        f=out/path;s=f.read_text(encoding="utf-8")
        f.write_text(once(s,"RC34","RC35") if path=="index.html" else once(s,SOURCE_VERSION,VERSION),encoding="utf-8")
    m["version"]=VERSION
    m["sha256"]={p:hashlib.sha256((out/p).read_bytes()).hexdigest() for p in m["sha256"]}
    (out/"release-manifest.json").write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Staged 28 verified RC35 files; no approval or deployment")

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--out",type=Path,required=True)
    stage(p.parse_args().out)
