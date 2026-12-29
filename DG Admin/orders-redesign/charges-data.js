/* =========================================================
   DELIVERY CHARGES — the one place that keeps what each restaurant charges for delivery.
   Used by delivery-charges.html and partners.html.
   Kept in sessionStorage, so it lasts until the browser tab is closed.
   Load after cuisines-data.js, which has the list of restaurants (PT).

   One restaurant: {type:'pc' or 'mi', pc:[{code,fee,min}], mi:[{to,fee,min}]}
     type = the one in use: by postcode or by miles, never both. The other list is kept, not used.
     pc   = first part of the postcode. mi = up to this many miles; it starts where the one before ends.
     fee  = delivery charge in £, min = minimum order in £ (0 = none)
   ========================================================= */
const DC=(()=>{
const cp=o=>JSON.parse(JSON.stringify(o));
const pc=(...L)=>L.map(([code,fee,min=0])=>({code,fee,min})), mi=(...L)=>L.map(([to,fee,min=0])=>({to,fee,min}));
/* sample charges. Restaurants that are not here have none yet */
const SEED={
  2601:{type:'pc',pc:pc(['G51',2],['G52',2.5],['G53',3.5],['G41',3.5],['G11',3]),mi:mi([1,1.5],[2,2.5],[3,3.5])},
  2602:{type:'mi',pc:[],mi:mi([2,2,10],[4,3,15])},
  2603:{type:'pc',pc:pc(['G41',2,12],['G42',2,12],['G43',2.5,15],['G44',3,15]),mi:[]},
  2604:{type:'mi',pc:[],mi:mi([1,0,15],[3,2.5,15],[5,4,20])},
  2606:{type:'pc',pc:pc(['G1',2.5,10],['G2',2.5,10],['G3',3,10]),mi:[]},
  2607:{type:'mi',pc:pc(['PA4',2,10],['PA3',2.5,10]),mi:mi([2,2,10],[4,3,12],[6,4,15])},
  2608:{type:'pc',pc:pc(['EH1',2.5,15],['EH3',2.5,15],['EH6',3,15],['EH7',3,15],['EH8',3.5,15]),mi:[]},
  2609:{type:'mi',pc:[],mi:mi([3,2.5,12])},
  2610:{type:'mi',pc:[],mi:mi([2,2,10],[4,3,10])},
  2611:{type:'pc',pc:pc(['KA20',1.5,10],['KA21',2.5,12],['KA22',3,15]),mi:[]},
  2612:{type:'pc',pc:pc(['ML1',2.5,10],['ML4',3,12]),mi:[]},
  2613:{type:'mi',pc:[],mi:mi([1.5,1.5,10],[3,2.5,12])}};
const ALL={...SEED,...AC.get('dgCharges',{})};
const has=id=>!!ALL[id]&&ALL[id][ALL[id].type].length>0;
const get=id=>ALL[id]?cp(ALL[id]):null;
function put(id,h){ ALL[id]=cp(h); const K=AC.get('dgCharges',{}); K[id]=ALL[id]; AC.put('dgCharges',K); }
function drop(id){ delete ALL[id]; const K=AC.get('dgCharges',{}); delete K[id]; AC.put('dgCharges',K); } // Undo of a restaurant's first charge
const gbp=n=>'£'+(+n).toFixed(2), fee=n=>+n?gbp(n):'Free';
/* the lowest and highest charge: £2.00–£3.50 */
function range(L){ const f=L.map(x=>x.fee), a=Math.min(...f), z=Math.max(...f); return a===z?fee(a):`${fee(a)}–${gbp(z)}`; }
return {get,put,drop,has,saved:id=>!!AC.get('dgCharges',{})[id],type:id=>has(id)?ALL[id].type:'',range,sum:id=>has(id)?range(ALL[id][ALL[id].type]):'',gbp,fee,cp};
})();
