/* Products (Items): data, helpers and the product photo popups shared by items.html and item-new.html.
   Uses RESTS / MENUS from offers-data.js. Saved in sessionStorage ("dgItems") so both pages agree. */
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'£'+Number(v||0).toFixed(2);
const plural=(n,w,ws)=>`${n} ${n===1?w:ws||w+'s'}`;

/* ---------- Sample photos (drawn, so the prototype has no stock images) ---------- */
const svgUri=s=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="600" height="600">${s}</svg>`);
const dots=(list,r,f)=>list.map(([x,y,k])=>`<circle cx="${x}" cy="${y}" r="${r*(k||1)}" fill="${f}"/>`).join('');
const PLATE='<ellipse cx="200" cy="214" rx="158" ry="154" fill="#000" opacity=".12"/><circle cx="200" cy="200" r="156" fill="#fff"/><circle cx="200" cy="200" r="124" fill="#f1f0ee"/>';
const LEAF='<path d="M0 0q14-20 34-12q-4 22-34 12z" fill="#4f9a3a"/>';
const leaves=a=>a.map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${LEAF}</g>`).join('');
const ART={
  curry:c=>`<rect width="400" height="400" fill="#e9dccb"/><ellipse cx="200" cy="216" rx="152" ry="148" fill="#000" opacity=".15"/><circle cx="200" cy="200" r="150" fill="#3b3f4a"/><circle cx="200" cy="200" r="126" fill="${c||'#d9691e'}"/><path d="M110 170q90-60 180 10" stroke="#fff" stroke-width="8" fill="none" opacity=".35" stroke-linecap="round"/>${dots([[160,190],[228,168,1.1],[200,236,1.15],[258,232,.9],[140,246,.85]],27,'#a8430f')}${leaves([[180,150,0],[236,214,60],[168,262,-20]])}`,
  rice:()=>`<rect width="400" height="400" fill="#dfe6dc"/>${PLATE}<circle cx="200" cy="200" r="106" fill="#f6dd9a"/>${Array.from({length:46},(_,i)=>{const a=i*2.4,r=12*Math.sqrt(i)+6;return `<ellipse cx="${200+Math.cos(a)*r}" cy="${200+Math.sin(a)*r}" rx="11" ry="4" transform="rotate(${i*47} ${200+Math.cos(a)*r} ${200+Math.sin(a)*r})" fill="${['#fff6da','#fffdf3','#e8a63a'][i%3]}"/>`;}).join('')}${leaves([[190,180,10],[226,226,80]])}`,
  pizza:()=>`<rect width="400" height="400" fill="#c9a27a"/><circle cx="200" cy="212" r="162" fill="#000" opacity=".15"/><circle cx="200" cy="200" r="162" fill="#d99a4e"/><circle cx="200" cy="200" r="138" fill="#cf3f1f"/><circle cx="200" cy="200" r="130" fill="#f8cf62"/>${dots([[150,140],[238,128],[280,200],[206,208],[132,220],[180,282],[256,270]],23,'#c23a22')}${leaves([[180,170,0],[238,230,40],[150,180,80],[214,262,-30]])}<path d="M200 38V362M60 119L340 281M60 281L340 119" stroke="#b9772f" stroke-width="3" opacity=".55"/>`,
  burger:()=>`<rect width="400" height="400" fill="#f3d9b8"/><ellipse cx="200" cy="318" rx="140" ry="18" fill="#000" opacity=".15"/><path d="M80 190q0-100 120-100t120 100z" fill="#d98a3d"/>${dots([[150,135],[200,118],[250,137],[176,160],[228,160]],5,'#fbe7c4')}<rect x="72" y="190" width="256" height="22" rx="11" fill="#5fae45"/><path d="M78 212h244l-40 26-40-20-44 22-44-22-36 18z" fill="#f8c63d"/><rect x="76" y="232" width="248" height="36" rx="18" fill="#6d3519"/><path d="M84 272h232v14q0 26-26 26H110q-26 0-26-26z" fill="#d98a3d"/>`,
  chips:()=>`<rect width="400" height="400" fill="#f7e7cf"/><ellipse cx="200" cy="344" rx="104" ry="14" fill="#000" opacity=".14"/>${[[118,116,-14],[144,88,-8],[170,100,3],[196,74,-3],[222,92,6],[248,84,9],[272,114,15],[156,128,-5],[210,120,4],[240,126,10]].map(([x,y,r])=>`<rect x="${x}" y="${y}" width="22" height="150" rx="4" transform="rotate(${r} ${x} 250)" fill="${x%4?'#f6c343':'#eeb02c'}"/>`).join('')}<path d="M98 196q102 44 204 0l-26 146H124z" fill="#e2552b"/><path d="M98 196q102 44 204 0l-4 22q-98 42-196 0z" fill="#fff" opacity=".25"/>`,
  box:()=>`<rect width="400" height="400" fill="#e4e0d8"/><rect x="52" y="66" width="296" height="284" rx="14" fill="#000" opacity=".14"/><rect x="50" y="54" width="300" height="288" rx="14" fill="#b98850"/><rect x="66" y="70" width="268" height="256" rx="8" fill="#f7efe2"/>${[[82,196],[100,190],[118,202],[136,188],[154,200]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="15" height="${104+i%2*10}" rx="3" fill="${i%2?'#f6c343':'#eeb02c'}"/>`).join('')}${dots([[112,116],[162,108,1.1],[136,154,.95]],27,'#c5722b')}${dots([[232,116,1],[284,118,1.05],[258,160,1]],26,'#9c4a1c')}<rect x="192" y="206" width="124" height="104" rx="10" fill="#7fb554"/>${dots([[220,238],[262,232],[292,268],[238,282]],13,'#d8402b')}`,
  drink:c=>`<rect width="400" height="400" fill="#dcebf4"/><ellipse cx="200" cy="350" rx="78" ry="12" fill="#000" opacity=".15"/><path d="M138 84h124l10 22v216l-12 22H140l-12-22V106z" fill="${c||'#d2222d'}"/><rect x="138" y="72" width="124" height="14" rx="5" fill="#c9ced6"/><rect x="140" y="342" width="120" height="10" rx="5" fill="#c9ced6"/><path d="M128 238q72-70 144-30v44q-72-34-144 34z" fill="#fff" opacity=".92"/><rect x="144" y="108" width="12" height="212" rx="6" fill="#fff" opacity=".3"/>`,
  starter:()=>`<rect width="400" height="400" fill="#dcd5e4"/>${PLATE}${dots([[152,160],[216,142,1.05],[262,190],[176,222,1.1],[234,244,.95]],35,'#c9822c')}${dots([[144,152],[208,134],[254,182],[168,214],[227,237]],9,'#e5ad5c')}<circle cx="136" cy="272" r="30" fill="#fff"/><circle cx="136" cy="272" r="23" fill="#b9d98a"/>${leaves([[210,190,0],[256,220,40],[190,276,10]])}`,
  bread:()=>`<rect width="400" height="400" fill="#cbb8a0"/><ellipse cx="206" cy="216" rx="152" ry="118" fill="#000" opacity=".14"/><path d="M70 212q-6-92 110-110q130-14 152 86q8 88-96 112q-140 22-166-88z" fill="#efc98a"/>${[[130,170,26],[196,148,20],[262,180,28],[172,226,30],[240,246,22],[290,222,14],[118,226,14]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="#b5752f" opacity=".6"/>`).join('')}${leaves([[164,180,0],[220,200,40],[200,254,-20],[262,216,10]])}`,
  pasta:()=>`<rect width="400" height="400" fill="#dde5e8"/>${PLATE}${Array.from({length:11},(_,i)=>`<ellipse cx="${200+(i%3-1)*12}" cy="${200+(i%4-1.5)*8}" rx="${100-i*7}" ry="${84-i*6}" transform="rotate(${i*33} 200 200)" fill="none" stroke="${i%2?'#f3cf78':'#e6b955'}" stroke-width="11"/>`).join('')}<path d="M144 188q16-48 64-38q58 4 50 50q4 44-52 44q-60 2-62-56z" fill="#c2371c"/>${dots([[180,184],[222,190],[200,220]],13,'#8e2410')}${leaves([[194,172,0],[214,208,60]])}`,
  cake:()=>`<rect width="400" height="400" fill="#f3dfe3"/>${PLATE}<path d="M104 188L286 138v36L104 236z" fill="#fff3df"/><path d="M104 188L238 120l48 18z" fill="#7a4324"/><path d="M104 204l182-42v96L104 272z" fill="#5b2f18"/><path d="M104 232l182-48v14L104 246z" fill="#f6e3c6"/><circle cx="222" cy="122" r="15" fill="#d5283a"/>`,
  fish:()=>`<rect width="400" height="400" fill="#d7e6ea"/>${PLATE}${[[214,146],[236,160],[258,176],[222,186],[250,204],[234,226],[268,224]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="16" height="78" rx="3" transform="rotate(${i*23-40} ${x} ${y+30})" fill="${i%2?'#f6c343':'#eeb02c'}"/>`).join('')}<path d="M92 236q10-96 120-118q44-4 24 34q-44 96-128 112q-18-2-16-28z" fill="#d08a30"/><path d="M120 218q24-58 84-76" stroke="#efb45d" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M206 290a40 40 0 0 1 70-30z" fill="#f5e04c"/>`,
  steak:()=>`<rect width="400" height="400" fill="#d8d2c8"/>${PLATE}<path d="M108 196q0-74 88-78q104-2 102 70q-4 76-98 84q-92 4-92-76z" fill="#6b3019"/><path d="M132 160l120 88M164 136l112 82M120 196l84 62" stroke="#3d1608" stroke-width="9" stroke-linecap="round"/>${leaves([[250,270,0],[270,262,50]])}`,
  pack:c=>`<rect width="400" height="400" fill="#e8edf0"/><ellipse cx="200" cy="346" rx="96" ry="13" fill="#000" opacity=".14"/><path d="M112 70h176l-8 22 8 228-8 22H120l-8-22 8-228z" fill="${c||'#2f7fc1'}"/><circle cx="200" cy="204" r="58" fill="#fff" opacity=".92"/><circle cx="200" cy="204" r="34" fill="#f6c343"/>`
};
function artOf(name,cat){ const n=(name+' '+cat).toLowerCase(), t=(re,k,c)=>re.test(n)&&[k,c];
  return t(/munchy|box/,'box')||t(/irn/,'drink','#f2761b')||t(/water/,'drink','#4aa3d8')||t(/lassi/,'drink','#f0b23c')||t(/drink|cola/,'drink')||t(/biryani|rice/,'rice')||t(/naan|bread|bhaji bread/,'bread')||t(/pizza/,'pizza')
    ||t(/burger|smash/,'burger')||t(/suppers/,'fish')||t(/chips|fries/,'chips')||t(/pasta|noodle/,'pasta')||t(/cake|dessert|tiramisu/,'cake')||t(/steak/,'steak')||t(/korma/,'curry','#e8b455')||t(/saag/,'curry','#6f9a3c')||t(/pakora|nugget|wings|poori/,'starter')||t(/kebab|grill|shish|wrap|hoagie/,'steak')||t(/curr|main|sauce|peas/,'curry')
    ||t(/crisps/,'pack','#c93a2e')||t(/snacks|essentials/,'pack')||['starter']; }
const demoImg=(name,cat,w=1200,h=1200)=>{ const [k,c]=artOf(name,cat); return {src:`demo:${k}:${c||''}`,w,h}; };
const imgSrc=i=>{ if(!i) return ''; if(!i.src.startsWith('demo:')) return i.src; const [,k,c]=i.src.split(':'); return svgUri(ART[k](c)); };
const MINPX=400, OUT=600;                       // below MINPX a photo looks blurry; photos are saved OUT × OUT
const pst=i=>!i?'none':Math.min(i.w,i.h)<MINPX?'low':'ok';

/* ---------- Data ---------- */
const DESC={'Onion Bhaji':'Crisp onion fritters with mint sauce','Mix Pakora':'Chicken, vegetable and mushroom pakora','Chicken Tikka':'Marinated chicken from the tandoor, served with salad','Chicken Tikka Masala':'Chicken tikka in a creamy tomato and almond sauce','Lamb Bhuna':'Slow-cooked lamb in a thick, spiced sauce','Chicken Korma':'Mild, creamy curry with coconut','Saag Paneer':'Indian cheese with spinach and garlic','Chicken Biryani':'Basmati rice layered with spiced chicken, served with curry sauce','Margherita':'Tomato, mozzarella and basil','Pepperoni':'Tomato, mozzarella and double pepperoni','BBQ Chicken':'BBQ base, chicken, red onion and sweetcorn','Hawaiian':'Ham and pineapple','Fish Supper':'Haddock in batter with chips','Double Smash':'Two smashed patties, cheese and burger sauce'};
/* Chilli Cottage categories as on the current Categories page: name, discount %, on (unlocked), description, items */
const CC=[['Offer Category',15,0],['Munchy Box',0,1],['Bucket Meals',0,1,'',[['10pcs Chicken Bucket',14.95],['Family Wings Bucket',12.95]]],['Pizza Deals',0,1],['Set Meals',0,0,'',[['Set Meal for 2',24.95]]],
  ['Pakoras',15,1,'',[['Chicken Pakora',5.95],['Vegetable Pakora',4.5],['Haggis Pakora',5.5]]],['Quick Snacks',15,1,'',[['Chips & Cheese',4.2],['Chicken Nuggets',4.5]]],['Pooris',15,0,'',[['Chicken Poori',5.95]]],['Hoagies',15,1,'',[['Chicken Hoagie',7.5],['Donner Hoagie',7.5]]],
  ['Chicken',15,1,'',[['3pcs Chicken & Chips',7.95],['6 Hot Wings',5.5]]],['On The Grill',15,0,'',[['Mixed Grill',14.95]]],['Wraps',15,1,'',[['Chicken Tikka Wrap',6.95]]],['Burgers',15,1,'We use fresh fillets. All meals include fries & can',[['Fillet Burger',6.5],['Cheese Burger',5.95]]],
  ['Kebabs',15,1,'All kebabs served with salad & sauce.',[['Donner Kebab',7.95],['Chicken Shish Kebab',8.95]]],['Taste Max Pizza',15,1,'',[['Max Margherita Pizza',8.95],['Max Donner Pizza',10.95]]],['Calzone',15,1,'',[['Chicken Calzone Pizza',9.95]]],
  ['Popular Curries',15,0,'All curries can be prepared with the following.',[['Chicken Madras Curry',9.95]]],['Homestyle Curries',15,0,'Stewed in an onion & tomato based sauce, flavoured with herbs and spices.',[['Lamb Desi Curry',10.95]]],['Vegetable Curries',15,1,'',[['Tarka Daal Curry',7.95],['Aloo Gobi Curry',7.95]]]];
function seedRest(r){ const cats=[], items=[]; let id=0;
  if(r.name==='testing') return {cats:[],items:[],catInfo:{}};
  const add=(cat,name,price,desc,img,x={})=>{ if(!cats.includes(cat)) cats.push(cat); items.push({id:++id,cat,name,price,desc:desc||'',disc:0,img:img||null,on:true,subs:[],...x}); };
  if(r.id===1){
    add('Munchy Box','10 inch Chicken Munchy Box',10,'2pcs Chicken, 3 Hot Wings, 4 Chicken Nuggets, Fillet Burger, Chips',null);
    add('Munchy Box','10 inch Munchy Box',10,'Chicken, Veg & Mushroom Pakora, Onion Rings Chips, Lamb Donner, Pitta Bread, Salad, Sauce',null);
    add('Munchy Box','12 inch Munchy Box',13,'Chicken, Veg & Mushroom Pakora, Onion Rings Chips, Lamb Donner, Pitta Bread, Nan Bread, 2 Tubs of Sauce',demoImg('munchy','box'));
    CC.forEach(([cat,,,,l])=>(l||[]).forEach(([name,price],i)=>add(cat,name,price,'',i%3<2?demoImg(name,cat):null))); }
  Object.entries(MENUS[r.cuisine]).forEach(([cat,l])=>l.forEach(([name,price],i)=>{ const k=(id*7+r.id*3)%10;
    add(cat,name,price,DESC[name],k<6?demoImg(name,cat):k===6?demoImg(name,cat,320,240):null,
      {disc:k===3?10:0,on:k!==9,subs:/^(Margherita|Pepperoni|Chicken Biryani)$/.test(name)?(cat==='Pizzas'?[['10 inch',0,'6 slices'],['12 inch',2.5,'8 slices'],['16 inch',6,'12 slices']]:[['Regular',0,''],['Large',3,'Serves two']]).map(([n,p,d])=>({name:n,price:+(price+p).toFixed(2),desc:d,on:true})):[]}); }));
  const catInfo={};
  if(r.id===1){ const rest=cats.filter(c=>!CC.some(x=>x[0]===c)); CC.forEach(([c,disc,on,desc])=>catInfo[c]={disc,on:!!on,deal:false,desc:desc||''}); rest.forEach(c=>catInfo[c]={disc:15,on:true,deal:false,desc:''}); return {cats:[...CC.map(x=>x[0]),...rest],items,catInfo}; }
  cats.forEach((c,i)=>catInfo[c]={disc:(r.id+i)%3?0:10,on:true,deal:(r.id+i)%4===0,desc:c==='Biryani'?'Served with curry sauce':c==='Pizzas'?'Stone baked with mozzarella and tomato':''});
  return {cats,items,catInfo}; }
/* ---------- Add-ons ----------
   addGroups = the partner's add-on groups {gid,name,opts:[{name,price}]}; item.addons = the groups linked to that item, each with its own order and options. */
const AG=[[/pizza|calzone|margherita|pepperoni|hawaiian|bbq chicken|vegetarian supreme/i,'Choose Pizza Toppings',['Green Chillies','Spicy Paneer','Pepperoni','Peppers','Salami','Spicy Chicken','Chicken','Cheese','Chicken Donner','Onions','Original Donner','Jalapenos','Ham','Pineapple','Sweetcorn','Mushrooms'].map(n=>[n,1])],
  [/curr|biryani/i,'Choose Rice or Naan',[['Pilau Rice',2.5],['Boiled Rice',2.2],['Plain Naan',2.5],['Garlic Naan',3],['Peshwari Naan',3.2]]],
  [/burger|smash|wrap|hoagie|kebab|donner|munchy|steak|supper|bucket/i,'Choose a Sauce',[['Garlic Mayo',0],['Chilli Sauce',0],['BBQ Sauce',.5],['Burger Sauce',.5]]],
  [/burger|smash|wrap|hoagie|kebab/i,'Make it a Meal',[['Regular Chips',2],['Large Chips',3],['Can of Juice',1.2]]]];
const LOCAL=[['Any 2 Pizzas 14.99',14.99,'Choose any two pizzas for 14.99.'],['Margherita Pizza',9.99,'Classic Italian cheese and tomato sauce.'],['Hawaiian Pizza',9.99,'Classic Italian cheese and ham and pineapple.'],['Double Pepperoni Pizza',9.99,'Classic Italian cheese, double pepperoni.'],['Vegetarian Pizza',9.99,'Classic Italian cheese, spicy paneer, mushrooms, peppers and jalapeno.'],['Americans Pizza',9.99,'Classic Italian cheese, pepperoni, salami and jalapeno.'],['Turkish Pizza',9.99,'Classic Italian cheese, donner meat, chicken donner, cheese and jalapeno.'],['Create Your Own Pizza',9.99,'Create your own favourite pizza with any four free toppings.']];
/* adds the add-on data once, to new sample data and to data saved by an earlier version of these pages */
function withAddons(db){ RESTS.forEach(r=>{ const d=db[r.id]; if(!d||d.addGroups) return;
    if(r.id===2&&!d.cats.includes('Italian Pizzas')){ let id=Math.max(0,...d.items.map(i=>i.id)); d.cats.unshift('Italian Pizzas'); d.catInfo['Italian Pizzas']={disc:0,on:true,deal:false,desc:''}; LOCAL.forEach(([name,price,desc],i)=>d.items.push({id:++id,cat:'Italian Pizzas',name,price,desc,disc:0,img:i%4?demoImg(name,'pizza'):null,on:true,subs:[]})); }
    const tx=i=>i.name+' '+i.cat; d.addGroups=AG.filter(([re])=>d.items.some(i=>re.test(tx(i)))).map(([,name,o],n)=>({gid:n+1,name,opts:o.map(([name,price])=>({name,price}))}));
    d.items.forEach(i=>i.addons=/^Any 2|deal/i.test(i.name)?[]:d.addGroups.filter(g=>AG.find(a=>a[1]===g.name)[0].test(tx(i))).map(g=>JSON.parse(JSON.stringify(g)))); }); return db; }
const addonsOf=i=>i.addons||[];
let DB=withAddons((()=>{ try{ const s=JSON.parse(sessionStorage.getItem('dgItems')); if(s&&s[1]&&s[1].catInfo) return s; }catch(e){} return Object.fromEntries(RESTS.map(r=>[r.id,seedRest(r)])); })());
function saveDB(){ try{ sessionStorage.setItem('dgItems',JSON.stringify(DB)); return true; }catch(e){ toast('Saved for now, but the browser is out of space for photos. It will reset when you leave this page.','err'); return false; } }
const catMeta=(pid,c)=>DB[pid].catInfo[c]||(DB[pid].catInfo[c]={disc:0,on:true,deal:false,desc:''});
/* keep the chosen partner when moving between Items and Categories */
const navPid=pid=>$$('#navSub a').forEach(a=>a.href=a.getAttribute('href').split('?')[0]+(pid?'?pid='+pid:''));
const restOf=pid=>RESTS.find(r=>r.id===+pid);
const hasSubs=i=>i.subs&&i.subs.length>0;
const fromPrice=i=>hasSubs(i)?Math.min(...i.subs.map(s=>+s.price||0)):i.price;
const priceTxt=i=>hasSubs(i)&&i.subs.length>1?'From '+money(fromPrice(i)):money(fromPrice(i));

/* ---------- Empty state picture ---------- */
const NODATA=`<svg viewBox="0 0 170 150" fill="none" aria-hidden="true"><circle cx="86" cy="76" r="66" fill="#eff1f7"/><g stroke="#d5d9e6" stroke-width="1.6" fill="#fff"><rect x="6" y="26" width="38" height="38" rx="3" transform="rotate(-38 25 45)"/><rect x="52" y="40" width="36" height="46" rx="3" transform="rotate(14 70 63)"/><rect x="104" y="8" width="42" height="52" rx="3" transform="rotate(26 125 34)"/><rect x="128" y="76" width="30" height="34" rx="3" transform="rotate(28 143 93)"/><path d="M34 84h30l10-10h62a6 6 0 0 1 6 7l-6 42a8 8 0 0 1-8 7H46a8 8 0 0 1-8-7l-8-33a5 5 0 0 1 4-6z"/></g><g fill="#c3c8d8" font-family="Inter,sans-serif" font-size="20" font-weight="600" text-anchor="middle"><text x="25" y="52" transform="rotate(-38 25 45)">?</text><text x="71" y="66" transform="rotate(14 70 63)">?</text><text x="125" y="42" transform="rotate(26 125 34)">?</text></g><circle cx="122" cy="112" r="15" fill="#fff" stroke="#b9c0d3" stroke-width="5"/><path d="M134 124l14 14" stroke="#b9c0d3" stroke-width="7" stroke-linecap="round"/></svg>`;

/* ---------- Restaurant picker ---------- */
function restPicker(host,pid,onPick,opts={}){ const r=restOf(pid), box=$(host); let act=-1;
  box.innerHTML=`<div class="cbx"><button type="button" class="cbx-b" id="${opts.id||'rpBtn'}" aria-haspopup="listbox" aria-expanded="false" ${opts.lock?'disabled':''}><span class="grow ${r?'':'ph'}">${r?esc(r.name):opts.ph||'Select partner'}</span><span class="ms sm">expand_more</span></button>
    <div class="cbx-p"><label class="search"><span class="ms">search</span><input placeholder="Search partners" aria-label="Search partners"></label><div class="cbx-l" role="listbox"></div></div></div>`;
  const btn=$('.cbx-b',box), pop=$('.cbx-p',box), inp=$('.cbx-p input',box), list=$('.cbx-l',box);
  const draw=()=>{ const q=inp.value.trim().toLowerCase(), l=RESTS.filter(x=>x.name.toLowerCase().includes(q)); act=Math.min(act,l.length-1);
    list.innerHTML=l.map((x,i)=>`<button type="button" role="option" aria-selected="${x.id===+pid}" class="cbx-o ${x.id===+pid?'sel':''} ${i===act?'act':''}" data-id="${x.id}"><span class="grow">${esc(x.name)}</span><span class="n">${opts.count?opts.count(DB[x.id]):plural(DB[x.id].items.length,'item')}</span></button>`).join('')||'<div class="cbx-none">No partners match</div>';
    $('.cbx-o.act',list)?.scrollIntoView({block:'nearest'}); };
  const open=o=>{ pop.classList.toggle('show',o); btn.setAttribute('aria-expanded',o); if(o){ inp.value=''; act=-1; draw(); inp.focus(); } };
  btn.onclick=()=>open(!pop.classList.contains('show'));
  inp.oninput=()=>{ act=0; draw(); };
  inp.onkeydown=e=>{ const n=$$('.cbx-o',list).length; if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); act=n?(act+(e.key==='ArrowDown'?1:-1)+n)%n:-1; draw(); } else if(e.key==='Enter'){ e.preventDefault(); ($('.cbx-o.act',list)||$('.cbx-o',list))?.click(); } else if(e.key==='Escape'){ e.stopPropagation(); open(false); btn.focus(); } };
  list.onclick=e=>{ const o=e.target.closest('.cbx-o'); if(o){ open(false); onPick(+o.dataset.id); } };
  box._close=()=>open(false); }
document.addEventListener('click',e=>{ $$('.cbx-p.show').forEach(p=>{ if(!p.parentNode.contains(e.target)){ p.classList.remove('show'); p.previousElementSibling.setAttribute('aria-expanded','false'); } }); if(!e.target.closest('.fchip')) closeMenus(); });

/* ---------- Photo popup: upload, position, replace, remove ---------- */
const CS=280; let PB=null;                       // PB = {it, cb, im, url, w, h, z, x, y}
const dndAttr=fn=>`ondragover="event.preventDefault();this.classList.add('drag')" ondragleave="this.classList.remove('drag')" ondrop="event.preventDefault();event.stopPropagation();this.classList.remove('drag');${fn}(event.dataTransfer.files)"`;
const fileIn=(fn,multi)=>`<input type="file" accept="image/png,image/jpeg,image/webp" ${multi?'multiple':''} hidden onchange="${fn}([...this.files]);this.value=''">`;
const keyOpen=`onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.querySelector('input').click()}"`;
function badFile(f){ if(!f) return 'Choose a photo'; if(/hei[cf]$/i.test(f.type)||/\.hei[cf]$/i.test(f.name)) return `${f.name} is an iPhone HEIC photo. Save it as JPG first.`; if(!/^image\/(png|jpe?g|webp)$/.test(f.type)) return `${f.name} isn't a JPG, PNG or WebP photo`; if(f.size>10*1024*1024) return `${f.name} is over 10MB. Use a smaller photo.`; return ''; }
function readImg(f){ return new Promise((ok,no)=>{ const url=URL.createObjectURL(f), im=new Image(); im.onload=()=>ok({im,url,w:im.naturalWidth,h:im.naturalHeight}); im.onerror=()=>{ URL.revokeObjectURL(url); no(); }; im.src=url; }); }
function toJpg(im,sx,sy,sw){ const cv=document.createElement('canvas'); cv.width=cv.height=OUT; const x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,OUT,OUT); x.imageSmoothingQuality='high'; x.drawImage(im,sx,sy,sw,sw,0,0,OUT,OUT); return cv.toDataURL('image/jpeg',.82); }
/* it: {name,price text,desc,img}; cb(img|null) runs when the photo changes */
function photoBox(it,cb,file){ PB={it,cb}; $('#mdl').className='mdl mid'; drawPB(); $('#modal').classList.add('show'); if(file) pbFile([file]); else setTimeout(()=>$('#mdl .upz, #mdl .upa label')?.focus(),40); }
function pbPic(){ return PB.im?`<img class="cr" data-k="${84/CS}" src="${PB.url}" alt="">`:PB.it.img?`<img src="${imgSrc(PB.it.img)}" alt="">`:'<span class="ms">image</span>'; }
function drawPB(){ const it=PB.it, i=it.img, st=PB.im?pst(PB):pst(i);
  $('#mdl').innerHTML=`<div class="mdl-h"><h3>${i?'Product photo':'Add product photo'}<div class="sub2" style="font-weight:400;white-space:normal">${esc(it.name||'New item')}</div></h3><button class="xbtn" onclick="closeModal()" aria-label="Close"><span class="ms sm">close</span></button></div>
  <div class="mdl-b" style="padding-top:8px"><div class="pbx"><div>
    ${PB.im?`<div class="crop" id="crop" tabindex="0" role="img" aria-label="Photo position. Drag, or use the arrow keys, to move it."><img class="cr" data-k="1" src="${PB.url}" alt=""></div>
      <label class="zoom"><span class="ms sm">photo_size_select_small</span><input type="range" min="1" max="3" step="0.01" value="${PB.z}" aria-label="Zoom" oninput="pbZoom(+this.value)"><span class="ms sm">photo_size_select_large</span></label>
      <div class="upa"><label class="btn btn-sm btn-sec2" tabindex="0" ${keyOpen}><span class="ms">upload</span>Choose another${fileIn('pbFile')}</label></div>`
    :i?`<img class="shot" src="${imgSrc(i)}" alt="${esc(it.name)}"><div class="upa"><label class="btn btn-sm btn-sec" tabindex="0" ${keyOpen}><span class="ms">upload</span>Replace${fileIn('pbFile')}</label><button class="btn btn-sm btn-danger-o" onclick="pbRemove()"><span class="ms">delete</span>Remove</button></div>`
    :`<label class="upz sq" tabindex="0" ${keyOpen} ${dndAttr('pbFile')}><span class="circ"><span class="ms">add_photo_alternate</span></span><span class="t1"><b>Upload photo</b> or drag it here</span><span class="t2">JPG, PNG or WebP · up to 10MB<br>Square, ${OUT} × ${OUT} px or larger</span>${fileIn('pbFile')}</label>`}
    </div><div style="display:flex;flex-direction:column;gap:18px">
      <div><p class="lblh">How it looks on the menu</p><div class="pmini"><div class="tx"><b>${esc(it.name||'Item name')}</b>${it.desc?`<p>${esc(it.desc)}</p>`:'<p></p>'}<span>${esc(it.price||'')}</span></div><div class="pic">${pbPic()}</div></div></div>
      ${st==='low'?`<div class="note"><span class="ms">warning</span><div>This photo is only ${PB.im?PB.w:i.w} × ${PB.im?PB.h:i.h} px, so it may look blurry. ${OUT} × ${OUT} px or larger is best.</div></div>`:''}
      <ul class="tips">${PB.im?'<li><span class="ms">open_with</span>Drag the photo to centre the food, and zoom in to fill the square.</li>':''}<li><span class="ms">check</span>One dish, close up and well lit</li><li><span class="ms">check</span>Plain background, no text or logos</li><li><span class="ms">check</span>The restaurant's own photo, not one from the web</li></ul>
    </div></div></div>
  <div class="mdl-f"><button class="btn btn-sec2" onclick="closeModal()">${PB.im||!i?'Cancel':'Close'}</button>${PB.im||!i?`<button class="btn btn-primary" onclick="pbSave()" ${PB.im?'':'disabled'}>Save photo</button>`:''}</div>`;
  if(PB.im) bindCrop(); }
async function pbFile(fs){ const f=fs[0], b=badFile(f); if(b) return toast(esc(b),'err');
  const me=PB; try{ const r=await readImg(f); if(PB!==me){ URL.revokeObjectURL(r.url); return; } if(PB.url) URL.revokeObjectURL(PB.url); Object.assign(PB,r,{z:1}); const s=CS/Math.min(r.w,r.h); PB.x=(CS-r.w*s)/2; PB.y=(CS-r.h*s)/2; drawPB(); $('#crop').focus(); }catch(e){ toast(`${esc(f.name)} couldn't be read as a photo`,'err'); } }
const pbS=()=>CS/Math.min(PB.w,PB.h)*PB.z;
function pbApply(){ const s=pbS(), W=PB.w*s, H=PB.h*s; PB.x=Math.min(0,Math.max(CS-W,PB.x)); PB.y=Math.min(0,Math.max(CS-H,PB.y)); $$('#mdl img.cr').forEach(e=>{ const k=+e.dataset.k; e.style.cssText=`width:${W*k}px;height:${H*k}px;transform:translate(${PB.x*k}px,${PB.y*k}px)`; }); }
function pbZoom(z){ const o=pbS(), c=CS/2; PB.z=z; const n=pbS()/o; PB.x=c-(c-PB.x)*n; PB.y=c-(c-PB.y)*n; pbApply(); }
function bindCrop(){ const c=$('#crop'); let d=null; pbApply();
  c.onpointerdown=e=>{ d={x:e.clientX-PB.x,y:e.clientY-PB.y}; try{ c.setPointerCapture(e.pointerId); }catch(_){} };
  c.onpointermove=e=>{ if(d){ PB.x=e.clientX-d.x; PB.y=e.clientY-d.y; pbApply(); } }; c.onpointerup=c.onpointercancel=()=>d=null;
  c.onkeydown=e=>{ const m={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]; if(m){ e.preventDefault(); PB.x+=m[0]; PB.y+=m[1]; pbApply(); } };
  c.onwheel=e=>{ e.preventDefault(); const z=Math.min(3,Math.max(1,PB.z-e.deltaY*.003)); $('.zoom input').value=z; pbZoom(z); }; }
function pbSave(){ const s=pbS(), img={src:toJpg(PB.im,-PB.x/s,-PB.y/s,CS/s),w:PB.w,h:PB.h}, cb=PB.cb; closeModal(); cb(img); }
function pbRemove(){ const cb=PB.cb; closeModal(); cb(null); }

/* ---------- Small UI helpers ---------- */
function modal(h,cls=''){ $('#mdl').className='mdl '+cls; $('#mdl').innerHTML=h; $('#modal').classList.add('show'); }
function closeModal(){ $('#modal').classList.remove('show'); if(PB&&PB.url) URL.revokeObjectURL(PB.url); PB=null; if(typeof onModalClose==='function') onModalClose(); }
function closeMenus(){ $$('.menu.show').forEach(m=>m.classList.remove('show')); }
function toggleMenu(b){ const m=b.nextElementSibling, was=m.classList.contains('show'); closeMenus(); if(!was) m.classList.add('show'); }
function toast(msg,kind,undo){ if(undo) $$('#toasts .toast.u').forEach(t=>t.remove());   // only the latest change can be undone
  const el=document.createElement('div'); el.className='toast'+(undo?' u':''); el.setAttribute('role','status'); const bad=kind==='err'; if(bad) el.style.borderLeftColor='var(--red)';
  el.innerHTML=`<span class="ms fill" ${bad?'style="color:var(--red)"':''}>${bad?'error':'check_circle'}</span><span class="grow">${msg}</span>${undo?'<button>Undo</button>':''}`; if(undo) $('button',el).onclick=()=>{ undo(); el.remove(); };
  $('#toasts').appendChild(el); setTimeout(()=>el.remove(),undo?6000:bad?5000:3200); }
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ if($('#modal').classList.contains('show')){ if(typeof okToClose!=='function'||okToClose()) closeModal(); } else closeMenus(); } });
$('#ham').onclick=()=>$('#app').classList.toggle('nav-open');
$('#navToggle').onclick=()=>{ const o=$('#navToggle').classList.toggle('open'); $('#navToggle').setAttribute('aria-expanded',o); $('#navSub').classList.toggle('hide',!o); };
