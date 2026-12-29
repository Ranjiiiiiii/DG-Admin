/* =========================================================
   ROLES AND PAGE ACCESS — loaded by every page, before its other scripts.
   Keeps the roles, the admin users and who is logged in, hides the menus a role
   cannot open, and marks pages a role can only look at.
   Roles are managed on admin-users.html#roles. Everything is kept in
   sessionStorage, so it lasts until the browser tab is closed.
   ========================================================= */
const AC=(()=>{
const HOUR=36e5;
const get=(k,d)=>{ try{ const v=sessionStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } };
const put=(k,v)=>{ try{ sessionStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } };
const X=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- every menu and its pages, in sidebar order ----------
   page: [key, name, address, view]  view:1 = there is nothing to edit on it.
   A page without an address is not designed yet. */
const MENUS=[
  {n:'Dashboard',ic:'dashboard',g:'Core Management',p:[['dash','Dashboard','',1]]},
  {n:'Partner',ic:'handshake',p:[['p.list','Partner List','partners.html'],['p.offers','Offers & Coupons','offers.html'],['p.charges','Delivery & Charges','delivery-charges.html'],['p.hours','Opening Hours','opening-hours.html'],['p.cuisines','Cuisines','cuisines.html'],['p.faqs','FAQs','faqs.html']]},
  {n:'Products (Items)',ic:'fastfood',p:[['i.items','Items','items.html'],['i.cats','Categories','categories.html']]},
  {n:'Add On',ic:'playlist_add',p:[['addon','Add On','']]},
  {n:'Orders',ic:'assignment_turned_in',p:[['o.live','Live Orders','index.html#live'],['o.all','All Orders','index.html#all'],['o.partners','Partner Wise Orders','index.html#partners'],['o.tables','Table Booking','index.html#tables']]},
  {n:'Tickets',ic:'confirmation_number',lock:'tickets',p:[]},
  {n:'Grocery',ic:'local_grocery_store',p:[['grocery','Grocery','']]},
  {n:'Reports',ic:'summarize',g:'System',p:[['reports','Summary Report','reports.html',1]]},
  {n:'Payments & Invoice',ic:'receipt_long',p:[['pay','Payments & Invoice','']]},
  {n:'Marketing',ic:'campaign',p:[['m.report','Customer Report','marketing.html'],['m.emails','Email Templates','email-templates.html'],['m.seo','SEO Meta Tags','seo.html']]},
  {n:'Reviews',ic:'reviews',p:[['reviews','Reviews','']]},
  {n:'Partner Users',ic:'group',g:'Users',p:[['u.partner','Partner Users','partner-users.html#list'],['u.emp','Partner Employees','partner-users.html#employees']]},
  {n:'Admin Users',ic:'admin_panel_settings',lock:'super',p:[]},
  {n:'Internal Users',ic:'groups',p:[['u.internal','Internal Users','']]},
  {n:'Partner Requests',ic:'person_add',p:[['u.requests','Partner Requests','']]},
  {n:'Partner Portal',ic:'storefront',g:'Portals',p:[['x.partner','Partner Portal','',1]]},
  {n:'Driver Portal',ic:'two_wheeler',p:[['x.driver','Driver Portal','',1]]},
];
const PAGES={}; MENUS.forEach(m=>m.p.forEach(([k,n,url,view])=>PAGES[k]={k,n,url,max:view?1:2,m}));
const LV=['No access','View only','Full access'];
/* actions that need their own yes, because they cannot be undone */
const MAY={refund:{n:'Refund customers',d:'On orders they can edit, and on tickets sent to them'},del:{n:'Delete orders',d:'Removes a test or duplicate order for good'}};

/* p = page key → 1 view only, 2 full access (missing = no access) · recv = tickets can be sent to this role */
const seedRoles=()=>[
  {id:'super',n:'Super Admin',ic:'shield_person',d:'Runs the whole panel',p:{},may:{refund:1,del:1}},
  {id:'care',n:'Customer Care',ic:'support_agent',d:'Answers customers and raises tickets for them',p:{'o.all':1},recv:1,may:{}},
  {id:'fin',n:'Finance',ic:'account_balance',d:'Refunds and payment problems',p:{},recv:1,may:{refund:1}},
  {id:'tech',n:'Technical',ic:'build',d:'App and website problems',p:{},recv:1,may:{}},
  {id:'mkt',n:'Marketing',ic:'campaign',d:'Offers, emails and SEO',p:{'p.offers':2,'m.report':2,'m.emails':2,'m.seo':2},recv:1,may:{}},
  {id:'hotel',n:'Hotel Maintenance',ic:'storefront',d:'Contacts restaurants about their orders',p:{},recv:1,may:{}},
];
const seedUsers=()=>{ const now=Date.now(), D=24*HOUR; return [
  ['steve','Steve Harrington','super',0.1,620],['aisha','Aisha Rahman','care',0.4,410],['callum','Callum Reid','care',1.5,265],
  ['meera','Meera Nair','fin',3,390],['owen','Owen Clarke','fin',7,140],['rahul','Rahul Menon','tech',2,388],['jess','Jess Palmer','tech',26,96],
  ['lena','Lena Fischer','mkt',20,301],['tom','Tom Walsh','mkt',75,120],['karim','Karim Haddad','hotel',5,210],['nicole','Nicole Boyd','hotel',30,88],
  ['priya','Priya Shah','care',0,1,'inv'],['daniel','Daniel Price','care',24*41,330,'off'],
].map(([id,n,role,h,d,st='on'],i)=>({id,n,role,st,email:n.toLowerCase().replace(' ','.')+'@deliveryguru.co.uk',ph:'07700 900'+(114+i*37),last:st==='inv'?0:now-h*HOUR,added:now-d*D})); };
const SEE_AS=['steve','aisha','meera','rahul','karim','lena'];

const ALL=get('dgRoles',null)||seedRoles();               // deleted roles stay here (gone:1), so old tickets keep their team name
const roles=()=>ALL.filter(r=>!r.gone);
const role=id=>ALL.find(r=>r.id===id)||ALL[0];
/* teams a ticket can be sent to. Roles that no longer get tickets can still be looked up, but are not listed */
const TEAMS={};
function sync(){ Object.keys(TEAMS).forEach(k=>delete TEAMS[k]); ALL.forEach(r=>{ if(r.id==='super') return; delete TEAMS[r.id]; Object.defineProperty(TEAMS,r.id,{value:{n:X(r.n),ic:r.ic},enumerable:!!r.recv&&!r.gone,configurable:true}); }); USERS.forEach(fixU); put('dgRoles',ALL); put('dgUsers',USERS); }
const fixU=u=>{ if(u.role==='dept') u.role=u.team; const r=role(u.role); u.role=r.id; u.team=r.id==='super'?'admin':r.id; u.title=X(r.n); return u; };
const USERS=get('dgUsers',null)||seedUsers(); sync();
const usersIn=id=>USERS.filter(u=>u.role===id);
const user=id=>USERS.find(u=>u.id===id)||USERS[0];
let me=user(get('dgUser','steve'));

/* ---------- questions the pages ask ---------- */
const isSuper=(r=role(me.role))=>r.id==='super';
const lvl=(k,r=role(me.role))=>isSuper(r)?2:Math.min(r.p[k]||0,PAGES[k]?PAGES[k].max:0);
/* the permission only counts where the role can act on orders or gets tickets */
const canUse=(k,r)=>isSuper(r)||(k==='refund'?!!r.recv||lvl('o.all',r)>1||lvl('o.live',r)>1||lvl('o.partners',r)>1:lvl('o.all',r)>1||lvl('o.live',r)>1||lvl('o.partners',r)>1);
const may=(k,r=role(me.role))=>isSuper(r)||(!!(r.may||{})[k]&&canUse(k,r));

/* ---------- words for what a role can open ---------- */
/* [{n,l}] : a whole menu at one level is one entry, otherwise its pages */
function opens(r){ const out=[]; MENUS.forEach(m=>{ const L=m.p.map(([k,n])=>({n,l:lvl(k,r),x:PAGES[k].max})).filter(x=>x.l); if(!L.length) return;
  const same=L.length===m.p.length&&L.every(x=>x.l===Math.min(x.x,Math.max(...L.map(y=>y.l)))); if(same) out.push({n:m.n,l:Math.max(...L.map(y=>y.l))}); else L.forEach(x=>out.push({n:x.n,l:x.l})); }); return out; }
function brief(r,max=2){ if(isSuper(r)) return 'Every menu'; const L=opens(r), t=L.slice(0,max).map(x=>X(x.n)+(x.l===1&&!['Dashboard','Reports','Partner Portal','Driver Portal'].includes(x.n)?' (view only)':'')); return t.concat('Tickets').join(', ')+(L.length>max?` and ${L.length-max} more`:''); }

/* ---------- where this page sits, and where to go instead ---------- */
const FILES={'partners':'p.list','partner-view':'p.list','add-partner':'p.list','offers':'p.offers','offer-new':'p.offers','faqs':'p.faqs','opening-hours':'p.hours','delivery-charges':'p.charges','cuisines':'p.cuisines','partner-cuisines':'p.cuisines','items':'i.items','item-new':'i.items','categories':'i.cats','category-new':'i.cats','marketing':'m.report','email-templates':'m.emails','email-template':'m.emails','seo':'m.seo','reports':'reports'};
const FORMS=['add-partner','offer-new','item-new','category-new','email-template']; // add and edit forms: nothing to look at without full access
const file=()=>(location.pathname.split('/').pop()||'index.html').replace('.html','');
const here=()=>{ const f=file(); if(f==='partner-users') return /^#emp/.test(location.hash)?'u.emp':'u.partner'; if(f!=='index') return FILES[f]||''; const v=(location.hash||'#all').slice(1).split('/')[0]; return PAGES['o.'+v]?'o.'+v:'o.all'; };
const first=m=>m.p.find(([k])=>lvl(k))||null;
function home(){ if(isSuper()) return 'index.html#all'; const l=Object.values(PAGES).filter(p=>p.url&&lvl(p.k)), p=l.find(p=>p.k==='o.all')||l[0]; return p?p.url:'tickets.html#'+(role(me.role).recv?'team':'history'); }
function goHome(reload){ const [f,h='']=home().split('#'); if(f===file()+'.html'){ location.hash='#'+h; if(reload) location.reload(); } else location.replace(home()); }
function deny(name){ put('dgDenied','open '+name); if(home().split('#')[0]===file()+'.html') told(); goHome(); }
function told(){ const n=get('dgDenied',''); if(!n) return; sessionStorage.removeItem('dgDenied'); const b=document.getElementById('toasts'); if(!b) return;
  const el=document.createElement('div'); el.className='toast'; el.setAttribute('role','status'); el.innerHTML=`<span class="ms">lock</span><span class="grow">Your role can't ${X(n)}</span>`; b.appendChild(el); setTimeout(()=>el.remove(),4500); }

/* ---------- sidebar: only the menus this role can open ---------- */
const ALIAS={'Offers':'p.offers','User List':'u.partner','Employee List':'u.emp'}, ADDS={'Add Partner':'p.list','Add User':'u.partner','Add Employee':'u.emp'}; Object.values(PAGES).forEach(p=>ALIAS[p.n]=ALIAS[p.n]||p.k);
function nav(){ if(isSuper()) return; const off=(e,x)=>e.classList.toggle('hide',x);
  document.querySelectorAll('.side .mi').forEach(mi=>{ const m=MENUS.find(m=>m.n===mi.querySelector('.lbl').textContent.trim()), box=mi.parentElement.classList.contains('items')?mi:mi.parentElement; if(!m) return;
    if(m.lock){ off(box,m.lock==='super'); return; } const p=first(m); off(box,!p); if(p&&mi.tagName==='A') mi.setAttribute('href',p[2]||'#'); });
  document.querySelectorAll('.side .sub a').forEach(a=>{ const t=[...a.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(); if(ADDS[t]) off(a,lvl(ADDS[t])<2); else if(ALIAS[t]) off(a,!lvl(ALIAS[t])); });
  document.querySelectorAll('a.crumb[href]').forEach(a=>{ const k=FILES[a.getAttribute('href').replace(/\.html.*/,'')]; if(k&&!lvl(k)) a.removeAttribute('href'); }); // no link to a page they cannot open
  document.querySelectorAll('.side nav>div,.side .foot').forEach(g=>off(g,![...g.querySelectorAll('.items>*')].some(x=>!x.classList.contains('hide')))); }

/* ---------- view only: the page opens, but its changing buttons are switched off ---------- */
const DOES=/^(add|new|save|create|edit|delete|remove|duplicate|publish|send|activate|deactivate|de-activate|upload|replace|update|accept|reject|approve|assign|import|mark|complete|cancel booking|confirm|submit|move|resend|rename|reorder|go live|write|generate|refund|walk-in)\b/i;
const label=e=>{ const c=e.cloneNode(true); c.querySelectorAll('.ms,.sr').forEach(x=>x.remove()); return (c.textContent.trim()||e.getAttribute('aria-label')||e.title||'').trim(); };
const skip='.side,.who,.notes,.notes-fab,.toasts,[onclick*="TK."],[onclick*="addNote"],[onclick*="closeM"]';
const opener=e=>e.hasAttribute('aria-expanded')||/expand_more|expand_less|arrow_drop_down/.test(e.textContent); // only opens something
const changes=e=>!e.closest(skip)&&!opener(e)&&(e.matches('input.sw,input[type=file]')||(e.matches('button,a,label')&&DOES.test(label(e))));
const ro=()=>{ const k=here(); return !!k&&lvl(k)===1&&PAGES[k].max>1; };
let paint=0;
function look(){ paint=0; const on=ro(); document.body.classList.toggle('r-ro',on); let t=document.getElementById('roTag'); const h=document.querySelector('.bodyhead h1');
  if(on&&!t&&h){ h.insertAdjacentHTML('afterend','<span class="rotag" id="roTag" title="Your role can look at this page but not change it"><span class="ms">visibility</span>View only</span>'); } else if(!on&&t) t.remove();
  document.querySelectorAll(on?'button,a.btn,a.opt,label.btn,input.sw,input[type=file]':'.ro-x').forEach(e=>{ const x=on&&changes(e); if(e.classList.contains('ro-x')!==x){ e.classList.toggle('ro-x',x); x?e.setAttribute('aria-disabled','true'):e.removeAttribute('aria-disabled'); } }); }
function stop(e){ if(!ro()) return; const t=e.target.closest&&e.target.closest('button,a,label,input'); if(!t||!changes(t)) return; e.preventDefault(); e.stopImmediatePropagation(); if(e.type==='click') note(); }
function note(){ const b=document.getElementById('toasts'); if(!b||b.querySelector('.ro-t')) return; const el=document.createElement('div'); el.className='toast ro-t'; el.setAttribute('role','status'); el.innerHTML='<span class="ms">visibility</span><span class="grow">View only. Your role can\'t change this page.</span>'; b.appendChild(el); setTimeout(()=>el.remove(),3000); }

/* ---------- top-right user, with "see the panel as" for the prototype ---------- */
const initials=n=>X(n.split(' ').map(x=>x[0]).join('').slice(0,2));
const ava=u=>`<span class="tava t-${u.team}" aria-hidden="true">${initials(u.n)}</span>`;
const inMenu=u=>u.id===me.id||(u.st==='on'&&SEE_AS.includes(u.id))||(u.st!=='off'&&(u.mine||role(u.role).mine));
function shell(){ document.body.classList.toggle('nosug',!!get('dgNoSug',false)); nav(); look();
  const w=document.querySelector('.who'); if(!w) return; const photo=me.id==='steve'&&w.querySelector('.ava.photo');
  w.innerHTML=`<button class="whob" id="whoB" aria-haspopup="menu" aria-expanded="false" aria-label="${X(me.n)}, ${me.title}. See the panel as someone else"><span class="tx"><span class="nm">${X(me.n)}</span><span class="rl">${me.id==='steve'?'Managing Director · ':''}${me.title}</span></span><span class="ava${photo?' photo':''}">${photo?'':initials(me.n)}</span><span class="ms sm">expand_more</span></button>
    <div class="menu right whom" role="menu"><p>Prototype only: see the panel as</p>${USERS.filter(inMenu).map(u=>`<button class="opt ${u.id===me.id?'sel':''}" role="menuitemradio" aria-checked="${u.id===me.id}" onclick="AC.seeAs('${u.id}')">${ava(u)}<span><b>${X(u.n)}</b><small>${u.title} · ${brief(role(u.role),1)}</small></span></button>`).join('')}</div>`;
  const b=w.querySelector('#whoB'), m=w.querySelector('.whom'); b.onclick=e=>{ e.stopPropagation(); b.setAttribute('aria-expanded',m.classList.toggle('show')); }; }
function shut(focus){ document.querySelectorAll('.whom.show').forEach(m=>{ m.classList.remove('show'); m.previousElementSibling.setAttribute('aria-expanded',false); if(focus) m.previousElementSibling.focus(); }); }
document.addEventListener('click',e=>{ if(!e.target.closest('.who')) shut(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') shut(1); });
function seeAs(id){ put('dgUser',id); me=user(id); me.st='on'; me.last=Date.now()+get('dgSkew',0); put('dgUsers',USERS); // the first login accepts the invite
  if(isSuper()) location.reload(); else goHome(1); }

/* ---------- changes made on Role Management ---------- */
function saveRole(id,d){ let r=id&&ALL.find(r=>r.id===id); if(r) Object.assign(r,d); else { r={id:'r'+Date.now(),ic:'badge',mine:1,...d}; ALL.push(r); } sync(); return r; }
function dropRole(id){ role(id).gone=1; sync(); }

/* ---------- start ---------- */
const k0=here(); let out=false;
if(k0&&!lvl(k0)){ out=true; deny(PAGES[k0].n); }
else if(k0&&lvl(k0)<2&&FORMS.includes(file())){ out=true; put('dgDenied','add or edit on '+PAGES[k0].n); location.replace(PAGES[k0].url); }
shell(); if(!out) told();
window.addEventListener('hashchange',look);
['click','change'].forEach(t=>document.addEventListener(t,stop,true));
if(!isSuper()) new MutationObserver(()=>{ if(!paint) paint=setTimeout(look,30); }).observe(document.body,{childList:true,subtree:true});

return {MENUS,PAGES,LV,MAY,TEAMS,USERS,HOUR,get,put,roles,role,usersIn,user,isSuper,lvl,may,canUse,opens,brief,fixU,sync,ava,initials,shell,nav,seeAs,home,goHome,deny,saveRole,dropRole,get me(){return me;}};
})();
