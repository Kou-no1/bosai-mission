"""Desktop pointer drag-and-drop, tap/keyboard placement, persistence, responsive."""
def verify_timeline(page):
    page.set_viewport_size({'width':1440,'height':1440})
    page.locator('nav [data-nav=timeline]').click()
    assert page.locator('.tl-tile[data-card]').count()==18
    assert page.locator('.tl-stage').count()==5
    assert page.locator('link[rel=icon]').get_attribute('href')=='favicon.png?v=7'
    assert page.evaluate("async()=>{const r=await fetch('favicon.png');const b=await r.blob();const i=await createImageBitmap(b);return r.ok&&i.width===32&&i.height===32}")
    page.locator('[data-action="tl-filter:basic"]').click()
    assert page.locator('.tl-bank .tl-tile').count()==6
    page.locator('.tl-bank [data-card=map]').drag_to(page.locator('.tl-stage[data-drop-stage=normal] .tl-dropzone'))
    page.locator('.tl-stage[data-drop-stage=normal] [data-card=map]').wait_for(timeout=5000)
    assert page.locator('.tl-stage[data-drop-stage=normal] [data-card=map]').count()==1
    page.locator('.tl-stage [data-card=map]').drag_to(page.locator('.tl-stage[data-drop-stage=prepare] .tl-dropzone'))
    assert page.locator('.tl-stage[data-drop-stage=prepare] [data-card=map]').count()==1
    page.locator('[data-action="tl-return:map"]').click()
    assert page.locator('.tl-bank [data-card=map]').count()==1
    page.locator('.tl-bank [data-card=map]').focus()
    page.locator('.tl-bank [data-card=map]').press('Enter')
    page.locator('[data-action="tl-quick:normal"]').press('Enter')
    assert page.locator('.tl-stage[data-drop-stage=normal] [data-card=map]').count()==1
    page.locator('[data-action="tl-filter:extra"]').click()
    assert page.locator('.tl-bank .tl-tile').count()==12
    page.set_viewport_size({'width':375,'height':812})
    page.locator('.tl-bank [data-card="hazard-map"]').click()
    page.locator('[data-action="tl-quick:normal"]').click()
    assert page.locator('.tl-stage[data-drop-stage=normal] [data-card="hazard-map"]').count()==1
    page.locator('[data-action="tl-filter:all"]').click()
    for width in (320,375,600,768,1024,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
        assert page.locator('.tl-tile').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().width>=44&&e.getBoundingClientRect().height>=44)'),width
    page.locator('[data-action=check]').click()
    assert page.locator('#tl-review').inner_text().find('未配置')>=0
    assert page.locator('#tl-review').inner_text().find('おすすめ')>=0
    page.reload(wait_until='load')
    page.locator('nav [data-nav=timeline]').click()
    assert page.locator('.tl-stage[data-drop-stage=normal] [data-card=map]').count()==1
    assert page.locator('.tl-stage[data-drop-stage=normal] [data-card="hazard-map"]').count()==1
    page.once('dialog',lambda d:d.accept())
    page.locator('[data-action=tl-reset]').click()
    assert page.locator('.tl-stage .tl-tile').count()==0
    assert page.locator('.tl-bank .tl-tile').count()==18
    page.locator('nav [data-nav=home]').click()
    print('PASS timeline: 18 cards, real drag/move/return, keyboard/tap, filters, feedback, persisted data, reset, six responsive widths and 32px favicon')
