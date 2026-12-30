'use strict';
// Zusatzfunktionen. Wird vor app.js geladen und nutzt dessen Helfer erst beim Aufruf.
const MOODS=['Schlecht','Mäßig','Okay','Gut','Super'];
const BODY=[['bauch','Bauch'],['huefte','Hüfte'],['brust','Brust'],['arm','Oberarm'],['bein','Oberschenkel']];
let view='rezepte', month=null;

/* ---------- Heute ---------- */
function todayExtra(){
  const x=day(cur);
  return `<div class="tile" style="min-height:0;margin-top:12px"><div class="row between"><h3>Gewohnheiten</h3><button class="lk" data-a="habits">Bearbeiten</button></div>${S.habits.length?S.habits.map(h=>`<label class="check"><input type="checkbox" data-habit="${h.id}" id="h${h.id}" ${x.habits[h.id]?'checked':''}><span>${esc(h.n)}</span></label>`).join(''):'<small>Zum Beispiel Vitamin D, Dehnen oder kein Handy im Bett.</small>'}</div>
  <div class="tile" style="min-height:0;margin-top:12px"><h3>Wie war der Tag?</h3><div class="moods" role="group" aria-label="Stimmung">${MOODS.map((m,i)=>`<button data-a="mood" data-v="${i+1}" aria-pressed="${x.mood===i+1}">${m}</button>`).join('')}</div><button class="lk" data-a="note" style="text-align:left">${x.note?esc(x.note):'Notiz schreiben'}</button></div>`;
}
const planned=(d,m)=>S.plans.filter(p=>p.d===d&&p.meal===m);
const plannedRows=(d,m)=>planned(d,m).map(p=>`<div class="row"><button class="item grow" data-a="planItem" data-v="${p.id}"><span class="grow"><b>${esc(planName(p))}</b><small>Geplant, ${num(planK(p))} kcal</small></span></button>${ib('planEat','plus',esc(planName(p))+' eintragen',`data-v="${p.id}"`)}</div>`).join('');
const planSet=p=>S.sets.find(t=>t.id===p.set);
const planName=p=>p.set?planSet(p)?.n||'Gelöschte Mahlzeit':RECIPES[p.r].n;
const planK=p=>p.set?(planSet(p)?setK(planSet(p)):0):recipeSum(RECIPES[p.r]).kcal;
const entryOf=(f,g,m)=>({id:uid(),meal:m,n:f.n,g,kcal:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100,src:f,t:Date.now()});
function recipeFood(i){const r=RECIPES[i],s=recipeSum(r),q=100/s.g;return{id:'r'+i,n:r.n,k:s.kcal*q,p:s.p*q,c:s.c*q,f:s.f*q,g:s.g,u:'1 Portion'}}

/* ---------- Wochenplan und Einkauf ---------- */
const segs=()=>`<div class="chips" style="margin-top:14px">${[['rezepte','Rezepte'],['plan','Wochenplan'],['einkauf','Einkaufsliste']].map(([k,l])=>`<button class="chip seg ${view===k?'on':''}" data-a="view" data-v="${k}">${l}</button>`).join('')}</div>`;
function wochenplan(){
  return `<section class="hero"><h1>Wochenplan</h1>${segs()}</section><section class="sec">${Array.from({length:7},(_,i)=>shift(today(),i)).map(d=>{const l=S.plans.filter(p=>p.d===d).sort((a,b)=>a.meal-b.meal);
    return `<div class="meal"><div class="row"><div class="grow"><h2>${d===shift(today(),1)?'Morgen':dayName(d)}</h2><small>${l.length?num(l.reduce((a,p)=>a+planK(p),0))+' kcal geplant':'Noch nichts geplant'}</small></div>${ib('planNew','plus','Mahlzeit einplanen',`data-v="${d}"`)}</div>${l.map(p=>`<button class="item" data-a="planItem" data-v="${p.id}"><span class="grow"><b>${esc(planName(p))}</b><small>${MEALS[p.meal]}</small></span><span class="num">${num(planK(p))}</span></button>`).join('')}</div>`}).join('')}
  <button class="btn" data-a="planShop" style="margin-top:16px" ${S.plans.some(p=>p.d>=today()&&p.d<=shift(today(),6))?'':'disabled'}>Zutaten auf die Einkaufsliste</button></section>`;
}
function einkauf(){
  const l=[...S.shop].sort((a,b)=>!!a.done-!!b.done);
  return `<section class="hero"><h1>Einkaufsliste</h1>${segs()}</section><section class="sec"><div class="row"><div class="grow"><input id="shopIn" aria-label="Artikel" placeholder="Artikel hinzufügen" maxlength="80" enterkeyhint="done" autocomplete="off"></div>${ib('shopAdd','plus','Hinzufügen')}</div>
  <div class="list" style="margin-top:10px">${l.map(i=>`<div class="row"><label class="check grow" style="margin:0;padding:12px 0"><input type="checkbox" id="s${i.id}" data-shop="${i.id}" ${i.done?'checked':''}><span class="${i.done?'done':''}">${esc(i.n)}${i.g?`: ${ingText(i.n,i.g)}`:''}</span></label>${ib('shopDel','x','Entfernen',`data-v="${i.id}"`)}</div>`).join('')||'<p class="dim" style="padding:12px 0">Noch leer. Tippe bei einem Rezept auf „Zutaten einkaufen“ oder übernimm den Wochenplan.</p>'}</div>
  ${l.some(i=>i.done)?'<button class="btn s" data-a="shopClear" style="margin-top:12px">Erledigte entfernen</button>':''}</section>`;
}
function toShop(items){const o=S.shop.map(i=>({...i}));for(const[n,g]of items){const e=o.find(i=>i.n===n&&!i.done&&i.g);if(e)e.g+=g;else o.push({id:uid(),n,g})}S.shop=o}
const planSheet=(d,ref)=>{const o=[...S.sets.map(t=>['s:'+t.id,t.n+' (gespeichert)']),...RECIPES.map((r,i)=>['r:'+i,r.n])];
  open('Mahlzeit einplanen',`${select('plR','Gericht',o.map(([k,n])=>[k,esc(n)]),ref||o[0][0])}${select('plD','Tag',Array.from({length:7},(_,i)=>shift(today(),i)).map(x=>[x,dayName(x)]),d)}${select('plM','Mahlzeit',MEALS.map((m,i)=>[i,m]),ref?.[0]==='r'?RECIPES[+ref.slice(2)].m:1)}<button class="btn" data-a="planSave" style="margin-top:18px">Einplanen</button>`)};

/* ---------- Auswertung ---------- */
function slope(days=28){ // kg pro Tag, lineare Regression
  const l=S.weights.filter(w=>w.d>=shift(today(),-days));if(l.length<4)return null;
  const t=l.map(w=>toDate(w.d)/864e5),n=l.length,mt=t.reduce((a,b)=>a+b)/n,mk=l.reduce((a,w)=>a+w.kg,0)/n;
  if(t[n-1]-t[0]<9.5)return null;
  return{b:t.reduce((a,x,i)=>a+(x-mt)*(l[i].kg-mk),0)/t.reduce((a,x)=>a+(x-mt)**2,0),from:l[0].d,to:l[n-1].d,span:Math.round(t[n-1]-t[0])};
}
function realNeed(){ // Gemessener Verbrauch = gegessen minus Energie aus der Gewichtsänderung
  const s=slope();if(!s||s.span<14)return null;const d=[];for(let x=s.from;x<s.to;x=shift(x,1))d.push(x);
  const l=d.filter(x=>day(x).meals.length);if(l.length<d.length*.8)return null;
  const avg=f=>l.reduce((a,x)=>a+f(x),0)/l.length,v=avg(x=>sum(x).kcal)-s.b*7700;
  return v>800&&v<7000?{v:Math.round(v/10)*10,calc:Math.round(avg(x=>plan(x).need)/10)*10,n:l.length}:null;
}
function trend(){
  const s=slope(),g=goals();if(!s)return '<p class="note">Wiege dich ein paar Mal über zwei Wochen, dann siehst du hier deinen Trend und eine Prognose.</p>';
  const w=s.b*7,left=kg()-S.profile.goal;let t=Math.abs(w)<.05?'Dein Gewicht ist gerade stabil.':`Trend: ${num(Math.abs(w),2)} kg pro Woche ${w<0?'weniger':'mehr'}.`;
  if(g.aim==='ab'&&w<-.05&&left>0){const wk=left/-w;if(wk<=156)t+=` Bleibt es so, erreichst du ${num(S.profile.goal,1)} kg etwa im ${toDate(shift(today(),Math.round(wk*7))).toLocaleDateString('de-DE',{month:'long',year:'numeric'})}.`}
  if(w<-kg()*.01)t+=' Das ist schneller als 1 % deines Gewichts pro Woche. Ein kleineres Defizit schont Muskeln und Energie.';
  const r=realNeed();return `<p class="note">${t}</p>${r?`<p class="note"><b>Gemessener Verbrauch: etwa ${num(r.v)} kcal am Tag.</b> Die Formel samt Sport sagt ${num(r.calc)}. Grundlage sind ${r.n} Tage mit Einträgen und dein Gewichtstrend. Vergessene Einträge machen den Wert zu niedrig.</p>`:''}`;
}
function calendar(){
  const m=month||today().slice(0,7),[y,mo]=m.split('-').map(Number),n=new Date(y,mo,0).getDate(),off=(new Date(y,mo-1,1).getDay()+6)%7;
  return `<div class="row between" style="margin-top:8px">${ib('month','l','Monat zurück','data-v="-1"')}<b>${new Date(y,mo-1,15).toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b>${m<today().slice(0,7)?ib('month','r','Monat vor','data-v="1"'):'<span class="ico"></span>'}</div>
  <div class="cal">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<small>${d}</small>`).join('')}${'<i></i>'.repeat(off)}${Array.from({length:n},(_,i)=>{const d=m+'-'+pad(i+1),has=day(d).meals.length,o=has?plan(d).kcal-sum(d).kcal:0,s=!has?'':o<-.5?'over':'in';return `<button data-a="goto" data-v="${d}" class="${s}" ${d>today()?'disabled':''} aria-label="${i+1}., ${!has?'ohne Eintrag':s==='in'?'im Limit':'über dem Limit'}">${i+1}<span>${s==='over'?'−'+num(-o):s?'ok':''}</span></button>`}).join('')}</div>`;
}
function bodyBox(){
  const l=S.body[S.body.length-1],f=S.body[0];
  return `<div class="row between"><h2>Körpermaße</h2><button class="lk" data-a="body">Eintragen</button></div>${l?`<div class="list">${BODY.filter(([k])=>S.body.some(b=>b[k])).map(([k,n])=>{const a=S.body.filter(b=>b[k]),e=a[a.length-1][k],d=e-a[0][k];return `<div class="item"><span class="grow">${n}</span><span class="dim">${a.length>1?(d>0?'+':d<0?'−':'±')+num(Math.abs(d),1)+' cm':''}</span><b class="num">${num(e,1)} cm</b></div>`}).join('')}</div>`:'<p class="dim">Maße zeigen Fortschritt oft früher als die Waage.</p>'}`;
}
function longest(){let b=0,n=0,p='';for(const d of Object.keys(S.days).filter(d=>S.days[d].meals?.length).sort()){n=p&&shift(p,1)===d?n+1:1;p=d;b=Math.max(b,n)}return b}
function badges(){
  const D=Object.keys(S.days),L=longest(),g=goals(),c=f=>D.filter(f).length;
  return [['Erste Mahlzeit',c(d=>day(d).meals.length),1],['7 Tage am Stück',L,7],['30 Tage am Stück',L,30],['10 Tage genug getrunken',c(d=>day(d).water>=g.water),10],['10-mal Eiweißziel',c(d=>sum(d).p>=g.prot),10],['10 Sporteinheiten',D.reduce((a,d)=>a+day(d).sport.length,0),10],['50.000 Schritte',D.reduce((a,d)=>a+day(d).steps,0),50000],['7 Nächte mit 7 Stunden',c(d=>day(d).sleep>=7),7],['5 eigene Mahlzeiten',S.sets.length,5],...(g.care?[]:[['10 Fastenziele',S.fasts.filter(f=>f.end-f.start>=f.goal*HOUR).length,10]])];
}
const badgeBox=()=>{const l=badges();return `<h2>Erfolge</h2><small>${l.filter(b=>b[1]>=b[2]).length} von ${l.length} geschafft</small><div class="badges">${l.map(([n,v,z])=>`<div class="${v>=z?'on':''}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle cx="20" cy="20" r="11"/>${v>=z?'<path d="m14 20 4 4 8-8"/>':''}</svg><span>${n}<small>${v>=z?'Geschafft':num(v)+' / '+num(z)}</small></span></div>`).join('')}</div>`};
const historyExtra=()=>`<section class="sec"><h2>Monat</h2>${calendar()}</section><section class="sec">${bodyBox()}</section><section class="sec">${badgeBox()}</section>`;

/* ---------- Aktionen ---------- */
function quick(e){open(e?'Schnelleintrag ändern':'Schnell eintragen',`<p class="dim">Wenn du nur die Kalorien kennst, zum Beispiel im Restaurant.</p>${field('qn','Was war es?',e?.n||'','placeholder="z. B. Essen beim Italiener" maxlength="80"')}<div class="two"><div>${field('qk','Kalorien',e?num(e.kcal):'','inputmode="numeric"')}</div><div>${field('qp','Eiweiß in g, optional',e?.p?num(e.p):'','inputmode="decimal"')}</div></div>${ERR}<button class="btn" data-a="quickSave">${e?'Änderung speichern':'Hinzufügen'}</button>${e?'<button class="btn s" data-a="delEntry" style="margin-top:10px">Eintrag löschen</button>':''}`)}
const EXTRA={
  view(v){view=v;tab='rezepte';render();scrollTo(0,0)},
  quick(){entry=null;quick()},
  quickSave(){const k=val($('#qk').value.replace(/\.(?=\d{3}\b)/g,'')),n=$('#qn').value.trim()||'Schnelleintrag',p=clamp(val($('#qp').value)||0,0,500);if(!(k>0&&k<=10000))return err('Bitte gib die Kalorien ein.');const old=entry;
    change(`${n} eingetragen`,()=>{const f={id:'q'+uid(),n,k,p,c:0,f:0,g:100,q:true},e={...entryOf(f,100,old?old.meal:meal),...(old?{id:old.id,t:old.t}:{})},d=edit(cur);d.meals=old?d.meals.map(x=>x.id===old.id?e:x):[...d.meals,e]})},
  fav(){const on=S.fav.some(f=>f.id===pick.id);S.fav=on?S.fav.filter(f=>f.id!==pick.id):[pick,...S.fav];save();const b=$('#favB');b.textContent=on?'Als Favorit merken':'Favorit entfernen'},
  mood(v){const d=edit(cur);d.mood=d.mood===+v?0:+v;save();render()},
  note(){open('Notiz',`<label for="nt">Was war heute wichtig?</label><textarea id="nt" rows="5" maxlength="1000">${esc(day(cur).note)}</textarea><button class="btn" data-a="noteSave" style="margin-top:14px">Speichern</button>`)},
  noteSave(){const v=$('#nt').value.trim();change('Notiz gespeichert',()=>{edit(cur).note=v})},
  habits(){open('Gewohnheiten',`<div class="list">${S.habits.map(h=>`<div class="item"><span class="grow">${esc(h.n)}</span>${ib('habitDel','x','Löschen',`data-v="${h.id}"`)}</div>`).join('')}</div>${field('hn','Neue Gewohnheit','','placeholder="z. B. 10 Minuten dehnen" maxlength="60"')}${ERR}<button class="btn" data-a="habitAdd">Hinzufügen</button>`)},
  habitAdd(){const n=$('#hn').value.trim();if(!n)return err('Bitte gib einen Namen ein.');change('Gewohnheit hinzugefügt',()=>{S.habits=[...S.habits,{id:uid(),n}]})},
  habitDel(v){change('Gewohnheit gelöscht',()=>{S.habits=S.habits.filter(h=>h.id!==v)})},
  planNew(v){planSheet(v)}, planRecipe(v){planSheet(today(),'r:'+v)},
  planSave(){const[k,...r]=$('#plR').value.split(':'),x=r.join(':'),p={id:uid(),d:$('#plD').value,meal:+$('#plM').value,...(k==='s'?{set:x}:{r:+x})};change('Eingeplant',()=>{S.plans=[...S.plans.filter(q=>q.d>=shift(today(),-30)),p]})},
  planItem(v){const p=S.plans.find(x=>x.id===v);open(esc(planName(p)),`<p class="dim">${dayName(p.d)}, ${MEALS[p.meal]}, ${num(planK(p))} kcal</p>${p.d<=today()?`<button class="btn" data-a="planEat" data-v="${v}" style="margin-top:14px">Gegessen, ins Tagebuch</button>`:''}${p.set?'':`<button class="btn s" data-a="recipe" data-v="${p.r}" style="margin-top:10px">Rezept ansehen</button>`}<button class="btn s" data-a="planDel" data-v="${v}" style="margin-top:10px">Aus dem Plan nehmen</button>`)},
  planEat(v){const p=S.plans.find(x=>x.id===v),t=planSet(p);change(`${planName(p)} eingetragen`,()=>{const d=edit(p.d),l=p.set?(t?t.items.map(i=>entryOf(i.src,i.g,p.meal)):[]):[entryOf(recipeFood(p.r),recipeSum(RECIPES[p.r]).g,p.meal)];d.meals=[...d.meals,...l];S.plans=S.plans.filter(x=>x.id!==v)})},
  planDel(v){change('Aus dem Plan genommen',()=>{S.plans=S.plans.filter(p=>p.id!==v)})},
  planShop(){const l=S.plans.filter(p=>p.d>=today()&&p.d<=shift(today(),6)).flatMap(p=>p.set?(planSet(p)?.items||[]).map(i=>[i.src.n,i.g]):RECIPES[p.r].ing);change('Zutaten übernommen',()=>{toShop(l);view='einkauf'})},
  recipeShop(v){change('Zutaten auf der Einkaufsliste',()=>toShop(RECIPES[+v].ing))},
  shopAdd(){const n=$('#shopIn').value.trim();if(!n)return $('#shopIn').focus();S.shop=[...S.shop,{id:uid(),n}];save();render();$('#shopIn').focus()},
  shopDel(v){change('Entfernt',()=>{S.shop=S.shop.filter(i=>i.id!==v)})}, shopClear(){change('Erledigte entfernt',()=>{S.shop=S.shop.filter(i=>!i.done)})},
  month(v){const[y,m]=(month||today().slice(0,7)).split('-').map(Number);month=iso(new Date(y,m-1+ +v,1)).slice(0,7);render()},
  body(){const l=S.body.find(b=>b.d===today())||{};open('Körpermaße',`<p class="dim">Trag ein, was du messen willst. Immer an derselben Stelle messen.</p><div class="two">${BODY.map(([k,n])=>`<div>${field('b_'+k,n+' in cm',l[k]?num(l[k],1):'')}</div>`).join('')}</div>${ERR}<button class="btn" data-a="bodySave">Speichern</button>`)},
  bodySave(){const o={d:today()};for(const[k,n]of BODY){const r=$('#b_'+k).value.trim();if(!r)continue;const x=val(r);if(!(x>=10&&x<=250))return err(`Bitte prüfe den Wert bei ${n}.`);o[k]=x}if(Object.keys(o).length<2)return err('Bitte gib mindestens einen Wert ein.');change('Maße gespeichert',()=>{S.body=[...S.body.filter(b=>b.d!==o.d),o]})},
  csv(){
    const q=s=>{s=String(s??'');if(/^[=+\-@\t\r]/.test(s)&&!/^-?\d+(,\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},n=v=>String(Math.round(v*10)/10).replace('.',',');
    const r=[['Datum','Mahlzeit','Eintrag','Gramm','kcal','Eiweiß','Kohlenhydrate','Fett']];
    for(const d of Object.keys(S.days).sort()){for(const e of day(d).meals)r.push([d,MEALS[e.meal],e.n,e.src?.q||e.src?.nog?'':n(e.g),n(e.kcal),n(e.p),n(e.c),n(e.f)]);for(const e of day(d).sport)r.push([d,'Sport',e.n,'',n(-e.kcal),'','',''])}
    give('Satt-Tagebuch.csv','\ufeff'+r.map(x=>x.map(q).join(';')).join('\r\n'),'text/csv');
  }
};
document.addEventListener('change',e=>{const h=e.target.dataset?.habit,s=e.target.dataset?.shop;
  if(h){const d=edit(cur);d.habits={...d.habits,[h]:e.target.checked};save()}
  if(s){S.shop=S.shop.map(i=>i.id===s?{...i,done:e.target.checked}:i);save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='shopIn')EXTRA.shopAdd()});
