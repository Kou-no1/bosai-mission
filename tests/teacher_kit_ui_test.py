"""RC20 teacher-only session, existing routes, print sheets and storage isolation."""
import re
from playwright.sync_api import expect

def verify_teacher_kit(page):
    page.set_viewport_size({'width':1280,'height':900})
    home=lambda:page.locator('header .brand-button').click()
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('nav [data-nav=guide]').click()
    page.locator('.teacher-guide [data-action=kit-open]').click()
    expect(page.locator('.kit-card')).to_have_count(8)
    page.locator('[data-action="kit-grade:1"]').click()
    expect(page.locator('.kit-card')).to_have_count(1)
    page.locator('[data-action="kit-topic:earth"]').click()
    expect(page.locator('.kit-empty')).to_be_visible()
    page.locator('[data-action=kit-filter-reset]').click()
    expect(page.locator('.kit-card')).to_have_count(8)
    for w in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        assert page.locator('.kit-filter,.kit-card,.kit-footer button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
    ids=page.evaluate('BOSAI_CONTENT.lessons.map(l=>l.id)')
    for id in ids:
        page.locator(f'[data-action="kit-select:{id}"]').click()
        expect(page.locator('.kit-check')).to_have_count(9)
        expect(page.locator('.kit-stage')).to_have_count(page.evaluate(f'BOSAI_CONTENT.lessons.find(l=>l.id==="{id}").stages.length'))
        page.locator('[data-action="kit-check:official"]').click()
        expect(page.locator('[data-action="kit-check:official"]')).to_have_attribute('aria-pressed','true')
        expect(page.locator('[data-action="kit-check:official"]')).to_be_focused()
        if id=='grade1-safety':
            for w in (320,375,768,1440):
                page.set_viewport_size({'width':w,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
                assert page.locator('.kit-check,.kit-resource,.kit-stage-launch,.kit-footer button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
            page.locator('[data-action="kit-resource:student"]').click()
            expect(page.locator('.picture-worksheet')).to_be_visible()
            expect(page.locator('.picture-correct')).to_have_count(0)
            page.locator('.kit-return [data-action=kit-return]').click()
            expect(page.locator('[data-action="kit-check:official"]')).to_have_attribute('aria-pressed','true')
            page.locator('[data-action="kit-resource:teacher"]').click()
            expect(page.locator('.picture-correct')).to_have_count(1)
            page.locator('.kit-return [data-action=kit-return]').click()
            page.locator('[data-action="kit-stage:0"]').click()
            expect(page.locator('.kit-return')).to_be_visible()
            page.locator('.kit-return [data-action=kit-return]').click()
            page.locator('[data-action=kit-followup]').click()
            expect(page.locator('.practice-card')).to_have_count(5)
            page.locator('.kit-return [data-action=kit-return]').click()
        page.locator('.kit-head [data-action=kit-sheet]').click()
        expect(page.locator('.kit-paper-checks section')).to_have_count(3)
        assert 'A4 portrait' in page.locator('#worksheet-page-style').evaluate('el=>el.textContent')
        page.emulate_media(media='print')
        pdf=page.pdf(prefer_css_page_size=True,print_background=True)
        count=len(re.findall(rb'/Type\s*/Page\b',pdf))
        assert count==1,(id,count)
        page.emulate_media(media='screen')
        page.locator('.kit-sheet [data-action=kit-menu]').click()
    page.locator('[data-action="kit-select:grade1-safety"]').click()
    expect(page.locator('[data-action="kit-check:official"]')).to_have_attribute('aria-pressed','true')
    page.once('dialog',lambda d:d.accept())
    page.locator('[data-action=kit-reset]').click()
    expect(page.locator('[data-action="kit-check:official"]')).to_have_attribute('aria-pressed','false')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.reload(wait_until='load')
    page.locator('nav [data-nav=guide]').click()
    page.locator('.teacher-guide [data-action=kit-open]').click()
    page.locator('[data-action="kit-select:grade3-fire"]').click()
    expect(page.locator('[data-action="kit-check:official"]')).to_have_attribute('aria-pressed','false')
    home()
    print('PASS RC20: 8 lesson packages, filters, 9 checks, direct student/teacher worksheet and stage/household links, 8 single-page PDFs, storage unchanged')
