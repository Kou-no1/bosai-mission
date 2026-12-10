"""RC28.1 actual A4/A3 one-page PDFs and worksheet interaction, no persistent changes."""
import re
from playwright.sync_api import expect

def verify_science_sheet(page):
    page.set_viewport_size({'width':1280,'height':900})
    page.locator('header .brand-button').click()
    before=page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')
    page.locator('nav [data-nav=lab]').click()
    page.locator('.lab-subjects [data-action="lab:mechanism"]').click()
    for topic,pair in [('quake','0~3'),('tsunami','0~2'),('volcano','1~3'),('slope','2~3')]:
        page.locator(f'[data-action="model-open:{topic}"]').click()
        page.locator('[data-action=model-compare]').click()
        page.locator(f'[data-action="model-pair:{pair}"]').click()
        page.locator('[data-action=model-sheet-open]').click()
        expect(page.locator('#science-sheet-title')).to_be_focused()
        expect(page.locator('.science-sheet')).to_have_attribute('data-pair',pair)
        expect(page.locator('.science-sheet-diagram canvas')).to_have_count(2)
        assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els.map(e=>e.dataset.step)')==pair.split('~')
        assert page.locator('.science-sheet-diagram canvas').evaluate_all('els=>els[0].toDataURL()!==els[1].toDataURL()')
        expect(page.locator('.science-sheet-rows article')).to_have_count(3)
        expect(page.locator('.science-sheet-example')).to_have_count(0)
        expect(page.locator('.science-sheet-line')).to_have_count(6)
        for width in (320,375,768,1440):
            page.set_viewport_size({'width':width,'height':900})
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(topic,width)
            assert page.locator('.science-sheet-controls button').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=48&&e.getBoundingClientRect().width>=48)')
        for fmt,paper in [('student','A4'),('teacher','A4'),('student','A3'),('teacher','A3')]:
            page.locator(f'[data-action="model-sheet-paper:{paper}"]').click()
            page.locator(f'[data-action="model-sheet-format:{fmt}"]').click()
            expect(page.locator('.science-sheet')).to_have_attribute('data-paper',paper)
            expect(page.locator('.science-sheet')).to_have_attribute('data-format',fmt)
            expect(page.locator('.science-sheet-example')).to_have_count(3 if fmt=='teacher' else 0)
            page.emulate_media(media='print')
            try:
                expect(page.locator('.science-sheet-controls')).to_be_hidden()
                expect(page.locator('.lab-subjects')).to_be_hidden()
                expect(page.locator('.science-sheet-sources')).to_be_visible()
                expect(page.locator('.science-sheet-sources')).to_contain_text('参照資料')
                expected_sources=page.evaluate('(id)=>BOSAI_CONTENT.mechanisms.find(m=>m.id===id).sourceIds.map(s=>BOSAI_CONTENT.sources[s].url)',topic)
                assert page.locator('.science-sheet-sources li').count()==len(expected_sources)
                for url in expected_sources:
                    assert url in page.locator('.science-sheet-sources').inner_text()
                pdf=page.pdf(prefer_css_page_size=True,print_background=True)
                assert len(re.findall(rb'/Type\s*/Page\b',pdf))==1,(topic,fmt,paper)
                boxes=re.findall(rb'/MediaBox\s*\[([^\]]+)\]',pdf)
                assert boxes,(topic,fmt,paper,'MediaBox missing')
                coords=[float(x) for x in boxes[0].split()]
                expected=(595.3,841.9) if paper=='A4' else (841.9,1190.6)
                assert abs(coords[2]-expected[0])<3 and abs(coords[3]-expected[1])<3,(paper,coords)
            finally:
                page.emulate_media(media='screen')
        page.locator('[data-action=model-sheet-close]').click()
        expect(page.locator('.model-compare-grid')).to_have_attribute('data-pair',pair)
        expect(page.locator('[data-action=model-sheet-open]')).to_be_focused()
        page.locator('.model-comparison [data-action=model-list]').click()
    assert page.evaluate('localStorage.getItem(BOSAI_ENGINE.KEY)')==before
    page.locator('header .brand-button').click()
    expect(page.locator('body')).not_to_have_class(re.compile('printing-science-sheet'))
    print('PASS RC28.1: 16 one-page A4/A3 science PDFs, 4 topics, 2 formats, pair identity, 4 widths and storage unchanged')
