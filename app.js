{
const WHATSAPP='9613011113';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const by=Object.fromEntries(ITEMS.map(i=>[i.id,i])),usd=n=>'$'+n.toLocaleString('en-US');
let party=[]; // {id, q: chosen quantity, p: chosen cart package}
try{party=JSON.parse(localStorage.getItem('playwear-party')||'[]').filter(l=>by[l.id])}catch{}
const kids=()=>Math.max(1,Math.min(500,Math.round(+$('#kids').value)||1));
function price(l){
  const i=by[l.id],k=kids();
  if(i.k==='cart'){const p=l.p||(k>15?'premium':'mini'),cap=p==='mini'?15:35,x=Math.max(0,k-cap);
    return{p,amt:i[p]+x*i.x,note:`Up to ${cap} kids`+(x?`, plus ${x} extra at $${i.x}`:'')}}
  const q=Math.max(i.min,l.q||k);
  return{q,amt:q*i.p,note:`$${i.p} per ${i.u}`+(i.min>1?`, minimum ${i.min}`:'')};
}
function sums(){
  const rows=party.map(l=>({l,i:by[l.id],...price(l)})),cart=rows.some(r=>r.i.k==='cart'),out=$('#where').value==='out';
  const patch=rows.filter(r=>r.i.k==='patch').reduce((a,r)=>a+r.q,0),fee=cart?(out?70:50):0;
  return{rows,cart,out,patch,fee,total:rows.reduce((a,r)=>a+r.amt,fee)};
}
function draw(){
  const s=sums();
  $('#lines').innerHTML=s.rows.map(r=>`<div class="line-i"><b>${r.i.n.replace('&','&amp;')}</b>${r.i.k==='cart'
    ?`<select data-p="${r.i.id}" id="p-${r.i.id}" aria-label="${r.i.n} package"><option value="mini"${r.p==='mini'?' selected':''}>Mini</option><option value="premium"${r.p==='premium'?' selected':''}>Premium</option></select>`
    :`<input data-q="${r.i.id}" id="q-${r.i.id}" type="number" inputmode="numeric" min="${r.i.min}" max="500" value="${r.q}" aria-label="${r.i.n.replace('&','&amp;')} quantity">`}<span class="amt">${usd(r.amt)}</span><small>${r.note}</small><button type="button" class="text" data-rm="${r.i.id}" aria-label="Remove ${r.i.n.replace('&','&amp;')}">Remove</button></div>`).join('')
    +(s.cart?`<div class="line-i t"><b>Transport ${s.out?'outside':'within'} Beirut</b><span class="amt">${s.out?'from ':''}${usd(s.fee)}</span></div>`:'')
    ||'<p class="empty">Nothing picked yet. Choose an activity above, or tap “Add to party” on anything you like.</p>';
  $('#total').textContent=(s.cart&&s.out?'from ':'')+usd(s.total);
  $('#tnote').textContent=[s.patch&&s.patch<30?`Patch & Play needs at least 30 participants; you have ${s.patch}.`:'',
    s.cart?'Carts need a 50% deposit to book.':'',s.rows.length&&!s.cart?'Ask us about delivery or transport for these activities.':'','We confirm the final price with you.'].filter(Boolean).join(' ');
  $$('[data-add]').forEach(b=>{const on=party.some(l=>l.id===b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'Added':'Add to party'});
  const n=party.length;$('#bar').hidden=!n||planSeen;$('#bar').textContent=`${n} ${n===1?'activity':'activities'}, ${$('#total').textContent}. Review`;
  try{localStorage.setItem('playwear-party',JSON.stringify(party))}catch{}
}
let planSeen=false;
const toggle=id=>{party=party.some(l=>l.id===id)?party.filter(l=>l.id!==id):[...party,{id}];draw()};
const seen=new IntersectionObserver(e=>{planSeen=e[0].isIntersecting;draw()});seen.observe($('#plan'));
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(e.target.matches('dialog'))return e.target.close();
  if(!b)return;const d=b.dataset;
  if(d.add)toggle(d.add);
  else if(d.rm){toggle(d.rm);$('#pick').focus({preventScroll:true})}
  else if(d.open)$('#d-'+d.open).showModal();
  else if('close'in d)b.closest('dialog').close();
  else if('f'in d){$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#craftgrid .card').forEach(c=>c.hidden=!!d.f&&c.dataset.t!==d.f)}
  else if(b.closest('.menu nav'))$('.menu').open=false;
});
$('#kids').addEventListener('input',draw);$('#where').addEventListener('change',draw);
$('#pick').addEventListener('change',e=>{const id=e.target.value;if(id&&!party.some(l=>l.id===id))toggle(id);e.target.value=''});
$('#lines').addEventListener('change',e=>{const d=e.target.dataset,l=party.find(l=>l.id===(d.p||d.q));if(!l)return;if(d.p)l.p=e.target.value;else l.q=Math.max(1,Math.min(500,Math.round(+e.target.value)||1));draw();$('#'+(d.p?'p-':'q-')+l.id).focus()});
const now=new Date();$('#date').min=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
function message(){
  const s=sums(),v=id=>$('#'+id).value.trim(),row=(l,x)=>x?`${l}: ${x}`:null;
  return['Hello Playwear Club! I’d like to plan a party.',row('Name',v('name')),row('Phone',v('phone')),row('Date',v('date')),row('Children',kids()),row('Ages',v('age')),
    `Location: ${s.out?'Outside':'Within'} Beirut${v('venue')?', '+v('venue'):''}`,'',...s.rows.map(r=>`- ${r.i.n}${r.p?` (${r.p==='mini'?'Mini':'Premium'})`:` x ${r.q}`}: ${usd(r.amt)}`),
    s.cart?`- Transport: ${s.out?'from ':''}${usd(s.fee)}`:null,s.rows.length?`Website estimate: ${$('#total').textContent}`:null,row('Notes',v('notes'))].filter(x=>x!==null).join('\n');
}
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const bad=[['name','Please add your name.'],['phone','Please add your phone number.'],['ok','Please tick the box so we can reply to you.']].find(([id])=>!$('#'+id).checkValidity());
  $('#err').textContent=bad?bad[1]:'';if(bad)return $('#'+bad[0]).focus();
  const url=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`;
  if(!window.open(url,'_blank'))location.href=url;
});
draw();
}
