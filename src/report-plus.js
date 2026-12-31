/* Basic Diag Companion: customer report extras. Recommended repair line items,
   test photos, a shop website / booking link and a QR code on the report.
   Inlined by scripts/inline-modules.py. Includes a small QR code encoder
   (byte mode, error correction M, versions 1-10). */
(()=>{
/* ---------- QR encoder ---------- */
const EC_M=[0,10,16,26,18,24,16,18,22,22,26],BL_M=[0,1,1,1,2,2,4,4,4,5,5];
function rawModules(v){let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
function alignPos(v){if(v===1)return [];const n=Math.floor(v/7)+2,step=Math.floor((v*8+n*3+5)/(n*4-4))*2,out=[6];for(let p=v*4+10;out.length<n;p-=step)out.splice(1,0,p);return out}
const EXP=new Array(512),LOG=new Array(256);(()=>{let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11D}for(let i=255;i<512;i++)EXP[i]=EXP[i-255]})();
const gmul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function rsDivisor(deg){let r=new Array(deg).fill(0);r[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<r.length;j++){r[j]=gmul(r[j],root);if(j+1<r.length)r[j]^=r[j+1]}root=gmul(root,2)}return r}
function rsRem(data,div){const r=new Array(div.length).fill(0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=gmul(c,f))}return r}
function utf8(s){return Array.from(new TextEncoder().encode(s))}
function qr(text){const data=utf8(text);let v=1;
 for(;v<=10;v++){const cap=Math.floor(rawModules(v)/8)-EC_M[v]*BL_M[v];const need=4+(v<10?8:16)+data.length*8;if(need<=cap*8)break}
 if(v>10)return null;
 const capBytes=Math.floor(rawModules(v)/8)-EC_M[v]*BL_M[v];
 const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
 put(4,4);put(data.length,v<10?8:16);data.forEach(b=>put(b,8));
 put(0,Math.min(4,capBytes*8-bits.length));while(bits.length%8)bits.push(0);
 const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let p=0xEC;cw.length<capBytes;p^=0xEC^0x11)cw.push(p);
 const nb=BL_M[v],ecl=EC_M[v],raw=Math.floor(rawModules(v)/8),nShort=nb-raw%nb,shortLen=Math.floor(raw/nb),div=rsDivisor(ecl),blocks=[];
 for(let i=0,k=0;i<nb;i++){const len=shortLen-ecl+(i<nShort?0:1),d=cw.slice(k,k+len);k+=len;const ec=rsRem(d,div);if(i<nShort)d.push(0);blocks.push(d.concat(ec))}
 const out=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-ecl||j>=nShort)out.push(b[i])});
 const size=v*4+17,M=[...Array(size)].map(()=>new Array(size).fill(false)),F=[...Array(size)].map(()=>new Array(size).fill(false));
 const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)set(x,y,d!==2&&d!==4)}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 const ap=alignPos(v);ap.forEach((a,i)=>ap.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===ap.length-1)||(i===ap.length-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
 const fmt=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412;
  for(let i=0;i<=5;i++)set(8,i,(b>>>i)&1);set(8,7,(b>>>6)&1);set(8,8,(b>>>7)&1);set(7,8,(b>>>8)&1);for(let i=9;i<15;i++)set(14-i,8,(b>>>i)&1);
  for(let i=0;i<8;i++)set(size-1-i,8,(b>>>i)&1);for(let i=8;i<15;i++)set(8,size-15+i,(b>>>i)&1);set(8,size-8,true)};
 fmt(0);
 if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const bit=(b>>>i)&1,a=size-11+i%3,c=Math.floor(i/3);set(a,c,bit);set(c,a,bit)}}
 let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!F[y][x]&&i<out.length*8){M[y][x]=((out[i>>>3]>>>(7-(i&7)))&1)===1;i++}}}
 const MASK=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 const apply=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&MASK[m](x,y))M[y][x]=!M[y][x]};
 const penalty=()=>{let p=0;const line=get=>{for(let a=0;a<size;a++){let run=1;for(let b=1;b<=size;b++){if(b<size&&get(a,b)===get(a,b-1))run++;else{if(run>=5)p+=run-2;run=1}}}};line((a,b)=>M[a][b]);line((a,b)=>M[b][a]);
  for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
  const pat=[1,0,1,1,1,0,1,0,0,0,0],pat2=[0,0,0,0,1,0,1,1,1,0,1];for(let a=0;a<size;a++)for(let b=0;b+11<=size;b++){let h1=true,h2=true,v1=true,v2=true;for(let k=0;k<11;k++){const h=M[a][b+k]?1:0,vv=M[b+k][a]?1:0;if(h!==pat[k])h1=false;if(h!==pat2[k])h2=false;if(vv!==pat[k])v1=false;if(vv!==pat2[k])v2=false}p+=40*(h1+h2+v1+v2)}
  let dark=0;M.forEach(r=>r.forEach(c=>dark+=c));const k=Math.ceil(Math.abs(dark*20-size*size*10)/(size*size))-1;p+=Math.max(0,k)*10;return p};
 let best=0,bp=Infinity;for(let m=0;m<8;m++){apply(m);fmt(m);const p=penalty();if(p<bp){bp=p;best=m}apply(m)}
 apply(best);fmt(best);return M}
function qrSvg(text,px){const M=qr(text);if(!M)return '';const n=M.length,q=4,s=n+q*2;let d='';M.forEach((r,y)=>r.forEach((c,x)=>{if(c)d+=`M${x+q} ${y+q}h1v1h-1z`}));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
window.BDCqr={matrix:qr,svg:qrSvg};

/* ---------- report extras ---------- */
const $=id=>document.getElementById(id);
if(!$('crRec'))return;
const st={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isPro=()=>!!(window.BDCPro&&BDCPro.isPro());
const paywall=why=>{window.BDCPro&&BDCPro.paywall(why)};
const J=(k,d)=>{try{const v=JSON.parse(st.get(k)||'null');return v==null?d:v}catch(e){return d}};
let repairs=J('bdc-cr-repairs',[]),photos=J('bdc-cr-photos',[]);
const PRI={now:'Needed now',soon:'Soon',watch:'Watch'};

/* website field next to the shop phone */
const phone=$('crPhone').closest('div');const web=document.createElement('div');
web.innerHTML='<label for="crWeb">Website or booking link</label><input id="crWeb" inputmode="url" autocapitalize="off" placeholder="e.g. yourshop.com/book">';
phone.after(web);$('crWeb').value=st.get('bdc-cr-crWeb')||'';$('crWeb').addEventListener('input',()=>st.set('bdc-cr-crWeb',$('crWeb').value));

/* repairs + photos sections after the recommendation box */
const rec=$('crRec').closest('div');const extra=document.createElement('div');extra.className='crx';
extra.innerHTML='<h4 class="cr-h">Recommended repairs</h4><p class="crx-hint">One line per repair.<span class="shop-only"> Add a price if you want a total on the report.</span></p><div id="crxRep"></div><button type="button" id="crxAdd">+ Add a repair</button>'+
 '<h4 class="cr-h">Photos <span class="tag gs-pro">PRO</span></h4><p class="crx-hint">Up to 4: a corroded terminal, a burnt connector, your meter reading.</p><div id="crxPh"></div><label class="cr-btn" id="crxPhBtn">📷 Add photo<input type="file" accept="image/*" id="crxPhFile" hidden></label>'+
 '<label class="crx-qr"><input type="checkbox" id="crxQr"> <span>Put a QR code on the report that opens your website or calls your shop <span class="tag gs-pro">PRO</span></span></label>';
rec.after(extra);
const qrInit=()=>{$('crxQr').checked=isPro()&&st.get('bdc-cr-qr')!=='0'};qrInit();
$('crxQr').addEventListener('change',e=>{if($('crxQr').checked&&!isPro()){$('crxQr').checked=false;paywall('Put a QR code that opens your website or calls your shop on every report with Pro.');return}st.set('bdc-cr-qr',$('crxQr').checked?'1':'0')});
const pr=r=>window.BDCShop&&!BDCShop.on()?null:money(r.c);
function saveRep(){st.set('bdc-cr-repairs',JSON.stringify(repairs))}
function drawRep(){const box=$('crxRep');box.innerHTML=repairs.map((r,i)=>`<div class="crx-row" data-i="${i}"><input class="crx-d" placeholder="e.g. Replace battery negative cable" value="${esc(r.d)}" aria-label="Repair ${i+1}"><select class="crx-p" aria-label="When">${Object.entries(PRI).map(([k,v])=>`<option value="${k}"${r.p===k?' selected':''}>${v}</option>`).join('')}</select><input class="crx-c shop-only" inputmode="decimal" placeholder="Price" value="${esc(r.c)}" aria-label="Price"><button type="button" class="crx-del" aria-label="Remove repair ${i+1}">✕</button></div>`).join('');
 box.querySelectorAll('.crx-row').forEach(row=>{const i=+row.dataset.i;row.querySelector('.crx-d').oninput=e=>{repairs[i].d=e.target.value;saveRep()};row.querySelector('.crx-p').onchange=e=>{repairs[i].p=e.target.value;saveRep()};row.querySelector('.crx-c').oninput=e=>{repairs[i].c=e.target.value;saveRep()};row.querySelector('.crx-del').onclick=()=>{repairs.splice(i,1);saveRep();drawRep()}})}
$('crxAdd').onclick=()=>{repairs.push({d:'',p:'now',c:''});saveRep();drawRep();const l=$('crxRep').querySelector('.crx-row:last-child .crx-d');l&&l.focus()};
function savePh(){if(!st.set('bdc-cr-photos',JSON.stringify(photos))){$('crMsg').textContent='Not enough room on this device to keep that many photos. Remove one and try again.';return false}return true}
function drawPh(){$('crxPh').innerHTML=photos.map((p,i)=>`<figure class="crx-ph"><img src="${p.src}" alt="Photo ${i+1}"><input placeholder="Caption, e.g. Corroded ground at strut tower" value="${esc(p.cap)}" aria-label="Caption for photo ${i+1}"><button type="button" aria-label="Remove photo ${i+1}">✕</button></figure>`).join('');
 $('crxPh').querySelectorAll('.crx-ph').forEach((f,i)=>{f.querySelector('input').oninput=e=>{photos[i].cap=e.target.value;savePh()};f.querySelector('button').onclick=()=>{photos.splice(i,1);savePh();drawPh()}});$('crxPhBtn').hidden=photos.length>=4}
$('crxPhBtn').addEventListener('click',e=>{if(e.target.id==='crxPhFile')return;if(!isPro()){e.preventDefault();paywall('Add test photos to your customer reports with Pro.')}});
$('crxPhFile').addEventListener('click',e=>{if(!isPro()){e.preventDefault();paywall('Add test photos to your customer reports with Pro.')}});
$('crxPhFile').addEventListener('change',async()=>{const f=$('crxPhFile').files[0];$('crxPhFile').value='';if(!f||photos.length>=4)return;try{const src=await (window.BDCshrink?BDCshrink(f,900,'image/jpeg',.65):new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)}));photos.push({src,cap:''});if(!savePh())photos.pop();drawPh()}catch(err){$('crMsg').textContent='That photo could not be opened.'}});
drawRep();drawPh();

const money=v=>{const n=parseFloat(String(v).replace(/[^0-9.]/g,''));return isFinite(n)?n:null};
const fmt$=n=>'$'+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
function qrTarget(){const w=$('crWeb').value.trim();if(w)return /^https?:\/\//i.test(w)?w:'https://'+w;const ph=$('crPhone').value.replace(/[^0-9+]/g,'');return ph.length>=7?'tel:'+ph:''}
window.BDCRP={
 header(){if(!isPro()||!$('crxQr').checked)return '';const t=qrTarget();if(!t)return '';return `<div style="margin-left:auto;text-align:center;font-size:8pt">${qrSvg(t,100)}<div>${t.startsWith('tel:')?'Scan to call us':'Scan to book'}</div></div>`},
 html(){let h='';const list=repairs.filter(r=>r.d.trim());
  if(list.length){const tot=list.reduce((a,r)=>a+(pr(r)||0),0),anyPrice=list.some(r=>pr(r)!=null);
   h+=`<h3 style="margin:14px 0 6px">Recommended repairs</h3><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;border-bottom:2px solid #000;padding:6px 4px">Repair</th><th style="text-align:left;border-bottom:2px solid #000;padding:6px 4px">When</th>${anyPrice?'<th style="text-align:right;border-bottom:2px solid #000;padding:6px 4px">Price</th>':''}</tr></thead><tbody>${list.map(r=>`<tr><td style="border-bottom:1px solid #999;padding:6px 4px">${esc(r.d)}</td><td style="border-bottom:1px solid #999;padding:6px 4px;font-weight:700;white-space:nowrap">${r.p==='now'?'● ':''}${PRI[r.p]}</td>${anyPrice?`<td style="border-bottom:1px solid #999;padding:6px 4px;text-align:right">${pr(r)!=null?fmt$(pr(r)):''}</td>`:''}</tr>`).join('')}${anyPrice?`<tr><td></td><td style="padding:6px 4px;font-weight:800">Total</td><td style="padding:6px 4px;text-align:right;font-weight:800">${fmt$(tot)}</td></tr>`:''}</tbody></table>`}
  if(isPro()&&photos.length)h+=`<h3 style="margin:14px 0 6px">Photos</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">${photos.map(p=>`<figure style="margin:0;break-inside:avoid"><img src="${p.src}" alt="" style="width:100%;max-height:70mm;object-fit:contain;border:1px solid #999"><figcaption style="font-size:9pt;margin-top:1mm">${esc(p.cap)}</figcaption></figure>`).join('')}</div>`;
  return h},
 text(){const list=repairs.filter(r=>r.d.trim());if(!list.length)return '';const L=['','Recommended repairs:'];list.forEach(r=>L.push('• '+r.d+' ('+PRI[r.p]+')'+(pr(r)!=null?' '+fmt$(pr(r)):'')));const tot=list.reduce((a,r)=>a+(pr(r)||0),0);if(list.some(r=>pr(r)!=null))L.push('Total: '+fmt$(tot));const w=$('crWeb').value.trim();if(w)L.push('','Book or learn more: '+w);return L.join('\n')},
 has(){return repairs.some(r=>r.d.trim())},
 clear(){repairs=[];photos=[];saveRep();savePh();drawRep();drawPh()}
};
window.BDCPro&&BDCPro.onChange&&BDCPro.onChange(()=>{drawPh();qrInit()});
})();
