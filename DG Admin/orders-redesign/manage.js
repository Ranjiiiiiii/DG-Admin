/* ================= Partner panel → Manage drill-in screens =================
   Pattern: clicking a Manage tile replaces the side panel content with that screen.
   ← Back returns to the partner overview. Form screens (hours, delivery, add-ons,
   bank, branding) have Save/Cancel and warn before losing unsaved changes.
   List screens (menu, users, reviews, coupons) act instantly with an Undo toast. */
const MG=[['offers','local_offer','Offers & coupons'],['hours','schedule','Opening hours'],['delivery','local_shipping','Delivery charges'],
  ['menu','menu_book','Menu items'],['addons','playlist_add','Add-on groups'],['bank','account_balance','Banking details'],
  ['users','group','Partner users'],['reviews','reviews','Reviews'],['brand','image','Branding & banners']];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
let D=null, dirty=false, pend=null, ui={};
const cp=o=>JSON.parse(JSON.stringify(o));
const curP=()=>P.find(x=>x.id===S.open);
const who='<b>Steve Harrington</b>';
const logIt=(p,t)=>p.log.push({txt:t});

/* ---------- mock data per partner (generated once) ---------- */
function M(p){ if(p.m) return p.m;
  let s=p.id*7919%2147483647||1; const r=()=>(s=s*16807%2147483647)/2147483647; const pk=a=>a[Math.floor(r()*a.length)];
  const ind=/Indian|Nepalese|Pakistani/.test(p.cuisine), piz=/Pizza|Italian/.test(p.cuisine);
  const CATS=ind?{Starters:['Onion Bhaji','Vegetable Pakora','Chicken Tikka','Lamb Samosa','Fish Pakora'],Mains:['Chicken Tikka Masala','Lamb Bhuna','Chicken Korma','Prawn Jalfrezi','Saag Paneer','Lamb Rogan Josh'],Sides:['Pilau Rice','Garlic Naan','Peshwari Naan','Bombay Potatoes'],Drinks:['Coca-Cola 330ml','Irn-Bru 330ml','Mango Lassi']}
    :piz?{Pizzas:['Margherita','Pepperoni','BBQ Chicken','Hawaiian','Vegetarian Supreme'],Pasta:['Spaghetti Bolognese','Penne Arrabbiata','Carbonara'],Sides:['Garlic Bread','Cheesy Chips','Coleslaw'],Drinks:['Coca-Cola 330ml','Irn-Bru 330ml']}
    :{Mains:['House Special','Chicken Burger','Fish Supper','Doner Kebab','Chicken Wrap'],Sides:['Chips','Onion Rings','Salad'],Desserts:['Cheesecake','Brownie'],Drinks:['Coca-Cola 330ml','Water 500ml']};
  let iid=1; const menu=p.steps.menu?Object.entries(CATS).map(([c,items])=>({name:c,items:items.map(n=>({id:iid++,name:n,price:+(c==='Drinks'?1.2+r()*1.3:c==='Sides'||c==='Desserts'?2.5+r()*2.5:c==='Starters'?3.5+r()*3:7.5+r()*6).toFixed(2),avail:r()>.1}))})):[];
  const day=o=>({open:o,s:o?[['12:00','23:00']]:[]});
  const hours=p.steps.hours?DAYS.map((d,i)=>i===0&&r()<.4?day(false):i>=4?{open:true,s:[['12:00','00:00']]}:day(true)):null;
  const bands=p.steps.delivery?[{to:2,fee:p.deliveryFee-0.5>0?p.deliveryFee-0.5:1},{to:4,fee:p.deliveryFee},{to:6,fee:p.deliveryFee+1}]:[];
  const owner=p.name.split(' ')[0];
  const users=[{name:pk(['Imran','Ali','Sana','Raj','Amir','Leila'])+' '+pk(['Khan','Ahmed','Singh','Malik','Patel']),email:p.email,role:'Owner',status:p.status==='development'?'invited':'active',last:p.status==='active'?NOW-Math.floor(r()*72)*3600000:null}];
  if(p.status==='active') users.push({name:pk(['Hassan','Priya','Omar','Neha'])+' '+pk(['Butt','Shah','Kaur']),email:'manager@'+(domain(p.url)||owner.toLowerCase()+'.co.uk'),role:'Manager',status:'active',last:NOW-Math.floor(r()*240)*3600000},{name:'Kitchen tablet',email:'kitchen@'+(domain(p.url)||owner.toLowerCase()+'.co.uk'),role:'Staff',status:'active',last:NOW-Math.floor(r()*30)*60000});
  const TXT=[[5,'Food was hot and delivered early. The chicken tikka masala was excellent.'],[4,'Tasty as always, slightly late this time.'],[5,'Best in the area, generous portions.'],[2,'Order arrived cold and missing a naan.'],[3,'Food fine but driver couldn\'t find the flat.'],[1,'Waited 90 minutes, nobody answered the phone.'],[5,'Lovely staff, will order again.'],[4,'Good value family meal deal.']];
  const reviews=p.status==='active'?TXT.map(([st,t],i)=>({id:i+1,who:pk(['Sarah M.','James K.','Aisha R.','Tom W.','Fiona B.','Craig D.','Mo H.','Emma L.']),stars:st,text:t,at:NOW-Math.floor(1+i*2+r()*2)*DAY,order:String(26000000+Math.floor(r()*999999)),reply:st>=4&&r()<.4?'Thank you! See you again soon.':'',hidden:false})):[];
  const addons=p.steps.menu?[{name:ind?'Choose your spice level':'Choose your size',req:true,min:1,max:1,opts:ind?[['Mild',0],['Medium',0],['Hot',0],['Extra hot',0.5]]:[['Regular',0],['Large',2]],items:ind?11:8},
    {name:ind?'Extra sides':'Extra toppings',req:false,min:0,max:3,opts:ind?[['Raita',1.5],['Mango chutney',0.8],['Poppadom',0.6]]:[['Cheese',1],['Jalapeños',0.8],['Bacon',1.2]],items:ind?6:5}]:[];
  const bank=p.steps.bank?{name:p.name+' Ltd',acc:String(40000000+Math.floor(r()*59999999)),sort:['80','22','60','83','40'][p.id%5]+'-'+String(10+Math.floor(r()*89))+'-'+String(10+Math.floor(r()*89)),changed:NOW-Math.floor(30+r()*300)*DAY,by:'Steve Harrington'}:null;
  const coupons=p.status==='active'?[{code:owner.toUpperCase().replace(/[^A-Z]/g,'')+'10',val:'10% off',uses:Math.floor(r()*80),on:true},{code:'FREEDEL',val:'Free delivery',uses:Math.floor(r()*30),on:r()<.5}]:[];
  const offer={on:p.status==='active'&&r()<.7,pct:pk([10,15,20]),min:pk([0,15,20]),until:''};
  const banners={home:p.steps.profile?3:0,menu:p.steps.profile?2:0,offer:p.status==='active'?1:0};
  const brand={logo:null,banners:Object.fromEntries(Object.entries(banners).map(([k,n])=>[k,Array.from({length:n},(_,i)=>({src:'assets/banner.jpg',name:`${k}-banner-${i+1}.jpg`}))])),about:p.steps.profile?`${p.name} has served ${p.city} since ${new Date(p.joined).getFullYear()}, cooking fresh ${p.cuisine.toLowerCase()} food to order.`:''};
  p.m={menu,hours,closures:p.steps.hours?[{date:'2026-12-25',reason:'Christmas Day'}]:[],bands,freeOver:'',delMin:p.minOrder,eta:45,users,reviews,addons,bank,coupons,offer,brand};
  return p.m; }

/* ---------- navigation ---------- */
function mg(k){ closeMenus(); S.mg=k; D=null; dirty=false; ui={}; mgRender(); const b=$('#mgb'); if(b) b.scrollTop=0; setTimeout(()=>{ const f=$('#mgBack'); f&&f.focus(); },30); }
function guard(fn){ if(!dirty) return fn(); pend=fn;
  modal(`<div class="mdl-h"><h3>Discard unsaved changes?</h3></div><div class="mdl-b">Your changes to <b>${MG.find(m=>m[0]===S.mg)[2]}</b> haven't been saved.</div>
  <div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Keep editing</button><button class="btn btn-danger" onclick="dirty=false;closeModal();pend()">Discard changes</button></div>`); }
function mgBack(){ guard(()=>{ S.mg=null; D=null; panel(); setTimeout(()=>{ const t=$(`.lnk[data-mg]`); t&&t.closest('.sec').scrollIntoView({block:'center'}); },0); }); }
function mark(){ dirty=true; const b=$('#mgSave'); if(b) b.disabled=false; const u=$('#mgDirty'); if(u) u.classList.remove('hide'); }
function mgRender(keep){ const p=curP(); if(!p||!S.mg) return; const [k,i,l]=MG.find(m=>m[0]===S.mg); M(p);
  const st=keep&&$('#mgb')?$('#mgb').scrollTop:0; const V=VIEW[k](p);
  $('#drawer').innerHTML=`<div class="dr-h"><div class="dr-top">
      <button class="xbtn" id="mgBack" onclick="mgBack()" aria-label="Back to ${esc(p.name)}" title="Back (Esc)" style="width:32px;height:32px"><span class="ms">arrow_back</span></button>
      <div class="grow" style="min-width:0"><div class="crumb"><button onclick="mgBack()">${esc(p.name)}</button><span class="ms">chevron_right</span>Manage</div>
      <h2 id="drTitle"><span class="ms" style="color:var(--orange)">${i}</span>${l}</h2></div>
      <span class="tag ${STATUS[p.status].tag}">${STATUS[p.status].label}</span>
      <button class="xbtn" aria-label="Close" onclick="closeP()" style="width:32px;height:32px"><span class="ms">close</span></button></div>
      <div class="mg-jump">${MG.map(([kk,ii,ll])=>`<button class="${kk===k?'sel':''}" title="${ll}" onclick="guard(()=>mg('${kk}'))"><span class="ms">${ii}</span><span class="lb">${ll}</span></button>`).join('')}</div>
    </div>
    <div class="dr-b" id="mgb">${V.body}</div>
    ${V.foot?`<div class="mg-f"><span class="grow sub2" id="mgDirty"></span>${V.foot}</div>`:''}`;
  const u=$('#mgDirty'); if(u){ u.className='grow sub2'+(dirty?'':' hide'); u.innerHTML='<span class="dotw"></span>Unsaved changes'; }
  if(keep) $('#mgb').scrollTop=st; }
const re=()=>mgRender(true);
function mgCancel(){ guard(()=>{ D=null; dirty=false; ui.eg=null; if(S.mg==='bank'&&ui.bedit){ ui.bedit=0; mgRender(true); } else { S.mg=null; panel(); } }); }
function mgHint(p,k){ const m=M(p), h=(t,w)=>`<span class="hint ${w?'w':''}">${t}</span>`;
  if(k==='hours'&&!m.hours) return h('Not set',1); if(k==='delivery'&&!m.bands.length) return h('Not set',1); if(k==='bank'&&!m.bank) return h('Missing',1);
  if(k==='menu'){ if(!m.menu.length) return h('Empty',1); const so=m.menu.flatMap(c=>c.items).filter(i=>!i.avail).length; return so?h(so+' sold out',1):''; }
  if(k==='reviews'){ const n=m.reviews.filter(r=>!r.reply&&!r.hidden).length; return n?h(n+' to reply'):''; }
  if(k==='offers'&&m.offer.on) return h(m.offer.pct+'% live');
  if(k==='users'){ const n=m.users.filter(u=>u.status==='invited').length; return n?h(n+' invited',1):''; }
  return ''; }
const foot=(save='Save changes')=>`<button class="btn btn-sec2" onclick="mgCancel()">Cancel</button><button class="btn btn-primary" id="mgSave" ${dirty?'':'disabled'} onclick="SAVE[S.mg]()"><span class="ms">check</span>${save}</button>`;
function done(p,msg,step){ if(step&&!p.steps[step]){ p.steps[step]=true; logIt(p,'Checklist: <b>'+STEPS.find(s=>s[0]===step)[1]+'</b> done'); if(p.status==='development'&&stepsDone(p)>=4){ p.status='waiting'; logIt(p,'Moved to <b>Waiting</b> automatically'); } }
  dirty=false; render(); S.mg=null; D=null; panel(); toast(msg); }
const empty=(icon,t,d,btn)=>`<div class="sec"><div class="empty" style="padding:40px 20px"><div class="circ"><span class="ms">${icon}</span></div><p style="color:var(--ink);font-weight:500">${t}</p><p>${d}</p>${btn||''}</div></div>`;
const fld=(l,inp,hint)=>`<div class="fld"><label class="lbl12">${l}</label>${inp}${hint?`<span class="sub2" style="white-space:normal">${hint}</span>`:''}</div>`;
function err(msg){ const e=$('#mgErr'); if(e){ e.innerHTML=`<span class="ms">error</span>${msg}`; e.classList.remove('hide'); e.scrollIntoView({block:'nearest'}); } }

const VIEW={}, SAVE={};

/* ---------- 1. Offers & coupons ---------- */
VIEW.offers=p=>{ const m=M(p), o=m.offer; const e=ui.offerEdit;
  return {body:`
  <section class="sec"><div class="sec-h"><span class="ms">percent</span>Partner discount<span class="grow"></span>${e?'':`<span class="sub2" style="margin:0">${o.on?'Live':'Off'}</span><input type="checkbox" class="sw" ${o.on?'checked':''} onchange="offerToggle(this.checked)" aria-label="Discount on">`}</div><div class="sec-b">
    ${e?`<div class="g3">${fld('Discount (%)',`<input class="inp" id="ofPct" type="number" min="1" max="90" value="${o.pct}">`)}${fld('Minimum order (£)',`<input class="inp" id="ofMin" type="number" min="0" step="0.5" value="${o.min}">`)}${fld('Ends on',`<input class="inp" id="ofTo" type="date" value="${o.until}">`,'Leave empty for no end date')}</div>
      <div class="note hide" id="mgErr"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn btn-sm btn-sec2" onclick="ui.offerEdit=0;re()">Cancel</button><button class="btn btn-sm btn-primary" onclick="offerSave()">Save discount</button></div>`
    :`<div class="offer-big ${o.on?'':'off'}"><b>${o.pct}% off</b><span>whole menu${o.min?` · orders over ${money(o.min)}`:''} · ${o.until?'until '+fmtDate(new Date(o.until).getTime()):'no end date'}</span><button class="btn btn-sm btn-sec" onclick="ui.offerEdit=1;re()"><span class="ms">edit</span>Edit</button></div>
      <p class="sub2" style="white-space:normal;margin-top:10px">Customers see this on the restaurant card and at checkout. For category deals or a schedule, use the full Offers page.</p>`}
  </div></section>
  <section class="sec"><div class="sec-h"><span class="ms">confirmation_number</span>Coupons<span class="grow"></span><a class="btn btn-sm btn-sec" href="offers.html"><span class="ms">add</span>New coupon</a></div><div class="sec-b" style="padding:0">
    ${m.coupons.length?`<table class="mini"><thead><tr><th>Code</th><th>Value</th><th>Used</th><th>Status</th><th></th></tr></thead><tbody>${m.coupons.map((c,i)=>`<tr><td><span class="code">${c.code}</span></td><td>${c.val}</td><td>${c.uses} times</td><td><span class="tag ${c.on?'ok':'grey'}">${c.on?'Active':'Paused'}</span></td><td style="text-align:right"><button class="btn btn-sm btn-sec2" onclick="couponToggle(${i})">${c.on?'Pause':'Resume'}</button></td></tr>`).join('')}</tbody></table>`
      :`<p class="sub2" style="padding:16px;white-space:normal">No coupons for this partner yet.</p>`}
  </div></section>
  <a class="btn btn-sec2" href="offers.html" style="align-self:flex-start"><span class="ms">open_in_new</span>Open full Offers &amp; Coupons page</a>`}; };
function offerToggle(on){ const p=curP(), o=M(p).offer; o.on=on; logIt(p,`Discount <b>${o.pct}%</b> turned <b>${on?'on':'off'}</b> by ${who}`); re(); toast(`${o.pct}% discount ${on?'is live':'turned off'}`,()=>{ o.on=!on; p.log.pop(); re(); }); }
function offerSave(){ const p=curP(), o=M(p).offer, pct=+$('#ofPct').value, min=+$('#ofMin').value, to=$('#ofTo').value;
  if(!(pct>=1&&pct<=90)) return err('Discount must be between 1% and 90%.'); if(min<0) return err('Minimum order can\'t be negative.');
  if(to&&new Date(to)<new Date(new Date().toDateString())) return err('End date is in the past.');
  Object.assign(o,{pct,min,until:to}); ui.offerEdit=0; logIt(p,`Discount set to <b>${pct}%</b> by ${who}`); re(); toast('Discount saved'+(pct>30?' · over 30%, check with the partner':'')); }
function couponToggle(i){ const p=curP(), c=M(p).coupons[i]; c.on=!c.on; re(); toast(`${c.code} ${c.on?'resumed':'paused'}`,()=>{ c.on=!c.on; re(); }); }

/* ---------- 2. Opening hours ---------- */
VIEW.hours=p=>{ const m=M(p); if(!D) D={hours:cp(m.hours||DAYS.map(()=>({open:false,s:[]}))),closures:cp(m.closures)};
  const unset=!m.hours&&D.hours.every(d=>!d.open);
  const total=D.hours.reduce((t,d)=>t+(d.open?d.s.reduce((a,[f,to])=>{ let x=mins(to)-mins(f); if(x<=0) x+=1440; return a+x; },0):0),0);
  return {foot:foot('Save hours'),body:`
  ${unset?`<div class="note"><span class="ms">info</span><div>No opening hours yet. Customers can't order until hours are set. <button class="linkb" onclick="hoursTpl()">Use 12:00–23:00 every day</button></div></div>`:''}
  <section class="sec"><div class="sec-h"><span class="ms">calendar_view_week</span>Weekly hours<span class="grow"></span><span class="sub2" style="margin:0;font-weight:400">${D.hours.filter(d=>d.open).length} days · ${Math.round(total/60)} h a week</span></div><div class="sec-b" style="padding:4px 16px">
    ${D.hours.map((d,i)=>`<div class="day ${d.open?'':'closed'}"><label class="dname"><input type="checkbox" class="sw" ${d.open?'checked':''} onchange="dayOpen(${i},this.checked)"><span>${DAYS[i]}</span></label>
      <div class="sess">${d.open?d.s.map(([f,t],j)=>`<div class="ses"><input class="inp tm" type="time" value="${f}" aria-label="${DAYS[i]} opens" onchange="D.hours[${i}].s[${j}][0]=this.value;mark();re()"><span class="to">to</span><input class="inp tm" type="time" value="${t}" aria-label="${DAYS[i]} closes" onchange="D.hours[${i}].s[${j}][1]=this.value;mark();re()">${mins(t)<=mins(f)?'<span class="nx" title="Closes after midnight">next day</span>':''}${j===d.s.length-1&&d.s.length<3?`<button class="icb" title="Add split hours (e.g. lunch and dinner)" aria-label="Add split hours for ${DAYS[i]}" onclick="D.hours[${i}].s.push(['17:00','22:00']);mark();re()"><span class="ms">add</span></button>`:''}${d.s.length>1?`<button class="icb" aria-label="Remove session" onclick="D.hours[${i}].s.splice(${j},1);mark();re()"><span class="ms">close</span></button>`:''}</div>`).join(''):'<span class="dimtxt">Closed</span>'}</div>
      ${d.open?`<button class="icb" title="Copy ${DAYS[i]} to all days" aria-label="Copy ${DAYS[i]} to all days" onclick="copyDay(${i})"><span class="ms">content_copy</span></button>`:'<span style="width:28px"></span>'}</div>`).join('')}
  </div></section>
  <div class="note hide" id="mgErr"></div>
  <section class="sec"><div class="sec-h"><span class="ms">event_busy</span>Holiday closures</div><div class="sec-b">
    ${D.closures.length?D.closures.map((c,i)=>`<div class="crow"><span class="ms" style="color:var(--ink-3)">event</span><b>${fmtDate(new Date(c.date).getTime())}</b><span class="grow">${esc(c.reason||'Closed')}</span><button class="icb" aria-label="Remove closure" onclick="D.closures.splice(${i},1);mark();re()"><span class="ms">delete</span></button></div>`).join(''):'<p class="sub2" style="margin:0 0 12px">No closures planned.</p>'}
    <div class="g3" style="grid-template-columns:160px 1fr auto;align-items:end;margin-top:8px">${fld('Date',`<input class="inp" type="date" id="clD">`)}${fld('Reason (optional)',`<input class="inp" id="clR" placeholder="e.g. Staff holiday">`)}<button class="btn btn-sec" onclick="addClosure()">Add</button></div>
  </div></section>`}; };
const mins=t=>{ const [h,m]=t.split(':').map(Number); return h*60+m; };
function dayOpen(i,on){ const d=D.hours[i]; d.open=on; if(on&&!d.s.length) d.s=[['12:00','23:00']]; mark(); re(); }
function copyDay(i){ const src=D.hours[i]; D.hours.forEach((d,j)=>{ if(j!==i){ d.open=true; d.s=cp(src.s); } }); mark(); re(); toast(`${DAYS[i]}'s hours copied to every day`); }
function hoursTpl(){ D.hours=DAYS.map(()=>({open:true,s:[['12:00','23:00']]})); mark(); re(); }
function addClosure(){ const d=$('#clD').value; if(!d) return err('Pick a date for the closure.'); if(D.closures.some(c=>c.date===d)) return err('That date is already in the list.'); D.closures.push({date:d,reason:$('#clR').value.trim()}); D.closures.sort((a,b)=>a.date.localeCompare(b.date)); mark(); re(); }
SAVE.hours=()=>{ const p=curP();
  for(const [i,d] of D.hours.entries()){ if(!d.open) continue; for(const [f,t] of d.s){ if(f===t) return err(`${DAYS[i]}: opening and closing time are the same.`); }
    const iv=d.s.map(([f,t])=>{ const a=mins(f); let b=mins(t); if(b<=a) b+=1440; return [a,b]; }).sort((x,y)=>x[0]-y[0]);
    for(let k=1;k<iv.length;k++) if(iv[k][0]<iv[k-1][1]) return err(`${DAYS[i]}: split hours overlap.`); }
  if(!D.hours.some(d=>d.open)) return err('Open at least one day, or de-activate the partner instead.');
  const m=M(p); m.hours=D.hours; m.closures=D.closures; logIt(p,`Opening hours updated by ${who}`); done(p,'Opening hours saved','hours'); };

/* ---------- 3. Delivery charges ---------- */
VIEW.delivery=p=>{ const m=M(p); if(!D) D={bands:cp(m.bands),min:m.delMin,free:m.freeOver,eta:m.eta};
  const last=D.bands.length?D.bands[D.bands.length-1].to:0;
  return {foot:foot('Save charges'),body:`
  ${!p.svc.delivery?`<div class="note"><span class="ms">info</span><div>Delivery is <b>off</b> for this partner, so customers won't see these charges. <button class="linkb" onclick="setSvc(${p.id},'delivery',true);S.mg='delivery';re()">Turn delivery on</button></div></div>`:''}
  <section class="sec"><div class="sec-h"><span class="ms">radar</span>Charge by distance</div><div class="sec-b">
    ${D.bands.length?`<table class="mini bands"><thead><tr><th>From</th><th>Up to (miles)</th><th>Delivery fee (£)</th><th></th></tr></thead><tbody>${D.bands.map((b,i)=>`<tr><td class="dimtxt">${i?D.bands[i-1].to:0} mi</td><td><input class="inp" type="number" step="0.5" min="0.5" value="${b.to}" aria-label="Band ${i+1} up to miles" onchange="D.bands[${i}].to=+this.value;mark();re()"></td><td><input class="inp" type="number" step="0.1" min="0" value="${(+b.fee).toFixed(2)}" aria-label="Band ${i+1} fee" oninput="D.bands[${i}].fee=+this.value;mark()"></td><td><button class="icb" aria-label="Remove band" onclick="D.bands.splice(${i},1);mark();re()"><span class="ms">delete</span></button></td></tr>`).join('')}</tbody></table>`
      :`<p class="sub2" style="white-space:normal;margin:0 0 10px">No distance bands yet. <button class="linkb" onclick="D.bands=[{to:2,fee:1.5},{to:4,fee:2.5},{to:6,fee:3.5}];mark();re()">Use standard bands (0–2, 2–4, 4–6 miles)</button></p>`}
    <button class="linkb" style="margin-top:10px" onclick="D.bands.push({to:(D.bands.length?D.bands[D.bands.length-1].to:0)+2,fee:D.bands.length?+D.bands[D.bands.length-1].fee+1:2});mark();re()"><span class="ms">add</span>Add distance band</button>
    ${D.bands.length?`<div class="preview"><span class="ms">map</span><span>Customers up to <b>${last} miles</b> away can order delivery. Further away, only collection is offered.</span></div>`:''}
  </div></section>
  <div class="note hide" id="mgErr"></div>
  <section class="sec"><div class="sec-h"><span class="ms">rule</span>Delivery rules</div><div class="sec-b"><div class="g3">
    ${fld('Minimum order for delivery (£)',`<input class="inp" type="number" min="0" step="0.5" value="${D.min}" oninput="D.min=+this.value;mark()">`)}
    ${fld('Free delivery over (£)',`<input class="inp" type="number" min="0" step="1" value="${D.free}" placeholder="Not offered" oninput="D.free=this.value;mark()">`,'Optional')}
    ${fld('Estimated delivery time (min)',`<input class="inp" type="number" min="10" step="5" value="${D.eta}" oninput="D.eta=+this.value;mark()">`)}
  </div></div></section>`}; };
SAVE.delivery=()=>{ const p=curP(); if(!D.bands.length) return err('Add at least one distance band.');
  for(let i=0;i<D.bands.length;i++){ const b=D.bands[i]; if(!(b.to>0)) return err(`Band ${i+1}: distance must be more than 0.`); if(i&&b.to<=D.bands[i-1].to) return err(`Band ${i+1}: must reach further than ${D.bands[i-1].to} miles.`); if(!(b.fee>=0)) return err(`Band ${i+1}: fee can't be empty or negative.`); }
  if(D.free!==''&&+D.free<=D.min) return err('"Free delivery over" must be higher than the minimum order.');
  const m=M(p); Object.assign(m,{bands:D.bands,delMin:D.min,freeOver:D.free,eta:D.eta}); p.deliveryFee=D.bands[0].fee; p.minOrder=D.min;
  logIt(p,`Delivery charges updated by ${who}`); done(p,'Delivery charges saved','delivery'); };

/* ---------- 4. Menu items ---------- */
VIEW.menu=p=>{ const m=M(p); const q=(ui.q||'').toLowerCase(), cat=ui.cat||'all';
  const all=m.menu.flatMap(c=>c.items), sold=all.filter(i=>!i.avail).length;
  if(!m.menu.length&&!ui.add) return {body:empty('menu_book','No menu yet','Add the first item, or import the partner\'s menu from a spreadsheet.',`<div style="display:flex;gap:8px;justify-content:center"><button class="btn btn-primary" onclick="ui.add=1;re()"><span class="ms">add</span>Add first item</button><button class="btn btn-sec2" onclick="toast('Import from CSV is a demo in this prototype')"><span class="ms">upload_file</span>Import CSV</button></div>`)};
  const cats=m.menu.filter(c=>cat==='all'||c.name===cat);
  return {body:`
  <div class="mtool"><div class="search" style="flex:1"><span class="ms">search</span><input id="mq" placeholder="Search items" value="${esc(ui.q||'')}" oninput="ui.q=this.value;re();const e=$('#mq');e.focus();e.setSelectionRange(e.value.length,e.value.length)"></div><button class="btn btn-primary" onclick="ui.add=1;re()"><span class="ms">add</span>Add item</button></div>
  <div class="chips"><button class="${cat==='all'?'sel':''}" onclick="ui.cat='all';re()">All <span>${all.length}</span></button>${m.menu.map(c=>`<button class="${cat===c.name?'sel':''}" onclick="ui.cat='${esc(c.name)}';re()">${esc(c.name)} <span>${c.items.length}</span></button>`).join('')}</div>
  ${sold?`<div class="note"><span class="ms">block</span><div><b>${sold} item${sold>1?'s':''} sold out.</b> Customers see them greyed out. <button class="linkb" onclick="restockAll()">Make all available</button></div></div>`:''}
  ${ui.add?`<section class="sec addf"><div class="sec-h"><span class="ms">add_circle</span>New item</div><div class="sec-b"><div class="g3" style="grid-template-columns:1.6fr 1fr .8fr">
    ${fld('Item name',`<input class="inp" id="niN" placeholder="e.g. Chicken Biryani">`)}${fld('Category',`<select class="inp" id="niC" onchange="$('#niCN').classList.toggle('hide',this.value!=='__new');if(this.value==='__new')$('#niCN').focus()">${m.menu.map(c=>`<option>${esc(c.name)}</option>`).join('')}<option value="__new" ${m.menu.length?'':'selected'}>+ New category…</option></select><input class="inp ${m.menu.length?'hide':''}" id="niCN" placeholder="Category name" style="margin-top:6px">`)}${fld('Price (£)',`<input class="inp" id="niP" type="number" step="0.1" min="0" placeholder="0.00">`)}</div>
    <div class="note hide" id="mgErr" style="margin-top:12px"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn btn-sm btn-sec2" onclick="ui.add=0;re()">Cancel</button><button class="btn btn-sm btn-primary" onclick="addItem()">Add to menu</button></div></div></section>`:''}
  ${cats.map(c=>{ const items=c.items.filter(i=>!q||i.name.toLowerCase().includes(q)); if(!items.length) return '';
    return `<section class="sec"><div class="sec-h">${esc(c.name)}<span class="grow"></span><span class="sub2" style="margin:0;font-weight:400">${c.items.length} items</span></div><div>${items.map(it=>`<div class="item ${it.avail?'':'so'}">
      <div class="grow"><div class="nm">${esc(it.name)}</div>${it.avail?'':'<span class="tag err plain" style="margin-top:4px">Sold out</span>'}</div>
      ${ui.ep===it.id?`<span class="pe">£<input class="inp" id="peI" type="number" step="0.1" min="0" value="${it.price.toFixed(2)}" onkeydown="if(event.key==='Enter')savePrice(${it.id});"><button class="icb ok" aria-label="Save price" onclick="savePrice(${it.id})"><span class="ms">check</span></button></span>`
        :`<button class="price" title="Edit price" onclick="ui.ep=${it.id};re();$('#peI').select()">${money(it.price)}<span class="ms">edit</span></button>`}
      <label class="av"><input type="checkbox" class="sw" ${it.avail?'checked':''} onchange="setAvail(${it.id},this.checked)" aria-label="${esc(it.name)} available"><span>${it.avail?'Available':'Sold out'}</span></label>
      <button class="icb" aria-label="Delete ${esc(it.name)}" onclick="delItem(${it.id})"><span class="ms">delete</span></button></div>`).join('')}</div></section>`; }).join('')||'<p class="sub2" style="text-align:center;padding:24px">No items match.</p>'}`}; };
const findItem=(p,id)=>{ for(const c of M(p).menu){ const i=c.items.findIndex(x=>x.id===id); if(i>-1) return [c,i,c.items[i]]; } };
function setAvail(id,on){ const p=curP(), [,,it]=findItem(p,id); it.avail=on; logIt(p,`<b>${esc(it.name)}</b> marked ${on?'available':'sold out'}`); re(); toast(`${it.name} ${on?'is available again':'marked sold out'}`,()=>{ it.avail=!on; p.log.pop(); re(); }); }
function restockAll(){ const p=curP(); const l=M(p).menu.flatMap(c=>c.items).filter(i=>!i.avail); l.forEach(i=>i.avail=true); re(); toast(`${l.length} items available again`,()=>{ l.forEach(i=>i.avail=false); re(); }); }
function savePrice(id){ const p=curP(), [,,it]=findItem(p,id), v=+$('#peI').value; if(!(v>0)) { toast('Price must be more than £0'); return; } const old=it.price; it.price=+v.toFixed(2); ui.ep=0; logIt(p,`<b>${esc(it.name)}</b> price ${money(old)} → ${money(it.price)}`); re(); toast(`${it.name}: ${money(old)} → ${money(it.price)}`,()=>{ it.price=old; re(); }); }
function delItem(id){ const p=curP(), [c,i,it]=findItem(p,id); c.items.splice(i,1); re(); toast(`${it.name} deleted`,()=>{ c.items.splice(i,0,it); re(); }); }
function addItem(){ const p=curP(), m=M(p), n=$('#niN').value.trim(), pr=+$('#niP').value; let cat=$('#niC')?$('#niC').value:'__new';
  if(!n) return err('Enter an item name.'); if(!(pr>0)) return err('Enter a price above £0.');
  if(m.menu.flatMap(c=>c.items).some(i=>i.name.toLowerCase()===n.toLowerCase())) return err(`"${esc(n)}" is already on the menu.`);
  if(cat==='__new'){ cat=$('#niCN').value.trim(); if(!cat) return err('Enter a name for the new category.'); if(!m.menu.find(c=>c.name.toLowerCase()===cat.toLowerCase())) m.menu.push({name:cat,items:[]}); else cat=m.menu.find(c=>c.name.toLowerCase()===cat.toLowerCase()).name; }
  const id=Math.max(0,...m.menu.flatMap(c=>c.items.map(i=>i.id)))+1; m.menu.find(c=>c.name===cat).items.push({id,name:n,price:+pr.toFixed(2),avail:true}); ui.add=0;
  logIt(p,`<b>${esc(n)}</b> added to ${esc(cat)}`); if(!p.steps.menu){ p.steps.menu=true; logIt(p,'Checklist: <b>Menu &amp; items added</b> done'); render(); } re(); toast(`${n} added to ${cat}`); }

/* ---------- 5. Add-on groups ---------- */
VIEW.addons=p=>{ const m=M(p); if(!D) D={g:cp(m.addons)}; const ed=ui.eg;
  if(!D.g.length&&ed==null) return {body:empty('playlist_add','No add-on groups','Add-on groups are choices customers make on an item, such as size, spice level or extra toppings.',`<button class="btn btn-primary" onclick="newGroup()"><span class="ms">add</span>New add-on group</button>`)};
  return {foot:foot('Save add-ons'),body:`
  <div style="display:flex;justify-content:space-between;align-items:center"><span class="sub2" style="margin:0">${D.g.length} groups · shown to customers when they add an item</span><button class="btn btn-sm btn-sec" onclick="newGroup()"><span class="ms">add</span>New group</button></div>
  <div class="note hide" id="mgErr"></div>
  ${D.g.map((g,i)=>ed===i?`<section class="sec edit"><div class="sec-h"><span class="ms">edit</span>${g.name?esc(g.name):'New group'}</div><div class="sec-b">
      <div class="g3" style="grid-template-columns:1.6fr .6fr .6fr">${fld('Group name',`<input class="inp" value="${esc(g.name)}" placeholder="e.g. Choose your sauce" oninput="D.g[${i}].name=this.value;mark()">`)}${fld('Min choices',`<input class="inp" type="number" min="0" value="${g.min}" oninput="D.g[${i}].min=+this.value;D.g[${i}].req=+this.value>0;mark()">`)}${fld('Max choices',`<input class="inp" type="number" min="1" value="${g.max}" oninput="D.g[${i}].max=+this.value;mark()">`)}</div>
      <p class="sub2" style="white-space:normal;margin:8px 0 14px">${g.min>0?`Required: customers must pick at least ${g.min}.`:'Optional: customers can skip this.'}</p>
      <label class="lbl12">Options</label>${g.opts.map(([n,pr],j)=>`<div class="opt-row"><input class="inp" value="${esc(n)}" placeholder="Option name" aria-label="Option name" oninput="D.g[${i}].opts[${j}][0]=this.value;mark()"><span class="pfx">+£</span><input class="inp" type="number" step="0.1" min="0" value="${(+pr).toFixed(2)}" aria-label="Extra price" oninput="D.g[${i}].opts[${j}][1]=+this.value;mark()"><button class="icb" aria-label="Remove option" onclick="D.g[${i}].opts.splice(${j},1);mark();re()"><span class="ms">close</span></button></div>`).join('')}
      <button class="linkb" onclick="D.g[${i}].opts.push(['',0]);mark();re()"><span class="ms">add</span>Add option</button>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn btn-sm btn-sec2" onclick="ui.eg=null;re()">Done</button></div></div></section>`
    :`<section class="sec"><div class="sec-h">${esc(g.name)||'<i class="dimtxt">Untitled</i>'}<span class="tag ${g.min>0?'proc':'grey'} plain" style="margin-left:6px">${g.min>0?'Required':'Optional'}</span><span class="grow"></span><span class="sub2" style="margin:0;font-weight:400">${g.max===1?'Pick 1':`Pick ${g.min}–${g.max}`} · used by ${g.items} items</span>
      <button class="icb" aria-label="Edit ${esc(g.name)}" onclick="ui.eg=${i};re()"><span class="ms">edit</span></button><button class="icb" aria-label="Delete ${esc(g.name)}" onclick="delGroup(${i})"><span class="ms">delete</span></button></div>
      <div class="sec-b optl">${g.opts.map(([n,pr])=>`<span>${esc(n)}${pr?` <b>+${money(pr)}</b>`:''}</span>`).join('')}</div></section>`).join('')}`}; };
function newGroup(){ if(!D) D={g:cp(M(curP()).addons)}; D.g.unshift({name:'',req:false,min:0,max:1,opts:[['',0],['',0]],items:0}); ui.eg=0; mark(); re(); }
function delGroup(i){ const g=D.g[i]; pend=()=>{ D.g.splice(i,1); mark(); closeModal(); re(); };
  if(!g.items) return pend();
  modal(`<div class="mdl-h"><h3>Delete "${esc(g.name)}"?</h3></div><div class="mdl-b">It's used by <b>${g.items} menu items</b>. Customers will no longer be asked this choice on those items.</div><div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Cancel</button><button class="btn btn-danger" onclick="pend()">Delete group</button></div>`); }
SAVE.addons=()=>{ const p=curP(); for(const g of D.g){ if(!g.name.trim()) return err('Every group needs a name.'); const o=g.opts.filter(x=>x[0].trim()); if(!o.length) return err(`"${esc(g.name)}" needs at least one option.`);
    if(g.max<1||g.min>g.max) return err(`"${esc(g.name)}": max choices must be at least 1 and not below min.`); if(g.max>o.length) return err(`"${esc(g.name)}": max choices (${g.max}) is more than the ${o.length} options.`); g.opts=o; }
  M(p).addons=D.g; ui.eg=null; logIt(p,`Add-on groups updated by ${who}`); done(p,'Add-on groups saved'); };

/* ---------- 6. Banking details ---------- */
VIEW.bank=p=>{ const b=M(p).bank;
  if(ui.bedit){ if(!D) D={name:b?b.name:'',acc:'',sort:'',ok:false};
    return {foot:foot(b?'Update bank details':'Save bank details'),body:`
    ${b?`<div class="note"><span class="ms">shield</span><div>Changing bank details redirects the partner's payouts. Confirm the new details with the owner by phone before saving.</div></div>`:''}
    <section class="sec"><div class="sec-h"><span class="ms">account_balance</span>${b?'New bank details':'Bank details'}</div><div class="sec-b"><div class="g3" style="grid-template-columns:1fr 1fr">
      <div style="grid-column:1/-1">${fld('Account holder name',`<input class="inp" value="${esc(D.name)}" autocomplete="off" oninput="D.name=this.value;mark()">`)}</div>
      ${fld('Account number',`<input class="inp" inputmode="numeric" maxlength="8" placeholder="8 digits" value="${D.acc}" autocomplete="off" oninput="this.value=this.value.replace(/\\D/g,'');D.acc=this.value;mark()">`)}
      ${fld('Sort code',`<input class="inp" inputmode="numeric" maxlength="8" placeholder="00-00-00" value="${D.sort}" autocomplete="off" oninput="let v=this.value.replace(/\\D/g,'').slice(0,6);this.value=v.replace(/(\\d{2})(?=\\d)/g,'$1-');D.sort=this.value;mark()">`)}
    </div>
    <label class="swrow" style="margin-top:16px;align-items:flex-start"><input type="checkbox" ${D.ok?'checked':''} style="accent-color:var(--orange);width:16px;height:16px;margin:2px 0 0" onchange="D.ok=this.checked;mark()"><span class="tx">I confirmed these details with the partner (${esc(M(p).users[0].name)}) by phone</span></label>
    <div class="note hide" id="mgErr" style="margin-top:12px"></div></div></section>`}; }
  if(!b) return {body:empty('account_balance','No bank details','Payouts can\'t be sent until bank details are added.',`<button class="btn btn-primary" onclick="ui.bedit=1;re()"><span class="ms">add</span>Add bank details</button>`)};
  const sh=ui.show;
  return {body:`<section class="sec"><div class="sec-h"><span class="ms">account_balance</span>Payout account<span class="grow"></span><button class="btn btn-sm btn-sec" onclick="ui.bedit=1;re()"><span class="ms">edit</span>Change</button></div><div class="sec-b"><div class="kgrid">
    <div class="kv" style="grid-column:1/-1"><span class="k">Account holder</span><span class="v">${esc(b.name)}</span></div>
    <div class="kv"><span class="k">Account number</span><span class="v mono">${sh?b.acc:'•••• '+b.acc.slice(-4)}</span></div>
    <div class="kv"><span class="k">Sort code</span><span class="v mono">${sh?b.sort:'••-••-'+b.sort.slice(-2)}</span></div>
    <div class="kv"><span class="k">&nbsp;</span><button class="linkb" onclick="ui.show=!ui.show;re()"><span class="ms">${sh?'visibility_off':'visibility'}</span>${sh?'Hide':'Show'} full details</button></div>
  </div><p class="sub2" style="margin-top:14px">Last changed ${fmtDate(b.changed)} by ${esc(b.by)}</p></div></section>`}; };
SAVE.bank=()=>{ const p=curP(), m=M(p);
  if(!D.name.trim()) return err('Enter the account holder name.'); if(!/^\d{8}$/.test(D.acc)) return err('Account number must be 8 digits.'); if(!/^\d{2}-\d{2}-\d{2}$/.test(D.sort)) return err('Sort code must be 6 digits, like 20-00-00.');
  if(!D.ok) return err('Tick the box to confirm you checked the details with the partner.');
  if(m.bank&&m.bank.acc===D.acc&&m.bank.sort===D.sort) return err('These are the same as the current details.');
  const go=()=>{ const had=!!m.bank; m.bank={name:D.name.trim(),acc:D.acc,sort:D.sort,changed:Date.now(),by:'Steve Harrington'}; closeModal(); ui.bedit=0; logIt(p,`Bank details ${had?'changed':'added'} (account ending ${D.acc.slice(-4)}) by ${who}`); done(p,had?'Bank details updated · the partner has been emailed':'Bank details added','bank'); };
  if(!m.bank) return go(); pend=go;
  modal(`<div class="mdl-h"><h3>Change payout account?</h3></div><div class="mdl-b"><div>Future payouts to <b>${esc(p.name)}</b> will go to the account ending <b>${D.acc.slice(-4)}</b> (sort code ${D.sort}) instead of the account ending ${m.bank.acc.slice(-4)}.</div><div class="sub2" style="white-space:normal">The partner owner is emailed about this change.</div></div>
  <div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="pend()">Change account</button></div>`); };

/* ---------- 7. Partner users ---------- */
VIEW.users=p=>{ const us=M(p).users;
  return {body:`
  <div style="display:flex;justify-content:space-between;align-items:center"><span class="sub2" style="margin:0">People who can sign in to the partner app for ${esc(p.name)}</span>${ui.inv?'':`<button class="btn btn-sm btn-primary" onclick="ui.inv=1;re();$('#ivE').focus()"><span class="ms">person_add</span>Invite user</button>`}</div>
  ${ui.inv?`<section class="sec addf"><div class="sec-h"><span class="ms">person_add</span>Invite user</div><div class="sec-b"><div class="g3" style="grid-template-columns:1fr 1.3fr .8fr">
    ${fld('Name',`<input class="inp" id="ivN" placeholder="Full name">`)}${fld('Email',`<input class="inp" id="ivE" type="email" placeholder="name@example.com">`)}${fld('Role',`<select class="inp" id="ivR"><option>Manager</option><option selected>Staff</option></select>`)}</div>
    <p class="sub2" style="white-space:normal;margin-top:8px"><b>Manager:</b> menu, hours, offers and orders. <b>Staff:</b> orders only.</p>
    <div class="note hide" id="mgErr" style="margin-top:12px"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn btn-sm btn-sec2" onclick="ui.inv=0;re()">Cancel</button><button class="btn btn-sm btn-primary" onclick="invite()"><span class="ms">send</span>Send invite</button></div></div></section>`:''}
  <section class="sec"><div>${us.map((u,i)=>`<div class="urow"><span class="pav" style="background:${COLORS[(i+p.id)%COLORS.length]};width:36px;height:36px;font-size:13px">${initials(u.name)}</span>
    <div class="grow" style="min-width:0"><div class="nm">${esc(u.name)}</div><div class="sub2">${esc(u.email)}</div></div>
    <span class="ttag ${u.role==='Owner'?'orange':u.role==='Manager'?'blue':'green'}">${u.role}</span>
    <span class="ust">${u.status==='invited'?`<span class="tag warn">Invite sent</span>`:`<span class="sub2">${u.last?'Active '+ago(u.last):'Never signed in'}</span>`}</span>
    <div class="fchip"><button class="icb" aria-label="Actions for ${esc(u.name)}" onclick="event.stopPropagation();toggleMenu(this)"><span class="ms">more_vert</span></button><div class="menu right">
      ${u.status==='invited'?`<button class="opt" onclick="closeMenus();toast('Invite sent again to ${esc(u.email)}')"><span class="ms sm">forward_to_inbox</span>Resend invite</button>`:`<button class="opt" onclick="closeMenus();toast('Password reset link sent to ${esc(u.email)}')"><span class="ms sm">lock_reset</span>Send password reset</button>`}
      ${u.role!=='Owner'?['Manager','Staff'].filter(r=>r!==u.role).map(r=>`<button class="opt" onclick="closeMenus();setRole(${i},'${r}')"><span class="ms sm">badge</span>Make ${r}</button>`).join(''):''}
      <div class="sep"></div>${u.role==='Owner'?`<button class="opt" disabled style="opacity:.5;cursor:not-allowed" title="Every partner needs an Owner"><span class="ms sm">person_remove</span>Owner can't be removed</button>`:`<button class="opt" style="color:var(--red)" onclick="closeMenus();rmUser(${i})"><span class="ms sm">person_remove</span>Remove access</button>`}
    </div></div></div>`).join('')}</div></section>`}; };
function invite(){ const p=curP(), us=M(p).users, n=$('#ivN').value.trim(), e=$('#ivE').value.trim(), r=$('#ivR').value;
  if(!n) return err('Enter a name.'); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return err('Enter a valid email address.'); if(us.some(u=>u.email.toLowerCase()===e.toLowerCase())) return err('This email already has access.');
  us.push({name:n,email:e,role:r,status:'invited',last:null}); ui.inv=0; logIt(p,`<b>${esc(n)}</b> invited as ${r} by ${who}`); re(); toast(`Invite sent to ${e}`); }
function setRole(i,r){ const p=curP(), u=M(p).users[i], old=u.role; u.role=r; logIt(p,`<b>${esc(u.name)}</b> is now ${r}`); re(); toast(`${u.name} is now ${r}`,()=>{ u.role=old; re(); }); }
function rmUser(i){ const p=curP(), u=M(p).users[i]; pend=()=>{ M(p).users.splice(i,1); closeModal(); logIt(p,`<b>${esc(u.name)}</b>'s access removed by ${who}`); re(); toast(`${u.name} can no longer sign in`); };
  modal(`<div class="mdl-h"><h3>Remove ${esc(u.name)}?</h3></div><div class="mdl-b">They'll be signed out of the partner app and can't sign in again unless invited.</div><div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Cancel</button><button class="btn btn-danger" onclick="pend()">Remove access</button></div>`); }

/* ---------- 8. Reviews ---------- */
VIEW.reviews=p=>{ const rv=M(p).reviews;
  if(!rv.length) return {body:empty('reviews','No reviews yet','Reviews appear here once customers rate completed orders.')};
  const vis=rv.filter(r=>!r.hidden), avg=vis.reduce((a,r)=>a+r.stars,0)/(vis.length||1), f=ui.rf||'all';
  const FL=[['all','All',rv.length],['reply','Needs reply',rv.filter(r=>!r.reply&&!r.hidden).length],['low','1–2 stars',rv.filter(r=>r.stars<=2).length],['hidden','Hidden',rv.filter(r=>r.hidden).length]];
  const list=rv.filter(r=>f==='all'?true:f==='reply'?!r.reply&&!r.hidden:f==='low'?r.stars<=2:r.hidden);
  const stars=n=>`<span class="stars">${[1,2,3,4,5].map(i=>`<span class="ms ${i<=n?'fill on':''}">star</span>`).join('')}</span>`;
  return {body:`
  <section class="sec"><div class="sec-b rsum"><div class="big"><b>${avg.toFixed(1)}</b>${stars(Math.round(avg))}<span class="sub2">${vis.length} public reviews</span></div>
    <div class="bars">${[5,4,3,2,1].map(s=>{ const n=vis.filter(r=>r.stars===s).length; return `<div><span>${s}</span><span class="ms fill" style="font-size:14px;color:#f7b731">star</span><i><b style="width:${n/(vis.length||1)*100}%"></b></i><span class="dimtxt">${n}</span></div>`; }).join('')}</div></div></section>
  <div class="chips">${FL.map(([k,l,n])=>`<button class="${f===k?'sel':''}" onclick="ui.rf='${k}';re()">${l} <span>${n}</span></button>`).join('')}</div>
  ${list.map(r=>`<section class="sec rv ${r.hidden?'hid':''}"><div class="sec-b">
    <div class="rh">${stars(r.stars)}<b>${esc(r.who)}</b><span class="sub2" style="margin:0">${fmtDate(r.at)} · order #${r.order}</span><span class="grow"></span>${r.hidden?'<span class="tag grey">Hidden</span>':''}</div>
    <p>${esc(r.text)}</p>
    ${r.reply?`<div class="reply"><b>Reply from ${esc(p.name)}</b>${esc(r.reply)}</div>`:''}
    ${ui.rr===r.id?`<textarea class="inp" id="rrT" placeholder="Write a public reply…" maxlength="500"></textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="btn btn-sm btn-sec2" onclick="ui.rr=0;re()">Cancel</button><button class="btn btn-sm btn-primary" onclick="postReply(${r.id})">Post reply</button></div>`
      :`<div class="racts">${!r.reply&&!r.hidden?`<button class="linkb" onclick="ui.rr=${r.id};re();$('#rrT').focus()"><span class="ms">reply</span>Reply</button>`:''}<button class="linkb" onclick="${r.hidden?`unhide(${r.id})`:`hideRv(${r.id})`}"><span class="ms">${r.hidden?'visibility':'visibility_off'}</span>${r.hidden?'Show again':'Hide'}</button><a class="linkb" href="index.html#all" onclick="sessionStorage.setItem('dgPartner',${JSON.stringify(p.name).replace(/"/g,'&quot;')})"><span class="ms">receipt_long</span>View order</a></div>`}
  </div></section>`).join('')||'<p class="sub2" style="text-align:center;padding:24px">No reviews in this filter.</p>'}`}; };
const rvBy=id=>M(curP()).reviews.find(r=>r.id===id);
function postReply(id){ const t=$('#rrT').value.trim(); if(!t) return toast('Write a reply first'); const r=rvBy(id); r.reply=t; ui.rr=0; logIt(curP(),`Replied to ${esc(r.who)}'s review`); re(); toast('Reply posted'); }
function hideRv(id){ const r=rvBy(id); pend=()=>{ const why=$('input[name=hr]:checked'); if(!why){ $('#hrErr').classList.add('show'); return; } r.hidden=true; r.why=why.value; closeModal(); logIt(curP(),`Review by ${esc(r.who)} hidden — ${why.value}`); re(); toast('Review hidden from customers',()=>{ r.hidden=false; re(); }); };
  modal(`<div class="mdl-h"><h3>Hide this review?</h3></div><div class="mdl-b"><div>Hidden reviews aren't shown to customers and don't count towards the rating.</div><div class="radios">${['Offensive or abusive language','Not about this restaurant','Spam or fake','Contains personal information'].map(x=>`<label class="rad"><input type="radio" name="hr" value="${x}">${x}</label>`).join('')}</div><div class="err-t" id="hrErr">Choose a reason.</div></div>
  <div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="pend()">Hide review</button></div>`); }
function unhide(id){ const r=rvBy(id); r.hidden=false; re(); toast('Review visible again'); }

/* ---------- 9. Branding & banners ---------- */
VIEW.brand=p=>{ const m=M(p); if(!D) D=cp(m.brand); const bt=ui.bt||'home', list=D.banners[bt];
  return {foot:foot('Save branding'),body:`
  <section class="sec"><div class="sec-h"><span class="ms">storefront</span>Restaurant logo</div><div class="sec-b"><div class="logo-row">
    <div class="logo-pv">${D.logo?`<img src="${D.logo}" alt="Logo">`:`<span class="pav" style="background:${color(p)};width:96px;height:96px;font-size:30px;border-radius:12px">${initials(p.name)}</span>`}</div>
    <div><p style="margin:0 0 4px;color:var(--ink)">${D.logo?'Custom logo':'No logo uploaded, initials are shown'}</p><p class="sub2" style="white-space:normal;margin:0 0 12px">Square image, PNG or JPG up to 10MB</p>
    <label class="btn btn-sm btn-sec"><span class="ms">upload</span>${D.logo?'Replace':'Upload'} logo<input type="file" accept="image/png,image/jpeg" hidden onchange="upLogo(this)"></label>${D.logo?` <button class="btn btn-sm btn-link" onclick="D.logo=null;mark();re()">Remove</button>`:''}</div></div></div></section>
  <section class="sec"><div class="sec-h"><span class="ms">photo_library</span>Banners</div><div class="sec-b">
    <div class="btabs">${[['home','Home'],['menu','Menu'],['offer','Offer']].map(([k,l])=>`<button class="${bt===k?'sel':''}" onclick="ui.bt='${k}';re()">${l} banners <span>${D.banners[k].length}</span></button>`).join('')}</div>
    <div class="bgrid">${list.map((b,i)=>`<div class="bn"><img src="${b.src}" alt="">${i===0?'<span class="first">Shown first</span>':`<span class="num">${i+1}</span>`}
      <div class="bctl"><button aria-label="Move left" ${i===0?'disabled':''} onclick="mvB(${i},-1)"><span class="ms">chevron_left</span></button><button aria-label="Move right" ${i===list.length-1?'disabled':''} onclick="mvB(${i},1)"><span class="ms">chevron_right</span></button><span class="grow"></span><button aria-label="Delete banner" onclick="rmB(${i})"><span class="ms">delete</span></button></div></div>`).join('')}
      <label class="bn up"><span class="ms">add_photo_alternate</span><b>Upload banner</b><span>PNG, JPG up to 10MB</span><input type="file" accept="image/png,image/jpeg" multiple hidden onchange="upB(this)"></label></div>
    <p class="sub2" style="white-space:normal;margin-top:10px">Use the arrows to change the order. The first banner is the one customers see first.</p>
  </div></section>
  <section class="sec"><div class="sec-h"><span class="ms">info</span>About Us</div><div class="sec-b"><textarea class="inp" rows="4" placeholder="A short story about the restaurant" oninput="D.about=this.value;mark();$('#abN').textContent=this.value.length" maxlength="600">${esc(D.about)}</textarea><span class="sub2" style="display:block;text-align:right"><span id="abN">${D.about.length}</span>/600</span></div></section>
  <div class="note hide" id="mgErr"></div>`}; };
function upLogo(inp){ const f=inp.files[0]; if(!f) return; if(f.size>10*1048576) return err('Logo is larger than 10MB.'); D.logo=URL.createObjectURL(f); mark(); re(); }
function upB(inp){ const bt=ui.bt||'home'; const fs=[...inp.files].filter(f=>f.size<=10*1048576); fs.forEach(f=>D.banners[bt].push({src:URL.createObjectURL(f),name:f.name})); if(fs.length<inp.files.length) toast('Files over 10MB were skipped'); mark(); re(); }
function mvB(i,d){ const l=D.banners[ui.bt||'home']; [l[i],l[i+d]]=[l[i+d],l[i]]; mark(); re(); }
function rmB(i){ const l=D.banners[ui.bt||'home'], b=l.splice(i,1)[0]; mark(); re(); toast('Banner removed',()=>{ l.splice(i,0,b); re(); }); }
SAVE.brand=()=>{ const p=curP(); M(p).brand=D; logIt(p,`Branding updated by ${who}`); done(p,'Branding saved','profile'); };

/* ---------- hooks into the existing page ---------- */
const _openP=openP; openP=function(id){ if(S.mg&&dirty&&S.open!==id) return guard(()=>{ S.mg=null; _openP(id); }); S.mg=null; _openP(id); };
const _closeP=closeP; closeP=function(){ guard(()=>{ S.mg=null; D=null; _closeP(); }); };
$('#scrim').onclick=()=>closeP();
function openManage(id,k){ openP(id); mg(k); }
document.addEventListener('keydown',e=>{ if(e.key!=='Escape'||!S.mg||$('#modal').classList.contains('show')) return;
  e.stopImmediatePropagation(); if($('.menu.show')) return closeMenus(); if(ui.ep){ ui.ep=0; return re(); } if(ui.rr){ ui.rr=0; return re(); } mgBack(); },true);
window.addEventListener('beforeunload',e=>{ if(dirty){ e.preventDefault(); e.returnValue=''; } });
