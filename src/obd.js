/* Basic Diag Companion: live data from a Bluetooth LE OBD-II dongle (ELM327 commands).
   Native side: ci/native/ObdPlugin.swift. A demo engine runs anywhere, no dongle needed.
   Inlined by scripts/inline-modules.py. */
(()=>{
const box=document.getElementById('obdBox');if(!box)return;
const C=window.Capacitor,NATIVE=!!(C&&C.isNativePlatform&&C.isNativePlatform()&&C.registerPlugin);
const Obd=NATIVE?C.registerPlugin('Obd'):null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- PIDs: formula, units, and what "normal" looks like at warm idle ---------- */
const f1=b=>b[0],f2=b=>b[0]*256+b[1],trim=b=>(b[0]-128)*100/128;
const PIDS=[
 {p:'0C',n:'Engine speed',u:'rpm',d:0,f:b=>f2(b)/4},
 {p:'05',n:'Coolant temp',u:'°F',d:0,f:b=>(b[0]-40)*9/5+32},
 {p:'06',n:'Short term fuel trim B1',u:'%',d:1,f:trim,trim:1},
 {p:'07',n:'Long term fuel trim B1',u:'%',d:1,f:trim,trim:1},
 {p:'08',n:'Short term fuel trim B2',u:'%',d:1,f:trim,trim:1},
 {p:'09',n:'Long term fuel trim B2',u:'%',d:1,f:trim,trim:1},
 {p:'04',n:'Engine load',u:'%',d:0,f:b=>b[0]*100/255},
 {p:'10',n:'MAF',u:'g/s',d:1,f:b=>f2(b)/100},
 {p:'0B',n:'MAP',u:'kPa',d:0,f:f1},
 {p:'11',n:'Throttle position',u:'%',d:0,f:b=>b[0]*100/255},
 {p:'0E',n:'Timing advance',u:'°',d:1,f:b=>b[0]/2-64},
 {p:'0F',n:'Intake air temp',u:'°F',d:0,f:b=>(b[0]-40)*9/5+32},
 {p:'14',n:'O2 sensor B1S1',u:'V',d:2,f:b=>b[0]/200},
 {p:'42',n:'Module voltage',u:'V',d:1,f:b=>f2(b)/1000},
 {p:'0D',n:'Vehicle speed',u:'mph',d:0,f:b=>b[0]*0.621371}
];
const byP=Object.fromEntries(PIDS.map(x=>[x.p,x]));
const val=p=>{const h=live[p];return h&&h.length?h[h.length-1].v:null};
const warmIdle=()=>{const r=val('0C'),t=val('05'),s=val('0D');return r!=null&&r>400&&r<1100&&t!=null&&t>=170&&(s==null||s<2)};
/* returns [level, note]; level: ok, watch, bad, info */
function judge(p,v){
 const running=(val('0C')||0)>400,idle=warmIdle();
 switch(p){
 case '05':if(!running)return['info','Engine off'];if(v<160)return['info','Still warming up. Most numbers settle above 180 °F.'];if(v<=225)return['ok','Normal operating temp is about 180–220 °F'];return['bad','Running hot. Check coolant level, fans and the thermostat.'];
 case '06':case '07':case '08':case '09':{if(!running)return['info',''];const a=Math.abs(v);if(a<=10)return['ok','Within ±10% is normal'];if(a<=20)return['watch',v>0?'Adding fuel: computer sees a lean mixture':'Pulling fuel: computer sees a rich mixture'];return['bad',v>0?'Big lean correction. Look for vacuum leaks, low fuel pressure, a dirty MAF':'Big rich correction. Look for leaking injectors, high fuel pressure, a bad MAF or O2'];}
 case '04':if(!idle)return['info',''];return v<=40?['ok','About 15–40% at warm idle']:['watch','High for idle. Check for drag: A/C on, parasitic loads, a MAF reading high'];
 case '10':if(!idle)return['info',''];return v<1.5?['watch','Low for most engines at idle. Rule of thumb: about 1 g/s per liter of engine']:['ok','Rule of thumb at idle: about 1 g/s per liter of engine'];
 case '0B':if(!idle)return['info',''];return v<=40?['ok','About 20–35 kPa at warm idle (high vacuum)']:['watch','High for idle. Can mean low vacuum: a vacuum leak, a mechanical problem, or a bad MAP sensor'];
 case '11':if(!idle)return['info',''];return v<=25?['ok','Throttle closed at idle']:['watch','High for idle. Check the pedal and the throttle body'];
 case '0C':if(!running)return['info','Engine off'];if(!idle)return['info',''];return v>=550&&v<=900?['ok','Most engines idle around 600–900 rpm warm']:['watch','Idle speed is off. Compare with the factory spec'];
 case '14':if(!idle)return['info',''];{const h=(live['14']||[]).slice(-20).map(x=>x.v);if(h.length<8)return['info','Watching it switch…'];const lo=Math.min(...h),hi=Math.max(...h);if(lo<0.3&&hi>0.6)return['ok','Switching rich and lean (0.1–0.9 V) is normal'];if(hi<0.45)return['watch','Stuck low (lean). Check for a vacuum or exhaust leak before this sensor'];if(lo>0.45)return['watch','Stuck high (rich). Check fuel pressure and injectors'];return['watch','Lazy: not switching full range. The sensor may be slow or the engine is still warming'];}
 case '42':if(running)return v>=13.4&&v<=14.9?['ok','Charging: about 13.5–14.8 V']:v<13.4?['bad','Low for running. Check the charging system']:['bad','High. The charging system may be overcharging'];return v>=12.4?['ok','Engine off: 12.4 V or more']:['watch','Low with the engine off. Charge and test the battery'];
 }
 return['info',''];
}

/* ---------- connection: native dongle or demo engine ---------- */
let vin=undefined,mode=null,busy=false,stopPoll=true,protoCAN=true,supported=null,dongle='',live={},msg='',devices=[],scanning=false,codes=null,mil=null;
const HIST=150;
async function send(cmd,timeout=4){
 if(mode==='demo')return demo(cmd);
 const r=await Obd.send({cmd,timeout});return (r&&r.text)||'';
}
const lines=t=>String(t).replace(/\r/g,'\n').split('\n').map(s=>s.replace(/\s+/g,'').toUpperCase()).filter(s=>s&&s!=='SEARCHING...'&&!s.startsWith('BUSINIT'));
function bytesFor(t,mode2,pid){const want=mode2+pid;for(const l of lines(t)){const i=l.indexOf(want);if(i>=0){const hex=l.slice(i+want.length);const b=[];for(let j=0;j+1<hex.length;j+=2)b.push(parseInt(hex.substr(j,2),16));if(b.length&&!b.some(isNaN))return b}}return null}
const errText=t=>{const s=lines(t).join(' ');return /NODATA/.test(s)?'NO DATA':/UNABLETOCONNECT/.test(s)?'UNABLE TO CONNECT':/CANERROR|BUSERROR/.test(s)?'BUS ERROR':/\?/.test(s)?'?':''};

async function init(){
 msg='Waking up the dongle…';draw();
 await send('ATZ',6);await sleep(600);
 for(const c of ['ATE0','ATL0','ATS0','ATH0','ATAT1'])await send(c);
 await send('ATSP0');
 msg='Talking to the car (this can take 10 seconds the first time)…';draw();
 let r=await send('0100',12);
 if(errText(r)==='UNABLE TO CONNECT'||!bytesFor(r,'41','00')){r=await send('0100',12)}
 const b=bytesFor(r,'41','00');
 if(!b)throw new Error(errText(r)==='UNABLE TO CONNECT'?'The dongle is on, but the car didn\'t answer. Turn the key to ON (or start the engine) and try again.':'The car didn\'t answer the dongle. Check that the key is on and the dongle is pushed all the way in.');
 supported=new Set();const add=(base,bb)=>{bb.slice(0,4).forEach((x,i)=>{for(let k=0;k<8;k++)if(x&(0x80>>k))supported.add((base+i*8+k+1).toString(16).toUpperCase().padStart(2,'0'))})};
 add(0,b);
 if(supported.has('20')){const b2=bytesFor(await send('0120'),'41','20');if(b2){add(0x20,b2);if(supported.has('40')){const b3=bytesFor(await send('0140'),'41','40');if(b3)add(0x40,b3)}}}
 const dp=(await send('ATDPN')).replace(/[^0-9A-F]/gi,'').toUpperCase();protoCAN=!dp||/^A?[6-9AB]/.test(dp);
 await readMil();
 msg='Reading the VIN…';draw();
 try{vin=await readVin()}catch(_){vin=null}
 veh=null;recalls=null;complaints=null;if(vin)lookupVin(vin);
 msg='';
}
async function readMil(){const b=bytesFor(await send('0101'),'41','01');mil=b?{on:!!(b[0]&0x80),count:b[0]&0x7f,b}:null}
/* readiness monitors from mode 01 PID 01: byte B = continuous monitors, bytes C/D = available / not finished */
function readiness(){if(!mil||!mil.b||mil.b.length<4)return null;const[,B,Cc,D]=mil.b;const diesel=!!(B&8),out=[];
 [['Misfire',0],['Fuel system',1],['Components',2]].forEach(([n,i])=>{if(B&(1<<i))out.push({n,done:!(B&(16<<i)),cont:1})});
 const names=diesel?['NMHC catalyst','NOx / SCR',null,'Boost pressure',null,'Exhaust gas sensor','Particulate filter','EGR / VVT']:['Catalyst','Heated catalyst','EVAP','Secondary air',null,'O2 sensor','O2 sensor heater','EGR / VVT'];
 names.forEach((n,i)=>{if(n&&(Cc&(1<<i)))out.push({n,done:!(D&(1<<i))})});return out}
/* freeze frame: mode 02, frame 0 */
const FFP=['0C','0D','05','04','06','07','08','09','0B','10','11','0F','0E','42'];
async function readFreeze(){const r=await send('020200',4);const b=bytesFor(r,'42','0200');const code=b&&b.length>=2?decodeDTC(b[0],b[1]):null;if(!code)return{code:null,vals:[]};
 const vals=[];for(const p of FFP){if(supported&&!supported.has(p))continue;const x=bytesFor(await send('02'+p+'00',3),'42',p+'00');if(x&&x.length)vals.push([p,byP[p].f(x)])}return{code,vals}}
/* NHTSA: free government VIN decoder and recalls (needs internet) */
let veh=null,recalls=null,complaints=null;
/* in the app, go through the native HTTP client (no browser CORS limits); on the website, plain fetch */
async function getJSON(url){const H=NATIVE&&C.Plugins&&C.Plugins.CapacitorHttp;if(H){const r=await H.get({url,headers:{Accept:'application/json'}});if(r.status>=400)throw new Error('HTTP '+r.status);return typeof r.data==='string'?JSON.parse(r.data):r.data}
 const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function lookupVin(v){
 const key='bdc-vin-'+v;try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c){veh=c}}catch(_){}
 if(!veh){try{const j=await getJSON('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+encodeURIComponent(v)+'?format=json');const x=(j.Results||[])[0]||{};
  const eng=[x.DisplacementL&&(+x.DisplacementL).toFixed(1)+'L',x.EngineCylinders&&(x.EngineConfiguration&&/V/.test(x.EngineConfiguration)?'V':x.EngineConfiguration&&/In-Line/i.test(x.EngineConfiguration)?'I':'')+x.EngineCylinders,x.FuelTypePrimary&&!/Gasoline/i.test(x.FuelTypePrimary)?x.FuelTypePrimary:'',x.ElectrificationLevel&&/HEV|PHEV|BEV/i.test(x.ElectrificationLevel)?x.ElectrificationLevel.replace(/\s*\(.*\)/,''):''].filter(Boolean).join(' ');
  if(x.Make){veh={year:x.ModelYear,make:x.Make.replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase()),model:x.Model,trim:x.Trim||x.Series||'',engine:eng,code:x.EngineModel||'',drive:x.DriveType||'',body:x.BodyClass||''};try{localStorage.setItem(key,JSON.stringify(veh))}catch(_){}}}catch(_){}}
 draw();
 if(veh&&veh.make&&veh.model&&veh.year){try{const j=await getJSON(`https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(veh.make)}&model=${encodeURIComponent(veh.model)}&modelYear=${encodeURIComponent(veh.year)}`);recalls=(j.results||[]).map(x=>({id:x.NHTSACampaignNumber,part:x.Component,sum:x.Summary,fix:x.Remedy,date:x.ReportReceivedDate,park:!!x.parkIt,outside:!!x.parkOutSide,ota:!!x.overTheAirUpdate}))}catch(_){recalls=false}draw()}
 if(veh&&veh.make&&veh.model&&veh.year){try{const j=await getJSON(`https://api.nhtsa.gov/complaints/complaintsByVehicle?make=${encodeURIComponent(veh.make)}&model=${encodeURIComponent(veh.model)}&modelYear=${encodeURIComponent(veh.year)}`);
  const by={};let crash=0,fire=0;(j.results||[]).forEach(x=>{if(x.crash)crash++;if(x.fire)fire++;String(x.components||'Unknown').split(',').map(c=>c.trim()).filter(Boolean).forEach(c=>{const k=c.split(':')[0];(by[k]=by[k]||{n:0,list:[]}).n++;by[k].list.push({d:x.dateComplaintFiled||x.dateOfIncident||'',s:x.summary||'',id:x.odiNumber})})});
  const top=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,8).map(([k,v])=>({part:k,n:v.n,list:v.list.sort((a,b)=>new Date(b.d)-new Date(a.d)).slice(0,3)}));
  complaints={total:(j.results||[]).length,crash,fire,top}}catch(_){complaints=false}draw()}
}
function decodeDTC(a,b){if(!(a|b))return null;const L='PCBU'[a>>6];return L+((a>>4)&3)+(a&15).toString(16).toUpperCase()+b.toString(16).toUpperCase().padStart(2,'0')}

const WMI={'1G1':'Chevrolet','1GC':'Chevrolet','1GN':'Chevrolet','2G1':'Chevrolet','3G1':'Chevrolet','1G6':'Cadillac','1GY':'Cadillac','1GT':'GMC','1GK':'GMC','3GT':'GMC','1G4':'Buick','5GA':'Buick',
'1FA':'Ford','1FB':'Ford','1FD':'Ford','1FM':'Ford','1FT':'Ford','2FM':'Ford','3FA':'Ford','3FT':'Ford','1LN':'Lincoln','5LM':'Lincoln','2LM':'Lincoln',
'1C3':'Chrysler','2C3':'Chrysler','1C4':'Jeep / Dodge','1J4':'Jeep','1J8':'Jeep','1C6':'Ram','3C6':'Ram','3D7':'Ram','1D7':'Dodge','2C4':'Dodge / Chrysler','1B3':'Dodge','2B3':'Dodge',
'JTH':'Lexus','JTJ':'Lexus','2T2':'Lexus','58A':'Lexus','58B':'Lexus','JT2':'Toyota','JT3':'Toyota','JTD':'Toyota','JTE':'Toyota','JTM':'Toyota','JTN':'Toyota','JTK':'Toyota','JTL':'Toyota','4T1':'Toyota','4T3':'Toyota','4T4':'Toyota','5TD':'Toyota','5TF':'Toyota','5TE':'Toyota','5TB':'Toyota','2T1':'Toyota','2T3':'Toyota','7MU':'Toyota',
'1HG':'Honda','2HG':'Honda','5FN':'Honda','5J6':'Honda','JHM':'Honda','2HK':'Honda','7FA':'Honda','19U':'Acura','JH4':'Acura','5J8':'Acura',
'1N4':'Nissan','1N6':'Nissan','3N1':'Nissan','5N1':'Nissan','JN1':'Nissan','JN8':'Nissan','3N6':'Nissan','JNK':'Infiniti','5N3':'Infiniti','JNR':'Infiniti',
'JF1':'Subaru','JF2':'Subaru','4S3':'Subaru','4S4':'Subaru','KMH':'Hyundai','5NP':'Hyundai','5NM':'Hyundai','KM8':'Hyundai','KMU':'Genesis','KNA':'Kia','KND':'Kia','5XY':'Kia','5XX':'Kia','3KP':'Kia',
'JM1':'Mazda','JM3':'Mazda','3MZ':'Mazda','WBA':'BMW','WBS':'BMW','5UX':'BMW','5YM':'BMW','WMW':'MINI','WDD':'Mercedes-Benz','WDC':'Mercedes-Benz','W1K':'Mercedes-Benz','W1N':'Mercedes-Benz','4JG':'Mercedes-Benz','55S':'Mercedes-Benz',
'WVW':'Volkswagen','WVG':'Volkswagen','3VW':'Volkswagen','1VW':'Volkswagen','WAU':'Audi','WA1':'Audi','WP0':'Porsche','WP1':'Porsche','YV1':'Volvo','YV4':'Volvo','7JR':'Volvo','5YJ':'Tesla','7SA':'Tesla','SAL':'Land Rover','SAJ':'Jaguar','JA3':'Mitsubishi','JA4':'Mitsubishi','ML3':'Mitsubishi','ZFA':'Fiat','ZAC':'Jeep','KL7':'Chevrolet','KL4':'Buick'};
const YC='ABCDEFGHJKLMNPRSTVWXY123456789';
function vinInfo(v){const i=YC.indexOf(v[9]);let year=null;if(i>=0){year=(/[0-9]/.test(v[6])?1980:2010)+i;if(year>new Date().getFullYear()+1)year-=30}return{year,make:WMI[v.slice(0,3)]||''}}
const joinHex=t=>String(t).replace(/\r/g,'\n').split('\n').map(l=>l.replace(/\s+/g,'').toUpperCase().replace(/^[0-9A-F]:/,'')).filter(l=>l&&!/^[0-9A-F]{3}$/.test(l)&&!/SEARCHING/.test(l)).join('');
/* mode 06 misfire monitor results (CAN cars, mostly 2008+): MID A1 = all cylinders, A2.. = cylinder 1.. */
let crank=null,misf=null,rec=null,recOn=false,recStart=0,recSel=['0C','06','07'];const REC_MAX=3600;
async function readMisfire(){
 if(!protoCAN)return{na:'This car uses an older OBD protocol that doesn\'t give misfire counts by cylinder.'};
 const b=bytesFor(await send('06A0',4),'46','A0');if(!b||b.length<4)return{na:'This car doesn\'t report misfire counts by cylinder.'};
 const mids=[];for(let i=0;i<32;i++)if(b[i>>3]&(0x80>>(i&7)))mids.push((0xA1+i).toString(16).toUpperCase());
 const cyl=[];let total=null;
 for(const m of mids.filter(m=>parseInt(m,16)<=0xAD)){
  const hex=joinHex(await send('06'+m,4));const i=hex.indexOf('46'+m);if(i<0)continue;let rest=hex.slice(i+2);const r={};
  while(rest.length>=18){if(rest.slice(0,2)!==m)break;const tid=rest.slice(2,4),v=parseInt(rest.slice(6,10),16);if(!isNaN(v))r[tid]=v;rest=rest.slice(18)}
  const row={avg:r['0B'],now:r['0C']};if(m==='A1')total=row;else cyl.push(row);
 }
 if(!cyl.length&&!total)return{na:'This car doesn\'t report misfire counts by cylinder.'};
 const sums=cyl.map(x=>(x.now||0)+(x.avg||0)),top=sums.indexOf(Math.max(...sums,0)),rest=sums.filter((_,i)=>i!==top),ra=rest.length?rest.reduce((a,b)=>a+b,0)/rest.length:0;
 return{cyl,total,hot:top>=0&&sums[top]>=20&&sums[top]>ra*3+10?top+1:0};
}
async function readVin(){
 const r=await send('0902',6);
 let hex=joinHex(r);
 if(!/4902/.test(hex))return null;
 hex=hex.replace(/4902[0-9A-F]{2}/g,'');
 let txt='';for(let j=0;j+1<hex.length;j+=2){const c=parseInt(hex.substr(j,2),16);if(c>=48&&c<=90)txt+=String.fromCharCode(c)}
 const m=txt.match(/[A-HJ-NPR-Z0-9]{17}$/)||txt.match(/[A-HJ-NPR-Z0-9]{17}/);return m?m[0]:null;
}
async function readCodes(){
 const out={stored:[],pending:[]};
 for(const [m,key] of [['03','stored'],['07','pending']]){
  const r=await send(m,6);const resp=(parseInt(m)+40).toString();
  for(const l of lines(r)){const i=l.indexOf(resp);if(i<0)continue;let hex=l.slice(i+2);if(protoCAN)hex=hex.slice(2);
   for(let j=0;j+3<hex.length;j+=4){const c=decodeDTC(parseInt(hex.substr(j,2),16),parseInt(hex.substr(j+2,2),16));if(c&&!out[key].includes(c))out[key].push(c)}}
 }
 await readMil();
 try{out.ff=await readFreeze()}catch(_){out.ff=null}
 return out;
}

/* ---------- demo engine (no dongle) ---------- */
let demoCrankAt=0,demoFault='good',dt=0,demoCleared=false;
function demo(cmd){
 dt+=0.25;const leak=demoFault==='leak',mis=demoFault==='mis',w=x=>x+(Math.random()-.5)*x*0.03;
 const H=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).toUpperCase().padStart(2,'0');
 const H2=n=>{n=Math.max(0,Math.round(n));return H(n>>8)+H(n&255)};
 const c=cmd.toUpperCase();
 if(c==='ATRV'){let v=12.62;if(demoCrankAt){const t=(Date.now()-demoCrankAt)/1000;v=t<1.2?12.6:t<1.3?10.2:t<2.9?10.6+Math.sin(t*40)*0.18:t<3.6?11+(t-2.9)*4.4:14.15}return Promise.resolve((v+(Math.random()-.5)*0.04).toFixed(1)+'V')}
 if(c.startsWith('AT'))return Promise.resolve(c==='ATZ'?'ELM327 v1.5\r\r>':c==='ATDPN'?'A6':'OK');
 const rpm=mis?w(690)+(Math.random()<.25?-60:0):w(leak?760:700),stft=leak?14+Math.sin(dt)*4:Math.sin(dt*1.7)*3,ltft=leak?17:2.3;
 const o2=leak?0.18+Math.random()*0.12:0.45+0.4*Math.sin(dt*2.3);
 const map={'00':'9FBF9011','20':'00000001','40':'40000000','01':(leak||mis?'81':'00')+'0765'+(demoCleared?'61':'00'),
  '0C':H2(rpm*4),'05':H(93+40),'06':H(stft*128/100+128),'07':H(ltft*128/100+128),'08':H((stft-1)*128/100+128),'09':H((ltft+1.5)*128/100+128),
  '04':H(w(leak?24:21)*2.55),'10':H2(w(leak?2.6:3.1)*100),'0B':H(w(leak?36:30)),'11':H(w(14)*2.55),'0E':H((w(10)+64)*2),'0F':H(28+40),'14':H(o2*200)+'FF','42':H2(w(14.2)*1000),'0D':'00'};
 if(c==='0902')return Promise.resolve('014\r0:490201355444\r1:445A524648384B\r2:53303030303031\r\r');
 if(c==='03')return Promise.resolve(leak?'43010171':mis?'43010303':'4300');
 if(c==='07')return Promise.resolve(leak?'47010174':'4700');
 if(c==='04'){demoFault='good';demoCleared=true;return Promise.resolve('44')}
 if(c.startsWith('02')){if(!leak&&!mis)return Promise.resolve('NO DATA');const ff={'02':mis?'0303':'0171','0C':H2(2240*4),'0D':H(61),'05':H(91+40),'04':H(46*2.55),'06':H(19*1.28+128),'07':H(22*1.28+128),'08':H(17*1.28+128),'09':H(23*1.28+128),'0B':H(48),'10':H2(9.8*100),'11':H(19*2.55),'0F':H(31+40),'0E':H((24+64)*2),'42':H2(14.1*1000)};const q=c.slice(2,4);return Promise.resolve(ff[q]!=null?'42'+q+'00'+ff[q]:'NO DATA')}
 if(c==='06A0')return Promise.resolve('46A0FF000000');
 if(/^06A[1-7]$/.test(c)){const cyl=parseInt(c[3],16)-1,big=mis&&cyl===3;const n=c==='06A1'?(mis?210:3):big?180+Math.round(Math.random()*20):Math.round(Math.random()*3);const avg=big?95:Math.round(n/2);const r=(t,v)=>c.slice(2)+t+'24'+H2(v)+'0000'+'FFFF';return Promise.resolve('46'+r('0B',avg)+r('0C',n))}
 const pid=c.slice(2);if(c.startsWith('01')&&map[pid]!=null)return Promise.resolve('41'+pid+map[pid]);
 return Promise.resolve('NO DATA');
}

/* ---------- polling ---------- */
let showList=['0C','05','06','07','08','09','04','10','0B','11','14','42','0E','0F','0D'];
async function poll(){
 if(busy||crank)return;busy=true;stopPoll=false;
 try{
  while(!stopPoll){
   const list=showList.filter(p=>!supported||supported.has(p));
   if(!list.length){msg='This car doesn\'t report any of these numbers over OBD-II.';draw();break}
   for(const p of list){
    if(stopPoll)break;
    let r;try{r=await send('01'+p,2)}catch(e){if(mode!=='demo'){stopPoll=true;msg='Lost the dongle: '+(e.message||e);mode=null;draw();break}}
    const b=bytesFor(r,'41',p);if(b){const v=byP[p].f(b);(live[p]=live[p]||[]).push({t:Date.now(),v});if(live[p].length>HIST)live[p].shift()}
    if(mode==='demo')await sleep(35);
   }
   if(recOn){const snap={t:Date.now()};for(const p of showList){const v=val(p);if(v!=null)snap[p]=v}rec.push(snap);if(rec.length>=REC_MAX){recOn=false;msg='Recording stopped: it reached its limit.'}}
   paint();
  }
 }finally{busy=false}
}
function stop(){stopPoll=true}

/* ---------- UI ---------- */
const spark=h=>{if(!h||h.length<2)return'';const v=h.map(x=>x.v),lo=Math.min(...v),hi=Math.max(...v),r=hi-lo||1;return`<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${v.map((y,i)=>`${(i/(v.length-1)*100).toFixed(1)},${(22-(y-lo)/r*20).toFixed(1)}`).join(' ')}"/></svg>`};
const LV={ok:'Normal',watch:'Check',bad:'Problem',info:''};
function summary(){
 const s=[];const t1=(val('06')||0)+(val('07')||0),t2=(val('08')||0)+(val('09')||0),has2=val('08')!=null;
 if(!warmIdle()&&!(misf&&misf.hot))return '<p class="obd-sum">Let the engine warm up to about 180 °F and idle with everything off. The checks below work best at warm idle.</p>';
 if(t1>10&&(!has2||t2>10))s.push('<b>Both banks lean at idle.</b> Something common to the whole engine: a vacuum leak (most common), low fuel pressure, or a MAF reading low. Raise the rpm to 2,500: if the trims come back toward 0, it\'s likely a vacuum leak.');
 else if(t1<-10&&(!has2||t2<-10))s.push('<b>Both banks rich at idle.</b> Look at fuel pressure, leaking injectors, a purge valve stuck open, or a MAF reading high.');
 else if(has2&&Math.abs(t1-t2)>10)s.push('<b>One bank is different from the other.</b> The problem is on one side: an intake leak on that side, an injector, or that bank\'s O2/A/F sensor.');
 if(misf&&misf.hot)s.push(`<b>Cylinder ${misf.hot} is misfiring.</b> See the misfire counts above: swap that coil or plug with a neighbor to see if it follows.`);
 const bad=showList.filter(p=>live[p]&&judge(p,val(p))[0]==='bad').map(p=>byP[p].n);
 if(bad.length)s.push('<b>Look at:</b> '+bad.join(', ')+'.');
 if(!s.length)s.push('<b>Nothing stands out at warm idle.</b> Trims, load, MAF and MAP look normal. If there\'s a complaint, test under the condition where it happens (driving, cold start, load).');
 return '<p class="obd-sum">'+s.join('<br>')+'</p>';
}
function tiles(){return showList.filter(p=>live[p]&&live[p].length).map(p=>{const x=byP[p],v=val(p),[lv,note]=judge(p,v);
 return`<div class="obd-t obd-${lv}"><div class="obd-n">${esc(x.n)}</div><div class="obd-v">${v.toFixed(x.d)}<small>${esc(x.u)}</small></div>${lv!=='info'?`<span class="obd-l">${LV[lv]}</span>`:''}<div class="obd-s">${spark(live[p].slice(-40))}</div>${note?`<div class="obd-note">${esc(note)}</div>`:''}</div>`}).join('')}
function paint(){if(recOn){const rb=document.getElementById('obdRecBox');if(rb)rb.innerHTML=recHTML()}const g=document.getElementById('obdTiles');if(!g)return;g.innerHTML=tiles()||'<p>Reading…</p>';const s=document.getElementById('obdSum');if(s)s.innerHTML=summary()}
function readyHTML(){const r=readiness();if(!r)return'';const notDone=r.filter(x=>!x.done&&!x.cont).length;
 const verdict=mil&&mil.on?'<b class="obd-badt">Not ready for inspection:</b> the check engine light is on.':notDone<=1?`<b class="obd-okt">Likely ready for inspection</b> (${notDone} not finished).`:`<b class="obd-badt">Not ready for inspection yet:</b> ${notDone} monitors not finished.`;
 return`<div class="obd-ready"><p><b>Readiness monitors</b><br>${verdict}</p><ul>${r.map(x=>`<li class="${x.done?'ok':'no'}">${x.done?'✓':'✗'} ${esc(x.n)}${x.done?'':' <span class="obd-small">not finished</span>'}</li>`).join('')}</ul><p class="obd-small">Monitors finish by driving: a mix of idle, city and steady highway speed over a day or two. Clearing codes or disconnecting the battery resets them. Most states allow 1 not-finished monitor on 2001 and newer cars (2 on 1996–2000). Check your state's rule.</p></div>`}
function ffHTML(){const f=codes&&codes.ff;if(!f)return'';if(!f.code)return'<p class="obd-small">No freeze frame stored.</p>';
 return`<div class="obd-ff"><p><b>Freeze frame</b>: what the engine was doing when <b>${esc(f.code)}</b> set</p><div class="obd-ffg">${f.vals.map(([p,v])=>`<span>${esc(byP[p].n)}</span><b>${v.toFixed(byP[p].d)} ${esc(byP[p].u)}</b>`).join('')}</div><p class="obd-small">Try to recreate these conditions (speed, temp, load) on your test drive to make the problem show up.</p></div>`}
function codeHTML(){if(!codes)return'';const row=(c,k)=>`<li><button type="button" class="obd-code" data-code="${esc(c)}">${esc(c)}</button> <span class="obd-ck">${k}</span></li>`;
 const all=[...codes.stored.map(c=>row(c,'stored')),...codes.pending.map(c=>row(c,'pending'))];
 return`<div class="obd-codes"><p><b>Check engine light:</b> ${mil?mil.on?'ON':'off':'unknown'}${mil?` · ${mil.count} code${mil.count===1?'':'s'} stored`:''}</p>${all.length?`<ul>${all.join('')}</ul><p class="obd-small">Look each code up in the factory service information. A code tells you which test failed, not which part to replace. Tap a code to search this guide for it.</p>`:'<p>No engine codes stored or pending.</p>'}<p class="obd-small">These are engine (OBD-II) codes only. ABS, airbag and body codes need a scan tool.</p>${ffHTML()}${readyHTML()}</div>`}
const cap=t=>String(t).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
function cpHTML(){if(!veh||complaints===null||complaints===false)return complaints===false?'<p class="obd-small">Couldn\'t load owner complaints (no internet?).</p>':'';const c=complaints;
 if(!c.total)return'<p class="obd-small">No owner complaints filed with NHTSA for this year, make and model.</p>';
 return`<details class="obd-rc"><summary><b>${c.total.toLocaleString()} owner complaints</b>: most common problems</summary><p class="obd-small">What owners of this year, make and model reported to NHTSA, grouped by system${c.crash||c.fire?` · ${c.crash} with a crash, ${c.fire} with a fire`:''}. A system near the top is a known weak spot worth checking first.</p>
 ${c.top.map(t=>`<details class="obd-cp"><summary><span>${esc(cap(t.part))}</span><b>${t.n}</b><span class="obd-bar"><i style="width:${Math.round(t.n/c.top[0].n*100)}%"></i></span></summary>${t.list.map(x=>`<p class="obd-small"><b>${esc(x.d)}</b> ${esc(x.s.length>420?x.s.slice(0,420)+'…':x.s)}</p>`).join('')}</details>`).join('')}
 <p class="obd-small">Complaints are what owners say, not confirmed defects.</p></details>`}
const rv=t=>{const m=String(t).match(/(\d{1,2}\.\d)\s*V/i);return m?+m[1]:null};
async function crankLoop(){const c=crank;while(crank===c&&c.phase==='ready'){let v=null;try{v=rv(await send('ATRV',2))}catch(_){}if(v!=null){c.now=v;const e=document.getElementById('ckNow');if(e)e.textContent=v.toFixed(1)+' V'}await sleep(350)}}
async function crankRecord(){const c=crank;c.phase='rec';c.samples=[];c.t0=Date.now();if(mode==='demo')demoCrankAt=Date.now();draw();
 let dipped=false,runSince=0;
 while(crank===c&&Date.now()-c.t0<15000){let v=null;try{v=rv(await send('ATRV',1.5))}catch(err){c.err='The dongle lost power or disconnected during cranking. That itself can mean a big voltage drop.';break}
  if(v!=null){c.samples.push({t:Date.now()-c.t0,v});if(v<(c.rest||12.6)-1)dipped=true;if(dipped&&v>13.2){if(!runSince)runSince=Date.now();else if(Date.now()-runSince>1800)break}else runSince=0;const e=document.getElementById('ckNow');if(e)e.textContent=v.toFixed(1)+' V'}
  if(mode==='demo')await sleep(40)}
 demoCrankAt=0;const vs=c.samples.map(x=>x.v);c.min=vs.length?Math.min(...vs):null;c.dipped=dipped;
 const tail=c.samples.filter(x=>x.t>c.samples[c.samples.length-1].t-1200).map(x=>x.v);const ta=tail.length?tail.reduce((a,b)=>a+b,0)/tail.length:null;c.run=ta!=null&&ta>13?ta:null;
 c.phase='done';draw()}
function ckHTML(){const c=crank;if(!c)return'';
 if(c.phase==='ready')return`<div class="obd-ck2"><p><b>Cranking test</b></p><p>Key <b>ON</b>, engine <b>OFF</b>, lights and blower off. Resting voltage at the OBD port: <b id="ckNow">${c.now!=null?c.now.toFixed(1)+' V':'…'}</b></p><p>Tap <b>Start</b>, then crank the engine within 10 seconds. Let it start and idle for a few seconds.</p><div class="obd-btns"><button type="button" class="pri" id="ckGo">Start, then crank</button><button type="button" class="sec" id="ckX">Cancel</button></div><p class="obd-small">The dongle reads voltage at the OBD port, usually 0.1–0.2 V lower than at the battery posts.</p></div>`;
 if(c.phase==='rec')return`<div class="obd-ck2"><p class="obd-rec">● Crank the engine now</p><p class="obd-v" id="ckNow">…</p><div class="obd-btns"><button type="button" class="sec" id="ckStop">Stop</button></div></div>`;
 const r=c.rest,m=c.min,run=c.run,row=(n,v,lv,note)=>`<div class="obd-t obd-${lv}"><div class="obd-n">${n}</div><div class="obd-v">${v==null?'–':v.toFixed(1)}<small>V</small></div>${lv!=='info'?`<span class="obd-l">${LV[lv]}</span>`:''}<div class="obd-note">${note}</div></div>`;
 const rl=r==null?['info','']:r>=12.4?['ok','12.4 V or more is a charged battery']:r>=12.2?['watch','Partly charged. Charge it, then test again']:['bad','Low. Charge and load-test the battery'];
 const ml=!c.dipped?['info','No crank seen. Did the engine crank?']:m>=10?['ok','Stayed above 10 V: battery and cables are fine']:m>=9.6?['watch','Just passing (9.6 V is the usual limit at 70 °F)']:['bad','Dropped below 9.6 V: weak battery, a bad cable or connection, or a starter drawing too much. Test the battery, then do voltage drop on the cables'];
 const nl=run==null?['info','Engine didn\'t start, or it wasn\'t recorded long enough']:run>=13.4&&run<=14.9?['ok','Charging normally (about 13.5–14.8 V)']:run<13.4?['bad','Low: check the alternator and its wiring']:['bad','High: the system may be overcharging'];
 const pts=c.samples||[],t1=pts.length?pts[pts.length-1].t||1:1,lo=Math.min(9,...pts.map(x=>x.v)),hi=Math.max(15,...pts.map(x=>x.v)),y=v=>(66-(v-lo)/(hi-lo)*62).toFixed(1);
 const graph=pts.length>3?`<svg class="obd-ckg" viewBox="0 0 300 70" preserveAspectRatio="none"><line x1="0" x2="300" y1="${y(9.6)}" y2="${y(9.6)}" stroke="#e5484d" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke" points="${pts.map(x=>`${(x.t/t1*300).toFixed(1)},${y(x.v)}`).join(' ')}"/></svg><p class="obd-small">Red dashed line: 9.6 V. ${pts.length} readings over ${(t1/1000).toFixed(1)} s.</p>`:'';
 return`<div class="obd-ck2"><p><b>Cranking test results</b></p>${c.err?`<p class="obd-badt">${esc(c.err)}</p>`:''}<div class="obd-grid">${row('Resting',r,...rl)}${row('Lowest while cranking',m,...ml)}${row('Running',run,...nl)}</div>${graph}
 <p class="obd-small">A Bluetooth dongle reads about 10–20 times a second, so a very short dip can be missed. For a borderline result, confirm with a meter on the battery posts or a lab scope.</p>
 <div class="obd-btns"><button type="button" id="ckRep">Add to report</button><button type="button" class="sec" id="ckAgain">Test again</button><button type="button" class="sec" id="ckX">Close</button></div></div>`}
function vinHTML(){if(vin===undefined)return'';if(!vin)return'<p class="obd-veh">VIN: <span class="obd-small">this car doesn\'t send it over OBD-II (common before about 2005). Read it from the dash or door sticker.</span></p>';
 const i=vinInfo(vin),title=veh?[veh.year,veh.make,veh.model,veh.trim].filter(Boolean).join(' '):[i.year,i.make].filter(Boolean).join(' ')||'Vehicle';
 const sub=veh?[veh.engine,veh.code&&('engine '+veh.code),veh.drive,veh.body].filter(Boolean).join(' · '):'';
 let rc='';if(veh){if(recalls===null)rc='<p class="obd-small">Checking recalls…</p>';else if(recalls===false)rc=`<p class="obd-small">Couldn't check recalls (no internet?). <a href="https://www.nhtsa.gov/recalls?vin=${esc(vin)}" target="_blank" rel="noopener">Check this VIN at nhtsa.gov</a></p>`;
  else rc=`<details class="obd-rc"><summary><b>${recalls.length?recalls.length+' recall'+(recalls.length===1?'':'s'):'No recalls'}</b> for this year, make and model</summary>${recalls.map(r=>`<div class="obd-rci"><b>${esc(r.part||'')}</b> <span class="obd-ck">${esc(r.id)}</span>${r.park?'<p class="obd-badt"><b>⚠ Park it: don\'t drive until this is fixed.</b></p>':''}${r.outside?'<p class="obd-badt"><b>⚠ Park outside: fire risk.</b></p>':''}${r.ota?'<p class="obd-small">Can be fixed with an over-the-air update.</p>':''}<p>${esc(r.sum||'')}</p>${r.fix?`<p class="obd-small"><b>Fix:</b> ${esc(r.fix)}</p>`:''}</div>`).join('')}<p class="obd-small">This lists recalls for the model. To see if <b>this exact car</b> still needs the repair, <a href="https://www.nhtsa.gov/recalls?vin=${esc(vin)}" target="_blank" rel="noopener">check the VIN at nhtsa.gov</a> or call a dealer.</p></details>`}
 return`<div class="obd-veh"><b>${esc(title)}</b>${sub?`<br><span class="obd-small">${esc(sub)}</span>`:''}<br><span class="obd-vin">VIN ${esc(vin)}</span> <button type="button" id="obdVinCopy" class="sec obd-mini">Copy</button>${rc}${cpHTML()}</div>`}
function misfHTML(){if(!misf)return'';if(misf.na)return`<div class="obd-mf"><p><b>Misfire counts</b></p><p class="obd-small">${esc(misf.na)}</p></div>`;
 const c=misf.cyl,nowMax=Math.max(0,...c.map(x=>x.now||0)),flag=!!misf.hot,top=misf.hot-1;
 const bar=(v,m)=>`<span class="obd-bar"><i style="width:${m?Math.min(100,v/m*100):0}%"></i></span>`;
 return`<div class="obd-mf"><p><b>Misfire counts by cylinder</b></p>${flag?`<p class="obd-badt"><b>Cylinder ${top+1} is misfiring much more than the others.</b></p>`:'<p class="obd-okt"><b>No cylinder stands out.</b></p>'}
 <table class="obd-mft"><tr><th>Cyl</th><th>This trip</th><th></th><th>Avg, last 10 trips</th></tr>${c.map((x,i)=>`<tr${flag&&i===top?' class="hot"':''}><td>${i+1}</td><td>${x.now==null?'–':x.now}</td><td>${bar(x.now||0,nowMax)}</td><td>${x.avg==null?'–':x.avg}</td></tr>`).join('')}</table>
 <p class="obd-small">These counts come from the car's own misfire monitor, so you can find a light misfire before a code sets. If one cylinder is high, swap its coil (or plug) with a neighbor, drive, and read again: if the count moves to the other cylinder, it's the part you moved. If it stays, check the injector, compression and the wiring to that cylinder. Cylinder numbering follows the factory firing-order diagram.</p></div>`}
function recHTML(){if(recOn){const sec=Math.round((Date.now()-recStart)/1000);return`<p class="obd-rec">● Recording ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')} · ${rec.length} samples</p>`}
 if(!rec||rec.length<2)return'';const have=PIDS.filter(x=>rec.some(r=>r[x.p]!=null));const sel=recSel.filter(p=>have.some(x=>x.p===p));
 const t0=rec[0].t,dur=(rec[rec.length-1].t-t0)/1000;
 const chart=p=>{const x=byP[p],pts=rec.filter(r=>r[p]!=null);if(pts.length<2)return'';const vs=pts.map(r=>r[p]),lo=Math.min(...vs),hi=Math.max(...vs),rg=hi-lo||1;
  return`<div class="obd-ch"><div class="obd-chh"><b>${esc(x.n)}</b><span class="obd-small">${lo.toFixed(x.d)}–${hi.toFixed(x.d)} ${esc(x.u)}</span><span class="obd-cv" data-p="${p}"></span></div><svg viewBox="0 0 300 70" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" points="${pts.map(r=>`${((r.t-t0)/1000/dur*300).toFixed(1)},${(66-(r[p]-lo)/rg*62).toFixed(1)}`).join(' ')}"/><line class="obd-cur" x1="0" x2="0" y1="0" y2="70" vector-effect="non-scaling-stroke"/></svg></div>`};
 return`<div class="obd-recv"><p><b>Recording</b> · ${Math.floor(dur/60)}:${String(Math.round(dur%60)).padStart(2,'0')} · ${rec.length} samples</p>
 <div class="obd-pick">${have.map(x=>`<label><input type="checkbox" data-rp="${x.p}"${sel.includes(x.p)?' checked':''}> ${esc(x.n)}</label>`).join('')}</div>
 ${sel.map(chart).join('')}<input type="range" id="obdScrub" min="0" max="${rec.length-1}" value="${rec.length-1}" aria-label="Move through the recording"><p class="obd-small" id="obdScrubT"></p>
 <div class="obd-btns"><button type="button" id="obdCsv" class="sec">Export CSV</button><button type="button" id="obdRecDel" class="sec">Discard</button></div></div>`}
function scrub(){const r=document.getElementById('obdScrub');if(!r||!rec)return;const i=+r.value,s=rec[i],t0=rec[0].t,dur=(rec[rec.length-1].t-t0)||1;
 box.querySelectorAll('.obd-cur').forEach(l=>{const x=((s.t-t0)/dur*300).toFixed(1);l.setAttribute('x1',x);l.setAttribute('x2',x)});
 box.querySelectorAll('.obd-cv').forEach(e=>{const p=e.dataset.p,v=s[p];e.textContent=v==null?'':v.toFixed(byP[p].d)+' '+byP[p].u});
 const T=document.getElementById('obdScrubT');if(T)T.textContent='At '+((s.t-t0)/1000).toFixed(1)+' s'}
function draw(){
 const on=!!mode;
 box.innerHTML=`<p>Plug a <b>Bluetooth LE</b> OBD-II dongle into the port under the dash, turn the key on, then connect. You'll see live engine numbers with plain notes on what's normal.</p>
 ${on?`<p class="obd-stat">● Connected: ${esc(dongle)}${mode==='demo'?` <select id="obdFault" aria-label="Demo engine"><option value="good"${demoFault==='good'?' selected':''}>Good engine</option><option value="leak"${demoFault==='leak'?' selected':''}>Vacuum leak (P0171)</option><option value="mis"${demoFault==='mis'?' selected':''}>Misfire cylinder 3 (P0303)</option></select>`:''}</p>
  ${vinHTML()}
  <div class="obd-btns"><button type="button" id="obdCodes">Codes &amp; readiness</button><button type="button" id="obdClear" class="sec">Clear codes</button><button type="button" id="obdMis" class="sec">Misfire counts</button><button type="button" id="obdCrank" class="sec">Cranking test</button><button type="button" id="obdRec" class="sec">${recOn?'■ Stop recording':'● Record'}</button><button type="button" id="obdSnap" class="sec">Add to report</button><button type="button" id="obdOff" class="sec">Disconnect</button></div>
  ${msg?`<p class="obd-msg">${esc(msg)}</p>`:''}<div id="obdRecBox">${recHTML()}</div>${ckHTML()}${codeHTML()}${misfHTML()}<div id="obdSum">${summary()}</div><div class="obd-grid" id="obdTiles">${tiles()}</div>`
 :`<div class="obd-btns">${NATIVE?`<button type="button" id="obdScan" class="pri">${scanning?'Searching…':'Find my dongle'}</button>`:''}<button type="button" id="obdDemo" class="${NATIVE?'sec':'pri'}">Try the demo (no dongle)</button></div>
  ${msg?`<p class="obd-msg">${esc(msg)}</p>`:''}
  ${devices.length?`<p class="obd-small">Tap your dongle:</p><div class="obd-dev">${devices.sort((a,b)=>(b.likely-a.likely)||(b.rssi-a.rssi)).map(d=>`<button type="button" data-id="${esc(d.id)}">${esc(d.name)}${d.likely?' <span class="obd-ck">OBD</span>':''}</button>`).join('')}</div>`:''}
  ${NATIVE?'':'<p class="obd-small">Connecting a real dongle works in the iPhone and iPad app.</p>'}
  <details class="obd-help"><summary>Which dongles work?</summary><p>Bluetooth <b>LE</b> ELM327-type dongles, such as Vgate iCar Pro BLE, Veepeak OBDCheck BLE, OBDLink CX and LELink. Older "classic Bluetooth" dongles that pair in iPhone Settings can't connect to any iPhone app, because Apple doesn't allow it. Don't pair it in Settings: connect from here.</p><p>Wi-Fi dongles aren't supported yet. Unplug the dongle when you're done so it can't drain the battery.</p><p>Use a dongle at your own risk. A faulty dongle can drain the battery or disturb the car's network. Honestech is not responsible for damage from a dongle or from clearing codes.</p></details>`}`;
}
box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.code){const q=document.getElementById('q');if(q){q.value=b.dataset.code;q.dispatchEvent(new Event('input',{bubbles:true}));q.scrollIntoView({block:'start'})}return}
 if(b.id==='obdDemo'){mode='demo';demoCleared=false;misf=null;rec=null;recOn=false;vin=undefined;dongle='Demo engine (pretend car)';live={};msg='';codes=null;try{await init()}catch(_){}draw();poll();return}
 if(b.id==='obdScan'){msg='';devices=[];scanning=true;draw();try{const r=await Obd.scan();if(r&&r.state&&r.state!=='on'){scanning=false;msg=r.state==='off'?'Bluetooth is off. Turn it on in Control Center.':r.state==='unauthorized'?'Bluetooth permission is off. Turn it on in Settings > Basic Diag > Bluetooth.':'Bluetooth isn\'t available on this device.'}else{setTimeout(()=>{if(scanning&&!mode){scanning=false;Obd.stopScan();if(!devices.length)msg='No dongles found. Make sure it\'s plugged in and the key is on. Some dongles have a button to wake them.';draw()}},12000)}}catch(err){scanning=false;msg=String(err.message||err)}draw();return}
 if(b.dataset.id){scanning=false;try{await Obd.stopScan()}catch(_){}msg='Connecting…';draw();
  try{const r=await Obd.connect({id:b.dataset.id});mode='ble';vin=undefined;dongle=(r&&r.name)||b.textContent;live={};codes=null;draw();await init();draw();poll()}catch(err){mode=null;msg=String(err.message||err);try{Obd.disconnect()}catch(_){}draw()}return}
 if(b.id==='obdOff'){stop();recOn=false;crank=null;demoCrankAt=0;if(mode==='ble'){try{await Obd.disconnect()}catch(_){}}mode=null;msg='';draw();return}
 if(b.id==='obdCodes'){stop();while(busy)await sleep(50);msg='Reading codes, freeze frame and readiness…';draw();try{codes=await readCodes();msg=''}catch(err){msg='Couldn\'t read codes: '+(err.message||err)}draw();poll();return}
 if(b.id==='obdClear'){if(!confirm('Clear engine codes?\n\nThis also erases freeze frame data and resets the readiness monitors, so the car may not pass an emissions test until it has been driven. Write the codes down first.\n\nKey on, engine off.'))return;stop();while(busy)await sleep(50);await send('04',6);codes=await readCodes();msg='Codes cleared.';draw();poll();return}
 if(b.id==='obdCrank'||b.id==='ckAgain'){stop();while(busy)await sleep(50);crank={phase:'ready',now:null};draw();crankLoop();return}
 if(b.id==='ckGo'){if(!crank)return;crank.rest=crank.now;crankRecord();return}
 if(b.id==='ckStop'){if(crank)crank.t0=0;return}
 if(b.id==='ckX'){crank=null;demoCrankAt=0;draw();poll();return}
 if(b.id==='ckRep'){const c=crank,f=(id,v)=>{const e=document.getElementById(id);if(e&&v!=null){e.value=v.toFixed(2);e.dispatchEvent(new Event('input',{bubbles:true}))}};f('crRest',c.rest);if(c.dipped)f('crCrank',c.min);f('crChg',c.run);b.textContent='Added ✓';return}
 if(b.id==='obdMis'){stop();while(busy)await sleep(50);msg='Reading misfire counts…';draw();try{misf=await readMisfire();msg=''}catch(err){msg='Couldn\'t read misfire counts: '+(err.message||err)}draw();poll();return}
 if(b.id==='obdRec'){if(recOn){recOn=false;msg='';draw();scrub()}else{rec=[];recOn=true;recStart=Date.now();msg='';draw()}return}
 if(b.id==='obdRecDel'){rec=null;draw();return}
 if(b.id==='obdCsv'){const ps=PIDS.filter(x=>rec.some(r=>r[x.p]!=null));const t0=rec[0].t;const csv=['Seconds,'+ps.map(x=>`${x.n} (${x.u})`).join(','),...rec.map(r=>[((r.t-t0)/1000).toFixed(2),...ps.map(x=>r[x.p]==null?'':r[x.p].toFixed(x.d+1))].join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`live-data-${vin||'recording'}-${(d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`)(new Date(t0))}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return}
 if(b.id==='obdVinCopy'){try{navigator.clipboard.writeText(vin);b.textContent='Copied'}catch(_){}return}
 if(b.id==='obdSnap'){if(vin){const fv=document.getElementById('crVin'),fh=document.getElementById('crVeh'),i=vinInfo(vin);if(fv&&!fv.value){fv.value=vin;fv.dispatchEvent(new Event('input',{bubbles:true}))}if(fh&&!fh.value&&(veh||i.year||i.make)){fh.value=veh?[veh.year,veh.make,veh.model,veh.engine].filter(Boolean).join(' '):[i.year,i.make].filter(Boolean).join(' ');fh.dispatchEvent(new Event('input',{bubbles:true}))}}const n=document.getElementById('crNotes');const lines2=showList.filter(p=>live[p]&&live[p].length).map(p=>`${byP[p].n}: ${val(p).toFixed(byP[p].d)} ${byP[p].u}`);const cds=codes?[...codes.stored,...codes.pending]:[];
  const txt=`Live data (${new Date().toLocaleString()}):\n${lines2.join('\n')}${cds.length?`\nCodes: ${cds.join(', ')}`:''}`;
  if(n){n.value=(n.value?n.value+'\n\n':'')+txt;n.dispatchEvent(new Event('input',{bubbles:true}));msg='Added to the customer report'+(vin?' (VIN, vehicle and readings)':'')+'. Open it in Calculators > Customer test report.'}else msg='Couldn\'t find the report.';const m=box.querySelector('.obd-msg');if(m)m.textContent=msg;else draw();return}
});
box.addEventListener('input',e=>{if(e.target.id==='obdScrub')scrub()});
box.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.rp){const p=e.target.dataset.rp;recSel=e.target.checked?[...new Set([...recSel,p])]:recSel.filter(x=>x!==p);const rb=document.getElementById('obdRecBox');if(rb)rb.innerHTML=recHTML();scrub();return}if(e.target.id==='obdFault'){demoFault=e.target.value;demoCleared=false;live={};codes=null;paint()}});
if(Obd){Obd.addListener('device',d=>{if(!devices.some(x=>x.id===d.id)){devices.push(d);if(!mode)draw()}});
 Obd.addListener('disconnected',()=>{if(mode==='ble'){stop();mode=null;msg='The dongle disconnected.';draw()}})}
/* stop polling when the card is closed or the app is in the background; start again when it's back */
const card=box.closest('details');
const vis=()=>{const shown=card&&card.open&&card.offsetParent!==null&&document.visibilityState==='visible';if(!shown)stop();else if(mode&&!busy)poll()};
if(card)card.addEventListener('toggle',vis);document.addEventListener('visibilitychange',vis);window.addEventListener('hashchange',()=>setTimeout(vis,50));
window.BDCObd={demo:f=>{demoFault=f||'good'},state:()=>({crank,complaints,misf,rec:rec&&rec.length,veh,recalls,vin,mode,live,codes,supported:supported&&[...supported]})};
draw();
})();
