"""RC34 integrated candidate: direct entry, legacy fallback, print and offline QA."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os, sys
import fitz
from playwright.sync_api import sync_playwright, expect

ROOT=Path(sys.argv[1]).resolve()
OUT=Path(os.environ.get("BOSAI_RC34_OUTPUT","artifacts/rc34-weather-print"))/"integrated"
OUT.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
def action(page,key):
    return page.locator('[data-action="'+key+'"]')
def inspect(page,mode):
    expect(page.locator(".weather-paper")).to_have_attribute("data-mode",mode)
    expect(page.locator(".weather-paper tr[data-time]")).to_have_count(1 if mode=="predict" else 3)
    expect(page.locator(".weather-paper tr[data-time=lag]")).to_have_count(0 if mode=="predict" else 1)
    expect(page.locator(".weather-paper .answer")).to_have_count(2 if mode=="teacher" else 0)
    expect(page.locator(".weather-paper .chart")).to_have_count(0 if mode=="predict" else 2)
    expect(page.locator("body")).to_have_class(__import__("re").compile("printing-weather-paper"))
    assert "A4 portrait" in page.locator("#worksheet-page-style").inner_text()
    text=page.locator(".weather-paper").inner_text()
    if mode=="predict": assert "2.9" not in text and "39 mm" not in text
    if mode=="compare": assert "39 mm 減少" not in text
    if mode=="teacher":
        for term in ("39 mm 減少","23 mm 減少","0.5 m 増加"): assert term in text
        expect(page.locator(".weather-paper .sources li")).to_have_count(4)
def open_plan(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,"guide-lesson:science").click()
    expect(page.locator(".lesson-plan-title")).to_contain_text("雨がやんだら、川は安全")
    action(page,"weather-paper-open").click()
    inspect(page,"predict")
def open_kit(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,"kit-open").first.click()
    action(page,"kit-select:science").click()
    action(page,"kit-weather-paper").click()
    inspect(page,"predict")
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
        open_plan(pg)
        for mode in ("predict","compare","teacher"):
            action(pg,"worksheet-format:weather-"+mode).click()
            inspect(pg,mode)
            for width in (320,375,768,1440):
                pg.set_viewport_size({"width":width,"height":900})
                assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(mode,width)
                assert pg.locator(".weather-paper-controls button").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)")
            pg.set_viewport_size({"width":1000,"height":900})
            pg.emulate_media(media="print")
            try:
                expect(pg.locator(".weather-paper-controls")).to_be_hidden()
                expect(pg.locator(".weather-paper .notice")).to_be_visible()
                expect(pg.locator("header")).to_be_hidden()
                pdf=pg.pdf(path=str(OUT/f"{mode}.pdf"),prefer_css_page_size=True,print_background=True)
                with fitz.open(stream=pdf,filetype="pdf") as doc:
                    assert len(doc)==1,(mode,len(doc))
                    page=doc[0]
                    assert abs(page.rect.width-595.3)<3 and abs(page.rect.height-841.9)<3
                    extracted=page.get_text()
                    assert "架空" in extracted and "レビュー前" in extracted,(mode,"warning absent")
                    assert "\ufffd" not in extracted
                    if mode=="predict": assert "2.9" not in extracted
                    for suffix,cs in (("color",fitz.csRGB),("gray",fitz.csGRAY)):
                        page.get_pixmap(dpi=150,colorspace=cs,alpha=False).save(str(OUT/f"{mode}-{suffix}.png"))
            finally:
                pg.emulate_media(media="screen")
        # Invalid selection must not change paper mode or orientation.
        pg.evaluate("action('worksheet-format:invalid');action('worksheet-paper:A3');action('worksheet-key')")
        inspect(pg,"teacher")
        action(pg,"worksheet-format:work").click()
        expect(pg.locator(".weather-paper")).to_have_count(0)
        expect(pg.locator(".worksheet .storm-table")).to_be_visible()
        action(pg,"worksheet-paper:A3").click()
        assert "A3 portrait" in pg.locator("#worksheet-page-style").inner_text()
        action(pg,"worksheet-format:weather-predict").click()
        inspect(pg,"predict")
        action(pg,"worksheet-close").click()
        expect(pg.locator(".lesson-plan")).to_be_visible()
        open_kit(pg)
        expect(action(pg,"kit-return")).to_be_visible()
        action(pg,"kit-return").click()
        expect(pg.locator("#kit-title")).to_contain_text("雨がやんだら、川は安全")
        # Real offline reload and worksheet access from both routes.
        ctx.set_offline(True)
        pg.reload(wait_until="load")
        open_plan(pg)
        action(pg,"worksheet-format:weather-compare").click()
        inspect(pg,"compare")
        action(pg,"worksheet-close").click()
        open_kit(pg)
        action(pg,"worksheet-format:weather-teacher").click()
        inspect(pg,"teacher")
        assert pg.evaluate("localStorage.getItem(BOSAI_ENGINE.KEY)")==before
        assert not errors,errors
        browser.close()
        print("PASS RC34 integrated: plan and kit entry, three one-page A4 PDFs, legacy A3, four widths, invalid choices, offline and storage unchanged")
finally:
    server.shutdown()
    server.server_close()
