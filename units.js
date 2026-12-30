'use strict';
// Mengen in Stück, Scheiben, Gläsern usw. Gewichte sind übliche Durchschnittswerte des essbaren Teils.
const MORE=`Franzbrötchen|390|6.5|50|18|90|1 Stück
Zimtschnecke|370|6.5|52|15|100|1 Stück
Schokocroissant|430|7.5|47|23.5|75|1 Stück
Rosinenschnecke|340|6|52|12|110|1 Stück
Muffin, Schoko|410|5.5|51|20.5|90|1 Stück
Donut, glasiert|410|5|50|21|60|1 Stück
Brownie|430|5|53|22|60|1 Stück
Waffel|320|7|40|14.5|75|1 Stück
Pfannkuchen|205|7|25|8.5|90|1 Stück
Laugenstange|285|9|53|4|85|1 Stück
Käsebrötchen|290|12.5|42|7.5|90|1 Stück
Brötchen mit Käse|290|12.5|33|12|110|1 Stück
Brötchen mit Salami|310|11.5|34|14|110|1 Stück
Brötchen mit Butter und Marmelade|300|6|50|8|95|1 Stück
Käsebrot|270|13|26|12.5|80|1 Stück
Simit|310|10|52|7|110|1 Stück
Börek mit Käse|290|9.5|27|16|150|1 Stück
Pide mit Käse|255|11.5|31|9.5|300|1 Stück
Baklava|430|6.5|46|24.5|40|1 Stück
Köfte|230|17|7|15|50|1 Stück
Chicken Nuggets|250|15|16|14|18|1 Stück
Chicken Wings|250|21|4|17|40|1 Stück
Frikadelle|225|16|9|14|100|1 Stück
Weißwurst|270|12|1|24.5|70|1 Stück
Leberkäse|275|12.5|2|24|120|1 Scheibe
Maultasche|190|8|22|7.5|70|1 Stück
Gyoza|185|7|24|6.5|20|1 Stück
Frühlingsrolle|215|5|26|10|60|1 Stück
Kroketten|205|3.5|28|8.5|20|1 Stück
Kartoffelpuffer|230|3|27|12|70|1 Stück
Kloß, gekocht|110|2|24|0.4|100|1 Stück
Hotdog|260|9.5|24|14|150|1 Stück
Doppelburger|255|14.5|19|14|215|1 Stück
Schokoriegel|485|5|61|24|50|1 Riegel
Praline|520|5.5|50|33|12|1 Stück
Keks mit Schokostücken|490|5.5|63|23.5|15|1 Stück
Reiswaffel|385|8|82|2.8|8|1 Stück
Eis am Stiel mit Schokolade|300|3.5|28|19|80|1 Stück
Müsliriegel|410|7|64|13.5|25|1 Riegel
Pfirsich|42|0.9|9|0.2|125|1 Stück
Nektarine|44|1.1|9|0.3|125|1 Stück
Pflaume|47|0.6|10.2|0.2|35|1 Stück
Aprikose|44|0.9|9|0.2|45|1 Stück
Grapefruit|42|0.7|8.5|0.2|200|1 Stück
Kirschen|62|1|13.5|0.3|8|10 Stück
Oliven, grün|145|1|1.5|15|4|5 Stück
Radieschen|15|1|2.3|0.1|10|5 Stück
Maiskolben|90|3.3|16|1.3|150|1 Stück
Ayran|36|1.8|2.7|2|250|1 Glas
Eistee|28|0|7|0|330|1 Dose
Limonade|40|0|10|0|330|1 Dose
Tee, ungesüßt|1|0|0.2|0|200|1 Tasse
Latte macchiato|46|2.5|3.8|2.4|250|1 Glas
Espresso|2|0.1|0.3|0|30|1 Tasse
Kakao|75|3.4|10.5|2.2|200|1 Tasse`.split('\n').forEach((l,i)=>{const [n,k,p,c,f,g,u]=l.split('|'),q=parseInt(u)||1;FOODS.push({id:'m'+i,n,k:+k,p:+p,c:+c,f:+f,g:+g*q,u})});

// Einheiten: [Name, Gramm pro 1]. Die erste ist voreingestellt.
const UNITS={
'Ei':[['Stück',51]],'Rührei':[['Ei',60],['Portion',120]],'Avocado':[['Stück',160]],'Gurke':[['Stück',350],['Scheibe',7]],'Wassermelone':[['Scheibe',250]],'Weintrauben':[['Handvoll',75],['Portion',150]],
'Erdbeeren':[['Stück',15],['Schale',250]],'Heidelbeeren':[['Handvoll',50],['Schale',125]],'Himbeeren':[['Handvoll',50],['Schale',125]],'Datteln, getrocknet':[['Stück',8]],'Ananas':[['Scheibe',80],['Portion',125]],
'Kartoffeln, gekocht':[['Stück',80],['Portion',250]],'Süßkartoffel, gekocht':[['Stück',200]],'Champignons':[['Stück',20],['Portion',100]],'Pommes frites':[['Portion',130]],
'Kidneybohnen, Dose':[['Dose',240],['EL',25]],'Kichererbsen, Dose':[['Dose',240],['EL',25]],'Mais, Dose':[['Dose',140],['EL',20]],
'Reis, gekocht':[['Portion',180],['EL',25]],'Nudeln, gekocht':[['Portion',220]],'Haferflocken':[['Portion',50],['EL',10]],'Müsli mit Früchten':[['Portion',60],['EL',12]],'Cornflakes':[['Portion',40]],
'Magerquark':[['Becher',500],['Portion',250],['EL',30]],'Skyr natur':[['Portion',150],['Becher',450],['EL',30]],'Griechischer Joghurt 10 %':[['Portion',150],['EL',30]],'Naturjoghurt 1,5 %':[['Becher',150],['EL',30]],'Naturjoghurt 3,5 %':[['Becher',150],['EL',30]],
'Frischkäse':[['Portion',25],['EL',25],['TL',10]],'Butter':[['TL',5],['Portion',10],['EL',12]],'Margarine':[['TL',5],['Portion',10],['EL',12]],'Sahne 30 %':[['EL',15],['Becher',200]],'Parmesan':[['EL',10]],'Feta':[['Portion',50],['Packung',200]],
'Olivenöl':[['EL',10],['TL',4]],'Rapsöl':[['EL',10],['TL',4]],'Honig':[['TL',8],['EL',20]],'Marmelade':[['TL',10],['EL',20]],'Nuss-Nougat-Creme':[['TL',10],['EL',20]],'Erdnussbutter':[['TL',10],['EL',20]],'Mayonnaise':[['EL',15],['TL',6]],'Ketchup':[['EL',15]],'Pesto':[['EL',15]],'Hummus':[['EL',25]],'Zucker':[['TL',5],['EL',12]],
'Milch 1,5 %':[['Glas',200],['Schuss',30]],'Milch 3,5 %':[['Glas',200],['Schuss',30]],'Haferdrink':[['Glas',200],['Schuss',30]],
'Salami':[['Scheibe',10]],'Hähnchenbrust, gebraten':[['Stück',150]],'Hähnchenbrust, roh':[['Stück',170]],'Fischstäbchen':[['Stück',30]],'Falafel':[['Stück',24]],'Garnelen':[['Stück',10],['Portion',125]],'Tofu natur':[['Block',200]],'Sushi, gemischt':[['Stück',28],['Portion',250]],
'Pizza Margherita':[['Pizza',350],['Achtel',44]],'Pizza Salami':[['Pizza',350],['Achtel',44]],'Milchschokolade':[['Stück',5],['Riegel',17],['Tafel',100]],'Zartbitterschokolade 70 %':[['Stück',5],['Riegel',17],['Tafel',100]],'Butterkeks':[['Stück',5]],'Gummibärchen':[['Handvoll',25],['Tüte',175]],'Kartoffelchips':[['Handvoll',25],['Tüte',175]],'Salzstangen':[['Handvoll',30]],
'Cola':[['Glas',250],['Dose',330],['Flasche',500]],'Cola Zero':[['Glas',250],['Dose',330],['Flasche',500]],'Limonade':[['Glas',250],['Dose',330],['Flasche',500]],'Eistee':[['Glas',250],['Dose',330],['Flasche',500]],'Apfelschorle':[['Glas',250],['Flasche',500]],'Orangensaft':[['Glas',200]],'Energydrink':[['Dose',250],['Große Dose',500]],
'Bier':[['Flasche',500],['Kleine Flasche',330],['Glas 0,3 l',300]],'Bier, alkoholfrei':[['Flasche',500],['Kleine Flasche',330]],'Rotwein':[['Glas',200],['Kleines Glas',100]],'Ayran':[['Becher',250]]};
// Eigene Gewichte für S, M, L, XL
const SIZES={'Apfel':[110,150,200,250],'Banane':[90,120,145,170],'Birne':[120,160,200,240],'Orange':[110,150,200,250],'Ei':[43,51,60,67],'Tomate':[50,80,120,170],'Karotte':[50,80,110,140],'Zwiebel':[50,80,120,170],'Avocado':[110,160,200,240],'Kartoffeln, gekocht':[50,80,120,170],'Pommes frites':[80,130,170,220],'Döner Kebab':[280,380,450,550],'Franzbrötchen':[65,90,115,140],'Pizza':[250,350,450,600]};
const FIXED=new Set(['Fischstäbchen','Butterkeks','Datteln, getrocknet','Milchschokolade','Zartbitterschokolade 70 %','Chicken Nuggets','Gyoza','Reiswaffel','Praline','Oliven, grün','Kirschen','Kroketten','Falafel','Sushi, gemischt','Garnelen','Wiener Würstchen','Erdbeeren']);
const PLURAL={Scheibe:'Scheiben',Dose:'Dosen','Große Dose':'Große Dosen',Tasse:'Tassen',Kugel:'Kugeln',Glas:'Gläser','Kleines Glas':'Kleine Gläser',Portion:'Portionen',Flasche:'Flaschen','Kleine Flasche':'Kleine Flaschen',Packung:'Packungen',Tafel:'Tafeln',Schale:'Schalen',Tüte:'Tüten',Filet:'Filets',Steak:'Steaks',Ei:'Eier',Pizza:'Pizzen',Block:'Blöcke'};
function units(f){
  if(Array.isArray(f.units)&&f.units.length)return f.units;if(/^[bm]\d/.test(f.id)&&UNITS[f.n])return UNITS[f.n];
  const m=/^(\d+(?:\/\d+)?)\s+(.+)$/.exec(f.u||'');if(m){const[a,b]=m[1].split('/');return[[m[2]==='Stück M'?'Stück':m[2],f.g/(a/(b||1))]]}
  return f.g===100?[['100 g',100]]:[['Portion',f.g]];
}
function sizes(f,i=0){ // [Kürzel, Gramm]
  const[l,g]=units(f)[i];if(f.nog||(i===0&&FIXED.has(f.n)))return[];const own=i===0&&(SIZES[f.n]||l==='Pizza'&&SIZES.Pizza),x=a=>a.map(([n,k])=>[n,Math.round(g*k)]);
  if(own)return['S','M','L','XL'].map((n,j)=>[n,own[j]]);
  if(l==='Stück'||l==='Filet'||l==='Steak')return x([['S',.75],['M',1],['L',1.3],['XL',1.6]]);
  if(l==='Portion'||l==='Teller')return x([['Klein',.7],['Normal',1],['Groß',1.4]]);
  if(l==='Scheibe'&&g>=20)return x([['Dünn',.7],['Normal',1],['Dick',1.4]]);
  if(l==='Glas'||l==='Tasse')return x([['Klein',.75],['Normal',1],['Groß',1.5]]);return[];
}
const cnt=n=>{const w=Math.floor(n+.001),r=n-w,h=Math.abs(r-.5)<.01?'½':Math.abs(r-.25)<.01?'¼':Math.abs(r-.75)<.01?'¾':'';return h||Math.abs(r)<.01?(w||!h?num(w):'')+h:num(n,1)};
const unitGrams=(f,a)=>{const z=sizes(f,a.i);return a.i<0?1:z.length?z[a.s]?.[1]??units(f)[a.i][1]:units(f)[a.i][1]};
const amtG=(f,a)=>a.i<0?a.n:a.n*unitGrams(f,a);
const startAmt=f=>{const m=/^(\d+)/.exec(f.u||''),l=units(f)[0][0];return{i:0,s:1,n:/^[bm]\d/.test(f.id)&&(UNITS[f.n]||/^m/.test(f.id)&&!/^[^1]|^1\d/.test(f.u))?({'Chicken Nuggets':6,'Chicken Wings':5,'Köfte':3,'Gyoza':6,'Kroketten':6,'Frühlingsrolle':2,'Salami':2,'Fischstäbchen':5,'Falafel':5,'Garnelen':10,'Sushi, gemischt':8,'Datteln, getrocknet':3,'Milchschokolade':4,'Zartbitterschokolade 70 %':4,'Butterkeks':3,'Erdbeeren':8,'Kartoffeln, gekocht':3,'Rührei':2,'Avocado':.5,'Magerquark':.5,'Kidneybohnen, Dose':.5,'Kichererbsen, Dose':.5,'Gurke':.5,'Champignons':5,'Tofu natur':1}[f.n]||1):m&&!/\//.test(f.u)&&l!=='100 g'?+m[1]:/^1\/2/.test(f.u||'')?.5:1}};
function guessAmt(f,g){const l=units(f)[0],z=sizes(f,0),u=z.length?z[1][1]:l[1],n=Math.round(g/u*4)/4;return n>0&&Math.abs(n*u-g)<=Math.max(.6,g*.02)?{i:0,s:1,n}:{i:-1,s:1,n:g}}
const amtOf=e=>e.amt&&(e.amt.i<0||units(e.src)[e.amt.i])?e.amt:guessAmt(e.src,e.g);
function amtText(f,a,g=false){
  if(a.i<0)return num(a.n)+' g';const l=units(f)[a.i][0],z=sizes(f,a.i)[a.s],s=z&&!['M','Normal'].includes(z[0])?', '+(z[0].length>2?z[0].toLowerCase():z[0]):'';
  if(l==='100 g')return num(a.n*100)+' g';return `${cnt(a.n)} ${a.n>1?PLURAL[l]||l:l}${s}${g&&!f.nog?`, ca. ${num(amtG(f,a))} g`:''}`;
}
// Zutaten und Einkauf: Stückzahl, wenn sie ungefähr aufgeht
function ingText(n,g){const f=FOODS.find(x=>x.n===n);if(!f)return num(g)+' g';const u=units(f).filter(u=>/^(Stück|Scheibe|EL|TL|Dose|Becher|Glas|Handvoll|Packung|Filet|Block|Portion)$/.test(u[0])&&(u[0]!=='Portion'||units(f).length===1)&&Math.abs(Math.round(g/u[1]*2)/2*u[1]-g)<=g*.17&&g/u[1]<13).sort((a,b)=>(Math.round(g/a[1]*2)%2)-(Math.round(g/b[1]*2)%2))[0];if(!u)return num(g)+' g';const c=Math.round(g/u[1]*2)/2;return `${cnt(c)} ${c>1?PLURAL[u[0]]||u[0]:u[0]} (${num(g)} g)`}

/* ---------- Mengenauswahl ---------- */
let amt={i:0,s:1,n:1};
function portion(f,g,m=meal,a){
  pick=f;meal=m;const last=!entry&&!g&&S.last[f.id];amt={...(a||(g?guessAmt(f,g):last&&(last.i<0||units(f)[last.i])?last:startAmt(f)))};
  open(esc(f.n),`${f.b?`<p class="dim">${esc(f.b)}</p>`:''}<div class="big" id="pk"></div><p id="pm" class="dim"></p><div id="pa"></div>${select('pmeal','Mahlzeit',MEALS.map((x,i)=>[i,x]),m)}<button class="btn" data-a="saveFood" style="margin-top:18px">${entry?'Änderung speichern':'Hinzufügen'}</button><button class="btn s" id="favB" data-a="fav" style="margin-top:10px">${S.fav.some(x=>x.id===f.id)?'Favorit entfernen':'Als Favorit merken'}</button>${entry?'<button class="btn s" data-a="delEntry" style="margin-top:10px">Eintrag löschen</button>':''}`);
  amtUI();
}
function amtUI(){
  const f=pick,U=units(f),z=amt.i<0?[]:sizes(f,amt.i),l=amt.i<0?'':U[amt.i][0];
  const tabs=[...U.map((u,i)=>[i,u[0]]),...(f.nog?[]:[[-1,'Gramm']])];
  $('#pa').innerHTML=`${amt.i<0?field('pg','Menge in Gramm oder ml',num(amt.n)):`<div class="stepper">${ib('amtN','minus','Weniger','data-v="-1"')}<div><b id="pn">${cnt(amt.n)}</b><span>${esc(l==='100 g'?'× 100 g':amt.n>1?PLURAL[l]||l:l)}</span></div>${ib('amtN','plus','Mehr','data-v="1"')}</div>`}
  ${z.length?`<div class="sz" role="group" aria-label="Größe">${z.map(([n,g],i)=>`<button data-a="amtS" data-v="${i}" aria-pressed="${i===amt.s}"><b>${n}</b><small>ca. ${num(g)} g</small></button>`).join('')}</div>`:amt.i>=0&&!f.nog&&l!=='100 g'?`<p class="dim" style="text-align:center">1 ${esc(l)} wiegt etwa ${num(U[amt.i][1])} g</p>`:''}
  ${tabs.length>1?`<div class="chips" style="margin-top:12px">${tabs.map(([i,n])=>`<button class="chip ${i===amt.i?'on':''}" data-a="amtU" data-v="${i}">${esc(n)}</button>`).join('')}</div>`:''}`;calc();
}
const grams=()=>amtG(pick,amt);
function calc(){const g=grams()/100,f=pick;$('#pk').textContent=num(f.k*g)+' kcal';$('#pm').textContent=f.p||f.c||f.f?`${num(f.p*g,1)} g Eiweiß, ${num(f.c*g,1)} g Kohlenhydrate, ${num(f.f*g,1)} g Fett`:''}
document.addEventListener('input',e=>{if(e.target.id==='pg'){amt.n=clamp(val(e.target.value.replace(/\.(?=\d{3}\b)/g,''))||0,0,5000);calc()}});
Object.assign(EXTRA,{
  amtN(v){const up=+v>0,n=amt.n;amt.n=up?(n<1?n+.5:Math.floor(n)+1):(n<=.5?.25:n<=1?.5:Math.ceil(n)-1);amt.n=clamp(amt.n,.25,99);amtUI()},
  amtS(v){amt.s=+v;amtUI()},
  amtU(v){const g=Math.round(grams());amt=+v<0?{i:-1,s:1,n:g}:{i:+v,s:1,n:1};amtUI()}
});
