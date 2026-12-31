/* Basic Diag Companion: flag-hours tracker for flat-rate technicians.
   Log each repair order's flagged hours and each day's clock hours; see the week's efficiency and pay.
   Everything stays on this device. Inlined by scripts/inline-modules.py. */
(()=>{
const box=document.getElementById('flagBox');if(!box)return;
const st={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}}};
const J=(k,d)=>{try{const v=JSON.parse(st.get(k)||'null');return v==null?d:v}catch(e){return d}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>{const n=parseFloat(String(v).replace(/[^0-9.\-]/g,''));return isNaN(n)?0:n};
const KEY='bdc-flag-v1';
let D=Object.assign({rate:'',goal:40,start:1,ros:[],clock:{}},J(KEY,{}));
const save=()=>st.set(KEY,JSON.stringify(D));
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const weekStart=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());const back=(x.getDay()-D.start+7)%7;x.setDate(x.getDate()-back);return x};
let wk=weekStart(new Date());
const days=()=>Array.from({length:7},(_,i)=>{const x=new Date(wk);x.setDate(x.getDate()+i);return x});
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TY={C:'Customer pay',W:'Warranty',I:'Internal',B:'Comeback (no pay)'};
const h1=n=>(Math.round(n*10)/10).toFixed(1);
const money=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

function sums(){const ds=days().map(ymd),set=new Set(ds);const ros=D.ros.filter(r=>set.has(r.date));
 const flag=ros.filter(r=>r.t!=='B').reduce((a,r)=>a+num(r.h),0),clock=ds.reduce((a,d)=>a+num(D.clock[d]),0),byType={};
 ros.forEach(r=>{byType[r.t]=(byType[r.t]||0)+num(r.h)});
 const rate=num(D.rate),pay=flag*rate;return{ds,ros,flag,clock,byType,pay,eff:clock?flag/clock*100:null,per:clock&&rate?pay/clock:null}}
function draw(){const s=sums(),end=new Date(wk);end.setDate(end.getDate()+6);const f=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
 const pct=D.goal?Math.min(100,s.flag/num(D.goal)*100):0,todayStr=ymd(new Date());
 box.innerHTML=`<p>For flat-rate techs: log the hours you flag on each repair order and the hours you're on the clock. See your week's total, efficiency and what you're really making per hour.</p>
 <div class="fl-wk"><button type="button" data-a="prev" aria-label="Previous week">‹</button><b>${f(wk)} – ${f(end)}</b><button type="button" data-a="next" aria-label="Next week">›</button>${ymd(wk)!==ymd(weekStart(new Date()))?'<button type="button" class="sec" data-a="now">This week</button>':''}</div>
 <div class="fl-cards"><div><span>Flagged</span><b>${h1(s.flag)}</b><small>hours</small></div><div><span>On the clock</span><b>${h1(s.clock)}</b><small>hours</small></div><div><span>Efficiency</span><b>${s.eff==null?'–':Math.round(s.eff)+'%'}</b><small>flagged ÷ clock</small></div>${num(D.rate)?`<div><span>Gross pay</span><b>${money(s.pay)}</b><small>${s.per==null?'':money(s.per)+' per clock hour'}</small></div>`:''}</div>
 ${num(D.goal)?`<div class="fl-goal"><span>Goal ${h1(num(D.goal))} h: ${s.flag>=num(D.goal)?'reached 🎉':h1(num(D.goal)-s.flag)+' h to go'}</span><i><b style="width:${pct}%"></b></i></div>`:''}
 ${Object.keys(s.byType).length?`<p class="fl-s">${Object.entries(s.byType).map(([t,h])=>`${TY[t]}: ${h1(h)} h`).join(' · ')}</p>`:''}
 <div class="fl-days">${s.ds.map((d,i)=>{const ros=D.ros.map((r,j)=>[r,j]).filter(([r])=>r.date===d),fh=ros.filter(([r])=>r.t!=='B').reduce((a,[r])=>a+num(r.h),0);
  return`<div class="fl-day${d===todayStr?' today':''}"><div class="fl-dh"><b>${DN[days()[i].getDay()]} ${days()[i].getDate()}</b><span>${h1(fh)} flagged</span><label>Clock<input inputmode="decimal" data-clock="${d}" value="${esc(D.clock[d]||'')}" placeholder="0.0" aria-label="Clock hours ${DN[days()[i].getDay()]}"></label></div>
  ${ros.map(([r,j])=>`<div class="fl-ro${r.t==='B'?' cb':''}"><span><b>${esc(r.ro||'RO')}</b> ${esc(r.d||'')}<br><small>${esc(r.v||'')}${r.v?' · ':''}${TY[r.t]}</small></span><b>${h1(num(r.h))}</b><button type="button" class="fl-x" data-del="${j}" aria-label="Delete">✕</button></div>`).join('')}
  <button type="button" class="fl-add" data-add="${d}">+ Repair order</button></div>`}).join('')}</div>
 <details class="fl-set"><summary>Settings</summary><div class="fl-grid">
  <label>Flat rate ($ per flagged hour)<input id="flRate" inputmode="decimal" value="${esc(D.rate)}" placeholder="e.g. 32.00"></label>
  <label>Weekly goal (flagged hours)<input id="flGoal" inputmode="decimal" value="${esc(D.goal)}"></label>
  <label>Pay week starts on<select id="flStart">${DN.map((n,i)=>`<option value="${i}"${+D.start===i?' selected':''}>${n}</option>`).join('')}</select></label></div>
  <div class="fl-btns"><button type="button" class="sec" data-a="csv">Export all to CSV</button></div>
  <p class="fl-s">Saved only on this device. Export now and then so you have a copy. Use it to check your paycheck against what you flagged.</p></details>`}
function addForm(d){const el=box.querySelector(`[data-add="${d}"]`);if(!el)return;const f=document.createElement('div');f.className='fl-form';
 f.innerHTML=`<input data-k="ro" placeholder="RO #" inputmode="numeric" aria-label="RO number"><input data-k="h" placeholder="Hours" inputmode="decimal" aria-label="Flagged hours"><input data-k="d" class="w" placeholder="Job, e.g. Front brakes" aria-label="Job"><input data-k="v" class="w" placeholder="Vehicle (optional)" aria-label="Vehicle"><select data-k="t" aria-label="Pay type">${Object.entries(TY).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button type="button" class="pri" data-save="${d}">Add</button>`;
 el.replaceWith(f);f.querySelector('[data-k="ro"]').focus()}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.a==='prev'){wk.setDate(wk.getDate()-7);return draw()}
 if(b.dataset.a==='next'){wk.setDate(wk.getDate()+7);return draw()}
 if(b.dataset.a==='now'){wk=weekStart(new Date());return draw()}
 if(b.dataset.add)return addForm(b.dataset.add);
 if(b.dataset.save){const f=b.closest('.fl-form'),v=k=>f.querySelector(`[data-k="${k}"]`).value.trim();if(!num(v('h'))&&v('t')!=='B'){f.querySelector('[data-k="h"]').focus();return}
  D.ros.push({date:b.dataset.save,ro:v('ro'),h:v('h'),d:v('d'),v:v('v'),t:v('t')});save();return draw()}
 if(b.dataset.del!=null){const r=D.ros[+b.dataset.del];if(r&&confirm(`Delete RO ${r.ro||''} (${r.h} h)?`)){D.ros.splice(+b.dataset.del,1);save();draw()}return}
 if(b.dataset.a==='csv'){const rows=[['Date','RO','Job','Vehicle','Type','Flagged hours'],...D.ros.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(r=>[r.date,r.ro,r.d,r.v,TY[r.t],r.h]),[],['Date','Clock hours'],...Object.keys(D.clock).sort().filter(k=>num(D.clock[k])).map(k=>[k,D.clock[k]])];
  const csv=rows.map(r=>r.map(x=>/[",\n]/.test(String(x==null?'':x))?'"'+String(x).replace(/"/g,'""')+'"':(x==null?'':x)).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='flag-hours-'+ymd(new Date())+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return}
});
box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.fl-form')){const b=e.target.closest('.fl-form').querySelector('[data-save]');b&&b.click()}});
box.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.clock!=null){D.clock[t.dataset.clock]=t.value;save();draw();return}
 if(t.id==='flRate'){D.rate=t.value;save();draw();box.querySelector('.fl-set').open=true;return}
 if(t.id==='flGoal'){D.goal=t.value;save();draw();box.querySelector('.fl-set').open=true;return}
 if(t.id==='flStart'){D.start=+t.value;wk=weekStart(new Date());save();draw();box.querySelector('.fl-set').open=true}});
window.BDCFlag={data:()=>D,sums};
draw();
})();
