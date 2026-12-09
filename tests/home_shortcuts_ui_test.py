"""RC22: direct routes, keyboard focus, responsive navigation, exact review resume."""
from playwright.sync_api import expect

def verify_home_shortcuts(page):
    page.set_viewport_size({'width':1280,'height':900})
    home=lambda:page.locator('header .brand-button').click()
    go=lambda id:page.locator(f'[data-action="home-shortcut:{id}"]')
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    expect(page.locator('.home-shortcut')).to_have_count(6)
    expect(page.locator('.home-purpose-link')).to_have_count(16)
    expect(page.locator('.grade-choice')).to_have_count(9)
    for w in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        assert page.locator('.home-shortcut').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
    go('grade').press('Enter')
    expect(page.locator('#path-title')).to_be_focused()
    go('purpose').press('Enter')
    expect(page.locator('#home-goals-title')).to_be_focused()
    for id,selector in [('practice','.practice-card'),('project','.project-card'),('teacher','.kit-card')]:
        home()
        go(id).press('Enter')
        expect(page.locator(selector).first).to_be_visible()
    home()
    go('review').press('Enter')
    expect(page.locator('.review-grade')).to_have_count(6)
    page.locator('[data-action="review-start:grade:3"]').click()
    expect(page.locator('#review-question-title')).to_contain_text('1 / 6')
    q=page.evaluate('BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade","3")[0].correct')
    page.locator(f'[data-action="review-answer:{q}"]').click()
    page.locator('[data-action=review-next]').click()
    expect(page.locator('#review-question-title')).to_contain_text('2 / 6')
    home()
    expect(go('review')).to_contain_text('復習をつづける')
    go('review').press('Enter')
    expect(page.locator('#review-question-title')).to_contain_text('2 / 6')
    home()
    page.locator('.review-resume-home [data-action=review-open-resume]').click()
    expect(page.locator('#review-question-title')).to_contain_text('2 / 6')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.reload(wait_until='load')
    expect(go('review')).to_contain_text('復習する')
    expect(page.locator('.review-resume-home')).to_have_count(0)
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    print('PASS RC22: six direct entries, keyboard focus, six widths, exact tab-only review resume, original routes and storage unchanged')
