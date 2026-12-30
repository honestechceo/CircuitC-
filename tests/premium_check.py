"""Browser-level checks for the dashboard, original routes, theme and global search.
Run after starting a local HTTP server on port 8766.
"""
from playwright.sync_api import sync_playwright
URL='http://localhost:8766/'
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width,height in ((320,568),(375,667),(390,844),(440,956),(844,390),(1024,768)):
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(URL)
        page.locator('#bdcfirstok').click()
        assert page.locator('.dash-hero').is_visible()
        assert page.locator('.dash-art').evaluate('e => e.complete && e.naturalWidth > 0')
        for link in page.locator('.cctile').evaluate_all('els => els.map(e=>e.hash)'):
            page.locator(f'.cctile[href="{link}"]').click()
            assert page.locator('.panel.on').is_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, link)
            page.locator('.ccnav a[href="#home"]').click()
            assert page.locator('#resumeLink').get_attribute('href') == link
        page.locator('#theme').click()
        assert page.locator('html').get_attribute('data-theme') == 'light'
        page.reload()
        assert page.locator('html').get_attribute('data-theme') == 'light'
        page.locator('#q').fill('relay')
        assert 'matching' in page.locator('#searchStatus').inner_text()
        page.locator('#q').fill('zzzxxyy_nonexistent')
        assert page.locator('#none').is_visible()
        assert page.locator('.panel:visible').count()==0
        page.locator('#clr').click()
        assert page.locator('#p-home').is_visible()
        assert not errors, errors
        page.close()
        print(f'PASS dashboard, navigation, search, theme, images and width {width}×{height}')
    browser.close()
