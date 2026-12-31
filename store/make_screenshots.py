# Retakes the App Store screenshots: iPhone 6.9" (1320 x 2868), iPad 13" (2064 x 2752), and the Pro review screenshot.
# Run: python3 -m http.server 8766 (in the repo), then python3 store/make_screenshots.py  (needs Playwright)
import pathlib
from playwright.sync_api import sync_playwright
OUT=pathlib.Path(__file__).parent; U='http://localhost:8766/'
STUB="""localStorage.setItem('bdc-first-ack-v2','1');window.Capacitor={isNativePlatform:()=>true,registerPlugin:n=>new Proxy({},{get:(_,m)=>async()=>m==='isBillingSupported'?{isBillingSupported:true}:m==='getProducts'?{products:[{identifier:'com.honestech.basicdiag.pro',priceString:'$4.99'}]}:m==='getPurchases'?{purchases:OWN?[{productIdentifier:'com.honestech.basicdiag.pro'}]:[]}:{}})};"""
def run(S,VW,VH,DSF):
  (OUT/S).mkdir(exist_ok=True)
  with sync_playwright() as p:
        b=p.chromium.launch()
        def page(view,own=False):
            c=b.new_context(viewport={'width':VW,'height':VH},device_scale_factor=DSF,reduced_motion='reduce'); c.add_init_script(STUB.replace('OWN','true' if own else 'false'))
            g=c.new_page(); g.goto(U+'#'+view); g.wait_for_timeout(1200); g.evaluate("Promise.all([...document.images].filter(i=>i.offsetWidth&&i.src).map(i=>i.decode().catch(()=>{})))"); return g
        def card(g,title):
            g.evaluate("t=>{const c=[...document.querySelectorAll('.panel.on details.card')].find(c=>c.querySelector('h3').textContent.startsWith(t));document.querySelectorAll('.panel.on details.card[open]').forEach(x=>x.open=false);c.open=true;const top=document.querySelector('header.top').getBoundingClientRect().bottom;scrollTo({top:scrollY+c.getBoundingClientRect().top-top-10,behavior:'instant'})}",title); g.wait_for_timeout(500)
        shot=lambda g,n:(g.wait_for_timeout(300),g.screenshot(path=str(OUT/n)),g.context.close())
        g=page('home'); shot(g,S+'01-home.png')
        g=page('tests'); card(g,'Which meter setting'); g.evaluate("(()=>{const s=document.getElementById('mpSel');s.value=[...s.options].find(o=>o.textContent.includes('ground side')).value;s.dispatchEvent(new Event('change',{bubbles:true}))})()"); shot(g,S+'02-meter-setting.png')
        g=page('tests'); card(g,'Voltage drop test'); shot(g,S+'03-voltage-drop-test.png')
        g=page('calc'); card(g,'Customer test report')
        for k,v in dict(Veh='2016 Ford F-150',Complaint='Battery dies overnight',Rest='12.10',Crank='9.90',Chg='14.20',Rip='0.03',Draw='420',Notes='Glovebox light stayed on (switch stuck). Draw was 420 mA.',Rec='Replace glovebox light switch. Recharge and retest battery.').items(): g.fill('#cr'+k,v)
        g.evaluate("(()=>{const t=document.querySelector('label[for=crNotes]')||document.getElementById('crNotes'),top=document.querySelector('header.top').getBoundingClientRect().bottom;document.activeElement.blur();scrollTo({top:scrollY+t.getBoundingClientRect().top-top-14,behavior:'instant'})})()"); shot(g,S+'04-customer-report.png')
        for view,title,name,own in [('symptoms','Battery dies overnight','05-symptom-path',0),('tests','Parasitic draw test','06-draw-test',0),('learn','CAN Network Simulator','07-can-simulator',1)]:
            g=page(view,own); card(g,title); shot(g,S+name+'.png')
        g=page('learn'); card(g,'Practice quiz'); g.click('#qzStart'); g.wait_for_timeout(200); g.locator('#qzBox .qopt').first.click(); g.wait_for_timeout(200)
        g.evaluate("document.activeElement.blur()"); shot(g,S+'08-practice-quiz.png')
        g=page('tests'); card(g,'Repairing a broken'); shot(g,S+'09-wire-repair.png')
        g=page('specs'); card(g,'Words to know'); shot(g,S+'10-glossary.png')
        g=page('learn'); g.evaluate("BDCPro.paywall('')"); g.evaluate("document.activeElement.blur()"); (shot(g,'pro-review-screenshot.png') if S.startswith('screenshots-6.9') else shot(g,S+'11-pro.png'))


run('screenshots-6.9in/',440,956,3)
run('screenshots-ipad-13in/',1032,1376,2)
