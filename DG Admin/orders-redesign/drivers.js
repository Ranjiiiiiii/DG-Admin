/* Drivers: who delivers each order, and where they are from start to end.
   Used by index.html, after orders-data.js and tickets.js.

   An accepted delivery order gets the nearest free driver. o.drv holds the trip:
     id    driver            at   assigned (the trip starts)
     arr   reached the restaurant        a / b   length of leg 1 (to restaurant) and leg 2 (to customer), ms
     lost  time of the last signal, when the driver's phone stops sending its location
   Order Picked and On the way are the order's own steps (o.stageAt.picked / onway).

   PROTOTYPE ONLY: positions are worked out from the clock on a drawn street map. In the real panel the
   Driver Portal app sends GPS points and a map service draws the streets. */
const DRV = (() => {
  const MIN=60000, MAX=3; // a driver can hold up to 3 orders
  const hash = s => { let h=2166136261; for(const c of String(s)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } h^=h>>>13; h=Math.imul(h,0x5bd1e995); return (h^h>>>15)>>>0; };
  const rng = s => { let x=hash(s)%2147483646+1; return ()=>(x=x*16807%2147483647)/2147483647; };
  const clamp = v => Math.max(0,Math.min(1,v));

  /* ---- drivers ---- */
  const VEH={Car:'directions_car',Scooter:'two_wheeler',Bike:'directions_bike'};
  const F=['Jamie Boyle','Nadia Iqbal','Scott Murray','Ola Nowak','Craig Donnelly','Hamza Sheikh','Leanne Ferguson','Tomasz Zielinski','Erin Docherty','Dean McAllister','Bilal Mahmood','Rhona Kerr'];
  const names = BUSY ? F.concat(F.flatMap((a,i)=>[1,5,8].map(k=>a.split(' ')[0]+' '+F[(i+k)%F.length].split(' ')[1]))) : F;
  const LIST = names.map((n,i)=>({id:'d'+(i+1),n,v:['Car','Scooter','Car','Bike'][i%4],ph:'07700 900'+String(101+i*7).padStart(3,'0')}));
  const get = id => LIST.find(d=>d.id===id);
  const short = d => d.n.split(' ')[0]+' '+d.n.split(' ')[1][0]+'.';
  const ini = d => d.n.split(' ').map(x=>x[0]).join('');
  const load = (d,not) => ORDERS.filter(o=>o!==not&&o.drv&&o.drv.id===d.id&&['kitchen','ready'].includes(o.status)).length;

  /* ---- street map: a grid of slightly bent roads, the same for every order of one restaurant ---- */
  const GX=33, GY=19, SP=90, R=[16,9], MI=.28; // restaurant sits in the middle; one block = 0.28 miles
  const HN=['Mill Street','Station Road','High Street','Victoria Road','Church Street','Park Avenue','Glasgow Road'], VN=['Main Street','Kirk Lane','Bridge Street','Union Street','Queen Street','Castle Road','Academy Street','Wellington Street'];
  const cities={};
  function city(p){ return cities[p.n] || (cities[p.n]=(()=>{ const r=rng('city'+p.n), N=[]; for(let i=0;i<GX;i++){ N[i]=[]; for(let j=0;j<GY;j++) N[i][j]=[i*SP+(r()-.5)*30,j*SP+(r()-.5)*30]; }
    const parks=[]; for(let k=0;k<34;k++) parks.push([Math.floor(r()*(GX-2)),Math.floor(r()*(GY-2)),r()<.4?2:1]);
    const rv=R[1]+(r()<.5?-1:1)*(3+Math.floor(r()*2)), river=[]; for(let i=0;i<GX;i+=2) river.push([i*SP,(rv+.5)*SP+(r()-.5)*70]);
    return {N,parks,river}; })()); }
  /* route between two crossings: along, then up or down, then along again */
  function walk(a,b,t){ const P=[a.slice()], go=(k,to)=>{ const c=P[P.length-1].slice(); while(c[k]!==to){ c[k]+=Math.sign(to-c[k]); P.push(c.slice()); } };
    const m=a[0]+Math.round((b[0]-a[0])*t); go(0,m); go(1,b[1]); go(0,b[0]); return P; }
  const geo={};
  function trip(o){ const key=o.id+o.drv.id; if(geo[key]) return geo[key];
    const r=rng('to'+o.id), q=rng('from'+key), c=city(o.partner), sx=r()<.5?-1:1, sy=r()<.5?-1:1;
    const C=[R[0]+sx*(3+Math.floor(r()*3)),R[1]+sy*(1+Math.floor(r()*2))], D=[R[0]-sx*(1+Math.floor(q()*3)),R[1]-sy*(1+Math.floor(q()*2))];
    const leg=cells=>{ const pts=cells.map(([i,j])=>c.N[i][j]), len=[0]; for(let k=1;k<pts.length;k++) len[k]=len[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]); return {cells,pts,len,L:len[len.length-1]}; };
    return geo[key]={A:leg(walk(D,R,q()<.5?0:1)),B:leg(walk(R,C,.3+r()*.5))}; }
  function along(l,f){ const s=f*l.L; let k=1; while(k<l.len.length-1&&l.len[k]<s) k++; const t=(s-l.len[k-1])/(l.len[k]-l.len[k-1]||1), a=l.pts[k-1], b=l.pts[k], [ci,cj]=l.cells[k-1], hz=l.cells[k][1]===cj;
    return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], road: hz?HN[cj%HN.length]:VN[ci%VN.length]}; }
  const miles = l => l/SP*MI, milesTo = (o,d) => miles(trip({id:o.id,partner:o.partner,drv:{id:d.id}}).A.L);

  /* ---- assigning ---- */
  function put(o,id,at){ o.drv={id,at}; const g=trip(o); o.drv.a=Math.round(miles(g.A.L)*5+1)*MIN; o.drv.b=Math.round(miles(g.B.L)*5+1)*MIN; return o.drv; }
  function best(o){ return LIST.map(d=>({d,n:load(d,o),mi:milesTo(o,d)})).filter(x=>x.n<MAX).sort((a,b)=>(a.n-b.n)||(a.mi-b.mi))[0]; }
  /* called when an order is accepted. Returns the driver, or null when nobody is free */
  function assign(o){ if(o.type!=='delivery'||o.drv) return null; const x=best(o); if(!x) return null;
    put(o,x.d.id,Date.now()); o.log.push({t:Date.now()+1,txt:`Assigned to driver <b>${esc(x.d.n)}</b>, ${x.mi.toFixed(1)} miles from the restaurant`,sys:true}); return x.d; }
  const none = o => o.type==='delivery' && !o.drv && ['kitchen','ready'].includes(o.status);
  const canChange = o => ['kitchen','ready'].includes(o.status) && !o.stageAt.picked;
  const hasRoute = o => !!o.drv && (['kitchen','ready'].includes(o.status) || !!(o.stageAt.onway&&o.stageAt.completed));

  /* ---- where the driver is ---- */
  function pos(o,T=Date.now()){ const d=o.drv, s=o.stageAt, g=trip(o); if(d.lost&&!s.completed) T=Math.min(T,d.lost);
    const arr=d.arr||d.at+d.a, a=clamp((T-d.at)/(arr-d.at||1)), end=s.completed||(s.onway||0)+d.b, b=s.onway&&T>s.onway?clamp((T-s.onway)/(end-s.onway||1)):0;
    const w=a<1?along(g.A,a):along(g.B,b), done=(a*g.A.L+b*g.B.L)/(g.A.L+g.B.L), left=a<1?g.A.L*(1-a):g.B.L*(1-b);
    const ph = s.completed&&T>=s.completed?'done' : s.onway&&T>=s.onway?(b<1?'way':'door') : s.picked&&T>=s.picked?'picked' : a<1?'to':'wait';
    return {...w,ph,done,left:miles(left),lost:!!d.lost&&!s.completed}; }
  const SHORT={to:'to restaurant',wait:'at restaurant',picked:'picked up',way:'on the way',door:'at the door',done:'delivered'};
  function says(o,x){ const c=esc(o.customer.name.split(' ')[0]), r=esc(o.partner.n);
    return {to:`Going to ${r}`,wait:`At ${r}, waiting for the food`,picked:`Has the food, leaving ${r}`,way:`On the way to ${c}`,door:`At ${c}'s address`,done:`Delivered to ${c}`}[x.ph]; }
  const near = (o,x) => x.ph==='to'?`${x.road} · ${x.left.toFixed(1)} miles from the restaurant` : x.ph==='way'?`${x.road} · ${x.left.toFixed(1)} miles from the customer` : x.ph==='door'||x.ph==='done'?esc(o.customer.addr) : esc(o.partner.addr);
  function eta(o){ const d=o.drv, s=o.stageAt, now=Date.now(); if(s.completed) return s.completed; if(s.onway) return Math.max(now,s.onway+d.b); if(s.picked) return Math.max(now,d.go||s.picked+MIN)+d.b;
    const food = s.ready||Math.max(now+2*MIN,o.due-d.b-4*MIN); return Math.max(now,d.arr||d.at+d.a,food)+2*MIN+d.b; }
  function etaBits(o,x){ const t=eta(o), l=Math.round((t-o.due)/MIN), dn=x.ph==='done';
    return {big: dn?`Delivered ${fmtTime(t)}`:x.ph==='door'?'Arrived':`Arrives about ${fmtTime(t)}`, bad:l>2, sub: l>2?`${fmtDur(l)} after the due time (${fmtTime(o.due)})`:`On time · due ${fmtTime(o.due)}`}; }

  /* ---- the driver's own steps, as the Driver Portal would send them ---- */
  function sync(o){ const d=o.drv, s=o.stageAt, now=Date.now(); if(!d||d.lost||!['kitchen','ready'].includes(o.status)) return false; let ch=false;
    if(!d.arr&&now>=d.at+d.a){ d.arr=d.at+d.a; o.log.push({t:d.arr,txt:`<b>${esc(get(d.id).n)}</b> arrived at <b>${esc(o.partner.n)}</b>`}); ch=true; }
    if(o.status==='ready'&&d.arr&&!s.picked){ const t=Math.max(d.arr,s.ready)+MIN; if(now>=t){ pickUp(o,t); ch=true; } }
    if(s.picked&&!s.onway){ const t=d.go||s.picked+MIN; if(now>=t){ pickUp(o,null,t); ch=true; } }
    return ch; }

  /* ---- sample trips for the orders that already exist ---- */
  (()=>{ const K=ORDERS.filter(o=>o.type==='delivery'&&o.status==='kitchen').sort((a,b)=>a.placed-b.placed);
    ORDERS.forEach(o=>{ const s=o.stageAt; if(o.type!=='delivery'||!s.kitchen||o===K[0]) return; const live=['kitchen','ready'].includes(o.status);
      if(live&&s.picked&&NOW-s.ready<8*MIN){ const set=(k,f)=>{ if(!s[k]) return; const t=s.kitchen+(NOW-s.kitchen)*f; o.log.forEach(l=>{ if(l.t===s[k]) l.t=t; }); s[k]=t; }; set('onway',.8); set('picked',.76); set('ready',.6); } // give the sample trip some history
      const x=live?best(o):{d:LIST[hash(o.id)%LIST.length]}; if(!x) return; const d=put(o,x.d.id,s.kitchen+15000);
      o.log.push({t:d.at,txt:`Assigned to driver <b>${esc(x.d.n)}</b>`,sys:true});
      if(s.picked){ d.arr=Math.max(d.at+(s.picked-d.at)*.5,Math.min(d.at+d.a,s.picked-MIN)); o.log.push({t:d.arr,txt:`<b>${esc(x.d.n)}</b> arrived at <b>${esc(o.partner.n)}</b>`}); }
      if(!live) return;
      if(s.onway) d.b=Math.max(d.b,(NOW-s.onway)/.45); else if(s.picked) d.go=NOW+3*MIN;           // part of the way there / about to leave
      else if(o.status==='ready') d.a=NOW-d.at+4*MIN;                                               // food is ready, driver still 4 min away
      else if(o===K[1]){ d.a=NOW-d.at+3*MIN; d.lost=NOW-4*MIN; o.log.push({t:d.lost,txt:`No signal from <b>${esc(x.d.n)}</b>'s phone`,sys:true}); } }); })();

  /* ---- drawing ---- */
  const maps=new Set();
  /* redraw a map when its box changes size: window resized, phone turned, fonts loaded late */
  const ro=new ResizeObserver(L=>L.forEach(({target:el})=>{ if(!el.isConnected){ ro.unobserve(el); return maps.delete(el); }
    if(el._m&&(el.clientWidth!==el._w||el.clientHeight!==el._h)){ const big=el.id==='trkMap'; mount(el,el._m.o,big); if(big&&T.at!==null) move(el,T.at); } }));
  /* fills a box with the map: streets, the whole route, the part already driven, pins and the driver */
  function mount(el,o,full){ const g=trip(o), c=city(o.partner), w=el.clientWidth, h=el.clientHeight; if(!w||!h) return;
    const P=[...g.A.pts,...g.B.pts], xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const px=full?80:60, pt=full?70:44, pb=full?(w<560?135:95):44, k=Math.min((w-2*px)/(x1-x0||1),(h-pt-pb)/(y1-y0||1),1.5), ox=w/2-(x0+x1)/2*k, oy=(pt+h-pb)/2-(y0+y1)/2*k;
    const m=p=>[p[0]*k+ox,p[1]*k+oy], pth=a=>'M'+a.map(p=>m(p).map(v=>v.toFixed(1)).join(' ')).join('L'), rw=full?Math.max(7,11*k):Math.max(4,10*k);
    const roads=[]; for(let j=0;j<GY;j++) roads.push([c.N.map(col=>col[j]),j%4===1]); for(let i=0;i<GX;i++) roads.push([c.N[i],i%5===1]);
    const used=new Set([...g.A.cells,...g.B.cells].map(String)), lab=[], at=[];
    if(full){ const put1=(a,b,t)=>{ const [ax,ay]=m(a),[bx,by]=m(b), cx=(ax+bx)/2, cy=(ay+by)/2; if(cx<50||cx>w-50||cy<20||cy>h-60||at.some(q=>Math.abs(q[0]-cx)<70&&Math.abs(q[1]-cy)<50)) return false; at.push([cx,cy]); let an=Math.atan2(by-ay,bx-ax)*180/Math.PI; if(an>90||an<-90) an+=180; lab.push(`<text x="${cx.toFixed(0)}" y="${cy.toFixed(0)}" transform="rotate(${an.toFixed(1)} ${cx.toFixed(0)} ${cy.toFixed(0)})" dy="3.5">${t}</text>`); return true; };
      for(let j=0;j<GY;j++) for(let n=0;n<GX-1;n++){ const i=(n*7+j*3)%(GX-1); if(used.has([i,j]+'')||used.has([i+1,j]+'')) continue; if(put1(c.N[i][j],c.N[i+1][j],HN[j%HN.length])) break; }
      for(let i=0;i<GX;i+=2) for(let n=0;n<GY-1;n++){ const j=(n*5+i)%(GY-1); if(used.has([i,j]+'')||used.has([i,j+1]+'')) continue; if(put1(c.N[i][j],c.N[i][j+1],VN[i%VN.length])) break; } }
    const all=pth([...g.A.pts,...g.B.pts.slice(1)]);
    const pin=(p,cls,ic,t)=>{ const [x,y]=m(p); return `<div class="pin ${cls}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${ic?`<span class="ms fill">${ic}</span>`:''}${t?`<b>${t}</b>`:''}</div>`; };
    el.innerHTML=`<svg width="${w}" height="${h}" aria-hidden="true">
      <path d="${pth(c.river)}" fill="none" stroke="#c3dff0" stroke-width="${46*k}" stroke-linejoin="round"/>
      ${c.parks.map(([i,j,n])=>`<path d="${pth([c.N[i][j],c.N[i+n][j],c.N[i+n][j+1],c.N[i][j+1]])}Z" fill="#d7e9cf"/>`).join('')}
      ${roads.map(([p,b])=>`<path d="${pth(p)}" fill="none" stroke="#dcdad3" stroke-width="${(b?rw*1.45:rw)+2}"/>`).join('')}
      ${roads.map(([p,b])=>`<path d="${pth(p)}" fill="none" stroke="${b?'#fdf0cd':'#fff'}" stroke-width="${b?rw*1.45:rw}"/>`).join('')}
      <g class="rn">${lab.join('')}</g>
      <path d="${all}" fill="none" stroke="#fff" stroke-width="${full?9:7}" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${all}" fill="none" stroke="#8a8f9c" stroke-width="${full?4:3}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 ${full?9:7}"/>
      <path class="drv-done" d="${all}" pathLength="1" fill="none" stroke="#f47822" stroke-width="${full?6:5}" stroke-linejoin="round"/></svg>
      ${pin(g.A.pts[0],'pst','',full?'Start':'')}${pin(g.B.pts[0],'prs','storefront',esc(o.partner.n))}${pin(g.B.pts[g.B.pts.length-1],'pcu','home',esc(o.customer.name))}
      <div class="pin pdr"><i></i><span class="ms fill">${VEH[get(o.drv.id).v]}</span></div>`;
    el._m={o,m}; el._w=w; el._h=h; maps.add(el); ro.observe(el); move(el); }
  function move(el,T){ if(!el.isConnected||!el._m) return maps.delete(el); const {o,m}=el._m; if(!o.drv) return; const x=pos(o,T), [l,t]=m(x.p), p=el.querySelector('.pdr');
    p.style.left=l.toFixed(1)+'px'; p.style.top=t.toFixed(1)+'px'; p.classList.toggle('off',x.lost); p.classList.toggle('still',x.ph!=='to'&&x.ph!=='way'); el.querySelector('.drv-done').setAttribute('stroke-dasharray',x.done.toFixed(4)+' 2'); }

  const who = (o,acts='') => { const d=get(o.drv.id); return `<div class="dvw"><span class="dva">${ini(d)}</span><div class="grow"><b>${esc(d.n)}</b><div class="sub2"><span class="ms">${VEH[d.v]}</span>${d.v} · ${d.ph}</div></div>${acts}</div>`; };
  const callBtn = o => { const d=get(o.drv.id); return `<a class="btn btn-sm btn-sec2" href="tel:${d.ph.replace(/\s/g,'')}" aria-label="Call ${esc(d.n)}"><span class="ms">call</span>Call</a>`; };
  const chBtn = o => !RO()&&canChange(o)?`<button class="btn btn-sm btn-sec2" onclick="DRV.pick('${o.id}')"><span class="ms">swap_horiz</span>Change</button>`:'';
  const lostNote = o => { const d=get(o.drv.id); return `<div class="note dvl"><span class="ms">location_off</span><div><b>No signal since ${fmtTime(o.drv.lost)}.</b> The map shows the last known place. Call ${esc(d.n.split(' ')[0])}${!RO()&&canChange(o)?', or change the driver':''}.</div></div>`; };

  /* "Driver" section in the order details */
  function sec(o){ if(o.type!=='delivery'||o.status==='rejected') return '';
    const box=(b,h='')=>`<section class="sec"><div class="sec-h"><span class="ms">delivery_dining</span>Driver<span class="grow"></span>${h}</div><div class="sec-b dvs">${b}</div></section>`;
    if(['new','preorder'].includes(o.status)) return box(`<div class="dve"><span class="ms">person_search</span>${o.status==='new'||!o.accepted&&dueIn(o)<60?'The nearest free driver is assigned as soon as the order is accepted.':'The nearest free driver is assigned when this pre-order goes to the kitchen.'}</div>`);
    if(none(o)) return box(`<div class="dve bad"><span class="ms fill">warning</span><div class="grow"><b>No driver yet</b>No one was free when the order was accepted.</div>${RO()?'':`<button class="btn btn-sm btn-primary" onclick="DRV.pick('${o.id}')">Assign driver</button>`}</div>`);
    if(!o.drv) return '';
    const x=pos(o), done=x.ph==='done'||!!o.stageAt.completed;
    if(done) return box(who(o,hasRoute(o)?`<button class="btn btn-sm btn-sec2" id="dvOpen" onclick="DRV.track('${o.id}')"><span class="ms">route</span>View route</button>`:''));
    const e=etaBits(o,x);
    return box(`${who(o,callBtn(o)+chBtn(o))}${x.lost?lostNote(o):''}
      <button class="dvm" onclick="DRV.track('${o.id}')" aria-label="Open the live map for order ${o.id}"><div class="map" id="dvMini"></div><span class="dvx"><span class="ms">open_in_full</span></span></button>
      <div class="dvf"><div><b>${says(o,x)}</b><div class="sub2">${near(o,x)}</div></div><div class="r"><b>${e.big}</b><div class="sub2 ${e.bad?'bad':''}">${e.sub}</div></div></div>`); }
  function mini(o){ const el=$('#dvMini'); if(el) mount(el,o,false); }
  /* line under the status in the orders table */
  function line(o){ if(none(o)) return '<div class="sub2 bad">No driver yet</div>'; if(!o.drv||!['kitchen','ready'].includes(o.status)) return ''; const x=pos(o); return `<div class="sub2 ${x.lost?'bad':''}">${esc(short(get(o.drv.id)))} · ${x.lost?'no signal':SHORT[x.ph]}</div>`; }
  const tip = o => none(o)?'Delivery, no driver yet':o.drv&&isActive(o)?`Delivery, ${short(get(o.drv.id))} ${pos(o).lost?'has no signal':SHORT[pos(o).ph]}`:'Delivery';

  /* ---- Track Order: the big map ---- */
  const T={id:null,play:null,at:null};
  const cur = () => ORDERS.find(o=>o.id===T.id);
  function track(id){ const o=ORDERS.find(x=>x.id===id); if(!o||!hasRoute(o)) return; stop(); T.id=id; T.at=null;
    let el=$('#trk'); if(!el){ el=document.createElement('div'); el.id='trk'; el.className='trk'; el.addEventListener('click',e=>{ if(e.target===el) close(); }); document.body.appendChild(el); }
    el.classList.add('show'); draw(); $('#trkX').focus(); }
  function close(){ stop(); T.id=null; $('#trk').classList.remove('show'); $('#trk').innerHTML=''; const b=$('#drTrack')||$('#dvOpen'); if(b) b.focus(); }
  function draw(){ const o=cur(); if(!o) return; const done=!!o.stageAt.completed;
    $('#trk').innerHTML=`<div class="trk-w" role="dialog" aria-modal="true" aria-labelledby="trkT"><div class="trk-h"><h2 id="trkT">${done?'Route of':'Track'} order ${o.id}</h2>${statusTag(o)}<span class="grow"></span><button class="xbtn" id="trkX" aria-label="Close" onclick="DRV.close()"><span class="ms">close</span></button></div>
      <div class="trk-b"><div class="trk-m"><div class="map" id="trkMap" role="img" aria-label="Map of the route from the driver's start, through ${esc(o.partner.n)}, to ${esc(o.customer.name)}"></div>
        <div class="trk-c">${done?`<button class="btn btn-sm btn-primary" id="trkP" onclick="DRV.play()"></button><input type="range" id="trkR" min="${o.drv.at}" max="${o.stageAt.completed}" value="${o.stageAt.completed}" step="1000" aria-label="Time on the route" oninput="DRV.seek(+this.value)"><span id="trkN"></span>`
          :`<button class="btn btn-sm btn-sec2" id="trkP" onclick="DRV.play()"></button><span class="sub2">Preview only: speeds up time for this order</span>`}</div></div>
        <aside class="trk-s" id="trkS"></aside></div></div>`;
    side(); mount($('#trkMap'),o,true); if(done) seek(o.stageAt.completed); btn(); }
  function side(){ const o=cur(), x=pos(o), e=etaBits(o,x), s=o.stageAt, d=o.drv, g=trip(o), now=Date.now();
    const arrT=d.arr||d.at+d.a, st=[['Driver assigned',d.at,'Started on '+along(g.A,0).road],['At the restaurant',d.arr,esc(o.partner.n),d.lost?0:arrT],['Order Picked',s.picked,''],['Delivery person on the way',s.onway,`${miles(g.B.L).toFixed(1)} miles to the customer`],['Delivered',s.completed,esc(o.customer.addr),d.lost?0:eta(o)]];
    const nx=st.findIndex(r=>!r[1]);
    $('#trkS').innerHTML=`<div class="trk-e"><b>${x.lost?'No live location':e.big}</b><div class="sub2 ${e.bad&&!x.lost?'bad':''}">${x.lost?`Due ${fmtTime(o.due)}`:e.sub}</div></div>
      ${x.lost?lostNote(o):`<div class="trk-n"><span class="ms">location_on</span><div><b>${says(o,x)}</b><div class="sub2">${near(o,x)}</div></div></div>`}
      <div class="trk-d">${who(o)}${s.completed?'':`<div class="trk-a">${callBtn(o)}${chBtn(o)}</div>`}</div>
      <ol class="trk-l">${st.map(([l,t,p,est],i)=>`<li class="${t?'ok':i===nx?'nx':''}"><div><b>${l}</b>${p?`<div class="sub2">${p}</div>`:''}</div><span>${t?fmtTime(t):est&&est>now?'about '+fmtTime(est):'—'}</span></li>`).join('')}</ol>`; }
  function btn(){ const b=$('#trkP'), o=cur(); if(!b) return; const r=!!o.stageAt.completed; b.innerHTML=T.play?'<span class="ms">pause</span>Pause':`<span class="ms">play_arrow</span>${!r?'Play the trip':T.at===null||T.at>=o.stageAt.completed?'Replay':'Play'}`; b.disabled=!r&&!!o.drv.lost; }
  function stop(){ clearInterval(T.play); T.play=null; }
  function seek(t){ T.at=t; if(!T.play) btn(); const x=pos(cur(),t); move($('#trkMap'),t); $('#trkR').value=t; $('#trkN').innerHTML=`<b>${fmtTime(t)}</b> ${says(cur(),x)}`; }
  /* finished order: replay it. Live order (preview): move this one order's clock on, 5 seconds at a time */
  function play(){ if(T.play){ stop(); btn(); return; } const o=cur(), end=o.stageAt.completed;
    if(end){ if(T.at===null||T.at>=end) T.at=o.drv.at; const step=(end-o.drv.at)/150; T.play=setInterval(()=>{ const n=Math.min(end,T.at+step); seek(n); if(n>=end){ stop(); btn(); } },60); }
    else T.play=setInterval(()=>{ const s=o.stageAt, d=o.drv, by=5000; if(!d||!isActive(o)){ stop(); return; }
      o.placed-=by; o.due-=by; for(const k in s) s[k]-=by; o.log.forEach(l=>l.t-=by); d.at-=by; if(d.arr) d.arr-=by; if(d.go) d.go-=by;
      let ch=sync(o); const now=Date.now();
      if(o.status==='kitchen'&&d.arr&&now>d.arr+MIN){ o.status='ready'; s.ready=now; o.log.push({t:now,txt:`Marked <b>ready to deliver</b> by <b>${esc(o.partner.n)}</b>`}); ch=true; }
      if(s.onway&&now>=s.onway+d.b){ o.status='completed'; s.completed=now; o.log.push({t:now,txt:`Delivered by <b>${esc(get(d.id).n)}</b>`}); if(o.pay==='cash'&&!o.paid){ o.paid=true; o.log.push({t:now+1,txt:`Cash payment of <b>${money(o.total)}</b> recorded`,sys:true}); } stop(); render(); if(S.open) drawer(); draw(); return; }
      if(ch){ render(); if(S.open) drawer(); const t=$('#trk .tag'); if(t) t.outerHTML=statusTag(o); }
      move($('#trkMap')); if(ch||now-(T.sd||0)>400){ T.sd=now; side(); } },80);
    btn(); }

  /* ---- choose a driver by hand ---- */
  function pick(id){ const o=ORDERS.find(x=>x.id===id), was=o.drv&&o.drv.id; stop(); if(T.id) btn();
    const L=LIST.map(d=>({d,n:load(d,o),mi:milesTo(o,d)})).sort((a,b)=>(a.d.id===was?-1:b.d.id===was?1:0)||((a.n>=MAX)-(b.n>=MAX))||(a.n-b.n)||(a.mi-b.mi));
    modal(`${mdlHead((was?'Change':'Assign')+' driver · '+o.id)}<div class="mdl-b"><div class="oax" style="font-size:13px">Free drivers first, nearest to <b>${esc(o.partner.n)}</b> at the top. A driver can hold up to ${MAX} orders.</div>
      <div class="rlist dvp" role="radiogroup" aria-label="Driver">${L.map(({d,n,mi})=>`<label class="ropt ${n>=MAX?'off':''}"><input type="radio" name="dv" value="${d.id}" ${n>=MAX||d.id===was?'disabled':''} onchange="$('#dvGo').disabled=false"><span class="dva">${ini(d)}</span><span class="grow"><b>${esc(d.n)}</b><span class="sub2">${d.v} · ${mi.toFixed(1)} miles away</span></span><span class="tag plain ${d.id===was?'proc':n>=MAX?'grey':n?'warn':'ok'}">${d.id===was?'Current':n>=MAX?'Full':n?n+' order'+(n>1?'s':''):'Free'}</span></label>`).join('')}</div></div>
      <div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">Cancel</button><button class="btn btn-primary" id="dvGo" disabled onclick="DRV.set('${id}')">${was?'Change driver':'Assign driver'}</button></div>`); }
  function set(id){ const o=ORDERS.find(x=>x.id===id), r=$('input[name=dv]:checked'); if(!r) return; const prev=o.drv, n=o.log.length, d=get(r.value), re=()=>{ render(); if(S.open) drawer(); if(T.id) hasRoute(o)?draw():close(); };
    put(o,d.id,Date.now()); o.log.push({t:Date.now(),txt:`${prev?`Driver changed from <b>${esc(get(prev.id).n)}</b> to`:'Assigned to driver'} <b>${esc(d.n)}</b> by ${esc(TK.me.n)}`});
    closeModal(); re(); toast(`${esc(d.n)} is now delivering ${o.id}`,()=>{ if(!isActive(o)||o.stageAt.picked) return; o.drv=prev; o.log.length=n; re(); }); }

  /* the map moves every second; the page is redrawn only when a driver reaches a new step */
  setInterval(()=>{ if(T.play) return; let ch=false; ORDERS.forEach(o=>{ if(sync(o)) ch=true; }); maps.forEach(el=>move(el, T.at!==null&&el.id==='trkMap'?T.at:undefined));
    if(T.id&&cur()&&!cur().stageAt.completed) side();
    const nt=$('#noteTx'); if(ch&&!$('.menu.show')&&!['q','tbq','pq','lq'].includes(document.activeElement.id)&&!$('#modal').classList.contains('show')){ render(); if(S.open&&!(nt&&nt.value)) drawer(); } },1000);
  return {LIST,get,assign,none,hasRoute,sec,mini,line,tip,track,close,play,seek,pick,set,pos,get open(){ return !!T.id; }};
})();
