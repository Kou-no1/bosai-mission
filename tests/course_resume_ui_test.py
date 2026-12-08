"""Isolated dev branch: verify continuation using actual UI activity."""
def verify_resume(page):
    from playwright.sync_api import expect
    home=lambda: page.locator('header .brand-button').click()
    page.set_viewport_size({'width':1280,'height':1000})
    home()
    page.locator('[data-action="path:grade5"]').click()
    page.locator('.grade-step[data-action="path-go:0"]').click()
    expect(page.locator('.grade-context')).to_contain_text('豪雨研究室')
    expect(page.locator('[data-action="research:0"]')).to_have_attribute('aria-pressed','true')
    correct=page.evaluate('BOSAI_CONTENT.research[0].choices.find(c=>c.safe).id')
    page.locator(f'[data-action="research-answer:{correct}"]').click()
    home()
    expect(page.locator('.grade-progress-summary [data-action=grade-next]')).to_contain_text('つづきから')
    page.reload(wait_until='load')
    expect(page.locator('.grade-progress-summary [data-action=grade-next]')).to_contain_text('つづきから')
    page.locator('.grade-progress-summary [data-action=grade-next]').click()
    expect(page.locator('[data-action="research:1"]')).to_have_attribute('aria-pressed','true')
    expect(page.locator('.grade-context')).to_contain_text('1 / 3')
    page.locator('.grade-context [data-action=grade-details]').click()
    assert page.evaluate("document.activeElement.id==='grade-activity-title'")
    page.locator('.grade-activity [data-action="nav:home"]').click()
    expect(page.locator('[data-action="path:grade5"]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-action=grade-free]').click()
    assert page.evaluate("document.activeElement.id==='home-goals-title'")
    assert page.evaluate('JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).settings.learningPath')=='grade5'
    expect(page.locator('.home-purpose-link')).to_have_count(16)
    home()
    for width in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), width
        assert page.locator('.grade-choice,.grade-free-btn,.grade-next-cta').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().width>=48&&e.getBoundingClientRect().height>=48)'),width
    page.locator('[data-action=path-clear]').click()
    print('PASS resume: real research activity, saved resume, next unanswered, course context, free choice without erasing grade, six viewport sizes')
