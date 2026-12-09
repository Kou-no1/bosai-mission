"""RC15 development-only: grades 1–3 and actual print outputs."""
import re
from playwright.sync_api import expect

def verify_lower_grade_lessons(page):
    page.set_viewport_size({'width':1280,'height':1000})
    page.locator('nav [data-nav=guide]').click()
    expect(page.locator('.guide-courses article')).to_have_count(8)
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('.teacher-guide [data-action="lab:lesson"]').click()
    page.locator('.lesson-search [data-action=lesson-filter-reset]').click()
    cases=[('1','grade1-safety','lesson-project:eq-school'),('2','grade2-road','lesson-scene:road'),('3','grade3-fire','lesson-mission:fire-home')]
    for grade,id,dest in cases:
        page.locator(f'[data-action="lesson-grade:{grade}"]').click()
        expect(page.locator('.lesson-grid .lesson-card')).to_have_count(1)
        expect(page.locator(f'[data-action="lesson-select:{id}"]')).to_have_attribute('aria-pressed','true')
        expect(page.locator('.lesson-sequence article')).to_have_count(4)
        page.locator('[data-action=worksheet-open]').first.click()
        expect(page.locator(f'.picture-worksheet[data-picture-lesson="{id}"]')).to_be_visible()
        expect(page.locator('.picture-option')).to_have_count(3)
        expect(page.locator('.picture-paper-figure img')).to_be_visible()
        assert page.locator('.picture-paper-figure img').evaluate('el=>el.complete&&el.naturalWidth>0')
        for paper in ('A4','A3'):
            page.locator(f'[data-action="worksheet-paper:{paper}"]').click()
            for teacher in (False,True):
                if teacher: page.locator('[data-action=worksheet-key]').click()
                expect(page.locator('.picture-correct')).to_have_count(1 if teacher else 0)
                if teacher and grade=='3': expect(page.locator('.picture-paper-choice .picture-answer')).to_contain_text('自分で119番')
                assert paper+' portrait' in page.locator('#worksheet-page-style').evaluate('el=>el.textContent')
                page.emulate_media(media='print')
                try:
                    pdf=page.pdf(prefer_css_page_size=True,print_background=True)
                finally:
                    page.emulate_media(media='screen')
                assert len(re.findall(rb'/Type\s*/Page\b',pdf))==1,(id,paper,teacher)
                if teacher: page.locator('[data-action=worksheet-key]').click()
        page.locator('[data-action=worksheet-close]').click()
        page.locator(f'[data-action="{dest}"]').first.click()
        if dest.startswith('lesson-project:'):
            expect(page.locator('.classroom h2')).to_have_text('授業中にゆれた！')
        elif dest.startswith('lesson-scene:'):
            expect(page.locator('[data-action="discovery:2"]')).to_have_attribute('aria-pressed','true')
        else:
            expect(page.locator('nav [data-nav=mission]')).to_have_attribute('aria-current','page')
            expect(page.locator('h1')).to_have_text('家で煙を見つけた')
        page.locator('nav [data-nav=guide]').click()
        page.locator('.teacher-guide [data-action="lab:lesson"]').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('.lesson-search [data-action=lesson-filter-reset]').click()
    page.locator('header .brand-button').click()
    print('PASS grades 1-3: 3 targeted lessons, 12 single-page printable PDFs, direct activities, safety explanation retained, storage unchanged')
