/* Shared data for Offers (list in offers.html, create/edit in offer-new.html).
   Persisted in sessionStorage so both pages see the same offers in a session. */
const OD_NOW=Date.now(), OD_DAY=86400000;
const RESTS=[
  {id:1,name:'Chilli Cottage',cuisine:'indian'},{id:2,name:'Local Shop',cuisine:'shop'},{id:3,name:'Desi Handi',cuisine:'indian'},
  {id:4,name:'China Wok',cuisine:'chinese'},{id:5,name:'Tartan Fish and Chips',cuisine:'chippy'},{id:6,name:'Chunks Steak Box',cuisine:'grill'},
  {id:7,name:'Milanos',cuisine:'pizza'},{id:8,name:'Mr Basrai Edinburgh',cuisine:'indian'},{id:9,name:'Chillies',cuisine:'indian'},
  {id:10,name:'Marinis',cuisine:'pizza'},{id:11,name:'Andaaz',cuisine:'indian'},{id:12,name:'testing',cuisine:'shop'}];
const MENUS={
  indian:{Starters:[['Onion Bhaji',3.95],['Mix Pakora',4.50],['Chicken Tikka',5.95],['Lamb Samosa',4.25]],Curries:[['Chicken Tikka Masala',11.95],['Lamb Bhuna',12.50],['Chicken Korma',10.95],['Saag Paneer',9.50],['Prawn Jalfrezi',13.25]],Biryani:[['Chicken Biryani',12.95],['Lamb Biryani',13.95],['Vegetable Biryani',10.50]],Sides:[['Pilau Rice',3.25],['Garlic Naan',3.50],['Peshwari Naan',3.75]],Drinks:[['Coca-Cola 330ml',1.50],['Irn-Bru 330ml',1.50],['Mango Lassi',3.25]]},
  pizza:{Pizzas:[['Margherita',9.50],['Pepperoni',11.50],['BBQ Chicken',12.50],['Hawaiian',11.00],['Vegetarian Supreme',11.50]],Pasta:[['Spaghetti Bolognese',10.95],['Penne Arrabbiata',9.95],['Carbonara',11.25]],Sides:[['Garlic Bread',4.25],['Cheesy Chips',4.50],['Coleslaw',2.25]],Desserts:[['Tiramisu',5.50],['Chocolate Fudge Cake',5.25]],Drinks:[['Coca-Cola 330ml',1.50],['Water 500ml',1.20]]},
  chinese:{Starters:[['Spring Rolls',4.50],['Salt & Chilli Wings',6.50],['Prawn Crackers',2.50]],Mains:[['Sweet & Sour Chicken',9.95],['Beef in Black Bean',10.95],['Kung Po Chicken',10.50]],Rice:[['Egg Fried Rice',3.50],['Special Fried Rice',6.50]],Drinks:[['Coca-Cola 330ml',1.50]]},
  chippy:{Suppers:[['Fish Supper',10.50],['Haggis Supper',8.50],['Sausage Supper',7.50]],Extras:[['Chips',3.50],['Mushy Peas',2.00],['Curry Sauce',1.80]],Drinks:[['Irn-Bru 330ml',1.50]]},
  grill:{Steaks:[['Ribeye Box',16.95],['Sirloin Box',15.50]],Burgers:[['Classic Burger',9.50],['Double Smash',12.50]],Sides:[['Fries',3.50],['Onion Rings',3.95]],Drinks:[['Coca-Cola 330ml',1.50]]},
  shop:{Snacks:[['Crisps',1.20],['Chocolate Bar',1.10]],Drinks:[['Coca-Cola 330ml',1.30],['Water 500ml',0.90]],Essentials:[['Milk 1L',1.45],['Bread',1.60]]}};
const menuOf=rid=>{ const r=RESTS.find(x=>x.id===+rid); return r?MENUS[r.cuisine]:{}; };
const itemPrice=(rid,name)=>{ for(const items of Object.values(menuOf(rid))) for(const [n,p] of items) if(n===name) return p; return 0; };
const odAt=(n,h=0)=>{ const t=new Date(OD_NOW+n*OD_DAY); t.setHours(h,0,0,0); return t.getTime(); };
/* An offer (= "offer category", e.g. Buy 1 get 1 free) holds the deal rule once,
   then a list of item categories it covers. Each item category line has its own
   items (all, or a few), its own start/end dates and its own on/off switch. */
const LN=(cat,s,e,items=[],on=true,days=[])=>({cat,items,start:odAt(s),end:odAt(e,23),on,days});
const OFFER_SEED=[
  {id:1,name:'3 for 1 offer',rid:null,type:'bxgy',buy:1,get:2,free:'same',lines:[LN('*',-60,30)],status:'active',uses:41},
  {id:2,name:'2 for 1 offer',rid:null,type:'bxgy',buy:1,get:1,free:'same',lines:[LN('*',-60,30)],status:'active',uses:96},
  {id:3,name:'15% off order above 25 pound',rid:null,type:'spend',min:25,unit:'pct',val:15,lines:[LN('*',-40,20)],status:'active',uses:212},
  {id:4,name:'20% off order above 35 pound',rid:null,type:'spend',min:35,unit:'pct',val:20,lines:[LN('*',-40,20)],status:'active',uses:150},
  {id:5,name:'Buy 1 Get 1 Offer',rid:null,type:'bxgy',buy:1,get:1,free:'same',lines:[LN('*',-90,-5)],status:'active',uses:308},
  {id:6,name:'50% Off order Above 50 pound',rid:null,type:'spend',min:50,unit:'pct',val:50,lines:[LN('*',-30,10)],status:'paused',uses:12},
  {id:7,name:'TST Offer 1',rid:12,type:'spend',min:10,unit:'pct',val:10,lines:[LN('*',-3,4)],status:'draft',uses:0},
  {id:8,name:'TST Offer 2',rid:12,type:'bxgy',buy:1,get:1,free:'same',lines:[LN('Snacks',-3,4)],status:'draft',uses:0},
  {id:9,name:'Free Mix Pakora',rid:11,type:'bxgy',buy:1,get:1,free:'item',freeItem:'Mix Pakora',lines:[LN('Curries',-14,16),LN('Biryani',-14,16)],status:'active',uses:57},
  {id:10,name:'FREE offer',rid:5,type:'bxgy',buy:2,get:1,free:'cheapest',lines:[LN('Suppers',-10,20)],status:'paused',uses:9},
  {id:11,name:'Buy 2 get 1 free',rid:1,type:'bxgy',buy:2,get:1,free:'cheapest',lines:[LN('Curries',-7,21),LN('Biryani',-7,21),LN('Starters',2,21,['Onion Bhaji','Mix Pakora'],true,[1,5]),LN('Sides',-20,-3,[],true)],status:'active',uses:73},
  {id:12,name:'10% off orders over £40',rid:1,type:'spend',min:40,unit:'pct',val:10,lines:[LN('*',-20,40)],status:'active',uses:118},
  {id:13,name:'Tuesday BOGOF',rid:7,type:'bxgy',buy:1,get:1,free:'cheapest',lines:[LN('Pizzas',-30,60,[],true,[2]),LN('Pasta',-30,60,[],true,[2]),LN('Desserts',-30,60,[],false,[2])],status:'active',uses:264},
  {id:14,name:'£5 off orders over £30',rid:9,type:'spend',min:30,unit:'amt',val:5,lines:[LN('*',-45,-2)],status:'active',uses:81},
  {id:15,name:'Christmas 15% off',rid:3,type:'spend',min:35,unit:'pct',val:15,lines:[LN('Curries',14,26),LN('Biryani',14,26)],status:'active',uses:0},
  {id:16,name:'Free garlic bread',rid:10,type:'bxgy',buy:2,get:1,free:'item',freeItem:'Garlic Bread',lines:[LN('Pizzas',-5,25)],status:'active',uses:22}];
/* Older saved shape (scope/cat/items/start/end on the offer) -> lines */
function linesFrom(o){ const s=o.start||Date.now(), e=o.end||Date.now();
  if(o.scope==='category'&&o.cat) return [{cat:o.cat,items:[],start:s,end:e,on:true}];
  if(o.scope==='items'&&o.items&&o.items.length){ const by={}; for(const [c,its] of Object.entries(menuOf(o.rid))) for(const [n] of its) if(o.items.includes(n)) (by[c]=by[c]||[]).push(n); const L=Object.entries(by).map(([cat,items])=>({cat,items,start:s,end:e,on:true})); if(L.length) return L; }
  return [{cat:'*',items:[],start:s,end:e,on:true}]; }
/* Offer start/end = earliest start / latest end of its switched-on categories */
function span(o){ const on=o.lines.filter(l=>l.on), L=on.length?on:o.lines; o.start=Math.min(...L.map(l=>l.start)); o.end=Math.max(...L.map(l=>l.end)); return o; }
function normOffer(o){ if(!Array.isArray(o.lines)||!o.lines.length) o.lines=linesFrom(o); o.lines.forEach(l=>{ if(!Array.isArray(l.days)) l.days=[]; }); if(o.banner===undefined) o.banner='assets/banner.jpg'; if(o.promo===undefined) o.promo='assets/banner.jpg'; delete o.scope; delete o.cat; delete o.items; return span(o); }
function loadOffers(){ try{ const s=JSON.parse(sessionStorage.getItem('dgOffers')); if(Array.isArray(s)) return s.map(normOffer); }catch(e){} return OFFER_SEED.map(o=>normOffer({...o,lines:o.lines.map(l=>({...l,items:[...l.items]}))})); }
function saveOffers(l){ try{ sessionStorage.setItem('dgOffers',JSON.stringify(l)); return true; }catch(e){ return false; } }
const restName=rid=>{ const r=RESTS.find(x=>x.id===+rid); return r?r.name:null; };
const gbp=v=>'£'+Number(v).toFixed(2).replace(/\.00$/,'');
/* Days of the week a line runs on. [] = every day. JS getDay(): 0=Sun..6=Sat */
const WEEKDAYS=[[1,'Mon','Monday'],[2,'Tue','Tuesday'],[3,'Wed','Wednesday'],[4,'Thu','Thursday'],[5,'Fri','Friday'],[6,'Sat','Saturday'],[0,'Sun','Sunday']];
const someDays=d=>Array.isArray(d)&&d.length>0&&d.length<7;
function daysTxt(d,long){ if(!someDays(d)) return 'Every day'; const k=WEEKDAYS.filter(x=>d.includes(x[0])), key=k.map(x=>x[0]).join();
  if(key==='1,2,3,4,5') return 'Weekdays'; if(key==='6,0') return 'Weekends';
  if(k.length===1) return long===false?k[0][1]:k[0][2]+'s'; const n=k.map(x=>x[1]); return n.slice(0,-1).join(', ')+' & '+n[n.length-1]; }
/* next moment the line is active on one of its days (null if none left) */
function nextOn(l,from=Date.now()){ let t=new Date(Math.max(from,l.start)); t.setHours(0,0,0,0); t=t.getTime();
  for(let i=0;i<370&&t<=l.end;i++,t+=OD_DAY){ const d=new Date(t); if(!someDays(l.days)||l.days.includes(d.getDay())) return Math.max(t,l.start); } return null; }
function dayCount(l){ if(isNaN(l.start)||isNaN(l.end)||l.end<=l.start) return 0; let n=0, t=new Date(l.start); t.setHours(0,0,0,0);
  for(let x=t.getTime();x<=l.end&&n<1000;x+=OD_DAY) if(!someDays(l.days)||l.days.includes(new Date(x).getDay())) n++; return n; }
const catName=c=>c==='*'?'Whole menu':c;
function lineTxt(l){ return l.cat==='*'?'Whole menu':l.items&&l.items.length?(l.items.length<=2?l.items.join(', '):`${l.items.length} items`):'All items'; }
function catsTxt(o){ const c=o.lines.map(l=>l.cat); if(c.includes('*')) return 'Whole menu'; return c.length<=3?c.join(', '):`${c.slice(0,2).join(', ')} +${c.length-2} more`; }
function scopeTxt(o,w='on'){ const on=o.lines.filter(l=>l.on), cur=on.filter(l=>!(l.end<Date.now())), c=(cur.length?cur:on).map(l=>l.cat); if(!c.length||c.includes('*')) return ''; return c.length===1?` ${w} ${c[0]}`:c.length===2?` ${w} ${c[0]} or ${c[1]}`:` ${w} ${c.length} categories`; }
function ruleDays(o){ const on=o.lines.filter(l=>l.on); if(!on.length) return ''; const k=on.map(l=>someDays(l.days)?[...l.days].sort().join():'').filter((v,i,a)=>a.indexOf(v)===i); return k.length===1&&k[0]?` · ${daysTxt(on[0].days)} only`:k.length>1&&k.some(Boolean)?' · on set days':''; }
function ruleTxt(o){
  if(o.type==='spend') return `${o.unit==='pct'?o.val+'%':gbp(o.val)} off orders over ${gbp(o.min)}${scopeTxt(o)}${ruleDays(o)}`;
  const free=o.free==='item'&&o.freeItem?`get ${o.freeItem} free`:`get ${o.get} free`;
  return `Buy ${o.buy}${scopeTxt(o,'from')}, ${free}${o.free==='cheapest'?' (cheapest item)':''}${ruleDays(o)}`; }
function lineState(o,l){
  if(o.status==='draft') return ['draft','Draft','grey'];
  if(!l.on) return ['off','Off','grey'];
  if(l.end<Date.now()) return ['ended','Ended','grey'];
  if(o.status==='paused') return ['paused','Paused','warn'];
  if(l.start>Date.now()) return ['scheduled','Scheduled','info'];
  if(someDays(l.days)&&!l.days.includes(new Date().getDay())){ const n=nextOn(l); return n?['waiting','Next: '+new Date(n).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),'info']:['ended','No days left','grey']; }
  return ['live',someDays(l.days)?'Live today':'Live','ok']; }
function offerState(o){
  if(o.status==='draft') return ['draft','Draft','grey'];
  if(o.status==='paused') return ['paused','Paused','warn'];
  if(!o.lines.some(l=>l.on)) return ['paused','All categories off','warn'];
  if(o.end<Date.now()) return ['ended','Ended','grey'];
  if(!o.rid) return ['hidden','Not visible','err'];
  if(o.start>Date.now()) return ['scheduled','Scheduled','info'];
  return ['live','Live','ok']; }
const odD=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const odDT=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
