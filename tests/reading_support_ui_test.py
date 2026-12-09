"""RC24: visual consistency, readable low-grade review, speech order and tab-only speed.
Uses a test double for utterance capture; physical device Japanese voices still require QA."""
from playwright.sync_api import expect

def verify_reading_support(page):
    page.set_viewport_size({'width':1280,'height':900})
    home=lambda:page.locator('header .brand-button').click()
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.evaluate("""() => {
      window.__spoken=[];
      window.__oldSpeak=speechSynthesis.speak;
      speechSynthesis.speak=u=>window.__spoken.push({text:u.text,rate:u.rate,lang:u.lang});
    }""")
    try:
        speed=page.locator('[data-action=speech-speed]')
        expect(speed).to_have_attribute('aria-pressed','false')
        speed.click()
        expect(speed).to_have_attribute('aria-pressed','true')
        expect(speed).to_be_focused()
        page.locator('nav [data-nav=mission]').click()
        page.locator('[data-action="start:eq-school"]').click()
        page.locator('.reading-tools [data-action=read-screen]').click()
        spoken=page.evaluate('window.__spoken.at(-1)')
        assert spoken['lang']=='ja-JP' and abs(spoken['rate']-.65)<.001
        labels=page.locator('.choice').evaluate_all("""els=>els.map(b=>{const c=b.cloneNode(true);c.querySelectorAll('rt,rp').forEach(x=>x.remove());return c.textContent.trim().slice(1).trim()})""")
        indices=[spoken['text'].index('選択肢 '+chr(65+i)+'。'+v) for i,v in enumerate(labels)]
        assert indices==sorted(indices)
        home()
        page.locator('[data-action="review-start:grade:1"],.review-home [data-action=review-menu]').first.click()
        if not page.locator('#review-question-title').count():
            page.locator('[data-action="review-start:grade:1"]').click()
        for i in range(6):
            q=page.evaluate(f'BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade","1")[{i}]')
            expect(page.locator('.review-scenario')).to_have_attribute('data-question-id',q['id'])
            media=page.evaluate(f'BOSAI_ENGINE.reviewSceneMedia(BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade","1")[{i}])')
            expect(page.locator('.review-scenario > img')).to_have_count(1 if media else 0)
            expect(page.locator('.review-quiz')).to_have_class(__import__('re').compile('review-easy'))
            for w in (320,375,768,1440):
                page.set_viewport_size({'width':w,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
                assert page.locator('.reading-tools button,.review-option').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
            page.locator('.reading-tools [data-action=read-screen]').click()
            text=page.evaluate('window.__spoken.at(-1).text')
            for j,opt in enumerate(q['options']):assert '選択肢 '+str(j+1)+'。'+opt in text
            page.locator(f'[data-action="review-answer:{q["correct"]}"]').click()
            page.locator('[data-action=review-next]').click()
        home()
        page.locator('.review-home [data-action=review-menu]').click()
        page.locator('[data-action="review-start:grade:2"]').click()
        qs=page.evaluate('BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade","2")')
        for q in qs:
            if q['id']=='rv2-06':
                expect(page.locator('.review-scenario > img')).to_have_count(1)
                expect(page.locator('.review-scenario')).to_have_attribute('data-scene-media','dedicated')
                expect(page.locator('.review-scenario > img')).to_have_attribute('src','assets/review-lightning-schoolyard.webp')
                expect(page.locator('.review-context')).to_contain_text('校庭')
            page.locator(f'[data-action="review-answer:{q["correct"]}"]').click()
            page.locator('[data-action=review-next]').click()
        assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    finally:
        page.evaluate('() => { speechSynthesis.speak=window.__oldSpeak; delete window.__oldSpeak; }')
    page.reload(wait_until='load')
    expect(page.locator('[data-action=speech-speed]')).to_have_attribute('aria-pressed','false')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    print('PASS RC24: 12 low-grade review screens, explicit text-only mismatches, 4 widths, displayed choice speech order, speed tab-local, storage unchanged')
