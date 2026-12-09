"""RC18: family discussion navigation, status and print separation."""
from playwright.sync_api import expect

def verify_family_practice(page):
    page.set_viewport_size({'width':1280,'height':900})
    home=lambda: page.locator('header .brand-button').click()
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('.practice-home [data-action=practice-open]').click()
    expect(page.locator('.practice-card')).to_have_count(5)
    for w in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        assert page.locator('.practice-card,.practice-footer button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
    for i in range(5):
        page.locator(f'[data-action="practice-step:{i}"]').click()
        if i in (2,4):
            art=page.evaluate(f'BOSAI_CONTENT.sceneMedia[BOSAI_ENGINE.FAMILY_PRACTICE_TASKS[{i}].media]')
            expect(page.locator('.practice-image')).to_have_attribute('data-practice-media','dedicated')
            image=page.locator('.practice-image img')
            expect(image).to_have_attribute('src',art['path'])
            expect(image).to_have_attribute('alt',art['alt'])
            page.wait_for_function('()=>{const i=document.querySelector(".practice-image img");return i?.complete&&i.naturalWidth===768&&i.naturalHeight===512}')
        expect(page.locator('.practice-task > ul > li')).to_have_count(page.evaluate(f'BOSAI_ENGINE.FAMILY_PRACTICE_TASKS[{i}].checks.length'))
        for w in (320,375,768,1440):
            page.set_viewport_size({'width':w,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(i,w)
            assert page.locator('.practice-status-choices button,.practice-mark .flex button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),(i,w)
        if i==0:
            page.locator('[data-action=practice-resource]').click()
            expect(page.locator('nav [data-nav=lab]')).to_have_attribute('aria-current','page')
            home();page.locator('.practice-home [data-action=practice-open]').click()
            page.locator('[data-action="practice-step:0"]').click()
            expect(page.locator('[data-action="practice-mark:pending"]')).to_have_attribute('aria-pressed','true')
            page.locator('[data-action="practice-mark:discussed"]').click()
            expect(page.locator('[data-action="practice-mark:discussed"]')).to_be_focused()
            page.locator('[data-action="practice-mark:pending"]').click()
        page.locator('[data-action="practice-mark:'+('discussed' if i<2 else 'later')+'"]').click()
        page.locator('.practice-header [data-action=practice-menu]').click()
    page.locator('.practice-footer [data-action=practice-summary]').click()
    expect(page.locator('.practice-summary-row[data-state=discussed]')).to_have_count(2)
    expect(page.locator('.practice-summary-row[data-state=later]')).to_have_count(3)
    expect(page.locator('body')).to_have_class(__import__('re').compile('printing-practice'))
    page.emulate_media(media='print')
    expect(page.locator('.practice-summary')).to_be_visible()
    expect(page.locator('.practice-summary-row')).to_have_count(5)
    expect(page.locator('.practice-edit').first).to_be_hidden()
    expect(page.locator('header')).to_be_hidden()
    import re
    pdf=page.pdf(prefer_css_page_size=True,print_background=True)
    count=len(re.findall(rb'/Type\s*/Page\b',pdf))
    assert count==1,('family sheet pages',count)
    page.emulate_media(media='screen')
    # Explicit function body returns undefined: do not let evaluate auto-call a returned function.
    page.evaluate('() => { window.__practicePrint=0; window.__originalPracticePrint=window.print; window.print=()=>{window.__practicePrint+=1;}; }')
    assert page.evaluate('window.__practicePrint')==0
    try:
        assert page.evaluate("matchMedia('screen').matches && !matchMedia('print').matches")
        print_button=page.locator('[data-action=practice-print]')
        expect(print_button).to_be_visible()
        print_button.click()
        expect(page.locator('.practice-summary')).to_be_visible()
        page.wait_for_function('window.__practicePrint===1')
    finally:
        page.evaluate('() => { window.print=window.__originalPracticePrint; delete window.__originalPracticePrint; }')
        page.emulate_media(media='screen')
    home()
    page.locator('.practice-home [data-action=practice-open]').click()
    expect(page.locator('.practice-counts')).to_contain_text('話し合った')
    page.once('dialog',lambda d:d.accept())
    page.locator('[data-action=practice-reset]').click()
    expect(page.locator('.practice-card')).to_have_count(5)
    assert page.locator('.practice-card').evaluate_all("els=>els.every(e=>e.textContent.includes('まだ選んでいない'))")
    page.locator('[data-action="practice-step:0"]').click()
    page.locator('[data-action="practice-mark:discussed"]').click()
    page.reload(wait_until='load')
    page.locator('.practice-home [data-action=practice-open]').click()
    assert page.locator('.practice-card').evaluate_all("els=>els.every(e=>e.textContent.includes('まだ選んでいない'))")
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    home()
    print('PASS RC18 family practice: 5 activities, 6 widths, reference route, status/undo, summary, print view, reset and reload; persistent record unchanged')
