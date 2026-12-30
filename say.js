'use strict';
// Freitext wie „eine Scheibe Toast mit 3 Eiern“. Bekannte Lebensmittel rechnet die App selbst, den Rest schätzt Gemini.
FOODS.push({id:'z0',n:'Spiegelei',k:195,p:12.5,c:.7,f:15.8,g:55,u:'1 Stück'},{id:'z1',n:'Wasser',k:0,p:0,c:0,f:0,g:250,u:'1 Glas'});
const ALIAS={toast:'Toastbrot',brot:'Mischbrot',brotchen:'Brötchen, hell',semmel:'Brötchen, hell',kase:'Gouda',milch:'Milch 1,5 %',joghurt:'Naturjoghurt 3,5 %',jogurt:'Naturjoghurt 3,5 %',naturjoghurt:'Naturjoghurt 3,5 %',hahnchen:'Hähnchenbrust, gebraten',hahnchenbrust:'Hähnchenbrust, gebraten',chicken:'Hähnchenbrust, gebraten',doner:'Döner Kebab',nudeln:'Nudeln, gekocht',pasta:'Nudeln, gekocht',spaghetti:'Nudeln, gekocht',vollkornnudeln:'Vollkornnudeln, gekocht',reis:'Reis, gekocht',pommes:'Pommes frites',nutella:'Nuss-Nougat-Creme',schinken:'Kochschinken',quark:'Magerquark',skyr:'Skyr natur',lachs:'Lachs, gebraten',steak:'Rindersteak, gebraten',pizza:'Pizza Margherita',burger:'Hamburger',schokolade:'Milchschokolade',zartbitterschokolade:'Zartbitterschokolade 70 %',chips:'Kartoffelchips',kartoffeln:'Kartoffeln, gekocht',susskartoffel:'Süßkartoffel, gekocht',wein:'Rotwein',saft:'Orangensaft',osaft:'Orangensaft','o saft':'Orangensaft',tee:'Tee, ungesüßt',kaffee:'Kaffee, schwarz',eis:'Vanilleeis',schnitzel:'Schweineschnitzel, paniert',thunfisch:'Thunfisch in Wasser',wurstchen:'Wiener Würstchen',wiener:'Wiener Würstchen',brezel:'Laugenbrezel',wrap:'Tortilla-Wrap',keks:'Butterkeks',kekse:'Butterkeks',nuggets:'Chicken Nuggets',nusse:'Walnüsse',erdnusse:'Erdnüsse, geröstet',musli:'Müsli mit Früchten',paprika:'Paprika, rot',salat:'Kopfsalat',oliven:'Oliven, grün',ol:'Olivenöl',bolognese:'Spaghetti Bolognese',sushi:'Sushi, gemischt',borek:'Börek mit Käse',muffin:'Muffin, Schoko',donut:'Donut, glasiert',krapfen:'Berliner',pfannkuchen:'Pfannkuchen',omelett:'Rührei',tofu:'Tofu natur',whey:'Proteinpulver Whey',proteinpulver:'Proteinpulver Whey',proteinshake:'Proteinpulver Whey',linsen:'Linsen, gekocht',erbsen:'Erbsen, gekocht',mais:'Mais, Dose',kichererbsen:'Kichererbsen, Dose',kidneybohnen:'Kidneybohnen, Dose',datteln:'Datteln, getrocknet',emmentaler:'Emmentaler',sahne:'Sahne 30 %',kloss:'Kloß, gekocht',knodel:'Kloß, gekocht',energy:'Energydrink',latte:'Latte macchiato',brotaufstrich:'Frischkäse'};
const NUMW={ein:1,eine:1,einen:1,einem:1,einer:1,eines:1,ne:1,nen:1,zwei:2,drei:3,vier:4,funf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwolf:12,halb:.5,halbe:.5,halber:.5,halbes:.5,halben:.5,anderthalb:1.5,eineinhalb:1.5,zweieinhalb:2.5};
const UNITW={scheibe:'Scheibe',scheiben:'Scheibe',stuck:'Stück',stucke:'Stück',stucken:'Stück',glas:'Glas',glaser:'Glas',tasse:'Tasse',tassen:'Tasse',dose:'Dose',dosen:'Dose',flasche:'Flasche',flaschen:'Flasche',el:'EL',essloffel:'EL',tl:'TL',teeloffel:'TL',portion:'Portion',portionen:'Portion',teller:'Portion',becher:'Becher',handvoll:'Handvoll',kugel:'Kugel',kugeln:'Kugel',riegel:'Riegel',tafel:'Tafel',tafeln:'Tafel',packung:'Packung',tute:'Tüte',schale:'Schale',filet:'Filet',filets:'Filet',messloffel:'Messlöffel',schuss:'Schuss'};
const SIZEW={klein:0,kleine:0,kleiner:0,kleines:0,kleinen:0,s:0,mittel:1,mittlere:1,mittlerer:1,mittelgrosser:1,normal:1,normale:1,m:1,gross:2,grosse:2,grosser:2,grosses:2,grossen:2,l:2,xl:3,riesig:3,riesiger:3,riesige:3};
const FILL=new Set(['ich','hab','habe','hatte','gegessen','getrunken','heute','morgens','mittags','abends','noch','dazu','auch','zum','zur','fruhstuck','mittagessen','abendessen','von','vom','der','die','das','den','dem','etwas','bitte','gabs','gab','es','dann','und','frisch','frische','frischer','frisches','gekocht','gekochte','gekochten','gekochtes','gekochter']);
const GEN={Glas:200,Tasse:200,EL:15,TL:5,Handvoll:30,Becher:150,Flasche:500,Schuss:20,Teller:300};
const words=s=>norm(s).replace(/[^a-z0-9%./\s-]/g,' ').replace(/-/g,' ').split(/\s+/).filter(Boolean);
const stem=w=>w.length<4?w:w==='eier'||w==='eiern'?'ei':w.replace(/(ern|en|er|es|n|e|s)$/,'');
const keyOf=s=>words(s).map(stem).sort().join(' ');
let KEYS=null;
function foodKeys(){ // Name -> Lebensmittel, eigene zuerst
  if(!KEYS){KEYS=new Map;const put=(k,f)=>{if(k&&!KEYS.has(k))KEYS.set(k,f)};for(const[a,n]of Object.entries(ALIAS))put(keyOf(a),FOOD[n]||FOODS.find(f=>f.n===n));for(const f of FOODS)put(keyOf(f.n),f);const b={};for(const f of FOODS){const k=keyOf(f.n.split(',')[0]);(b[k]??=[]).push(f)}for(const k in b)if(b[k].length===1)put(k,b[k][0])}
  const own=new Map;for(const f of[...S.own,...S.fav,...S.recent])if(!/^[gqrbmz]/.test(f.id)&&!own.has(keyOf(f.n)))own.set(keyOf(f.n),f);return{get:k=>own.get(k)||KEYS.get(k)};
}
function parsePart(txt,K){
  let n=null,u='',z=null,g=null,rest=[];
  const w=words(txt.replace(/½/g,' 1/2 ').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d)\s*[x×]\s/gi,'$1 ').replace(/(\d)([a-zäöü])/gi,'$1 $2'));
  if(w.includes('ohne'))return null;
  for(let i=0;i<w.length;i++){const x=w[i],q=/^(\d+)\/(\d+)$/.exec(x),v=q?q[1]/q[2]:/^\d+(\.\d+)?$/.test(x)?+x:null;
    if(v!==null){if(rest.length||g!==null)return null;const e=w[i+1],f={g:1,gramm:1,gr:1,ml:1,kg:1000,l:1000,liter:1000,cl:10}[e];if(f){g=v*f;i++}else n=n===null?v:q?n+v:v;continue}
    if(!rest.length&&x in NUMW){n=n===null||NUMW[x]!==1&&n===1?NUMW[x]:n*NUMW[x];continue}
    if(x in UNITW&&!(u)){u=UNITW[x];continue}
    if(x in SIZEW){z=SIZEW[x];continue}
    if(FILL.has(x))continue;rest.push(x)}
  if(!rest.length&&u){rest=[u.toLowerCase()];u=''}
  const f=rest.length&&K.get(rest.map(stem).sort().join(' '));if(!f||n===0||n>99)return null;
  if(g!==null)return g>0&&g<=5000?{src:f,g,amt:{i:-1,s:1,n:g}}:null;
  let src=f,U=units(f),i=0;
  if(u){i=U.findIndex(x=>x[0]===u);if(i<0&&u==='Stück'){i=U.findIndex(x=>x[0]==='Achtel');if(i<0)i=0}
    if(i<0&&u==='Portion')i=0;if(i<0){if(!GEN[u]||f.nog)return null;src={...f,units:[...U,[u,GEN[u]]]};i=U.length}}
  const Z=sizes(src,i),big=Z.length===3,a={i,s:z===null?1:big?Math.min(z,2):z,n:n??(u?1:startAmt(f).n)};
  if(z!==null&&!Z.length)return null;
  return{src,amt:a,g:amtG(src,a),free:n===null&&!u};
}
function parse(text){
  const K=foodKeys(),out=[],miss=[];
  const go=(t,re)=>{t=t.trim();if(!t)return;const p=parsePart(t,K);if(p)return out.push(p);
    for(const r of re){const s=t.split(r).filter(x=>x.trim());if(s.length>1)return s.forEach(x=>go(x,re))}
    if(words(t).some(x=>!FILL.has(x)))miss.push(t)};
  const w=text.slice(0,300);const no=/\bohne\s+(?:\S+)/gi;(w.match(no)||[]).forEach(x=>miss.push(x));
  w.replace(no,' ').split(/\n|;|\+|&|,(?!\d)|\.(?!\d)/).forEach(t=>go(t,[/\s+und\s+/i,/\s+(?:mit|dazu|sowie|plus|auf|drauf|aus)\s+/i]));
  const r=out.find(x=>x.src.n==='Rührei'),e=out.findIndex(x=>x.src.n==='Ei'); // „Rührei aus 3 Eiern“ nicht doppelt zählen
  if(r&&e>=0){r.amt={i:0,s:1,n:out[e].amt.n};r.g=amtG(r.src,r.amt);out.splice(e,1)}
  // Belag ohne Mengenangabe gilt pro Scheibe oder Brötchen
  for(let i=1;i<out.length;i++){const b=out.find((x,j)=>j<i&&/brot|brötchen|toast/i.test(x.src.n)&&x.amt.n>1&&x.amt.i>=0),x=out[i];if(b&&x.free&&x.amt.i>=0&&/butter|creme|honig|marmelade|käse|gouda|emmentaler|salami|schinken|aufschnitt|hummus|geräuchert/i.test(x.src.n)){x.amt.n*=b.amt.n;x.g=amtG(x.src,x.amt)}}
  return{out,miss};
}
const mealNow=()=>{const h=new Date().getHours()+new Date().getMinutes()/60;return h<4?3:h<11?0:h<15?1:h<17.5?3:h<22?2:3};
let sayTxt='';
const sayBox=()=>`<form class="say" id="sayF"><label for="say">Was hast du gegessen oder trainiert?</label><div class="row"><div class="grow"><input id="say" value="${esc(sayTxt)}" placeholder="1 Toast mit 3 Eiern" maxlength="300" enterkeyhint="go" autocomplete="off"></div><button class="btn y" style="width:auto">Rechnen</button></div></form>`;
function say(text,m){
  text=text.trim();if(!text)return;meal=m??mealNow();const T=takeSport(text);sayTxt='';if($('#say'))$('#say').value='';let did='';
  if(T.sport.length===1&&!T.food||T.sport.some(x=>!x.known)&&!T.food&&T.sport.length===1)return sportSheet(null,{...T.sport[0],min:T.sport[0].min||30});
  if(T.sport.length){const l=T.sport.map(x=>mkSport(x.a,x.i,x.min||30));did=l.map(x=>`${x.n}, ${num(x.min)} min, +${num(x.kcal)} kcal`).join(' und ');change('Eingetragen: '+did,()=>{const d=edit(cur);d.sport=[...d.sport,...l]});if(!T.food)return;did=`Sport ist schon eingetragen: ${did}. `;text=T.food}
  const{out,miss}=parse(text);
  if(!miss.length&&out.length){aiItems=out;return result(did+'Gerechnet mit Durchschnittswerten.',false)}
  if(gem.key&&adult()&&!window.PREVIEW)return estimate(null,text);
  if(out.length){aiItems=out;return result(did+`Nicht erkannt: ${miss.join(', ')}. ${gem.key?'':'Mit der Foto-KI im Profil versteht die App auch solche Angaben.'}`,false)}
  open('Das kenne ich noch nicht',`<p>„${esc(text)}“ konnte die App nicht zuordnen.${gem.key?'':' Mit Gemini versteht sie auch ausgefallene Gerichte.'}</p>${gem.key?'':'<button class="btn" data-a="gemSet" style="margin-top:14px">Gemini einrichten</button>'}<button class="btn s" data-a="add" data-v="${meal}" style="margin-top:10px">Lebensmittel suchen</button><button class="btn s" data-a="quick" style="margin-top:10px">Nur Kalorien eintragen</button>`);
}
const sentence=q=>/\d|½|\s(mit|und|auf)\s|[,+]/i.test(q)||words(q).some(w=>w in NUMW||w in UNITW);
Object.assign(EXTRA,{sayQ(){say($('#q').value,meal)}});
document.addEventListener('submit',e=>{if(e.target.id==='sayF'){e.preventDefault();document.activeElement?.blur();say($('#say').value)}});
document.addEventListener('input',e=>{if(e.target.id==='say')sayTxt=e.target.value});
