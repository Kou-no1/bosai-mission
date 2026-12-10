"""RC35 integrated candidate: lesson stages, map parity, A4, offline and storage."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os, sys, re
import fitz
from playwright.sync_api import sync_playwright, expect

ROOT=Path(sys.argv[1]).resolve()
OUT=Path(os.environ.get("BOSAI_RC35_OUTPUT","artifacts/rc35-social-print"))/"integrated"
OUT.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
MODES=("read","research","teacher")
def action(page,key):
    return page.locator('[data-action="'+key+'"]')
def inspect(page,mode):
    s=page.locator(".social-paper")
    expect(s).to_have_attribute("data-mode",mode)
    expect(page.locator("body")).to_have_class(re.compile("printing-social-paper"))
    expect(page.locator("body")).not_to_have_class(re.compile("printing-weather-paper"))
    assert "A4 portrait" in page.locator("#worksheet-page-style").inner_text()
    expect(s.locator("[data-cell]")).to_have_count(0 if mode=="research" else 9)
    if mode!="research":
        cells=page.evaluate("BOSAI_CONTENT.mapCells.map(c=>({id:c.id,zone:c.zone,label:c.label}))")
        for cell in cells:
            loc=s.locator(f'[data-cell="{cell["id"]}"]')
            assert cell["zone"] in loc.get_attribute("class").split()
            expect(loc).to_contain_text(cell["label"])
        expect(s.locator(".facility tbody tr")).to_have_count(2)
    if mode=="read":
        assert all(not x.strip() for x in s.locator(".facility td").all_text_contents())
        expect(s.locator(".answer")).to_have_count(0)
    if mode=="research":
        expect(s.locator(".grid-note")).to_be_visible()
        expect(s.locator(".answer")).to_have_count(0)
        expect(s).to_contain_text("自宅の住所や個人の連絡先は書かない")
    if mode=="teacher":
        assert s.locator(".facility td").all_text_contents()==["指定あり","資料からは不明","指定なし","指定あり"]
        expect(s.locator(".answer")).to_have_count(3)
        expect(s.locator(".sources li")).to_have_count(4)
def plan(page):
    page.locator("header .brand-button").click()
    page.locator("nav [data-nav=guide]").click()
    action(page,"guide-lesson:social").click()
    expect(page.locator(".lesson-plan-title")).to_contain_text("地域の地形と避難先")
def kit(page):
    page.locator("header .brand-button").click()
    page.locator("nav [data-nav=guide]").click()
    action(page,"kit-open").first.click()
    action(page,"kit-select:social").click()
    expect(page.locator("#kit-title")).to_contain_text("地域の地形と避難先")
def stage_routes(page,prefix):
    for i,mode in enumerate(("read","read","research","teacher")):
        stage=page.locator(".social-stage-paper").nth(i)
        stage.locator('[data-action="'+prefix+":"+mode+'"]').click()
        inspect(page,mode)
        if prefix=="kit-social-paper":
            action(page,"kit-return").click()
        else:
            action(page,"worksheet-close").click()
    expect(page.locator(".social-stage-paper")).to_have_count(4)
try:
    with sync_playwright() as p:
        opts={"headless":True,"args":["--no-sandbox"]}
        if os.environ.get("CHROMIUM_PATH"): opts["executable_path"]=os.environ["CHROMIUM_PATH"]
        elif Path("/usr/bin/chromium").exists(): opts["executable_path"]="/usr/bin/chromium"
        browser=p.chromium.launch(**opts)
        ctx=browser.new_context(service_workers="allow")
        pg=ctx.new_page()
        errors=[]
        pg.on("pageerror",lambda e:errors.append(str(e)))
        pg.goto(url,wait_until="load")
        pg.wait_for_function("!!navigator.serviceWorker.controller")
        pg.wait_for_function("document.querySelector('#connection-status').textContent.includes('準備済み')")
        before=pg.evaluate("localStorage.getItem(BOSAI_ENGINE.KEY)")
        plan(pg)
        stage_routes(pg,"social-paper-open")
        pg.locator(".social-paper-direct").click()
        inspect(pg,"read")
        for mode in MODES:
            action(pg,"worksheet-format:social-"+mode).click()
            inspect(pg,mode)
            for width in (320,375,768,1440):
                pg.set_viewport_size({"width":width,"height":900})
                assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(mode,width)
                assert pg.locator(".social-paper-controls button").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)")
            pg.set_viewport_size({"width":1000,"height":900})
            pg.emulate_media(media="print")
            try:
                expect(pg.locator(".social-paper-controls")).to_be_hidden()
                expect(pg.locator(".social-paper .notice")).to_be_visible()
                expect(pg.locator("header")).to_be_hidden()
                pdf=pg.pdf(path=str(OUT/f"{mode}.pdf"),prefer_css_page_size=True,print_background=True)
                with fitz.open(stream=pdf,filetype="pdf") as doc:
                    assert len(doc)==1,(mode,len(doc))
                    page=doc[0]
                    assert abs(page.rect.width-595.3)<3 and abs(page.rect.height-841.9)<3
                    txt=page.get_text()
                    assert "架空" in txt and "レビュー前" in txt and "\ufffd" not in txt,(mode,txt)
                    for suffix,cs in (("color",fitz.csRGB),("gray",fitz.csGRAY)):
                        page.get_pixmap(dpi=150,colorspace=cs,alpha=False).save(str(OUT/f"{mode}-{suffix}.png"))
            finally:
                pg.emulate_media(media="screen")
        pg.evaluate("action('worksheet-format:invalid');action('worksheet-paper:A3');action('worksheet-key')")
        inspect(pg,"teacher")
        action(pg,"worksheet-format:work").click()
        expect(pg.locator(".social-paper")).to_have_count(0)
        expect(pg.locator(".worksheet .ws-map-grid")).to_be_visible()
        action(pg,"worksheet-paper:A3").click()
        assert "A3 portrait" in pg.locator("#worksheet-page-style").inner_text()
        action(pg,"worksheet-format:social-read").click()
        inspect(pg,"read")
        action(pg,"worksheet-close").click()
        expect(pg.locator(".lesson-plan")).to_be_visible()
        kit(pg)
        stage_routes(pg,"kit-social-paper")
        pg.locator(".social-paper-direct").click()
        inspect(pg,"read")
        action(pg,"kit-return").click()
        expect(pg.locator("#kit-title")).to_contain_text("地域の地形と避難先")
        # A different lesson cannot invoke the social-only entry.
        pg.locator("header .brand-button").click()
        pg.locator("nav [data-nav=guide]").click()
        action(pg,"guide-lesson:science").click()
        pg.evaluate("action('social-paper-open:read')")
        expect(pg.locator(".social-paper")).to_have_count(0)
        action(pg,"weather-paper-open").click()
        expect(pg.locator(".weather-paper")).to_have_attribute("data-mode","predict")
        ctx.set_offline(True)
        pg.reload(wait_until="load")
        plan(pg)
        pg.locator(".social-paper-direct").click()
        action(pg,"worksheet-format:social-research").click()
        inspect(pg,"research")
        action(pg,"worksheet-close").click()
        kit(pg)
        pg.locator(".social-paper-direct").click()
        action(pg,"worksheet-format:social-teacher").click()
        inspect(pg,"teacher")
        assert pg.evaluate("localStorage.getItem(BOSAI_ENGINE.KEY)")==before
        assert not errors,errors
        browser.close()
        print("PASS RC35 integrated: both direct entries and all eight stage links, three one-page A4 PDFs, original data, legacy A3, weather worksheet, offline and storage unchanged")
finally:
    server.shutdown()
    server.server_close()
