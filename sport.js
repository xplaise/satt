'use strict';
// Name|MET niedrig|mittel|hoch|Stichwörter|Hinweise. Näherungswerte, angelehnt an das Compendium of Physical Activities.
// kcal = (MET x Gewicht - eigener Ruheumsatz pro Stunde) x Stunden. Der Ruheumsatz kommt aus Gewicht, Größe, Alter und Geschlecht (Mifflin-St Jeor)
// und wird abgezogen, weil er schon im Grundbedarf steckt.
const SPORT=`Joggen|7|8.8|10.5|joggen gejoggt jogging laufen gelaufen lauf rennen gerannt|etwa 7 km/h;etwa 9 km/h;etwa 10,5 km/h
Krafttraining|3.5|5|6|krafttraining kraftsport kraft gym fitness fitnessstudio gewichte pumpen gepumpt hanteltraining trainiert training|leicht, lange Pausen;normales Training;schwer, kurze Pausen
Gehen|2.8|3.5|4.8|gehen gegangen spazieren spaziert spaziergang walken walking|gemütlich;normal;sehr zügig
Radfahren|4.5|6.8|9|radfahren rad fahrrad fahrradfahren radeln geradelt radgefahren fahrradgefahren ergometer spinning|unter 16 km/h;16 bis 20 km/h;über 20 km/h
Schwimmen|5|6.5|9|schwimmen geschwommen|ruhig;normal;schnelle Bahnen
HIIT|6|8|10|hiit intervalltraining tabata crossfit zirkeltraining|
Fußball|5|7|9.5|fussball|locker kicken;normales Spiel;Wettkampf
Basketball|4.5|6.5|8|basketball|Körbe werfen;normales Spiel;Wettkampf
Tennis|5|6.5|8|tennis|
Badminton|4.5|5.5|7|badminton federball|
Volleyball|3|4|6|volleyball|
Tischtennis|3|4|5|tischtennis|
Kampfsport|5|7.5|10|kampfsport boxen geboxt kickboxen judo karate mma ringen taekwondo|Technik;normales Training;Sparring
Rudergerät|4.5|7|8.5|rudern rudergerat gerudert|
Crosstrainer|4.5|6|8|crosstrainer ellipsentrainer|
Treppensteigen|4|6.5|8.5|treppen treppensteigen treppe stepper stairmaster|
Seilspringen|8|10.5|12|seilspringen springseil|
Wandern|4.5|5.5|7|wandern gewandert wanderung|flach;hügelig;steil oder mit Gepäck
Klettern|5|6.5|8|klettern bouldern geklettert gebouldert|
Tanzen|3.5|5|7|tanzen getanzt zumba|
Yoga|2|2.7|4|yoga dehnen gedehnt|
Pilates|2.5|3|4|pilates|
Hausarbeit|2.3|3.3|4|hausarbeit putzen geputzt gartenarbeit staubsaugen|`.split('\n').map(l=>{const[n,a,b,c,k,h]=l.split('|');return{n,m:[+a,+b,+c],k:k.split(' '),h:h?h.split(';'):null}});
const INT=['Niedrig','Mittel','Hoch'], FEEL=['Du kannst dich locker unterhalten','Du sprichst nur in kurzen Sätzen','Reden geht kaum noch'];
const ANY={n:'',m:[3.5,5.5,8],h:null};
const sportOf=a=>SPORT.find(x=>x.n===a)||ANY;
const rest=()=>{const p=S.profile;return(10*kg()+6.25*p.cm-5*(new Date().getFullYear()-p.born)+{m:5,w:-161,d:-78}[p.sex])/24}; // kcal pro Stunde in Ruhe
const sportK=(a,i,min)=>Math.max(0,Math.round((sportOf(a).m[i]*kg()-rest())*min/60));
const sportSub=e=>[e.min?num(e.min)+' Minuten':'',e.int!=null?INT[e.int].toLowerCase():''].filter(Boolean).join(', ')||'Eigene Angabe';
let sp={a:'Joggen',i:1,min:30};
function sportSheet(e,pre){
  const last=!e&&!pre&&S.last.sport;sp={a:e?(e.a&&SPORT.some(x=>x.n===e.a)?e.a:''):pre?.a??last?.a??'Joggen',i:(e?e.int:pre?.i??last?.i)??1,min:e?e.min||30:pre?.min??last?.min??30};
  open(e?'Sport bearbeiten':'Sport eintragen',`${!e&&S.workouts.length?`<h3>Meine Trainings</h3><div class="chips" style="margin-top:4px">${S.workouts.map(w=>`<button class="chip" data-a="workGo" data-v="${w.id}">${esc(w.n)}, ${num(w.min)} min</button>`).join('')}</div>`:''}
  ${select('sa','Aktivität',[...SPORT.map(x=>[x.n,x.n]),['','Etwas anderes']],sp.a)}<div id="snw">${field('sn','Bezeichnung',e&&!sp.a?e.n:'','maxlength="60"')}</div>
  <div class="stepper">${ib('sMin','minus','5 Minuten weniger','data-v="-5"')}<div><input id="sm" inputmode="numeric" value="${num(sp.min)}" aria-label="Minuten" maxlength="4"><span>Minuten</span></div>${ib('sMin','plus','5 Minuten mehr','data-v="5"')}</div>
  <div class="sz" role="group" aria-label="Intensität" id="si"></div><p class="dim" id="sh" style="margin-top:8px;text-align:center"></p>
  ${field('sk','Verbrauch in kcal, von der Uhr oder geschätzt',e?num(e.kcal):'','inputmode="numeric"')}<p class="dim" style="margin-top:8px">Berechnet für dich: ${num(kg(),1)} kg, ${num(S.profile.cm)} cm, ${new Date().getFullYear()-S.profile.born} Jahre. Der Grundbedarf ist schon abgezogen.</p>${ERR}
  <button class="btn" data-a="saveSport" data-v="${e?.id||''}">${e?'Änderung speichern':'Eintragen'}</button><button class="btn s" data-a="workSave" style="margin-top:10px">Als mein Training merken</button>${e?`<button class="btn s" data-a="delSport" data-v="${e.id}" style="margin-top:10px">Löschen</button>`:''}`);
  sportUI(!e);
}
function sportUI(fill=true){
  const x=sportOf(sp.a);$('#snw').hidden=!!sp.a;$('#si').innerHTML=INT.map((n,i)=>`<button data-a="sInt" data-v="${i}" aria-pressed="${i===sp.i}"><b>${n}</b><small>${num(sportK(sp.a,i,sp.min))} kcal</small></button>`).join('');
  $('#sh').textContent=(x.h?x.h[sp.i]+'. ':'')+FEEL[sp.i]+'.';$('#sh').textContent=$('#sh').textContent.replace(/^./,c=>c.toUpperCase());if(fill)$('#sk').value=sportK(sp.a,sp.i,sp.min);
}
const sportName=()=>sp.a||$('#sn').value.trim()||'Bewegung';
const mkSport=(a,i,min,n=a,k=sportK(a,i,min))=>({id:uid(),n,a,int:i,min,kcal:k});
const sportProfile=()=>`<section class="sec"><h2>Meine Trainings</h2>${S.workouts.length?`<div class="list">${S.workouts.map(w=>`<div class="row"><button class="item grow" data-a="workGo" data-v="${w.id}"><span class="grow"><b>${esc(w.n)}</b><small>${num(w.min)} Minuten, ${INT[w.i].toLowerCase()}</small></span><span class="num">${num(sportK(w.a,w.i,w.min))} kcal</span></button>${ib('workDel','x',esc(w.n)+' löschen',`data-v="${w.id}"`)}</div>`).join('')}</div><p class="dim">Antippen trägt es für heute ein. Die Kalorien passen sich an, wenn du Gewicht oder Größe änderst.</p>`:'<p style="margin-top:6px">Speichere Trainings, die du oft machst. Dann trägst du sie mit einem Tipp ein.</p>'}<button class="btn s" data-a="sport" style="margin-top:10px">Training hinzufügen</button></section>`;
Object.assign(EXTRA,{
  sInt(v){sp.i=+v;sportUI()}, sMin(v){sp.min=clamp((sp.min||0)+ +v,1,1440);$('#sm').value=sp.min;sportUI()},
  saveSport(id){const k=val($('#sk').value.replace(/\.(?=\d{3}\b)/g,'')),n=sportName();if(!(sp.min>0))return err('Bitte gib die Minuten ein.');if(!(k>0&&k<=5000))return err('Bitte prüfe die Kalorien.');
    change(`${n}: Limit um ${num(k)} kcal erhöht`,()=>{const d=edit(cur),e={...mkSport(sp.a,sp.i,sp.min,n,Math.round(k)),...(id?{id}:{})};d.sport=id?d.sport.map(x=>x.id===id?e:x):[...d.sport,e];S.last={...S.last,sport:{...sp}}})},
  workSave(){const n=sportName();$('#fErr').style.color='var(--p)';if(!(sp.min>0))return err('Bitte gib die Minuten ein.');S.workouts=[...S.workouts.filter(w=>!(w.n===n&&w.min===sp.min&&w.i===sp.i)),{id:uid(),n,a:sp.a,i:sp.i,min:sp.min}];save();err('Gemerkt. Du findest es im Profil und hier beim nächsten Mal.');$('#fErr').style.color='var(--f)';if(tab==='profil')render()},
  workGo(v){const w=S.workouts.find(x=>x.id===v);if(tab==='profil')cur=today();change(`${w.n} eingetragen, +${num(sportK(w.a,w.i,w.min))} kcal`,()=>{const d=edit(cur);d.sport=[...d.sport,mkSport(w.a,w.i,w.min,w.n)]})},
  workDel(v){change('Training gelöscht',()=>{S.workouts=S.workouts.filter(w=>w.id!==v)})}
});
document.addEventListener('input',e=>{if(e.target.id==='sa'){sp.a=e.target.value;sportUI()}if(e.target.id==='sm'){sp.min=Math.round(clamp(val(e.target.value)||0,0,1440));sportUI()}});

/* ---------- Sport im Satz erkennen ---------- */
const IW={locker:0,lockeres:0,lockerer:0,leicht:0,leichtes:0,leichter:0,langsam:0,gemutlich:0,niedrig:0,low:0,ruhig:0,mittel:1,mid:1,normal:1,moderat:1,medium:1,intensiv:2,intensives:2,hart:2,hartes:2,schnell:2,hoch:2,high:2,hohe:2,hoher:2,schwer:2,schweres:2,anstrengend:2,zugig:2};
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]<=2}
const sportWord=w=>SPORT.find(s=>s.k.includes(w))||(w.length>=8?SPORT.find(s=>s.k.some(k=>k.length>=8&&near(w,k))):null);
function parseSport(t){
  const w=words(t.replace(/(\d),(\d)/g,'$1.$2').replace(/½/g,' 1/2 ').replace(/(\d)([a-zäöü])/gi,'$1 $2'));let s=null,min=0,i=null,n=null;
  for(const x of w){const q=/^(\d+)\/(\d+)$/.exec(x),v=q?q[1]/q[2]:/^\d+(\.\d+)?$/.test(x)?+x:x in NUMW?NUMW[x]:x==='viertel'?.25:x==='dreiviertel'?.75:null;
    if(v!==null){n=n===1&&v<1?v:q&&n?n+v:v;continue}
    if(/^(min|minute|minuten|minutes|mins|m)$/.test(x)){min+=n||0;n=null;continue}
    if(/^(h|std|stunde|stunden)$/.test(x)){min+=(n??1)*60;n=null;continue}
    if(/^(viertel|dreiviertel|halb)stunde$/.test(x)){min+={v:15,d:45,h:30}[x[0]];n=null;continue}
    if(x in IW){i=IW[x];continue}
    s=s||sportWord(x)}
  if(!s)return null;if(!min&&n>=5)min=n;return{a:s.n,i:i??1,min:Math.round(Math.min(min,1440)),known:min>0};
}
function takeSport(text){ // trennt Sport und Essen in einem Satz
  const t=text.replace(/(stunden?|std|h)\s+und\s+(?=\S+\s*min)/gi,'$1 '),parts=t.split(/\s+und\s+|\s+dann\s+|\n|;|\+|,(?!\d)/i).filter(x=>x.trim()),sport=[],food=[];
  for(const p of parts){const s=parseSport(p);s?sport.push(s):food.push(p)}return{sport,food:food.join(' und ')};
}
