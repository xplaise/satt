'use strict';
const $=s=>document.querySelector(s), KEY='satt.v1', HOUR=36e5;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=(v,d=0)=>Number(v||0).toLocaleString('de-DE',{maximumFractionDigits:d});
const val=s=>{const v=parseFloat(String(s).trim().replace(',','.'));return Number.isFinite(v)?v:NaN};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>iso(new Date()), toDate=s=>new Date(s+'T12:00');
const shift=(s,n)=>{const d=toDate(s);d.setDate(d.getDate()+n);return iso(d)};
const local=t=>{const d=new Date(t);return iso(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const clock=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
const when=t=>(iso(new Date(t))===today()?'heute':new Date(t).toLocaleDateString('de-DE',{weekday:'short'}))+' '+clock(t);
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return `${Math.floor(m/60)}:${pad(m%60)}`};
const MEALS=['Frühstück','Mittagessen','Abendessen','Snacks'];
const PLANS=[[12,'Zum Einsteigen, meist reicht die Nacht'],[14,'Spätes Frühstück oder frühes Abendessen'],[16,'Der Klassiker mit 8 Stunden Essensfenster'],[18,'Nur für Geübte, 6 Stunden Essensfenster']];
const ACT=[[1.3,'Meist sitzend (Büro, Studium)'],[1.45,'Sitzen, Stehen und Gehen gemischt'],[1.65,'Viel auf den Beinen'],[1.85,'Schwere körperliche Arbeit']];

/* ---------- Speicher ---------- */
const fresh=()=>({profile:null,days:{},weights:[],fast:null,fasts:[],plan:16,own:[],recent:[],sets:[],fav:[],habits:[],plans:[],shop:[],body:[],reviews:{},last:{},workouts:[]});
let S=fresh(), saveOk=true;
try{const r=localStorage.getItem(KEY);if(r)S={...fresh(),...JSON.parse(r)}}catch{}
function save(){const t=S.days[today()];if(t&&S.profile){const g=goals();t.base=g.base;t.def=g.def} // Werte des Tages festhalten, damit spätere Änderungen die Vergangenheit nicht umschreiben
  try{localStorage.setItem(KEY,JSON.stringify(S));saveOk=true}catch{if(saveOk)toast('Speichern nicht möglich. Sichere deine Daten im Profil.');saveOk=false}}
const EMPTY={meals:[],sport:[],habits:{},mood:0,note:'',water:0,steps:0,sleep:0};
const day=d=>({...EMPTY,...S.days[d]});
const edit=d=>S.days[d]=day(d);

/* ---------- Berechnung ---------- */
const kg=()=>S.weights.length?S.weights[S.weights.length-1].kg:S.profile.kg;
function goals(p=S.profile,w=S.profile===p?kg():p.kg){
  const h=p.cm/100, bmi=w/h/h, sex={m:5,w:-161,d:-78}[p.sex], age=new Date().getFullYear()-p.born;
  const care=p.care||age<18;
  let aim=p.aim; if(care||(aim==='ab'&&(bmi<18.5||w<=p.goal)))aim='halten';
  const base=Math.round((10*w+6.25*p.cm-5*age+sex)*p.act/10)*10, def=aim==='ab'?p.def:aim==='zu'?-300:0;
  return{base,def,w,least:p.sex==='m'?1500:1200,prot:Math.round(Math.min(w,25*h*h)*1.6),water:clamp(Math.round(w*30/250)*250,1500,3000),steps:p.steps||8000,bmi,care,aim};
}
const burn=d=>day(d).sport.reduce((a,x)=>a+x.kcal,0);
function plan(d){ // Limit des Tages = Grundbedarf + Sport - Defizit
  const g=goals(),x=S.days[d],live=d===today()||x?.base==null,base=live?g.base:x.base,def=live?g.def:x.def,sport=burn(d);
  const raw=base+sport-def,kcal=def>0?Math.max(raw,Math.min(g.least,base+sport)):raw,f=Math.round(kcal*.3/9);
  return{...g,base,def,sport,kcal,held:kcal>raw,need:base+sport,p:g.prot,f,c:Math.max(0,Math.round((kcal-g.prot*4-f*9)/4))};
}
const sum=d=>day(d).meals.reduce((a,m)=>{for(const k of['kcal','p','c','f'])a[k]+=m[k];return a},{kcal:0,p:0,c:0,f:0});
const fastOf=d=>S.fasts.filter(f=>iso(new Date(f.end))===d).sort((a,b)=>(b.end-b.start)-(a.end-a.start))[0];
function score(d){ // Zu wenig essen gibt bewusst keine vollen Punkte.
  const g=plan(d),s=sum(d),x=day(d),r=s.kcal/g.kcal,f=fastOf(d),parts=[];
  parts.push(['Kalorien nah am Limit',Math.round(40*(r<=.9?clamp(r/.9,0,1):r<=1.1?1:clamp(1-(r-1.1)/.4,0,1))),40]);
  parts.push(['Eiweiß',Math.round(20*clamp(s.p/g.p,0,1)),20]);
  parts.push(['Wasser',Math.round(15*clamp(x.water/g.water,0,1)),15]);
  parts.push(['Schritte',Math.round(10*clamp(x.steps/g.steps,0,1)),10]);
  parts.push(['Schlaf',Math.round(5*clamp(x.sleep/7,0,1)),5]);
  if(!g.care)parts.push(['Fastenziel erreicht',f&&f.end-f.start>=f.goal*HOUR?10:0,10]);
  const max=parts.reduce((a,p)=>a+p[2],0);
  return{parts,total:Math.round(parts.reduce((a,p)=>a+p[1],0)/max*100)};
}
function streak(){let n=0,d=today();if(!day(d).meals.length)d=shift(d,-1);while(day(d).meals.length){n++;d=shift(d,-1)}return n}

/* ---------- Oberfläche ---------- */
const P={home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-6h4v6"/>',fast:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',book:'<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2v14"/>',chart:'<path d="M4 20h16M7 16v-5M12 16V5M17 16V9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',l:'<path d="m15 5-7 7 7 7"/>',r:'<path d="m9 5 7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',minus:'<path d="M5 12h14"/>',save:'<path d="M6 4h12v17l-6-4-6 4z"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const ib=(a,n,label,x='',cls='soft')=>`<button class="ico ${cls}" data-a="${a}" ${x} aria-label="${label}">${ic(n)}</button>`;
const TABS=[['heute','home','Heute'],['fasten','fast','Fasten'],['rezepte','book','Rezepte'],['verlauf','chart','Verlauf'],['profil','me','Profil']];
let tab='heute', cur=today(), seen=today(), tag='', undo=null;

function plate(frac,inner){ // Teller mit Rand als Fortschrittsring
  const r=88,u=2*Math.PI*r,f=clamp(frac,0,1);
  return `<div class="plate"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" fill="#fff"/><circle cx="100" cy="100" r="${r}" fill="none" stroke="#d8efdd" stroke-width="13"/><circle id="ring" cx="100" cy="100" r="${r}" fill="none" stroke="#ff9a3d" stroke-width="13" stroke-linecap="${f>0?'round':'butt'}" stroke-dasharray="${f*u} ${u}" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="70" fill="#fff" stroke="#d9e9dd"/></svg><div style="color:#17301f">${inner}</div></div>`;
}
function render(){
  $('#tabs').hidden=!S.profile; $('#tabs').style.display=S.profile?'':'none';
  if(!S.profile){$('#main').innerHTML=onboard();rate();return}
  $('#tabs').innerHTML=TABS.map(([k,i,l])=>`<button data-a="tab" data-v="${k}" ${k===tab?'aria-current="page"':''}>${ic(i)}${l}</button>`).join('');
  $('#main').innerHTML={heute,fasten,rezepte,verlauf,profil}[tab]();
}
const dayName=d=>d===today()?'Heute':d===shift(today(),-1)?'Gestern':toDate(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});

const sign=v=>(v<-.5?'−':'')+num(Math.abs(v));
function heute(){
  const g=plan(cur),s=sum(cur),x=day(cur),left=g.kcal-s.kcal,sc=score(cur),st=streak();
  const mac=(l,v,z)=>`<div><small>${l}</small><br><span class="num">${num(v)} / ${num(z)} g</span><div class="bar"><i style="width:${clamp(v/z*100,0,100)}%"></i></div></div>`;
  return `<section class="hero"><div class="row between">${ib('day','l','Tag zurück','data-v="-1"','')}<h1 style="font-size:24px;text-align:center">${dayName(cur)}</h1>${cur<today()?ib('day','r','Tag vor','data-v="1"',''):'<span class="ico" style="visibility:hidden"></span>'}</div>
  ${plate(s.kcal/g.kcal,`<b ${left<-.5?'style="color:#d0342c"':''}>${sign(left)}</b><span>${left<-.5?'kcal über dem Limit':'kcal übrig'}</span><small style="color:#526b5a">${num(s.kcal)} von ${num(g.kcal)}</small>`)}
  <button class="sum" data-a="math"><span><b>${num(g.base)}</b>Grundbedarf</span><span><b>+${num(g.sport)}</b>Sport</span><span><b>${g.def>=0?'−':'+'}${num(Math.abs(g.def))}</b>${g.def>=0?'Defizit':'Aufbau'}</span><span><b>${num(g.kcal)}</b>Limit</span></button>${g.held?`<p class="dim" style="margin-top:8px">Mit dem vollen Defizit lägst du unter ${num(g.least)} kcal. Das Limit bleibt deshalb dort stehen.</p>`:''}
  <div class="mac">${mac('Eiweiß',s.p,g.p)}${mac('Kohlenhydrate',s.c,g.c)}${mac('Fett',s.f,g.f)}</div></section>
  <section class="sec" style="padding-top:8px">${sayBox()}${MEALS.map((m,i)=>{const l=x.meals.filter(e=>e.meal===i),k=l.reduce((a,e)=>a+e.kcal,0),y=day(shift(cur,-1)).meals.some(e=>e.meal===i);
    return `<div class="meal"><div class="row"><div class="grow"><h2>${m}</h2><small>${l.length?num(k)+' kcal':'Noch nichts eingetragen'}</small></div>${l.length?ib('keep','save',m+' als Mahlzeit speichern',`data-v="${i}"`):''}${!l.length&&y?ib('copy','copy',m+' vom Vortag übernehmen',`data-v="${i}"`):''}${ib('add','plus',m+' hinzufügen',`data-v="${i}"`)}</div>
    ${plannedRows(cur,i)}${l.map(e=>`<button class="item" data-a="editEntry" data-v="${e.id}"><span class="grow"><b>${esc(e.n)}</b><small>${e.src?.q?'Schnelleintrag':esc(amtText(e.src,amtOf(e)))} · ${num(e.p)} g Eiweiß</small></span><span class="num">${num(e.kcal)}</span></button>`).join('')}</div>`}).join('')}
  <div class="meal"><div class="row"><div class="grow"><h2>Sport und Bewegung</h2><small>${x.sport.length?num(g.sport)+' kcal, dein Limit steigt mit':'Erhöht dein Limit für den Tag'}</small></div>${ib('sport','plus','Sport hinzufügen')}</div>${x.sport.map(e=>`<button class="item" data-a="editSport" data-v="${e.id}"><span class="grow"><b>${esc(e.n)}</b><small>${sportSub(e)}</small></span><span class="num">+${num(e.kcal)}</span></button>`).join('')}</div></section>
  <section class="sec"><div class="tile" style="min-height:0"><div class="row"><div class="grow"><small>Wasser</small><strong>${num(x.water/1000,2)} von ${num(g.water/1000,2)} l</strong></div>${ib('water','minus','250 ml abziehen','data-v="-250"')}${ib('water','plus','250 ml hinzufügen','data-v="250"','btn y')}</div><div class="drops">${Array.from({length:g.water/250},(_,i)=>`<i class="${i<x.water/250?'on':''}"></i>`).join('')}</div></div>
  <div class="two" style="margin-top:12px">
   <button class="tile" data-a="steps"><small>Schritte</small><strong>${num(x.steps)}</strong><small>Ziel ${num(g.steps)}</small><div class="bar"><i style="width:${clamp(x.steps/g.steps*100,0,100)}%"></i></div></button>
   <button class="tile" data-a="sleep"><small>Schlaf</small><strong>${x.sleep?num(x.sleep,1)+' h':'Eintragen'}</strong><small>Richtwert 7–9 h</small></button>
   <button class="tile" data-a="score"><small>Tages-Score</small><strong>${sc.total} von 100</strong><small>So setzt er sich zusammen</small></button>
   ${g.care?`<button class="tile" data-a="weight"><small>Gewicht</small><strong>${num(kg(),1)} kg</strong><small>Eintragen</small></button>`:`<button class="tile" data-a="tab" data-v="fasten"><small>Fasten</small><strong>${S.fast?dur(Date.now()-S.fast.start)+' h':'Pause'}</strong><small>${S.fast?'Ziel '+when(S.fast.start+S.fast.goal*HOUR):'Timer öffnen'}</small></button>`}
  </div>${todayExtra()}${st>1?`<p class="note">Du trägst seit ${st} Tagen am Stück ein.</p>`:''}</section>`;
}

const STAGES=[[0,'Verdauung','Dein Körper verarbeitet die letzte Mahlzeit.'],[4,'Speicher werden genutzt','Energie kommt zunehmend aus den Zuckerspeichern der Leber.'],[12,'Mehr Energie aus Fett','Der Anteil der Fettverbrennung nimmt nach und nach zu.']];
function fastNow(){const f=S.fast,t=Date.now()-f.start,z=f.goal*HOUR;return{t,z,done:t>=z,frac:t/z}}
function fasten(){
  if(goals().care)return `<section class="hero"><h1>Fasten</h1></section><section class="sec"><h2>Der Timer ist für dich ausgeschaltet</h2><p style="margin-top:8px">Bei deinen Angaben sollte Fasten vorher ärztlich besprochen werden. Alles andere in der App kannst du normal nutzen.</p></section>`;
  const f=S.fast,last=[...S.fasts].sort((a,b)=>b.end-a.end)[0];
  let top;
  if(f){const n=fastNow();top=`${plate(n.frac,`<small style="color:#526b5a" id="fl">${n.done?'Ziel erreicht, seit':'Du fastest seit'}</small><b id="ft">${dur(n.t)}</b><span id="fr"></span>`)}
   <div class="row between" style="margin:12px 0 18px"><button data-a="fastStart" style="text-align:left"><small>Beginn, zum Ändern tippen</small><br>${when(f.start)}</button><div style="text-align:right"><small>Ziel ${f.goal} Stunden</small><br>${when(f.start+f.goal*HOUR)}</div></div><button class="btn y" data-a="fastEnd">Fasten beenden</button>`}
  else{const w=last&&last.end+(24-S.plan)*HOUR,o=w>Date.now();top=`${plate(o?1-(w-Date.now())/((24-S.plan)*HOUR):0,`<small style="color:#526b5a">${o?'Essensfenster noch':'Bereit für'}</small><b id="ew">${o?dur(w-Date.now()):S.plan+':'+(24-S.plan)}</b><span>${o?'bis '+when(w):'Stunden fasten und essen'}</span>`)}<div style="height:18px"></div><button class="btn y" data-a="fastGo">Fasten starten</button>`}
  const h=f?(Date.now()-f.start)/HOUR:-1;
  return `<section class="hero"><h1>Fasten</h1>${top}</section>
  <section class="sec"><h2>Dein Plan</h2><div class="list">${PLANS.map(([p,t])=>`<button class="item" data-a="fplan" data-v="${p}" aria-pressed="${p===S.plan}"><span class="grow"><b>${p}:${24-p}</b><small>${t}</small></span>${p===S.plan?'<span class="lk">Aktiv</span>':''}</button>`).join('')}</div></section>
  <section class="sec"><h2>Was im Körper passiert</h2><div class="list">${STAGES.map(([a,n,t],i)=>{const on=h>=a&&(i===2||h<STAGES[i+1][0]);return `<div class="item"><span class="grow"><b>${n}</b><small>${t}</small></span><span class="num ${on?'lk':'dim'}">${on?'Jetzt':'ab '+a+' h'}</span></div>`}).join('')}</div><p class="dim" style="margin-top:6px">Grobe Richtwerte. Der Verlauf ist von Mensch zu Mensch verschieden. Bei Schwindel oder Unwohlsein brich ab und iss etwas.</p></section>
  <section class="sec"><h2>Letzte Fastenzeiten</h2><div class="list">${S.fasts.length?[...S.fasts].sort((a,b)=>b.end-a.end).slice(0,14).map(f=>`<button class="item" data-a="fastEdit" data-v="${f.id}"><span class="grow"><b>${new Date(f.end).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})}</b><small>${clock(f.start)} bis ${clock(f.end)}, Ziel ${f.goal} h</small></span><span class="num ${f.end-f.start>=f.goal*HOUR?'lk':''}">${dur(f.end-f.start)} h</span></button>`).join(''):'<p class="dim" style="padding:12px 0">Nach deinem ersten Fasten steht es hier.</p>'}</div></section>`;
}
function tick(){
  if(today()!==seen){if(cur===seen)cur=today();seen=today();if(!$('#sheet').open)render()}
  const el=$('#ft');if(el&&S.fast){const n=fastNow();el.textContent=dur(n.t);$('#fl').textContent=n.done?'Ziel erreicht, seit':'Du fastest seit';$('#fr').textContent=n.done?(n.t>24*HOUR?'Läuft der Timer noch richtig?':'Zeit zu essen'):'noch '+dur(n.z-n.t);$('#ring').setAttribute('stroke-dasharray',clamp(n.frac,0,1)*2*Math.PI*88+' 999')}
}
setInterval(tick,1000);

const FOOD=Object.fromEntries(FOODS.map(f=>[f.n,f]));
const recipeSum=r=>r.ing.reduce((a,[n,g])=>{const f=FOOD[n];a.kcal+=f.k*g/100;a.p+=f.p*g/100;a.c+=f.c*g/100;a.f+=f.f*g/100;a.g+=g;return a},{kcal:0,p:0,c:0,f:0,g:0});
function rezepte(){
  if(view==='plan')return wochenplan();if(view==='einkauf')return einkauf();
  const tags=['Proteinreich','Schnell','Low Carb','Vegetarisch','Vegan'];
  const l=RECIPES.map((r,i)=>({...r,i})).filter(r=>!tag||r.tags.includes(tag)||(tag==='Vegetarisch'&&r.tags.includes('Vegan')));
  return `<section class="hero"><h1>Rezepte</h1><p class="dim" style="margin-top:6px">Für eine Person, Nährwerte aus den Zutaten berechnet</p>${segs()}</section>
  <section class="sec"><div class="chips">${['',...tags].map(t=>`<button class="chip ${t===tag?'on':''}" data-a="tag" data-v="${t}">${t||'Alle'}</button>`).join('')}</div>
  <div class="rec" style="margin-top:14px">${l.map(r=>{const s=recipeSum(r);return `<button class="food" data-a="recipe" data-v="${r.i}"><h3>${r.n}</h3><small>${r.t} Minuten · ${num(s.kcal)} kcal · ${num(s.p)} g Eiweiß</small></button>`}).join('')}</div></section>
  <section class="sec"><h2>Wissen</h2><div class="list">${ARTICLES.map((a,i)=>`<button class="item" data-a="article" data-v="${i}"><span class="grow"><b>${a[0]}</b></span><span class="lk">Lesen</span></button>`).join('')}</div></section>`;
}

let span=30;
function weightChart(){
  const from=span?shift(today(),-span):'0',w=S.weights.filter(x=>x.d>=from);
  if(w.length<2)return `<p class="note">Ab zwei Einträgen siehst du hier deine Kurve.</p>`;
  const W=340,H=170,g=S.profile.aim==='ab'&&!goals().care?S.profile.goal:null,v=w.map(x=>x.kg);
  let lo=Math.min(...v)-.5,hi=Math.max(...v)+.5;const showG=g&&g>lo-6;if(showG)lo=Math.min(lo,g-.5);
  const t0=+toDate(w[0].d),t1=+toDate(w[w.length-1].d),X=d=>38+(+toDate(d)-t0)/(t1-t0||1)*(W-50),Y=k=>12+(hi-k)/(hi-lo)*(H-38);
  const pts=w.map(x=>X(x.d).toFixed(1)+','+Y(x.kg).toFixed(1));
  const df=d=>toDate(d).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;margin-top:10px" role="img" aria-label="Gewicht von ${num(v[0],1)} auf ${num(v[v.length-1],1)} Kilogramm">
  ${[hi-.5,(hi+lo)/2,lo+.5].map(k=>`<line x1="38" x2="${W-8}" y1="${Y(k)}" y2="${Y(k)}" stroke="var(--line)"/><text x="0" y="${Y(k)+4}">${num(k,1)}</text>`).join('')}
  ${showG?`<line x1="38" x2="${W-8}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 5"/><text x="${W-8}" y="${Y(g)-5}" text-anchor="end">Ziel</text>`:''}
  <polyline points="${pts.join(' ')}" fill="none" stroke="var(--link)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${pts[pts.length-1].split(',')[0]}" cy="${pts[pts.length-1].split(',')[1]}" r="5" fill="var(--link)"/>
  <text x="38" y="${H-4}">${df(w[0].d)}</text><text x="${W-8}" y="${H-4}" text-anchor="end">${df(w[w.length-1].d)}</text></svg>`;
}
const week=()=>Array.from({length:7},(_,i)=>shift(today(),i-6));
function bars(vals,goal,fmt){const m=Math.max(goal*1.15,...vals,1);return `<div class="bars">${week().map((d,i)=>`<div><span><i style="height:${vals[i]/m*100}%"></i></span>${toDate(d).toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}<br><b class="num" style="font-weight:600">${vals[i]?fmt(vals[i]):'–'}</b></div>`).join('')}<u style="top:${110-goal/m*110}px"></u></div>`}
function ledger(){ // Minus = über dem Limit
  const l=week().reverse().filter(d=>day(d).meals.length).map(d=>{const g=plan(d),e=sum(d).kcal;return{d,e,g,real:g.need-e,diff:g.kcal-e}}),done=l.filter(x=>x.d!==today());
  if(!l.length)return '<p class="note">Sobald du Mahlzeiten einträgst, steht hier für jeden Tag, ob du unter oder über deinem Limit warst.</p>';
  const t=done.reduce((a,x)=>a+x.real,0),over=done.filter(x=>x.diff<-.5).reduce((a,x)=>a+x.diff,0);
  return `${done.length?`<div class="two" style="margin-top:10px"><div class="tile" style="min-height:0"><small>${t>=0?'Defizit':'Überschuss'}, ${done.length} ${done.length===1?'Tag':'Tage'}</small><strong>${num(Math.abs(t))}</strong></div><div class="tile" style="min-height:0"><small>Über dem Limit</small><strong class="${over<0?'neg':''}">${sign(over)}</strong></div></div>`:''}<div class="list">${l.map(x=>`<button class="item" data-a="goto" data-v="${x.d}"><span class="grow"><b>${dayName(x.d)}${x.d===today()?', läuft noch':''}</b><small>${num(x.e)} gegessen, ${num(x.g.need)} Bedarf${x.g.sport?` (Sport ${num(x.g.sport)})`:''}</small></span><span class="num" style="text-align:right"><b class="${x.diff<-.5?'neg':''}">${x.diff<-.5?sign(x.diff):x.d===today()?num(x.diff)+' übrig':'Im Limit'}</b><small>${x.d===today()?'':(x.real>=0?'Defizit ':'Überschuss ')+num(Math.abs(x.real))}</small></span></button>`).join('')}</div>`;
}
function challenges(){
  const g=goals(),w=week(),n=f=>w.filter(f).length;
  const l=[['An 5 Tagen genug trinken',n(d=>day(d).water>=g.water),5],['An 4 Tagen das Eiweißziel schaffen',n(d=>sum(d).p>=g.prot),4],['An 5 Tagen das Schrittziel erreichen',n(d=>day(d).steps>=g.steps),5],['An 7 Tagen Mahlzeiten eintragen',n(d=>day(d).meals.length),7]];
  if(!g.care)l.push(['3 Fastenziele erreichen',S.fasts.filter(f=>iso(new Date(f.end))>=w[0]&&f.end-f.start>=f.goal*HOUR).length,3]);
  return l;
}
function verlauf(){
  const g=plan(today()),w=week(),k=w.map(d=>sum(d).kcal),on=k.filter(Boolean),f=w.map(d=>{const x=fastOf(d);return x?(x.end-x.start)/HOUR:0}),h=kg(),first=S.weights[0]?.kg??h,df=h-first;
  return `<section class="hero"><h1>Verlauf</h1><div class="row between" style="margin-top:18px"><div><span class="big">${num(h,1)} kg</span><br><small>${Math.abs(df)<.05?'Noch keine Veränderung':num(Math.abs(df),1)+' kg '+(df<0?'weniger':'mehr')+' als am Anfang'}</small></div><button class="btn y" style="width:auto" data-a="weight">Eintragen</button></div></section>
  <section class="sec"><div class="row between"><h2>Gewicht</h2></div><div class="chips" style="margin-top:8px">${[[30,'30 Tage'],[90,'90 Tage'],[0,'Alles']].map(([v,l])=>`<button class="chip ${v===span?'on':''}" data-a="span" data-v="${v}">${l}</button>`).join('')}</div>${weightChart()}${trend()}<button class="lk" data-a="weights">Alle Einträge</button></section>
  ${weekBox()}
  <section class="sec"><h2>Kalorienbilanz</h2>${ledger()}</section>
  <section class="sec"><h2>Gegessen</h2><small>${on.length?'Im Schnitt '+num(on.reduce((a,b)=>a+b,0)/on.length)+' kcal an Tagen mit Einträgen, ':''}Linie: Limit heute ${num(g.kcal)}</small>${bars(k,g.kcal,num)}</section>
  <section class="sec"><h2>Wasser</h2><small>Liter pro Tag, Linie: Ziel ${num(g.water/1000,2)}</small>${bars(w.map(d=>day(d).water/1000),g.water/1000,v=>num(v,1))}</section>
  ${g.care?'':`<section class="sec"><h2>Fasten</h2><small>Stunden pro Tag, Linie: Plan ${S.plan}</small>${bars(f,S.plan,v=>num(v,1))}</section>`}
  <section class="sec"><h2>Schritte</h2><small>Linie: Ziel ${num(g.steps)}</small>${bars(w.map(d=>day(d).steps),g.steps,v=>num(v/1000,1)+'k')}</section>
  <section class="sec"><h2>Challenges der letzten 7 Tage</h2>${challenges().map(([t,n,z])=>`<div style="margin-top:14px"><div class="row between"><span>${t}</span><b class="num">${n>=z?'Geschafft':n+' / '+z}</b></div><div class="bar"><i style="width:${clamp(n/z*100,0,100)}%"></i></div></div>`).join('')}</section>${historyExtra()}`;
}
function profil(){
  const g=plan(today()),p=S.profile,r=(l,v)=>`<div class="item"><span class="grow">${l}</span><b class="num">${v}</b></div>`;
  return `<section class="hero"><h1>Profil</h1><p class="dim" style="margin-top:6px">${{ab:'Abnehmen',halten:'Gewicht halten',zu:'Zunehmen'}[g.aim]}${g.def>0?', '+num(g.def)+' kcal Defizit am Tag':''}</p></section>
  <section class="sec"><h2>Deine Tagesziele</h2><div class="list">${r('Grundbedarf mit Alltag',num(g.base)+' kcal')}${g.sport?r('Sport heute','+'+num(g.sport)+' kcal'):''}${g.def?r(g.def>0?'Defizit':'Aufbau',(g.def>0?'−':'+')+num(Math.abs(g.def))+' kcal'):''}${r('Limit heute',num(g.kcal)+' kcal')}${r('Eiweiß',num(g.p)+' g')}${r('Kohlenhydrate',num(g.c)+' g')}${r('Fett',num(g.f)+' g')}${r('Wasser',num(g.water/1000,2)+' l')}</div><button class="btn s" data-a="profile" style="margin-top:10px">Angaben ändern</button><p class="dim" style="margin-top:8px">Schätzung nach Mifflin-St Jeor, kein ärztlicher Rat.</p></section>
  ${sportProfile()}${aiProfile()}<section class="sec"><h2>Erinnerungen</h2><p style="margin-top:6px">Eine Web-App darf auf dem iPhone nicht von selbst klingeln. Du kannst deine Zeiten aber als Termine mit Alarm in den Kalender übernehmen.</p><button class="btn s" data-a="remind" style="margin-top:10px">Erinnerungen einrichten</button></section>
  <section class="sec"><h2>Deine Daten</h2><p style="margin-top:6px">Alles liegt nur auf diesem Gerät. Sichere es ab und zu, denn beim Löschen der App ist es weg.</p><div class="two" style="margin-top:10px"><button class="btn s" data-a="export">Sichern</button><button class="btn s" data-a="import">Einspielen</button></div><button class="btn s" data-a="csv" style="margin-top:10px">Tagebuch als Tabelle (CSV)</button><button class="lk" data-a="reset" style="margin-top:8px">Alles löschen</button></section>
  <section class="sec"><p class="dim">Produktdaten: <a class="lk" href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, Lizenz ODbL. Von der Gemeinschaft gepflegt, Fehler sind möglich.</p></section>`;
}

/* ---------- Profilformular ---------- */
const field=(id,l,v,x='inputmode="decimal"')=>`<label for="${id}">${l}</label><input id="${id}" value="${esc(v)}" ${x} autocomplete="off">`;
const select=(id,l,o,v)=>`<label for="${id}">${l}</label><select id="${id}">${o.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('')}</select>`;
function form(p={}){
  return select('fAim','Dein Ziel',[['ab','Abnehmen'],['halten','Gewicht halten'],['zu','Zunehmen']],p.aim||'ab')+
  `<div class="two"><div>${select('fSex','Geschlecht',[['w','Weiblich'],['m','Männlich'],['d','Divers']],p.sex||'m')}</div><div>${field('fBorn','Geburtsjahr',p.born||'','inputmode="numeric" placeholder="z. B. 2000"')}</div>
  <div>${field('fCm','Größe in cm',p.cm||'','inputmode="numeric" placeholder="z. B. 178"')}</div><div>${field('fKg','Gewicht in kg',p.kg?num(S.profile?kg():p.kg,1):'','inputmode="decimal" placeholder="z. B. 80"')}</div>
  <div>${field('fGoal','Wunschgewicht in kg',p.goal?num(p.goal,1):'','inputmode="decimal" placeholder="z. B. 74"')}</div><div>${field('fDef','Defizit in kcal pro Tag',p.def??500,'inputmode="numeric"')}</div></div><p class="dim" id="fRate"></p>`+
  select('fAct','Alltag ohne Sport',ACT,p.act||1.3)+field('fSteps','Schrittziel',p.steps||8000,'inputmode="numeric"')+
  `<label class="check"><input type="checkbox" id="fCare" ${p.care?'checked':''}><span>Ich bin schwanger oder stille, habe Diabetes, oder habe oder hatte eine Essstörung. Dann rechnet die App ohne Defizit und ohne Fasten.</span></label><p id="fErr" role="alert" style="color:var(--p);font-weight:600;margin-top:12px"></p>`;
}
const onboard=()=>`<section class="hero"><h1>Iss dich satt.<br>Behalte den Überblick.</h1><p class="dim" style="margin-top:12px;font-size:16px">Mit ein paar Angaben berechnet Satt deinen Tagesbedarf. Sie bleiben auf deinem Gerät.</p></section><section class="sec">${form()}<button class="btn" data-a="saveProfile" style="margin-top:8px">Plan berechnen</button><button class="btn s" data-a="import" style="margin-top:10px">Sicherung einspielen</button></section>`;
function saveProfile(){
  const v=id=>$('#'+id).value,p={aim:v('fAim'),sex:v('fSex'),born:Math.round(val(v('fBorn'))),cm:val(v('fCm')),kg:val(v('fKg')),goal:val(v('fGoal')),def:Math.round(val(v('fDef'))||0),act:+v('fAct'),steps:Math.round(clamp(val(v('fSteps').replace('.',''))||8000,1000,50000)),care:$('#fCare').checked};
  const err=t=>{$('#fErr').textContent=t}, y=new Date().getFullYear()-p.born;
  if(!(y>=14&&y<=110))return err('Bitte prüfe das Geburtsjahr.');
  if(!(p.cm>=120&&p.cm<=230))return err('Bitte gib deine Größe in Zentimetern ein.');
  if(!(p.kg>=30&&p.kg<=350))return err('Bitte prüfe dein Gewicht.');
  if(p.aim==='halten'||!p.goal)p.goal=p.kg;
  if(p.aim==='ab'){if(p.def<100||p.def>1000)return err('Das Defizit kann zwischen 100 und 1.000 kcal liegen.');const min=18.5*(p.cm/100)**2;if(p.goal<min)return err(`Bei deiner Größe liegt das niedrigste gesunde Gewicht bei etwa ${num(Math.ceil(min))} kg.`);if(p.goal>=p.kg)return err('Zum Abnehmen muss das Wunschgewicht unter deinem Gewicht liegen.')}
  const was=S.profile?kg():null;S.profile=p;if(was===null||Math.abs(was-p.kg)>.049)putWeight(today(),p.kg);
  save();close();tab=was===null?'heute':tab;render();scrollTo(0,0);try{navigator.storage?.persist?.()}catch{}
}
function putWeight(d,k){S.weights=S.weights.filter(w=>w.d!==d).concat({d,kg:k}).sort((a,b)=>a.d<b.d?-1:1)}

/* ---------- Dialoge ---------- */
function open(title,html){stopCam();$('#sheetBody').innerHTML=`<div class="top"><h2>${title}</h2>${ib('close','x','Schließen')}</div>${html}`;const s=$('#sheet');if(!s.open)s.showModal();s.scrollTop=0}
function close(){stopCam();if($('#sheet').open)$('#sheet').close()}
$('#sheet').addEventListener('close',()=>stopCam());
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'&&!e.target.dataset.busy)close()});
let tt;function toast(t,u){undo=u||null;$('#toast').innerHTML=`<span>${esc(t)}</span>${u?'<button data-a="undo">Rückgängig</button>':''}`;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),5000)}
function change(t,fn){const b=JSON.stringify(S);fn();save();close();render();toast(t,()=>{S=JSON.parse(b);save();render()})}

/* ---------- Essen hinzufügen ---------- */
let meal=0,list=[],pick=null,entry=null,online=0;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function search(q){
  const w=norm(q).split(/\s+/).filter(Boolean),all=[...S.fav,...S.own,...S.recent.filter(r=>r.id[0]==='o'),...FOODS];
  if(!w.length)return S.fav.length||S.recent.length?[...S.fav,...S.recent.filter(x=>!S.fav.some(f=>f.id===x.id))]:FOODS.filter(f=>['Apfel','Banane','Ei','Haferflocken','Vollkornbrot','Skyr natur','Hähnchenbrust, gebraten','Reis, gekocht'].includes(f.n));
  const ids=new Set;return all.filter(f=>{const n=norm(f.n+' '+(f.b||''));return w.every(x=>n.includes(x))&&!ids.has(f.id)&&ids.add(f.id)}).sort((a,b)=>norm(b.n).startsWith(w[0])-norm(a.n).startsWith(w[0])||a.n.length-b.n.length).slice(0,40);
}
const rowAmt=f=>{const a=S.last[f.id];return a&&(a.i<0||units(f)[a.i])?a:startAmt(f)};
const rows=l=>l.map((f,i)=>`<button class="item" data-a="food" data-v="${i}"><span class="grow"><b>${esc(f.n)}</b><small>${f.b?esc(f.b)+', ':''}${esc(amtText(f,rowAmt(f),true))}</small></span><span class="num">${num(f.k*amtG(f,rowAmt(f))/100)} kcal</span></button>`).join('');
const setK=t=>t.items.reduce((a,x)=>a+x.src.k*x.g/100,0);
function setRows(q){const w=norm(q).split(/\s+/).filter(Boolean),l=S.sets.filter(t=>w.every(x=>norm(t.n+' '+t.items.map(i=>i.src.n).join(' ')).includes(x)));
  return l.length?`<h3 style="margin-top:18px">Meine Mahlzeiten</h3><div class="list">${l.map(t=>`<div class="row"><button class="item grow" data-a="set" data-v="${t.id}"><span class="grow"><b>${esc(t.n)}</b><small>${t.items.length} ${t.items.length===1?'Zutat':'Zutaten'}</small></span><span class="num">${num(setK(t))} kcal</span></button>${ib('setAdd','plus',esc(t.n)+' eintragen',`data-v="${t.id}"`)}</div>`).join('')}</div>`:q||S.sets.length?'':'<p class="note">Tipp: Trag eine Mahlzeit ein und tippe im Tagebuch auf das Lesezeichen. Dann steht sie hier und ist mit einem Tipp eingetragen.</p>'}
function setAdd(id,x=1){const t=S.sets.find(s=>s.id===id);change(`${t.n} eingetragen`,()=>{const d=edit(cur);d.meals=[...d.meals,...t.items.map(({src:f,g,amt:a})=>{g*=x;return{id:uid(),meal,n:f.n,g,...(a?{amt:{...a,n:a.n*x}}:{}),kcal:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100,src:f,t:Date.now()}})]})}
function addSheet(m){
  meal=m;entry=null;list=search('');
  open(MEALS[m],`<input id="q" type="search" placeholder="Apfel oder 1 Toast mit 3 Eiern" aria-label="Lebensmittel suchen oder Mahlzeit beschreiben" autocomplete="off" enterkeyhint="search"><div id="cb"></div><div class="two" style="margin-top:10px"><button class="btn" data-a="scan">Barcode scannen</button><button class="btn s" data-a="own">Selbst eintragen</button><button class="btn s" data-a="ai">Foto-KI</button><button class="btn s" data-a="quick">Nur Kalorien</button></div><div id="sets">${setRows('')}</div><h3 id="lh" style="margin-top:18px">${S.fav.length||S.recent.length?'Favoriten und zuletzt gegessen':'Vorschläge'}</h3><div class="list" id="res">${rows(list)}</div><div id="net"></div>`);
}
function onSearch(){const q=$('#q').value.trim();online++;list=search(q);$('#lh').textContent=q?(list.length?'Treffer':'Nichts gefunden'):S.fav.length||S.recent.length?'Favoriten und zuletzt gegessen':'Vorschläge';$('#res').innerHTML=rows(list);$('#sets').innerHTML=setRows(q);$('#cb').innerHTML=q.length>2&&(!list.length||sentence(q))?'<button class="btn y" data-a="sayQ" style="margin-top:10px">Alles automatisch rechnen</button>':'';$('#net').innerHTML=q.length>1?'<button class="btn s" data-a="net" style="margin-top:12px">Markenprodukte online suchen</button>':''}
function fromOFF(p){
  const n=p.nutriments||{},v=k=>{const x=parseFloat(n[k+'_100g']);return Number.isFinite(x)?x:null};
  let k=v('energy-kcal');if(k===null&&v('energy-kj')!==null)k=v('energy-kj')/4.184;if(k===null&&v('energy')!==null)k=v('energy')/4.184;
  const name=(p.product_name_de||p.product_name||'').trim();if(!name)return null;
  const b=(Array.isArray(p.brands)?p.brands[0]:String(p.brands||'').split(',')[0]||'').replace(/^[a-z]{2}:/,'');
  const g=parseFloat(p.serving_quantity);
  const pq=parseFloat(p.product_quantity),un=[];if(g>0&&g<=1000)un.push(['Portion',g]);if(pq>0&&pq<=3000&&pq!==g)un.push([p.product_quantity_unit==='ml'?'Flasche':'Packung',pq]);if(!(g>0&&g<=1000)&&!(pq<=330))un.unshift(['100 g',100]);
  return{id:'o'+p.code,n:name,b,k,p:v('proteins')??0,c:v('carbohydrates')??0,f:v('fat')??0,g:un[0][1],units:un};
}
const FIELDS='code,product_name,product_name_de,brands,nutriments,serving_quantity,product_quantity,product_quantity_unit';
async function get(u){const c=new AbortController,t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const PREVIEW='In dieser Vorschau gibt es keine Verbindung zu Open Food Facts. In der installierten App geht es.';
async function netSearch(){
  const q=$('#q').value.trim(),me=++online;$('#net').innerHTML='<p class="note">Suche läuft …</p>';
  let hits;try{if(window.PREVIEW)throw 0;
    try{hits=(await get(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&langs=de&page_size=24&fields=${FIELDS}`)).hits}
    catch{hits=(await get(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&json=1&action=process&search_simple=1&page_size=24&lc=de&fields=${FIELDS}`)).products}
  }catch{if(me===online&&$('#net'))$('#net').innerHTML=`<p class="note">${window.PREVIEW?PREVIEW:'Online-Suche gerade nicht erreichbar. Versuch es in einer Minute noch einmal.'}</p>`;return}
  if(me!==online||!$('#net'))return;
  const f=(hits||[]).map(fromOFF).filter(x=>x&&x.k!==null),from=list.length;list=list.concat(f);
  $('#net').innerHTML=f.length?`<h3 style="margin-top:18px">Online gefunden</h3><div class="list">${rows(list).split('<button class="item"').slice(from+1).map(x=>'<button class="item"'+x).join('')}</div>`:'<p class="note">Online nichts Passendes gefunden. Du kannst es selbst eintragen.</p>';
}
function saveFood(){
  const g=grams();if(!(g>0)){$('#pg')?.focus();return}
  const f=pick,m=+$('#pmeal').value,e={id:entry?.id||uid(),meal:m,n:f.n,g,amt:{...amt},kcal:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100,src:f,t:entry?.t||Date.now()};
  const old=entry;change(old?'Geändert':`${f.n} eingetragen`,()=>{const d=edit(cur);d.meals=old?d.meals.map(x=>x.id===old.id?e:x):[...d.meals,e];S.last={...S.last,[f.id]:{...amt}};if(!old)S.recent=[f,...S.recent.filter(x=>x.id!==f.id)].slice(0,25)});
}
function ownSheet(code='',f={}){
  open('Selbst eintragen',`${code?'<p class="dim">Dieses Produkt fehlt oder hat keine Nährwerte. Übernimm sie von der Packung, dann kennt die App den Barcode beim nächsten Mal.</p>':''}${field('oN','Name',f.n||$('#q')?.value||'','placeholder="z. B. Omas Kuchen" maxlength="80"')}${select('oB','Die Werte gelten für',[['Stück','1 Stück'],['Portion','1 Portion'],['100','100 g, wie auf der Packung']],code?'100':'Stück')}<div class="two"><div>${field('oK','Kalorien','')}</div><div>${field('oP','Eiweiß in g, optional','')}</div><div>${field('oC','Kohlenhydrate, optional','')}</div><div>${field('oF','Fett, optional','')}</div></div><div id="oGw">${field('oG','1 Stück oder Portion wiegt in g, optional','')}</div>${ERR}<button class="btn" data-a="saveOwn" data-v="${esc(code)}">Weiter</button>`);ownMode();
}
const ownMode=()=>{$('#oGw').hidden=$('#oB').value!=='100'};
function saveOwn(code){
  const v=i=>val($('#'+i).value),n=$('#oN').value.trim(),k=v('oK'),b=$('#oB').value,per=b==='100';
  if(!n)return err('Bitte gib einen Namen ein.');if(!(k>=0&&k<=(per?900:5000)))return err(per?'Kalorien je 100 g liegen zwischen 0 und 900.':'Bitte prüfe die Kalorien.');
  const mac=['oP','oC','oF'].map(i=>clamp(v(i)||0,0,per?100:600));if(per&&mac[0]+mac[1]+mac[2]>101)return err('Eiweiß, Kohlenhydrate und Fett ergeben zusammen mehr als 100 g.');
  const w=v('oG'),un=per?[...(w>0&&w<=3000?[['Stück',w]]:[]),['100 g',100]]:[[b,100]];
  const f={id:code?'o'+code:'e'+uid(),n,k,p:mac[0],c:mac[1],f:mac[2],g:un[0][1],units:un,...(per?{}:{nog:true})};
  S.own=[f,...S.own.filter(x=>x.id!==f.id)];save();portion(f);
}

function rate(){const e=$('#fRate');if(!e)return;const d=val($('#fDef').value),ab=$('#fAim').value==='ab';$('#fDef').disabled=!ab;e.textContent=ab&&d>0?`${num(d)} kcal am Tag sind rechnerisch etwa ${num(d*7/7700,1)} kg pro Woche.${d>750?' Das ist viel. Achte auf genug Eiweiß und Energie.':''}`:''}

/* ---------- Barcode ---------- */
let stream=null,scanId=0;
function stopCam(){scanId++;delete $('#sheet').dataset.busy;stream?.getTracks().forEach(t=>t.stop());stream=null}
let libP;function zx(){return libP??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/zxing.js';s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,x)=>p.endsWith('.wasm')?new URL('lib/'+p,document.baseURI).href:x+p}});ok(ZXingWASM)};s.onerror=()=>{libP=null;no(Error('lib'))};document.head.append(s)})}
const OPT={formats:['EAN13','EAN8','UPCA','UPCE'],tryHarder:true,maxNumberOfSymbols:1};
async function scan(){
  open('Barcode scannen',`<div class="cam"><video id="vid" playsinline muted autoplay></video></div><p id="ss" class="note" role="status">Halte den Barcode in den gelben Rahmen.</p><div class="two" style="align-items:end"><div>${field('bc','Oder Nummer eintippen','','inputmode="numeric"')}</div><button class="btn" data-a="code">Suchen</button></div><button class="btn s" data-a="photo" style="margin-top:12px">Foto vom Barcode wählen</button>`);
  const me=scanId,say=t=>{if(me===scanId&&$('#ss'))$('#ss').textContent=t};
  if(window.PREVIEW)return say(PREVIEW);
  if(!navigator.mediaDevices?.getUserMedia)return say('Die Kamera geht nur über eine HTTPS-Adresse. Du kannst die Nummer eintippen.');
  try{
    const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}}});
    if(me!==scanId){st.getTracks().forEach(t=>t.stop());return}
    stream=st;const v=$('#vid');v.srcObject=st;await v.play().catch(()=>{});
  }catch(e){return say(e.name==='NotAllowedError'?'Kein Zugriff auf die Kamera. Erlaube ihn in den iPhone-Einstellungen oder tippe die Nummer ein.':'Die Kamera lässt sich nicht öffnen. Tippe die Nummer ein.')}
  try{
    const z=await zx(),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
    while(me===scanId){const v=$('#vid');if(v?.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;x.drawImage(v,0,0);const r=await z.readBarcodes(x.getImageData(0,0,c.width,c.height),OPT);if(me!==scanId)return;if(r[0]?.text){navigator.vibrate?.(40);return lookup(r[0].text)}}await new Promise(r=>setTimeout(r,150))}
  }catch{say('Der Scanner konnte nicht geladen werden. Tippe die Nummer ein.')}
}
async function photo(file){try{const r=await(await zx()).readBarcodes(file,OPT);if(r[0]?.text)return lookup(r[0].text)}catch{}if($('#ss'))$('#ss').textContent='Auf dem Foto war kein Barcode zu erkennen.'}
async function lookup(raw){
  const code=String(raw).replace(/\D/g,'');if(code.length<8||code.length>14){if($('#ss'))$('#ss').textContent='Ein Barcode hat 8 bis 14 Ziffern.';return}
  const known=[...S.own,...S.recent].find(f=>f.id==='o'+code||f.id==='o0'+code);if(known)return portion(known);
  open('Barcode '+code,'<p class="note">Produkt wird gesucht …</p>');const me=scanId;
  try{if(window.PREVIEW)throw 0;const r=await get(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`);if(me!==scanId||!$('#sheet').open)return;
    const f=r.product&&fromOFF({...r.product,code});if(f&&f.k!==null)portion(f);else ownSheet(code,f||{})}
  catch{if(me!==scanId||!$('#sheet').open)return;open('Barcode '+code,`<p class="note">${window.PREVIEW?PREVIEW:'Keine Verbindung zur Produktdatenbank.'}</p><button class="btn" data-a="recode" data-v="${code}" style="margin-top:12px">Noch einmal versuchen</button><button class="btn s" data-a="owncode" data-v="${code}" style="margin-top:10px">Selbst eintragen</button>`)}
}

/* ---------- Dateien ---------- */
async function give(name,text,type){
  const file=new File([text],name,{type});
  if(window.PREVIEW)return toast('Dateien gibt es erst in der installierten App.');
  try{if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
}
function chooseFile(accept,fn,camera){const i=document.createElement('input');i.type='file';i.accept=accept;if(camera)i.setAttribute('capture','environment');i.style.display='none';i.onchange=()=>{const f=i.files[0];i.remove();if(f)fn(f)};i.oncancel=()=>i.remove();document.body.append(i);i.click()}
function valid(d){return d&&typeof d==='object'&&d.profile&&d.days&&typeof d.days==='object'&&['weights','fasts','own','recent'].every(k=>Array.isArray(d[k]))&&[d.profile.cm,d.profile.kg,d.profile.born,d.profile.act,d.profile.def].every(Number.isFinite)&&['sets','fav','habits','plans','shop','body','workouts'].every(k=>d[k]==null||Array.isArray(d[k]))&&(d.reviews==null||Object.values(d.reviews).every(r=>r&&Array.isArray(r.gut)&&Array.isArray(r.tipps)))}
function remindSheet(){
  const c=goals().care;open('Erinnerungen',`<p class="dim">Du bekommst eine Kalenderdatei. Sichere sie in „Dateien“ und öffne sie dort, um die täglichen Termine zu übernehmen.</p>${c?'':`<label class="check"><input type="checkbox" id="rF" checked><span>Fasten beginnen und beenden (Plan ${S.plan}:${24-S.plan})</span></label>${field('rT','Letzte Mahlzeit fertig um','20:00','type="time"')}`}<label class="check"><input type="checkbox" id="rW" checked><span>Trinken um 9, 12, 15 und 18 Uhr</span></label><label class="check"><input type="checkbox" id="rE"><span>Abends um 21 Uhr eintragen, was noch fehlt</span></label><button class="btn" data-a="ics" style="margin-top:18px">Kalenderdatei erstellen</button>`);
}
function ics(){
  const l=[],d=shift(today(),1).replace(/-/g,'');const add=(h,m,t)=>l.push([((h%24)+24)%24,m,t]);
  if($('#rF')?.checked){const[h,m]=$('#rT').value.split(':').map(Number);add(h,m,'Fasten starten');add(h+S.plan,m,'Fastenziel erreicht')}
  if($('#rW').checked)[9,12,15,18].forEach(h=>add(h,0,'Ein Glas Wasser trinken'));if($('#rE').checked)add(21,0,'Mahlzeiten eintragen');
  if(!l.length)return;
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  give('Satt-Erinnerungen.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Satt//DE',...l.flatMap(([h,m,t])=>{const s=`${d}T${pad(h)}${pad(m)}00`;return['BEGIN:VEVENT',`UID:${uid()}@satt`,`DTSTAMP:${stamp}`,`DTSTART:${s}`,'DURATION:PT5M','RRULE:FREQ=DAILY',`SUMMARY:${t}`,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${t}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR',''].join('\r\n'),'text/calendar');close();
}

/* ---------- Aktionen ---------- */
const err=t=>{$('#fErr').textContent=t}, ERR='<p id="fErr" role="alert" style="color:var(--p);font-weight:600;margin-top:12px"></p>';
const A={
  tab(v){tab=v;render();scrollTo(0,0)}, day(v){cur=shift(cur,+v);if(cur>today())cur=today();render()}, close, undo(){$('#toast').classList.remove('on');undo?.();undo=null},
  add:v=>addSheet(+v), food:v=>portion(list[+v]), saveFood, own:()=>ownSheet(), owncode:v=>ownSheet(v), saveOwn, net:netSearch, scan, recode:lookup, code:()=>lookup($('#bc').value), photo:()=>chooseFile('image/*',photo),
  copy(v){const y=day(shift(cur,-1)).meals.filter(e=>e.meal===+v);change('Vom Vortag übernommen',()=>{edit(cur).meals=[...day(cur).meals,...y.map(e=>({...e,id:uid(),t:Date.now()}))]})},
  editEntry(v){entry=day(cur).meals.find(e=>e.id===v);if(entry)entry.src.q?quick(entry):portion(entry.src,entry.g,entry.meal,amtOf(entry))},
  delEntry(){const id=entry.id;change('Eintrag gelöscht',()=>{const d=edit(cur);d.meals=d.meals.filter(e=>e.id!==id)})},
  keep(v){const l=day(cur).meals.filter(e=>e.meal===+v);open('Mahlzeit speichern',`${field('kn','Name',l.length===1?l[0].n:'','placeholder="z. B. Mein Frühstück" maxlength="60"')}<div class="list" style="margin-top:10px">${l.map(e=>`<div class="item"><span class="grow">${esc(e.n)}</span><span class="num">${esc(e.src.q?'':amtText(e.src,amtOf(e)))}</span></div>`).join('')}</div>${ERR}<button class="btn" data-a="saveSet" data-v="${v}">Speichern</button>`)},
  saveSet(v){const n=$('#kn').value.trim();if(!n)return err('Bitte gib der Mahlzeit einen Namen.');const l=day(cur).meals.filter(e=>e.meal===+v);change(`${n} gespeichert`,()=>{S.sets=[{id:uid(),n,items:l.map(e=>({src:e.src,g:e.g,amt:amtOf(e)}))},...S.sets.filter(t=>t.n!==n)]})},
  setAdd:v=>setAdd(v), setX(v){const[id,x]=v.split('|');setAdd(id,+x)},
  set(v){const t=S.sets.find(s=>s.id===v);open(esc(t.n),`<div class="big">${num(setK(t))} kcal</div><div class="list" style="margin-top:8px">${t.items.map(i=>`<div class="item"><span class="grow">${esc(i.src.n)}<small>${esc(i.src.q?'Schnelleintrag':amtText(i.src,amtOf(i)))}</small></span><span class="num">${num(i.src.k*i.g/100)}</span></div>`).join('')}</div><button class="btn" data-a="setAdd" data-v="${v}" style="margin-top:12px">Zu ${MEALS[meal]} hinzufügen</button><div class="two" style="margin-top:10px"><button class="btn s" data-a="setX" data-v="${v}|0.5">Halbe Portion</button><button class="btn s" data-a="setX" data-v="${v}|2">Doppelte Portion</button></div><button class="lk" data-a="delSet" data-v="${v}" style="margin-top:8px">Mahlzeit löschen</button>`)},
  delSet(v){change('Gespeicherte Mahlzeit gelöscht',()=>{S.sets=S.sets.filter(t=>t.id!==v)})},
  goto(v){cur=v;tab='heute';render();scrollTo(0,0)},
  math(){const g=plan(cur),r=(l,v,t)=>`<div class="item"><span class="grow">${l}<small>${t}</small></span><b class="num">${v}</b></div>`;open('So entsteht dein Limit',`<div class="list">${r('Grundbedarf',num(g.base),'Ruheumsatz und Alltag, ohne Sport')}${r('Sport und Bewegung','+'+num(g.sport),'Was du an diesem Tag einträgst')}${r(g.def>=0?'Defizit':'Aufbau',(g.def>=0?'−':'+')+num(Math.abs(g.def)),'Jeden Tag gleich')}${r('Limit',num(g.kcal),g.held?`Untergrenze ${num(g.least)} kcal erreicht`:'So viel kannst du essen')}</div><button class="btn s" data-a="profile" style="margin-top:12px">Defizit ändern</button>`)},
  sport(){sportSheet()}, editSport(v){sportSheet(day(cur).sport.find(e=>e.id===v))},
  delSport(id){change('Sport gelöscht',()=>{const d=edit(cur);d.sport=d.sport.filter(x=>x.id!==id)})},
  water(v){const d=edit(cur);d.water=clamp(d.water+ +v,0,8000);save();render()},
  steps(){open('Schritte',`${field('sv','Schritte',day(cur).steps||'','inputmode="numeric"')}<button class="btn" data-a="saveSteps" style="margin-top:16px">Speichern</button><button class="btn s" data-a="pasteSteps" style="margin-top:10px">Aus Zwischenablage einfügen</button><p class="note">Web-Apps dürfen Apple Health nicht lesen. Lege in der Kurzbefehle-App einen Kurzbefehl an, der deine heutigen Schritte summiert und in die Zwischenablage kopiert. Dann reicht hier ein Tipp.</p>`)},
  saveSteps(){const n=parseInt($('#sv').value.replace(/[.\s]/g,''),10);change('Schritte gespeichert',()=>{edit(cur).steps=clamp(n||0,0,150000)})},
  async pasteSteps(){try{const n=parseInt((await navigator.clipboard.readText()).replace(/[.,]\d{1,2}$/,'').replace(/\D/g,''),10);if(n>=0&&n<150000)$('#sv').value=n;else toast('In der Zwischenablage steht keine Schrittzahl.')}catch{toast('Kein Zugriff auf die Zwischenablage.')}},
  sleep(){open('Schlaf',`${field('sv','Geschlafen in Stunden',day(cur).sleep?num(day(cur).sleep,1):'','inputmode="decimal" placeholder="z. B. 7,5"')}<button class="btn" data-a="saveSleep" style="margin-top:16px">Speichern</button>`)},
  saveSleep(){const n=val($('#sv').value);change('Schlaf gespeichert',()=>{edit(cur).sleep=clamp(n||0,0,24)})},
  score(){const s=score(cur);open('Tages-Score: '+s.total,`${s.parts.map(([l,v,m])=>`<div style="margin-top:14px"><div class="row between"><span>${l}</span><b class="num">${v} / ${m}</b></div><div class="bar"><i style="width:${v/m*100}%"></i></div></div>`).join('')}<p class="note">Bei den Kalorien zählt der Bereich von 90 bis 110 % deines Limits. Deutlich weniger zu essen bringt keine Extrapunkte.</p>`)},
  weight(){open('Gewicht eintragen',`${field('wv','Gewicht in kg',num(kg(),1))}${field('wd','Datum',today(),`type="date" max="${today()}"`)}${ERR}<button class="btn" data-a="saveWeight">Speichern</button>`)},
  saveWeight(){const k=val($('#wv').value),d=$('#wd').value;if(!(k>=30&&k<=350))return err('Bitte prüfe das Gewicht.');if(!d||d>today())return err('Bitte prüfe das Datum.');change('Gewicht gespeichert',()=>putWeight(d,k))},
  weights(){open('Alle Gewichtseinträge',`<div class="list">${[...S.weights].reverse().map(w=>`<div class="item"><span class="grow">${toDate(w.d).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}</span><b class="num">${num(w.kg,1)} kg</b>${S.weights.length>1?ib('delWeight','x','Löschen',`data-v="${w.d}"`):''}</div>`).join('')}</div>`)},
  delWeight(v){change('Eintrag gelöscht',()=>{S.weights=S.weights.filter(w=>w.d!==v)})}, span(v){span=+v;render()},
  fplan(v){S.plan=+v;if(S.fast)S.fast.goal=+v;save();render();tick()}, fastGo(){change('Fasten gestartet',()=>{S.fast={start:Date.now(),goal:S.plan}});tick()},
  fastStart(){open('Beginn ändern',`${field('fs','Fasten begonnen',local(S.fast.start),'type="datetime-local"')}${ERR}<button class="btn" data-a="saveStart">Speichern</button><button class="btn s" data-a="fastDrop" style="margin-top:10px">Fasten verwerfen</button>`)},
  saveStart(){const t=+new Date($('#fs').value);if(!t||t>Date.now()||Date.now()-t>48*HOUR)return err('Der Beginn muss in den letzten 48 Stunden liegen.');change('Beginn geändert',()=>{S.fast.start=t});tick()},
  fastDrop(){change('Fasten verworfen',()=>{S.fast=null})},
  fastEnd(){const n=fastNow();open('Fasten beenden',`<p>${n.done?'Du hast dein Ziel erreicht.':'Dein Ziel hast du noch nicht erreicht. Das ist in Ordnung.'}</p>${field('fe','Beendet um',local(Date.now()),'type="datetime-local"')}${ERR}<button class="btn" data-a="saveEnd">Speichern</button>`)},
  saveEnd(){const now=Date.now(),raw=$('#fe').value,t=raw===local(now)?now:+new Date(raw);if(!t||t>now+6e4||t<=S.fast.start)return err('Das Ende muss nach dem Beginn und darf nicht in der Zukunft liegen.');change('Fasten gespeichert',()=>{S.fasts.push({id:uid(),start:S.fast.start,end:t,goal:S.fast.goal});S.fast=null})},
  fastEdit(v){const f=S.fasts.find(x=>x.id===v);open('Fastenzeit bearbeiten',`${field('fs','Beginn',local(f.start),'type="datetime-local"')}${field('fe','Ende',local(f.end),'type="datetime-local"')}${ERR}<button class="btn" data-a="saveFast" data-v="${v}">Speichern</button><button class="btn s" data-a="delFast" data-v="${v}" style="margin-top:10px">Löschen</button>`)},
  saveFast(v){const a=+new Date($('#fs').value),b=+new Date($('#fe').value);if(!a||!b||b<=a||b>Date.now()+6e4)return err('Bitte prüfe Beginn und Ende.');change('Gespeichert',()=>{Object.assign(S.fasts.find(x=>x.id===v),{start:a,end:b})})},
  delFast(v){change('Fastenzeit gelöscht',()=>{S.fasts=S.fasts.filter(f=>f.id!==v)})},
  tag(v){tag=v;render()},
  recipe(v){const r=RECIPES[+v],s=recipeSum(r);open(r.n,`<p class="dim">${r.t} Minuten · ${r.tags.join(', ')}</p><div class="big" style="margin-top:8px">${num(s.kcal)} kcal</div><p class="dim">${num(s.p)} g Eiweiß, ${num(s.c)} g Kohlenhydrate, ${num(s.f)} g Fett</p><h3 style="margin-top:16px">Zutaten</h3><ul class="steps">${r.ing.map(([n,g])=>`<li>${n}: ${ingText(n,g)}</li>`).join('')}</ul><h3>Zubereitung</h3><ol class="steps">${r.s.map(x=>`<li>${x}</li>`).join('')}</ol><button class="btn" data-a="eat" data-v="${v}">Zum Tagebuch hinzufügen</button><div class="two" style="margin-top:10px"><button class="btn s" data-a="planRecipe" data-v="${v}">Einplanen</button><button class="btn s" data-a="recipeShop" data-v="${v}">Zutaten einkaufen</button></div>`)},
  eat(v){entry=null;const f=recipeFood(+v);portion(f,0,RECIPES[+v].m)},
  article(v){const a=ARTICLES[+v];open(a[0],`<p style="font-size:17px;line-height:1.55">${a[1]}</p>`)},
  profile(){open('Angaben ändern',form(S.profile)+'<button class="btn" data-a="saveProfile">Speichern</button>');rate()}, saveProfile, remind:remindSheet, ics,
  export(){give(`Satt-Sicherung-${today()}.json`,JSON.stringify(S),'application/json')},
  import(){chooseFile('.json,application/json',async f=>{try{const d=JSON.parse(await f.text());if(!valid(d))throw 0;change('Sicherung eingespielt',()=>{S={...fresh(),...d};cur=today()})}catch{toast('Diese Datei ist keine Satt-Sicherung.')}})},
  reset(){open('Alles löschen?','<p>Tagebuch, Gewicht, Fastenzeiten, Profil und Gemini-Schlüssel werden von diesem Gerät entfernt.</p><button class="btn" data-a="wipe" style="margin-top:16px">Endgültig löschen</button><button class="btn s" data-a="close" style="margin-top:10px">Abbrechen</button>')},
  wipe(){S=fresh();gem={key:'',model:''};gemSave();save();close();tab='heute';render();scrollTo(0,0)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id==='q')onSearch();if(e.target.id==='oB')ownMode();if(e.target.id==='fDef'||e.target.id==='fAim')rate()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='q'){e.preventDefault();e.target.blur();if(e.target.value.trim().length>2&&sentence(e.target.value))A.sayQ()}if(e.key==='Enter'&&e.target.id==='bc')A.code()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)close0();else tick()});
function close0(){if(stream)close()}
Object.assign(A,EXTRA);
render();tick();
if('serviceWorker'in navigator&&!window.PREVIEW&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
