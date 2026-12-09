"""RC16 development-only: review questions and topic entry; no persistent writes."""
from playwright.sync_api import expect

def verify_review_center(page):
    page.set_viewport_size({'width':1280,'height':1000})
    home=lambda: page.locator('header .brand-button').click()
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('.review-home [data-action=review-topics]').click()
    expect(page.locator('#review-topics-title')).to_be_focused()
    home()
    page.locator('.review-home [data-action="review-menu"]').click()
    expect(page.locator('.review-grade')).to_have_count(6)
    expect(page.locator('.review-topic')).to_have_count(8)
    for w in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        assert page.locator('.review-grade,.review-topic-actions button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
    for grade in range(1,7):
        page.locator(f'[data-action="review-start:grade:{grade}"]').click()
        expect(page.locator('#review-question-title')).to_contain_text('1 / 6')
        qs=page.evaluate(f'BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade","{grade}").map(q=>[q.id,q.correct])')
        if grade==1:
            page.locator('[data-action=review-hint]').click()
            expect(page.locator('.review-hint')).to_be_visible()
            page.locator(f'[data-action="review-answer:{(qs[0][1]+1)%3}"]').click()
            expect(page.locator('.review-feedback')).to_contain_text('もう一度')
            expect(page.locator('[data-action=review-next]')).to_have_count(0)
            page.locator('[data-action=review-retry]').click()
            expect(page.locator('.review-hint')).to_be_visible()
            page.locator(f'[data-action="review-answer:{(qs[0][1]+2)%3}"]').click()
            page.locator('[data-action=review-reveal]').click()
            expect(page.locator('[data-action=review-next]')).to_be_visible()
            page.locator('[data-action=review-next]').click()
            start=1
        else: start=0
        for i in range(start,len(qs)):
            dedicated=page.evaluate('(id)=>{const q=BOSAI_CONTENT.reviewQuestions.find(q=>q.id===id),m=BOSAI_CONTENT.sceneMedia[BOSAI_ENGINE.reviewSceneMedia(q)];return m?.dedicated?m:null}',qs[i][0])
            if dedicated:
                expect(page.locator('.review-scenario')).to_have_attribute('data-scene-media','dedicated')
                image=page.locator('.review-scenario > img')
                expect(image).to_have_attribute('src',dedicated['path'])
                expect(image).to_have_attribute('alt',dedicated['alt'])
                page.wait_for_function('()=>{const i=document.querySelector(".review-scenario>img");return i?.complete&&i.naturalWidth===768&&i.naturalHeight===512}')
            page.locator(f'[data-action="review-answer:{qs[i][1]}"]').click()
            expect(page.locator('.review-feedback')).to_contain_text('確かめ')
            page.locator('[data-action=review-next]').click()
        expect(page.locator('.review-result-count')).to_contain_text('6 / 6')
        if grade==1:
            expect(page.locator('.review-revisit-list article')).to_have_count(1)
            page.locator('[data-action=review-missed]').click()
            expect(page.locator('#review-question-title')).to_contain_text('1 / 1')
            page.locator(f'[data-action="review-answer:{qs[0][1]}"]').click()
            page.locator('[data-action=review-next]').click()
            expect(page.locator('.review-result-count')).to_contain_text('1 / 1')
        page.locator('.review-result [data-action=review-menu]').click()
    page.locator('[data-action="review-start:topic:tsunami"]').click()
    expect(page.locator('#review-question-title')).to_contain_text('1 / 2')
    home();page.locator('.review-home [data-action=review-topics]').click()
    page.locator('[data-action=review-resume]').click()
    expect(page.locator('#review-question-title')).to_contain_text('1 / 2')
    page.locator('[data-action=review-menu]').click()
    page.locator('[data-action="review-learn:review-model:volcano"]').click()
    expect(page.locator('.model-panel h2')).to_contain_text('火山')
    home()
    page.locator('[data-action=review-grade-themes]').click()
    expect(page.locator('#review-grade-theme-title')).to_be_focused()
    for grade in range(1,7):
        page.locator(f'[data-action="review-theme-grade:{grade}"]').click()
        expect(page.locator(f'[data-action="review-theme-grade:{grade}"]')).to_have_attribute('aria-pressed','true')
        rows=page.evaluate(f'BOSAI_ENGINE.reviewGradeTopics(BOSAI_CONTENT,"{grade}").map(r=>[r.topic.id,r.count])')
        expect(page.locator('.review-grade-topic-card')).to_have_count(len(rows))
        for w in (320,375,390,768,1024,1440):
            page.set_viewport_size({'width':w,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(grade,w)
            assert page.locator('.review-theme-grade,.review-grade-topic-card').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),(grade,w)
        topic,count=rows[0]
        page.locator(f'[data-action="review-start:grade-topic:{grade}~{topic}"]').click()
        expect(page.locator('#review-question-title')).to_contain_text(f'1 / {count}')
        questions=page.evaluate(f'BOSAI_ENGINE.reviewSelection(BOSAI_CONTENT,"grade-topic","{grade}~{topic}").map(q=>q.correct)')
        for correct in questions:
            page.locator(f'[data-action="review-answer:{correct}"]').click()
            page.locator('[data-action=review-next]').click()
        expect(page.locator('.review-result-count')).to_contain_text(f'{count} / {count}')
        page.locator('[data-action=review-restart]').click()
        expect(page.locator('#review-question-title')).to_contain_text(f'1 / {count}')
        page.locator('[data-action=review-menu]').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    home()
    print('PASS review center: 36 questions, six grade runs, hint/reveal/retry, eight themes, continuation, model route, six widths, persistent storage unchanged')
