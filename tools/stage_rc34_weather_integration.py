"""Build the RC34 integrated worksheet candidate in a NEW temporary directory.

The checked-in RC33 runtime and public trial remain unchanged. RC34 derives
the renderer from the existing standalone prototype, not copied lesson data.
No approval or deployment is performed.
"""
from pathlib import Path
import argparse, hashlib, json, re, shutil

ROOT=Path(__file__).resolve().parents[1]
VERSION="v1.0.0-rc34-dev"
SOURCE_VERSION="v1.0.0-rc33-dev"

def once(text,old,new):
    if text.count(old)!=1:
        raise ValueError("Unexpected RC33 anchor: "+old[:120])
    return text.replace(old,new,1)

def scoped_css(css):
    # The prototype stylesheet is intentionally flat except @media/@page.
    # Reject unexpected syntax instead of letting global styles leak.
    def walk(src):
        result=[]
        while src.strip():
            src=src.lstrip()
            left,sep,rest=src.partition("{")
            if not sep: raise ValueError("Unclosed CSS selector")
            level=1
            for i,ch in enumerate(rest):
                if ch=="{": level+=1
                elif ch=="}":
                    level-=1
                    if not level: break
            else: raise ValueError("Unclosed CSS block")
            block,src=rest[:i],rest[i+1:]
            selector=left.strip()
            if selector.startswith("@media"):
                nested=walk(block)
                if nested: result.append(selector+"{"+nested+"}")
            elif selector.startswith("@page"):
                continue
            elif selector.startswith("@"):
                raise ValueError("Unexpected at-rule "+selector)
            else:
                sels=[]
                for item in selector.split(","):
                    item=item.strip()
                    if item in {":root","*","body","html","header",".controls","#print"} or item.startswith(("header ","header.","button",".controls","#print")):
                        continue
                    if item.startswith("#sheet"):
                        sels.append(item.replace("#sheet",".weather-paper",1))
                    else:
                        sels.append(".weather-paper "+item)
                if sels: result.append(",".join(sels)+"{"+block+"}")
        return "\n".join(result)
    return walk(css)

def stage(out):
    out=out.resolve()
    if out.exists() or out==ROOT or ROOT in out.parents:
        raise ValueError("Use a new directory outside the repository")
    raw=(ROOT/"release-manifest.json").read_bytes()
    manifest=json.loads(raw)
    if manifest["version"] not in (SOURCE_VERSION, VERSION) or manifest["status"]!="unapproved-release-candidate":
        raise ValueError("Expected unapproved RC33 or RC34 runtime")
    if len(manifest["sha256"])!=28: raise ValueError("Unexpected runtime file count")
    for path,digest in manifest["sha256"].items():
        src=ROOT/path
        if not src.is_file() or ROOT not in src.resolve().parents or hashlib.sha256(src.read_bytes()).hexdigest()!=digest:
            raise ValueError("Source integrity mismatch: "+path)
    if manifest["version"]==VERSION:
        out.mkdir()
        for path in manifest["sha256"]:
            target=out/path
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(ROOT/path,target)
        (out/"release-manifest.json").write_bytes(raw)
        print("Copied verified RC34 candidate; not approval or deployment",out)
        return
    proto=(ROOT/"docs/worksheets/rc34-weather-worksheet.html").read_text(encoding="utf-8")
    start=proto.index("const warning=")
    end=proto.index("const renderers=")
    renderer=proto[start:end]
    renderer=once(renderer,"防災ミッション RC33 既存架空資料","防災ミッション 既存架空資料")
    helper="""/* RC34: stage-separated weather worksheets, tab-only choice. */
function isWeatherPaperFormat(v){return ['weather-predict','weather-compare','weather-teacher'].includes(v);}
function weatherPaperEntry(){return '<div class="flex weather-paper-entry">'+btn('段階別の図解ワーク（A4）','worksheet-format:weather-predict')+'</div>';}
function weatherPaperView(lesson){
 const views=[0,1,2,3].map(i=>E.weatherLessonView(D,i));
 if(views.some(v=>!v))return '<p role="alert">教材データを読み込めません。</p>'+btn('従来のワークへ','worksheet-format:work');
 """+renderer+"""
 const mode=worksheetFormat.slice(8),renderers={predict,compare,teacher};
 const controls=[['predict','1 予想（児童）'],['compare','2 比較・考察（児童）'],['teacher','3 解答・指導用（先生）']].map(([id,label])=>btn(label,'worksheet-format:weather-'+id,'weather-paper-choice','aria-pressed="'+(mode===id)+'"')).join('');
 return '<div class="panel worksheet-controls weather-paper-controls no-print"><h3>段階別の図解ワーク（A4縦）</h3><p>予想用と比較用を別々に配布できます。</p><div class="flex" role="group" aria-label="配布する教材">'+controls+'</div><div class="flex">'+btn('印刷・PDF保存（A4）','print','primary')+btn('従来のワークへ','worksheet-format:work')+btn('指導案に戻る','worksheet-close')+'</div></div><article class="worksheet a4 weather-paper" data-mode="'+mode+'" aria-labelledby="sheet-title">'+renderers[mode]()+'</article>';
}
"""
    app=(ROOT/"app.js").read_text(encoding="utf-8")
    app=once(app,"function worksheetView(l){if(l.picturePaper)return pictureWorksheetView(l);",helper+"function worksheetView(l){if(l.id==='science'&&isWeatherPaperFormat(worksheetFormat))return weatherPaperView(l);if(l.picturePaper)return pictureWorksheetView(l);")
    app=once(app,"$"+"{timeline?worksheetFormatControls():''}","$"+"{timeline?worksheetFormatControls():science?weatherPaperEntry():''}")
    app=once(app,"'worksheet-format','worksheet-open'","'worksheet-format','weather-paper-open','worksheet-open'")
    app=once(app,"case'worksheet-format':if(!worksheetOpen||lessonId!=='integrated'||!['work','cards','board'].includes(v))return true;worksheetFormat=v;worksheetKey=false;break;",
        "case'weather-paper-open':if(route!=='lab'||labTab!=='lesson'||lessonId!=='science'||!E.filterLessons(D.lessons,lessonGrade,lessonTopic).some(x=>x.id==='science'))return true;worksheetOpen=true;worksheetFormat='weather-predict';worksheetKey=false;paperSize='A4';focusAction='worksheet-format:weather-predict';break;case'worksheet-format':if(!worksheetOpen||route!=='lab'||labTab!=='lesson')return true;if(lessonId==='science'){if(v!=='work'&&!isWeatherPaperFormat(v))return true;worksheetFormat=v;worksheetKey=false;if(isWeatherPaperFormat(v))paperSize='A4';break;}if(lessonId!=='integrated'||!['work','cards','board'].includes(v))return true;worksheetFormat=v;worksheetKey=false;break;")
    app=once(app,"case'worksheet-paper':if(!['A4','A3'].includes(v))","case'worksheet-paper':if(isWeatherPaperFormat(worksheetFormat)||!['A4','A3'].includes(v))")
    app=once(app,"case'worksheet-key':worksheetKey=!worksheetKey;","case'worksheet-key':if(isWeatherPaperFormat(worksheetFormat))return true;worksheetKey=!worksheetKey;")
    app=once(app,"key==='worksheet-close'||key==='worksheet-format')","key==='worksheet-close'||key==='worksheet-format'||key==='weather-paper-open')")
    app=once(app,"$"+"{btn('ワークシートを準備','worksheet-open','primary')}","$"+"{btn('ワークシートを準備','worksheet-open','primary')}"+"$"+"{l.id==='science'?btn('段階別の図解ワーク（A4）','weather-paper-open'):''}")
    app=once(app,"</div><p class=\"muted\">解答例は唯一の答えや成績判定ではありません。","</div>"+"$"+"{l.id==='science'?'<div class=\"flex weather-paper-entry\">'+btn('段階別の図解ワーク（A4）','kit-weather-paper')+'</div>':''}<p class=\"muted\">解答例は唯一の答えや成績判定ではありません。")
    app=once(app,"else if(key==='kit-resource'){","else if(key==='kit-weather-paper'){if(kitMode!=='detail'||l.id!=='science')return true;kitLinkOpen=true;action('guide-lesson:science');action('weather-paper-open');return true;}\n else if(key==='kit-resource'){")
    app=once(app,"document.body.classList.toggle('printing-worksheet',ws);","document.body.classList.toggle('printing-worksheet',ws);document.body.classList.toggle('printing-weather-paper',ws&&lessonId==='science'&&isWeatherPaperFormat(worksheetFormat));")
    css=(ROOT/"style.css").read_text(encoding="utf-8")
    proto_css=proto.split("<style>",1)[1].split("</style>",1)[0]
    css+="\n/* RC34: scoped from the prototype; no global selector overrides. */\n"+scoped_css(proto_css)+"""
.weather-paper{font-family:"BIZ UDPGothic","Noto Sans JP","IPAGothic",sans-serif}
.weather-paper table{table-layout:fixed;overflow-wrap:anywhere}
.weather-paper .notice{position:static;max-width:none;background:white}
.weather-paper .prediction,.weather-paper .delta article,.weather-paper .flow>div{min-width:0}
.weather-paper .answer{color:#182c38}
.weather-paper-controls button,.weather-paper-entry button{min-height:48px;min-width:48px;white-space:normal}
.weather-paper-controls button[aria-pressed=true]{background:#18354b;color:white}
.weather-paper .track{min-width:0}.weather-paper .bar{margin:0}
@media(max-width:360px){.weather-paper .prediction{padding:5px;font-size:12px}.weather-paper th,.weather-paper td{font-size:11px;padding:3px}.weather-paper .plot{grid-template-columns:34px minmax(0,1fr)}.weather-paper .axis{margin-left:40px}.weather-paper .barline{grid-template-columns:minmax(0,1fr) 35px}}
@media print{
 body.printing-weather-paper>:not(main),body.printing-weather-paper main>:not(.weather-paper){display:none!important}
 body.printing-weather-paper,body.printing-weather-paper main{display:block!important;max-width:none!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;background:white!important}
 body.printing-weather-paper .weather-paper{display:block!important;font-size:10.5pt;line-height:1.35}
 body.printing-weather-paper .weather-paper .notice{display:block!important;font-size:8.5pt}
 body.printing-weather-paper .weather-paper .sources{display:block!important}
 body.printing-weather-paper .weather-paper .step{font-size:12pt;margin:2.5mm 0 1.2mm}
 body.printing-weather-paper .weather-paper .sheet-title{font-size:18pt}
 body.printing-weather-paper .weather-paper .delta{grid-template-columns:repeat(3,minmax(0,1fr))}
 body.printing-weather-paper .weather-paper .charts{grid-template-columns:repeat(2,minmax(0,1fr))}
}
"""
    out.mkdir()
    for path in manifest["sha256"]:
        target=out/path
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(ROOT/path,target)
    for path,content in {"app.js":app,"style.css":css}.items():
        (out/path).write_text(content,encoding="utf-8")
    for path in ("index.html","guide.html","sw.js"):
        f=out/path
        s=f.read_text(encoding="utf-8")
        f.write_text(once(s,"RC33","RC34") if path=="index.html" else once(s,SOURCE_VERSION,VERSION),encoding="utf-8")
    manifest["version"]=VERSION
    manifest["sha256"]={p:hashlib.sha256((out/p).read_bytes()).hexdigest() for p in manifest["sha256"]}
    (out/"release-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Staged RC34 candidate: 28 verified files; not approval or deployment",out)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--out",type=Path,required=True)
    stage(p.parse_args().out)
