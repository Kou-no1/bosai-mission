"""RC19: evidence choices, project navigation, PDF and storage regression."""
import re
from playwright.sync_api import expect

def verify_inquiry_project(page):
    page.set_viewport_size({'width':1280,'height':900})
    home=lambda: page.locator('header .brand-button').click()
    home()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('.project-home [data-action=project-open]').click()
    expect(page.locator('.project-card')).to_have_count(3)
    for w in (320,375,390,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        assert page.locator('.project-card,.project-footer button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),w
    for p in ('rain','quake','stock'):
        page.locator(f'[data-action="project-start:{p}"]').click()
        for i in range(4):
            expect(page.locator('.project-evidence-card')).to_have_count(2)
            expect(page.locator(f'.project-stepper [data-action="project-step:{i}"]')).to_have_attribute('aria-pressed','true')
            for w in (320,375,768,1440):
                page.set_viewport_size({'width':w,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(p,i,w)
                assert page.locator('.project-step-button,.project-evidence-card,.project-footer button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)'),(p,i,w)
            first=page.locator('.project-evidence-card').first
            first.click()
            expect(first).to_have_attribute('aria-pressed','true')
            expect(first).to_be_focused()
            if i==0:
                first.click()
                expect(first).to_have_attribute('aria-pressed','false')
                first.click()
                page.locator('[data-action=project-example]').click()
                expect(page.locator('.project-example-box')).to_be_visible()
                page.locator('[data-action=project-example]').click()
                expect(page.locator('.project-example-box')).to_have_count(0)
                if p=='rain':
                    page.locator('[data-action=project-resource]').click()
                    expect(page.locator('nav [data-nav=lab]')).to_have_attribute('aria-current','page')
                    home()
                    page.locator('.project-home [data-action=project-open]').click()
                    page.locator('[data-action="project-start:rain"]').click()
                    expect(page.locator('.project-stepper [data-action="project-step:1"]')).to_have_attribute('aria-pressed','true')
                    page.locator('.project-stepper [data-action="project-step:0"]').click()
                    expect(page.locator('.project-evidence-card').first).to_have_attribute('aria-pressed','true')
            page.locator('.project-footer [data-action="'+('project-summary' if i==3 else f'project-step:{i+1}')+'"]').first.click()
        expect(page.locator('.project-sheet-row')).to_have_count(4)
        expect(page.locator('.project-sheet')).to_contain_text('資料選択 4 / 4')
        assert 'A4 portrait' in page.locator('#worksheet-page-style').evaluate('el=>el.textContent')
        page.emulate_media(media='print')
        pdf=page.pdf(prefer_css_page_size=True,print_background=True)
        count=len(re.findall(rb'/Type\s*/Page\b',pdf))
        assert count==1,(p,count)
        page.emulate_media(media='screen')
        page.locator('.project-sheet [data-action=project-menu]').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.reload(wait_until='load')
    page.locator('.project-home [data-action=project-open]').click()
    assert page.locator('.project-card').evaluate_all("els=>els.every(e=>e.textContent.includes('研究をはじめる'))")
    home()
    print('PASS RC19: 3 projects, 12 activities, responsive evidence choices, resume, 3 one-page PDFs, tab-only records')
