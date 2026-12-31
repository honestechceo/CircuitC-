# Navigation check: every section and card can be reached by tapping, the right tab lights up, free users land on free tools first.
# Run: python3 -m http.server 8766 (in the repo), then python3 tests/nav_check.py  (needs Playwright)
from playwright.sync_api import sync_playwright
U='http://localhost:8766/'; res=[]
def ok(n,c,i=''): res.append(bool(c)); print('PASS' if c else 'FAIL',n,'' if c else i)
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':375,'height':667}); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)))
    g.add_init_script("localStorage.setItem('bdc-first-ack-v2','1')"); g.goto(U); g.wait_for_timeout(900)
    cur=lambda:g.evaluate("[...document.querySelectorAll('.ccnav a[aria-current=page]')].map(a=>a.textContent.trim()).join()")
    shown=lambda:g.evaluate("[...document.querySelectorAll('.panel.on details.card')].filter(e=>e.offsetHeight).map(e=>e.querySelector('h3').textContent)")
    allc=set(g.evaluate("[...document.querySelectorAll('details.card:not(.shop-only)>summary h3')].map(e=>e.textContent)")); seen=set()
    for t in ['Symptoms','Tests','Specs','Learn']:
        g.click(f'.ccnav a:has-text("{t}")'); g.wait_for_timeout(200); seen|=set(shown())
        ok(f'Bottom bar: {t} opens, lights up, starts at the top',cur()==t and shown() and g.evaluate('scrollY')==0,(cur(),g.evaluate('scrollY')))
        first=g.evaluate("[...document.querySelectorAll('.panel.on details.card')].find(e=>e.offsetHeight).classList.contains('pro-locked')"); ok(f'{t}: first card is free',not first)
        g.click('.panel.on .ccback'); g.wait_for_timeout(150); ok(f'{t}: "Home" link goes Home',cur()=='Home' and g.is_visible('#p-home'))
    for h in g.evaluate("[...document.querySelectorAll('.cctile')].map(a=>a.getAttribute('href'))"):
        g.click('.ccnav a:has-text("Home")'); g.click(f'.cctile[href="{h}"]'); g.wait_for_timeout(200); seen|=set(shown())
        ok(f'Home tile {h} opens cards',len(shown())>0)
        w=g.evaluate('document.documentElement.scrollWidth'); ok(f'{h}: fits the screen',w<=375,w)
    ok('Every card is reachable without search',not(allc-seen),allc-seen)
    g.click('.ccnav a:has-text("Tests")')
    n=g.locator('.jump button').count()
    for i in range(n):
        b=g.locator('.jump button').nth(i); t=b.inner_text(); g.evaluate('scrollTo({top:0,behavior:"instant"})'); b.click(); g.wait_for_timeout(1100)
        y=g.evaluate("i=>document.querySelectorAll('#tests>.section-label')[i].getBoundingClientRect().top-document.querySelector('header.top').getBoundingClientRect().bottom",i)
        end=g.evaluate('scrollY+innerHeight>=document.documentElement.scrollHeight-3'); ok(f'Jump to {t}',0<=y<40 or end,y)
    g.click('.ccnav a:has-text("Tests")'); g.wait_for_timeout(1100); ok('Tapping the current tab goes to the top',g.evaluate('scrollY')<3)
    g.fill('#q','relay'); g.wait_for_timeout(200); ok('Search finds relay cards',g.evaluate("document.getElementById('searchStatus').textContent")!=''); ok('Clear button shows while searching',g.is_visible('#clr'))
    g.click('.ccnav a:has-text("Learn")'); g.wait_for_timeout(200); ok('Changing tabs clears the search',g.input_value('#q')=='' and not g.is_visible('#clr') and cur()=='Learn')
    ok('No script errors',not errs,errs)
print(f'\n{sum(res)} of {len(res)} passed'); raise SystemExit(0 if all(res) else 1)
