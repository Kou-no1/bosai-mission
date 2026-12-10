"""RC33: teacher-only weather data board, no recorded answers or forecast calculations."""
from playwright.sync_api import expect

def action(page,key):
    return page.locator('[data-action="'+key+'"]')

def open_plan(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,'guide-lesson:science').click()
    expect(page.locator('.lesson-plan-title h2')).to_contain_text('雨がやんだら、川は安全')
    expect(page.locator('.science-lesson-link')).to_have_count(4)

def open_kit(page):
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=guide]').click()
    action(page,'kit-open').first.click()
    action(page,'kit-select:science').click()
    expect(page.locator('#kit-title')).to_contain_text('雨がやんだら、川は安全')
    expect(page.locator('.science-lesson-link')).to_have_count(4)

def inspect(page,phase):
    board=page.locator('.weather-board')
    expect(board).to_have_attribute('data-phase',str(phase))
    expect(page.locator('header')).to_be_hidden()
    expect(page.locator('.weather-board-time')).to_have_count(1 if phase==0 else 3)
    expect(page.locator('.weather-board-data')).to_have_attribute('data-rows','stay' if phase==0 else 'upstream,stay,lag')
    expect(page.locator('.weather-board-warning')).to_contain_text('架空データ')
    expect(page.locator('.weather-board-warning')).to_contain_text('安全性は計算できません')
    expect(page.locator('.weather-board-graphs')).to_have_count(0 if phase==0 else 1)
    expect(page.locator('.weather-board-difference')).to_have_count(1 if phase>=2 else 0)
    expect(page.locator('.weather-board-consider')).to_have_count(1 if phase==2 else 0)
    expect(page.locator('.weather-board-safety')).to_have_count(1 if phase==3 else 0)
    expect(page.locator('.weather-board-time[data-time=stay]')).to_contain_text('45')
    if phase==0:
        expect(page.locator('.weather-board-time[data-time=lag]')).to_have_count(0)
        expect(page.locator('.weather-board-unknown')).to_be_visible()
    else:
        expect(page.locator('.weather-board-time[data-time=lag]')).to_contain_text('2.9')
        expect(page.locator('.weather-board-time[data-time=upstream]')).to_contain_text('28')
    if phase>=2:
        expect(page.locator('[data-delta=rain]')).to_have_text('39 mm 減少')
        expect(page.locator('[data-delta=upstream]')).to_have_text('23 mm 減少')
        expect(page.locator('[data-delta=water]')).to_have_text('0.5 m 増加')
    if phase==3:
        expect(page.locator('.weather-board-safety')).to_contain_text('避難指示は継続中')
        expect(page.locator('.weather-board-safety')).to_contain_text('最新情報を確認')
    expect(action(page,'science-lesson-return')).to_be_visible()
    expect(page.locator('[data-action^="storm-answer:"]')).to_have_count(0)

def verify_weather_lesson(page):
    page.set_viewport_size({'width':1280,'height':900})
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    links=page.evaluate('BOSAI_ENGINE.WEATHER_LESSON_LINKS')
    assert len(links)==4
    for origin,opener in [('plan',open_plan),('kit',open_kit)]:
        opener(page)
        for x in links:
            key='science-lesson-launch:'+x['id']
            expect(page.locator('[data-science-lesson-stage="'+str(x['stage'])+'"] [data-action="'+key+'"]')).to_have_count(1)
            action(page,key).press('Enter')
            inspect(page,x['phase'])
            expect(page.locator('#weather-board-title')).to_be_focused()
            expect(action(page,'science-lesson-return')).to_have_text('授業パッケージに戻る' if origin=='kit' else '45分の授業案に戻る')
            if origin=='plan':
                for w in (320,375,768,1440):
                    page.set_viewport_size({'width':w,'height':900})
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(x['phase'],w)
                    assert page.locator('.weather-board button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
            action(page,'science-lesson-return').click()
            expect(action(page,key)).to_be_focused()
        page.evaluate("action('science-lesson-launch:quake-predict')")
        expect(page.locator('.science-lesson-link')).to_have_count(4)
    action(page,'science-lesson-launch:weather-predict').click()
    page.evaluate("""() => {window.__weatherSpeech=[];window.__weatherOldSpeak=speechSynthesis.speak;speechSynthesis.speak=u=>window.__weatherSpeech.push(u.text);}""")
    try:
        for phase in (0,1,2,3,0):
            page.locator('.weather-board-phases [data-action="weather-board-phase:'+str(phase)+'"]').click()
            inspect(page,phase)
            action(page,'weather-board-speak').click()
            spoken=page.evaluate('window.__weatherSpeech.at(-1)')
            assert ('当日 18時' in spoken)==(phase>=1)
            assert ('0.5 メートル 増加' in spoken)==(phase>=2)
            assert ('避難指示は継続中' in spoken)==(phase==3)
            assert '架空の観測記録' in spoken
        page.evaluate("action('weather-board-phase:9')")
        inspect(page,0)
    finally:
        page.evaluate("()=>{speechSynthesis.speak=window.__weatherOldSpeak;delete window.__weatherOldSpeak;delete window.__weatherSpeech;}")
    action(page,'weather-board-close').click()
    expect(action(page,'science-lesson-launch:weather-predict')).to_be_focused()
    page.locator('header .brand-button').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    print('PASS RC33: eight direct routes, four projection stages, numeric differences, speech masking, four widths, return focus and no learner storage writes')

def verify_weather_lesson_offline(page):
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    open_plan(page)
    action(page,'science-lesson-launch:weather-compare').click()
    inspect(page,1)
    page.locator('.weather-board-phases [data-action="weather-board-phase:2"]').click()
    inspect(page,2)
    action(page,'science-lesson-return').click()
    expect(page.locator('.science-lesson-link')).to_have_count(4)
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC33 offline weather lesson projection and return')
