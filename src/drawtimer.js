/* Basic Diag Companion: parasitic draw sleep timer. Counts down while the car's modules fall asleep,
   alerts you (a notification in the iPhone app, even when the app is in the background),
   then checks your reading and can put it on the customer report. Inlined by scripts/inline-modules.py. */
(()=>{
const box=document.getElementById('dtBox');if(!box)return;
const st={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const C=window.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.registerPlugin);
const LN=NATIVE?C.registerPlugin('LocalNotifications'):null;
const KEY='bdc-dt-v1',NID=4242;
let T=null;try{T=JSON.parse(st.get(KEY)||'null')}catch(e){}
let tick=null,done=false;
const fmt=s=>{s=Math.max(0,Math.round(s));const m=Math.floor(s/60);return`${m}:${String(s%60).padStart(2,'0')}`};
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,0.35,0.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(0.25,a.currentTime+t);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+t+0.3);o.start(a.currentTime+t);o.stop(a.currentTime+t+0.3)})}catch(e){}
 try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}try{const H=C&&C.Plugins&&C.Plugins.Haptics;H&&H.notification&&H.notification({type:'SUCCESS'})}catch(e){}}
async function notify(at){if(!LN)return;try{let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();if(p.display!=='granted')return;
 await LN.cancel({notifications:[{id:NID}]}).catch(()=>{});await LN.schedule({notifications:[{id:NID,title:'Modules should be asleep',body:'Time to read the parasitic draw. Open Basic Diag to check your reading.',schedule:{at:new Date(at),allowWhileIdle:true}}]})}catch(e){}}
async function unnotify(){if(LN)try{await LN.cancel({notifications:[{id:NID}]})}catch(e){}}
function judge(ma){if(ma<=50)return['ok','Normal for most cars (50 mA or less once asleep). Some newer cars spec under 25–35 mA: check the factory number.'];
 if(ma<=85)return['watch','A little high. Some cars with lots of modules allow up to about 85 mA. Check the factory spec before chasing it.'];
 return['bad','Something is staying awake. Find the circuit with the fuse millivolt test (Calculators → Fuse mV → current draw), or use the guided "Battery dies overnight" session.']}
function draw(){const left=T?(T.end-Date.now())/1000:0;
 if(!T){box.innerHTML=`<p>After you hook up the amp clamp (or meter in series) and lock the car, the modules need time to go to sleep before the draw reading means anything. Start the timer and walk away: it tells you when to read it.</p>
  <p class="dt-s">How long? Most cars sleep in 10–20 minutes. Many newer cars, especially with keyless entry or telematics, take 30–45 minutes, and some up to 60. The factory service information gives the exact time.</p>
  <div class="dt-pick">${[10,20,30,45,60].map(m=>`<button type="button" data-m="${m}">${m} min</button>`).join('')}<label>Other<input id="dtCustom" inputmode="numeric" placeholder="min" aria-label="Minutes"></label></div>
  <p class="dt-s">Before you start: close the doors (latch the door switches with a screwdriver if you need the doors open), close the hood switch or latch it, pull the key fob away from the car, and don't open a door during the wait. That wakes the modules and restarts the clock.</p>`;return}
 if(left>0&&!done){box.innerHTML=`<div class="dt-big" id="dtLeft">${fmt(left)}</div><p class="dt-c">left until the modules should be asleep (${T.min} min)</p>
  <div class="dt-bar"><i id="dtBar" style="width:${Math.min(100,(1-left/(T.min*60))*100)}%"></i></div>
  <p class="dt-s">${LN?'You\'ll get a notification when it\'s time, even if you leave the app.':'Keep this screen open to hear the alert (Bay mode can keep the screen on).'} Don't open a door or press the key fob while you wait.</p>
  <div class="dt-btns"><button type="button" class="sec" data-a="add5">+5 min</button><button type="button" class="sec" data-a="now">Read it now</button><button type="button" class="sec" data-a="cancel">Cancel</button></div>`;return}
 box.innerHTML=`<p class="dt-ready">✓ The modules should be asleep. Read the draw now.</p>
  <label class="dt-in">Your reading<span><input id="dtMa" inputmode="decimal" placeholder="e.g. 35" value="${T.ma||''}"> mA</span></label><div id="dtRes"></div>
  <div class="dt-btns"><button type="button" class="pri" data-a="rep">Add to report</button><button type="button" class="sec" data-a="again">Start over</button></div>
  <p class="dt-s">If the reading is in amps on your meter, 0.035 A = 35 mA.</p>`;res()}
function res(){const i=document.getElementById('dtMa'),r=document.getElementById('dtRes');if(!i||!r)return;const v=parseFloat(i.value);if(isNaN(v)){r.innerHTML='';return}T.ma=i.value;st.set(KEY,JSON.stringify(T));const[lv,t]=judge(v);r.innerHTML=`<p class="dt-r dt-${lv}"><b>${lv==='ok'?'Normal':lv==='watch'?'Check the spec':'Too high'}</b>: ${t}</p>`}
function run(){clearInterval(tick);tick=setInterval(()=>{if(!T){clearInterval(tick);return}const left=(T.end-Date.now())/1000;
 if(left<=0&&!done){done=true;clearInterval(tick);if(!T.alerted){T.alerted=1;st.set(KEY,JSON.stringify(T));beep();if(window.BDCBay&&BDCBay.say)try{BDCBay.say('The modules should be asleep. Read the draw now.')}catch(e){}}draw();return}
 const l=document.getElementById('dtLeft');if(l){l.textContent=fmt(left);const b=document.getElementById('dtBar');if(b)b.style.width=Math.min(100,(1-left/(T.min*60))*100)+'%'}else if(box.offsetParent)draw()},500)}
function start(min){T={min,end:Date.now()+min*60000};done=false;st.set(KEY,JSON.stringify(T));notify(T.end);draw();run()}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.m)return start(+b.dataset.m);
 const a=b.dataset.a;
 if(a==='add5'){T.end+=300000;T.min+=5;st.set(KEY,JSON.stringify(T));notify(T.end);return draw()}
 if(a==='now'){T.end=Date.now();T.alerted=1;done=true;st.set(KEY,JSON.stringify(T));unnotify();return draw()}
 if(a==='cancel'||a==='again'){T=null;done=false;st.del(KEY);unnotify();clearInterval(tick);return draw()}
 if(a==='rep'){const v=parseFloat((document.getElementById('dtMa')||{}).value);const f=document.getElementById('crDraw');if(f&&!isNaN(v)){f.value=String(v);f.dispatchEvent(new Event('input',{bubbles:true}));b.textContent='Added ✓'}}});
box.addEventListener('input',e=>{if(e.target.id==='dtMa')res()});
box.addEventListener('change',e=>{if(e.target.id==='dtCustom'){const m=parseInt(e.target.value,10);if(m>0&&m<=180)start(m)}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&T){done=(T.end-Date.now())<=0;draw();if(!done)run()}});
window.BDCDrawTimer={start,state:()=>T};
if(T){done=(T.end-Date.now())<=0;if(done)T.alerted=1;}draw();if(T&&!done)run();
})();
