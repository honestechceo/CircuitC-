/* Basic Diag Companion: guided diagnosis sessions.
   Inlined into index.html at the end of the page (see scripts/inline-modules.py).
   Edit here, then run: python3 scripts/inline-modules.py */
(()=>{
const $=id=>document.getElementById(id);
const box=$('gsBox');if(!box)return;
const KEY='bdc-sessions-v1';
const FZ={"2":18.1,"3":29.6,"4":42.5,"5":56.3,"7.5":92.1,"10":134.8,"15":218.3,"20":311.5,"25":423.7,"30":540.6};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isPro=()=>!!(window.BDCPro&&BDCPro.isPro());
const f2=v=>(+v).toFixed(2);
const DCV='Set the meter to DC volts (V⎓). Red lead in the V jack, black in COM.';

/* step: {id,t,how,in:[{k,label,unit,type,opts}],ev(vals,ctx)->[r,msg],next(r,vals,ctx)->id|null,map}
   choice step: {id,t,how,choices:[[label,nextId]]} */
const REST={id:'rest',t:'Battery resting voltage',how:'Car off for at least an hour, or turn the headlights on for 1 minute and then off to remove the surface charge. '+DCV+' Red on battery +, black on battery −.',in:[{k:'v',label:'Battery voltage',unit:'V'}],
 ev:({v})=>v>=12.6?['ok','Fully charged ('+f2(v)+' V).']:v>=12.4?['ok','About 75% charged. That is OK to keep testing.']:v>=12.2?['chk','About 50% charged. Charge the battery before you trust the next tests.']:['bad','Discharged. Charge the battery, then load-test it. If it won\'t hold 12.4 V or more after a full charge, the battery is bad.'],
 map:{crRest:'v'}};

const FLOWS={
batt:{t:'Battery & charging',d:'Resting voltage, cranking, charging, ripple and cable drops.',free:true,start:'rest',steps:[
 {...REST,next:()=> 'crank'},
 {id:'crank',t:'Cranking voltage',how:'Leave the meter on the battery posts. Crank the engine for up to 10 seconds and watch for the lowest voltage.',in:[{k:'v',label:'Lowest voltage while cranking',unit:'V'}],
  ev:({v})=>v>=9.6?['ok','Good. The battery holds up under the starter load.']:['bad','Low. Load-test the battery. If the battery tests good, check the starter current and cable voltage drops (Click / no crank session).'],next:()=> 'chg',map:{crCrank:'v'}},
 {id:'chg',t:'Charging voltage',how:'Engine running at about 2,000 rpm with the headlights and blower on. Measure at the battery posts.',in:[{k:'v',label:'Charging voltage',unit:'V'}],
  ev:({v})=>v>=13.5&&v<=14.8?['ok','Good. The alternator is charging.']:v<13.5?['chk','Low. Some newer "smart charging" cars run lower on purpose, so check the spec. If it really is low, check the cables next.']:['bad','Too high: overcharging. Check the voltage regulator, or the battery current sensor on newer cars. Check the factory spec.'],
  next:(r,{v})=>v<13.5?'chgp':'rip',map:{crChg:'v'}},
 {id:'chgp',t:'Alternator output cable drop',how:'Keep the engine at 2,000 rpm with loads on. '+DCV+' Red on the alternator output stud, black on battery +.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.5?['ok','The cable is fine.']:['bad','Too much drop. Clean or repair the output cable, its fuse link and the connections.'],next:()=> 'chgg',map:{crVdP:'v'},what:'Alternator output cable'},
 {id:'chgg',t:'Alternator ground drop',how:'Same conditions. Red on the alternator case, black on battery −.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.2?['ok','The ground is fine.']:['bad','Too much drop. Clean the alternator mounting and engine ground straps.'],next:()=> 'rip',map:{crVdG:'v'}},
 {id:'rip',t:'Alternator AC ripple',how:'Set the meter to AC volts (V~). Engine running with the lights and blower on. Measure across the battery posts.',in:[{k:'v',label:'AC ripple',unit:'V AC'}],
  ev:({v})=>v<0.1?['ok','Good. The alternator diodes are fine.']:v<=0.5?['chk','Slightly high. Recheck with more load on, and compare with the spec.']:['bad','High. A bad diode or stator in the alternator. This can also drain the battery overnight and cause radio or module noise.'],next:()=>null,map:{crRip:'v'}}
],
 end(R){const bad=R.filter(x=>x.r!=='ok');if(!bad.length)return 'The battery and charging system tested good.';return bad.map(x=>x.t+': '+x.msg).join(' ')}},

draw:{t:'Battery dies overnight',d:'Measure key-off draw, then find the circuit with fuse millivolts.',start:'rest',steps:[
 {...REST,next:(r)=> 'setup'},
 {id:'setup',t:'Set up and let the car sleep',how:'Put an amp clamp (low-amp range) on the negative battery cable, or a meter in series on the mA/A jack. Don\'t crank the engine or turn on big loads with the meter in series. Close the doors (latch them shut with a screwdriver if you need the door open), lock the car, take the key fob out of range, and wait for the modules to sleep: often 20–60 minutes or more.',choices:[['The modules are asleep. Next','draw']]},
 {id:'draw',t:'Key-off draw',how:'Read the current once the modules are asleep.',in:[{k:'v',label:'Draw',unit:'mA'}],
  ev:({v})=>v<=50?['ok','Normal. If the battery still dies, test the battery and check the alternator for a bad diode (Battery & charging session).']:v<=85?['chk','Some newer cars allow up to about 85 mA. Check the factory spec.']:['bad','Too high. Find the circuit next.'],
  next:(r)=>r==='ok'?null:'fuse',map:{crDraw:'v'}},
 {id:'fuse',t:'Find the circuit (fuse millivolts)',how:'Leave everything asleep. Don\'t pull fuses yet: that can wake the modules. Set the meter to DC millivolts and touch the two test points on top of each fuse. A reading above about 0.1 mV means current is flowing through that fuse.',in:[{k:'name',label:'Fuse name or number',type:'text'},{k:'amp',label:'Fuse size (A)',type:'select',opts:Object.keys(FZ)},{k:'mv',label:'Reading across the fuse',unit:'mV'}],
  ev:({amp,mv,name})=>{const ma=mv*FZ[amp];return [ma>=25?'bad':'chk',(name?name+': ':'')+'about '+Math.round(ma)+' mA flowing on this circuit.'+(ma>=25?' That is a big part of the draw.':' That is small.')]},
  next:()=> 'fusenext'},
 {id:'fusenext',t:'Found it?',how:'Keep checking fuses until you find the one carrying most of the extra draw.',choices:[['Check another fuse','fuse'],['That\'s the circuit. Finish','__end']]}
],
 end(R){const f=R.filter(x=>x.id==='fuse').sort((a,b)=>b.n-a.n)[0];const d=R.find(x=>x.id==='draw');if(d&&d.r==='ok')return 'Key-off draw is normal ('+d.val+').';return (d?'Key-off draw '+d.val+'. ':'')+(f?'Biggest circuit: '+f.msg+' Unplug parts on that circuit one at a time until the draw drops. See "Common draw causes and fixes" in Specs.':'Check fuse millivolts to find the circuit.')}},

nocrank:{t:'Click / no crank',d:'Battery, cranking, S terminal and starter cable drops.',start:'rest',steps:[
 {...REST,next:()=> 'crank'},
 {id:'crank',t:'Voltage at the battery while trying to crank',how:'Meter on the battery posts. Turn the key to START (or press start) and watch the lowest voltage.',in:[{k:'v',label:'Lowest voltage',unit:'V'}],
  ev:({v})=>v>=9.6?['ok','The battery holds up.']:['bad','Drops low. The battery is weak, or the starter is pulling too much current (a bad starter or an engine that is hard to turn).'],next:()=> 's',map:{crCrank:'v'}},
 {id:'s',t:'S terminal (starter control wire)',how:'Key in START. '+DCV+' Red on the small S terminal at the starter, black on battery −.',in:[{k:'v',label:'Voltage at S',unit:'V'}],
  ev:({v},ctx)=>{const b=ctx.rest||12.4;return v>=b-1?['ok','Good. The control circuit is sending power to the starter.']:v>=8?['chk','Enough to pull in on most starters, but more than 1 V is being lost. Check the starter relay, the park/neutral or clutch switch and that wire.']:['bad','Not enough to pull in. Check the starter relay, the park/neutral or clutch switch, the ignition switch circuit and the S wire.']},next:()=> 'pos'},
 {id:'pos',t:'Positive cable drop while cranking',how:'Red on battery +, black on the starter\'s big power stud. Crank and read.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.5?['ok','The positive cable is fine.']:['bad','Too much drop. Clean or replace the positive cable and its ends.'],next:()=> 'gnd',map:{crVdP:'v'},what:'Starter positive cable'},
 {id:'gnd',t:'Ground drop while cranking',how:'Red on the starter case, black on battery −. Crank and read.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.3?['ok','The ground is fine.']:['bad','Too much drop. Clean or replace the engine ground strap and battery negative cable.'],next:()=>null}
],
 end(R){const bad=R.filter(x=>x.r!=='ok');if(!bad.length)return 'Battery, control circuit and cables test good. The starter itself is bad, or the engine is hard to turn. Make sure the engine turns over by hand before replacing the starter.';return bad.map(x=>x.t+': '+x.msg).join(' ')}},

part:{t:'Part doesn\'t work',d:'Power-side and ground-side voltage drop with the part commanded on.',start:'what',steps:[
 {id:'what',t:'Which part?',how:'Turn it on with its switch, or command it on with the scan tool\'s output test. Keep it commanded on for the next two tests.',in:[{k:'name',label:'Part name',type:'text'}],ev:({name})=>['ok','Testing: '+(name||'the part')+'.'],next:()=> 'pwr'},
 {id:'pwr',t:'Power-side voltage drop',how:'Part plugged in and commanded on. '+DCV+' Red on battery +, black back-probed on the part\'s power pin.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.5?['ok','The power side is good.']:v>=10?['bad','Almost all of the battery voltage is lost: the power side is open (blown fuse, open wire, bad switch or relay). Follow the Open circuit test.']:['bad','Too much drop on the power side. Move the black lead toward the battery one connection at a time to find the bad spot.'],next:()=> 'gnd',map:{crVdP:'v'},what:'@part'},
 {id:'gnd',t:'Ground-side voltage drop',how:'Still commanded on. Red back-probed on the part\'s ground pin, black on battery −.',in:[{k:'v',label:'Voltage drop',unit:'V'}],
  ev:({v})=>v<=0.2?['ok','The ground side is good.']:v>=10?['bad','The ground is open. Follow the Ground circuit test.']:['bad','Too much drop on the ground side. Check the ground connection and its eyelet.'],next:()=>null,map:{crVdG:'v'}}
],
 end(R){const bad=R.filter(x=>x.r!=='ok');if(!bad.length)return 'Power and ground are good while it is commanded on, so the part itself is bad. Confirm with a fused jumper if it is safe to do so.';return bad.map(x=>x.t+': '+x.msg).join(' ')}},

can:{t:'CAN bus / U-codes',d:'Resistance at pins 6 and 14, then CAN high and low voltage.',start:'res',steps:[
 {id:'res',t:'Resistance, pin 6 to pin 14',how:'Battery negative disconnected (or key off and everything asleep). Meter on ohms (Ω). Probe OBD-II pin 6 (CAN high) and pin 14 (CAN low).',in:[{k:'v',label:'Resistance',unit:'Ω'}],
  ev:({v})=>v>=54&&v<=66?['ok','Good: both 120 Ω end resistors are there.']:v<5?['bad','CAN high and CAN low are shorted together.']:v<54?['chk','Lower than 60 Ω: an extra resistor (an aftermarket device), or a partial short between the wires.']:v<=100?['chk','A little high. Check the connectors and splices on the network.']:v<=140?['bad','About 120 Ω: one end resistor, or the branch to it, is open. Find which module end is missing.']:['bad','Very high: both ends are open, or you are on the wrong pins. Check the diagram.'],next:()=> 'h'},
 {id:'h',t:'CAN high voltage',how:'Reconnect the battery, key on. '+DCV+' Red on pin 6, black on pin 4 or 5 (ground).',in:[{k:'v',label:'CAN high',unit:'V'}],
  ev:({v})=>v>=2.5&&v<=3.5?['ok','Normal. A meter shows an average, often about 2.6–3.0 V.']:v<1?['bad','Near 0 V: CAN high is shorted to ground.']:v>4.5?['bad','Near battery voltage: CAN high is shorted to power.']:['chk','Out of the normal range. Check with a scope, and unplug modules one at a time.'],next:()=> 'l'},
 {id:'l',t:'CAN low voltage',how:'Key on. Red on pin 14, black on pin 4 or 5.',in:[{k:'v',label:'CAN low',unit:'V'}],
  ev:({v})=>v>=1.5&&v<=2.5?['ok','Normal. A meter shows an average, often about 2.0–2.4 V.']:v<0.5?['bad','Near 0 V: CAN low is shorted to ground.']:v>4.5?['bad','Near battery voltage: CAN low is shorted to power.']:['chk','Out of the normal range. Check with a scope, and unplug modules one at a time.'],next:()=>null}
],
 end(R){const bad=R.filter(x=>x.r!=='ok');if(!bad.length)return 'The network wiring checks good at the DLC. Next, check each module\'s power and ground, and look for a module that is offline.';return bad.map(x=>x.t+': '+x.msg).join(' ')+' Tip: unplug modules one at a time while you watch the readings. The one that brings them back to normal is the problem, or its wiring.'}},

trim:{t:'Fuel trim check',d:'Enter total trims at idle and 2,500 rpm and get the likely cause.',start:'idle',steps:[
 {id:'idle',t:'Total fuel trim at idle',how:'Warm engine in closed loop, A/C off. Add short-term and long-term trim together (STFT + LTFT) for Bank 1.',in:[{k:'v',label:'STFT + LTFT at idle',unit:'%'}],
  ev:({v})=>Math.abs(v)<=10?['ok','Within ±10%: normal at idle.']:v>10?['chk','Lean at idle: the computer is adding fuel.']:['chk','Rich at idle: the computer is taking fuel away.'],next:()=> 'cruise'},
 {id:'cruise',t:'Total fuel trim at 2,500 rpm',how:'Hold a steady 2,500 rpm in Park or Neutral for about 30 seconds, then add STFT + LTFT again.',in:[{k:'v',label:'STFT + LTFT at 2,500 rpm',unit:'%'}],
  ev:({v})=>Math.abs(v)<=10?['ok','Within ±10%: normal.']:v>10?['chk','Lean at 2,500 rpm.']:['chk','Rich at 2,500 rpm.'],next:()=>null}
],
 end(R){const i=R.find(x=>x.id==='idle'),c=R.find(x=>x.id==='cruise');if(!i||!c)return '';const a=i.n,b=c.n;
  if(Math.abs(a)<=10&&Math.abs(b)<=10)return 'Fuel trims are normal. If there\'s still a fuel complaint, check the trims under load on a road test.';
  if(a>10&&b<=a-5&&b<=12)return 'Lean at idle that gets better at 2,500 rpm: a vacuum or intake leak after the MAF (air the computer didn\'t measure). Smoke test the intake, and check the PCV system, intake gaskets and brake booster hose.';
  if(a>10&&b>=a-2)return 'Lean at idle and at 2,500 rpm, the same or worse: weak fuel delivery or a MAF reading low. Do a fuel pressure and volume test under load, and compare MAF grams per second with spec.';
  if(Math.abs(a)<=10&&b>10)return 'Lean only off idle: fuel supply (pump, filter, regulator) or a MAF reading low at higher airflow. Fuel pressure test under load, then check the MAF.';
  if(a<-10||b<-10)return 'Rich (taking fuel away): leaking injector, fuel pressure too high, EVAP purge valve stuck open, or fuel in the oil. Block the purge valve and recheck, do a fuel pressure test, and smell the oil for fuel.';
  return 'Mixed pattern. Compare Bank 1 and Bank 2, and see "Fuel trim patterns" in Specs.'}}
};

let flow=null,fid='',step=null,ctx={},R=[],mode='menu';
const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}};
const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-20)))}catch(e){}};
const ICON={ok:'✓',chk:'!',bad:'✗'};

function menu(){flow=null;step=null;mode='menu';
 const list=read().slice().reverse();
 box.innerHTML='<p>Pick what you\'re working on. Each step tells you how to set up the meter, you type the reading, and the app tells you if it\'s good and what to test next.</p><div class="gs-list">'+Object.entries(FLOWS).map(([k,f])=>`<button type="button" class="gs-pick" data-f="${k}"><strong>${esc(f.t)}${f.free||isPro()?'':' <span class="tag gs-pro">PRO</span>'}</strong><small>${esc(f.d)}</small></button>`).join('')+'</div>'+
 (list.length?'<h4 class="gs-h">Recent sessions</h4><div class="gs-hist">'+list.slice(0,5).map((h,i)=>`<button type="button" class="gs-old" data-i="${i}"><strong>${esc(h.title)}</strong><small>${esc(h.when)}${h.veh?' · '+esc(h.veh):''}</small></button>`).join('')+'</div>':'');
 box.querySelectorAll('.gs-pick').forEach(b=>b.onclick=()=>begin(b.dataset.f));
 box.querySelectorAll('.gs-old').forEach(b=>b.onclick=()=>showOld(list[+b.dataset.i]));
}
function begin(k){const f=FLOWS[k];if(!f.free&&!isPro()){window.BDCPro&&BDCPro.paywall('Battery & charging is free. Pro unlocks every guided session.');return}
 flow=f;fid=k;ctx={};R=[];go(f.start)}
function go(id){if(!id||id==='__end'){finish();return}step=flow.steps.find(s=>s.id===id);render()}
function render(){mode='run';const s=step,n=R.length+1;
 let h=`<div class="gs-top"><button type="button" class="gs-x" id="gsQuit">✕ Stop</button><span class="gs-prog">${esc(flow.t)} · Step ${n}</span><button type="button" class="gs-say" id="gsSay" aria-label="Read this step out loud">🔊</button></div><h4 class="gs-title">${esc(s.t)}</h4><p class="gs-how">${esc(s.how)}</p>`;
 if(s.choices){h+='<div class="gs-actions">'+s.choices.map((c,i)=>`<button type="button" class="gs-go" data-i="${i}">${esc(c[0])}</button>`).join('')+'</div>'}
 else{h+='<div class="gs-ins">'+s.in.map(x=>x.type==='select'?`<label>${esc(x.label)}<select data-k="${x.k}">${x.opts.map(o=>`<option>${o}</option>`).join('')}</select></label>`:x.type==='text'?`<label>${esc(x.label)}<input data-k="${x.k}" type="text" autocomplete="off"></label>`:`<label>${esc(x.label)}<span class="gs-num"><input data-k="${x.k}" type="number" inputmode="decimal" step="any"><b>${esc(x.unit)}</b></span></label>`).join('')+'</div><div class="gs-actions"><button type="button" class="gs-go" id="gsCheck">Check reading</button></div><div id="gsVerdict" aria-live="polite"></div>'}
 box.innerHTML=h;
 $('gsQuit').onclick=()=>{if(!R.length||confirm('Stop this session? Readings you entered so far will be lost.'))menu()};
 $('gsSay').onclick=()=>say(s.t+'. '+s.how);
 if(s.choices)box.querySelectorAll('.gs-go').forEach(b=>b.onclick=()=>go(s.choices[+b.dataset.i][1]));
 else{const first=box.querySelector('input,select');first&&setTimeout(()=>first.focus({preventScroll:true}),60);box.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}}));$('gsCheck').onclick=check}
 if(window.BDCBay&&BDCBay.auto())say(s.t+'. '+s.how);
 box.scrollIntoView({block:'nearest'});
}
function check(){const s=step,vals={};for(const x of s.in){const el=box.querySelector(`[data-k="${x.k}"]`);let v=el.value.trim();if(x.type!=='text'&&x.type!=='select'){if(v===''||!isFinite(+v)){$('gsVerdict').innerHTML='<p class="gs-err">Enter a number for '+esc(x.label.toLowerCase())+'.</p>';el.focus();return}v=+v}vals[x.k]=v}
 const [r,msg]=s.ev(vals,ctx);if(s.id==='rest')ctx.rest=vals.v;if(s.id==='what')ctx.part=vals.name;
 const num=s.in.find(x=>x.unit);const val=num?(vals[num.k]+' '+num.unit):'';
 const nmeric=s.id==='fuse'?vals.mv*FZ[vals.amp]:(num?vals[num.k]:0);
 const nextId=s.next(r,vals,ctx);
 $('gsVerdict').innerHTML=`<div class="gs-v gs-${r}"><b>${ICON[r]} ${r==='ok'?'Good':r==='chk'?'Check':'Problem'}</b><p>${esc(msg)}</p></div><div class="gs-actions"><button type="button" class="gs-go" id="gsNext">${nextId&&nextId!=='__end'?'Next step →':'See the result →'}</button><button type="button" class="gs-sec" id="gsRedo">Change reading</button></div>`;
 box.querySelectorAll('.gs-ins input,.gs-ins select,#gsCheck').forEach(e=>e.disabled=true);
 if(window.BDCBay&&BDCBay.auto())say((r==='ok'?'Good. ':r==='chk'?'Check. ':'Problem. ')+msg);
 if(navigator.vibrate)try{navigator.vibrate(r==='ok'?20:[30,40,30])}catch(e){}
 $('gsRedo').onclick=()=>render();
 $('gsNext').onclick=()=>{R.push({id:s.id,t:s.t,r,msg,val,n:nmeric,vals,map:s.map,what:s.what});go(nextId)};
 $('gsNext').focus({preventScroll:true});
}
function finish(){const concl=flow.end(R)||'';
 const rec={title:flow.t,fid,when:new Date().toLocaleString(),R,concl};
 const a=read();a.push(rec);write(a);
 showResult(rec,true)}
function showResult(rec,fresh){mode='result';const mappable=rec.R.some(x=>x.map);
 box.innerHTML=`<div class="gs-top"><span class="gs-prog">${esc(rec.title)} · Result</span><button type="button" class="gs-say" id="gsSay" aria-label="Read the result out loud">🔊</button></div><div class="gs-sum">${rec.R.map(x=>`<div class="gs-row"><span>${esc(x.t)}${x.val?': <b>'+esc(x.val)+'</b>':''}</span><b class="cr-${x.r}">${ICON[x.r]}</b></div>`).join('')}</div><div class="gs-v gs-concl"><b>What it points to</b><p>${esc(rec.concl)}</p></div><div class="gs-actions">${mappable?'<button type="button" class="gs-go" id="gsRep">Put this on a customer report</button>':''}<button type="button" class="gs-sec" id="gsMenu">${fresh?'Start another session':'Back'}</button></div>`;
 $('gsSay').onclick=()=>say(rec.concl);
 $('gsMenu').onclick=menu;
 if(mappable)$('gsRep').onclick=()=>toReport(rec);
 if(fresh&&window.BDCBay&&BDCBay.auto())say(rec.concl);
}
function showOld(rec){showResult(rec,false)}
function toReport(rec){const set=(id,v)=>{const el=$(id);if(!el)return;el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
 const part=(rec.R.find(x=>x.id==='what')||{}).vals;
 rec.R.forEach(x=>{if(!x.map)return;Object.entries(x.map).forEach(([id,k])=>set(id,x.vals[k]));if(x.what)set('crVdWhat',x.what==='@part'?(part&&part.name)||'':x.what)});
 const rc=$('crRec');if(rc&&!rc.value.trim())set('crRec',rec.concl);
 location.hash='#calc';
 setTimeout(()=>{const d=$('crRest')&&$('crRest').closest('details');if(d){d.open=true;const top=(document.querySelector('header.top')||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom;window.scrollTo({top:scrollY+d.getBoundingClientRect().top-top-8})}},300);
}
function say(t){if(window.BDCBay&&BDCBay.say)return BDCBay.say(t);try{if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/V⎓/g,'DC volts').replace(/V~/g,'AC volts').replace(/Ω/g,' ohms').replace(/ mA/g,' milliamps').replace(/(\d) V\b/g,'$1 volts'));u.rate=1;speechSynthesis.speak(u)}catch(e){}}
window.addEventListener('hashchange',()=>{if(location.hash==='#diagnose'&&mode==='result')menu()});
window.BDCPro&&BDCPro.onChange&&BDCPro.onChange(()=>{if(mode==='menu')menu()});
menu();
})();
