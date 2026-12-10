"""RC30: teacher-friendly direct worksheet routes; no learner records changed."""
from playwright.sync_api import expect

TOPICS=('quake','tsunami','volcano','slope')
PAIRS=('0~1','0~2','0~3','1~2','1~3','2~3')

def action(page,key):
    return page.locator('[data-action="'+key+'"]')

def open_catalog(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=lab]').click()
    action(page,'lab:mechanism').click()
    action(page,'model-catalog-open').press('Enter')
    expect(page.locator('#science-catalog-title')).to_be_focused()
    expect(page.locator('.science-catalog-topic')).to_have_count(4)
    expect(page.locator('.science-catalog-pair')).to_have_count(6)

def verify_science_catalog(page):
    page.set_viewport_size({'width':1280,'height':900})
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    open_catalog(page)
    action(page,'model-catalog-paper:A3').click()
    action(page,'model-catalog-format:teacher').click()
    seen=set()
    for topic in TOPICS:
        topic_key='model-catalog-topic:'+topic
        action(page,topic_key).press('Enter')
        expect(action(page,topic_key)).to_be_focused()
        expect(action(page,topic_key)).to_have_attribute('aria-pressed','true')
        for width in (320,375,768,1440):
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(topic,width)
            assert page.locator('.science-catalog button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
        for pair in PAIRS:
            key='model-catalog-sheet:'+topic+'/'+pair
            action(page,key).press('Enter')
            expect(page.locator('#science-sheet-title')).to_be_focused()
            sheet=page.locator('.science-sheet')
            expect(sheet).to_have_attribute('data-pair',pair)
            expect(sheet).to_have_attribute('data-paper','A3')
            expect(sheet).to_have_attribute('data-format','teacher')
            expect(page.locator('.science-sheet-example')).to_have_count(3)
            assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els.map(e=>[e.dataset.model,e.dataset.step])')==[[topic,pair[0]],[topic,pair[2]]]
            assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els[0].toDataURL()!==els[1].toDataURL()')
            expect(action(page,'model-sheet-close')).to_have_text('教材一覧に戻る')
            if topic=='quake' and pair=='0~1':
                # Changing a sheet preference is reflected on return to the catalog.
                action(page,'model-sheet-paper:A4').click()
                action(page,'model-sheet-format:student').click()
                expect(page.locator('.science-sheet-example')).to_have_count(0)
                expect(page.locator('.science-sheet-line')).to_have_count(6)
                action(page,'model-sheet-close').click()
                expect(action(page,key)).to_be_focused()
                expect(action(page,'model-catalog-paper:A4')).to_have_attribute('aria-pressed','true')
                expect(action(page,'model-catalog-format:student')).to_have_attribute('aria-pressed','true')
                action(page,key).click()
                expect(page.locator('.science-sheet')).to_have_attribute('data-format','student')
                page.evaluate("""() => {window.__catalogSpeech=[];window.__catalogOldSpeak=speechSynthesis.speak;speechSynthesis.speak=u=>window.__catalogSpeech.push(u.text);}""")
                try:
                    action(page,'read-screen').click()
                    speech=page.evaluate('window.__catalogSpeech.at(-1)')
                    assert '観察ワークシート' in speech and '児童用' in speech and '観察の手がかり。' not in speech
                    action(page,'model-sheet-format:teacher').click()
                    action(page,'read-screen').click()
                    speech=page.evaluate('window.__catalogSpeech.at(-1)')
                    assert '先生用' in speech and '観察の手がかり。' in speech
                finally:
                    page.evaluate("()=>{speechSynthesis.speak=window.__catalogOldSpeak;delete window.__catalogOldSpeak;delete window.__catalogSpeech;}")
                action(page,'model-sheet-paper:A3').click()
            action(page,'model-sheet-close').press('Enter')
            expect(action(page,key)).to_be_focused()
            expect(action(page,topic_key)).to_have_attribute('aria-pressed','true')
            seen.add(topic+'/'+pair)
    assert len(seen)==24
    page.evaluate("action('model-catalog-sheet:quake/3~0')")
    expect(page.locator('#science-catalog-title')).to_be_visible()
    page.evaluate("action('model-catalog-paper:invalid')")
    expect(action(page,'model-catalog-paper:A3')).to_have_attribute('aria-pressed','true')
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,'science-catalog-open').click()
    expect(page.locator('#science-catalog-title')).to_be_visible()
    expect(action(page,'model-catalog-paper:A4')).to_have_attribute('aria-pressed','true')
    expect(action(page,'model-catalog-format:student')).to_have_attribute('aria-pressed','true')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC30: 24 direct science sheet routes, two entrances, preference return, four widths, speech, invalid actions and no storage writes')

def verify_science_catalog_offline(page):
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    open_catalog(page)
    action(page,'model-catalog-topic:volcano').click()
    action(page,'model-catalog-sheet:volcano/1~3').click()
    expect(page.locator('.science-sheet')).to_have_attribute('data-pair','1~3')
    expect(page.locator('.science-sheet-sources')).to_be_visible()
    assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els[0].toDataURL()!==els[1].toDataURL()')
    action(page,'model-sheet-close').click()
    expect(page.locator('#science-catalog-title')).to_be_visible()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC30 offline science catalog and worksheet')
