"""Actual image and five selected zoom regions; no persistent state changes."""
from playwright.sync_api import expect
def verify_volcano_cutaway(page):
    page.set_viewport_size({'width':1280,'height':900})
    page.locator('header .brand-button').click()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('nav [data-nav=lab]').click()
    page.locator('.lab-subjects [data-action="lab:book"]').click()
    page.locator('[data-action="book-open:volcano"]').click()
    expect(page.locator('.cutaway-button')).to_have_count(5)
    expect(page.locator('.cutaway-warning')).to_contain_text('観測データではありません')
    image=page.locator('.cutaway-window img')
    page.wait_for_function('()=>{const i=document.querySelector(".cutaway-window img");return i?.complete&&i.naturalWidth===1672&&i.naturalHeight===941}')
    assert image.get_attribute('alt')
    views=page.evaluate("BOSAI_ENGINE.VOLCANO_CUTAWAY_VIEWS")
    for v in views:
        key=v['id']
        button=page.locator(f'[data-action="book-cutaway:{key}"]')
        button.press('Enter')
        expect(button).to_be_focused()
        expect(button).to_have_attribute('aria-pressed','true')
        expect(page.locator('.cutaway-figure')).to_have_attribute('data-cutaway-view',key)
        assert image.evaluate('e=>e.style.transform')==f"scale({v['scale']})"
        assert image.evaluate('e=>e.style.transformOrigin')==f"{v['x']}% {v['y']}%"
        expected=page.evaluate('(id)=>BOSAI_ENGINE.volcanoCutawayView(BOSAI_CONTENT,id)',key)
        shown=page.locator('.cutaway-explain').evaluate("""e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(x=>x.remove());return c.textContent;}""")
        assert expected['prompt'] in shown and expected['explanation'] in shown
        page.wait_for_function('()=>{const i=document.querySelector(".cutaway-window img");return i?.complete&&i.naturalWidth===1672&&i.naturalHeight===941}')
        assert page.locator('.cutaway-window').evaluate("""e=>{const r=e.getBoundingClientRect(),i=e.firstElementChild.getBoundingClientRect();return i.left<=r.left+2&&i.top<=r.top+2&&i.right>=r.right-2&&i.bottom>=r.bottom-2;}"""),key
        for w in (320,375,768,1440):
            page.set_viewport_size({'width':w,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(key,w)
            assert page.locator('.cutaway-button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
    page.evaluate("""() => {window.__cutawaySpeech=[];window.__cutawayOldSpeak=speechSynthesis.speak;speechSynthesis.speak=u=>window.__cutawaySpeech.push(u.text);}""")
    try:
        page.locator('[data-action=book-cutaway-speak]').click()
        speech=page.evaluate('window.__cutawaySpeech.at(-1)')
        expected=page.evaluate("BOSAI_ENGINE.volcanoCutawayView(BOSAI_CONTENT,'surface')")
        assert expected['prompt'] in speech and expected['explanation'] in speech
        assert '概念イラスト' in speech
    finally:
        page.evaluate("()=>{speechSynthesis.speak=window.__cutawayOldSpeak;delete window.__cutawayOldSpeak;delete window.__cutawaySpeech;}")
    page.emulate_media(media='print')
    try:
        expect(page.locator('.cutaway-screen-caption')).to_be_hidden()
        expect(page.locator('.cutaway-print-caption')).to_be_visible()
        assert image.evaluate("e=>getComputedStyle(e).transform")=='none'
    finally:
        page.emulate_media(media='screen')
    expect(page.locator('.cutaway-figure')).to_have_attribute('data-cutaway-view','surface')
    page.evaluate("action('book-cutaway:invalid')")
    expect(page.locator('.cutaway-figure')).to_have_attribute('data-cutaway-view','surface')
    page.locator('[data-action=book-list]').click()
    page.locator('[data-action="book-open:volcano"]').click()
    expect(page.locator('.cutaway-figure')).to_have_attribute('data-cutaway-view','overview')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC29: full-resolution illustration, five zoom views, four widths, keyboard focus, speech, invalid actions, reset and unchanged storage')
