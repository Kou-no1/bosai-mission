"""Export all 96 RC28.1/RC29 science worksheets through the real app print UI.

Localhost only. Verify exact manifest bytes, every pair, variant, PDF page size,
Japanese heading and rendered pixels. Outputs are independent-review PENDING
preview materials, not approved classroom or sales releases. No repository,
storage, deployment, approval or external-site writes.
"""
import argparse
import csv
import hashlib
import html
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from threading import Thread

import pymupdf
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
TOPICS = [('quake','地震'),('tsunami','津波'),('volcano','火山'),('slope','土砂災害')]
FORMATS = [('student','児童用'),('teacher','先生用')]
PAPERS = ['A4','A3']
SIZES = {'A4': (595.28,841.89), 'A3':(841.89,1190.55)}
NOTICE = '開発試作・独立レビュー未完了'
PAIRS = [f'{a}~{b}' for a in range(4) for b in range(a+1,4)]

def digest(b):
    return hashlib.sha256(b).hexdigest()

def check_source():
    raw=(ROOT/'release-manifest.json').read_bytes()
    m=json.loads(raw)
    if m['status']!='unapproved-release-candidate':
        raise ValueError('This exporter is for unapproved preview material only.')
    if m['version'] not in ('v1.0.0-rc28.1-dev','v1.0.0-rc28.2-dev','v1.0.0-rc29-dev','v1.0.0-rc30-dev','v1.0.0-rc31-dev','v1.0.0-rc32-dev','v1.0.0-rc33-dev','v1.0.0-rc34-dev'):
        raise ValueError('Unsupported version; review exporter for this runtime.')
    hashes=m['sha256']
    assert len(hashes)==(28 if m['version'] in ('v1.0.0-rc29-dev','v1.0.0-rc30-dev','v1.0.0-rc31-dev','v1.0.0-rc32-dev','v1.0.0-rc33-dev','v1.0.0-rc34-dev') else 27)
    for rel,h in hashes.items():
        p=ROOT/rel
        if not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(ROOT):
            raise ValueError('Invalid runtime: '+rel)
        if digest(p.read_bytes())!=h:
            raise ValueError('Wrong runtime bytes: '+rel)
    return m,digest(raw)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def normalize(s):
    return re.sub(r'\s+','',s)

def check_pdf(data,paper,topic_name,fmt_name,pair,expected_sources,preview=None):
    expected=SIZES[paper]
    with pymupdf.open(stream=data,filetype='pdf') as doc:
        assert len(doc)==1,(topic_name,paper,fmt_name,pair,len(doc))
        page=doc[0]
        assert abs(page.rect.width-expected[0])<3 and abs(page.rect.height-expected[1])<3,(paper,page.rect)
        raw=normalize(page.get_text())
        for word in [NOTICE,'観察ワークシート','前の図','後の図','参照資料',fmt_name,paper]:
            assert normalize(word) in raw,(word,topic_name,paper,fmt_name,pair)
        for url in expected_sources:
            assert normalize(url) in raw,(topic_name,pair,'missing source URL',url)
        assert '印刷・PDF保存' not in raw
        assert '比較画面に戻る' not in raw
        assert '\ufffd' not in raw,(topic_name,pair,'replacement glyph')
        assert ('観察の手がかり：' in raw)==(fmt_name=='先生用'),(topic_name,pair,fmt_name)
        for b in page.get_text('blocks'):
            if len(b)>=7 and b[6]==0:
                assert b[0]>=-1 and b[1]>=-1 and b[2]<=page.rect.width+1 and b[3]<=page.rect.height+1,(topic_name,pair,'text outside page',b[:4])
        pix=page.get_pixmap(matrix=pymupdf.Matrix(0.75,0.75),colorspace=pymupdf.csGRAY,alpha=False)
        gray=pix.samples
        dark=sum(x<230 for x in gray)/len(gray)
        assert .025<dark<.8,(topic_name,pair,'blank or overfilled rendered page',dark)
        if preview:
            pix=page.get_pixmap(matrix=pymupdf.Matrix(1.2,1.2),alpha=False)
            preview.parent.mkdir(parents=True,exist_ok=True)
            pix.save(str(preview))
        return {'pageWidthPt':round(page.rect.width,2),'pageHeightPt':round(page.rect.height,2),'renderedInkFraction':round(dark,4)}

def export(out):
    m,msha=check_source()
    if out.exists() or out.is_symlink():
        raise ValueError('Output directory must be new: '+str(out))
    out.mkdir(parents=True)
    preview=out/'preview'
    rows=[]
    with TemporaryDirectory(prefix='bosai-science-print-') as tmp:
        site=Path(tmp)/'site';site.mkdir()
        for rel in m['sha256']:
            p=site/rel;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/rel,p)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=tmp))
        Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}/'
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
                ctx=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block')
                # Never navigate to external reference links while producing worksheets.
                ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
                page=ctx.new_page();page.set_default_timeout(20000)
                errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
                page.goto(base+'site/index.html',wait_until='load')
                before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
                expect(page.locator('h1').first).to_be_visible()
                page.locator('nav [data-nav=lab]').click()
                page.locator('.lab-subjects [data-action="lab:mechanism"]').click()
                assert page.evaluate('BOSAI_CONTENT.mechanisms.map(x=>x.id)')==[x[0] for x in TOPICS]
                for topic,name in TOPICS:
                    page.locator(f'[data-action="model-open:{topic}"]').click()
                    page.locator('[data-action=model-compare]').click()
                    actual=page.evaluate('(id)=>BOSAI_ENGINE.mechanismPairs(BOSAI_CONTENT.mechanisms.find(m=>m.id===id)).map(p=>p.id)',topic)
                    assert actual==PAIRS,(topic,actual)
                    expected_sources=page.evaluate('(id)=>BOSAI_CONTENT.mechanisms.find(m=>m.id===id).sourceIds.map(s=>BOSAI_CONTENT.sources[s].url)',topic)
                    assert expected_sources
                    for pair in PAIRS:
                        page.locator(f'[data-action="model-pair:{pair}"]').click()
                        page.locator('[data-action=model-sheet-open]').click()
                        pair_data=page.evaluate('(args)=>BOSAI_ENGINE.mechanismComparison(BOSAI_CONTENT,args[0],args[1]).pair',[topic,pair])
                        for paper in PAPERS:
                            page.locator(f'[data-action="model-sheet-paper:{paper}"]').click()
                            for fmt,fmt_name in FORMATS:
                                page.locator(f'[data-action="model-sheet-format:{fmt}"]').click()
                                sheet=page.locator('.science-sheet')
                                expect(sheet).to_have_attribute('data-pair',pair)
                                expect(sheet).to_have_attribute('data-paper',paper)
                                expect(sheet).to_have_attribute('data-format',fmt)
                                expect(page.locator('.science-sheet-diagram canvas')).to_have_count(2)
                                assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els.map(e=>e.dataset.step)')==pair.split('~')
                                assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els[0].toDataURL()!==els[1].toDataURL()')
                                expect(page.locator('.science-sheet-line')).to_have_count(6 if fmt=='student' else 0)
                                expect(page.locator('.science-sheet-example')).to_have_count(3 if fmt=='teacher' else 0)
                                # Add a print-only review notice to the ephemeral browser DOM.
                                # Do not mutate shipped runtime source or persistent learner data.
                                page.locator('.science-sheet > .eyebrow').evaluate('(e,t)=>{e.textContent=t}',f'まなびたね / {NOTICE}　{fmt_name}　{paper}')
                                page.emulate_media(media='print')
                                try:
                                    expect(page.locator('.science-sheet-controls')).to_be_hidden()
                                    expect(page.locator('.lab-subjects')).to_be_hidden()
                                    expect(page.locator('.science-sheet-sources')).to_be_visible()
                                    assert page.locator('.science-sheet-sources li').count()==len(expected_sources)
                                    page.evaluate('document.fonts.ready')
                                    pdf=page.pdf(prefer_css_page_size=True,print_background=True)
                                    stem=f'{topic}-{int(pair[0])+1}-{int(pair[2])+1}-{fmt}-{paper}'
                                    sample=preview/(stem+'.png') if pair=='0~3' else None
                                    metrics=check_pdf(pdf,paper,name,fmt_name,pair,expected_sources,sample)
                                    rel=Path('sheets')/paper/fmt/topic/(stem+'.pdf')
                                    dest=out/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(pdf)
                                    rows.append({'topic':topic,'theme':name,'pair':pair,'before':pair_data['before'][0],'after':pair_data['after'][0],'paper':paper,'format':fmt,'formatLabel':fmt_name,'path':rel.as_posix(),'sha256':digest(pdf),'bytes':len(pdf),**metrics})
                                finally:
                                    page.emulate_media(media='screen')
                        page.locator('[data-action=model-sheet-close]').click()
                        expect(page.locator('.model-compare-grid')).to_have_attribute('data-pair',pair)
                    page.locator('.model-comparison [data-action=model-list]').click()
                    print('PASS 24 single-page PDFs:',name,flush=True)
                assert not errors,errors
                assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before,'Unexpected learner storage write'
                browser.close()
        finally:
            server.shutdown();server.server_close()
    assert len(rows)==96
    assert len({(r['topic'],r['pair'],r['paper'],r['format']) for r in rows})==96
    packs=[]
    for paper in PAPERS:
        for fmt,label in FORMATS:
            selected=[r for r in rows if r['paper']==paper and r['format']==fmt]
            assert len(selected)==24
            rel=Path('packs')/f'science-{fmt}-{paper}-24pages.pdf'
            dest=out/rel;dest.parent.mkdir(parents=True,exist_ok=True)
            bookmarks=[]
            with pymupdf.open() as merged:
                for idx,r in enumerate(selected):
                    raw=(out/r['path']).read_bytes()
                    assert digest(raw)==r['sha256']
                    with pymupdf.open(stream=raw,filetype='pdf') as doc:
                        merged.insert_pdf(doc)
                    if idx%6==0:
                        bookmarks.append([1,r['theme'],idx+1])
                    bookmarks.append([2,r['before']+' → '+r['after'],idx+1])
                merged.set_toc(bookmarks)
                merged.set_metadata({'title':f'防災ミッション 科学観察 {label} {paper} / {NOTICE}','author':'まなびたね','subject':m['version']+' 未承認教材'})
                merged.save(str(dest),garbage=4,deflate=True)
            with pymupdf.open(dest) as check:
                assert len(check)==24
                for idx,page in enumerate(check):
                    assert abs(page.rect.width-SIZES[paper][0])<3 and abs(page.rect.height-SIZES[paper][1])<3
                    assert normalize(NOTICE) in normalize(page.get_text()),idx
                assert len(check.get_toc())==28
            data=dest.read_bytes()
            packs.append({'paper':paper,'format':fmt,'formatLabel':label,'path':rel.as_posix(),'pages':24,'sha256':digest(data),'bytes':len(data)})
    with (out/'catalog.csv').open('w',encoding='utf-8-sig',newline='') as csvfile:
        w=csv.DictWriter(csvfile,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    report={'status':'independent-review-pending','runtimeVersion':m['version'],'manifestSHA256':msha,'singlePagePDFs':96,'combinedPacks':4,'sheets':rows,'packs':packs,'visualInspection':'Human inspection still required. Rendered representative previews are included.'}
    (out/'catalog.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    escape=html.escape
    title='防災ミッション　科学観察ワークシート'
    index=['<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:960px;margin:24px auto;padding:0 16px;color:#18354b}h2{border-bottom:1px solid #a8b9c4}li{margin:.5em 0}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #ccd7dc;text-align:left}.notice{padding:12px;border:1px solid #a18340;background:#fffaf0}a{color:#175873}</style></head><body><h1>'+title+'</h1><p class="notice">'+NOTICE+'。専門家・学校の確認前のレビュー用教材です。実際の防災判断に使わず、指摘を解消してから授業・配布・販売の可否を判断してください。</p><p>実行版 '+escape(m['version'])+'。単体96枚・24ページの冊子4種類。模式図は縮尺なし。新しい採点問題や防災判断は追加していません。</p><h2>まとめて確認</h2><ul>']
    for r in packs:index.append(f'<li><a href="{escape(r["path"])}">{escape(r["formatLabel"])}・{r["paper"]}（全24ページ）</a></li>')
    index.append('</ul><h2>1枚ずつ選ぶ</h2>')
    for topic,name in TOPICS:
        index.append('<h3>'+name+'</h3><table><thead><tr><th>前 → 後</th><th>A4児童</th><th>A4先生</th><th>A3児童</th><th>A3先生</th></tr></thead><tbody>')
        for pair in PAIRS:
            selected=[r for r in rows if r['topic']==topic and r['pair']==pair]
            assert len(selected)==4
            index.append('<tr><td>'+escape(selected[0]['before']+' → '+selected[0]['after'])+'</td>'+''.join(f'<td><a href="{escape(r["path"])}">PDF</a></td>' for r in selected)+'</tr>')
        index.append('</tbody></table>')
    index.append('<h2>確認用の記録</h2><p><a href="catalog.csv">教材一覧CSV</a> ・ <a href="catalog.json">PDFハッシュ・用紙・描画確認</a>。preview/ に16枚の代表画像があります。機械的検証は独立レビュー・実物印刷や目視確認に代わるものではありません。</p></body></html>')
    (out/'index.html').write_text('\n'.join(index),encoding='utf-8')
    assert len(list((out/'sheets').rglob('*.pdf')))==96
    assert len(list((out/'packs').glob('*.pdf')))==4
    assert len(list(preview.glob('*.png')))==16
    print('PASS preview pack: 96 rendered single-page PDFs; 4 x 24-page bookmarked booklets; 16 representative PNG previews. Independent review pending.',flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    export(args.out.resolve())
