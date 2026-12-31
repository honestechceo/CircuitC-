/* Basic Diag Companion: scope pattern library (known-good and common bad waveforms).
   Drawn as SVG illustrations. Inlined by scripts/inline-modules.py. */
(()=>{
const box=document.getElementById('spBox');if(!box)return;
const W=320,H=150,L=34,R=8,T=10,B=24;
function svg(fn,o){const t0=o.t0||0,t1=o.t1,v0=o.v0,v1=o.v1,n=o.n||600;
 const X=t=>L+(t-t0)/(t1-t0)*(W-L-R),Y=v=>T+(1-(v-v0)/(v1-v0))*(H-T-B);
 let g='';for(let i=0;i<=o.gx;i++){const x=L+i*(W-L-R)/o.gx;g+=`<line x1="${x}" y1="${T}" x2="${x}" y2="${H-B}"/>`}for(let i=0;i<=o.gy;i++){const y=T+i*(H-T-B)/o.gy;g+=`<line x1="${L}" y1="${y}" x2="${W-R}" y2="${y}"/>`}
 const lab=[];for(let i=0;i<=o.gy;i+=o.ly||1){const v=v1-i*(v1-v0)/o.gy;lab.push(`<text x="${L-4}" y="${T+i*(H-T-B)/o.gy+3}" text-anchor="end">${+v.toFixed(1)}</text>`)}
 const traces=(Array.isArray(fn)?fn:[fn]).map((f,k)=>{let d='';for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;let v=f(t);v=Math.max(v0,Math.min(v1,v));d+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(v).toFixed(1)}return `<path d="${d}" class="sp-tr${k}"/>`}).join('');
 const notes=(o.notes||[]).map(([t,v,txt,anchor])=>`<text x="${X(t)}" y="${Y(v)}" class="sp-note" text-anchor="${anchor||'middle'}">${txt}</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria||'waveform'}"><g class="sp-grid">${g}</g><g class="sp-lab">${lab.join('')}<text x="${W-R}" y="${H-6}" text-anchor="end">${o.xl}</text></g>${traces}${notes}<text x="${L+2}" y="${H-6}" class="sp-unit">${o.yl}</text></svg>`}
const sq=(t,per,duty)=>((t%per+per)%per)<per*duty;
const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));

/* ---- waveform functions ---- */
const hall=(lo,hi,opt={})=>t=>{if(opt.drop&&t>opt.drop[0]&&t<opt.drop[1])return lo;const per=2,ph=((t%per)+per)%per;let v;
 if(opt.round){v=ph<1?lo+(hi-lo)*(1-Math.exp(-ph*6)):lo+(hi-lo)*Math.exp(-(ph-1)*6)}else v=ph<1?hi:lo;return v+(opt.noise?Math.sin(t*90)*0.08:0)};
const vr=(amp,opt={})=>t=>{const tooth=0.6,k=Math.floor(t/tooth),ph=(t/tooth)-k;let a=amp;if(opt.dmg&&k===opt.dmg)a*=0.35;if(k%12===11)return opt.gapAmp?0:Math.sin(ph*Math.PI*2)*a*(opt.gapAmp||0);let v=Math.sin(ph*Math.PI*2)*a;if(k%12===0)v=Math.sin(ph*Math.PI*2)*a*1.6;if(opt.noise&&Math.abs(Math.sin(t*37))>0.995)v+=amp*1.5;return v};
const inj=(o={})=>t=>{const on=1,off=on+(o.pw||3),bat=13.8,bot=o.bot||0.4,spike=o.spike||70;
 if(t<on)return bat;if(t<off){const x=t-on;return bot+ (x>0.9&&x<1.25&&!o.noHump?0.6:0)+x*0.05}const x=t-off;
 if(x<0.08)return bot+(spike-bot)*ramp(x,0,0.04);if(x<0.45)return bat+(spike-bat)*Math.exp(-(x-0.08)*14);const hump=o.noHump?0:3.2*Math.exp(-Math.pow((x-0.9)/0.18,2));return bat+hump};
const sec=(o={})=>t=>{const fire=1.2,kv=o.kv||8,burn=o.burn||1.5,sl=o.sl||1.4;let v=0;
 if(t<0.3)return 0;if(t<0.4)return -1.2*Math.sin((t-0.3)*60)*Math.exp(-(t-0.3)*20);if(t<fire)return 0;
 const x=t-fire;if(x<0.05)return kv*ramp(x,0,0.02)*(x<0.03?1:0.2);if(x<burn)return sl+(o.rise?x*0.6:0)+Math.sin(x*80)*0.08;
 const y=x-burn;if(o.noOsc)return y<0.08?-2*(1-y/0.08):0;return -2.5*Math.exp(-y*5)*Math.cos(y*30)};
const can=(o={})=>[t=>{if(o.hStuck!=null)return o.hStuck;const bit=Math.floor(t/0.5),dom=[0,1,1,0,1,0,0,1,1,1,0,1,0,0,1,0][bit%16];let v=dom?3.5:2.5;if(o.short)v=2.5+(dom?0.15:0);if(o.ring){const x=t%0.5;v+=0.6*Math.exp(-x*25)*Math.sin(x*120)}return v},
 t=>{if(o.lStuck!=null)return o.lStuck;const bit=Math.floor(t/0.5),dom=[0,1,1,0,1,0,0,1,1,1,0,1,0,0,1,0][bit%16];let v=dom?1.5:2.5;if(o.short)v=2.5+(dom?0.15:0);if(o.ring){const x=t%0.5;v-=0.6*Math.exp(-x*25)*Math.sin(x*120)}return v}];
const rip=(o={})=>t=>{const per=1,ph=((t%per)+per)%per,k=Math.floor(t/per);let v=0.04*Math.abs(Math.sin(ph*Math.PI*6))-0.02;if(o.diode){const miss=Math.floor(ph*6)===2;v=miss?-0.25*Math.sin((ph*6-2)*Math.PI):0.05*Math.abs(Math.sin(ph*Math.PI*6))}return v};

const P=[
{k:'hall',s:'Hall / digital',t:'Crank or cam sensor: Hall / digital',setup:'Back-probe the signal wire, scope ground on the sensor ground or battery −. About 2 V per division, 2–5 ms per division. Crank or idle the engine.',
 good:[hall(0.1,5),{t1:8,v0:-1,v1:6,gx:8,gy:7,xl:'ms',yl:'V',notes:[[3,5.6,'Flat top near the reference voltage'],[5,0.8,'Bottom near 0 V']]},'A clean square wave. The top is the sensor\'s reference (often 5 V, sometimes 8–12 V) and the bottom sits right at 0 V. The edges are straight up and down. The missing or extra tooth shows up as a longer or shorter pulse in the same spot every turn.'],
 bad:[[hall(1.4,5),{t1:8,v0:-1,v1:6,gx:8,gy:7,xl:'ms',yl:'V',notes:[[5,2.2,'Bottom won\'t pull to 0 V']]},'Bottom sits well above 0 V','A bad sensor ground or a failing sensor. Do a voltage drop test on the sensor ground. The computer may miss teeth and cause stalling or a no-start.'],
  [hall(0.1,5,{drop:[3,5.2]}),{t1:8,v0:-1,v1:6,gx:8,gy:7,xl:'ms',yl:'V',notes:[[4.1,1.1,'Missing pulses']]},'Pulses drop out','The signal disappears for a moment: a loose connector, a broken wire inside the insulation, or a failing sensor. Wiggle the harness while you watch.'],
  [hall(0.1,3.2,{round:true}),{t1:8,v0:-1,v1:6,gx:8,gy:7,xl:'ms',yl:'V',notes:[[3,4.2,'Low, rounded top']]},'Low top with rounded edges','Weak reference voltage or high resistance in the signal circuit. Check the reference voltage at the sensor and the wiring.']]},
{k:'vr',s:'Magnetic crank',t:'Crank sensor: magnetic / 2-wire (VR)',setup:'Scope across the two sensor wires. About 1–2 V per division, 5–10 ms per division. The signal gets bigger as engine speed goes up.',
 good:[vr(2),{t1:14,v0:-4,v1:4,gx:7,gy:8,ly:2,xl:'ms',yl:'V',notes:[[6.9,3.5,'Gap: missing tooth'],[7.6,-3.5,'Bigger pulse after the gap']]},'An AC sine wave that crosses 0 V evenly. Each tooth makes one wave. The missing-tooth gap shows up in the same place every turn. At cranking the signal is small; it grows with rpm.'],
 bad:[[vr(0.5),{t1:14,v0:-4,v1:4,gx:7,gy:8,ly:2,xl:'ms',yl:'V',notes:[[7,2,'Very small signal']]},'Signal too small','Too big an air gap, metal debris on the sensor tip, or a weak sensor. Common cause of a no-start: the computer can\'t read it at cranking speed.'],
  [vr(2,{dmg:4}),{t1:14,v0:-4,v1:4,gx:7,gy:8,ly:2,xl:'ms',yl:'V',notes:[[2.7,-3.4,'One tooth reads weak']]},'One wave is smaller in the same spot','A damaged or bent tooth on the reluctor ring. Check the ring before replacing the sensor.'],
  [vr(2,{noise:true}),{t1:14,v0:-4,v1:4,gx:7,gy:8,ly:2,xl:'ms',yl:'V',notes:[[7,3.6,'Noise spikes']]},'Spikes on the signal','Electrical noise: a damaged shield, wiring routed next to plug wires or coils, or a poor ground. Can cause misfires or a stumble.']]},
{k:'inj',s:'Injector',t:'Port fuel injector: voltage',setup:'Back-probe the injector control wire (the one the computer switches to ground), scope ground on battery −. About 10–20 V per division (the spike is tall), 1 ms per division. Engine idling.',
 good:[inj(),{t1:8,v0:-5,v1:80,gx:8,gy:5,xl:'ms',yl:'V',notes:[[2.5,6,'On time (pulse width)'],[4.5,74,'Turn-off spike'],[6.2,22,'Pintle closing bump']]},'Battery voltage while off, then the computer pulls it near 0 V for the on time (about 2–4 ms at idle). When it turns off, the coil makes a tall spike, often 60–75 V or more. A small bump follows when the pintle closes.'],
 bad:[[inj({spike:35}),{t1:8,v0:-5,v1:80,gx:8,gy:5,xl:'ms',yl:'V',notes:[[4.5,40,'Low spike']]},'Spike much lower than the other injectors','A shorted winding inside the injector. Compare every injector: one technician\'s known-bad injector made 35 V where a new one made 75 V.'],
  [inj({bot:3}),{t1:8,v0:-5,v1:80,gx:8,gy:5,xl:'ms',yl:'V',notes:[[2.5,9,'Doesn\'t pull near 0 V']]},'On time stays a few volts above 0 V','High resistance in the injector circuit, or a weak driver inside the computer. Check the injector\'s ground path and the computer grounds.'],
  [inj({noHump:true}),{t1:8,v0:-5,v1:80,gx:8,gy:5,xl:'ms',yl:'V',notes:[[6.2,22,'No closing bump']]},'No pintle bump','The pintle may be sticking or not moving. Compare with the other injectors, then do a balance or flow test.']]},
{k:'sec',s:'Ignition',t:'Ignition secondary (coil-on-plug)',setup:'Use a secondary ignition probe or COP probe on the coil. About 2 kV per division, 0.5–1 ms per division. Engine idling, warm.',
 good:[sec(),{t1:4.5,v0:-4,v1:12,gx:9,gy:8,ly:2,xl:'ms',yl:'kV',notes:[[1.25,10.5,'Firing line'],[2,3.2,'Spark line (burn time)'],[3.6,-3.3,'Coil ringing']]},'The firing line jumps up (often about 5–12 kV at idle), then the spark line holds steady for about 1–2 ms while the spark burns. After the spark ends, the coil rings a few times. All cylinders should look about the same.'],
 bad:[[sec({kv:11.5,burn:0.7,sl:2.2}),{t1:4.5,v0:-4,v1:12,gx:9,gy:8,ly:2,xl:'ms',yl:'kV',notes:[[1.25,11.8,'Tall firing line'],[2.4,3.6,'Short burn']]},'High firing line and short burn time','Too much resistance in the spark path: a worn plug with a wide gap, a bad boot or plug wire, or a lean mixture.'],
  [sec({kv:3,burn:2.6,sl:0.8}),{t1:4.5,v0:-4,v1:12,gx:9,gy:8,ly:2,xl:'ms',yl:'kV',notes:[[1.25,4.5,'Low firing line'],[2.4,2.2,'Long, low burn']]},'Low firing line and long burn time','The spark has an easy path: a fouled or cracked plug, carbon tracking, or a rich mixture.'],
  [sec({noOsc:true}),{t1:4.5,v0:-4,v1:12,gx:9,gy:8,ly:2,xl:'ms',yl:'kV',notes:[[3.6,1.4,'No ringing']]},'No coil ringing after the spark','A shorted coil winding. Compare with a known-good coil on the same engine.']]},
{k:'can',s:'CAN bus',t:'CAN bus: high and low',setup:'Channel A on CAN high (pin 6), channel B on CAN low (pin 14), both grounds on pin 4 or 5. About 1 V per division, 10–20 µs per division. Key on.',
 good:[can(),{t1:8,v0:0,v1:5,gx:8,gy:5,xl:'µs',yl:'V',notes:[[1,3.9,'CAN high 2.5→3.5 V'],[1,1.1,'CAN low 2.5→1.5 V']]},'Two mirror-image signals. When idle (recessive) both sit near 2.5 V. When sending (dominant) CAN high goes up to about 3.5 V and CAN low goes down to about 1.5 V at the same moment. Edges are clean.'],
 bad:[[can({lStuck:0}),{t1:8,v0:0,v1:5,gx:8,gy:5,xl:'µs',yl:'V',notes:[[4,0.4,'CAN low stuck at 0 V']]},'One line flat at 0 V (or battery voltage)','That wire is shorted to ground (or to power). Unplug modules one at a time, then check the harness for rubbed-through spots.'],
  [can({short:true}),{t1:8,v0:0,v1:5,gx:8,gy:5,xl:'µs',yl:'V',notes:[[4,3.5,'Both lines the same']]},'Both lines look the same','CAN high and CAN low are shorted together. Resistance between pins 6 and 14 will read near 0 Ω.'],
  [can({ring:true}),{t1:8,v0:0,v1:5,gx:8,gy:5,xl:'µs',yl:'V',notes:[[4,4.7,'Ringing on every edge']]},'Ringing or spikes on the edges','A missing end resistor (pins 6 to 14 read about 120 Ω), a bad connection, or an add-on device on the network.']]},
{k:'rip',s:'Alternator',t:'Alternator ripple (AC)',setup:'Scope across the battery posts, AC coupled. About 0.1 V per division, 1–5 ms per division. Engine running with the headlights and blower on.',
 good:[rip(),{t1:3,v0:-0.3,v1:0.3,gx:6,gy:6,ly:2,xl:'ms',yl:'V AC',notes:[[1.5,0.12,'Small, even humps']]},'Small, even humps that all look the same: well under 0.1 V AC.'],
 bad:[[rip({diode:true}),{t1:3,v0:-0.3,v1:0.3,gx:6,gy:6,ly:2,xl:'ms',yl:'V AC',notes:[[0.45,-0.27,'Missing hump repeats','start']]},'One hump missing or dipping, over and over','A failed diode or stator winding in the alternator. It can also drain the battery overnight and cause radio or module noise.']]}
];

let cur=0;
function render(){const p=P[cur];
 box.innerHTML='<div class="sp-tabs" role="tablist">'+P.map((x,i)=>`<button type="button" role="tab" aria-selected="${i===cur}" class="sp-tab${i===cur?' on':''}" data-i="${i}">${x.s}</button>`).join('')+'</div>'+
 `<h4 class="sp-h">${p.t}</h4><p class="sp-setup"><b>Hook-up:</b> ${p.setup}</p>`+
 `<div class="sp-card sp-good"><b class="sp-badge">✓ Known good</b>${svg(p.good[0],Object.assign({aria:p.t+' known good'},p.good[1]))}<p>${p.good[2]}</p></div>`+
 p.bad.map(b=>`<div class="sp-card sp-bad"><b class="sp-badge">✗ ${b[2]}</b>${svg(b[0],Object.assign({aria:b[2]},b[1]))}<p>${b[3]}</p></div>`).join('')+
 '<p class="sp-foot">These are drawings to show the shape, not captures from a car. Voltages and timing vary by vehicle, so compare with a known-good pattern from the same model when you can.</p>';
 box.querySelectorAll('.sp-tab').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;render()});const on=box.querySelector('.sp-tab.on');if(on){const bar=on.parentElement;bar.scrollLeft=on.offsetLeft-bar.clientWidth/2+on.offsetWidth/2}}
render();
})();
