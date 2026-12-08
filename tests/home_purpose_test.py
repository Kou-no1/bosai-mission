
"""Purpose-first homepage acceptance checks, executed against the exact site."""
def verify_home(page):
    import re
    expected = {
        'nav:mission': ('mission', None),
        'nav:inquiry': ('inquiry', None),
        'nav:timeline': ('timeline', None),
        'nav:guide': ('guide', None),
        **{'lab:'+x: ('lab', x) for x in (
            'discovery','book','storm','research','mechanism','earth','map',
            'region','stock','family','lesson','class')}
    }
    home = lambda: page.locator('header .brand-button').click()
    page.set_viewport_size({'width':1280,'height':900})
    home()
    assert page.locator('.home-purpose-card').count() == 6
    buttons = page.locator('.home-purpose-link')
    assert buttons.count() == 16
    assert set(buttons.evaluate_all("els=>els.map(e=>e.dataset.action.slice(8))")) == set(expected)
    for action, (nav, lab) in expected.items():
        home()
        button=page.locator(f'.home-purpose-link[data-action="home-go:{action}"]')
        assert button.is_visible(), action
        button.focus()
        button.press('Enter')
        assert page.locator(f'nav [data-nav="{nav}"]').get_attribute('aria-current') == 'page', action
        assert page.locator('.home-purpose-card').count() == 0, ('route did not render',action)
        if nav == 'guide':
            assert page.locator('.teacher-guide').is_visible(), action
            assert page.locator('.guide-courses article').count() == 8
        if lab:
            assert page.locator(f'.lab-subjects [data-action="lab:{lab}"]').get_attribute('aria-pressed') == 'true', action
        page.wait_for_function('window.scrollY < 12',timeout=3000)
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        assert page.evaluate('window.scrollY') < 12, (action,page.evaluate('window.scrollY'))
    home()
    for easy in (False, True):
        if easy:
            page.locator('[data-action=toggle-easy]').click()
            assert page.locator('.home-purpose-copy ruby').count() > 0
        for width in (320,375,600,768,1024,1440):
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (width,easy)
            assert page.locator('.home-purpose-link').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=44&&e.getBoundingClientRect().width>=44)'), (width,easy)
            assert page.locator('.home-purpose-link').count() == 16
        if easy:
            page.locator('[data-action=toggle-easy]').click()
    page.set_viewport_size({'width':1280,'height':900})
    assert page.locator('.grade-choice').count()==9
    assert page.locator('.grade-unselected').is_visible()
    assert page.locator('.grade-entry').evaluate("(el)=>el.compareDocumentPosition(document.querySelector('.home-goals')) & Node.DOCUMENT_POSITION_FOLLOWING")
    for grade in ('grade1','grade2','grade3','grade4','grade5','grade6','junior','family','teacher'):
        page.locator(f'[data-action="path:{grade}"]').click()
        assert page.locator(f'[data-action="path:{grade}"]').get_attribute('aria-pressed')=='true'
        assert page.locator('.grade-step').count()==3
        assert page.locator('.grade-step-first').count()==1
        assert page.evaluate('JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).settings.learningPath')==grade
    page.locator('[data-action="path:grade5"]').click()
    for width in (320,375,768,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),width
        assert page.locator('.grade-choice').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=44&&e.getBoundingClientRect().width>=44)')
    page.locator('[data-action="path-go:2"]').click()
    assert page.locator('nav [data-nav="timeline"]').get_attribute('aria-current')=='page'
    home()
    page.reload(wait_until='load')
    assert page.locator('[data-action="path:grade5"]').get_attribute('aria-pressed')=='true'
    page.locator('[data-action="path:grade1"]').click()
    page.locator('[data-action="path-go:1"]').click()
    assert page.locator('nav [data-nav="mission"]').get_attribute('aria-current')=='page'
    assert page.locator('h1').inner_text().strip() == '授業中にゆれた！'
    home()
    page.locator('[data-action="path-clear"]').click()
    assert page.locator('.grade-unselected').is_visible()
    assert page.evaluate("!JSON.parse(localStorage.getItem(BOSAI_ENGINE.KEY)).settings.learningPath")
    print('PASS grade-first home: nine choices, 3 recommended lessons each, direct grade1/5 routes, persistence, clear, 16 free routes and responsive checks')
