/* =========================================================
   OPENING HOURS — the one place that keeps when each restaurant is open.
   Used by opening-hours.html (the weekly table) and partners.html.
   Kept in sessionStorage, so it lasts until the browser tab is closed.
   Load after cuisines-data.js, which has the list of restaurants (PT).

   One restaurant: {del:[7 days], col:[7 days] or null, off:[{date,to,reason}]}
     del = delivery, col = collection (null = same hours as delivery), off = closed dates for both
     a day  = {open, s:[['11:30','22:00'], …]}, Monday first. A closing time that is
     not later than the opening time is on the next day.
   ========================================================= */
const HR=(()=>{
const cp=o=>JSON.parse(JSON.stringify(o)), D3=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const wk=(s,ex={})=>D3.map((_,i)=>{ const x=ex[i]===undefined?s:ex[i]; return x?{open:true,s:cp(x)}:{open:false,s:[]}; });
const lunch=['12:00','14:30'], late=[['12:00','00:00']], nyd=[{date:'2027-01-01',to:'',reason:"New Year's Day"}];
/* sample hours. Restaurants that are not here have none yet */
const SEED={
  2601:{del:wk([['11:30','22:00']],{6:[['16:30','22:00']]}),col:null,off:nyd},
  2602:{del:wk([['08:00','21:00']],{6:[['09:00','18:00']]}),col:null,off:[]},
  2603:{del:wk([lunch,['17:00','22:00']],{0:0}),col:wk([['12:00','22:00']],{0:0}),off:[]},
  2604:{del:wk([['16:30','23:00']],{4:[['16:30','00:00']],5:[['16:30','00:00']]}),col:null,off:nyd},
  2607:{del:wk([['12:00','23:00']],{4:late,5:late}),col:null,off:[]},
  2608:{del:wk([['17:00','22:30']],{1:0}),col:wk([['16:30','22:30']],{1:0}),off:[]},
  2610:{del:wk([['12:00','22:00']],{0:0,6:[['13:00','21:00']]}),col:null,off:[]},
  2611:{del:wk([['16:00','23:30']],{4:[['16:00','01:00']],5:[['16:00','01:00']]}),col:null,off:[]},
  2612:{del:wk([['12:00','21:30']]),col:null,off:[]},
  2613:{del:wk([['11:00','23:00']],{4:[['11:00','02:00']],5:[['11:00','02:00']]}),col:wk([['11:00','00:00']],{4:[['11:00','03:00']],5:[['11:00','03:00']]}),off:[]}};
const ALL={...SEED,...AC.get('dgHours',{})};
const get=id=>ALL[id]?cp(ALL[id]):null;
function drop(id){ delete ALL[id]; const K=AC.get('dgHours',{}); delete K[id]; AC.put('dgHours',K); } // Undo of a restaurant's first hours
function put(id,h){ ALL[id]=cp(h); const K=AC.get('dgHours',{}); K[id]=ALL[id]; AC.put('dgHours',K); }

const mins=t=>{ const [h,m]=t.split(':').map(Number); return h*60+m; };
const len=([f,t])=>{ const x=mins(t)-mins(f); return x>0?x:x+1440; };
const total=W=>W.reduce((a,d)=>a+(d.open?d.s.reduce((b,s)=>b+len(s),0):0),0);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const offOn=(h,d)=>h.off.find(o=>o.date<=iso(d)&&iso(d)<=(o.to||o.date));
const hm=d=>`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;

/* is this week plan open at `now`, until when, and when does it open next */
function at(h,W,now=new Date()){ const L=[];
  for(let k=-1;k<21;k++){ const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k), w=W[(d.getDay()+6)%7]; if(!w.open||offOn(h,d)) continue;
    w.s.forEach(s=>{ const a=new Date(d); a.setMinutes(mins(s[0])); const b=new Date(a); b.setMinutes(b.getMinutes()+len(s)); L.push([a,b]); }); }
  L.sort((x,y)=>x[0]-y[0]); const i=L.findIndex(([a,b])=>a<=now&&now<b);
  if(i<0) return {open:false,next:(L.find(([a])=>a>now)||[null])[0]};
  let e=L[i][1]; L.slice(i+1).forEach(([a,b])=>{ if(a<=e&&b>e) e=b; }); return {open:true,until:e}; }
const when=(d,now)=>{ const k=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5); return (k<1?'':k===1?'tomorrow ':k<7?D3[(d.getDay()+6)%7]+' ':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' ')+hm(d); };
/* the words for the list: {open, t:'Open now', s:'until 22:00'}. null = no hours yet */
function now(id,h=ALL[id]){ if(!h) return null; const n=new Date(), a=at(h,h.del,n), b=h.col?at(h,h.col,n):a;
  if(a.open||b.open){ const long=a.open&&a.until-n>864e5; return {open:true,t:a.open&&b.open?'Open now':a.open?'Delivery only now':'Collection only now',s:long?'all day':'until '+hm((a.open?a:b).until)}; }
  const nx=[a.next,b.next].filter(Boolean).sort((x,y)=>x-y)[0], o=offOn(h,n);
  return {open:false,t:'Closed now',s:o&&o.reason?o.reason:nx?'opens '+when(nx,n):'no open days'}; }

/* days with the same hours in a row become one line: Mon–Thu 11:30–22:00 */
const times=d=>d.open?[...d.s].sort((a,b)=>mins(a[0])-mins(b[0])).map(([f,t])=>f===t?(f==='00:00'?'24 hours':`${f}–${t}`):`${f}–${t}`).join(', '):'Closed';
function lines(W){ const out=[]; W.forEach((d,i)=>{ const t=times(d), l=out[out.length-1]; l&&l.t===t?l.b=i:out.push({a:i,b:i,t}); });
  return out.map(x=>({d:x.a===0&&x.b===6?'Every day':x.a===x.b?D3[x.a]:`${D3[x.a]}–${D3[x.b]}`,t:x.t})); }
return {get,put,drop,has:id=>!!ALL[id],saved:id=>!!AC.get('dgHours',{})[id],now,lines,mins,len,total,iso,cp};
})();
