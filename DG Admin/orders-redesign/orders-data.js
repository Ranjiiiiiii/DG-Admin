/* Sample orders, shared by the Orders pages (index.html) and Tickets (tickets.html).
   The generator is seeded, so an order keeps the same number on every page. */
/* =========================================================
   Mock data — mirrors the live admin (8-digit IDs, CARD/CASH,
   COLLECTION/DELIVERY, Pre Order Placed, Ready to Deliver, Rejected, Refunded)
   ========================================================= */
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const NOW = Date.now();
const PARTNERS = [
  {n:'Multan Tandoori',pc:'KA20 3HF',addr:'30 New Street, Stevenston, KA20 3HF',ph:'01294 473400'},
  {n:'Chilli Cottage',pc:'G51 1BE',addr:'404-408 Paisley Road West, Glasgow, G51 1BE',ph:'07544 021175'},
  {n:'Milanos',pc:'PA4 8XU',addr:'12 Glebe Street, Renfrew, PA4 8XU',ph:'0141 370 8182'},
  {n:'Tasty Bite',pc:'ML1 4TJ',addr:'87 Main Street, Holytown, ML1 4TJ',ph:'01698 834899'},
  {n:'Local Shop',pc:'KA18 2AY',addr:'4 Townhead Street, Cumnock, KA18 2AY',ph:'07377 777619'},
  {n:'Desi Handi',pc:'G51 2UE',addr:'15 Govan Road, Glasgow, G51 2UE',ph:'0141 419 0337'},
  {n:'Tartan Fish and Chips',pc:'G51 1BG',addr:'420 Paisley Road West, Glasgow, G51 1BG',ph:'0141 328 9419'},
  {n:'Mr Basrai Edinburgh',pc:'EH11 1AF',addr:'7 Dalry Road, Edinburgh, EH11 1AF',ph:'0131 629 3400'},
  {n:'Shawarma Grill',pc:'G51 1LX',addr:'22 Paisley Road, Glasgow, G51 1LX',ph:'0141 427 2884'},
];
const NAMES=['Ryan Williams','Carole Conway','Kim D','Libby McIlraith','Zak Law','Karen Malcolm','Chris McNeil','Stacy Munro','Aisha Khan','Callum Stewart','Priya Patel','Ewan Robertson','Sophie Thomson','Mohammed Ali','Grace MacDonald','Liam Reid','Fatima Hussain','Ross Fraser','Hannah Wilson','Arjun Singh','Megan Paterson','Kyle Campbell'];
const STREETS=['Sweeney Court','Kilwinning Road','Glasgow Road','Main Street','Station Road','Mill Street','High Street','Victoria Road','Park Avenue','Church Street'];
const MENU=[['Silver Munchy Box',9.95],['Chicken Tikka Masala',8.50],['Pepperoni Pizza 12"',11.99],['Fish Supper',8.20],['Doner Kebab Wrap',6.95],['Vegetable Pakora',4.50],['Garlic Naan',2.80],['Chips',2.50],['Salt & Chilli Chicken',7.95],['Margherita Pizza 10"',8.49],['Steak Box',10.95],['Lamb Bhuna',9.25],['Pilau Rice',2.95],['Chicken Shawarma Plate',9.50]];
const ADDONS=[['Pepsi 330ml',0],['Irn Bru 330ml',0],['Tub of Kebab Sauce',0],['Tub of Pakora Sauce',0],['Extra Cheese',1.00],['Garlic Mayo',0.60],['Make it Spicy',0],['Extra Chicken',1.80],['No Onions',0]];
const INSTR=['Press buzzer','Leave at the door, please','Flat 2/1 — ring top bell','Call on arrival','','','','Back door is easier'];
const REJECT_REASONS=['Restaurant is closed','Too busy right now','Item not available','Customer changed their mind','Payment issue','Address not covered','Asked to order elsewhere','Test or duplicate order'];
const REFUND_REASONS=['Restaurant did not accept the order','Restaurant closed','Delivery driver not available','Missing or wrong items','Late delivery','Food quality'];

/* Status model = the live admin's statuses */
const STAGES = {
  preorder:{label:'Pre Order Placed',tag:'pre'},
  new:{label:'New',tag:'info'},
  kitchen:{label:'Order in Kitchen',tag:'warn'},
  ready:{label:'Ready to Deliver',tag:'proc'},
  completed:{label:'Order Completed',tag:'ok'},
  rejected:{label:'Order Rejected',tag:'err'},
  refunded:{label:'Refunded',tag:'ref'},
};
const NEW_SLA = 5; // minutes a new order may wait for acceptance
const money = v => '£' + v.toFixed(2);
const pad = n => String(n).padStart(2,'0');
const fmtTime = t => { const d=new Date(t); let h=d.getHours(), ap=h>=12?'pm':'am'; h=h%12||12; return h+':'+pad(d.getMinutes())+' '+ap; };
const fmtDate = t => { const d=new Date(t); return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear(); };
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const startOfDay = (off=0) => { const d=new Date(); d.setHours(0,0,0,0); return d.getTime() - off*86400000; };
const dayLabel = t => t>=startOfDay(-1) ? DOW[new Date(t).getDay()]+' '+new Date(t).getDate() : t>=startOfDay() ? 'Today' : t>=startOfDay(1) ? 'Yesterday' : fmtDate(t);
const mins = t => Math.floor((Date.now()-t)/60000);
const fmtDur = m => { m=Math.abs(m); return m < 60 ? m+' min' : m < 1440 ? Math.floor(m/60)+'h '+pad(m%60)+'m' : Math.floor(m/1440)+'d '+Math.floor((m%1440)/60)+'h'; };

const usedIds = new Set();
const newId = () => { let id; do { id = String(10000000 + Math.floor(rnd()*89999999)); } while(usedIds.has(id)); usedIds.add(id); return id; };

/* the long reference the live admin shows on rejected / refunded orders, e.g. GR202609160813022236 */
function refOf(p,t){ const w=p.n.split(' '), d=new Date(t); return (w.length>1?w.map(x=>x[0]).join('').slice(0,3):p.n.slice(0,3)).toUpperCase()+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())+(2231+PARTNERS.indexOf(p)); }
/* Delivery orders only: the delivery person picks the food up, then sets off. The order stays "Ready to Deliver" until it arrives. */
function pickUp(o, picked, onway){
  if(picked){ o.stageAt.picked=picked; o.log.push({t:picked,txt:'Order picked up from <b>'+esc(o.partner.n)+'</b>'}); }
  if(onway){ o.stageAt.onway=onway; o.log.push({t:onway,txt:'Delivery person on the way to <b>'+esc(o.customer.name)+'</b>'}); } }
function makeOrder(status, ageMin, opts={}){
  const p = opts.partner || pick(PARTNERS);
  const type = opts.type || (rnd()<.55?'delivery':'collection');
  const placed = NOW - ageMin*60000 - Math.floor(rnd()*40000);
  const lead = type==='delivery' ? 45 : 25;
  const due = opts.dueIn!==undefined ? NOW + opts.dueIn*60000 : placed + lead*60000;
  const n = 1 + Math.floor(rnd()*4); const items=[];
  for(let k=0;k<n;k++){ const m=pick(MENU); const q=rnd()<.8?1:2; const ads=[]; const na=Math.floor(rnd()*3);
    for(let a=0;a<na;a++){ const ad=pick(ADDONS); if(!ads.find(x=>x[0]===ad[0])) ads.push(ad); }
    items.push({name:m[0],price:m[1],qty:q,addons:ads}); }
  const sub = items.reduce((s,it)=>s+(it.price+it.addons.reduce((x,a)=>x+a[1],0))*it.qty,0);
  const coupon = rnd()<.25 ? {code:'GET20',pct:20} : null;
  const discount = coupon ? +(sub*coupon.pct/100).toFixed(2) : 0;
  const delivery = type==='delivery' ? pick([2.5,3,3,3.5]) : 0;
  const fee = 0.55;
  const total = +(sub - discount + delivery + fee).toFixed(2);
  const pay = opts.pay || (rnd()<.75 ? 'card' : 'cash');
  const name = opts.name || pick(NAMES);
  const o = {id:newId(), status, type, partner:p, placed, due,
    customer:{name, phone:'07'+String(Math.floor(100000000+rnd()*899999999)), email:name.toLowerCase().replace(/[^a-z]+/g,'.')+(Math.floor(rnd()*90)+10)+'@gmail.com',
      addr:(Math.floor(rnd()*120)+1)+' '+pick(STREETS)+', '+p.addr.split(', ').slice(-2,-1)[0]+', '+p.pc.split(' ')[0]+' '+(Math.floor(rnd()*9)+1)+pick(['GY','AB','QT','NE']),
      instr: type==='delivery'?pick(INSTR):''},
    items, sub:+sub.toFixed(2), coupon, discount, delivery, fee, total, pay,
    paid: pay==='card' || status==='completed', refunded:0, reason:null, log:[], stageAt:{} };
  o.ref = refOf(p, placed);
  const L=(t,txt,sys)=>o.log.push({t,txt,sys});
  L(placed, (status==='preorder'?'Pre-order placed for <b>'+dayLabel(due)+', '+fmtTime(due)+'</b>':'Order placed')+' by <b>'+esc(name)+'</b>', true);
  if(pay==='card') L(placed+20000,'Card payment of <b>'+money(total)+'</b> confirmed',true);
  const t = m => Math.min(NOW, placed + m*60000);
  if(['kitchen','ready','completed','refunded'].includes(status)){ o.stageAt.kitchen=t(2+Math.floor(rnd()*3)); L(o.stageAt.kitchen,'Accepted by <b>'+p.n+'</b> — order in kitchen'); }
  if(['ready','completed','refunded'].includes(status)){ o.stageAt.ready=t(lead-8-Math.floor(rnd()*6)); L(o.stageAt.ready,'Marked <b>ready to '+(type==='delivery'?'deliver':'collect')+'</b>'); }
  if(type==='delivery'&&['completed','refunded'].includes(status)) pickUp(o, Math.min(NOW,o.stageAt.ready+120000), Math.min(NOW,o.stageAt.ready+180000));
  if(['completed','refunded'].includes(status)){ o.stageAt.completed=t(lead-2+Math.floor(rnd()*8)); L(o.stageAt.completed, type==='delivery'?'Delivered to customer':'Collected by customer'); if(pay==='cash') L(o.stageAt.completed+5000,'Cash payment of <b>'+money(total)+'</b> recorded',true); }
  if(status==='refunded'){ o.paid=true; o.refunded=total; o.reason=opts.reason??pick(REFUND_REASONS.slice(1)); o.stageAt.refunded=t(opts.refundAfter||lead+30); L(o.stageAt.refunded,'Full refund of <b>'+money(total)+'</b> issued'+(o.reason?' — '+o.reason:'')); }
  if(status==='rejected'){ o.reason=opts.reason||pick(REJECT_REASONS.slice(0,4)); o.stageAt.rejected=t(3); L(o.stageAt.rejected,'Rejected by <b>'+p.n+'</b> — '+o.reason); if(pay==='card'){ o.refunded=total; L(o.stageAt.rejected+30000,'Card payment of <b>'+money(total)+'</b> refunded automatically',true);} }
  if(status==='preorder' && opts.accepted){ o.accepted=true; L(placed+120000,'Pre-order accepted by <b>'+p.n+'</b>'); }
  return o;
}
function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const ORDERS = [];
[2,4,8].forEach(a=>ORDERS.push(makeOrder('new',a)));
// pre-orders: some due later today, some tomorrow; one due soon and not accepted (needs attention)
ORDERS.push(makeOrder('preorder',300,{dueIn:35,type:'collection'}));
ORDERS.push(makeOrder('preorder',180,{dueIn:150,accepted:true}));
ORDERS.push(makeOrder('preorder',90,{dueIn:60*18,type:'collection'}));
ORDERS.push(makeOrder('preorder',60,{dueIn:60*20+15,accepted:true}));
[6,11,17,24,52].forEach(a=>ORDERS.push(makeOrder('kitchen',a)));
[27,33,49].forEach(a=>ORDERS.push(makeOrder('ready',a)));
for(let k=0;k<28;k++) ORDERS.push(makeOrder('completed',60+k*19+Math.floor(rnd()*10)));
[45,130,260].forEach(a=>ORDERS.push(makeOrder('rejected',a)));
ORDERS.push(makeOrder('rejected',200,{name:'test',reason:'Test or duplicate order',pay:'cash',type:'collection'}));
[150,380].forEach(a=>ORDERS.push(makeOrder('refunded',a)));
for(let k=0;k<26;k++) ORDERS.push(makeOrder(k%9===8?'rejected':k%11===5?'refunded':'completed', 60*24+30+k*170));
// older closed orders, and a few left unanswered for days (both exist in the live admin)
const LS = PARTNERS.find(p=>p.n==='Local Shop'), DAY = 1440;
[9,16,24,41,58,83,110,146,188,231].forEach((d,i)=>ORDERS.push(makeOrder('rejected',d*DAY+i*37,{reason:i%4===3?'Test or duplicate order':REJECT_REASONS[[0,3,6,1,2][i%5]],name:i%4===3?'test':undefined,partner:i%3===0?LS:undefined})));
[12,30,52,77,120,205].forEach((d,i)=>ORDERS.push(makeOrder('refunded',d*DAY+i*53,{pay:'card',reason:i===2?'':REFUND_REASONS[i%3],refundAfter:(1+i%3)*DAY+i*61,partner:i%3===1?LS:undefined})));
ORDERS.push(makeOrder('new',8*DAY+566,{partner:LS,name:'V',pay:'cash',type:'delivery'}));
ORDERS.push(makeOrder('preorder',25*DAY,{partner:LS,name:'test',pay:'cash',type:'collection',dueIn:-23*DAY-383}));
ORDERS.push(makeOrder('kitchen',31,{partner:LS,type:'collection',dueIn:6}), makeOrder('completed',95,{partner:LS}), makeOrder('completed',171,{partner:LS}));
/* index.html?busy : a day with 500+ orders, to check the screens under load */
const BUSY = new URLSearchParams(location.search).has('busy');
if(BUSY){ const R=(a,b)=>a+Math.floor(rnd()*(b-a+1)), span=Math.max(60,Math.floor((NOW-startOfDay())/60000)-75);
  for(let k=0;k<24;k++) ORDERS.push(makeOrder('new',R(0,k<4?9:4)));
  for(let k=0;k<9;k++) ORDERS.push(makeOrder('preorder',R(90,400),{dueIn:R(50,115),accepted:k%3>0}));
  for(let k=0;k<62;k++) ORDERS.push(makeOrder('kitchen',R(4,30),{dueIn:k<7?-R(1,14):R(2,42)}));
  for(let k=0;k<34;k++) ORDERS.push(makeOrder('ready',R(20,45),{dueIn:k<5?-R(1,11):R(1,24)}));
  for(let k=0;k<395;k++) ORDERS.push(makeOrder(k%31===30?'rejected':k%53===52?'refunded':'completed',62+R(0,span))); }
// show each point of a delivery: on the way, picked up, still waiting at the restaurant
ORDERS.filter(o=>o.status==='ready'&&o.type==='delivery').forEach((o,i)=>{ const r=o.stageAt.ready, at=f=>r+(NOW-r)*f; if(i%3===0) pickUp(o,at(.4),at(.6)); else if(i%3===1) pickUp(o,at(.8)); });
ORDERS.sort((a,b)=>b.placed-a.placed);
