"use strict";
// Original recipe collection. Revised compact main-meal portions; quantities are edible weights for one adjustable serving.
// Generic nutrition and German retail price assumptions, not product-specific measurements.
(() => {
const raw = `
oats|Haferflocken|Vorrat|370|13|10|2
muesli|Ungesüßtes Vollkornmüsli|Vorrat|370|11|9|4
rye|Vollkornbrot|Brot & Getreide|225|8|7|4
bun|Vollkornbrötchen|Brot & Getreide|250|9|7|6
wrap|Vollkorn-Wraps|Brot & Getreide|310|9|6|8
pasta|Vollkornnudeln (trocken)|Brot & Getreide|350|13|8|3
rice|Naturreis (trocken)|Brot & Getreide|350|8|4|3
couscous|Vollkorn-Couscous (trocken)|Brot & Getreide|350|12|8|4
bulgur|Bulgur (trocken)|Brot & Getreide|342|12|12|4
quinoa|Quinoa (trocken)|Brot & Getreide|368|14|7|8
potato|Kartoffeln|Obst & Gemüse|77|2|2|2
sweetpotato|Süßkartoffeln|Obst & Gemüse|86|1.6|3|3
milk|Milch (1,5 %)|Milchprodukte & Eier|47|3.4|0|1.3
yogurt|Naturjoghurt (3,5 %)|Milchprodukte & Eier|65|4|0|2.5
skyr|Skyr natur|Milchprodukte & Eier|63|11|0|3.5
quark|Magerquark|Milchprodukte & Eier|67|12|0|3
cottage|Körniger Frischkäse|Milchprodukte & Eier|100|12|0|5
creamcheese|Frischkäse|Milchprodukte & Eier|225|6|0|8
feta|Feta|Milchprodukte & Eier|265|14|0|11
mozzarella|Mozzarella|Milchprodukte & Eier|250|18|0|9
gouda|Gouda|Milchprodukte & Eier|356|25|0|10
parmesan|Parmesan|Milchprodukte & Eier|400|33|0|20
egg|Eier (ohne Schale, ca. 55 g je Ei)|Milchprodukte & Eier|143|13|0|6
apple|Äpfel|Obst & Gemüse|52|0.3|2.4|3
banana|Bananen|Obst & Gemüse|89|1|2.6|2
pear|Birnen|Obst & Gemüse|57|0.4|3|3
berries|Beeren (frisch oder TK)|Obst & Gemüse|45|1|4|7
orange|Orangen|Obst & Gemüse|47|1|2.4|3
kiwi|Kiwi|Obst & Gemüse|61|1|3|5
grapes|Trauben|Obst & Gemüse|70|0.7|1|4
mango|Mango|Obst & Gemüse|60|0.8|1.6|5
peach|Pfirsich oder Nektarine|Obst & Gemüse|43|1|1.7|4
dates|Datteln (getrocknet)|Vorrat|280|2|7|10
walnut|Walnüsse|Vorrat|654|15|7|14
almond|Mandeln|Vorrat|580|21|12|12
hazelnut|Haselnüsse|Vorrat|628|15|10|14
peanut|Erdnussmus|Vorrat|600|25|7|10
chia|Chiasamen|Vorrat|486|17|34|12
flax|Leinsamen (geschrotet)|Vorrat|534|18|27|5
pumpkinseed|Kürbiskerne|Vorrat|560|30|6|10
honey|Honig|Vorrat|304|0|0|9
cocoa|Backkakao|Vorrat|340|22|30|14
cinnamon|Zimt|Vorrat|250|4|53|25
cucumber|Gurke|Obst & Gemüse|15|0.7|0.5|3
tomato|Tomaten|Obst & Gemüse|18|0.9|1.2|4
pepper|Paprika|Obst & Gemüse|30|1|2|4
carrot|Karotten|Obst & Gemüse|41|0.9|2.8|2
lettuce|Blattsalat|Obst & Gemüse|16|1|1.5|5
spinach|Spinat (frisch/TK)|Obst & Gemüse|23|3|2.2|5
broccoli|Brokkoli|Obst & Gemüse|34|3|2.6|4
zucchini|Zucchini|Obst & Gemüse|17|1.2|1|3
aubergine|Aubergine|Obst & Gemüse|25|1|3|4
mushroom|Champignons|Obst & Gemüse|22|3|1|5
onion|Zwiebeln|Obst & Gemüse|40|1|1.7|2
garlic|Knoblauch|Obst & Gemüse|149|6|2|10
lemon|Zitrone (Saft)|Obst & Gemüse|22|0.4|0.3|4
lime|Limette (Saft)|Obst & Gemüse|25|0.4|0.4|5
avocado|Avocado|Obst & Gemüse|160|2|7|7
corn|Mais (abgetropft)|Hülsenfrüchte & Konserven|90|3|3|4
chickpea|Kichererbsen (gekocht, abgetropft)|Hülsenfrüchte & Konserven|140|8|7|4
kidney|Kidneybohnen (gekocht, abgetropft)|Hülsenfrüchte & Konserven|110|8|6|4
whitebean|Weiße Bohnen (gekocht, abgetropft)|Hülsenfrüchte & Konserven|115|8|6|4
lentil|Linsen (gekocht, abgetropft)|Hülsenfrüchte & Konserven|116|9|8|4
redlentil|Rote Linsen (trocken)|Hülsenfrüchte & Konserven|350|25|11|4
peas|Erbsen (TK)|Obst & Gemüse|80|5|5|3
edamame|Edamame (geschält, TK)|Obst & Gemüse|125|12|5|8
passata|Passierte Tomaten|Hülsenfrüchte & Konserven|30|1.5|1.5|2.5
tuna|Thunfisch in eigenem Saft (abgetropft)|Fisch, Fleisch & Tofu|115|25|0|14
salmonsmoked|Räucherlachs (verzehrfertig)|Fisch, Fleisch & Tofu|180|21|0|28
salmon|Lachsfilet (roh)|Fisch, Fleisch & Tofu|208|20|0|20
cod|Kabeljaufilet (roh)|Fisch, Fleisch & Tofu|82|18|0|18
shrimp|Garnelen (geschält, roh)|Fisch, Fleisch & Tofu|85|20|0|18
chicken|Hähnchenbrust (roh)|Fisch, Fleisch & Tofu|110|23|0|12
turkey|Putenbrust (roh)|Fisch, Fleisch & Tofu|110|23|0|12
beef|Rinderhack (ca. 10 % Fett, roh)|Fisch, Fleisch & Tofu|176|20|0|15
pork|Schweinefilet (roh)|Fisch, Fleisch & Tofu|120|22|0|13
ham|Kochschinken|Fisch, Fleisch & Tofu|110|20|0|13
tofu|Naturtofu|Fisch, Fleisch & Tofu|140|15|2|8
smokedtofu|Räuchertofu|Fisch, Fleisch & Tofu|170|19|2|10
hummus|Hummus|Hülsenfrüchte & Konserven|230|7|5|9
olive|Olivenöl|Vorrat|884|0|0|12
rapeseed|Rapsöl|Vorrat|884|0|0|4
vinegar|Essig|Vorrat|20|0|0|2
mustard|Senf|Vorrat|70|4|2|7
soy|Sojasauce|Vorrat|53|8|0|5
sesame|Sesam|Vorrat|575|18|12|10
ginger|Ingwer|Obst & Gemüse|80|2|2|9
coconut|Kokosmilch|Hülsenfrüchte & Konserven|180|2|0|5
curry|Currypulver|Vorrat|320|13|30|25
paprikaspice|Paprikapulver|Vorrat|280|14|34|22
herbs|Gemischte Kräuter|Obst & Gemüse|40|3|4|25
olives|Oliven (abgetropft)|Hülsenfrüchte & Konserven|145|1|3|9
pumpkin|Hokkaido-Kürbis|Obst & Gemüse|63|1.7|2|3
beet|Rote Bete (gekocht)|Obst & Gemüse|43|1.6|2|4
celery|Staudensellerie|Obst & Gemüse|16|0.7|1.6|3
leek|Lauch|Obst & Gemüse|31|1.5|2|3
cabbage|Rotkohl|Obst & Gemüse|31|1.4|2|2
savoy|Wirsing|Obst & Gemüse|27|2|3|2
radish|Radieschen|Obst & Gemüse|16|0.7|1.6|4
water|Wasser|Vorrat|0|0|0|0
`.trim().split("\n");
const ingredients=Object.fromEntries(raw.map(row=>{const [id,name,group,kcal,protein,fiber,cost]=row.split("|");return [id,{name,group,kcal:+kcal,protein:+protein,fiber:+fiber,cost:+cost}]}));
// Format: stable ID | name | meal | cuisine/category | time (total without chilling) | ingredients in grams | instructions
const rows=`
b01|Beeren-Overnight-Oats|breakfast|veg|10|oats:45,skyr:180,milk:120,berries:150,chia:10,walnut:8|Haferflocken, Skyr, Milch und Chiasamen vermischen.;Beeren unterheben und abgedeckt über Nacht im Kühlschrank ziehen lassen.;Morgens Walnüsse darübergeben.
b02|Apfel-Zimt-Bircher|breakfast|veg|12|oats:50,skyr:180,apple:150,lemon:10,walnut:12,milk:80,cinnamon:2|Apfel grob raspeln und mit Zitronensaft mischen.;Haferflocken, Skyr, Milch und Zimt einrühren. Abgedeckt kalt stellen.;Walnüsse hacken und vor dem Essen dazugeben.
b03|Bananen-Erdnuss-Skyr|breakfast|veg|8|skyr:250,banana:140,oats:40,peanut:12,cocoa:5|Banane in Scheiben schneiden.;Skyr mit Kakao und Haferflocken verrühren.;Banane und Erdnussmus als Topping daraufgeben.
b04|Herzhaftes Vollkornbrot mit Ei|breakfast|veg|18|rye:95,egg:110,cottage:100,cucumber:120,tomato:120,herbs:5|Eier hart kochen, abschrecken, pellen und kalt stellen.;Brot mit körnigem Frischkäse bestreichen und mit Eierscheiben belegen.;Gurke, Tomaten und Kräuter dazu servieren.
b05|Mango-Kokos-Müsli|breakfast|veg|10|muesli:40,skyr:200,mango:150,coconut:55,almond:8|Mango würfeln.;Skyr und Kokosmilch cremig rühren, das Müsli darauf verteilen.;Mango und gehackte Mandeln ergänzen.
b06|Avocado-Frischkäse-Brötchen|breakfast|veg|10|bun:90,avocado:65,cottage:150,tomato:150,lemon:10|Avocado mit Zitronensaft zerdrücken und würzen.;Brötchen aufschneiden, mit körnigem Frischkäse und Avocado bestreichen.;Tomatenscheiben darauflegen.
b07|Birnen-Haselnuss-Quark|breakfast|veg|8|quark:220,pear:180,oats:45,milk:100,hazelnut:8|Quark und Milch glattrühren.;Birne würfeln und mit Haferflocken unterheben.;Gehackte Haselnüsse ergänzen.
b08|Räucherlachs-Frischkäse-Brot|breakfast|fish|10|rye:85,salmonsmoked:90,creamcheese:25,cucumber:150,lemon:10,apple:150|Brot mit Frischkäse bestreichen.;Lachs und Gurkenscheiben darauflegen, mit Zitrone beträufeln.;Apfel dazu essen.
b09|Schoko-Beeren-Oats|breakfast|veg|10|oats:45,skyr:220,milk:100,berries:180,cocoa:8,almond:8|Hafer, Skyr, Milch und Kakao verrühren.;Beeren dazugeben und abgedeckt über Nacht kühlen (TK-Beeren vorher nach Packung erhitzen und abkühlen lassen).;Mandeln als Topping verwenden.
b10|Kiwi-Orangen-Müslibowl|breakfast|veg|10|muesli:50,skyr:200,kiwi:100,orange:150,pumpkinseed:10|Kiwi und Orange schälen und klein schneiden.;Müsli und Skyr in eine Schüssel geben.;Obst und Kürbiskerne darüber verteilen.
b11|Hummus-Käse-Brot mit Rohkost|breakfast|veg|8|rye:60,hummus:55,gouda:25,carrot:100,cucumber:150,cottage:100|Brot mit Hummus bestreichen, Käse darauflegen.;Karotten und Gurken in Stifte schneiden.;Körnigen Frischkäse als Dip zur Rohkost servieren.
b12|Trauben-Walnuss-Müsli|breakfast|veg|8|oats:40,skyr:200,grapes:180,walnut:8,milk:100|Trauben waschen und halbieren.;Haferflocken mit Skyr und Milch mischen.;Trauben und gehackte Walnüsse daraufgeben.
b13|Pfirsich-Mandel-Skyr|breakfast|veg|8|skyr:250,peach:200,oats:45,almond:8,flax:8|Pfirsich würfeln.;Skyr, Haferflocken und Leinsamen mischen.;Obst und Mandeln ergänzen.
b14|Caprese-Vollkornbrötchen|breakfast|veg|10|bun:65,mozzarella:60,tomato:150,herbs:6,olive:6,orange:150,skyr:80|Brötchen aufschneiden und mit Mozzarella und Tomate belegen.;Mit Kräutern, Öl und Pfeffer abschmecken.;Orange schneiden und mit Skyr als Beilage servieren.
b15|Dattel-Zimt-Quarkbowl|breakfast|veg|8|quark:230,milk:100,oats:40,dates:15,apple:120,cinnamon:2,almond:8|Datteln und Apfel klein schneiden.;Quark, Milch, Hafer und Zimt cremig mischen.;Apfel, Datteln und Mandeln daraufgeben.
b16|Kochschinken-Käse-Sandwich|breakfast|meat|8|rye:95,ham:75,gouda:35,lettuce:40,tomato:120,creamcheese:25|Brot dünn mit Frischkäse bestreichen.;Mit Schinken, Käse, Salat und Tomate belegen.;Zusammenklappen und kalt genießen.
b17|Bananen-Beeren-Smoothiebowl|breakfast|veg|10|banana:140,berries:150,skyr:230,oats:40,peanut:12,milk:80|Banane, Beeren, Skyr und Milch pürieren (TK-Beeren nach Packungsangabe vorher erhitzen und abkühlen).;In eine Schale füllen.;Haferflocken und Erdnussmus darübergeben.
b18|Radieschen-Kräuterquark-Brot|breakfast|veg|10|rye:125,quark:200,radish:120,cucumber:120,pumpkinseed:10,herbs:10|Quark mit Kräutern, Salz, Pfeffer und einem Schuss Wasser cremig rühren.;Brot dick damit bestreichen.;Radieschen, Gurke und Kürbiskerne dazu servieren.
b19|Apfel-Erdnuss-Brötchen|breakfast|veg|8|bun:85,peanut:15,apple:160,skyr:180,cinnamon:2|Brötchen mit Erdnussmus bestreichen.;Apfel in dünne Scheiben schneiden, mit Zimt würzen und darauflegen.;Skyr separat dazu essen.
b20|Chia-Mango-Overnight-Müsli|breakfast|veg|10|chia:8,oats:40,milk:170,skyr:170,mango:150,hazelnut:8|Chia und Haferflocken mit Milch und Skyr verrühren.;Abgedeckt über Nacht im Kühlschrank quellen lassen.;Mango würfeln und mit Haselnüssen darübergeben.
l01|Mediterraner Kichererbsensalat|lunch|veg|15|chickpea:175,feta:40,cucumber:150,tomato:180,pepper:100,olive:6,lemon:20,rye:45,herbs:8|Kichererbsen abspülen und Gemüse würfeln.;Feta zerbröseln und alles mit Öl, Zitrone und Kräutern mischen.;Mit Vollkornbrot kalt servieren.
l02|Thunfisch-Bohnen-Salat|lunch|fish|12|tuna:120,whitebean:180,tomato:150,onion:30,lettuce:80,olive:8,vinegar:15,rye:55|Bohnen und Thunfisch abtropfen lassen.;Tomaten, Zwiebel und Salat schneiden.;Mit Öl, Essig und Pfeffer mischen und Brot dazu reichen.
l03|Hähnchen-Couscous-Bowl|lunch|meat|30|couscous:60,chicken:150,cucumber:150,pepper:120,yogurt:100,lemon:15,olive:10,herbs:8|Couscous nach Packungsangabe quellen lassen. Hähnchen in Öl vollständig durchgaren.;Beides rasch abkühlen und kalt stellen.;Gemüse schneiden und mit Joghurt, Zitrone und Kräutern vermischen.
l04|Bunte Linsen-Feta-Bowl|lunch|veg|15|lentil:155,feta:40,carrot:100,beet:120,lettuce:70,walnut:8,olive:6,vinegar:15,rye:45|Linsen abspülen, Karotte raspeln und Rote Bete würfeln.;Mit Salat, Feta, Nüssen, Öl und Essig vermischen.;Mit Brot essen.
l05|Hummus-Gemüse-Wrap|lunch|veg|12|wrap:75,hummus:65,carrot:100,cucumber:120,pepper:120,lettuce:50,cottage:100|Wraps mit Hummus bestreichen.;Gemüse in feine Streifen schneiden und mit Salat und körnigem Frischkäse auflegen.;Fest einrollen, halbieren und kühl lagern.
l06|Nudelsalat mit Mozzarella & Tomate|lunch|veg|25|pasta:70,mozzarella:75,tomato:180,spinach:50,olive:12,lemon:15,herbs:8|Nudeln bissfest kochen, rasch abkühlen lassen.;Tomaten und Mozzarella schneiden, Spinat waschen.;Alles mit Öl, Zitrone und Kräutern mischen.
l07|Kartoffel-Eier-Salat mit Senf|lunch|veg|30|potato:285,egg:110,cucumber:150,yogurt:150,mustard:15,olive:10,herbs:8|Kartoffeln gar kochen, Eier hart kochen; beides abkühlen und in Stücke schneiden.;Gurke würfeln. Joghurt, Senf, Öl und Kräuter verrühren.;Alles vermengen und gut gekühlt servieren.
l08|Griechischer Bulgur-Salat|lunch|veg|25|bulgur:65,feta:45,cucumber:120,tomato:150,olives:35,pepper:100,olive:6,lemon:15,skyr:100|Bulgur nach Packung zubereiten und abkühlen lassen.;Gemüse und Feta würfeln, Oliven halbieren.;Skyr mit Öl, Zitrone und Pfeffer verrühren und als Dressing unterheben.
l09|Lachs-Avocado-Wrap|lunch|fish|12|wrap:70,salmonsmoked:100,avocado:65,cucumber:120,lettuce:60,creamcheese:25,lemon:10|Wraps mit Frischkäse bestreichen.;Avocado zerdrücken und mit Zitrone mischen.;Lachs, Avocado, Gurke und Salat darauflegen und einrollen.
l10|Quinoa-Brokkoli-Salat|lunch|veg|25|quinoa:50,broccoli:180,chickpea:120,carrot:100,pumpkinseed:10,olive:8,lemon:20|Quinoa gründlich spülen und garen, Brokkoli kurz blanchieren. Rasch kühlen.;Karotte raspeln, Kichererbsen abspülen.;Alles mit Kernen, Öl, Zitrone und Gewürzen mischen.
l11|Burrito-Bowl kalt|lunch|veg|30|rice:40,kidney:160,corn:80,pepper:120,tomato:120,avocado:50,lime:15,yogurt:100|Reis garen und rasch abkühlen, gekühlt lagern.;Bohnen abspülen, Mais abtropfen, Gemüse würfeln.;Mit Avocado, Limette und Joghurt in einer Bowl anrichten.
l12|Puten-Sandwich mit Apfel|lunch|meat|25|rye:95,turkey:150,apple:120,lettuce:60,creamcheese:25,mustard:10,cucumber:100,rapeseed:8|Putenbrust in Öl vollständig garen und schnell kühlen. In Scheiben schneiden.;Brot mit Frischkäse und Senf bestreichen.;Mit Pute, Apfel, Salat und Gurke belegen.
l13|Asiatischer Vollkornnudelsalat|lunch|veg|25|pasta:50,smokedtofu:160,carrot:120,cabbage:120,cucumber:100,soy:20,lime:15,sesame:6|Nudeln garen und rasch abkühlen.;Tofu würfeln, Gemüse fein schneiden.;Mit Sojasauce, Limettensaft und Sesam mischen.
l14|Kichererbsen-Avocado-Sandwich|lunch|veg|12|rye:100,chickpea:140,avocado:65,lemon:15,lettuce:50,tomato:120,yogurt:60|Kichererbsen mit Avocado, Joghurt und Zitrone grob zerdrücken.;Brot mit der Mischung bestreichen.;Salat und Tomate darauflegen.
l15|Nudelsalat mit Thunfisch|lunch|fish|25|pasta:50,tuna:120,corn:100,pepper:150,cucumber:100,yogurt:115,mustard:12,olive:6|Nudeln bissfest garen, rasch abkühlen.;Gemüse würfeln, Thunfisch und Mais abtropfen.;Joghurt, Senf und Öl verrühren und alles vermischen.
l16|Rote-Bete-Apfel-Salat mit Feta|lunch|veg|12|beet:200,apple:140,feta:40,lentil:145,walnut:8,olive:6,vinegar:15,rye:45|Rote Bete und Apfel würfeln, Linsen abspülen.;Feta darüber bröseln und Walnüsse hacken.;Mit Essig und Öl mischen, Brot dazu reichen.
l17|Hähnchen-Kräuter-Wrap|lunch|meat|25|wrap:70,chicken:160,lettuce:60,tomato:120,cucumber:120,yogurt:120,herbs:10,rapeseed:8|Hähnchen in Öl vollständig durchbraten, rasch abkühlen.;Kräuterjoghurt anrühren, Gemüse schneiden.;Wraps mit den kalten Zutaten füllen und einrollen.
l18|Couscous-Salat mit Orange & Mandeln|lunch|veg|20|couscous:45,chickpea:150,orange:150,carrot:100,almond:8,spinach:60,olive:6,lemon:12|Couscous quellen lassen und rasch kühlen.;Orange filetieren, Karotte raspeln und Spinat waschen.;Mit Kichererbsen, Mandeln, Öl und Zitrone mischen.
l19|Käse-Ei-Brotbox mit Gemüse|lunch|veg|18|rye:100,gouda:35,egg:110,carrot:100,cucumber:120,tomato:100,mustard:10|Eier hart kochen, abkühlen und pellen.;Brot mit Senf, Käse und Ei belegen.;Gemüse als Rohkost dazu schneiden.
l20|Edamame-Reis-Bowl|lunch|veg|30|rice:60,edamame:180,carrot:100,cucumber:150,cabbage:100,soy:20,sesame:8,lime:15|Reis und Edamame nach Packung garen, rasch kühlen.;Rohkost klein schneiden.;Mit Sojasauce, Limette und Sesam anrichten.
l21|Schinken-Kartoffel-Salat|lunch|meat|30|potato:265,ham:100,peas:100,cucumber:120,yogurt:150,mustard:15,olive:8|Kartoffeln und Erbsen kochen und rasch abkühlen.;Schinken und Gurke würfeln.;Mit Joghurt, Senf und Öl mischen.
l22|Mediterrane Bohnen-Brotbox|lunch|veg|15|whitebean:200,rye:50,feta:45,tomato:150,olives:25,lemon:15,olive:6,herbs:8|Bohnen abspülen und mit Zitrone grob zerdrücken.;Brot mit Bohnenmus bestreichen.;Mit Feta, Tomaten, Oliven, Öl und Kräutern belegen.
l23|Lachs-Kartoffel-Bowl|lunch|fish|30|potato:315,salmonsmoked:100,cucumber:150,radish:100,cottage:130,lemon:15,herbs:8|Kartoffeln kochen, abkühlen und in Stücke schneiden.;Gurke, Radieschen und Lachs klein schneiden.;Mit körnigem Frischkäse, Zitronensaft und Kräutern anrichten.
l24|Apfel-Curry-Hähnchensalat|lunch|meat|30|chicken:155,apple:150,celery:100,yogurt:125,curry:4,walnut:8,rye:60,rapeseed:6|Hähnchen in Öl vollständig garen und rasch abkühlen.;Apfel, Sellerie und Hähnchen würfeln.;Joghurt mit Curry würzen, alles mit Walnüssen mischen und Brot dazugeben.
l25|Bulgur-Taboulé mit Falafel-Style-Kichererbsen|lunch|veg|25|bulgur:45,chickpea:180,tomato:170,cucumber:150,herbs:20,lemon:20,olive:8,yogurt:80|Bulgur garen und abkühlen lassen.;Kichererbsen, Gemüse und fein gehackte Kräuter mischen.;Mit Zitrone, Öl, Gewürzen und einem Klecks Joghurt servieren.
d01|Ofenlachs mit Kartoffeln & Brokkoli|dinner|fish|40|salmon:180,potato:225,broccoli:230,olive:6,lemon:20,herbs:8|Kartoffeln in Spalten mit Öl bei 200 °C etwa 20 Minuten backen.;Brokkoli und Lachs dazugeben, würzen und weitere 15–20 Minuten garen, bis der Fisch durch ist.;Mit Zitrone und Kräutern servieren.
d02|Linsen-Bolognese mit Vollkornnudeln|dinner|veg|40|pasta:45,redlentil:75,passata:250,carrot:100,onion:60,garlic:8,olive:6,parmesan:15|Zwiebel, Karotte und Knoblauch in Öl andünsten.;Linsen und passierte Tomaten zufügen, mit Wasser bedeckt etwa 20 Minuten weich köcheln.;Nudeln garen und mit Sauce und Parmesan servieren.
d03|Hähnchen-Gemüse-Reispfanne|dinner|meat|30|chicken:180,rice:70,pepper:150,zucchini:150,onion:60,rapeseed:15,paprikaspice:4|Reis garen.;Hähnchen würfeln und in Öl vollständig durchbraten.;Gemüse schneiden, mitbraten, Reis unterheben und mit Paprika würzen.
d04|Kichererbsen-Spinat-Curry|dinner|veg|35|chickpea:195,rice:40,spinach:150,passata:200,coconut:45,onion:60,curry:6,rapeseed:6|Reis garen. Zwiebel in Öl anbraten und Curry kurz mitrösten.;Kichererbsen, Tomaten, Kokosmilch und Spinat zugeben und 15 Minuten köcheln.;Abschmecken und mit Reis servieren.
d05|Schweinefilet mit Pilz-Kartoffel-Pfanne|dinner|meat|40|pork:190,potato:290,mushroom:200,onion:60,yogurt:100,rapeseed:11,mustard:10|Kartoffeln als kleine Würfel vorgaren.;Filet in Stücke schneiden und vollständig durchbraten, zur Seite stellen.;Pilze, Zwiebel und Kartoffeln braten, Joghurt und Senf bei geringer Hitze zufügen, Fleisch dazugeben.
d06|Mexikanisches Chili sin Carne|dinner|veg|35|kidney:135,corn:100,passata:250,pepper:170,onion:60,redlentil:45,rapeseed:6,rice:40|Zwiebel und Paprika in Öl anschwitzen.;Linsen, Tomaten und Wasser zufügen und weich köcheln.;Bohnen und Mais zugeben, würzig abschmecken und mit Reis servieren.
d07|Kabeljau mit Tomaten-Couscous|dinner|fish|30|cod:200,couscous:75,passata:200,zucchini:180,tomato:120,olive:15,lemon:15|Couscous nach Packung quellen lassen.;Zucchini und Tomaten in Öl anbraten, passierte Tomaten hinzufügen.;Kabeljau in der Sauce vollständig gar ziehen lassen, mit Zitrone und Couscous servieren.
d08|Tofu-Erdnuss-Nudelpfanne|dinner|veg|30|tofu:185,pasta:50,broccoli:180,carrot:120,peanut:12,soy:20,ginger:10,rapeseed:6|Nudeln garen. Tofu würfeln und knusprig anbraten.;Brokkoli und Karotte mit Ingwer mitbraten.;Erdnussmus mit Sojasauce und etwas Wasser verrühren, mit Nudeln und Gemüse mischen.
d09|Puten-Gyros mit Tzatziki|dinner|meat|35|turkey:190,potato:275,cucumber:150,yogurt:180,garlic:8,onion:60,rapeseed:9,herbs:8|Kartoffeln in Spalten mit etwas Öl bei 200 °C backen.;Putenstreifen mit Zwiebel und Gewürzen in Öl vollständig gar braten.;Gurke raspeln, ausdrücken, mit Joghurt, Knoblauch und Kräutern mischen.
d10|Gefüllte Paprika mit Linsen & Feta|dinner|veg|50|pepper:300,lentil:200,bulgur:40,feta:40,passata:150,onion:60,olive:6|Bulgur garen, Zwiebel in Öl anbraten.;Linsen, Bulgur, etwas Tomatensauce und Feta mischen. Paprika halbieren und füllen.;In einer Form mit restlicher Sauce bei 190 °C 25–30 Minuten backen.
d11|Rinderhack mit Pilzen & Reis|dinner|meat|35|beef:160,rice:55,mushroom:180,onion:60,spinach:90,yogurt:120,rapeseed:6|Reis garen.;Hackfleisch krümelig vollständig durchbraten, Pilze und Zwiebel zufügen.;Spinat unterheben und bei schwacher Hitze Joghurt einrühren. Mit Reis servieren.
d12|Shakshuka mit Kichererbsen|dinner|veg|30|egg:165,chickpea:145,passata:250,pepper:120,onion:50,olive:6,rye:45,paprikaspice:4|Zwiebel und Paprika in Öl braten, Tomaten und Kichererbsen zufügen.;Mit Paprika und Gewürzen 10 Minuten köcheln.;Mulden formen, Eier hineingeben, abgedeckt vollständig stocken lassen und Brot dazu reichen.
d13|Garnelen-Gemüse-Pasta|dinner|fish|30|shrimp:180,pasta:80,tomato:180,zucchini:150,garlic:8,olive:11,lemon:15,parmesan:20|Nudeln kochen.;Garnelen in Öl und Knoblauch vollständig gar braten, Gemüse zufügen.;Nudeln mit etwas Kochwasser unterheben, mit Zitrone und Parmesan abschmecken.
d14|Süßkartoffel-Bohnen-Ofenbowl|dinner|veg|40|sweetpotato:225,kidney:180,corn:90,avocado:50,yogurt:120,lime:15,olive:6|Süßkartoffeln würfeln und mit Öl bei 210 °C etwa 25 Minuten rösten.;Bohnen und Mais die letzten Minuten mit erwärmen.;Mit Avocado, Limette und Joghurt servieren.
d15|Hähnchen-Tomaten-Mozzarella-Auflauf|dinner|meat|45|chicken:180,pasta:50,passata:220,tomato:130,mozzarella:60,spinach:80,olive:6|Nudeln knapp bissfest vorkochen. Hähnchen in Öl vollständig braten.;Mit Tomaten, Spinat, passierten Tomaten und Nudeln vermengen.;Mit Mozzarella bei 200 °C etwa 15 Minuten überbacken.
d16|Lauch-Kartoffel-Suppe mit weißen Bohnen|dinner|veg|40|potato:220,leek:200,whitebean:195,milk:120,onion:50,rapeseed:6,rye:45|Lauch gründlich waschen und schneiden, Kartoffeln würfeln.;Zwiebel in Öl anschwitzen, Lauch, Kartoffeln, Wasser zufügen, weich kochen.;Bohnen und Milch ergänzen, teilweise pürieren und mit Brot reichen.
d17|Lachs-Teriyaki-Bowl|dinner|fish|35|salmon:145,rice:50,edamame:100,broccoli:180,soy:20,honey:5,ginger:10,sesame:6|Reis und Edamame garen, Brokkoli dämpfen.;Sojasauce, Honig und Ingwer verrühren, Lachs damit bestreichen und vollständig garen.;Alles in einer Schüssel anrichten, mit Sesam bestreuen.
d18|Ofengemüse mit Feta & Quinoa|dinner|veg|40|quinoa:75,feta:70,zucchini:150,pepper:150,aubergine:150,olive:13,lemon:15|Quinoa spülen und garen.;Gemüse würfeln, mit Öl und Gewürzen bei 210 °C 25 Minuten rösten.;Feta die letzten 8 Minuten dazugeben, mit Quinoa und Zitrone servieren.
d19|Puten-Bohnen-Chili|dinner|meat|40|turkey:160,kidney:150,passata:250,pepper:150,onion:60,rice:40,rapeseed:6,paprikaspice:4|Pute klein schneiden und in Öl vollständig gar braten.;Zwiebel und Paprika zufügen, Bohnen, Tomaten und Gewürze einrühren und 20 Minuten köcheln.;Mit gegartem Reis servieren.
d20|Cremiges Pilz-Erbsen-Risotto|dinner|veg|40|rice:80,mushroom:220,peas:150,onion:60,parmesan:25,olive:11,herbs:8|Zwiebel und Pilze anbraten, Reis zugeben.;Nach und nach heißes Wasser oder Brühe zufügen und rühren, bis der Reis gar ist.;Erbsen und Parmesan unterheben, abschmecken.
d21|Kabeljau aus dem Ofen mit Linsen|dinner|fish|35|cod:200,lentil:195,potato:220,carrot:150,olive:6,lemon:20,mustard:10|Kartoffeln und Karotten klein schneiden und mit Öl im Ofen bei 200 °C garen.;Kabeljau mit Senf und Zitrone würzen, die letzten 12–18 Minuten mitgaren, bis er durch ist.;Linsen erwärmen und alles gemeinsam anrichten.
d22|Rind-Burrito-Pfanne|dinner|meat|30|beef:120,kidney:110,corn:50,pepper:150,passata:150,wrap:60,yogurt:80,rapeseed:6|Hack in Öl krümelig vollständig durchbraten.;Paprika, Bohnen, Mais und Tomaten ergänzen und 10 Minuten einkochen.;Wraps erwärmen, füllen und mit Joghurt essen.
d23|Kürbis-Linsen-Dal|dinner|veg|40|redlentil:60,pumpkin:230,rice:40,coconut:45,onion:60,curry:6,ginger:10,rapeseed:6|Reis garen. Zwiebel, Ingwer und Curry in Öl anschwitzen.;Kürbiswürfel und Linsen mit Wasser und Kokosmilch hinzufügen, etwa 25 Minuten weich köcheln.;Abschmecken und mit Reis servieren.
d24|Rahmspinat mit Ei & Kartoffeln|dinner|veg|30|potato:220,egg:165,spinach:250,milk:100,onion:60,rapeseed:6,rye:45|Kartoffeln in Salzwasser kochen.;Zwiebel in Öl anbraten, Spinat und Milch zufügen und köcheln lassen.;Eier vollständig garen und zusammen mit Spinat, Kartoffeln und bei Bedarf Brot servieren.
d25|Mediterrane Hähnchen-Kartoffelpfanne|dinner|meat|40|chicken:180,potato:320,tomato:150,zucchini:170,olives:40,olive:13,herbs:8|Kartoffelwürfel vorkochen.;Hähnchen in Öl vollständig durchbraten, Gemüse und Kartoffeln zugeben.;Mit Oliven und Kräutern fertig braten.
d26|Scharfe Garnelen-Reispfanne|dinner|fish|30|shrimp:180,rice:75,pepper:150,peas:120,onion:50,soy:15,ginger:10,rapeseed:11|Reis kochen.;Garnelen mit Ingwer in Öl vollständig gar braten, Zwiebel und Paprika zufügen.;Erbsen und Reis untermischen, mit Sojasauce und optional Chili würzen.
d27|Auberginen-Tomaten-Pasta|dinner|veg|35|pasta:70,aubergine:230,passata:250,whitebean:140,olive:8,garlic:8,parmesan:15|Aubergine würfeln, in Öl kräftig braten.;Knoblauch, Tomaten und Bohnen zugeben, 15 Minuten köcheln.;Mit gekochter Pasta und Parmesan mischen.
d28|Schweinefilet mit Süßkartoffel & Rotkohl|dinner|meat|45|pork:190,sweetpotato:275,cabbage:200,apple:100,rapeseed:11,vinegar:15,mustard:10|Süßkartoffeln würfeln und im Ofen gar rösten.;Rotkohl fein schneiden und mit Apfel, Essig und etwas Wasser schmoren.;Filet in Öl vollständig gar braten, mit Senf abschmecken und servieren.
d29|Bohnen-Gemüse-Minestrone|dinner|veg|40|whitebean:200,pasta:45,carrot:120,celery:100,zucchini:120,passata:230,onion:60,olive:6,parmesan:15|Zwiebel, Karotte und Sellerie in Öl anbraten.;Tomaten, Wasser, Zucchini, Bohnen und Pasta zugeben und gar köcheln.;Mit Kräutern und Parmesan abschmecken.
d30|Kartoffel-Brokkoli-Tofu-Gratin|dinner|veg|50|potato:220,broccoli:220,smokedtofu:130,milk:130,gouda:25,onion:50,rapeseed:6|Kartoffeln in Scheiben schneiden und 10 Minuten vorkochen, Brokkoli kurz blanchieren.;Mit Tofuwürfeln und Zwiebeln in eine leicht geölte Form geben.;Gewürzte Milch darübergeben, Käse aufstreuen und bei 190 °C etwa 25 Minuten überbacken.
d31|Hähnchen in Paprika-Tomaten-Sauce|dinner|meat|35|chicken:180,bulgur:55,pepper:220,passata:220,onion:60,yogurt:100,rapeseed:8|Bulgur garen. Hähnchen in Öl vollständig durchbraten.;Zwiebel, Paprika und passierte Tomaten ergänzen, 10–15 Minuten köcheln lassen.;Joghurt bei schwacher Hitze unterrühren und mit Bulgur servieren.
d32|Quinoa-Pfanne mit Zucchini & Ei|dinner|veg|30|quinoa:75,egg:165,zucchini:200,spinach:120,tomato:150,olive:9,herbs:8|Quinoa gründlich spülen und garen.;Zucchini, Tomaten und Spinat in Öl anbraten, Quinoa zufügen.;Eier verquirlen und unter Rühren vollständig stocken lassen.
d33|Fisch-Gemüse-Curry|dinner|fish|35|cod:200,rice:60,coconut:60,broccoli:160,carrot:120,curry:6,ginger:10,rapeseed:8|Reis garen. Ingwer und Curry in Öl anrösten.;Gemüse mit Kokosmilch und etwas Wasser 10 Minuten köcheln.;Fischwürfel darin vollständig gar ziehen lassen und mit Reis servieren.
d34|Wirsing-Linsen-Kartoffel-Eintopf|dinner|veg|45|lentil:195,potato:220,savoy:210,carrot:120,onion:60,rapeseed:6,mustard:12,rye:45|Zwiebel, Karotte und Kartoffelstücke in Öl anschwitzen.;Wirsing und Wasser hinzufügen, etwa 20 Minuten garen.;Linsen dazugeben, mit Senf würzen und Brot dazu servieren.
d35|Tofu-Couscous mit würzigem Ofengemüse|dinner|veg|40|tofu:170,couscous:50,pepper:150,carrot:150,zucchini:120,olive:6,yogurt:120,lemon:15,curry:4|Tofu und Gemüse würfeln, mit Öl und Curry mischen und bei 210 °C 25 Minuten rösten.;Couscous nach Packungsangabe quellen lassen.;Joghurt und Zitrone verrühren, alles warm in einer Bowl anrichten.
`.trim().split("\n");
const recipes=rows.map(row=>{
 const [id,name,meal,category,minutes,items,steps]=row.split("|");
 return {id,name,meal,category,minutes:+minutes,ingredients:items.split(",").map(i=>{const [key,g]=i.split(":");return [key,+g]}),steps:steps.split(";")};
});
window.QUESTFIT_RECIPES={ingredients,recipes};
})();
