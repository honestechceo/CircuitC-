/* Basic Diag Companion: bay mode (big buttons for gloves, high contrast,
   read steps out loud, keep the screen on). Inlined by scripts/inline-modules.py. */
(()=>{
const KEY='bdc-bay-v1',root=document.documentElement;
let cfg={on:false,talk:false,awake:true};
try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}};

/* speech */
const clean=t=>t.replace(/V⎓/g,'DC volts').replace(/V~/g,'AC volts').replace(/Ω/g,' ohms').replace(/\bmA\b/g,'milliamps').replace(/\bmV\b/g,'millivolts').replace(/(\d)\s?V\b/g,'$1 volts').replace(/(\d)\s?A\b/g,'$1 amps').replace(/\bDMM\b/g,'meter').replace(/\bECM\b/g,'E C M').replace(/[→•]/g,' ');
let speaking=null;
function say(t,btn){try{if(!('speechSynthesis' in window))return false;speechSynthesis.cancel();if(speaking&&speaking!==btn)mark(speaking,false);const u=new SpeechSynthesisUtterance(clean(t));u.onend=u.onerror=()=>{if(btn)mark(btn,false);speaking=null};speaking=btn||null;if(btn)mark(btn,true);speechSynthesis.speak(u);return true}catch(e){return false}}
function stop(){try{speechSynthesis.cancel()}catch(e){}if(speaking)mark(speaking,false);speaking=null}
function mark(b,on){b.textContent=on?'■ Stop reading':'🔊 Read aloud';b.setAttribute('aria-pressed',String(on))}
window.BDCSay=t=>say(t);

/* keep the screen awake */
let lock=null;
async function wake(){try{if(cfg.on&&cfg.awake&&navigator.wakeLock&&document.visibilityState==='visible'&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null})}}catch(e){lock=null}}
function sleep(){try{lock&&lock.release()}catch(e){}lock=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wake()});

function apply(){root.classList.toggle('bay',cfg.on);const b=document.getElementById('bayBtn');if(b){b.setAttribute('aria-pressed',String(cfg.on));b.classList.toggle('on',cfg.on)}
 if(cfg.on&&cfg.awake)wake();else sleep()}
window.BDCBay={on:()=>cfg.on,auto:()=>cfg.on&&cfg.talk,say};

/* header button + settings sheet */
const theme=document.getElementById('theme');
if(theme){const b=document.createElement('button');b.id='bayBtn';b.className='theme baybtn';b.type='button';b.setAttribute('aria-label','Bay mode settings');b.title='Bay mode';
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5c0 4-3 7-7 7h-1c-3 0-4.5-1.5-6.5-4L3 14.5a1.6 1.6 0 0 1 2.4-2.1L8 15"/></svg>';
 theme.before(b);b.addEventListener('click',open)}
const sheet=document.createElement('div');sheet.id='baySheet';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','bayTitle');
sheet.innerHTML='<div class="bay-card"><h3 id="bayTitle">Bay mode</h3><p>For working in the car: bigger buttons you can hit with gloves on, stronger contrast for bright shops, and steps read out loud.</p>'+
 '<label class="bay-row"><input type="checkbox" id="bayOn"><span><b>Bay mode on</b><small>Bigger text and buttons, high contrast</small></span></label>'+
 '<label class="bay-row"><input type="checkbox" id="bayTalk"><span><b>Read guided steps out loud</b><small>Each step and result in a guided session is read to you</small></span></label>'+
 '<label class="bay-row"><input type="checkbox" id="bayAwake"><span><b>Keep the screen on</b><small>While bay mode is on (if your iPhone supports it)</small></span></label>'+
 '<button type="button" id="bayDone">Done</button></div>';
document.body.append(sheet);
const $=id=>document.getElementById(id);
function open(){$('bayOn').checked=cfg.on;$('bayTalk').checked=cfg.talk;$('bayAwake').checked=cfg.awake;sheet.hidden=false;setTimeout(()=>$('bayOn').focus(),40)}
function close(){sheet.hidden=true;$('bayBtn')&&$('bayBtn').focus()}
['bayOn','bayTalk','bayAwake'].forEach(id=>$(id).addEventListener('change',()=>{cfg.on=$('bayOn').checked;cfg.talk=$('bayTalk').checked;cfg.awake=$('bayAwake').checked;save();apply()}));
$('bayDone').addEventListener('click',close);
sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)close()});

/* read-aloud button on every test and symptom card */
function cardText(d){const h=d.querySelector('summary h3');const body=d.querySelector('.body');if(!body)return '';
 const parts=[h?h.textContent:''];body.querySelectorAll(':scope > p, :scope > ol li, :scope > ul li, :scope > .tt-plain, :scope > div > p, :scope > ol > li').forEach(n=>{const t=n.textContent.trim();if(t&&!parts.includes(t))parts.push(t)});
 return parts.join('. ').replace(/\.\.+/g,'.')}
function addReaders(){document.querySelectorAll('#p-tests details.card, #p-symptoms details.card').forEach(d=>{const body=d.querySelector('.body');if(!body||body.querySelector('.bay-read'))return;
 const b=document.createElement('button');b.type='button';b.className='bay-read';mark(b,false);
 b.addEventListener('click',()=>{if(speaking===b){stop();return}say(cardText(d),b)});body.prepend(b)})}
addReaders();setTimeout(addReaders,1500);
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('details.card')&&!e.target.open&&speaking&&e.target.contains(speaking))stop()},true);
window.addEventListener('hashchange',stop);
apply();
})();
