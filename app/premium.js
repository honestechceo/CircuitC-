/* Small navigation enhancements, deliberately separate from the diagnostic engine. */
(() => {
 const $=id=>document.getElementById(id);
 const names={symptoms:'Symptoms',tests:'Electrical tests',diagnose:'Guided diagnosis',workspace:'Vehicle cases',specs:'Specs & reference',calc:'Calculators & reports',data:'Live data',components:'Component testing',learn:'Learn & practice',safety:'Safety'};
 const storeKey='bdc-premium-last-tool-v1';
 function recent(){
   let prev='';try{prev=localStorage.getItem(storeKey)||''}catch{}
   const tool=$('resumeTool');
   tool.hidden=!Object.prototype.hasOwnProperty.call(names,prev);
   if(!tool.hidden){$('resumeLink').href='#'+prev;$('resumeName').textContent=names[prev]}
 }
 function route(){
   const view=location.hash.slice(1);
   if(Object.prototype.hasOwnProperty.call(names,view)){try{localStorage.setItem(storeKey,view)}catch{}}
   recent();
   const title=names[view];
   document.title=title?title+' | Basic Diag Companion':'Basic Diag Companion';
 }
 function search(){
   const value=$('q').value.trim();
   document.querySelectorAll('.panel').forEach(p=>{
      p.classList.toggle('no-search-hits',!!value&&!p.querySelector('details.card:not(.hide)'));
   });
 }
 $('q').addEventListener('input',search);
 $('q').addEventListener('keydown',e=>{if(e.key==='Escape'&&$('q').value){$('clr').click();search()}});
 $('clr').addEventListener('click',search);
 $('resumeLink').addEventListener('click',()=>{if($('q').value){$('q').value='';$('q').dispatchEvent(new Event('input'))}});
 document.querySelector('.hero-action').addEventListener('click',()=>{if($('q').value){$('q').value='';$('q').dispatchEvent(new Event('input'))}});
 window.addEventListener('hashchange',()=>{route();search()});
 route();search();
})();
