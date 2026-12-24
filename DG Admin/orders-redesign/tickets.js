/* =========================================================
   TICKETS — people, rules, sample tickets and the Raise Ticket form.
   Loaded after orders-data.js by index.html (order details) and tickets.html.
   Everything is kept in sessionStorage, so it lasts until the browser tab is closed.
   ========================================================= */
const TK=(()=>{
const HOUR=36e5, SLA=24*HOUR;            // the team has one day to respond
const REFUND_DAYS='5 to 7 days';
const TEAMS={care:{n:'Customer Care',ic:'support_agent'},fin:{n:'Finance',ic:'account_balance'},tech:{n:'Technical',ic:'build'},mkt:{n:'Marketing',ic:'campaign'},hotel:{n:'Hotel Maintenance',ic:'storefront'}};
/* role: super = every menu · care = order details + tickets · dept = tickets only.
   Added and edited on admin-users.html. st: on = active, inv = invited, off = deactivated */
const ROLES={super:{n:'Super Admin',ic:'shield_person',d:'Every menu, and all tickets'},care:{n:'Customer Care',ic:'support_agent',d:'Order details and tickets only'},dept:{n:'Department',ic:'groups',d:'Tickets only, for one team'}};
const seedUsers=()=>{ const now=Date.now(), D=24*HOUR; return [
  ['steve','Steve Harrington','super','admin',0.1,620],
  ['aisha','Aisha Rahman','care','care',0.4,410],['callum','Callum Reid','care','care',1.5,265],
  ['meera','Meera Nair','dept','fin',3,390],['owen','Owen Clarke','dept','fin',7,140],
  ['rahul','Rahul Menon','dept','tech',2,388],['jess','Jess Palmer','dept','tech',26,96],
  ['lena','Lena Fischer','dept','mkt',20,301],['tom','Tom Walsh','dept','mkt',75,120],
  ['karim','Karim Haddad','dept','hotel',5,210],['nicole','Nicole Boyd','dept','hotel',30,88],
  ['priya','Priya Shah','care','care',0,1,'inv'],['daniel','Daniel Price','care','care',24*41,330,'off'],
].map(([id,n,role,team,h,d,st='on'],i)=>({id,n,role,team,st,email:n.toLowerCase().replace(' ','.')+'@deliveryguru.co.uk',ph:'07700 900'+(114+i*37),last:st==='inv'?0:now-h*HOUR,added:now-d*D})); };
const SEE_AS=['steve','aisha','meera','rahul','karim','lena'];
const ISSUES={
  accept:{l:'Order not accepted',ic:'notifications_paused',team:'hotel',ph:'e.g. Placed 15 minutes ago and the restaurant has not accepted it. The customer is asking if it is coming.'},
  late:{l:'Late or not delivered',ic:'schedule',team:'hotel',ph:'e.g. Due at 7:15 pm, still not here at 8 pm. The restaurant is not answering the phone.'},
  items:{l:'Wrong or missing items',ic:'remove_shopping_cart',team:'hotel',ph:'e.g. Garlic naan missing and the pizza is the wrong size.'},
  refund:{l:'Refund or cancellation',ic:'currency_pound',team:'fin',ph:'e.g. The customer cancelled before it was cooked and wants the full amount back.'},
  pay:{l:'Payment problem',ic:'credit_card_off',team:'fin',ph:'e.g. The card was charged twice for one order.'},
  tech:{l:'App or website problem',ic:'bug_report',team:'tech',ph:'e.g. Checkout stays on the loading screen after paying. iPhone, Safari.'},
  menu:{l:'Menu, offer or details',ic:'menu_book',team:'mkt',ph:'e.g. The offer banner still shows last month\'s dates.'},
  other:{l:'Something else',ic:'more_horiz',team:'',ph:'Say what happened and what you need the team to do.'},
};
const ST={new:{l:'New',tag:'info'},escalated:{l:'Escalated',tag:'err'},accepted:{l:'Accepted',tag:'proc'},resolved:{l:'Resolved',tag:'ok'}};
const SUG='<span class="sug" title="Not discussed yet. This is a suggested option.">Suggestion</span>';
const get=(k,d)=>{ try{ const v=sessionStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } };
const put=(k,v)=>{ try{ sessionStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } };
const USERS=get('dgUsers',null)||seedUsers();
const fixU=u=>{ if(u.role!=='dept') u.team=u.role==='super'?'admin':'care'; u.title=u.role==='dept'?TEAMS[u.team].n:ROLES[u.role].n; return u; };
USERS.forEach(fixU);
const saveU=()=>put('dgUsers',USERS); saveU();
const inTeamNow=k=>USERS.filter(u=>u.team===k&&u.st==='on'); // people who can log in and take a ticket
const user=id=>USERS.find(u=>u.id===id)||USERS[0];
let me=user(get('dgUser','steve'));
const clock=()=>Date.now()+get('dgSkew',0);
const initials=n=>esc(n.split(' ').map(x=>x[0]).join('').slice(0,2));
const ava=u=>`<span class="tava t-${u.team}" aria-hidden="true">${initials(u.n)}</span>`;
const first=n=>esc(n.split(' ')[0]);
const when=t=>dayLabel(t)+', '+fmtTime(t);
const ago=t=>{ const m=Math.floor((clock()-t)/60000); return m<1?'just now':fmtDur(m)+' ago'; };
const toName=t=>t.to?user(t.to).n:'Anyone in the team';
const snap=o=>({id:o.id,name:o.customer.name,email:o.customer.email,phone:o.customer.phone,partner:o.partner.n,pph:o.partner.ph,total:o.total,type:o.type,pay:o.pay,paid:o.paid,refunded:o.refunded,placed:o.placed,items:o.items.map(i=>[i.qty,i.name])});

/* ---------- sample tickets, tied to real sample orders ---------- */
function seedTickets(){
  const L=[], used=new Set(); let n=1040; const now=clock();
  const ord=(f,minH=0)=>{ const o=ORDERS.find(o=>!used.has(o.id)&&o.customer.name!=='test'&&o.customer.name.length>1&&(now-o.placed)/HOUR>=minH&&f(o)); if(o) used.add(o.id); return o?snap(o):null; };
  const done=o=>o.status==='completed'&&o.pay==='card'&&!o.refunded;
  const add=(h,by,issue,text,o,x={})=>{ const at=now-h*HOUR, team=x.team||ISSUES[issue].team;
    const t={id:'TK-'+(++n),issue,team,to:x.to||'',by,at,due:at+SLA,pri:x.pri||'normal',text,files:x.files||[],order:o,st:'new',who:'',outcome:'',refund:0,emailed:0,seen:{},log:[{t:at,k:'sys',txt:`${TEAMS[team].n} notified by email`}]};
    (x.steps||[]).forEach(([a,u,s,txt,extra])=>{ const tt=now-a*HOUR; if(s==='accept'){ t.st='accepted'; t.who=u; t.log.push({t:tt,k:'sys',by:u,txt:`${user(u).n} accepted the ticket`}); }
      if(s==='resolve'){ t.st='resolved'; Object.assign(t,extra); } if(txt) t.log.push({t:tt,k:'msg',by:u,txt});
      if(s==='resolve') t.log.push({t:tt+1000,k:'sys',by:u,txt:`Resolved by ${user(u).n}: ${t.outcome}`}); });
    L.push(t); };
  add(70,'lena','tech','The Friday offer banner does not show on the Android app. It is fine on the website.',null,{steps:[[66,'rahul','accept','Thanks, I can see it on Android 13. We will fix it.'],[41,'rahul','resolve','Fixed in today\'s app update.',{outcome:'Fixed'}]]});
  add(52,'callum','tech','The customer says the total went up at checkout and thinks it is a bug.',ord(done,54),{steps:[[49,'jess','accept',''],[48,'jess','resolve','Not a bug. The £0.55 admin and carry bag fee is added at checkout.',{outcome:'Not a bug'}]]});
  add(31,'aisha','tech','The order tracking page is stuck on "In Kitchen" but the food arrived an hour ago.',ord(done,32));
  add(29,'callum','items','Two garlic naans missing. The customer sent a photo to our email.',ord(done,30),{to:'nicole'});
  { const o=ord(done,26); add(27,'aisha','refund','The restaurant cancelled by phone after the card was charged. The customer wants the full amount back.',o,{steps:[[24.5,'meera','accept',''],[3,'meera','resolve','Refund sent to the card.',{outcome:'Refunded '+money(o.total),refund:o.total}]]}); }
  add(22,'rahul','other','The order tablet at Desi Handi has been offline since last night. Please ask the restaurant to restart it.',null,{team:'hotel',steps:[[20,'karim','accept','Calling them this morning.']]});
  add(9,'aisha','items','Wrong pizza size: ordered 12", got 10". The customer would like the difference back.',ord(done,9.2),{team:'fin',steps:[[7,'owen','accept','Checking the price difference with the restaurant. We will refund it today.']]});
  add(6,'meera','other','Two customers called about refunds sent on Monday. Please tell them it takes '+REFUND_DAYS+'.',null,{team:'care'});
  add(4.5,'aisha','refund','The driver could not find the address and the food went back. The customer asks for a full refund.',ord(o=>done(o)&&o.type==='delivery',5),{pri:'urgent'});
  add(2,'callum','pay','The customer sees two card payments for one order.',ord(done,2.1),{to:'meera'});
  add(0.04,'aisha','accept','The restaurant has not accepted this order and nobody answers the phone.',ord(o=>o.status==='new',0.1),{pri:'urgent'});
  return L; }
let T=get('dgTickets',null); if(!Array.isArray(T)){ T=seedTickets(); }
const save=()=>{ const ok=put('dgTickets',T); if(!ok){ T.forEach(t=>t.files.forEach(f=>delete f.src)); put('dgTickets',T); } };

/* RULE: no response within one day → goes to the super admin as well */
function tick(){ let hit=false; T.forEach(t=>{ if(t.st==='new'&&clock()>=t.due){ hit=true; t.st='escalated'; t.log.push({t:t.due,k:'sys',esc:1,txt:`No reply from ${TEAMS[t.team].n} within 1 day. Escalated to the super admin (${USERS.filter(u=>u.role==='super'&&u.st==='on').map(u=>u.n).join(', ')})`}); } }); if(hit) save(); return hit; }
tick(); save();

/* ---------- who can see and do what ---------- */
const isSuper=()=>me.role==='super';
const inTeam=t=>t.team===me.team;
const canSee=t=>isSuper()||t.by===me.id||inTeam(t);
const canAct=t=>isSuper()||inTeam(t);
const canRefund=t=>(isSuper()||me.team==='fin')&&canAct(t)&&t.order&&t.order.pay==='card'&&left(t.order)>0;
const left=o=>+(o.total-o.refunded).toFixed(2);
const byNew=(a,b)=>b.at-a.at;
const up=t=>isSuper()&&t.st==='escalated'?0:1; // the super admin sees escalated tickets first
const raised=()=>T.filter(t=>isSuper()||t.by===me.id).sort((a,b)=>up(a)-up(b)||byNew(a,b));
const teamList=()=>T.filter(inTeam).sort((a,b)=>a.due-b.due);
const forOrder=id=>T.filter(t=>t.order&&t.order.id===id&&canSee(t)).sort(byNew);
const waiting=t=>t.st==='new'||t.st==='escalated';
const lastMsg=t=>[...t.log].reverse().find(l=>l.k==='msg');
/* anything another person did since you last opened it */
const unread=t=>{ const l=[...t.log].reverse().find(l=>l.by&&l.by!==me.id); return t.by===me.id&&!!l&&l.t>(t.seen[me.id]||0); };
const see=t=>{ if(unread(t)){ t.seen[me.id]=clock(); save(); } };
const canSend=t=>t.st==='resolved'&&t.refund>0&&!t.emailed&&(isSuper()||me.team==='care')&&canSee(t);
const tag=t=>`<span class="tag ${ST[t.st].tag}">${ST[t.st].l}</span>`;
function progress(t){
  if(t.st==='new'){ const m=Math.round((t.due-clock())/60000); return `<span class="${m<180?'pg-warn':''}">Reply due in ${fmtDur(m)}</span>`; }
  if(t.st==='escalated') return `<span class="pg-bad">No reply in 1 day. Now with super admin</span>`;
  if(t.st==='accepted') return `${esc(user(t.who).n)} is working on it`;
  return esc(t.outcome)+(canSend(t)?' · <span class="pg-warn">customer not told yet</span>':t.emailed?' · customer emailed':''); }

/* ---------- actions ---------- */
const log=(t,o)=>t.log.push({t:clock(),by:me.id,...o});
function create(f){ const id='TK-'+(Math.max(1040,...T.map(t=>+t.id.slice(3)))+1), at=clock();
  const t={id,issue:f.issue,team:f.team,to:f.to,by:me.id,at,due:at+SLA,pri:f.pri,text:f.text.trim(),files:f.files,order:f.order,st:'new',who:'',outcome:'',refund:0,emailed:0,seen:{},log:[]};
  log(t,{k:'sys',txt:`${f.to?user(f.to).n:TEAMS[f.team].n} notified by email`}); T.push(t); save(); return t; }
function accept(t){ t.st='accepted'; t.who=me.id; log(t,{k:'sys',txt:`${me.n} accepted the ticket`}); save(); }
/* a reply from the team counts as a response, so it also accepts the ticket */
function reply(t,txt){ if(canAct(t)&&t.by!==me.id&&waiting(t)) accept(t); log(t,{k:'msg',by:me.id,txt:txt.trim()}); save(); }
function resolve(t,outcome,txt,refund){ if(waiting(t)) accept(t); if(txt.trim()) log(t,{k:'msg',by:me.id,txt:txt.trim()});
  if(refund){ t.refund=+(t.refund+refund).toFixed(2); t.order.refunded=+(t.order.refunded+refund).toFixed(2); }
  t.st='resolved'; t.outcome=outcome; log(t,{k:'sys',txt:`${t.by===me.id&&!canAct(t)?'Closed':'Resolved'} by ${me.n}: ${outcome}`}); save(); applyRefunds(); }
function reopen(t){ t.st='new'; t.who=''; t.outcome=''; t.due=clock()+SLA; log(t,{k:'sys',txt:`Reopened by ${me.n}. ${TEAMS[t.team].n} notified by email`}); save(); }
function move(t,team,to){ t.team=team; t.to=to; t.st='new'; t.who=''; t.due=clock()+SLA; log(t,{k:'sys',txt:`${me.n} sent the ticket to ${TEAMS[team].n}${to?' ('+user(to).n+')':''}. The 1 day starts again`}); save(); }
function emailed(t){ t.emailed=clock(); log(t,{k:'sys',txt:`${me.n} emailed ${t.order.name} about the refund`}); save(); }
/* ---------- admin users (admin-users.html) ---------- */
/* open tickets this person was asked to do, or is working on */
const openFor=id=>T.filter(t=>t.st!=='resolved'&&(t.to===id||t.who===id));
/* they leave the team, so a colleague has to be able to pick those tickets up */
function release(u,why){ openFor(u.id).forEach(t=>{ t.to=''; if(t.who===u.id){ t.who=''; t.st='new'; t.due=clock()+SLA; } log(t,{k:'sys',txt:`${u.n} ${why}. Open to anyone in ${TEAMS[t.team].n}`}); }); save(); }
function addUser(d){ const u=fixU({...d,id:'u'+Date.now(),st:'inv',last:0,added:clock(),mine:1}); USERS.push(u); saveU(); return u; }
function editUser(u,d){ if(d.role!==u.role||(d.role==='dept'&&d.team!==u.team)) release(u,'moved to another team'); Object.assign(u,d); fixU(u); saveU(); }
function setUser(u,st){ if(st==='off') release(u,'no longer has access'); u.st=st; saveU(); }
function dropInvite(u){ USERS.splice(USERS.indexOf(u),1); saveU(); }
/* a refund made on a ticket also shows on the order */
function applyRefunds(){ T.forEach(t=>{ if(!t.refund) return; const o=ORDERS.find(x=>x.id===t.order.id); if(!o||o.tk===t.refund) return;
  const add=+(t.refund-(o.tk||0)).toFixed(2); o.tk=t.refund; o.refunded=+Math.min(o.total,o.refunded+add).toFixed(2); o.reason=o.reason||ISSUES[t.issue].l; const at=t.log[t.log.length-1].t;
  if(o.refunded>=o.total){ o.status='refunded'; o.stageAt.refunded=at; } o.log.push({t:at,txt:`Refund of <b>${money(add)}</b> issued from ticket <b>${t.id}</b>`}); }); }
applyRefunds();

/* ---------- top-right user, and which menus this person gets ---------- */
function shell(){ document.body.classList.toggle('r-lim',!isSuper()); document.body.classList.toggle('r-care',me.role==='care'); document.body.classList.toggle('r-dept',me.role==='dept'); document.body.classList.toggle('nosug',!!get('dgNoSug',false));
  const w=document.querySelector('.who'); if(!w) return;
  w.innerHTML=`<button class="whob" id="whoB" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(me.n)}, ${me.title}. See the panel as someone else"><span class="tx"><span class="nm">${esc(me.n)}</span><span class="rl">${me.id==='steve'?'Managing Director · Super Admin':me.title}</span></span><span class="ava">${initials(me.n)}</span><span class="ms sm">expand_more</span></button>
    <div class="menu right whom" role="menu"><p>Prototype only: see the panel as</p>${USERS.filter(u=>u.id===me.id||(u.st==='on'&&SEE_AS.includes(u.id))||(u.mine&&u.st!=='off')).map(u=>{ const id=u.id; return `<button class="opt ${u.id===me.id?'sel':''}" role="menuitemradio" aria-checked="${u.id===me.id}" onclick="TK.seeAs('${id}')">${ava(u)}<span><b>${esc(u.n)}</b><small>${u.title} · ${u.role==='super'?'all menus':u.role==='care'?'orders and tickets':'tickets only'}</small></span></button>`; }).join('')}</div>`;
  const b=w.querySelector('#whoB'), m=w.querySelector('.whom');
  b.onclick=e=>{ e.stopPropagation(); const on=m.classList.toggle('show'); b.setAttribute('aria-expanded',on); }; }
document.addEventListener('click',e=>{ if(!e.target.closest('.who')) document.querySelectorAll('.whom.show').forEach(m=>{ m.classList.remove('show'); m.previousElementSibling.setAttribute('aria-expanded',false); }); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const m=document.querySelector('.whom.show'); if(m){ m.classList.remove('show'); m.previousElementSibling.setAttribute('aria-expanded',false); m.previousElementSibling.focus(); } } });
function seeAs(id){ put('dgUser',id); me=user(id); me.st='on'; me.last=clock(); saveU(); // the first login accepts the invite
  if(/admin-users/.test(location.pathname)){ if(isSuper()) location.reload(); else location.href=me.role==='care'?'index.html#all':'tickets.html#team'; return; }
  const on=/tickets\.html/.test(location.pathname);
  if(!on&&me.role==='dept') location.href='tickets.html#team'; else if(on){ location.hash=isSuper()||me.role==='care'?'#history':'#team'; location.reload(); } else { location.hash='#all'; location.reload(); } }
function skip(){ put('dgSkew',get('dgSkew',0)+SLA); tick(); location.reload(); }
function reset(){ ['dgTickets','dgSkew','dgUsers','dgUser'].forEach(k=>sessionStorage.removeItem(k)); location.reload(); }
function toggleSug(){ put('dgNoSug',!get('dgNoSug',false)); shell(); }

/* =========================================================
   RAISE TICKET FORM — same form on the Raise Ticket page and inside an order
   ========================================================= */
let F=null; const drafts={};
const blank=o=>({order:o||null,issue:'',team:'',to:'',text:'',pri:'normal',files:[],err:{},auto:true,q:'',locked:!!o});
function form(el,opt={}){ const key=opt.order?opt.order.id:'page'; F=drafts[key]||(drafts[key]=blank(opt.order&&snap(opt.order))); F.key=key; F.el=el; F.opt=opt; F.err={}; if(opt.issue) setIssue(opt.issue,true); draw(); }
const canFind=()=>me.role!=='dept';
const ordLine=o=>`<b>${o.id}</b> · ${esc(o.name)} · ${esc(o.partner)}<small>${o.type==='delivery'?'Delivery':'Collection'} · ${money(o.total)} · ${o.pay==='card'?'Card':'Cash'} · ${when(o.placed)}</small>`;
function draw(focus){ const f=F, i=ISSUES[f.issue], people=inTeamNow(f.team), E=k=>f.err[k]?`<div class="err-t show" id="e-${k}">${f.err[k]}</div>`:'';
  const ord=f.order?`<div class="tko"><span class="ms">receipt_long</span><div>${ordLine(f.order)}</div>${f.locked?'':`<button class="xbtn" type="button" aria-label="Remove order" onclick="TK.f.order(null)"><span class="ms sm">close</span></button>`}</div>`
    :`<div class="tks"><label class="search"><span class="ms">search</span><input id="tkOrd" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="tkOrdL" placeholder="${canFind()?'Order number, customer or phone':'Type the 8-digit order number'}" value="${esc(f.q)}" oninput="TK.f.find(this.value)" onkeydown="TK.f.key(event)"></label><div class="tksl" id="tkOrdL" role="listbox"></div></div>`;
  f.el.innerHTML=`<div class="tkf">
    <div><span class="fl" id="l-ord">${f.locked?'Order':'Order <i>optional, leave empty if it is not about an order</i>'}</span>${ord}${E('order')}</div>
    <div role="radiogroup" aria-labelledby="l-iss"><span class="fl" id="l-iss">${f.order?'What issue is the customer facing?':'What is the issue?'} <span class="req">*</span></span>
      <div class="iss">${Object.entries(ISSUES).map(([k,x])=>`<label class="isb"><input type="radio" name="tkIss" value="${k}" data-fk="i-${k}" ${f.issue===k?'checked':''} onchange="TK.f.issue('${k}')"><span class="ms">${x.ic}</span>${x.l}</label>`).join('')}</div>${E('issue')}</div>
    <div class="grid2"><div><label class="fl" for="tkTeam">Send to team <span class="req">*</span></label>
        <select class="inp" id="tkTeam" data-fk="team" onchange="TK.f.team(this.value)"><option value="">Choose a team</option>${Object.entries(TEAMS).map(([k,x])=>`<option value="${k}" ${f.team===k?'selected':''}>${x.n}</option>`).join('')}</select>${E('team')}${f.team&&!people.length?`<div class="hint pg-bad">Nobody in ${TEAMS[f.team].n} can log in right now. The ticket goes to the super admin after 1 day.</div>`:f.auto&&f.team?'<div class="hint">Picked from the issue. You can change it.</div>':''}</div>
      <div><label class="fl" for="tkTo">Person</label><select class="inp" id="tkTo" ${f.team?'':'disabled'} onchange="TK.f.to(this.value)"><option value="">${f.team?'Anyone in '+TEAMS[f.team].n:'Choose a team first'}</option>${people.filter(u=>u.id!==me.id).map(u=>`<option value="${u.id}" ${f.to===u.id?'selected':''}>${esc(u.n)}</option>`).join('')}</select></div></div>
    <div><label class="fl" for="tkTx">Describe the issue <span class="req">*</span></label><textarea class="inp" id="tkTx" data-fk="text" maxlength="1000" placeholder="${esc(i?i.ph:'Say what happened and what you need the team to do.')}" oninput="TK.f.text(this.value)">${esc(f.text)}</textarea>${E('text')}</div>
    <div class="grid2"><div><span class="fl" id="l-pri">Priority ${SUG}</span><div class="seg" role="group" aria-labelledby="l-pri">${[['normal','Normal'],['urgent','Urgent']].map(([k,l])=>`<button type="button" data-fk="p-${k}" class="${f.pri===k?'sel':''}" aria-pressed="${f.pri===k}" onclick="TK.f.pri('${k}')">${l}</button>`).join('')}</div></div>
      <div><span class="fl">Photos or files ${SUG}</span>${f.files.map((x,n)=>`<div class="fil">${x.src?`<img src="${x.src}" alt="">`:'<span class="ms">description</span>'}<span>${esc(x.n)}</span><button class="xbtn" type="button" aria-label="Remove ${esc(x.n)}" onclick="TK.f.unfile(${n})"><span class="ms sm">close</span></button></div>`).join('')}
        ${f.files.length<3?`<label class="filb"><input type="file" class="sr" data-fk="file" multiple accept="image/jpeg,image/png,application/pdf" onchange="TK.f.file(this.files)"><span class="ms">attach_file</span>Add a photo or PDF</label>`:''}${E('file')||'<div class="hint">Up to 3 files, 5 MB each</div>'}</div></div>
  </div>`;
  if(focus){ const x=f.el.querySelector(`[data-fk="${focus}"]`); x&&x.focus(); } }
function setIssue(k,quiet){ F.issue=k; delete F.err.issue; if(F.auto||!F.team){ const n=ISSUES[k].team; if(n!==F.team) F.to=''; F.team=n; F.auto=true; if(n) delete F.err.team; } if(!quiet) draw('i-'+k); }
let hits=[], hi=0;
const f={
  issue:k=>setIssue(k), team:v=>{ F.team=v; F.to=''; F.auto=false; delete F.err.team; draw('team'); }, to:v=>{ F.to=v; }, pri:k=>{ F.pri=k; draw('p-'+k); },
  text:v=>{ F.text=v; if(F.err.text&&v.trim()){ delete F.err.text; const e=document.getElementById('e-text'); e&&e.remove(); } },
  order:id=>{ const o=id&&ORDERS.find(x=>x.id===id); F.order=o?snap(o):null; F.q=''; delete F.err.order; draw(); const x=F.el.querySelector(o?'[name=tkIss]:checked,[name=tkIss]':'#tkOrd'); x&&x.focus(); },
  find:v=>{ F.q=v; const q=v.trim().toLowerCase().replace(/\s/g,''), box=document.getElementById('tkOrdL'), inp=document.getElementById('tkOrd'); hi=0;
    hits=!q?[]:canFind()?(q.length<2?[]:ORDERS.filter(o=>[o.id,o.customer.name,o.customer.phone].join(' ').toLowerCase().replace(/\s/g,'').includes(q)).slice(0,6)):ORDERS.filter(o=>o.id===q);
    const none=canFind()?q.length>1:q.length>7; box.innerHTML=hits.length?hits.map((o,n)=>`<button type="button" role="option" aria-selected="${n===0}" class="${n===0?'on':''}" onclick="TK.f.order('${o.id}')">${ordLine(snap(o))}</button>`).join(''):none?'<p>No order found. Check the number.</p>':'';
    box.classList.toggle('show',!!box.innerHTML); inp.setAttribute('aria-expanded',!!hits.length); },
  key:e=>{ if(!hits.length) return; if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); hi=(hi+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length; document.querySelectorAll('#tkOrdL button').forEach((b,n)=>{ b.classList.toggle('on',n===hi); b.setAttribute('aria-selected',n===hi); }); } else if(e.key==='Enter'){ e.preventDefault(); f.order(hits[hi].id); hits=[]; } },
  unfile:n=>{ F.files.splice(n,1); draw('file'); },
  file:async list=>{ const my=F; delete my.err.file; for(const x of [...list]){ if(my.files.length>=3){ my.err.file='You can add up to 3 files.'; break; }
      if(!/^(image\/(jpeg|png)|application\/pdf)$/.test(x.type)){ my.err.file=`${esc(x.name)} is not a JPG, PNG or PDF.`; continue; } if(x.size>5*1048576){ my.err.file=`${esc(x.name)} is larger than 5 MB.`; continue; }
      my.files.push({n:x.name,s:x.size,src:x.type.startsWith('image/')?await thumb(x):''}); } if(F===my) draw('file'); },
};
/* keep a small copy, so sample data fits in the browser's storage */
const thumb=file=>new Promise(r=>{ const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>{ const k=Math.min(1,900/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=im.width*k; c.height=im.height*k; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); r(c.toDataURL('image/jpeg',.7)); }; im.onerror=()=>{ URL.revokeObjectURL(u); r(''); }; im.src=u; });
function submit(){ const e=F.err={}; if(!F.order&&F.q.trim()) e.order='Pick the order from the list, or clear this box.'; if(!F.issue) e.issue='Choose what the issue is.'; if(!F.team) e.team='Choose the team that should fix it.'; if(!F.text.trim()) e.text='Describe the issue so the team can act on it.';
  if(Object.keys(e).length){ draw(); if(e.order) f.find(F.q); const x=F.el.querySelector(e.order?'#tkOrd':e.issue?'[name=tkIss]':e.team?'#tkTeam':'#tkTx'); x.focus(); return null; }
  const t=create(F); delete drafts[F.key]; return t; }
const clear=()=>{ delete drafts[F.key]; };
const sent=t=>`<div class="tkok"><span class="ms fill">check_circle</span><h2 tabindex="-1" id="tkOk">Ticket ${t.id} sent to ${TEAMS[t.team].n}</h2><p>${t.to?esc(user(t.to).n)+' has':'The team has'} been notified by email.</p>
  <dl><div><dt>Issue</dt><dd>${ISSUES[t.issue].l}</dd></div>${t.order?`<div><dt>Order</dt><dd>${t.order.id} · ${esc(t.order.name)}</dd></div>`:''}<div><dt>Reply due by</dt><dd>${when(t.due)}</dd></div></dl><p class="hint">No reply by then? It goes to the super admin automatically.</p></div>`;

/* ---------- inside an order (index.html) ---------- */
const chip=(id,k)=>`<button class="isc" onclick="TK.open('${id}','${k}')"><span class="ms">${ISSUES[k].ic}</span>${ISSUES[k].l}</button>`;
const row=t=>`<a class="tkr" href="tickets.html#t/${t.id}"><span class="grow"><b>${ISSUES[t.issue].l}</b><small>${t.id} · ${TEAMS[t.team].n} · ${progress(t)}</small></span>${t.pri==='urgent'?'<span class="ttag red">Urgent</span>':''}${tag(t)}<span class="ms sm">chevron_right</span></a>`;
function orderSec(o){ const L=forOrder(o.id), wait=late(o)&&(o.status==='new'||o.status==='preorder');
  /* opens by itself only when there is something to see: an open ticket, or a restaurant that has not answered */
  const on=ACC.tk??(wait||L.some(t=>t.st!=='resolved'));
  return `<section class="sec" id="tkSec"><div class="sec-h acch">${accBtn('tk','confirmation_number',`Tickets${L.length?` <span class="tag grey plain">${L.length}</span>`:''}`,on)}<button class="btn btn-sm btn-sec" onclick="TK.open('${o.id}')"><span class="ms">add</span>Raise ticket</button><span class="ms accv">expand_more</span></div><div class="sec-b tksec" id="acc-tk" ${on?'':'hidden'}>
    ${wait?`<div class="note"><span class="ms">call</span><div><b>The restaurant has not accepted this order.</b> Call ${esc(o.partner.n)} on <a href="tel:${o.partner.ph.replace(/\s/g,'')}">${o.partner.ph}</a>, or raise a ticket.</div></div>`:''}
    ${L.length?`<div class="tkl">${L.map(row).join('')}</div>`:''}
    <div><span class="fl">${L.length?'Another issue with this order?':'What issue is the customer facing?'}</span><div class="iscs">${Object.keys(ISSUES).map(k=>chip(o.id,k)).join('')}</div></div></div></section>`; }
function open(id,issue){ const o=ORDERS.find(x=>x.id===id); closeMenus();
  modal(`<div class="mdl-h"><h3>Raise ticket</h3><button class="xbtn" onclick="closeModal()" aria-label="Close"><span class="ms sm">close</span></button></div><div class="mdl-b" id="tkBox"></div>
    <div class="mdl-f"><button class="btn btn-sec2" onclick="TK.cancel()">Cancel</button><button class="btn btn-primary" onclick="TK.send('${id}')"><span class="ms">send</span>Raise ticket</button></div>`); $('#mdl').classList.add('tkm'); form($('#tkBox'),{order:o,issue}); }
function send(id){ const t=submit(); if(!t) return; ACC.tk=undefined; render(); if(S.open) drawer();
  $('#mdl').innerHTML=`<div class="mdl-b" style="padding-top:28px">${sent(t)}</div><div class="mdl-f"><a class="btn btn-sec2" href="tickets.html#t/${t.id}">View ticket</a><button class="btn btn-primary" onclick="closeModal()">Back to order</button></div>`; $('#tkOk').focus(); }
const cancel=()=>{ clear(); closeModal(); };
const orderLog=o=>forOrder(o.id).map(t=>({t:t.at,txt:`Ticket <b>${t.id}</b> raised by ${esc(user(t.by).n)}: ${ISSUES[t.issue].l}`}));
const mark=o=>{ const n=forOrder(o.id).filter(t=>t.st!=='resolved').length; return n?`<span class="ms xs tkmk" role="img" title="${n} open ticket${n>1?'s':''}" aria-label="${n} open ticket${n>1?'s':''}">confirmation_number</span>`:''; };

return {TEAMS,ROLES,USERS,inTeamNow,openFor,addUser,editUser,setUser,dropInvite,ISSUES,ST,SUG,REFUND_DAYS,f,user,clock,ava,first,when,ago,toName,snap,left,ordLine,tick,isSuper,inTeam,canSee,canAct,canRefund,canSend,raised,teamList,forOrder,waiting,unread,see,lastMsg,tag,progress,accept,reply,resolve,reopen,move,emailed,shell,seeAs,skip,reset,toggleSug,form,submit,clear,sent,orderSec,open,send,cancel,orderLog,mark,
  get me(){return me;}, all:()=>T, byId:id=>T.find(t=>t.id===id), skewed:()=>get('dgSkew',0)>0};
})();
