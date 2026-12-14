# Basic Diag Pro check: free limits, purchase, restore, and every Pro feature working.
# Run: python3 -m http.server 8766 (in the repo), then python3 tests/pro_check.py  (needs Playwright)
from playwright.sync_api import sync_playwright
import json
U='http://localhost:8766/'
PRO_CARDS=['Interactive circuit simulator','Wiring diagram workspace','No-Start Diagnostic Assistant','Freeze Frame Diagnostic Assistant','Oscilloscope Academy','Vehicle Network Diagnostics','CAN Network Simulator','Scan-tool Data Graphing','Technician Learning Paths','Interactive diagnostic case library','Scan Tool Data List Academy','Sensor & Component Testing Library','Guided Diagnostic Assistant']
STUB="""window.__owned=localStorage.getItem('stub-owned')==='1';window.__calls=[];window.Capacitor={isNativePlatform:()=>true,registerPlugin:n=>new Proxy({},{get:(_,m)=>async(a)=>{window.__calls.push(n+'.'+m);
 if(n!=='NativePurchases')return {};
 if(m==='isBillingSupported')return{isBillingSupported:true};
 if(m==='getProducts')return{products:[{identifier:'com.honestech.basicdiag.pro',priceString:'$4.99'}]};
 if(m==='getPurchases')return{purchases:window.__owned?[{productIdentifier:'com.honestech.basicdiag.pro'}]:[]};
 if(m==='purchaseProduct'){window.__owned=true;localStorage.setItem('stub-owned','1');return{transactionId:'t1',productIdentifier:a.productIdentifier}}
 return {}}})};window.print=()=>{window.__printed=(window.__printed||0)+1;window.dispatchEvent(new Event('afterprint'))};"""
res=[]
def ok(name,cond,info=''):
    res.append((name,bool(cond),info)); 
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(pro):
        ctx=b.new_context(viewport={'width':390,'height':844})
        ctx.add_init_script("try{localStorage.setItem('bdc-first-ack-v1','1');"+("localStorage.setItem('stub-owned','1');" if pro else "")+"}catch(e){}"+STUB)
        pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:160])); pg.on('dialog',lambda d:d.accept())
        pg.goto(U+'#lab'); pg.wait_for_timeout(1500); return pg,errs
    J=lambda pg,s,a=None: pg.evaluate(s,a) if a is not None else pg.evaluate(s)
    sheet=lambda pg: J(pg,"!document.getElementById('proSheet').hidden")
    close=lambda pg: J(pg,"document.getElementById('proSheet').hidden=true")
    card=lambda pg,t: J(pg,"t=>{const c=[...document.querySelectorAll('details.card')].find(c=>c.querySelector('summary h3')&&c.querySelector('summary h3').textContent.trim().startsWith(t));if(!c)return null;c.open=true;return true}",t)

    # ================= FREE USER =================
    pg,errs=page(False)
    ok('Free: not Pro at start', not J(pg,"BDCPro.isPro()"))
    for t in PRO_CARDS:
        card(pg,t)
        st=J(pg,"t=>{const c=[...document.querySelectorAll('#p-lab details.card')].find(c=>c.querySelector('summary h3').textContent.trim()===t);const b=c.querySelector('.pro-box');const hidden=[...c.querySelectorAll('.body>*')].filter(e=>!e.classList.contains('pro-keep')&&!e.classList.contains('pro-box')).every(e=>getComputedStyle(e).display==='none');return {locked:c.classList.contains('pro-locked'),tag:!!c.querySelector('summary .pro-tag:not([hidden])'),box:!!b&&!b.hidden,hidden}}",t)
        ok(f'Free: "{t}" locked, PRO tag, content hidden', st['locked'] and st['tag'] and st['box'] and st['hidden'], st)
    J(pg,"document.querySelector('#p-lab .pro-box button').click()"); ok('Free: "See what\'s included" opens Pro screen', sheet(pg)); close(pg)
    ok('Free: Pro button shows App Store price', J(pg,"BDCPro.paywall('');document.getElementById('proBuy').textContent")=='Unlock Pro – $4.99'); close(pg)
    # academy
    J(pg,"(()=>{const s=document.getElementById('academyLesson');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); ok('Free: Academy lesson 1 works', not sheet(pg))
    J(pg,"(()=>{const s=document.getElementById('academyLesson');s.value='3';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); ok('Free: Academy lesson 4 -> Pro screen, back to lesson 1', sheet(pg) and J(pg,"document.getElementById('academyLesson').value")=='0'); close(pg)
    # quiz
    J(pg,"document.getElementById('qzLen').value='10';document.getElementById('qzStart').click()"); ok('Free: 10-question quiz works', J(pg,"document.querySelectorAll('#qzBox .qopt').length")>0 and not sheet(pg))
    for v in ['20','0']:
        J(pg,f"document.getElementById('qzLen').value='{v}';document.getElementById('qzStart').click()"); ok(f'Free: quiz length {v or "all"} -> Pro screen', sheet(pg)); close(pg)
    J(pg,"document.getElementById('qzCards').click()"); ok('Free: flashcards -> Pro screen', sheet(pg)); close(pg)
    # reports
    def report(pg,veh):
        J(pg,"v=>{const e=document.getElementById('crVeh');e.value=v;e.dispatchEvent(new Event('input'));const r=document.getElementById('crRest');r.value='12.5';r.dispatchEvent(new Event('input'));window.__printed=0;document.getElementById('crPrint').click()}",veh)
        pg.wait_for_timeout(150); return J(pg,"window.__printed||0")
    outs=[report(pg,v) for v in ['Car 1','Car 1','Car 2','Car 3']]
    ok('Free: 3 different reports print (reprint same car is free)', outs==[1,1,1,1], outs)
    ok('Free: 4th different report -> Pro screen', report(pg,'Car 4')==0 and sheet(pg)); close(pg)
    J(pg,"(()=>{const e=document.getElementById('crVeh');e.value='Car 5';e.dispatchEvent(new Event('input'));document.getElementById('crCopy').click()})()"); pg.wait_for_timeout(150); ok('Free: Copy as text also limited', sheet(pg)); close(pg)
    # cases
    J(pg,"(()=>{document.getElementById('sdvehicle').value='Case A';document.getElementById('sdsave').click()})()"); ok('Free: 1st saved case works', not sheet(pg) and J(pg,"JSON.parse(localStorage.getItem('cc-smart-cases-v1')).length")==1)
    J(pg,"(()=>{document.getElementById('sdvehicle').value='Case A edited';document.getElementById('sdsave').click()})()"); ok('Free: re-saving the same case works', not sheet(pg))
    J(pg,"document.getElementById('sdnew').click()"); J(pg,"(()=>{document.getElementById('sdvehicle').value='Case B';document.getElementById('sdsave').click()})()"); ok('Free: 2nd case -> Pro screen, not saved', sheet(pg) and J(pg,"JSON.parse(localStorage.getItem('cc-smart-cases-v1')).length")==1); close(pg)
    # buy
    J(pg,"BDCPro.paywall('')"); J(pg,"document.getElementById('proBuy').click()"); pg.wait_for_timeout(800)
    ok('Buy: shows thank-you and unlocks right away', J(pg,"BDCPro.isPro()") and 'Thank you' in J(pg,"document.getElementById('proMsg').textContent"))
    ok('Buy: all 13 Lab tools unlock without restart', J(pg,"document.querySelectorAll('#p-lab .pro-locked').length")==0 and J(pg,"[...document.querySelectorAll('#p-lab .pro-tag')].every(t=>t.hidden)"))
    ok('Buy: report note gone', J(pg,"document.getElementById('crFree').textContent")=='')
    ok('Buy: quiz labels lose "(Pro)"', '(Pro)' not in J(pg,"document.getElementById('qzLen').textContent"))
    ok('Free run: no script errors', not errs, errs[:3])

    # ================= PRO USER (past buyer, new install) =================
    pg,errs=page(True)
    ok('Pro: past buyer gets Pro automatically on launch', J(pg,"BDCPro.isPro()"))
    # exercise every Pro Lab tool: change every select, click every button
    for t in PRO_CARDS:
        card(pg,t); n0=len(errs)
        acted=J(pg,"""t=>{const c=[...document.querySelectorAll('#p-lab details.card')].find(c=>c.querySelector('summary h3').textContent.trim()===t);let n=0;
          c.querySelectorAll('details').forEach(d=>d.open=true);
          c.querySelectorAll('.body select').forEach(s=>{for(let i=0;i<Math.min(s.options.length,4);i++){s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}));n++}});
          c.querySelectorAll('.body input[type=range],.body input[type=number]').forEach(i=>{i.value=i.max||'5';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));n++});
          c.querySelectorAll('.body button').forEach(b=>{if(/delete|clear|reset/i.test(b.textContent)||b.closest('.pro-box'))return;try{b.click();n++}catch(e){}});
          const vis=[...c.querySelectorAll('.body>*')].filter(e=>getComputedStyle(e).display!=='none').length;return {n,vis,locked:c.classList.contains('pro-locked')}}""",t)
        pg.wait_for_timeout(200)
        ok(f'Pro: "{t}" opens and works', not acted['locked'] and acted['vis']>1 and len(errs)==n0 and not sheet(pg), {**acted,'errors':errs[n0:n0+2]})
        close(pg)
    # academy all lessons
    good=True
    for i in range(J(pg,"document.getElementById('academyLesson').options.length")):
        J(pg,"i=>{const s=document.getElementById('academyLesson');s.value=String(i);s.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('academySetup').click();document.getElementById('academyCheck').click()}",i)
        if sheet(pg) or J(pg,"document.getElementById('academyLesson').value")!=str(i): good=False
    ok('Pro: every Academy lesson opens and runs', good)
    # quiz all + flashcards
    J(pg,"document.getElementById('qzLen').value='0';document.getElementById('qzStart').click()"); n=0
    while J(pg,"document.querySelectorAll('#qzBox .qopt[data-ok=\"1\"]').length") and n<100:
        J(pg,"document.querySelector('#qzBox .qopt[data-ok=\"1\"]').click();document.getElementById('qzNext').click()"); n+=1
    ok('Pro: full 90-question quiz runs to the end', n==90 and '90 of 90' in J(pg,"document.getElementById('qzBox').textContent"), n)
    J(pg,"document.getElementById('qzCards').click()"); pg.wait_for_timeout(200)
    fc=lambda: J(pg,"(document.getElementById('fcCard')||{}).textContent||'NONE: '+document.getElementById('qzBox').textContent.slice(0,120)")
    t1=fc(); J(pg,"document.getElementById('fcCard')&&document.getElementById('fcCard').click()"); t2=fc(); J(pg,"document.getElementById('fcNext')&&document.getElementById('fcNext').click()"); t3=fc()
    ok('Pro: flashcards flip and advance', (not sheet(pg)) and t1!=t2 and t3!=t2 and not t1.startswith('NONE'), [t1[:80],J(pg,"BDCPro.isPro()"),sheet(pg), J(pg,"document.getElementById('proWhy').textContent")])
    # unlimited reports
    outs=[report(pg,f'Truck {i}') for i in range(6)]
    ok('Pro: 6 different reports all print', outs==[1]*6 and not sheet(pg), outs)
    ok('Pro: report removed after printing', J(pg,"!document.getElementById('sdprintreport')"))
    # unlimited cases
    for i in range(4):
        J(pg,"i=>{document.getElementById('sdnew').click();document.getElementById('sdvehicle').value='Van '+i;document.getElementById('sdsave').click()}",i)
    ok('Pro: 4 cases saved', J(pg,"JSON.parse(localStorage.getItem('cc-smart-cases-v1')).length")==4 and not sheet(pg))
    ok('Pro: Getting started shows "unlocked"', 'unlocked' in J(pg,"document.getElementById('proStatus').textContent"))
    ok('Pro run: no script errors', not errs, errs[:3])

    # ================= RESTORE =================
    ctx=b.new_context(); ctx.add_init_script(STUB.replace("window.__owned=localStorage.getItem('stub-owned')==='1'","window.__owned=false")+"try{localStorage.setItem('bdc-first-ack-v1','1')}catch(e){}")
    pg=ctx.new_page(); pg.goto(U); pg.wait_for_timeout(1200)
    J(pg,"window.__owned=true;document.getElementById('proRestoreBtn').click()"); pg.wait_for_timeout(600)
    ok('Restore button (Getting started) restores Pro', J(pg,"BDCPro.isPro()") and 'restored' in J(pg,"document.getElementById('proStatus').textContent"))
    ctx=b.new_context(); ctx.add_init_script(STUB.replace("window.__owned=localStorage.getItem('stub-owned')==='1'","window.__owned=false")+"try{localStorage.setItem('bdc-first-ack-v1','1')}catch(e){}")
    pg=ctx.new_page(); pg.goto(U); pg.wait_for_timeout(1200)
    J(pg,"BDCPro.paywall('');document.getElementById('proRestore').click()"); pg.wait_for_timeout(600)
    ok('Restore with nothing bought says so, stays free', (not J(pg,"BDCPro.isPro()")) and 'No Pro purchase' in J(pg,"document.getElementById('proMsg').textContent"))
    # ================= OFFER CODE REDEEM =================
    ctx=b.new_context(); ctx.add_init_script(STUB.replace("window.__owned=localStorage.getItem('stub-owned')==='1'","window.__owned=false")+"try{localStorage.setItem('bdc-first-ack-v1','1')}catch(e){};window.open=(u)=>{window.__opened=u}")
    pg=ctx.new_page(); pg.goto(U); pg.wait_for_timeout(1200)
    J(pg,"document.documentElement.classList.add('native');BDCPro.paywall('')")
    ok('Redeem code button shows in the app', J(pg,"getComputedStyle(document.getElementById('proRedeem')).display!=='none'"))
    J(pg,"document.getElementById('proRedeem').click()")
    ok('Redeem opens the App Store code page', J(pg,"window.__opened")=='https://apps.apple.com/redeem')
    J(pg,"window.__owned=true;document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1300)
    ok('Coming back after redeeming unlocks Pro', J(pg,"BDCPro.isPro()"))
    b.close()
fails=[r for r in res if not r[1]]
for n,c,i in res: print(('PASS ' if c else 'FAIL ')+n+('' if c else '   '+json.dumps(i)[:300]))
print(f'\n{len(res)-len(fails)} of {len(res)} passed')
