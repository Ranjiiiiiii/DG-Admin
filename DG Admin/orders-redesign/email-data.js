/* Email templates: shared by email-templates.html (list) and email-template.html (create / edit).
   One renderer (etRender) draws the email for the live preview, the list's preview drawer and Copy HTML. */
const etEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ET_DAY=86400000;
const ET_MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const ET_WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const etLongDate=v=>{ if(!v) return ''; const d=new Date(v+'T00:00'); return isNaN(d)?'':`${ET_WD[d.getDay()]} ${d.getDate()} ${ET_MON[d.getMonth()]}`; };
const etSlug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

const ET_PARTNERS=[
  {n:'Chilli Cottage',town:'Glasgow'},{n:'Milanos',town:'Renfrew'},{n:'Multan Tandoori',town:'Stevenston'},{n:'Tasty Bite',town:'Holytown'},
  {n:'Desi Handi',town:'Glasgow'},{n:'Mr Basrai Edinburgh',town:'Edinburgh'},{n:'Shawarma Grill',town:'Glasgow'},{n:'Tartan Fish and Chips',town:'Glasgow'},
  {n:'Spice of Punjab',town:'Paisley'},{n:'Bella Napoli',town:'Edinburgh'},{n:'Golden Wok',town:'Motherwell'},{n:'The Curry Leaf',town:'Hamilton'},
].sort((a,b)=>a.n.localeCompare(b.n));

const ET_TYPES={
  offer:{lbl:'Offer',icon:'sell',tag:'ok',desc:'A discount or deal, with an offer code, minimum order and end date shown large'},
  promo:{lbl:'Promotion / Ad',icon:'campaign',tag:'proc',desc:'Three banners, up to four blocks of text and two buttons'},
  menu:{lbl:'New menu / dish',icon:'restaurant_menu',tag:'info',desc:'Show new dishes with a photo, name and price for each'},
  news:{lbl:'Announcement',icon:'notifications',tag:'warn',desc:'Holiday hours, reopening, a new location or other news'},
  birthday:{lbl:'Birthday',icon:'cake',tag:'bday',desc:'Sent to each customer on their birthday with a gift, like a free dessert or a discount'},
};

/* Fields per type. kind: img | line | area | money | date | days | select | dishes */
const ET_FORMS={
  offer:[
    {t:'Banner',f:[{k:'main',kind:'img',lbl:'Main banner',w:1280,h:640,kb:300,req:true,where:'Top of the email'}]},
    {t:'Offer details',f:[
      {k:'headline',kind:'line',lbl:'Offer headline',req:true,max:60,ph:'e.g. 20% off every order',where:'Shown large under the banner'},
      {k:'code',kind:'line',lbl:'Offer code',max:20,upper:true,ph:'e.g. WEEKEND20',where:'Shown in a box customers can copy. Leave empty if no code is needed'},
      {k:'min',kind:'money',lbl:'Minimum order',ph:'20',where:'Leave empty if there is no minimum'},
      {k:'ends',kind:'date',lbl:'Offer ends',req:true,where:'Shown as “Ends Sunday 14 December”'}]},
    {t:'Email text',f:[
      {k:'d1',kind:'area',lbl:'Text 1',req:true,max:600,ph:'e.g. Treat yourself this weekend: 20% off everything on our menu.',where:'Under the offer, above the button'},
      {k:'d2',kind:'area',lbl:'Small print',max:400,ph:'e.g. Not valid with other offers. Delivery within 3 miles.',where:'Small text under the button'}]},
    {t:'Bottom banner',opt:true,f:[{k:'bottom',kind:'img',lbl:'Bottom banner',w:1280,h:460,kb:30,where:'Above the social links'}]},
  ],
  promo:[
    {t:'Banners',f:[
      {k:'promo',kind:'img',lbl:'Promotion banner',w:1280,h:200,kb:60,req:true,where:'Top of the email, above the main banner'},
      {k:'main',kind:'img',lbl:'Main banner',w:1280,h:1040,kb:400,req:true,where:'The large picture under the promotion banner'},
      {k:'bottom',kind:'img',lbl:'Bottom banner',w:1280,h:460,kb:30,req:true,where:'After the second button, above the social links'}]},
    {t:'Email text',f:[
      {k:'d1',kind:'area',lbl:'Text 1',req:true,max:600,ph:'e.g. This weekend only, get 20% off every order over £20.',where:'Under the main banner, above the first button'},
      {k:'d2',kind:'area',lbl:'Text 2',req:true,max:600,ph:'e.g. Our new grill menu is here: mixed grill, lamb chops and king prawns.',where:'Under the first button'},
      {k:'d3',kind:'area',lbl:'Text 3',max:600,ph:'e.g. Free delivery within 3 miles.',where:'Under Text 2'},
      {k:'d4',kind:'area',lbl:'Text 4',max:600,ph:'e.g. Offer ends Sunday at midnight.',where:'Under Text 3, above the second button'}]},
  ],
  menu:[
    {t:'Banner',f:[{k:'main',kind:'img',lbl:'Main banner',w:1280,h:640,kb:300,req:true,where:'Top of the email'}]},
    {t:'Intro',f:[{k:'d1',kind:'area',lbl:'Intro text',req:true,max:500,ph:'e.g. Say hello to our new grill menu, cooked over charcoal.',where:'Under the banner, above the dishes'}]},
    {t:'Dishes',f:[{k:'dishes',kind:'dishes',min:1,max:6,img:{w:600,h:600,kb:60}}]},
    {t:'Closing text',opt:true,f:[{k:'d2',kind:'area',lbl:'Closing text',max:400,ph:'e.g. Available for delivery and collection from Friday.',where:'Under the dishes, above the button'}]},
  ],
  news:[
    {t:'Announcement',f:[
      {k:'headline',kind:'line',lbl:'Headline',req:true,max:70,ph:'e.g. Closed on Boxing Day',where:'Shown large at the top'},
      {k:'when',kind:'date',lbl:'Date it applies',where:'Optional. Shown as a date badge under the headline'},
      {k:'d1',kind:'area',lbl:'Message',req:true,max:800,ph:'e.g. We are closed on 26 December so our team can rest. We reopen on 27 December at 4pm.',where:'Under the headline'},
      {k:'d2',kind:'area',lbl:'Extra text',max:400,ph:'e.g. Pre-orders for New Year’s Eve are open now.',where:'Under the message'}]},
    {t:'Banner',opt:true,f:[{k:'main',kind:'img',lbl:'Banner',w:1280,h:640,kb:300,where:'Top of the email, above the headline'}]},
  ],
  birthday:[
    {t:'Banner',f:[{k:'main',kind:'img',lbl:'Banner',w:1280,h:640,kb:300,req:true,where:'Top of the email'}]},
    {t:'Birthday message',f:[
      {k:'headline',kind:'line',lbl:'Headline',req:true,max:60,ph:'e.g. Happy birthday, {first_name}!',where:'Type {first_name} where the customer’s first name should go. The preview shows “Sarah”',name:true},
      {k:'d1',kind:'area',lbl:'Message',req:true,max:500,ph:'e.g. Everyone at Chilli Cottage wishes you a brilliant birthday. Here is a little something from us.',where:'Under the gift, above the button. {first_name} works here too',name:true}]},
    {t:'Birthday gift',f:[
      {k:'gift',kind:'line',lbl:'Gift',req:true,max:50,ph:'e.g. A free dessert on us',where:'Shown large inside a gift box'},
      {k:'code',kind:'line',lbl:'Gift code',max:20,upper:true,ph:'e.g. BDAY',where:'Leave empty if the gift is added to their next order automatically'},
      {k:'valid',kind:'days',lbl:'Valid for',req:true,ph:'7',def:'7',where:'Days, counted from their birthday'},
      {k:'min',kind:'money',lbl:'Minimum order',ph:'15',where:'Leave empty if there is no minimum'},
      {k:'d2',kind:'area',lbl:'Small print',max:300,ph:'e.g. One gift per customer. Not valid with other offers.',where:'Small text under the button'}]},
    {t:'When to send',f:[{k:'sendat',kind:'select',lbl:'Send it',req:true,opts:[['0','On their birthday'],['3','3 days before their birthday'],['7','A week before their birthday']],where:'Sent automatically to each customer who has given their birthday'}]},
  ],
};
const ET_SOC=[
  {k:'fb',lbl:'Facebook',c:'#1877f2',g:'f',hosts:['facebook.com','fb.com']},
  {k:'tw',lbl:'X (Twitter)',c:'#111111',g:'X',hosts:['x.com','twitter.com']},
  {k:'yt',lbl:'YouTube',c:'#ff0000',g:'▶',hosts:['youtube.com','youtu.be']},
  {k:'ig',lbl:'Instagram',c:'#d62976',g:'◎',hosts:['instagram.com']},
];
/* Call-to-action buttons. t = default text, to = default link, sug = text suggestions.
   Links: menu = restaurant menu · code = menu with the offer/gift code applied · site = restaurant website · custom = another link */
const ET_BTN={
  offer:{t:'Claim offer',to:'code',sug:['Claim offer','Order now','Use my code','See the menu']},
  promo:{t:'Order now',to:'menu',t2:'See the menu',to2:'menu',sug:['Order now','See the menu','Order tonight','Book a table']},
  menu:{t:'See the new dishes',to:'menu',sug:['See the new dishes','Order now','Try them tonight']},
  news:{t:'Order now',to:'menu',off:true,sug:['Order now','Book a table','See opening hours','Pre-order now']},
  birthday:{t:'Claim my gift',to:'code',sug:['Claim my gift','Order now','Treat yourself']},
};
const ET_BTN_MAX=25;
const etHasCode=type=>etFields(type).some(x=>x.k==='code');
const etBtnKeys=type=>type==='promo'?['','2']:[''];
const etFields=type=>ET_FORMS[type].flatMap(s=>s.f);
const etBlank=type=>{ const D=ET_BTN[type], f={title:'',menu:'',site:'',bg:'#FFFFFF',fg:'#333333',fb:'',tw:'',yt:'',ig:'',btnOn:true,btn:D.t,btnTo:D.to,btnUrl:'',info:{}};
  if(type==='promo') Object.assign(f,{btn2:D.t2,btn2To:D.to2,btn2Url:''});
  etFields(type).forEach(x=>f[x.k]=x.kind==='dishes'?[{img:'',name:'',price:'',note:''}]:x.kind==='select'?x.opts[0][0]:(x.def||'')); return f; };
/* fills in button fields on templates saved before buttons existed */
function etNorm(t){ const b=etBlank(t.type); let add=false;
  Object.keys(b).forEach(k=>{ if(/^btn/.test(k)&&!(k in t.f)){ t.f[k]=b[k]; add=true; } });
  if(add) etBtnKeys(t.type).forEach(n=>{ if(t.f[`btn${n}To`]==='code'&&!String(t.f.code||'').trim()) t.f[`btn${n}To`]='menu'; });
  return t; }
/* where a button goes; '' if it can't go anywhere yet */
function etBtnHref(f,n=''){ const to=f[`btn${n}To`];
  if(to==='site') return (f.site||'').trim();
  if(to==='custom') return (f[`btn${n}Url`]||'').trim();
  const m=(f.menu||'').trim(); if(to==='code'){ const c=String(f.code||'').trim().toUpperCase(); return m&&c?`${m}${m.includes('?')?'&':'?'}code=${encodeURIComponent(c)}`:''; }
  return m; }

/* ---------- checks (shared by the editor and the list's "missing" note) ---------- */
const etIsUrl=v=>{ try{ const u=new URL(v); return /^https?:$/.test(u.protocol)&&u.host.includes('.'); }catch(e){ return false; } };
const etHost=u=>{ try{ return new URL(u).host.replace(/^www\./,''); }catch(e){ return ''; } };
function etValidate(t){ const f=t.f, er={};
  if(!t.pid) er.pid='Choose a restaurant.';
  if(!f.title.trim()) er.title='Give the template a title.';
  const ns=etBtnKeys(t.type).filter(n=>n==='2'||f.btnOn!==false);
  if(ns.some(n=>['menu','code'].includes(f[`btn${n}To`]))){ if(!f.menu.trim()) er.menu='Add the menu URL the button opens.'; else if(!etIsUrl(f.menu.trim())) er.menu='Enter a full link, like https://www.deliveryguru.co.uk/…'; }
  ns.forEach(n=>{ const v=(f[`btn${n}`]||'').trim(), to=f[`btn${n}To`], u=(f[`btn${n}Url`]||'').trim();
    if(!v) er[`btn${n}`]='Add the button text.'; else if(v.length>ET_BTN_MAX) er[`btn${n}`]=`Keep it to ${ET_BTN_MAX} characters or fewer.`;
    if(to==='code'&&!String(f.code||'').trim()) er[`btn${n}To`]=`Add ${t.type==='birthday'?'a gift':'an offer'} code above, or choose another link.`;
    if(to==='custom'){ if(!u) er[`btn${n}Url`]='Add the link the button opens.'; else if(!etIsUrl(u)) er[`btn${n}Url`]='Enter a full link, starting with https://'; else if(!/^https:/i.test(u)) er[`btn${n}Url`]='Use a secure link that starts with https://'; } });
  if(!f.site.trim()) er.site='Add the site URL.'; else if(!etIsUrl(f.site.trim())) er.site='Enter a full link, like https://www.example.co.uk';
  etFields(t.type).forEach(x=>{ const v=f[x.k];
    if(x.kind==='dishes'){ v.forEach((d,i)=>{ if(!d.name.trim()) er[`dish${i}name`]='Add the dish name.'; if(d.price===''||isNaN(+d.price)||+d.price<=0) er[`dish${i}price`]='Add a price.'; }); return; }
    if(x.kind==='img'){ if(x.req&&!v) er[x.k]=`Upload the ${x.lbl.toLowerCase()}.`; return; }
    if(x.req&&!String(v).trim()) er[x.k]=x.kind==='date'?`Choose the ${x.lbl.toLowerCase()} date.`:`Add the ${x.lbl.toLowerCase()}.`;
    else if(x.max&&String(v).length>x.max) er[x.k]=`Keep it under ${x.max} characters.`;
    else if(x.kind==='money'&&v!==''&&(isNaN(+v)||+v<0)) er[x.k]='Enter an amount, like 20.';
    else if(x.kind==='days'&&(!/^\d+$/.test(String(v))||+v<1||+v>60)) er[x.k]='Enter a number of days from 1 to 60.';
    else if(x.k==='ends'&&v&&new Date(v+'T23:59')<Date.now()) er[x.k]='This date has passed.'; });
  ET_SOC.forEach(s=>{ const v=f[s.k].trim(); if(!v) return; if(!etIsUrl(v)) er[s.k]='Enter a full link, starting with https://'; else if(!s.hosts.some(h=>etHost(v)===h||etHost(v).endsWith('.'+h))) er[s.k]=`This doesn't look like a ${s.lbl} link.`; });
  return er; }

/* ---------- sample artwork for seeded templates (drawn once, cached) ---------- */
const ET_ART=new Map();
function etSrc(v){ if(!v||!v.startsWith('art:')) return v||''; if(ET_ART.has(v)) return ET_ART.get(v);
  const [,w,h,hue,label]=v.split(':'), W=Math.round(+w/2), H=Math.round(+h/2), cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,`hsl(${hue},70%,32%)`); g.addColorStop(1,`hsl(${(+hue+28)%360},85%,55%)`); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.globalAlpha=.12; x.fillStyle='#fff'; for(let i=0;i<7;i++){ x.beginPath(); x.arc(W*((i*37)%100)/100,H*((i*61)%100)/100,Math.min(W,H)*(.18+.06*(i%3)),0,7); x.fill(); } x.globalAlpha=1;
  x.fillStyle='#fff'; x.textAlign='center'; x.textBaseline='middle'; let fs=Math.min(H*.32,W*.09); x.font=`700 ${fs}px Arial`;
  while(x.measureText(label).width>W*.86&&fs>8){ fs-=1; x.font=`700 ${fs}px Arial`; } x.fillText(label,W/2,H/2);
  const d=cv.toDataURL('image/jpeg',.8); ET_ART.set(v,d); return d; }

/* ---------- renderer: email-safe tables with inline styles ---------- */
function etRender(t,o={}){ const f=t.f, ed=!!o.edit, cur=o.cur||'', mob=!!o.mob, fs=fsz=>mob?Math.round(fsz*.93):fsz, padX=mob?18:28;
  const btnCur=k=>(k==='btn'&&/^(btn(On|To|Url)?|menu)$/.test(cur))||(k==='btn2'&&/^btn2(To|Url)?$/.test(cur));
  const blk=(k,inner)=>inner?`<tr><td${ed?` class="blk${cur===k||btnCur(k)||(k==='dishes'&&/^dish/.test(cur))||(k==='soc'&&ET_SOC.some(s=>s.k===cur))?' on':''}" data-go="${k}"`:''} style="padding:0">${inner}</td></tr>`:'';
  const ph=(lbl,w,h)=>`<div class="ph" style="aspect-ratio:${w}/${h}"><span class="ms">image</span>${etEsc(lbl)} · ${w} × ${h}</div>`;
  const img=(k,spec)=>f[k]?`<img src="${etSrc(f[k])}" width="600" alt="" style="display:block;width:100%;height:auto;border:0">`:(ed&&(spec.req||cur===k)?ph(spec.lbl,spec.w,spec.h):'');
  const nm=s=>etEsc(s).replace(/\{first_name\}/gi,o.sample===false?'{first_name}':'Sarah');
  const br=s=>nm(s.trim()).replace(/\n/g,'<br>');
  const sk=lbl=>`<div class="sk"><small>${etEsc(lbl)}</small><i style="width:92%"></i><i style="width:84%"></i><i style="width:60%"></i></div>`;
  const txt=(k,spec,size=15,extra='')=>{ const v=(f[k]||'').trim(); if(v) return `<div style="padding:14px ${padX}px;font-size:${fs(size)}px;line-height:1.55;${extra}">${br(v)}</div>`; return ed&&(spec.req||cur===k)?sk(spec.lbl+(spec.req?'':' (optional)')):''; };
  const cta=(n='')=>{ if(n===''&&f.btnOn===false) return ed&&btnCur('btn')?`<div style="padding:10px ${padX}px 18px;text-align:center;opacity:.45;font-size:12px">No button in this email</div>`:'';
    const v=(f[`btn${n}`]||'').trim(), href=etBtnHref(f,n);
    return `<div style="padding:10px ${padX}px 18px;text-align:center"><a href="${etEsc(href||'#')}" ${ed?'onclick="return false"':''} style="display:inline-block;background:#f47822;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 34px;border-radius:4px;${v?'':'opacity:.45'}">${etEsc(v||(ed?'Button text':''))}</a>${ed&&!href?'<div class="hintph">Add the link this button opens</div>':''}</div>`; };
  const S=k=>etFields(t.type).find(x=>x.k===k)||{};
  let rows='';
  if(t.type==='promo'){
    rows=blk('promo',img('promo',S('promo')))+blk('main',img('main',S('main')))+blk('d1',txt('d1',S('d1')))+blk('btn',cta())+blk('d2',txt('d2',S('d2')))+blk('d3',txt('d3',S('d3')))+blk('d4',txt('d4',S('d4')))+blk('btn2',cta('2'))+blk('bottom',img('bottom',S('bottom')));
  } else if(t.type==='offer'){
    const head=f.headline.trim()?`<div style="padding:22px ${padX}px 6px;text-align:center;font-size:${fs(30)}px;font-weight:800;line-height:1.15">${etEsc(f.headline)}</div>`:(ed?`<div style="padding:22px ${padX}px 6px;text-align:center;font-size:${fs(30)}px;font-weight:800;opacity:.25">Offer headline</div>`:'');
    const code=f.code.trim()?`<div style="padding:10px ${padX}px;text-align:center"><span style="display:inline-block;border:2px dashed currentColor;border-radius:6px;padding:10px 20px;font-size:14px">Use code <b style="font-size:20px;letter-spacing:2px;margin-left:6px">${etEsc(f.code.toUpperCase())}</b></span></div>`:(ed&&cur==='code'?`<div style="padding:10px ${padX}px;text-align:center;opacity:.35"><span style="display:inline-block;border:2px dashed currentColor;border-radius:6px;padding:10px 20px;font-size:14px">Use code <b>CODE</b></span></div>`:'');
    const meta=[f.min!==''&&+f.min>0?`Minimum order £${(+f.min).toFixed(+f.min%1?2:0)}`:'',f.ends?`Ends ${etLongDate(f.ends)}`:''].filter(Boolean).join(' · ');
    const metaH=meta?`<div style="padding:4px ${padX}px 6px;text-align:center;font-size:13px;opacity:.8">${etEsc(meta)}</div>`:(ed&&(cur==='min'||cur==='ends')?`<div style="padding:4px ${padX}px 6px;text-align:center;font-size:13px;opacity:.35">Minimum order · Ends …</div>`:'');
    rows=blk('main',img('main',S('main')))+blk('headline',head)+blk('code',code)+blk(f.min!==''&&+f.min>0||cur==='min'?'min':'ends',metaH)+blk('d1',txt('d1',S('d1')))+blk('btn',cta())+blk('d2',txt('d2',S('d2'),12,'opacity:.7;text-align:center;padding-top:0'))+blk('bottom',img('bottom',S('bottom')));
  } else if(t.type==='menu'){
    const cols=mob?1:2, ds=f.dishes.filter(d=>ed||d.name.trim()), cell=(d,i)=>`<td valign="top" width="${100/cols}%" style="padding:8px">${d.img?`<img src="${etSrc(d.img)}" width="260" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:6px">`:ed?`<div class="ph" style="aspect-ratio:1/1;border-radius:6px"><span class="ms">image</span>Dish ${i+1} photo</div>`:''}
      <div style="font-weight:700;font-size:15px;margin-top:8px">${etEsc(d.name.trim()||(ed?`Dish ${i+1}`:''))}${d.price!==''&&+d.price>0?`<span style="float:right;font-weight:700;color:#f47822">£${(+d.price).toFixed(2)}</span>`:''}</div>${d.note.trim()?`<div style="font-size:13px;opacity:.75;margin-top:3px;line-height:1.45">${br(d.note)}</div>`:''}</td>`;
    let grid=''; for(let i=0;i<ds.length;i+=cols) grid+=`<tr>${ds.slice(i,i+cols).map((d,j)=>cell(d,i+j)).join('')}${ds.slice(i,i+cols).length<cols?'<td></td>':''}</tr>`;
    rows=blk('main',img('main',S('main')))+blk('d1',txt('d1',S('d1')))+blk('dishes',ds.length?`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:0 ${padX-8}px">${grid}</table>`:'')+blk('d2',txt('d2',S('d2')))+blk('btn',cta());
  } else if(t.type==='birthday'){
    const head=f.headline.trim()?`<div style="padding:24px ${padX}px 8px;text-align:center;font-size:${fs(28)}px;font-weight:800;line-height:1.2">${nm(f.headline)}</div>`:(ed?`<div style="padding:24px ${padX}px 8px;text-align:center;font-size:${fs(28)}px;font-weight:800;opacity:.25">Happy birthday, Sarah!</div>`:'');
    const code=f.code.trim()?`<div style="margin-top:10px;font-size:13px">Use code <b style="font-size:16px;letter-spacing:2px;margin-left:4px">${etEsc(f.code.toUpperCase())}</b></div>`:'';
    const gift=f.gift.trim()||ed?`<div style="padding:8px ${padX}px 4px;text-align:center"><div style="display:inline-block;border:2px solid #f47822;border-radius:10px;padding:14px 24px;max-width:100%;box-sizing:border-box"><div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;opacity:.7">Your birthday gift</div><div style="font-size:${fs(22)}px;font-weight:800;margin-top:4px;${f.gift.trim()?'':'opacity:.3'}">${etEsc(f.gift.trim()||'Gift')}</div>${code}</div></div>`:'';
    const meta=[/^\d+$/.test(f.valid)&&+f.valid>0?`Valid for ${f.valid} day${+f.valid===1?'':'s'} from your birthday`:'',f.min!==''&&+f.min>0?`Minimum order £${(+f.min).toFixed(+f.min%1?2:0)}`:''].filter(Boolean).join(' · ');
    const metaH=meta?`<div style="padding:6px ${padX}px 4px;text-align:center;font-size:13px;opacity:.8">${etEsc(meta)}</div>`:'';
    rows=blk('main',img('main',S('main')))+blk('headline',head)+blk(cur==='code'?'code':'gift',gift)+blk(cur==='min'?'min':'valid',metaH)+blk('d1',txt('d1',S('d1'),15,'text-align:center'))+blk('btn',cta())+blk('d2',txt('d2',S('d2'),12,'opacity:.7;text-align:center;padding-top:0'));
  } else {
    const head=f.headline.trim()?`<div style="padding:24px ${padX}px 6px;font-size:${fs(26)}px;font-weight:800;line-height:1.2">${etEsc(f.headline)}</div>`:(ed?`<div style="padding:24px ${padX}px 6px;font-size:${fs(26)}px;font-weight:800;opacity:.25">Headline</div>`:'');
    const when=f.when?`<div style="padding:4px ${padX}px 4px"><span style="display:inline-block;background:#f47822;color:#fff;border-radius:4px;padding:5px 10px;font-size:13px;font-weight:700">${etEsc(etLongDate(f.when))}</span></div>`:(ed&&cur==='when'?`<div style="padding:4px ${padX}px;opacity:.35"><span style="display:inline-block;border:1px dashed currentColor;border-radius:4px;padding:5px 10px;font-size:13px">Date</span></div>`:'');
    rows=blk('main',img('main',S('main')))+blk('headline',head)+blk('when',when)+blk('d1',txt('d1',S('d1')))+blk('d2',txt('d2',S('d2')))+blk('btn',cta());
  }
  const socs=ET_SOC.filter(s=>f[s.k].trim());
  rows+=blk('soc',socs.length?`<div style="text-align:center;padding:18px 16px 6px">${socs.map(s=>`<a href="${etEsc(f[s.k])}" ${ed?'onclick="return false"':''} title="${s.lbl}" style="display:inline-block;width:32px;height:32px;line-height:32px;border-radius:16px;background:${s.c};color:#fff;font:700 13px Arial,sans-serif;text-decoration:none;margin:0 4px">${s.g}</a>`).join('')}</div>`:(ed&&ET_SOC.some(s=>s.k===cur)?'<div style="text-align:center;padding:18px 16px 6px;opacity:.45;font-size:12px">Social icons appear here</div>':''));
  rows+=blk('site',`<div style="padding:8px 24px 22px;text-align:center;font-size:12px;line-height:1.6;opacity:.75">${f.site?`<a href="${etEsc(f.site)}" ${ed?'onclick="return false"':''} style="color:inherit">${etEsc(etHost(f.site)||f.site)}</a>`:(ed?'<span style="opacity:.6">Site URL</span>':'')}<br><span style="font-size:11px">You're getting this because you've ordered through DeliveryGuru. <a href="#" ${ed?'onclick="return false"':''} style="color:inherit">Unsubscribe</a></span></div>`);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:${mob?360:600}px;width:100%;margin:0 auto;background:${f.bg};color:${f.fg};font-family:Arial,Helvetica,sans-serif;border-collapse:collapse">${rows}</table>`; }
function etHtml(t){ return `<!doctype html>\n<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${etEsc(t.f.title)}</title></head>\n<body style="margin:0;padding:0;background:#f0f0f0">\n<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:20px 0">\n${etRender(t,{sample:false})}\n</td></tr></table>\n</body></html>`; }

/* ---------- storage ---------- */
function etSeed(){ let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647, NOW=Date.now();
  const ds=(d)=>{ const x=new Date(NOW+d*ET_DAY); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
  const L=[]; let id=200;
  const add=(pid,type,title,f,{draft,ago,sent}={})=>{ const p=etSlug(pid), b=etBlank(type);
    Object.assign(b,{title,menu:`https://www.deliveryguru.co.uk/restaurant/${p}`,site:`https://www.${p.replace(/-/g,'')}.co.uk`,fb:r()<.7?`https://facebook.com/${p.replace(/-/g,'')}`:'',ig:r()<.5?`https://instagram.com/${p.replace(/-/g,'')}`:''},f);
    etBtnKeys(type).forEach(n=>{ if(b[`btn${n}To`]==='code'&&!b.code.trim()) b[`btn${n}To`]='menu'; });
    const up=NOW-(ago??Math.floor(r()*110))*ET_DAY-Math.floor(r()*600)*60000;
    L.push({id:++id,pid,type,status:draft?'draft':'active',updated:up,sent:draft?null:(sent===false?null:Math.min(NOW,up+Math.floor(r()*12+1)*ET_DAY)),sends:0,f:b}); };
  const H={offer:20,promo:12,menu:350,news:205};
  add('Chilli Cottage','offer','Weekend 20% off – December',{main:`art:1280:640:${H.offer}:20% off this weekend`,headline:'20% off every order',code:'WEEKEND20',min:'20',ends:ds(9),d1:'Treat yourself this weekend: 20% off everything on our menu, delivered hot to your door.',d2:'Not valid with other offers. Delivery within 3 miles.'},{ago:2,sent:false});
  add('Chilli Cottage','menu','New grill menu',{main:`art:1280:640:${H.menu}:New grill menu`,d1:'Say hello to our new grill menu, cooked over charcoal.',dishes:[{img:'art:600:600:10:Mixed grill',name:'Mixed grill',price:'14.95',note:'Lamb tikka, chicken tikka, seekh kebab and wings'},{img:'art:600:600:30:Lamb chops',name:'Lamb chops',price:'12.50',note:'Four chops in our house marinade'},{img:'art:600:600:350:King prawns',name:'Tandoori king prawns',price:'13.95',note:''}],d2:'Available for delivery and collection from Friday.'},{ago:18});
  add('Chilli Cottage','news','Closed on Boxing Day',{headline:'Closed on Boxing Day',when:ds(19),d1:'We are closed on 26 December so our team can rest. We reopen on 27 December at 4pm.',d2:'Pre-orders for New Year’s Eve are open now.',btnOn:false},{ago:1,sent:false});
  add('Milanos','promo','Pizza Friday',{promo:`art:1280:200:${H.promo}:Pizza Friday at Milanos`,main:`art:1280:1040:${H.promo+6}:Pizza Friday`,bottom:`art:1280:460:0:Get the DeliveryGuru app`,d1:'Every Friday, any large pizza for £9.99.',d2:'Add garlic bread for £1.'},{ago:6});
  add('Milanos','offer','Free delivery this week',{main:`art:1280:640:${H.offer+10}:Free delivery`,headline:'Free delivery all week',code:'',min:'15',ends:ds(4),d1:'No delivery charge on orders over £15 until Sunday.',d2:''},{ago:3});
  add('Multan Tandoori','promo','Curry night Thursdays',{promo:`art:1280:200:30:Curry night Thursdays`,main:`art:1280:1040:24:Curry night`,bottom:`art:1280:460:0:Order on the app`,d1:'Two curries, two rice and a naan for £22.',d2:'Every Thursday from 5pm.',d3:'Free poppadoms with every order.'},{ago:25});
  add('Multan Tandoori','news','Now taking table bookings',{main:'art:1280:640:205:Book a table',headline:'You can now book a table',when:'',d1:'Book a table online in under a minute, any day of the week.',d2:'',btn:'Book a table',btnTo:'site'},{ago:40});
  add('Tasty Bite','offer','£5 off your first order',{main:'art:1280:640:140:£5 off',headline:'£5 off your first order',code:'HELLO5',min:'20',ends:ds(30),d1:'New to Tasty Bite? Here is £5 off your first order with us.',d2:'One use per customer.'},{ago:12});
  add('Tasty Bite','menu','Christmas menu',{main:'art:1280:640:355:Christmas menu',d1:'Our festive specials are here until 31 December.',dishes:[{img:'art:600:600:0:Turkey tikka',name:'Turkey tikka masala',price:'11.95',note:''},{img:'art:600:600:25:Festive platter',name:'Festive platter for two',price:'19.95',note:'Pakora, samosa, chicken tikka and dips'}],d2:''},{ago:8});
  add('Desi Handi','promo','Family feast',{promo:'art:1280:200:15:Family feast',main:'',bottom:'',d1:'Feed four for £35.',d2:''},{draft:true,ago:5});
  add('Desi Handi','offer','Midweek 15% off',{main:'art:1280:640:28:Midweek 15% off',headline:'15% off Monday to Wednesday',code:'MIDWEEK15',min:'',ends:ds(60),d1:'Beat the midweek slump with 15% off every order, Monday to Wednesday.',d2:''},{ago:30});
  add('Mr Basrai Edinburgh','news','Now open in Leith',{main:'art:1280:640:190:Now open in Leith',headline:'Our second restaurant is open',when:ds(-3),d1:'Find us at 42 Leith Walk. Same menu, same family recipes.',d2:'Delivery to Leith, Portobello and Newhaven.'},{ago:4});
  add('Mr Basrai Edinburgh','offer','10% off collection',{main:'art:1280:640:50:10% off collection',headline:'10% off when you collect',code:'',min:'',ends:ds(45),d1:'Order for collection and save 10% on everything.',d2:''},{ago:50});
  add('Shawarma Grill','menu','New wraps',{main:'',d1:'Three new wraps, all under £8.',dishes:[{img:'',name:'Chicken shawarma',price:'7.50',note:''},{img:'',name:'',price:'',note:''}],d2:''},{draft:true,ago:2});
  add('Tartan Fish and Chips','promo','Fish Friday',{promo:'art:1280:200:200:Fish Friday',main:'art:1280:1040:210:Fish Friday',bottom:'art:1280:460:0:Order on the app',d1:'Haddock and chips for £8.50 every Friday.',d2:'Add mushy peas for 50p.'},{ago:15});
  add('Tartan Fish and Chips','news','New opening hours',{headline:'New opening hours from January',when:ds(25),d1:'From 1 January we open at 12pm, seven days a week.',d2:''},{ago:9,sent:false});
  add('Spice of Punjab','offer','Buy one get one free naan',{main:'art:1280:640:38:Free naan',headline:'Free naan with every curry',code:'NAAN',min:'',ends:ds(14),d1:'Order any curry and get a plain naan free.',d2:'Plain naan only.',btn:'Order now'},{ago:20});
  add('Bella Napoli','menu','Autumn pasta',{main:'art:1280:640:20:Autumn pasta',d1:'Three new pasta dishes for the colder nights.',dishes:[{img:'art:600:600:40:Pumpkin ravioli',name:'Pumpkin ravioli',price:'12.95',note:'Sage butter and parmesan'},{img:'art:600:600:15:Wild mushroom',name:'Wild mushroom tagliatelle',price:'11.50',note:''},{img:'art:600:600:0:Sausage ragu',name:'Sausage ragù',price:'12.50',note:''},{img:'art:600:600:30:Truffle gnocchi',name:'Truffle gnocchi',price:'13.95',note:''}],d2:''},{ago:70});
  add('Bella Napoli','promo','Valentine’s dinner',{promo:'art:1280:200:340:Valentine’s dinner',main:'art:1280:1040:345:Valentine’s at Bella Napoli',bottom:'art:1280:460:0:Book now',d1:'A three-course dinner for two, delivered.',d2:'£39 for two.',btn2:'Book a table',btn2To:'custom',btn2Url:'https://www.bellanapoli.co.uk/book'},{ago:100});
  add('Golden Wok','offer','Lunch deal',{main:'art:1280:640:5:Lunch deal',headline:'Lunch box £6.95',code:'',min:'',ends:ds(-2),d1:'Any main with rice or noodles and a drink.',d2:''},{ago:35});
  add('Golden Wok','news','Chinese New Year',{main:'art:1280:640:0:Chinese New Year',headline:'Chinese New Year banquet',when:ds(55),d1:'Celebrate with our eight-course banquet for two.',d2:''},{ago:11,sent:false});
  add('The Curry Leaf','promo','Grand opening',{promo:'art:1280:200:120:Grand opening',main:'art:1280:1040:110:Now open in Hamilton',bottom:'art:1280:460:0:Order on the app',d1:'We are open! Come and try our South Indian dishes.',d2:'Dosas, biryani and more.'},{ago:85});
  add('The Curry Leaf','offer','Opening week 25% off',{main:'',headline:'25% off opening week',code:'OPEN25',min:'',ends:'',d1:'',d2:''},{draft:true,ago:0});
  add('Chilli Cottage','birthday','Birthday – free dessert',{main:'art:1280:640:330:Happy birthday',headline:'Happy birthday, {first_name}!',d1:'Everyone at Chilli Cottage wishes you a brilliant birthday. Here is a little something from us.',gift:'A free dessert on us',code:'BDAY',valid:'7',min:'15',d2:'One gift per customer. Not valid with other offers.',sendat:'0'},{ago:14});
  add('Milanos','birthday','Birthday 25% off',{main:'art:1280:640:300:Birthday treat',headline:'It’s your birthday, {first_name}',d1:'Celebrate with 25% off your next pizza night.',gift:'25% off your order',code:'MILANOS25',valid:'14',min:'',d2:'',sendat:'3'},{ago:45});
  add('Spice of Punjab','birthday','Birthday naan',{main:'',headline:'Happy birthday!',d1:'',gift:'Free garlic naan',code:'',valid:'7',min:'',d2:'',sendat:'0'},{draft:true,ago:1});
  return L; }
function etLoad(){ try{ const s=JSON.parse(sessionStorage.getItem('dgTemplates')); if(Array.isArray(s)) return s.map(etNorm); }catch(e){} return etSeed(); }
function etSave(l){ try{ sessionStorage.setItem('dgTemplates',JSON.stringify(l)); return true; }catch(e){ return false; } }
