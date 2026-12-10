"""RC34 dev-only printable weather worksheets; no production staging or storage writes.
Run: python tests/rc34_weather_print_test.py
Requires Playwright Chromium and PyMuPDF for PDF raster/greyscale previews.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import os, re
import fitz
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("BOSAI_RC34_OUTPUT","artifacts/rc34-weather-print"))
OUT.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/docs/worksheets/rc34-weather-worksheet.html"
try:
    with sync_playwright() as p:
        opts={"headless":True,"args":["--no-sandbox"]}
        if os.environ.get("CHROMIUM_PATH"):
            opts["executable_path"]=os.environ["CHROMIUM_PATH"]
        elif Path("/usr/bin/chromium").exists():
            opts["executable_path"]="/usr/bin/chromium"
        browser=p.chromium.launch(**opts)
        context=browser.new_context(service_workers="block")
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url,wait_until="load")
        expect(page.locator("#print")).to_be_enabled()
        before=page.evaluate("JSON.stringify(localStorage)")
        expect(page.locator("#sheet")).to_have_attribute("data-mode","predict")
        for mode in ("predict","compare","teacher","predict"):
            page.locator(f'[data-sheet="{mode}"]').click()
            expect(page.locator("#sheet")).to_have_attribute("data-mode",mode)
            expect(page.locator(f'[data-sheet="{mode}"]')).to_have_attribute("aria-pressed","true")
            expect(page.locator("#sheet .answer")).to_have_count(2 if mode=="teacher" else 0)
            expect(page.locator("#sheet tr[data-time]")).to_have_count(1 if mode=="predict" else 3)
            expect(page.locator("#sheet tr[data-time=lag]")).to_have_count(0 if mode=="predict" else 1)
            expect(page.locator("#sheet .chart")).to_have_count(0 if mode=="predict" else 2)
            expect(page.locator("#sheet tr[data-time=stay]")).to_contain_text("45")
            if mode=="predict":
                assert "2.9" not in page.locator("#sheet").inner_text()
                assert "39 mm" not in page.locator("#sheet").inner_text()
            if mode=="compare":
                expect(page.locator("#sheet .delta .blank")).to_have_count(3)
                assert "39 mm 減少" not in page.locator("#sheet").inner_text()
            if mode=="teacher":
                for s in ("39 mm 減少","23 mm 減少","0.5 m 増加"):
                    expect(page.locator("#sheet .delta")).to_contain_text(s)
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
                path=OUT/f"{mode}.pdf"
                pdf=page.pdf(path=str(path),prefer_css_page_size=True,print_background=True)
                assert len(re.findall(rb"/Type\s*/Page\b",pdf))==1,(mode,"expected one A4 page")
                box=re.search(rb"/MediaBox\s*\[([^\]]+)\]",pdf)
                assert box,(mode,"MediaBox missing")
                coords=[float(x) for x in box.group(1).split()]
                assert abs(coords[2]-595.3)<3 and abs(coords[3]-841.9)<3,(mode,coords)
                with fitz.open(stream=pdf,filetype="pdf") as doc:
                    assert len(doc)==1
                    extracted=doc[0].get_text()
                    assert "架空" in extracted and "レビュー前" in extracted,(mode,"Japanese text missing")
                    assert "\ufffd" not in extracted,(mode,"replacement character")
                    for suffix,colorspace in (("color",fitz.csRGB),("gray",fitz.csGRAY)):
                        doc[0].get_pixmap(dpi=150,colorspace=colorspace,alpha=False).save(str(OUT/f"{mode}-{suffix}.png"))
            finally:
                page.emulate_media(media="screen")
        assert page.evaluate("JSON.stringify(localStorage)")==before
        assert not errors,errors
        browser.close()
        print("PASS RC34: three one-page A4 sheets, staged content, four widths, exact existing values, no storage writes; raster previews require visual inspection.")
finally:
    server.shutdown()
    server.server_close()
