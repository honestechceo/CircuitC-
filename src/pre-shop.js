/* Basic Diag Companion: shop tools switch. Estimates, invoices and repair prices are optional:
   dealership techs usually write those in the dealer's repair order system (Reynolds, CDK…).
   Off by default; turn on in Settings, Pro & support. Runs before the main script. */
(()=>{
const KEY='bdc-shop-tools';let on=false;try{on=localStorage.getItem(KEY)==='1'}catch(e){}
document.documentElement.classList.toggle('shop',on);
window.BDCShop={on:()=>on,set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}document.documentElement.classList.toggle('shop',on);document.dispatchEvent(new Event('bdc-shop'))}};
function addToggle(){const body=document.querySelector('details.bdc-help .bdc-help-body');if(!body||document.getElementById('shopPick'))return;
 const w=document.createElement('div');w.id='shopPick';
 w.innerHTML='<h3>Shop tools</h3><label class="shop-ck"><input type="checkbox" id="shopTools"> <span><b>Estimates, invoices and repair prices</b><br><small>Turn on if you run your own shop or do mobile work. At a dealership the repair order system (like Reynolds or CDK) already does this, so you can leave it off.</small></span></label>';
 const lang=document.getElementById('langPick');if(lang)lang.after(w);else body.prepend(w);
 const ck=w.querySelector('#shopTools');ck.checked=on;ck.addEventListener('change',()=>window.BDCShop.set(ck.checked))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(addToggle,0));else setTimeout(addToggle,0);
})();
