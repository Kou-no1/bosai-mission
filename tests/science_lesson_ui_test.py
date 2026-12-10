"""RC32: real lesson plan and teacher kit routes, exact material selection, return, offline."""
from playwright.sync_api import expect

def action(page,key):
    return page.locator('[data-action="'+key+'"]')

def open_plan(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,'guide-lesson:earth-science').click()
    expect(page.locator('.lesson-plan-title h2')).to_contain_text('大地はどのように変化する')
    expect(page.locator('.science-lesson-tools')).to_have_count(4)
    expect(page.locator('.science-lesson-link')).to_have_count(10)

def open_kit(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,'kit-open').first.click()
    action(page,'kit-select:earth-science').click()
    expect(page.locator('#kit-title')).to_contain_text('大地はどのように変化する')
    expect(page.locator('.science-lesson-tools')).to_have_count(4)
    expect(page.locator('.science-lesson-link')).to_have_count(10)

def inspect_destination(page,x):
    if x['mode']=='board':
        expect(page.locator('.science-board')).to_have_attribute('data-phase',str(x['phase']))
        expect(page.locator('.science-board')).to_have_attribute('data-pair',x['pair'])
        expect(page.locator('.science-board canvas')).to_have_count(1 if x['phase']==0 else 2)
        assert page.locator('.science-board canvas').first.get_attribute('data-model')==x['topic']
        expect(page.locator('.science-board-explanation')).to_have_count(1 if x['phase']==2 else 0)
        expect(page.locator('#science-board-title')).to_be_focused()
    elif x['mode']=='sheet':
        expect(page.locator('.science-sheet')).to_have_attribute('data-pair',x['pair'])
        expect(page.locator('.science-sheet')).to_have_attribute('data-format','student')
        expect(page.locator('.science-sheet-line')).to_have_count(6)
        expect(page.locator('.science-sheet-example')).to_have_count(0)
        assert page.locator('.science-sheet-diagram canvas').first.get_attribute('data-model')==x['topic']
        expect(page.locator('#science-sheet-title')).to_be_focused()
    else:
        assert x['mode']=='book'
        if x['topic']=='volcano':
            expect(page.locator('#volcano-book-title')).to_be_visible()
            expect(page.locator('.volcano-cutaway')).to_be_visible()
        else:
            expect(action(page,'book-mechanism:earthquake')).to_be_visible()
    expect(action(page,'science-lesson-return')).to_be_visible()

def verify_science_lesson(page):
    page.set_viewport_size({'width':1280,'height':900})
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    links=page.evaluate('BOSAI_ENGINE.SCIENCE_LESSON_LINKS')
    assert len(links)==10
    for origin,opener in [('plan',open_plan),('kit',open_kit)]:
        opener(page)
        for width in (320,375,768,1440):
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(origin,width)
            assert page.locator('.science-lesson-link').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
        for x in links:
            key='science-lesson-launch:'+x['id']
            expect(page.locator('[data-science-lesson-stage="'+str(x['stage'])+'"] '+ '[data-action="'+key+'"]')).to_have_count(1)
            action(page,key).press('Enter')
            inspect_destination(page,x)
            expect(action(page,'science-lesson-return')).to_have_text('授業パッケージに戻る' if origin=='kit' else '45分の授業案に戻る')
            action(page,'science-lesson-return').click()
            expect(action(page,key)).to_be_focused()
            expect(page.locator('.science-lesson-link')).to_have_count(10)
        page.evaluate("action('science-lesson-launch:invalid')")
        expect(page.locator('.science-lesson-link')).to_have_count(10)
    page.locator('header .brand-button').click()
    page.evaluate("action('science-lesson-launch:quake-predict');action('science-lesson-return')")
    expect(page.locator('.science-board')).to_have_count(0)
    expect(page.locator('.science-lesson-return')).to_have_count(0)
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    print('PASS RC32: 20 direct lesson launches (10 each), phases, diagrams, return focus, four widths, invalid routes, storage unchanged')

def verify_science_lesson_offline(page):
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    open_plan(page)
    action(page,'science-lesson-launch:volcano-predict').click()
    expect(page.locator('.science-board')).to_have_attribute('data-phase','0')
    expect(page.locator('.science-board canvas')).to_have_count(1)
    action(page,'science-lesson-return').click()
    action(page,'science-lesson-launch:volcano-sheet').click()
    expect(page.locator('.science-sheet')).to_have_attribute('data-pair','0~3')
    action(page,'science-lesson-return').click()
    expect(page.locator('.science-lesson-link')).to_have_count(10)
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC32 offline lesson launch and return')
