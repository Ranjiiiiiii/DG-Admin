/* =========================================================
   CUISINES — the one list of cuisines, and which restaurant has which.
   Used by cuisines.html, partner-cuisines.html, add-partner.html,
   partner-view.html (Edit Partner) and partners.html.
   Kept in sessionStorage, so it lasts until the browser tab is closed.
   ========================================================= */
/* the live list, with the 14 repeated cuisines taken out and "Portugese" spelled correctly */
const CUIS=AC.get('dgCuisineList',null)||['Afghan','African','Arabic','Asian','Baguettes','Bangladeshi','BBQ','Belgian Waffles','Biryani','Brazilian Food','British','Burgers','Burritos','Cakes','Cantonese','Caribbean','Chicken','Chinese','Continental','Crepes','Curry','Deli','Desserts','European','Fast Food','Fish & Chips','French','Gourmet Burgers','Greek','Grilled','Hot Dogs','Ice Cream','Indian','Indo-Chinese Fusion','Indonesian','Iranian','Iraqi','Italian','Jamaican','Japanese','Jerk','Kebabs','Korean','Kosher','Kurdish','Latin American','Lebanese','Malaysian','Mediterranean','Mexican','Middle Eastern','Milkshakes','Moroccan','Nepalese','Noodles','Oriental','Pakistani','Pancakes','Paninis','Pasta','Peri Peri','Persian','Pies','Pizza','Portuguese','Rotisserie','Russian','Salads','Sandwiches','Scottish','Seafood','Singaporean','Smoothies','South African','South American','South Indian','Spanish','Sri Lankan','Steak','Street Food','Sushi','Sweets','Syrian','Taiwanese','Tapas','Tex Mex','Thai','Turkish','Vegan','Vegetarian','Vietnamese','Waffles','Wraps'];
/* restaurants, each with its cuisines (c) */
const PT=[[2601,'Chilli Cottage','Glasgow',['Fast Food','Indian','Italian','Turkish']],[2602,'Local Shop','Cumnock',['Arabic','Bangladeshi']],[2603,'Desi Handi','Glasgow',['Curry','Indian','Pakistani']],[2604,'China Wok','Edinburgh',['Cantonese','Chinese','Noodles']],[2605,'Tartan Fish and Chips','Glasgow',['Fish & Chips','Scottish']],[2606,'Chunks Steak Box','Glasgow',['Burgers','Grilled','Steak']],[2607,'Milanos','Renfrew',['Italian','Pasta','Pizza']],[2608,'Mr Basrai Edinburgh','Edinburgh',['Indian']],[2609,'Chillies','Glasgow',['Curry','Indian']],[2610,'Marinis','Glasgow',['Italian']],[2611,'Multan Tandoori','Stevenston',['BBQ','Curry','Pakistani']],[2612,'Tasty Bite','Holytown',[]],[2613,'Shawarma Grill','Glasgow',['Grilled','Kebabs','Lebanese','Middle Eastern']]].map(([id,n,town,c])=>({id,n,town,c})).concat(AC.get('dgNewRests',[])).sort((a,b)=>a.n.localeCompare(b.n));
{ const kept=AC.get('dgCuisines',{}); const names=AC.get('dgRestNames',{}); PT.forEach(p=>{ p.n0=p.n; if(names[p.id]) p.n=names[p.id]; if(kept[p.id]) p.c=kept[p.id]; }); }
const pt=id=>PT.find(p=>p.id===+id)||null;
const byName=(a,b)=>a.localeCompare(b,'en',{sensitivity:'base'});
/* a restaurant that was just added on Add Partner */
function addRest(r){ const L=AC.get('dgNewRests',[]); L.push(r); AC.put('dgNewRests',L); PT.push(r); saveCuisines(); }
/* a restaurant renamed on Edit Partner. n0 stays the name it started with */
function renameRest(r,n){ if(r.n===n) return; r.n=n; const N=AC.get('dgRestNames',{}); N[r.id]=n; AC.put('dgRestNames',N); }
function saveCuisines(){ CUIS.sort(byName); PT.forEach(p=>p.c.sort(byName)); AC.put('dgCuisineList',CUIS); AC.put('dgCuisines',Object.fromEntries(PT.map(p=>[p.id,p.c]))); }
