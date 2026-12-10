"""RC35 standalone social map worksheets: A4, no persistence, map-data parity."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os
import fitz
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("BOSAI_RC35_OUTPUT","artifacts/rc35-social-print"))
OUT.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/docs/worksheets/rc35-social-map-worksheet.html"
try:
    with sync_playwright() as p:
        opts={"headless":True}
        if os.environ.get("CHROMIUM_PATH"):
            opts["executable_path"]=os.environ["CHROMIUM_PATH"]
        elif Path("/usr/bin/chromium").exists():
            opts["executable_path"]="/usr/bin/chromium"
        browser=p.chromium.launch(**opts)
        ctx=browser.new_context(service_workers="block")
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url,wait_until="load")
        expect(page.locator("#print")).to_be_enabled()
        before=page.evaluate("JSON.stringify(localStorage)")
        expected=page.evaluate("BOSAI_CONTENT.mapCells.map(c=>({id:c.id,zone:c.zone,label:c.label}))")
        for mode in ("read","research","teacher","read"):
            page.locator(f'[data-sheet="{mode}"]').click()
            expect(page.locator("#sheet")).to_have_attribute("data-mode",mode)
            expect(page.locator(f'[data-sheet="{mode}"]')).to_have_attribute("aria-pressed","true")
            expect(page.locator("#sheet [data-cell]")).to_have_count(0 if mode=="research" else 9)
            if mode!="research":
                for cell in expected:
                    loc=page.locator(f'[data-cell="{cell["id"]}"]')
                    assert cell["zone"] in loc.get_attribute("class").split()
                    expect(loc).to_contain_text(cell["label"])
                expect(page.locator("#sheet .facility tbody tr")).to_have_count(2)
            if mode=="read":
                assert all(not x.strip() for x in page.locator("#sheet .facility td").all_text_contents())
                expect(page.locator("#sheet .answer")).to_have_count(0)
            if mode=="research":
                expect(page.locator("#sheet .grid-note")).to_be_visible()
                expect(page.locator("#sheet .answer")).to_have_count(0)
            if mode=="teacher":
                assert page.locator("#sheet .facility td").all_text_contents()==["指定あり","資料からは不明","指定なし","指定あり"]
                expect(page.locator("#sheet .answer")).to_have_count(3)
                expect(page.locator("#sheet .sources li")).to_have_count(4)
            for width in (320,375,768,1440):
                page.set_viewport_size({"width":width,"height":900})
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(mode,width)
                assert page.locator(".controls button").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)")
            page.set_viewport_size({"width":1000,"height":900})
            page.emulate_media(media="print")
            try:
                expect(page.locator(".controls")).to_be_hidden()
                expect(page.locator("#sheet .notice")).to_be_visible()
                pdf=page.pdf(path=str(OUT/f"{mode}.pdf"),prefer_css_page_size=True,print_background=True)
                with fitz.open(stream=pdf,filetype="pdf") as doc:
                    assert len(doc)==1,(mode,len(doc))
                    assert abs(doc[0].rect.width-595.3)<3 and abs(doc[0].rect.height-841.9)<3,(mode,doc[0].rect)
                    txt=doc[0].get_text()
                    assert "架空" in txt and "レビュー前" in txt and "\ufffd" not in txt,(mode,txt)
                    for suffix,cs in (("color",fitz.csRGB),("gray",fitz.csGRAY)):
                        doc[0].get_pixmap(dpi=150,colorspace=cs,alpha=False).save(str(OUT/f"{mode}-{suffix}.png"))
            finally:
                page.emulate_media(media="screen")
        assert page.evaluate("JSON.stringify(localStorage)")==before
        assert not errors,errors
        browser.close()
        print("PASS RC35: three A4 pages, four widths, original map parity, unknown designation, no storage writes; visual review separate.")
finally:
    server.shutdown()
    server.server_close()
