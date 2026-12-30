// Name|kcal|Eiweiß|Kohlenhydrate|Fett je 100 g|übliche Portion in g|Bezeichnung der Portion
// Gerundete Durchschnittswerte. Produkte weichen ab, dafür gibt es Barcode-Scan und Online-Suche.
const FOODS = `Apfel|52|0.3|12|0.2|150|1 Stück
Banane|93|1.1|21|0.3|120|1 Stück
Birne|57|0.4|13|0.1|160|1 Stück
Orange|47|0.9|9.5|0.1|150|1 Stück
Mandarine|50|0.7|11|0.2|70|1 Stück
Erdbeeren|33|0.7|6|0.4|150|1 Schale
Heidelbeeren|46|0.7|9|0.4|125|1 Schale
Himbeeren|43|1.2|6|0.4|125|1 Schale
Weintrauben|69|0.6|16|0.2|150|1 Portion
Kiwi|61|1.1|12|0.6|75|1 Stück
Ananas|52|0.5|12|0.1|125|1 Portion
Mango|62|0.7|14|0.4|200|1 Stück
Wassermelone|34|0.6|7.5|0.2|250|1 Stück
Avocado|160|2|2|15|100|1/2 Stück
Datteln, getrocknet|282|2.5|68|0.4|30|3 Stück
Rosinen|299|3.1|72|0.5|25|1 Handvoll
Tomate|18|0.9|3|0.2|80|1 Stück
Gurke|14|0.7|2.2|0.1|150|1/2 Stück
Paprika, rot|35|1|6|0.4|160|1 Stück
Karotte|38|0.9|7|0.2|80|1 Stück
Brokkoli|34|2.8|4|0.4|200|1 Portion
Blumenkohl|25|1.9|3.5|0.3|200|1 Portion
Zucchini|19|1.4|2.4|0.3|200|1 Stück
Spinat|22|2.8|1.2|0.4|150|1 Portion
Kopfsalat|14|1.3|1.5|0.2|80|1 Portion
Zwiebel|38|1.2|7.5|0.1|80|1 Stück
Champignons|22|3|1.5|0.3|100|1 Portion
Mais, Dose|85|2.9|15|1.3|100|1 Portion
Erbsen, gekocht|80|5.4|11|0.5|100|1 Portion
Kidneybohnen, Dose|105|7.5|14.5|0.6|120|1/2 Dose
Kichererbsen, Dose|125|7|17|2.3|120|1/2 Dose
Linsen, gekocht|116|9|17|0.4|150|1 Portion
Rote Bete, gekocht|43|1.6|8.5|0.1|125|1 Portion
Kartoffeln, gekocht|74|2|15.5|0.1|250|1 Portion
Süßkartoffel, gekocht|86|1.6|18.5|0.1|250|1 Portion
Pommes frites|290|3.5|36|14|150|1 Portion
Bratkartoffeln|145|2.5|18|6.5|250|1 Portion
Kartoffelpüree|95|2|13|3.6|250|1 Portion
Reis, gekocht|130|2.7|28|0.3|180|1 Portion
Reis, roh|350|7|78|0.7|70|1 Portion
Nudeln, gekocht|150|5.3|29.5|0.9|220|1 Portion
Nudeln, roh|355|12.5|71|1.5|100|1 Portion
Vollkornnudeln, gekocht|140|5.8|25|1.2|220|1 Portion
Couscous, gekocht|125|4|24|0.4|180|1 Portion
Bulgur, gekocht|95|3.2|18|0.3|180|1 Portion
Quinoa, gekocht|120|4.4|20|1.9|180|1 Portion
Haferflocken|370|13.5|59|7|50|1 Portion
Müsli mit Früchten|360|9|64|6|60|1 Portion
Cornflakes|375|7.5|84|0.9|40|1 Portion
Brötchen, hell|270|9|54|1.5|60|1 Stück
Vollkornbrötchen|235|9|42|2|65|1 Stück
Vollkornbrot|205|7|38|1.5|50|1 Scheibe
Mischbrot|225|6.5|45|1.2|50|1 Scheibe
Toastbrot|260|8|48|3.5|25|1 Scheibe
Laugenbrezel|280|8.5|52|4|85|1 Stück
Croissant|410|8|44|22|60|1 Stück
Tortilla-Wrap|300|8|50|7|60|1 Stück
Fladenbrot|255|8.5|50|1.5|100|1 Viertel
Knäckebrot|340|10|66|1.5|12|1 Scheibe
Ei|140|12.5|0.7|10|58|1 Stück M
Rührei|165|11|1.2|13|120|2 Eier
Milch 1,5 %|47|3.4|4.8|1.5|200|1 Glas
Milch 3,5 %|64|3.3|4.7|3.5|200|1 Glas
Haferdrink|46|0.8|7.5|1.4|200|1 Glas
Sojadrink, ungesüßt|33|3.3|0.4|1.9|200|1 Glas
Naturjoghurt 1,5 %|50|4|5|1.5|150|1 Becher
Naturjoghurt 3,5 %|66|3.8|4.7|3.6|150|1 Becher
Griechischer Joghurt 10 %|125|5.5|4|10|150|1 Portion
Skyr natur|63|11|4|0.2|150|1 Portion
Magerquark|67|12|4|0.2|250|1/2 Becher
Hüttenkäse|98|12.5|2.5|4.2|200|1 Becher
Frischkäse|250|5.5|3.5|24|25|1 Portion
Gouda|355|24|0|29|30|1 Scheibe
Emmentaler|380|28|0|30|30|1 Scheibe
Mozzarella|245|18|1|19|125|1 Kugel
Feta|265|16|1|22|50|1 Portion
Parmesan|395|35|0|28|15|1 EL
Butter|740|0.7|0.6|82|10|1 Portion
Margarine|710|0.2|0.4|80|10|1 Portion
Sahne 30 %|290|2.4|3.3|30|30|2 EL
Hähnchenbrust, gebraten|155|30|0|3.7|150|1 Portion
Hähnchenbrust, roh|106|23.5|0|1.3|150|1 Portion
Putenbrust, roh|107|24|0|1|150|1 Portion
Hackfleisch gemischt, roh|245|18|0|19|125|1 Portion
Rinderhackfleisch, roh|215|20|0|15|125|1 Portion
Rindersteak, gebraten|190|29|0|8|200|1 Steak
Schweineschnitzel, paniert|230|18|14|11.5|180|1 Stück
Salami|385|20|1|33|20|2 Scheiben
Kochschinken|115|20|1|3.5|30|1 Scheibe
Putenbrust-Aufschnitt|105|21|1.2|1.7|20|1 Scheibe
Bratwurst|290|13|1.5|26|130|1 Stück
Wiener Würstchen|280|13|0.8|25|50|1 Stück
Lachs, gebraten|215|23|0|13.5|150|1 Filet
Lachs, geräuchert|180|22|0.5|10|50|1 Portion
Thunfisch in Wasser|108|25|0|0.9|130|1 Dose
Seelachsfilet|78|17.5|0|0.8|150|1 Filet
Fischstäbchen|205|13|19|8.5|150|5 Stück
Garnelen|85|19|0.5|0.8|125|1 Portion
Tofu natur|130|14|1.5|7.5|150|1 Portion
Falafel|270|10|25|13|120|5 Stück
Hummus|270|7|12|20|50|1 Portion
Döner Kebab|215|11.5|20|10|380|1 Stück
Dürüm|220|11|22|9.5|380|1 Stück
Lahmacun|215|9|29|7|200|1 Stück
Pizza Margherita|245|10|32|8.5|350|1 Stück
Pizza Salami|265|11|30|11|350|1 Stück
Hamburger|250|13|28|9.5|110|1 Stück
Cheeseburger|263|14|27|11|118|1 Stück
Currywurst|240|10|9|18.5|250|1 Portion
Lasagne|150|8|12.5|7.5|350|1 Portion
Spaghetti Bolognese|140|7|16.5|5|400|1 Portion
Chili con Carne|105|8|7.5|4.5|350|1 Portion
Sushi, gemischt|150|5.5|26|2.5|250|1 Portion
Linsensuppe|75|4.5|9.5|1.8|350|1 Teller
Olivenöl|884|0|0|100|10|1 EL
Rapsöl|884|0|0|100|10|1 EL
Mayonnaise|720|1.2|2|78|15|1 EL
Ketchup|105|1.2|24|0.1|15|1 EL
Pesto|450|5|6|45|25|1 Portion
Tomaten, passiert|32|1.5|5|0.2|200|1 Portion
Honig|325|0.4|81|0|20|1 EL
Marmelade|245|0.4|60|0.1|20|1 EL
Nuss-Nougat-Creme|540|6.3|57.5|31|20|1 EL
Erdnussbutter|610|25|13|50|20|1 EL
Zucker|400|0|100|0|5|1 TL
Mandeln|605|24|6|53|25|1 Handvoll
Walnüsse|690|16|7|66|25|1 Handvoll
Cashewkerne|585|19|27|45|25|1 Handvoll
Erdnüsse, geröstet|610|26|11|50|25|1 Handvoll
Milchschokolade|540|7.5|57|31|20|4 Stück
Zartbitterschokolade 70 %|570|8.5|36|42|20|4 Stück
Gummibärchen|343|6.9|77|0.3|25|1 Handvoll
Kartoffelchips|535|6|50|34|30|1 Handvoll
Salzstangen|385|10.5|75|4.5|30|1 Handvoll
Vanilleeis|205|3.5|24|10.5|75|1 Kugel
Käsekuchen|275|7.5|29|14|120|1 Stück
Apfelkuchen|235|3|34|9.5|120|1 Stück
Berliner|330|6.5|44|14|70|1 Stück
Butterkeks|435|8|74|11|15|3 Stück
Proteinpulver Whey|390|78|7|6|30|1 Messlöffel
Proteinriegel|360|33|34|12|50|1 Riegel
Kaffee, schwarz|2|0.1|0.3|0|200|1 Tasse
Cappuccino|38|2|3|2|200|1 Tasse
Cola|42|0|10.6|0|330|1 Dose
Cola Zero|0.3|0|0|0|330|1 Dose
Apfelschorle|26|0.1|6.2|0|250|1 Glas
Orangensaft|43|0.7|9|0.2|200|1 Glas
Energydrink|46|0|11|0|250|1 Dose
Bier|42|0.5|3|0|500|1 Glas
Bier, alkoholfrei|25|0.4|5.3|0|500|1 Glas
Rotwein|83|0.1|2.6|0|200|1 Glas`.split('\n').map((l,i)=>{const [n,k,p,c,f,g,u]=l.split('|');return{id:'b'+i,n,k:+k,p:+p,c:+c,f:+f,g:+g,u}});

// Nährwerte der Rezepte werden aus den Zutaten berechnet (für eine Portion).
const RECIPES=[
{n:'Haferflocken mit Heidelbeeren',m:0,t:8,tags:['Vegetarisch','Schnell'],ing:[['Haferflocken',60],['Milch 1,5 %',200],['Heidelbeeren',125],['Walnüsse',15]],s:['Haferflocken mit Milch aufkochen und 4 Minuten quellen lassen.','Heidelbeeren unterrühren, mit gehackten Walnüssen bestreuen.']},
{n:'Skyr-Bowl mit Banane',m:0,t:5,tags:['Vegetarisch','Schnell','Proteinreich'],ing:[['Skyr natur',250],['Banane',120],['Haferflocken',30],['Erdnussbutter',15]],s:['Skyr glatt rühren und in eine Schale geben.','Banane in Scheiben, Haferflocken und Erdnussbutter darauf verteilen.']},
{n:'Rührei auf Vollkornbrot',m:0,t:10,tags:['Vegetarisch','Schnell','Proteinreich'],ing:[['Ei',153],['Vollkornbrot',100],['Tomate',80],['Butter',8]],s:['Eier verquirlen, salzen und in Butter bei kleiner Hitze stocken lassen.','Auf das Brot geben, Tomate dazu schneiden.']},
{n:'Hähnchen-Reis-Pfanne',m:1,t:25,tags:['Proteinreich'],ing:[['Hähnchenbrust, roh',180],['Reis, roh',70],['Paprika, rot',150],['Brokkoli',150],['Rapsöl',10]],s:['Reis kochen.','Hähnchen würfeln, im Öl rundum braten, bis es innen nicht mehr rosa ist.','Gemüse zugeben, 6 Minuten braten, Reis unterheben, mit Sojasauce würzen.']},
{n:'Linsen-Bolognese',m:1,t:25,tags:['Vegan','Proteinreich'],ing:[['Nudeln, roh',80],['Linsen, gekocht',150],['Tomaten, passiert',200],['Karotte',80],['Zwiebel',50],['Olivenöl',8]],s:['Zwiebel und Karotte fein würfeln, im Öl anschwitzen.','Tomaten und Linsen zugeben, 12 Minuten köcheln.','Nudeln kochen und mit der Sauce mischen.']},
{n:'Kichererbsen-Curry',m:1,t:20,tags:['Vegan'],ing:[['Kichererbsen, Dose',180],['Spinat',150],['Tomaten, passiert',200],['Zwiebel',80],['Reis, roh',60],['Rapsöl',10]],s:['Reis kochen.','Zwiebel im Öl mit Currypulver anschwitzen.','Tomaten und Kichererbsen 8 Minuten köcheln, Spinat zusammenfallen lassen.']},
{n:'Lachs mit Ofengemüse',m:2,t:35,tags:['Low Carb','Proteinreich'],ing:[['Lachs, gebraten',150],['Zucchini',200],['Paprika, rot',160],['Olivenöl',10],['Feta',30]],s:['Gemüse würfeln, mit Öl und Salz 15 Minuten bei 200 °C garen.','Lachs darauflegen, weitere 12 Minuten garen.','Feta darüber bröseln.']},
{n:'Steak mit Pilzen und Salat',m:2,t:20,tags:['Low Carb','Proteinreich'],ing:[['Rindersteak, gebraten',200],['Champignons',160],['Kopfsalat',80],['Tomate',80],['Olivenöl',12]],s:['Steak auf jeder Seite scharf anbraten, 5 Minuten ruhen lassen.','Pilze im Bratfett braten.','Salat und Tomate mit Öl und Essig anmachen.']},
{n:'Rote-Bete-Salat mit Feta',m:2,t:12,tags:['Vegetarisch','Low Carb','Schnell'],ing:[['Rote Bete, gekocht',200],['Feta',75],['Walnüsse',20],['Kopfsalat',60],['Olivenöl',8]],s:['Rote Bete würfeln, auf dem Salat verteilen.','Feta und Walnüsse darüber, mit Öl und Zitronensaft beträufeln.']},
{n:'Thunfisch-Wrap',m:1,t:10,tags:['Schnell','Proteinreich'],ing:[['Tortilla-Wrap',60],['Thunfisch in Wasser',130],['Mais, Dose',50],['Kopfsalat',40],['Naturjoghurt 1,5 %',50]],s:['Thunfisch abtropfen, mit Joghurt und Mais mischen, würzen.','Mit Salat in den Wrap rollen.']},
{n:'Tofu-Gemüse mit Quinoa',m:2,t:25,tags:['Vegan','Proteinreich'],ing:[['Tofu natur',180],['Quinoa, gekocht',180],['Brokkoli',200],['Karotte',80],['Rapsöl',10]],s:['Tofu trocken tupfen, würfeln und im Öl knusprig braten.','Brokkoli und Karotte zugeben, mit einem Schluck Wasser 6 Minuten dünsten.','Mit Quinoa und Sojasauce servieren.']},
{n:'Quark mit Beeren',m:3,t:3,tags:['Vegetarisch','Schnell','Low Carb','Proteinreich'],ing:[['Magerquark',250],['Himbeeren',125],['Mandeln',15]],s:['Quark mit etwas Wasser cremig rühren.','Beeren und gehackte Mandeln darübergeben.']}];

const ARTICLES=[
['Was ein Kaloriendefizit ist','Dein Körper braucht auch in Ruhe Energie. Dazu kommt alles, was du durch Bewegung verbrauchst. Isst du dauerhaft etwas weniger als diese Summe, nimmst du ab. Ein Defizit von 300 bis 500 kcal am Tag lässt sich meist durchhalten. Größere Defizite kosten oft Muskeln, Energie und Laune.'],
['Was Intervallfasten kann und was nicht','Intervallfasten begrenzt die Zeit, in der du isst. Vielen fällt es dadurch leichter, weniger zu essen. In Studien nehmen Menschen damit im Schnitt ähnlich viel ab wie mit normalem Kaloriensparen. Entscheidend ist also, was besser in deinen Alltag passt.'],
['Warum Eiweiß satt macht','Eiweiß sättigt stärker als die gleiche Menge Kalorien aus Zucker oder Fett. Zusammen mit Krafttraining hilft es, Muskeln beim Abnehmen zu erhalten. Gute Quellen sind Hülsenfrüchte, Magerquark, Skyr, Fisch, Eier, Geflügel und Tofu.'],
['Warum die Waage schwankt','Ein bis zwei Kilo Unterschied von Tag zu Tag sind normal. Salz, Kohlenhydrate, Verdauung und Zyklus verändern, wie viel Wasser dein Körper hält. Schau deshalb auf den Trend über mehrere Wochen, nicht auf einen einzelnen Morgen.'],
['Trinken ohne Rechnerei','Rund 1,5 Liter am Tag gelten für gesunde Erwachsene als guter Richtwert, bei Hitze und Sport mehr. Wasser und ungesüßter Tee sind ideal, auch während des Fastens. Heller Urin ist ein einfaches Zeichen, dass es reicht.'],
['Schlaf und Appetit','Nach zu kurzen Nächten haben viele mehr Hunger und mehr Lust auf Süßes. Für die meisten Erwachsenen sind sieben bis neun Stunden passend. Feste Zeiten helfen mehr als Ausschlafen am Wochenende.']];
