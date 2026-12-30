'use strict';
// Wochenrückblick: Alle Summen rechnet die App selbst, Gemini formuliert nur Fazit und Tipps.
let wk=null;
const monday=d=>shift(d,-((toDate(d).getDay()+6)%7));
const wkDefault=()=>{const m=monday(today());return shift(today(),-3)>=m?m:shift(m,-7)}; // Anfang der Woche lieber die letzte ganze Woche zeigen
function weekStats(m){
  const all=Array.from({length:7},(_,i)=>shift(m,i)),d=all.filter(x=>x<today()),l=d.filter(x=>day(x).meals.length),T=(a,f)=>a.reduce((s,x)=>s+f(x),0),on=k=>d.filter(x=>day(x)[k]>0);
  const fs=S.fasts.filter(f=>d.includes(iso(new Date(f.end)))),w=S.weights.filter(x=>all.includes(x.d)),p=S.weights.filter(x=>x.d<m&&x.d>=shift(m,-7)).pop(),a=p||w[0],z=w[w.length-1];
  const s={m,days:d.length,running:all.includes(today()),log:l.length,eat:T(l,x=>sum(x).kcal),burn:T(l,x=>plan(x).need),base:T(l,x=>plan(x).base),lsport:T(l,burn),limit:T(l,x=>plan(x).kcal),
    over:l.filter(x=>sum(x).kcal>plan(x).kcal+.5).length,low:l.filter(x=>sum(x).kcal<plan(x).kcal*.75).length,prot:l.length?T(l,x=>sum(x).p)/l.length:0,
    sportK:T(d,burn),sportN:T(d,x=>day(x).sport.length),sportM:T(d,x=>day(x).sport.reduce((q,e)=>q+(e.min||0),0)),steps:T(d,x=>day(x).steps),stepD:on('steps').length,water:T(d,x=>day(x).water),waterD:on('water').length,
    sleep:on('sleep').length?T(on('sleep'),x=>day(x).sleep)/on('sleep').length:0,sleepD:on('sleep').length,fasts:fs.length,fastOk:fs.filter(f=>f.end-f.start>=f.goal*HOUR).length,kg:a&&z&&a.d!==z.d?z.kg-a.kg:null};
  s.bal=s.burn-s.eat;s.list=l.map(x=>({tag:toDate(x).toLocaleDateString('de-DE',{weekday:'long'}),gegessen:Math.round(sum(x).kcal),verbrauch:Math.round(plan(x).need),limit:Math.round(plan(x).kcal),eiweiss:Math.round(sum(x).p)}));
  return s;
}
const wkSig=s=>[s.days,s.eat,s.burn,s.steps,s.water,s.sleep,s.sportK,s.prot,s.fasts,s.kg??''].map(v=>v===''?v:Math.round(v*10)).join('|');
function weekBox(){
  const m=wk||wkDefault(),s=weekStats(m),o=weekStats(shift(m,-7)),g=goals(),df=x=>toDate(x).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'}),r=S.reviews[m];
  const row=(l,v,t='')=>`<div class="item"><span class="grow">${l}${t?`<small>${t}</small>`:''}</span><b class="num">${v}</b></div>`;
  const cmp=(a,b,u)=>b&&a?a===b?'Wie in der Vorwoche':`${num(Math.abs(a-b))} ${u} ${a>=b?'mehr':'weniger'} als in der Vorwoche`:'';
  const any=s.log||s.stepD||s.waterD||s.sleepD||s.sportN||s.fasts;
  return `<section class="sec"><h2>Wochenrückblick</h2><div class="row between" style="margin-top:8px">${ib('wk','l','Woche zurück','data-v="-7"')}<div style="text-align:center"><b>${df(m)} bis ${df(shift(m,6))}</b><br><small>${s.running?'Läuft noch, ohne heute':'Ganze Woche'}</small></div>${m<monday(today())?ib('wk','r','Woche vor','data-v="7"'):'<span class="ico"></span>'}</div>
  ${!any?'<p class="note">Für diese Woche gibt es noch keine Einträge.</p>':`${s.log?`<div class="wk"><div><small>Gegessen</small><strong>${num(s.eat)}</strong><span class="bar"><i style="width:${s.eat/Math.max(s.eat,s.burn)*100}%"></i></span></div><div><small>Verbraucht</small><strong>${num(s.burn)}</strong><span class="bar"><i class="v" style="width:${s.burn/Math.max(s.eat,s.burn)*100}%"></i></span></div></div>
  <p class="wkb ${s.bal<0?'neg':''}">${num(Math.abs(s.bal))} kcal ${s.bal>=0?'Defizit':'Überschuss'}</p><small>Summe der ${s.log} ${s.log===1?'Tages':'Tage'} mit Mahlzeiten. Verbrauch = Grundbedarf ${num(s.base)} + Sport ${num(s.lsport)}.${s.log<s.days?' Tage ohne Mahlzeiten zählen hier nicht mit.':''}</small>`:'<p class="note">Ohne Mahlzeiten gibt es für diese Woche keine Kalorienbilanz.</p>'}
  <div class="list" style="margin-top:8px">${s.log?row('Gegessen pro Tag',num(s.eat/s.log)+' kcal',o.log?cmp(Math.round(s.eat/s.log),Math.round(o.eat/o.log),'kcal'):'')+row('Tage über dem Limit',s.over+' von '+s.log)+row('Eiweiß pro Tag',num(s.prot)+' g','Ziel '+num(g.prot)+' g'):''}
  ${s.stepD?row('Schritte gesamt',num(s.steps),cmp(s.steps,o.steps,'Schritte')||num(s.steps/s.stepD)+' im Schnitt'):row('Schritte gesamt','–','Noch nicht eingetragen')}
  ${row('Sport',num(s.sportK)+' kcal',s.sportN?`${s.sportN} ${s.sportN===1?'Einheit':'Einheiten'}, ${num(s.sportM)} Minuten`:'Keine Einheit')}
  ${s.waterD?row('Wasser gesamt',num(s.water/1000,1)+' l',num(s.water/1000/s.waterD,1)+' l im Schnitt'):''}${s.sleepD?row('Schlaf im Schnitt',num(s.sleep,1)+' h'):''}${!g.care&&s.fasts?row('Fastenziele erreicht',s.fastOk+' von '+s.fasts):''}${s.kg!==null?row('Gewicht',(s.kg>0?'+':s.kg<0?'−':'±')+num(Math.abs(s.kg),1)+' kg'):''}</div>
  ${r?`<div class="note"><h3>Auswertung von Gemini</h3><p style="margin-top:6px">${esc(r.fazit)}</p>${[['Lief gut',r.gut],['Für nächste Woche',r.tipps]].map(([t,l])=>l.length?`<b style="display:block;margin-top:10px">${t}</b><ul class="steps">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'').join('')}${r.sig!==wkSig(s)?'<small>Seitdem haben sich deine Einträge geändert.</small>':''}</div>`:''}
  ${s.log>=2?`<button class="btn ${r?'s':''}" data-a="wkAi" data-v="${m}" style="margin-top:12px">${r?'Neu auswerten':'Von Gemini auswerten lassen'}</button>`:'<p class="dim" style="margin-top:10px">Ab zwei Tagen mit Mahlzeiten kann Gemini die Woche auswerten.</p>'}`}</section>`;
}
function wkPrompt(s){
  const g=goals(),o=weekStats(shift(s.m,-7)),R=Math.round,na='nicht eingetragen';
  const data={ziel:{ab:'abnehmen',halten:'Gewicht halten',zu:'zunehmen'}[g.aim],tage_mit_mahlzeiten:s.log,gegessen_kcal_gesamt:R(s.eat),verbraucht_kcal_gesamt:R(s.burn),[s.bal>=0?'defizit_kcal_gesamt':'ueberschuss_kcal_gesamt']:R(Math.abs(s.bal)),limit_kcal_gesamt:R(s.limit),tage_ueber_limit:s.over,tage_deutlich_unter_limit:s.low,eiweiss_g_pro_tag:R(s.prot),eiweiss_ziel_g:g.prot,schritte_gesamt:s.stepD?s.steps:na,tage_mit_schritten:s.stepD,schrittziel_pro_tag:g.steps,sport_einheiten:s.sportN,sport_minuten:s.sportM,sport_kcal:s.sportK,wasser_liter_pro_tag:s.waterD?R(s.water/s.waterD/100)/10:na,wasser_ziel_liter:g.water/1000,schlaf_stunden_schnitt:s.sleepD?R(s.sleep*10)/10:na,gewicht_aenderung_kg:s.kg===null?na:R(s.kg*10)/10,vorwoche:o.log?{gegessen_kcal_pro_tag:R(o.eat/o.log),schritte_gesamt:o.stepD?o.steps:na}:na,tage:s.list};
  return `Du schreibst einen kurzen, freundlichen und ehrlichen Wochenrückblick für ein Ernährungstagebuch. Sprich die Person mit du an, auf Deutsch, in einfachen Sätzen.
Regeln: Nutze nur die Zahlen unten und rechne nichts Neues aus. Was nicht eingetragen ist, ist unbekannt und nicht null. Kein Tadel. Empfiehl nie, unter dem Limit zu essen, Mahlzeiten auszulassen, länger zu fasten oder zu viel Gegessenes mit Hungern oder Sport auszugleichen. Gibt es Tage deutlich unter dem Limit, rate dazu, genug zu essen.${g.care?' Gib keine Tipps zum Abnehmen, Fasten oder Kaloriensparen.':''} Keine medizinischen Aussagen, keine Nahrungsergänzungsmittel.
Antworte nur mit JSON: {"fazit":"2 bis 3 Sätze mit den wichtigsten Zahlen","gut":["1 bis 3 Punkte"],"tipps":["2 bis 3 konkrete, kleine Tipps"]}
Daten: ${JSON.stringify(data)}`;
}
Object.assign(EXTRA,{
  wk(v){const n=shift(wk||wkDefault(),+v);if(n<=monday(today()))wk=n;render()},
  wkAi(m){
    if(!adult()||!gem.key)return aiSheet();
    if(window.PREVIEW)return toast('In der Vorschau nicht möglich.');
    open('Gemini wertet aus …','<p class="note" role="status">Das dauert meist ein paar Sekunden. An Google gehen nur die Zahlen dieser Woche, keine Namen, Notizen oder Lebensmittel.</p>');
    const me=scanId,s=weekStats(m),str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',arr=v=>(Array.isArray(v)?v:[]).map(x=>str(x,300)).filter(Boolean).slice(0,3);
    ask([{text:wkPrompt(s)}]).then(o=>{
      if(me!==scanId||!$('#sheet').open)return;const r={fazit:str(o.fazit,800),gut:arr(o.gut),tipps:arr(o.tipps),sig:wkSig(s)};
      if(!r.fazit)throw new AiError('Gemini hat keine brauchbare Antwort geliefert. Versuch es noch einmal.');
      S.reviews=Object.fromEntries(Object.entries({...S.reviews,[m]:r}).sort().slice(-52));save();close();render();
    }).catch(e=>{if(me!==scanId||!$('#sheet').open)return;open('Das hat nicht geklappt',`<p>${esc(e instanceof AiError?e.message:'Unerwarteter Fehler. Versuch es noch einmal.')}</p><button class="btn" data-a="wkAi" data-v="${m}" style="margin-top:14px">Noch einmal versuchen</button>`)});
  }
});
