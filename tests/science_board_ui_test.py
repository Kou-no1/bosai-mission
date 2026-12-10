"""RC31: all 24 diagram pairs in three teacher-controlled phases; no storage writes."""
from playwright.sync_api import expect
TOPICS=('quake','tsunami','volcano','slope')
PAIRS=('0~1','0~2','0~3','1~2','1~3','2~3')

def action(page,key):
    return page.locator('[data-action="'+key+'"]')
def open_topic(page,topic):
    action(page,'model-open:'+topic).click()
    action(page,'model-compare').click()
    action(page,'model-board-open').click()
    expect(page.locator('#science-board-title')).to_be_focused()
    expect(page.locator('.science-board')).to_have_attribute('data-phase','0')

def expect_phase(page,topic,pair,phase):
    board=page.locator('.science-board')
    expect(board).to_have_attribute('data-phase',str(phase))
    expect(board).to_have_attribute('data-pair',pair)
    expect(board.locator('canvas')).to_have_count(1 if phase==0 else 2)
    expect(board.locator('.science-board-unknown')).to_have_count(1 if phase==0 else 0)
    expect(board.locator('.science-board-explanation')).to_have_count(1 if phase==2 else 0)
    expect(board.locator('.science-board-warning')).to_contain_text('実際の災害')
    assert board.locator('canvas').evaluate_all('els=>els.map(e=>[e.dataset.model,e.dataset.step])')==([[topic,pair[0]]] if phase==0 else [[topic,pair[0]],[topic,pair[2]]])
    if phase:
        assert board.locator('canvas').evaluate_all('els=>els[0].toDataURL()!==els[1].toDataURL()')
    else:
        assert board.locator('[data-side=after]').count()==0

def verify_science_board(page):
    page.set_viewport_size({'width':1280,'height':900})
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=lab]').click()
    action(page,'lab:mechanism').click()
    for topic in TOPICS:
        open_topic(page,topic)
        expect(page.locator('header')).to_be_hidden()
        expect(page.locator('.science-board-pairs button')).to_have_count(6)
        for pair in PAIRS:
            action(page,'model-board-pair:'+pair).press('Enter')
            expect(action(page,'model-board-pair:'+pair)).to_be_focused()
            expect_phase(page,topic,pair,0)
            data=page.evaluate("([m,p])=>BOSAI_ENGINE.mechanismComparison(BOSAI_CONTENT,m,p).pair",[topic,pair])
            assert data['after'][0] not in page.locator('.science-board').inner_text()
            for phase in (1,2):
                page.locator('.science-board-phases [data-action="model-board-phase:'+str(phase)+'"]').click()
                expect_phase(page,topic,pair,phase)
                expect(page.locator('#science-board-title')).to_be_focused()
            if pair=='0~3':
                for w in (320,375,768,1440):
                    page.set_viewport_size({'width':w,'height':900})
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(topic,w)
                    assert page.locator('.science-board button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
            # Hidden content may not be spoken before the relevant phase.
            if topic=='quake' and pair=='0~3':
                page.evaluate("""() => {window.__boardSpeech=[];window.__boardOldSpeak=speechSynthesis.speak;speechSynthesis.speak=u=>window.__boardSpeech.push(u.text);}""")
                try:
                    for phase in (0,1,2):
                        page.locator('.science-board-phases [data-action="model-board-phase:'+str(phase)+'"]').click()
                        action(page,'model-board-speak').click()
                        spoken=page.evaluate('window.__boardSpeech.at(-1)')
                        assert ('後の図。' in spoken)==(phase>=1)
                        assert ('後の図の解説。' in spoken)==(phase==2)
                        assert '実際の災害を予測するものではありません' in spoken
                finally:
                    page.evaluate("()=>{speechSynthesis.speak=window.__boardOldSpeak;delete window.__boardOldSpeak;delete window.__boardSpeech;}")
        page.evaluate("action('model-board-phase:9');action('model-board-pair:3~0');action('model-sheet-open');")
        expect_phase(page,topic,'2~3',2)
        page.locator('.science-board-top [data-action=model-board-close]').click()
        expect(page.locator('header')).to_be_visible()
        expect(page.locator('.model-compare-grid')).to_have_attribute('data-pair','2~3')
        expect(action(page,'model-board-open')).to_be_focused()
        action(page,'model-compare').click()
        expect(page.locator('.model-quiz [data-action^="model-answer:"]')).to_have_count(0)
        action(page,'model-list').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC31: 24 pairs, 72 presentation stages, hidden content, speech, four widths, focus, return, no learner storage writes')

def verify_science_board_offline(page):
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('header .brand-button').click()
    page.locator('nav [data-nav=lab]').click()
    action(page,'lab:mechanism').click()
    open_topic(page,'volcano')
    action(page,'model-board-pair:1~3').click()
    expect_phase(page,'volcano','1~3',0)
    page.locator('.science-board-phases [data-action="model-board-phase:1"]').click()
    expect_phase(page,'volcano','1~3',1)
    page.locator('.science-board-top [data-action=model-board-close]').click()
    expect(page.locator('.model-compare-grid')).to_have_attribute('data-pair','1~3')
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    print('PASS RC31 offline classroom projection and exit')
