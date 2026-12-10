"""Real Chromium HTTP + service worker smoke test; no mocks or policy bypass.
Run on a machine allowing localhost. Set CHROMIUM_PATH if using system Chromium.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from tempfile import TemporaryDirectory
import os, shutil, sys, json
from playwright.sync_api import sync_playwright
from home_purpose_test import verify_home
from timeline_ui_test import verify_timeline
from grade_progress_ui_test import verify_grade_progress
from course_resume_ui_test import verify_resume
from classroom_kit_ui_test import verify_classroom_kit
from lower_grade_lessons_ui_test import verify_lower_grade_lessons
from review_center_ui_test import verify_review_center
from family_practice_ui_test import verify_family_practice
from inquiry_project_ui_test import verify_inquiry_project
from teacher_kit_ui_test import verify_teacher_kit
from home_shortcuts_ui_test import verify_home_shortcuts
from reading_support_ui_test import verify_reading_support
from mechanism_compare_ui_test import verify_mechanism_compare
from volcano_cutaway_ui_test import verify_volcano_cutaway
from science_sheet_ui_test import verify_science_sheet
from science_catalog_ui_test import verify_science_catalog,verify_science_catalog_offline
from science_board_ui_test import verify_science_board,verify_science_board_offline
from science_lesson_ui_test import verify_science_lesson,verify_science_lesson_offline
from weather_lesson_ui_test import verify_weather_lesson,verify_weather_lesson_offline
ROOT=Path(os.environ.get('BOSAI_SITE_ROOT',str(Path(__file__).resolve().parents[1]))).resolve()
VERSION=json.loads((ROOT/'release-manifest.json').read_text(encoding='utf-8'))['version']
FILES=['index.html','guide.html','style.css','data/content.js','engine.js','app.js','manifest.webmanifest','favicon.png','icon-192.png','icon-512.png','assets/room.webp','assets/school.webp','assets/road.webp','assets/town.webp','assets/geo-fault.webp','assets/geo-coast.webp','assets/geo-volcano.webp','assets/geo-slope.webp','assets/review-quake-classroom.webp','assets/review-quake-road.webp','assets/review-lightning-schoolyard.webp','assets/review-corridor-before-fire.webp','assets/review-quake-after-classroom.webp','assets/review-fire-call-safe.webp','assets/family-emergency-bag.webp','assets/family-disaster-meeting.webp','assets/science-volcano-cutaway.webp','sw.js']
with TemporaryDirectory() as tmp:
    root=Path(tmp); site=root/'bosai';site.mkdir()
    for f in FILES:
        dst=site/f;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/f,dst)
    final=(site/'sw.js').read_text(); old=final.replace(VERSION,'v1.0.0-qa-before');assert old!=final;(site/'sw.js').write_text(old)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp));Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/bosai/'
    try:
        with sync_playwright() as p:
            opts={'headless':True,'args':['--no-sandbox']}
            if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
            elif Path('/usr/bin/chromium').exists():opts['executable_path']='/usr/bin/chromium'
            b=p.chromium.launch(**opts);c=b.new_context(service_workers='allow');pg=c.new_page();pg.set_default_timeout(20000)
            page_errors=[];pg.on('pageerror',lambda e:page_errors.append(str(e)))
            try:
                pg.goto(url,wait_until='load',timeout=15000)
            except Exception as exc:
                print('HTTP navigation did not complete:',exc);raise
            pg.locator('h1').wait_for();pg.wait_for_function('!!navigator.serviceWorker.controller');pg.wait_for_function("document.querySelector('#connection-status').textContent.includes('準備済み')")
            keys=pg.evaluate('caches.keys()');oldkey=next(k for k in keys if k.endswith('qa-before'))
            assert pg.evaluate('async key=>(await (await caches.open(key)).keys()).length',oldkey)==28
            # Run the new feature and existing home suite independently so a failing
            # older screen never hides the timeline diagnostics. Either failure still blocks release.
            failures=[]
            for verify in (verify_timeline,verify_home,verify_grade_progress,verify_resume,verify_classroom_kit,verify_lower_grade_lessons,verify_review_center,verify_family_practice,verify_inquiry_project,verify_teacher_kit,verify_home_shortcuts,verify_reading_support,verify_mechanism_compare,verify_science_sheet,verify_volcano_cutaway,verify_science_catalog,verify_science_board,verify_science_lesson,verify_weather_lesson):
                pg.emulate_media(media='screen')
                try:
                    verify(pg)
                except Exception as exc:
                    import traceback
                    traceback.print_exc()
                    failures.append(verify.__name__+': '+str(exc))
                    pg.emulate_media(media='screen')
                    pg.reload(wait_until='load')
                finally:
                    pg.emulate_media(media='screen')
            assert not page_errors, page_errors
            assert not failures, failures
            pg.locator('nav [data-nav=mission]').click();pg.locator('[data-action="start:eq-school"]').click()
            pg.locator('[data-action="answer:desk"]').click();pg.locator('[data-action=next]').click()
            data=pg.evaluate('BOSAI_CONTENT.missions.find(m=>m.id==="eq-school").steps[1].choices.find(c=>c.safe).id');pg.locator(f'[data-action="answer:{data}"]').click();pg.locator('[data-action=next]').click()
            assert pg.evaluate('JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).completed["eq-school"]')
            c.set_offline(True);pg.reload(wait_until='load');pg.locator('h1').wait_for();assert 'オフライン' in pg.locator('#connection-status').inner_text();assert pg.locator('.hero-picture img').evaluate('x=>x.complete&&x.naturalWidth>0')
            assert pg.evaluate('async p=>{const r=await fetch(p);const i=await createImageBitmap(await r.blob());return r.ok&&i.width===1672&&i.height===941}','assets/science-volcano-cutaway.webp')
            verify_volcano_cutaway(pg)  # Real offline UI navigation, not just asset fetch.
            verify_science_catalog_offline(pg)
            verify_science_board_offline(pg)
            verify_science_lesson_offline(pg)
            verify_weather_lesson_offline(pg)
            for asset in ['assets/review-quake-classroom.webp','assets/review-quake-road.webp','assets/review-lightning-schoolyard.webp','assets/review-corridor-before-fire.webp','assets/review-quake-after-classroom.webp','assets/review-fire-call-safe.webp','assets/family-emergency-bag.webp','assets/family-disaster-meeting.webp']:
                assert pg.evaluate('async p=>{const r=await fetch(p);const i=await createImageBitmap(await r.blob());return r.ok&&i.width===768&&i.height===512}',asset),asset
            pg.locator('nav [data-nav=lab]').click();pg.locator('.subjects [data-action="lab:storm"]').click();assert pg.locator('[data-action^="storm-answer:"]').count()>=2
            assert pg.evaluate('JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).completed["eq-school"]')
            pg.goto(url+'guide.html');assert '教材紹介' in pg.title();c.set_offline(False);pg.goto(url);pg.wait_for_function('!!navigator.serviceWorker.controller')
            pg.evaluate("async()=>{await caches.open('another-app');await caches.open('manabitane-bosai-mission-scope:%2Fother%2F:v1.0.0-qa-before')}")
            (site/'sw.js').write_text(final);pg.evaluate('async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}')
            pg.wait_for_function('async()=>!!(await navigator.serviceWorker.getRegistration()).waiting');pg.wait_for_function("document.querySelector('#connection-status').textContent.includes('新しい版')")
            assert oldkey in pg.evaluate('caches.keys()');pg.close();pg=c.new_page();pg.goto(url);pg.wait_for_function('!!navigator.serviceWorker.controller');pg.wait_for_function('async()=>!(await navigator.serviceWorker.getRegistration()).waiting');pg.wait_for_function('async key=>!(await caches.keys()).includes(key)',arg=oldkey)
            keys=pg.evaluate('caches.keys()');assert 'another-app' in keys and 'manabitane-bosai-mission-scope:%2Fother%2F:v1.0.0-qa-before' in keys and any(k.endswith(VERSION) for k in keys)
            assert pg.evaluate('JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).completed["eq-school"]')
            assert not page_errors, page_errors
            print('PASS HTTP navigation, 28 precache entries, actual localStorage, offline reload/image/guide/storm, waiting update, activation, scoped cache, preserved history')
            b.close()
    finally:server.shutdown();server.server_close()
