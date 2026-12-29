/* ================= View Partner popup → inline editing =================
   One section at a time switches from read-only to a form inside the popup.
   Pencil on a field = edit that section with the cursor already in that field.
   Save validates only that section; Cancel / Esc restores it. Leaving with
   unsaved changes (close, ‹ ›, another section, full form) asks first. */
let ed=null, E=null, E0='', edDirty=false;
const SECN={s1:'Restaurant Details',s2:'Contact Info',s3:'Business & Pricing',br:'Branding & Review'};
const FEES=[['deliveryCharge','Delivery Charge (£)'],['minCash','Minimum Cash Order (£)'],['minOrderFee','Minimum Order Fee (£)'],['minDeliveryFee','Minimum Delivery Fee (£)'],['serviceCharge','Service Charge (£)'],['carryBag','Carry Bag Fee (£)'],['onlineFee','Online Order Fee (£)']];
const BIZ=[['vat','VAT (%)','%'],['commission','Commission (%)','%'],['deviceCost','Device Cost (£)','£'],['installs','Installations Pending','n'],['minFee','Min Fee (£)','£']];
const RX={pc:/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i, tel:/^(\+44|0)\d{9,10}$/, mail:/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, web:/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i};
const curP=()=>P.find(x=>x.id===cur);

function toast(msg){ const el=document.createElement('div'); el.className='toast'; el.innerHTML=`<span class="ms fill">check_circle</span><span class="grow">${msg}</span>`; $('#toasts').appendChild(el); setTimeout(()=>el.remove(),3000); }
function ask(title,msg,yes,danger,fn,no='Cancel'){ $('#cfT').textContent=title; $('#cfM').innerHTML=msg; const y=$('#cfYes'); y.textContent=yes; y.className='btn '+(danger?'btn-danger':'btn-primary'); $('#cfNo').textContent=no;
  y.onclick=()=>{ $('#cf').classList.remove('show'); fn(); }; $('#cfNo').onclick=()=>$('#cf').classList.remove('show'); $('#cf').classList.add('show'); setTimeout(()=>$('#cfNo').focus(),20); }
function leaveOk(next){ if(!ed||!edDirty) return true;
  ask('Discard unsaved changes?',`Your changes to <b>${SECN[ed]}</b> haven't been saved.`,'Discard changes',true,()=>{ ed=null; E=null; edDirty=false; next?next():renderKeep(); },'Keep editing'); return false; }

/* ---------- field builders (edit mode) ---------- */
const inp=(k,l,o={})=>`<div class="f"><label class="l" for="e_${k}">${l}${o.req?'<span class="req">*</span>':''}</label>
  <input class="ei" id="e_${k}" value="${esc(E[k])}" ${o.type?`type="${o.type}"`:''} ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.attr||''} autocomplete="off" oninput="setE('${k}',this.value)"><span class="ferr" id="er_${k}"></span></div>`;
const area=(k,l,max)=>`<div class="f"><label class="l" for="e_${k}">${l}</label><textarea class="ei" id="e_${k}" maxlength="${max}" oninput="setE('${k}',this.value);this.nextElementSibling.textContent=this.value.length+'/${max}'">${esc(E[k])}</textarea><span class="sub2" style="text-align:right;font-size:12px;color:var(--ink-3)">${E[k].length}/${max}</span><span class="ferr" id="er_${k}"></span></div>`;
function setE(k,v){ E[k]=v; const i=$('#e_'+k); if(i) i.classList.remove('bad'); const r=$('#er_'+k); if(r) r.textContent=''; dirtyCheck(); }
function dirtyCheck(){ edDirty=JSON.stringify(E)!==E0; const d=$('#dirtyS'); if(d) d.innerHTML=edDirty?'<span class="dirtyd"></span>Unsaved changes':''; }
const editFoot=()=>`<div class="vs-f"><span class="grow" id="dirtyS">${edDirty?'<span class="dirtyd"></span>Unsaved changes':''}</span><button class="btn btn-sec2" onclick="cancelEdit()">Cancel</button><button class="btn btn-primary" onclick="saveEdit()" title="Save (⌘/Ctrl + Enter)"><span class="ms" style="font-size:20px">check</span>Save</button></div>`;
const editActs=()=>`<span class="eacts"><span class="unsaved" id="dirtyS">${edDirty?'<span class="dirtyd"></span>Unsaved changes':''}</span><button class="btn btn-sm btn-sec2" onclick="cancelEdit()">Cancel</button><button class="btn btn-sm btn-primary" onclick="saveEdit()" title="Save (⌘/Ctrl + Enter)"><span class="ms" style="font-size:18px">check</span>Save</button></span>`;
const ICON={s1:'storefront',s2:'call',s3:'payments'};
const head=(sec)=>{ const p=curP(), on=ed===sec;
  return `<div class="vs-h"><span class="hib"><span class="ms">${ICON[sec]}</span></span>${SECN[sec].replace('&','&amp;')}${sec==='s1'&&p.status==='active'?'<span class="open"><i></i>Open Now</span>':''}<span class="grow"></span>${on?'<span class="edtag">Editing</span>':`<button class="ebtn" onclick="startEdit('${sec}')" aria-label="Edit ${SECN[sec]}"><span class="ms">edit</span>Edit</button>`}</div>`; };
const cbView=p=>`<div class="cbl">${SVC.map(([k,i,l])=>`<span class="cbx ${p.svc[k]?'on':''}" role="img" aria-label="${l}: ${p.svc[k]?'yes':'no'}"><span class="bx">${p.svc[k]?'<span class="ms">check</span>':''}</span>${l}</span>`).join('')}</div>`;
const cbEdit=()=>`<div class="cbl" id="e_svc">${SVC.map(([k,i,l])=>`<button type="button" class="cbx ed ${E.svc[k]?'on':''}" role="checkbox" aria-checked="${!!E.svc[k]}" onclick="E.svc.${k}=E.svc.${k}?0:1;dirtyCheck();rerenderSec()"><span class="bx">${E.svc[k]?'<span class="ms">check</span>':''}</span>${l}</button>`).join('')}</div>`;

/* ---------- sections ---------- */
function secHTML(p,sec){ const h=secInner(p,sec); return ed===sec?h.replace(/<\/section>\s*$/,editFoot()+'</section>'):h; }
function secInner(p,sec){ const on=ed===sec, cls=`vs ${on?'editing':''}`;
  if(sec==='s1'){
    if(!on) return `<section class="${cls}" id="s1">${head('s1')}<div class="vs-b"><div class="kv2">
        ${F('Restaurant name',esc(p.name),'s1','name')}${F('Address',val(p.address),'s1','address')}
        ${F('Type / cuisine',esc(p.cuisine.join(', ')),'s1','cuisine')}${F('Postcode',val(p.postcode),'s1','postcode')}
        ${F('City',val(p.city),'s1','city')}${F('Website',p.url?`<a class="lnk" href="https://${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a><span class="ms" style="font-size:15px;color:var(--blue)">open_in_new</span>`:val(''),'s1','url')}
        ${F('Country',val(p.country),'s1','country')}${F('Status',`<span class="stag ${p.status}">${STATUS[p.status]}</span>`)}
      </div><div class="vs-sep"></div><p class="vs-sub" style="display:flex;align-items:center;gap:4px">Service Available<button class="pen" aria-label="Edit Service Available" title="Edit Service Available" onclick="startEdit('s1','svc')"><span class="ms">edit</span></button></p>
      ${cbView(p)}</div></section>`;
    return `<section class="${cls}" id="s1">${head('s1')}<div class="vs-b"><div class="kv2">
        ${inp('name','Restaurant Name',{req:1})}${inp('address','Address',{req:1})}
        <div class="f"><span class="l" id="lb_cuisine">Restaurant Type / Cuisine<span class="req">*</span></span>${cuisSel()}<span class="ferr" id="er_cuisine"></span></div>
        ${inp('postcode','Postcode',{req:1,ph:'e.g. G51 1BE',attr:'style="text-transform:uppercase"'})}
        ${sel('city','City',[...new Set([...CITIES,E.city].filter(Boolean))].sort(),{req:1})}${inp('url','Website URL',{ph:'beerandbatter.co.uk'})}
        ${sel('country','Country',['United Kingdom','Ireland'],{req:1})}
        <div class="f">${sel('status','Status',Object.keys(STATUS),{req:1,labels:STATUS,raw:1})}
          ${E.status!==p.status&&E.status==='active'?`<span class="hint ok"><span class="ms">info</span>On save you'll be asked to confirm. The restaurant becomes visible to customers.</span>`:''}
          ${E.status!==p.status&&p.status==='active'?`<span class="hint warn"><span class="ms">warning</span>Customers won't be able to order from this restaurant.</span>`:''}</div>
        ${E.status==='deactivated'&&p.status!=='deactivated'?`<div class="f" style="grid-column:2">${sel('reason','Reason for de-activating',['','Closed down','Contract ended','Moved to another platform','Unpaid invoices','Test account','Other'],{req:1,labels:{'':'Select a reason'}})}</div>`:''}
      </div><div class="vs-sep"></div><p class="vs-sub">Service Available<span style="color:var(--red)">*</span></p>
      ${cbEdit()}<span class="ferr" id="er_svc"></span>
      </div></section>`; }
  if(sec==='s2'){
    const bank=`${F('Bank Account Number',p.account?`<span class="mask">${revealed?esc(p.account):'•••• '+esc(p.account.slice(-4))}</span><button class="reveal" onclick="revealed=!revealed;renderKeep()"><span class="ms" style="font-size:16px">${revealed?'visibility_off':'visibility'}</span>${revealed?'Hide':'Show'}</button>`:val(''),'s2','account')}${F('Sort Code',p.sort?`<span class="mask">${revealed?esc(p.sort):'••-••-'+esc(p.sort.slice(-2))}</span>`:val(''),'s2','sort')}`;
    if(!on) return `<section class="${cls}" id="s2">${head('s2')}<div class="vs-b"><div class="kv2">
      ${F('Landline 1',tel(p.landline1),'s2','landline1')}${F('Landline 2',tel(p.landline2),'s2','landline2')}
      ${F('Mobile 1',tel(p.mobile1),'s2','mobile1')}${F('Mobile 2',tel(p.mobile2),'s2','mobile2')}
      ${F('Email 1',mail(p.email1),'s2','email1')}${F('Email 2',mail(p.email2),'s2','email2')}</div>
      <div class="vs-sep"></div><p class="vs-sub">Banking Details</p><div class="kv2">${bank}</div>
    </div></section>`;
    return `<section class="${cls}" id="s2">${head('s2')}<div class="vs-b"><div class="kv2">
      ${inp('landline1','Landline 1',{type:'tel',ph:'0141 496 0110'})}${inp('landline2','Landline 2',{type:'tel'})}
      ${inp('mobile1','Mobile 1',{type:'tel',ph:'07…'})}${inp('mobile2','Mobile 2',{type:'tel'})}
      ${inp('email1','Email 1',{req:1,type:'email'})}${inp('email2','Email 2',{type:'email'})}</div>
      <p class="sub2" style="white-space:normal;margin-top:10px;font-size:12px;color:var(--ink-3)">At least one phone number is needed so the restaurant can be reached about orders.</p>
      <div class="vs-sep"></div><p class="vs-sub">Banking Details</p>
      <div class="kv2">${inp('account','Bank Account Number',{ph:p.account?`•••• ${p.account.slice(-4)} · leave empty to keep`:'8 digits',attr:'inputmode="numeric" maxlength="8"'})}${inp('sort','Sort Code',{ph:p.sort?`••-••-${p.sort.slice(-2)} · leave empty to keep`:'00-00-00',attr:'inputmode="numeric" maxlength="8"'})}</div>
      ${p.account?'<p class="sub2" style="white-space:normal;margin-top:10px;font-size:12px;color:var(--ink-3)">New bank details redirect payouts. You\'ll be asked to confirm before they\'re saved.</p>':''}
      </div></section>`; }
  if(sec==='s3'){
    if(!on) return `<section class="${cls}" id="s3">${head('s3')}<div class="vs-b">
      <p class="vs-sub">Ordering &amp; Fee</p><div class="kv2">${FEES.map(([k,l])=>F(l,money(p.fees[k]),'s3',k)).join('')}</div>
      <div class="vs-sep"></div><p class="vs-sub">Business Settings</p><div class="kv2">${BIZ.map(([k,l,t])=>F(l,t==='%'?p.biz[k]+'%':t==='n'?p.biz[k]:money(p.biz[k]),'s3',k)).join('')}</div>
    </div></section>`;
    return `<section class="${cls}" id="s3">${head('s3')}<div class="vs-b">
      <p class="vs-sub">Ordering &amp; Fee</p><div class="kv2">${FEES.map(([k,l])=>inp(k,l,{type:'number',attr:'min="0" step="0.01"'})).join('')}</div>
      <div class="vs-sep"></div><p class="vs-sub">Business Settings</p><div class="kv2">${BIZ.map(([k,l,t])=>inp(k,l,{type:'number',attr:t==='n'?'min="0" step="1"':t==='%'?'min="0" max="100" step="0.5"':'min="0" step="0.01"'})).join('')}</div>
      </div></section>`; }
}
const CITIES=['Aberdeen','Ayrshire','Bradford','East Kilbride','Edinburgh','Falkirk','Glasgow','Motherwell','Paisley'];
const sel=(k,l,opts,o={})=>{ const f=`<label class="l" for="e_${k}">${l}${o.req?'<span class="req">*</span>':''}</label><select class="ei" id="e_${k}" onchange="setE('${k}',this.value);${k==='status'?'rerenderSec()':''}">${opts.map(v=>`<option value="${esc(v)}" ${E[k]===v?'selected':''}>${esc(o.labels&&o.labels[v]!=null?o.labels[v]:v)}</option>`).join('')}</select><span class="ferr" id="er_${k}"></span>`; return o.raw?f:`<div class="f">${f}</div>`; };
let cuisOpen=false, cuisQ='';
function cuisSel(){ const list=CUIS.filter(c=>c.toLowerCase().includes(cuisQ.toLowerCase()));
  return `<div class="msel ${cuisOpen?'open':''}" id="e_cuisine"><div class="mbox ${E.cuisine.length?'':'empty'}" tabindex="0" role="combobox" aria-expanded="${cuisOpen}" aria-labelledby="lb_cuisine" onclick="cuisToggle(event)" onkeydown="if(event.key==='Enter'||event.key===' '||event.key==='ArrowDown'){event.preventDefault();cuisToggle(event)}">
    ${E.cuisine.map((c,i)=>`<span class="ctag">${esc(c)}<button type="button" aria-label="Remove ${esc(c)}" onclick="event.stopPropagation();togCuis(E.cuisine[${i}])"><span class="ms">close</span></button></span>`).join('')||'<span class="ph">Select cuisines</span>'}
    <span class="ms caret">arrow_drop_down</span></div>
    ${cuisOpen?`<div class="mpop" onclick="event.stopPropagation()"><div class="msrch"><span class="ms">search</span><input id="cuisQ" placeholder="Search cuisines" value="${esc(cuisQ)}" oninput="cuisQ=this.value;rerenderSec();const i=$('#cuisQ');i.focus();i.setSelectionRange(i.value.length,i.value.length)" onkeydown="if(event.key==='Escape'){event.stopPropagation();cuisClose()}"></div>
      <div class="mlist" role="listbox" aria-multiselectable="true">${list.map(c=>`<button type="button" role="option" aria-selected="${E.cuisine.includes(c)}" class="${E.cuisine.includes(c)?'on':''}" onclick="togCuis(CUIS[${CUIS.indexOf(c)}],1)"><span class="bx">${E.cuisine.includes(c)?'<span class="ms">check</span>':''}</span>${esc(c)}</button>`).join('')||'<span class="none">No match</span>'}</div></div>`:''}</div>`; }
function cuisToggle(e){ e&&e.stopPropagation(); cuisOpen=!cuisOpen; cuisQ=''; rerenderSec(); if(cuisOpen) setTimeout(()=>$('#cuisQ')&&$('#cuisQ').focus(),10); }
function cuisClose(){ if(!cuisOpen) return; cuisOpen=false; cuisQ=''; rerenderSec(); const b=$('#e_cuisine .mbox'); b&&b.focus(); }
document.addEventListener('click',e=>{ if(cuisOpen&&!e.target.closest('.msel')) cuisClose(); });
function togCuis(c,keep){ const i=E.cuisine.indexOf(c); i>-1?E.cuisine.splice(i,1):E.cuisine.push(c); const er=$('#er_cuisine'); if(er) er.textContent=''; dirtyCheck(); rerenderSec(); if(keep&&cuisOpen){ const q=$('#cuisQ'); q&&q.focus(); } }
function rerenderSec(){ const ml=$('.mlist'), mt=ml&&!cuisQ?ml.scrollTop:0, st=scr().scrollTop, fid=document.activeElement&&document.activeElement.id; const el=$('#'+ed); if(el){ el.outerHTML=secHTML(curP(),ed); } scr().scrollTop=st; if(mt&&$('.mlist')) $('.mlist').scrollTop=mt; dirtyCheck(); if(fid&&fid!=='cuisQ'){ const f=document.getElementById(fid); f&&f.focus({preventScroll:true}); } }

/* ---------- Branding (drawer) ---------- */
function brandEditHTML(p){ const list=E.banners[btab];
  return `<div class="f"><span class="l">Restaurant Logo</span><div class="logo-box" style="flex-direction:column;gap:10px">${E.logoSrc?`<img src="${E.logoSrc}" alt="Logo" style="max-width:70%;max-height:90px">`:logo(90,8)}
      <span style="display:flex;gap:6px"><label class="btn btn-sm btn-sec"><span class="ms">upload</span>Replace<input type="file" accept="image/png,image/jpeg" hidden onchange="upLogo(this)"></label>${E.logoSrc?`<button class="btn btn-sm btn-sec2" onclick="E.logoSrc=null;dirtyCheck();renderDrawer()">Use original</button>`:''}</span></div><span class="ferr" id="er_logo"></span></div>
    <div class="f"><span class="l">Banners</span><div class="btabs">${[['home','Home'],['menu','Menu'],['offer','Offer']].map(([k,t])=>`<button class="${btab===k?'sel':''}" onclick="btab='${k}';renderDrawer()">${t} Banners<span class="n">${E.banners[k].length}</span></button>`).join('')}</div>
      <div class="thumbs">${list.map((src,i)=>`<div class="bedit" style="aspect-ratio:16/11;border-radius:6px;overflow:hidden"><img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">${i===0?'<span class="first" style="position:absolute;left:6px;top:6px;background:var(--orange);color:#fff;font-size:11px;padding:2px 6px;border-radius:4px">Shown first</span>':''}
        <button class="del" aria-label="Remove banner ${i+1}" onclick="E.banners['${btab}'].splice(${i},1);dirtyCheck();renderDrawer()"><span class="ms">close</span></button>
        ${i>0?`<button class="del" style="right:auto;left:6px;top:auto;bottom:6px" title="Show first" aria-label="Show banner ${i+1} first" onclick="const b=E.banners['${btab}'];b.unshift(b.splice(${i},1)[0]);dirtyCheck();renderDrawer()"><span class="ms">vertical_align_top</span></button>`:''}</div>`).join('')}
        <label class="up"><span class="ms">add_photo_alternate</span>Upload<span style="font-size:11px">PNG, JPG ≤ 10MB</span><input type="file" accept="image/png,image/jpeg" multiple hidden onchange="upBanner(this)"></label></div></div>
    ${area('about','About Us',600)}${area('contactUs','Contact Us',300)}
    ${inp('maps','Google Maps URL',{ph:'https://maps.app.goo.gl/…'})}`; }
function upLogo(i){ const f=i.files[0]; if(!f) return; if(f.size>10*1048576){ $('#er_logo').textContent='Logo is larger than 10MB.'; return; } E.logoSrc=URL.createObjectURL(f); dirtyCheck(); renderDrawer(); }
function upBanner(i){ const fs=[...i.files]; const ok=fs.filter(f=>f.size<=10*1048576); ok.forEach(f=>E.banners[btab].push(URL.createObjectURL(f))); if(ok.length<fs.length) toast('Files over 10MB were skipped'); dirtyCheck(); renderDrawer(); }

/* ---------- start / cancel / save ---------- */
function draft(p,sec){
  if(sec==='s1') return {name:p.name,address:p.address,cuisine:[...p.cuisine],postcode:p.postcode,city:p.city,url:p.url||'',country:p.country,status:p.status,reason:'',svc:{...p.svc}};
  if(sec==='s2') return {landline1:p.landline1,mobile1:p.mobile1,email1:p.email1,landline2:p.landline2,mobile2:p.mobile2,email2:p.email2,account:'',sort:''};
  if(sec==='s3') return Object.fromEntries([...FEES.map(([k])=>[k,String(p.fees[k])]),...BIZ.map(([k])=>[k,String(p.biz[k])])]);
  if(sec==='br'){ const src=p.bannerSrc||{}; return {about:p.about,contactUs:p.contactUs,maps:p.maps,logoSrc:p.logoSrc||null,banners:Object.fromEntries(['home','menu','offer'].map(k=>[k,src[k]?[...src[k]]:Array.from({length:p.banners[k]},()=>'assets/banner.jpg')]))}; }
}
function startEdit(sec,fk){ cuisOpen=false; cuisQ=''; if(ed===sec){ focusField(fk); return; }
  if(!leaveOk(()=>startEdit(sec,fk))) return;
  const p=curP(); ed=sec; E=draft(p,sec); E0=JSON.stringify(E); edDirty=false;
  if(sec==='br'){ if(!drOpen&&!wideNow()) setDrawer(true); renderKeep(); } else { renderKeep(); const b=scr(), t=topIn($('#'+sec),b); if(t<b.scrollTop||t>b.scrollTop+b.clientHeight-120) jump(sec); }
  focusField(fk); }
function focusField(fk){ setTimeout(()=>{ const el=(fk&&$('#e_'+fk))||$((ed==='br'?'#vdrb':'#'+ed)+' .ei, '+(ed==='br'?'#vdrb':'#'+ed)+' .pick button'); if(el){ (el.querySelector&&el.matches('.pick,.svcl')?el.querySelector('button'):el).focus({preventScroll:false}); if(el.select&&el.tagName==='INPUT') el.select(); } },40); }
function cancelEdit(){ if(cuisOpen){ cuisClose(); return; } const s=ed; if(!edDirty){ ed=null; E=null; renderKeep(); refocus(s); return; }
  ask('Discard unsaved changes?',`Your changes to <b>${SECN[ed]}</b> haven't been saved.`,'Discard changes',true,()=>{ ed=null; E=null; edDirty=false; renderKeep(); refocus(s); },'Keep editing'); }
function refocus(s){ setTimeout(()=>{ const b=s==='br'?$('.vdr-h .ebtn'):$(`#${s} .ebtn`); b&&b.focus({preventScroll:true}); },30); }

function validate(p){ const er={}, v=k=>String(E[k]??'').trim();
  if(ed==='s1'){ if(!v('name')) er.name='Enter the restaurant name.'; else if(P.some(x=>x.id!==p.id&&x.name.toLowerCase()===v('name').toLowerCase())) er.name='Another partner already uses this name.';
    if(!v('address')) er.address='Enter the address.'; if(!E.cuisine.length) er.cuisine='Pick at least one cuisine.';
    if(!v('postcode')) er.postcode='Enter the postcode.'; else if(!RX.pc.test(v('postcode'))) er.postcode='Enter a UK postcode, like G51 1BE.';
    if(!v('city')) er.city='Choose the city.'; if(E.status==='deactivated'&&p.status!=='deactivated'&&!v('reason')) er.reason='Choose why this partner is being de-activated.'; if(v('url')&&!RX.web.test(v('url'))) er.url='Enter a web address, like restaurant.co.uk.';
    if(!['delivery','collection','takeaway','dinein'].some(k=>E.svc[k])) er.svc='Turn on at least one of Delivery, Collection, Takeaway or Dine-In.'; }
  if(ed==='s2'){ ['landline1','mobile1','landline2','mobile2'].forEach(k=>{ if(v(k)&&!RX.tel.test(v(k).replace(/[\s-]/g,''))) er[k]='Enter a UK number, like 0141 496 0110.'; });
    if(!['landline1','mobile1','landline2','mobile2'].some(k=>v(k))) er.landline1='Add at least one phone number.';
    if(!v('email1')) er.email1='Enter an email address.'; ['email1','email2'].forEach(k=>{ if(v(k)&&!RX.mail.test(v(k))) er[k]='Enter a valid email address.'; });
    const a=v('account'), sc=v('sort').replace(/\D/g,'');
    if(a||sc){ if(!/^\d{8}$/.test(a)) er.account='Account number must be 8 digits.'; if(!/^\d{6}$/.test(sc)) er.sort='Sort code must be 6 digits.'; if(!p.account&&!a) er.account='Enter the account number too.'; } }
  if(ed==='s3'){ [...FEES,...BIZ].forEach(([k,l,t])=>{ const s=v(k), n=+s; if(s===''||isNaN(n)) er[k]='Enter a number.'; else if(n<0) er[k]='Can\'t be negative.'; else if(t==='%'&&n>100) er[k]='Must be 100% or less.'; else if(t==='n'&&!Number.isInteger(n)) er[k]='Whole number only.'; }); }
  if(ed==='br'){ if(v('maps')&&!/^https:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps|goo\.gl\/maps)/i.test(v('maps'))) er.maps='Paste a Google Maps link starting with https://maps.app.goo.gl/ or https://www.google.com/maps'; }
  return er; }
function saveEdit(){ const p=curP(); if(!ed) return; const er=validate(p), ks=Object.keys(er);
  ks.forEach(k=>{ const r=$('#er_'+k); if(r) r.textContent=er[k]; const i=$('#e_'+k); if(i&&i.classList.contains('ei')) i.classList.add('bad'); });
  if(ks.length){ const f=$('#e_'+ks[0]); if(f){ f.scrollIntoView({block:'center',behavior:'smooth'}); (f.matches('.pick,.svcl')?f.querySelector('button'):f).focus({preventScroll:true}); } return; }
  if(!edDirty){ const s=ed; ed=null; E=null; renderKeep(); refocus(s); return; }
  if(ed==='s1'&&E.status!==p.status){
    if(E.status==='active') return ask(`Make ${esc(E.name)} live?`,`The restaurant becomes visible to customers and can take orders straight away.`,'Make live',false,applyEdit);
    if(p.status==='active') return ask(`Take ${esc(p.name)} offline?`,`Status changes to <b>${STATUS[E.status]}</b>. Customers won't see the restaurant or be able to order${E.reason?` (reason: ${esc(E.reason)})`:''}.`,'Take offline',true,applyEdit); }
  if(ed==='s2'&&E.account&&p.account) return ask('Change payout account?',`Future payouts to <b>${esc(p.name)}</b> will go to the account ending <b>${E.account.slice(-4)}</b> instead of the account ending ${p.account.slice(-4)}. The partner owner is emailed about this change.`,'Change account',false,applyEdit);
  applyEdit(); }
function applyEdit(){ const p=curP(), s=ed, t=k=>String(E[k]??'').trim();
  if(s==='s1') Object.assign(p,{name:t('name'),address:t('address'),cuisine:[...E.cuisine],postcode:t('postcode').toUpperCase().replace(/^(.+?)\s*(\d[A-Z]{2})$/,'$1 $2'),city:t('city'),url:t('url').replace(/^https?:\/\//,'').replace(/\/$/,''),country:E.country,status:E.status,svc:{...E.svc}}); if(s==='s1'&&E.reason) p.deactReason=E.reason;
  if(s==='s1'){ const r=pt(p.rid||p.id); if(r){ r.c=[...p.cuisine]; renameRest(r,p.name); saveCuisines(); p.cuisine=[...r.c]; } else if(JSON.stringify(E.cuisine)!==JSON.stringify(JSON.parse(E0).cuisine)){ addRest({id:p.id,n:p.name,town:p.city,c:[...p.cuisine]}); p.rid=p.id; } } // the Cuisines page shows the same
  if(s==='s2'){ ['landline1','mobile1','email1','landline2','mobile2','email2'].forEach(k=>p[k]=t(k)); if(E.account){ p.account=t('account'); p.sort=t('sort').replace(/\D/g,'').replace(/(\d{2})(\d{2})(\d{2})/,'$1-$2-$3'); revealed=false; } }
  if(s==='s3'){ FEES.forEach(([k])=>p.fees[k]=+E[k]); BIZ.forEach(([k])=>p.biz[k]=+E[k]); }
  if(s==='br'){ p.about=t('about'); p.contactUs=t('contactUs'); p.maps=t('maps'); p.logoSrc=E.logoSrc; p.bannerSrc=E.banners; ['home','menu','offer'].forEach(k=>p.banners[k]=E.banners[k].length); }
  if(EMB) tell({t:'saved',sec:SECN[s],p});
  p.updated='just now'; p.updatedBy='Steve Harrington'; ed=null; E=null; edDirty=false;
  renderList(); renderKeep(); const el=s==='br'?$('.vdr'):$('#'+s); if(el){ el.classList.add('saved'); setTimeout(()=>el.classList.remove('saved'),1700); }
  toast(`${SECN[s]} saved`); refocus(s); }
window.addEventListener('beforeunload',e=>{ if(ed&&edDirty){ e.preventDefault(); e.returnValue=''; } });
