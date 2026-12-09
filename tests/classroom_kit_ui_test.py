"""RC14 isolated UI and paper-kit acceptance. No real user records."""
import re
from playwright.sync_api import expect

def verify_classroom_kit(page):
    page.set_viewport_size({'width':1280,'height':1000})
    home=lambda: page.locator('header .brand-button').click()
    home()
    page.locator('[data-action="path:grade1"]').click()
    # Existing progress may already contain all grade1 steps; use grade2 for easy-start.
    page.locator('[data-action="path:grade2"]').click()
    expect(page.locator('[data-action=grade-easy-start]')).to_be_visible()
    page.locator('[data-action=grade-easy-start]').click()
    assert page.locator('body').evaluate("el=>el.classList.contains('easy')")
    assert page.evaluate("JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).settings.level")=='easy'
    home()
    page.locator('[data-action=toggle-easy]').click()
    page.locator('[data-action=path-clear]').click()

    page.locator('nav [data-nav=timeline]').click()
    before=page.evaluate("localStorage.getItem(BOSAI_ENGINE.KEY)")
    page.locator('[data-action=tl-practice-toggle]').click()
    page.locator('[data-action=tl-practice-select]').click()
    page.locator('[data-action=tl-practice-place]').click()
    expect(page.locator('.tl-practice-placed')).to_be_visible()
    page.locator('[data-action=tl-practice-reset]').click()
    page.locator('[data-action=tl-practice-toggle]').click()
    assert page.evaluate("localStorage.getItem(BOSAI_ENGINE.KEY)")==before

    page.locator('nav [data-nav=guide]').click()
    page.locator('.teacher-guide [data-action="lab:lesson"]').click()
    expect(page.locator('.lesson-grid .lesson-card')).to_have_count(8)
    page.locator('[data-action="lesson-grade:4"]').click()
    expect(page.locator('.lesson-grid .lesson-card')).to_have_count(2)
    page.locator('[data-action="lesson-topic:earth"]').click()
    expect(page.locator('.lesson-empty')).to_be_visible()
    expect(page.locator('.lesson-plan')).to_have_count(0)
    page.locator('.lesson-empty [data-action=lesson-filter-reset]').click()
    page.locator('[data-action="lesson-grade:6"]').click()
    expect(page.locator('.lesson-grid .lesson-card')).to_have_count(3)
    page.locator('[data-action="lesson-topic:earth"]').click()
    expect(page.locator('.lesson-grid .lesson-card')).to_have_count(1)
    expect(page.locator('.lesson-plan')).to_contain_text('大地はどのように変化する？')
    for width in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
        small=page.locator('.lesson-filter,.lesson-filter-reset,.lesson-catalog-card').evaluate_all('els=>els.map(e=>({label:e.textContent.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})).filter(e=>e.w<48||e.h<48)')
        assert not small,(width,small)
    page.locator('.lesson-search [data-action=lesson-filter-reset]').click()
    page.locator('[data-action="lesson-select:integrated"]').click()
    page.locator('[data-action=worksheet-open]').click()
    expect(page.locator('.ws-timeline')).to_be_visible()
    for paper in ('A4','A3'):
        page.locator(f'[data-action="worksheet-paper:{paper}"]').click()
        for mode in ('cards','board'):
            page.locator(f'[data-action="worksheet-format:{mode}"]').click()
            expect(page.locator('.tl-paper-sheet')).to_be_visible()
            expect(page.locator('[data-paper-card]')).to_have_count(18 if mode=='cards' else 0)
            expect(page.locator('[data-paper-stage]')).to_have_count(5 if mode=='board' else 0)
            expected_size=paper+(' landscape' if mode=='board' else ' portrait')
            assert expected_size in page.locator('#worksheet-page-style').evaluate('el=>el.textContent')
            page.emulate_media(media='print')
            try:
                pdf=page.pdf(prefer_css_page_size=True,print_background=True)
            finally:
                page.emulate_media(media='screen')
            count=len(re.findall(rb'/Type\s*/Page\b',pdf))
            assert count==1,(paper,mode,count)
    page.locator('[data-action="worksheet-format:work"]').click()
    expect(page.locator('.ws-timeline')).to_be_visible()
    page.locator('[data-action=worksheet-key]').click()
    expect(page.locator('.ws-timeline')).to_contain_text('レベル5')
    page.locator('[data-action=worksheet-close]').click()
    expect(page.locator('.lesson-plan')).to_be_visible()
    home()
    print('PASS classroom kit: explicit easy start, practice without storage changes, grade/topic filters, 6 viewport checks, 4 single-page printable PDFs and original worksheet')
