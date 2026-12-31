/* Basic Diag Companion: estimates and invoices (Pro to print/share; building one is free).
   Uses the shop details, logo, signature and QR setting from the customer test report.
   Inlined by scripts/inline-modules.py. */
(()=>{
const box=document.getElementById('invBox');if(!box)return;
const $=id=>document.getElementById(id);
const st={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}}};
const J=(k,d)=>{try{const v=JSON.parse(st.get(k)||'null');return v==null?d:v}catch(e){return d}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isPro=()=>!!(window.BDCPro&&BDCPro.isPro());
const money=n=>'$'+(Math.round((+n||0)*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=v=>{const n=parseFloat(String(v).replace(/[^0-9.\-]/g,''));return isNaN(n)?0:n};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const KEY='bdc-inv-v1',SET='bdc-inv-set-v1';
let docs=J(KEY,[]),set=Object.assign({rate:120,tax:6.625,taxLabor:true,supplies:0,terms:'Parts warranty per manufacturer. Labor warranted 90 days / 3,000 miles. Estimates are good for 30 days.',pay:'Cash, card, Zelle',next:{E:1,I:1}},J(SET,{}));
let cur=null;
const save=()=>{st.set(KEY,JSON.stringify(docs.slice(0,200)))},saveSet=()=>st.set(SET,JSON.stringify(set));
const TYPES={P:'Part',L:'Labor',F:'Fee'};

function blank(kind){return{id:Date.now().toString(36),kind,no:'',date:today(),cust:'',phone:'',email:'',veh:'',vin:'',miles:'',items:[],discount:'',paid:'',notes:'',status:'open'}}
function fromReport(d){const v=id=>($(id)&&$(id).value||'').trim();d.cust=d.cust||v('crCust');d.veh=d.veh||v('crVeh');d.vin=d.vin||v('crVin');d.miles=d.miles||v('crMiles');
 const reps=J('bdc-cr-repairs',[]).filter(r=>r&&r.d);reps.forEach(r=>d.items.push({t:'L',d:r.d,q:1,u:num(r.c)||0}));return reps.length}
function totals(d){let parts=0,labor=0,fees=0;d.items.forEach(i=>{const x=num(i.q)*num(i.u);if(i.t==='P')parts+=x;else if(i.t==='L')labor+=x;else fees+=x});
 const supplies=Math.round(labor*num(set.supplies))/100,disc=num(d.discount),taxBase=Math.max(0,parts+(set.taxLabor?labor:0)-(set.taxLabor?disc:0)),tax=Math.round(taxBase*num(set.tax))/100;
 const total=Math.max(0,parts+labor+fees+supplies+tax-disc),paid=num(d.paid);return{parts,labor,fees,supplies,disc,tax,total,paid,due:Math.max(0,total-paid)}}
const label=d=>(d.kind==='I'?'Invoice':'Estimate')+(d.no?' '+d.no:'');

/* ---------- list ---------- */
function list(){cur=null;
 box.innerHTML=`<p>Make a written estimate, then turn it into an invoice when the job is done. Parts, labor at your rate, tax and shop supplies are added up for you. Your shop name, logo and signature come from the customer test report.</p>
 <div class="inv-btns"><button type="button" class="pri" data-a="new" data-k="E">+ New estimate</button><button type="button" data-a="new" data-k="I">+ New invoice</button><button type="button" class="sec" data-a="settings">Rates &amp; tax</button></div>
 ${docs.length?`<div class="inv-list">${docs.map((d,i)=>{const t=totals(d);return`<button type="button" class="inv-li" data-a="open" data-i="${i}"><span><b>${esc(label(d))}</b> · ${esc(d.date)}<br><span class="inv-s">${esc([d.cust,d.veh].filter(Boolean).join(' · ')||'No customer yet')}</span></span><span class="inv-amt">${money(t.total)}${d.kind==='I'?`<br><span class="inv-s ${t.due>0?'due':'paid'}">${t.due>0?'Due '+money(t.due):'Paid'}</span>`:''}</span></button>`}).join('')}</div>`:'<p class="inv-s">No estimates or invoices yet.</p>'}`}

/* ---------- settings ---------- */
function settings(){cur=null;
 box.innerHTML=`<h4>Rates &amp; tax</h4><div class="inv-grid">
 <label>Labor rate ($/hour)<input id="ivRate" inputmode="decimal" value="${esc(set.rate)}"></label>
 <label>Sales tax (%)<input id="ivTax" inputmode="decimal" value="${esc(set.tax)}"></label>
 <label>Shop supplies (% of labor, 0 for none)<input id="ivSup" inputmode="decimal" value="${esc(set.supplies)}"></label>
 <label class="inv-ck"><input type="checkbox" id="ivTaxL"${set.taxLabor?' checked':''}> Charge tax on labor too</label></div>
 <p class="inv-s">Tax rules differ by state. In New Jersey, most auto repair labor is taxable, so check "tax on labor". Ask your accountant if you're not sure.</p>
 <label class="inv-wide">Warranty and terms (printed at the bottom)<textarea id="ivTerms" rows="3">${esc(set.terms)}</textarea></label>
 <label class="inv-wide">Payment methods<input id="ivPay" value="${esc(set.pay)}"></label>
 <div class="inv-btns"><button type="button" class="pri" data-a="saveset">Save</button><button type="button" class="sec" data-a="list">Cancel</button></div>`}

/* ---------- editor ---------- */
function edit(d){cur=d;const t=totals(d);
 box.innerHTML=`<div class="inv-top"><button type="button" class="sec" data-a="list">← All</button><b>${esc(label(d)||'New')}</b></div>
 <div class="inv-grid">
  <label>Date<input data-f="date" type="date" value="${esc(d.date)}"></label>
  <label>${d.kind==='I'?'Invoice':'Estimate'} number<input data-f="no" value="${esc(d.no)}"></label>
  <label>Customer<input data-f="cust" value="${esc(d.cust)}" autocomplete="off"></label>
  <label>Phone<input data-f="phone" inputmode="tel" value="${esc(d.phone)}"></label>
  <label>Email<input data-f="email" inputmode="email" autocapitalize="off" value="${esc(d.email)}"></label>
  <label>Vehicle<input data-f="veh" value="${esc(d.veh)}" placeholder="Year make model"></label>
  <label>VIN<input data-f="vin" value="${esc(d.vin)}" autocapitalize="characters"></label>
  <label>Mileage<input data-f="miles" inputmode="numeric" value="${esc(d.miles)}"></label>
 </div>
 <p class="inv-s"><button type="button" class="inv-link" data-a="fromrep">Fill in from the customer test report</button> (customer, vehicle and recommended repairs)</p>
 <h4>Parts and labor</h4>
 <div class="inv-items">${d.items.map((it,i)=>`<div class="inv-it" data-i="${i}">
  <select data-g="t" aria-label="Type">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}"${it.t===k?' selected':''}>${v}</option>`).join('')}</select>
  <input data-g="d" class="inv-d" placeholder="${it.t==='L'?'e.g. Diagnose no-crank, replace starter':it.t==='P'?'e.g. Starter (reman), part # ...':'e.g. Mobile service call'}" value="${esc(it.d)}" aria-label="Description">
  <label class="inv-n">${it.t==='L'?'Hours':'Qty'}<input data-g="q" inputmode="decimal" value="${esc(it.q)}"></label>
  <label class="inv-n">${it.t==='L'?'Rate':'Price'}<input data-g="u" inputmode="decimal" value="${esc(it.u)}"></label>
  <span class="inv-line">${money(num(it.q)*num(it.u))}</span>
  <button type="button" class="inv-x" data-a="del" aria-label="Remove line">✕</button></div>`).join('')}</div>
 <div class="inv-btns"><button type="button" data-a="add" data-k="L">+ Labor</button><button type="button" data-a="add" data-k="P">+ Part</button><button type="button" data-a="add" data-k="F">+ Fee</button></div>
 <div class="inv-grid"><label>Discount ($)<input data-f="discount" inputmode="decimal" value="${esc(d.discount)}"></label>${d.kind==='I'?`<label>Paid so far ($)<input data-f="paid" inputmode="decimal" value="${esc(d.paid)}"></label>`:`<label>Deposit taken ($)<input data-f="paid" inputmode="decimal" value="${esc(d.paid)}"></label>`}</div>
 <label class="inv-wide">Notes for the customer<textarea data-f="notes" rows="2">${esc(d.notes)}</textarea></label>
 <div class="inv-tot" id="ivTot">${totHTML(t,d)}</div>
 <div class="inv-btns"><button type="button" class="pri" data-a="print">Print / save PDF</button><button type="button" data-a="copy">Copy as text</button>${d.kind==='E'?'<button type="button" data-a="toinv">Turn into invoice</button>':`<button type="button" data-a="paidfull">Mark paid</button>`}<button type="button" class="sec" data-a="dup">Duplicate</button><button type="button" class="sec" data-a="remove">Delete</button></div>
 <p class="inv-s" id="ivMsg"></p>`}
function totHTML(t,d){const r=(a,b,c='')=>`<div class="${c}"><span>${a}</span><b>${b}</b></div>`;
 return r('Parts',money(t.parts))+r('Labor',money(t.labor))+(t.fees?r('Fees',money(t.fees)):'')+(t.supplies?r(`Shop supplies (${set.supplies}%)`,money(t.supplies)):'')+(t.disc?r('Discount','−'+money(t.disc)):'')+r(`Tax (${set.tax}%${set.taxLabor?', parts and labor':', parts'})`,money(t.tax))+r('Total',money(t.total),'big')+(t.paid?r(d.kind==='I'?'Paid':'Deposit','−'+money(t.paid))+r('Balance due',money(t.due),'big'):'')}
function persist(){if(!cur)return;const i=docs.indexOf(cur);if(i<0)docs.unshift(cur);save()}
function refreshTotals(){if(!cur)return;$('ivTot').innerHTML=totHTML(totals(cur),cur);box.querySelectorAll('.inv-it').forEach(r=>{const it=cur.items[+r.dataset.i];r.querySelector('.inv-line').textContent=money(num(it.q)*num(it.u))})}
function nextNo(kind){const n=set.next[kind]||1;set.next[kind]=n+1;saveSet();return(kind==='I'?'INV-':'EST-')+String(n).padStart(4,'0')}

/* ---------- output ---------- */
function shop(){const g=id=>($(id)&&$(id).value||st.get('bdc-cr-'+id)||'').trim();return{name:g('crShop'),phone:g('crPhone'),web:g('crWeb'),tech:g('crTech'),logo:isPro()?st.get('bdc-cr-logo')||'':'',sig:isPro()?st.get('bdc-cr-sig')||'':''}}
function html(d){const s=shop(),t=totals(d);let qr='';
 if(isPro()&&st.get('bdc-cr-qr')!=='0'&&window.BDCqr){const target=s.web?(/^https?:/i.test(s.web)?s.web:'https://'+s.web):s.phone?'tel:'+s.phone.replace(/[^0-9+]/g,''):'';const q=target&&BDCqr(target);if(q)qr=`<img src="${q}" alt="" style="width:90px;height:90px">`}
 const rows=d.items.filter(i=>i.d||num(i.u)).map(i=>`<tr><td>${TYPES[i.t]}</td><td>${esc(i.d)}</td><td style="text-align:right">${esc(i.q)}</td><td style="text-align:right">${money(i.u)}</td><td style="text-align:right">${money(num(i.q)*num(i.u))}</td></tr>`).join('');
 const tl=(a,b,bold)=>`<tr><td style="padding:2px 8px">${a}</td><td style="text-align:right;padding:2px 0;${bold?'font-weight:700;font-size:1.1em':''}">${b}</td></tr>`;
 return`<style>#sdprintreport table,#sdprintreport thead,#sdprintreport tbody,#sdprintreport tr,#sdprintreport th,#sdprintreport td{background:#fff!important;color:#000!important;border-radius:0!important;box-shadow:none!important}#sdprintreport th{font-size:.8em;text-transform:none;letter-spacing:0;padding:4px 6px}#sdprintreport td{padding:4px 6px;border-bottom:1px solid #ddd}</style><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div>${s.logo?`<img src="${s.logo}" alt="" style="max-height:70px;max-width:220px;display:block;margin-bottom:6px">`:''}<b style="font-size:1.25em">${esc(s.name||'Your shop')}</b><br>${esc([s.phone,s.web].filter(Boolean).join(' · '))}</div>
 <div style="text-align:right"><b style="font-size:1.6em">${d.kind==='I'?'INVOICE':'ESTIMATE'}</b><br>${esc(d.no)}<br>${esc(d.date)}${qr?'<br>'+qr:''}</div></div>
 <hr><table style="width:100%;font-size:.95em"><tr><td style="vertical-align:top;width:50%"><b>Customer</b><br>${esc(d.cust||'')}<br>${esc([d.phone,d.email].filter(Boolean).join(' · '))}</td><td style="vertical-align:top"><b>Vehicle</b><br>${esc(d.veh||'')}<br>${d.vin?'VIN '+esc(d.vin)+'<br>':''}${d.miles?'Mileage '+esc(d.miles):''}</td></tr></table>
 <table style="width:100%;border-collapse:collapse;margin-top:12px" border="0"><thead><tr style="border-bottom:1.5px solid #000;text-align:left"><th>Type</th><th>Description</th><th style="text-align:right">Qty / hrs</th><th style="text-align:right">Price</th><th style="text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table>
 <table style="margin:12px 0 0 auto;min-width:260px">${tl('Parts',money(t.parts))}${tl('Labor',money(t.labor))}${t.fees?tl('Fees',money(t.fees)):''}${t.supplies?tl('Shop supplies',money(t.supplies)):''}${t.disc?tl('Discount','−'+money(t.disc)):''}${tl('Tax ('+set.tax+'%)',money(t.tax))}${tl('Total',money(t.total),1)}${t.paid?tl(d.kind==='I'?'Paid':'Deposit','−'+money(t.paid))+tl('Balance due',money(t.due),1):''}</table>
 ${d.notes?`<p><b>Notes:</b> ${esc(d.notes)}</p>`:''}${set.pay?`<p><b>Payment:</b> ${esc(set.pay)}</p>`:''}${set.terms?`<p style="font-size:.85em">${esc(set.terms)}</p>`:''}
 ${d.kind==='E'?'<p style="margin-top:22px">I authorize the work above. ____________________________ Date ________</p>':''}
 ${s.sig?`<p style="margin-top:14px"><img src="${s.sig}" alt="" style="height:50px"><br>${esc(s.tech||'Technician')}</p>`:''}`}
function text(d){const s=shop(),t=totals(d);return[`${d.kind==='I'?'INVOICE':'ESTIMATE'} ${d.no}  ${d.date}`,s.name,[s.phone,s.web].filter(Boolean).join(' · '),'',`Customer: ${d.cust}`,`Vehicle: ${d.veh}${d.vin?'  VIN '+d.vin:''}`,'',
 ...d.items.filter(i=>i.d||num(i.u)).map(i=>`${TYPES[i.t]}: ${i.d}  ${i.q} × ${money(i.u)} = ${money(num(i.q)*num(i.u))}`),'',`Parts ${money(t.parts)}  Labor ${money(t.labor)}${t.fees?'  Fees '+money(t.fees):''}${t.supplies?'  Supplies '+money(t.supplies):''}${t.disc?'  Discount −'+money(t.disc):''}  Tax ${money(t.tax)}`,`TOTAL ${money(t.total)}`,t.paid?`Balance due ${money(t.due)}`:'',d.notes?'Notes: '+d.notes:'',set.pay?'Payment: '+set.pay:'',set.terms].filter(x=>x!=null).join('\n').replace(/\n{3,}/g,'\n\n')}
const gate=()=>{if(isPro())return true;window.BDCPro&&BDCPro.paywall('Estimates and invoices are part of Pro. You can build one free; Pro lets you print, save as PDF and send it.');return false};

/* ---------- events ---------- */
box.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='list')return list();
 if(a==='settings')return settings();
 if(a==='saveset'){set.rate=num($('ivRate').value);set.tax=num($('ivTax').value);set.supplies=num($('ivSup').value);set.taxLabor=$('ivTaxL').checked;set.terms=$('ivTerms').value;set.pay=$('ivPay').value;saveSet();return list()}
 if(a==='new'){const d=blank(b.dataset.k);d.no=nextNo(d.kind);cur=d;persist();return edit(d)}
 if(a==='open')return edit(docs[+b.dataset.i]);
 if(!cur)return;
 const msg=t=>{const m=$('ivMsg');if(m)m.textContent=t};
 if(a==='add'){const k=b.dataset.k;cur.items.push({t:k,d:'',q:k==='L'?'1.0':'1',u:k==='L'?set.rate:''});persist();edit(cur);const r=box.querySelector('.inv-it:last-child .inv-d');r&&r.focus();return}
 if(a==='del'){cur.items.splice(+b.closest('.inv-it').dataset.i,1);persist();return edit(cur)}
 if(a==='fromrep'){const n=fromReport(cur);cur.items.forEach(i=>{if(i.t==='L'&&!num(i.u))i.u=set.rate});persist();edit(cur);msg(n?`Added ${n} repair${n===1?'':'s'} from the report. Set the hours and add the parts.`:'Copied the customer and vehicle. The report has no recommended repairs yet.');return}
 if(a==='toinv'){const d=JSON.parse(JSON.stringify(cur));d.id=Date.now().toString(36);d.kind='I';d.no=nextNo('I');d.date=today();d.from=cur.no;cur.status='done';docs.unshift(d);save();edit(d);msg(`Made from ${cur.no}. Check the final hours and parts.`);return}
 if(a==='paidfull'){cur.paid=String(totals(cur).total.toFixed(2));persist();return edit(cur)}
 if(a==='dup'){const d=JSON.parse(JSON.stringify(cur));d.id=Date.now().toString(36);d.no=nextNo(d.kind);d.date=today();d.paid='';docs.unshift(d);save();return edit(d)}
 if(a==='remove'){if(!confirm('Delete '+label(cur)+'?'))return;docs=docs.filter(x=>x!==cur);save();return list()}
 if(a==='copy'){if(!gate())return;const t=text(cur);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>msg('Copied. Paste it into a text or email.'),()=>msg('Couldn\'t copy on this device.'));return}
 if(a==='print'){if(!gate())return;document.getElementById('sdprintreport')?.remove();const r=document.createElement('div');r.id='sdprintreport';r.innerHTML=html(cur);document.body.append(r);window.addEventListener('afterprint',()=>r.remove(),{once:true});window.print();return}
});
box.addEventListener('input',e=>{if(!cur)return;const f=e.target.dataset.f,g=e.target.dataset.g;
 if(f){cur[f]=e.target.value;persist();if(f==='discount'||f==='paid')refreshTotals();return}
 if(g){const it=cur.items[+e.target.closest('.inv-it').dataset.i];it[g]=e.target.value;persist();if(g==='t'){edit(cur);return}refreshTotals()}});
box.addEventListener('change',e=>{if(cur&&e.target.dataset.g==='t'){const it=cur.items[+e.target.closest('.inv-it').dataset.i];it.t=e.target.value;if(it.t==='L'&&!num(it.u))it.u=set.rate;persist();edit(cur)}});
window.BDCInv={docs:()=>docs,totals};
list();
})();
