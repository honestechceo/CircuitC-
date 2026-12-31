/* Basic Diag Companion: basicdiag:// links (Home Screen widget buttons) open the matching screen.
   Needs @capacitor/app in the iPhone/iPad app; does nothing on the website. Inlined by scripts/inline-modules.py. */
(()=>{
const C=window.Capacitor;if(!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.registerPlugin))return;
const App=C.registerPlugin('App');
const openCard=(hash,boxId)=>{location.hash=hash;if(!boxId)return;setTimeout(()=>{const b=document.getElementById(boxId),d=b&&b.closest('details');if(d){d.open=true;const top=(document.querySelector('header.top')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom;scrollTo({top:scrollY+d.getBoundingClientRect().top-top-8,behavior:'instant'})}},350)};
const ROUTES={diagnose:()=>openCard('#diagnose','gsBox'),tests:()=>openCard('#tests'),symptoms:()=>openCard('#symptoms'),specs:()=>openCard('#specs'),
 obd:()=>openCard('#data','obdBox'),report:()=>{location.hash='#calc';setTimeout(()=>{const t=[...document.querySelectorAll('#p-calc details.card')].find(c=>/Customer test report/.test(c.querySelector('h3').textContent)||c.querySelector('#crNotes'));if(t){t.open=true;t.scrollIntoView()}},350)},home:()=>{location.hash='#home'}};
function go(url){try{const u=String(url||'');const m=u.match(/^basicdiag:\/\/([a-z-]+)/i);if(!m)return;const f=ROUTES[m[1].toLowerCase()];if(f)f()}catch(e){}}
try{App.addListener('appUrlOpen',e=>go(e&&e.url))}catch(e){}
try{App.getLaunchUrl().then(r=>{if(r&&r.url)setTimeout(()=>go(r.url),300)}).catch(()=>{})}catch(e){}
window.BDCLink=go;
})();
