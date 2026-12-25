"use strict";
const $=s=>document.querySelector(s), view=$("#view"), modal=$("#modal");
const dateKey=(date=new Date())=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
const dateLabel=d=>new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"short",year:"numeric",timeZone:"Europe/Berlin"}).format(new Date(d+"T12:00:00Z"));
function previousDayKey(day=dateKey()){
 const d=new Date(day+"T12:00:00Z");
 d.setUTCDate(d.getUTCDate()-1);
 return d.toISOString().slice(0,10);
}
let questDayOffset=0;
function questDayKey(){return questDayOffset===1?previousDayKey():dateKey()}
function allowedQuestDay(day){return day===dateKey()||day===previousDayKey()}
const todayLabel=()=>new Intl.DateTimeFormat("de-DE",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/Berlin"}).format(new Date());
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n).toLocaleString("de-DE",{maximumFractionDigits:1}), clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const groups={strength:{label:"Kraft",icon:"◆",color:"strength"},core:{label:"Rumpf",icon:"◈",color:"core"},cardio:{label:"Bewegung",icon:"↗",color:""},mobility:{label:"Mobilität",icon:"✳",color:"mobility"}};
const legacyDefaults=[
 ["wall","Wandliegestütze","strength",5,"Wdh.","leicht","Hände an die Wand, langsam und kontrolliert bewegen.",true],
 ["chair","Vom Stuhl aufstehen","strength",5,"Wdh.","leicht","Nutze bei Bedarf die Armlehnen und einen stabilen Stuhl.",true],
 ["walk","Spaziergang","cardio",8,"Min.","leicht","Ein entspanntes Tempo, bei dem du dich wohlfühlst.",true],
 ["side","Seitliche Schritte","cardio",2,"Min.","leicht","Langsam von Seite zu Seite, nach Bedarf mit Halt.",true],
 ["heel","Fersenheben","strength",6,"Wdh.","leicht","Bei Bedarf an einem stabilen Gegenstand festhalten.",true],
 ["mobility","Sanfte Mobilisation","mobility",3,"Min.","leicht","Schultern, Arme und Fußgelenke locker bewegen.",true],
 ["shoulders","Schulterkreisen","mobility",6,"Wdh.","leicht","Kreise locker, ohne in einen unangenehmen Bereich zu gehen.",true],
 ["brace","Bauchspannung im Sitzen","core",5,"Wdh.","leicht","Kurz anspannen, normal weiteratmen und wieder lösen.",true],
 ["push","Liegestütze","strength",3,"Wdh.","normal","Nur aktivieren, wenn die Variante für dich gut machbar ist.",false],
 ["situp","Sit-ups","core",3,"Wdh.","normal","Nur aktivieren, wenn du die Übung gut verträgst.",false],
 ["squat","Kniebeugen","strength",5,"Wdh.","normal","Nur in einem für dich angenehmen Bewegungsbereich.",false],
 ["plank","Unterarmstütz","core",10,"Sek.","normal","Wähle bei Bedarf eine leichtere Variante.",false]
].map(([id,name,group,amount,unit,difficulty,note,enabled])=>({id,name,group,amount,unit,difficulty,note,enabled}));
// Exercise durations are planning estimates, including recovery between sets.
const legacyV2Rows=[
 ["wall","Wandliegestütze","strength","upper",10,"Wdh.",3,5,"leicht","Hände auf Brusthöhe an die Wand, langsam beugen und strecken. Körper gerade.",true],
 ["incline","Erhöhte Liegestütze","strength","upper",8,"Wdh.",3,5,"normal","An einer festen, kippsicheren Arbeitsplatte. Je höher die Auflage, desto leichter.",true],
 ["row","Rudern mit Wasserflaschen","strength","upper",10,"Wdh.",3,5,"normal","Mit leichten Flaschen, Oberkörper leicht nach vorn, Ellbogen zurückziehen.",true],
 ["curl","Bizepscurls mit Wasserflaschen","strength","upper",10,"Wdh.",3,5,"leicht","Leichte Flaschen verwenden. Ellbogen am Körper, kontrolliert heben und senken.",true],
 ["chair","Stuhl-Kniebeugen","strength","lower",10,"Wdh.",3,5,"leicht","Stabiler Stuhl, langsam hinsetzen und wieder aufstehen. Bei Bedarf abstützen.",true],
 ["squat","Kniebeugen","strength","lower",8,"Wdh.",3,5,"normal","Nur so weit beugen, wie es sich gut anfühlt. Knie in Richtung der Zehen.",true],
 ["heel","Wadenheben","strength","lower",12,"Wdh.",3,5,"leicht","Mit einer Hand abstützen, Fersen anheben und langsam absetzen.",true],
 ["stepup","Step-ups (je Bein)","strength","lower",6,"Wdh.",2,5,"normal","Nur eine niedrige, feste Stufe mit Geländer. Kontrolliert auf- und absteigen.",true],
 ["hip","Seitliches Beinheben (je Seite)","strength","lower",8,"Wdh.",2,5,"leicht","An einem stabilen Stuhl abstützen, Bein seitlich anheben ohne Schwung.",true],
 ["bridge","Glute Bridge","strength","lower",10,"Wdh.",3,5,"normal","Rückenlage, Füße aufstellen, Becken langsam heben und senken.",true],
 ["brace","Bauchspannung im Sitzen","core","core",8,"Wdh.",2,5,"leicht","Den Bauch für einige Sekunden sanft anspannen, dabei normal weiteratmen.",true],
 ["bird","Bird Dog (je Seite)","core","core",6,"Wdh.",2,5,"normal","Im Vierfüßlerstand gegenüberliegenden Arm und Bein kontrolliert strecken.",true],
 ["deadbug","Dead Bug (je Seite)","core","core",6,"Wdh.",2,5,"normal","Rückenlage, Arm und gegenüberliegendes Bein langsam absenken; nur so weit, wie der Rücken stabil bleibt.",true],
 ["wallplank","Erhöhter Unterarmstütz","core","core",20,"Sek.",3,5,"normal","Unterarme auf eine feste erhöhte Auflage. Normal atmen; bei Bedarf kürzer halten.",true],
 ["crunch","Kleine Crunches","core","core",8,"Wdh.",2,5,"normal","Rückenlage, Schulterblätter leicht anheben ohne am Nacken zu ziehen.",false],
 ["push","Klassische Liegestütze","strength","upper",5,"Wdh.",2,5,"normal","Nur aktivieren, wenn klassische Liegestütze sauber und angenehm möglich sind.",false],
 ["situp","Sit-ups","core","core",5,"Wdh.",2,5,"normal","Nur aktivieren, wenn diese Variante gut machbar und beschwerdefrei ist.",false],
 ["plank","Unterarmstütz am Boden","core","core",15,"Sek.",3,5,"normal","Körper kontrolliert halten, weiteratmen. Leichtere Variante bei Bedarf.",false],
 ["walk","Zügiger Spaziergang","cardio","cardio",20,"Min.",1,20,"leicht","Wähle ein Tempo, bei dem du noch in ganzen Sätzen sprechen kannst.",true],
 ["intervalwalk","Spaziergang mit Tempowechsel","cardio","cardio",20,"Min.",1,20,"normal","Abwechselnd einige Minuten lockerer und etwas zügiger gehen, ohne zu sprinten.",true],
 ["side","Low-Impact-Schrittfolge","cardio","cardio",20,"Min.",1,20,"normal","Abwechselnd seitliche Schritte und lockeres Gehen auf der Stelle. Keine Sprünge, Pausen nach Bedarf.",true],
 ["bike","Radfahren / Ergometer","cardio","cardio",20,"Min.",1,20,"normal","Locker bis mäßig auf ebener Strecke oder am Ergometer.",false],
 ["mobility","Ganzkörper-Mobilität","mobility","mobility",5,"Min.",1,5,"leicht","Schultern, Hüfte und Fußgelenke in einem angenehm großen Bereich bewegen.",true],
 ["shoulders","Schultern und Brust mobilisieren","mobility","mobility",5,"Min.",1,5,"leicht","Arme locker kreisen, Brust und Schultern sanft öffnen.",true],
 ["balance","Balance und Beweglichkeit","mobility","mobility",5,"Min.",1,5,"leicht","Mit sicherem Halt langsam Gewichtsverlagerungen und sanfte Seitwärtsschritte machen.",true]
];
const legacyV2Defaults=legacyV2Rows.map(([id,name,group,focus,amount,unit,sets,minutes,difficulty,note,enabled])=>({id,name,group,focus,amount,unit,sets,minutes,difficulty,note,enabled}));
const guides={"palmpress":["Stelle dich hüftbreit auf, die Knie sind locker und die Schultern entspannt.","Führe die Hände auf Brusthöhe zusammen, Fingerspitzen nach oben. Die Ellbogen zeigen leicht nach außen.","Drücke die Handflächen für 2–3 Sekunden mit moderater Kraft gegeneinander. Atme dabei aus und halte den Nacken locker.","Löse den Druck langsam und atme ein. Wiederhole die Bewegung ohne die Schultern hochzuziehen.","Wenn du die Spannung nicht gut halten kannst, drücke weniger stark."],"kneepush":["Gehe in den Vierfüßlerstand auf einem festen, rutschfreien Boden. Setze die Hände etwas breiter als schulterbreit auf.","Bewege die Knie ein wenig nach hinten, bis Kopf, Hüfte und Knie eine gerade Linie bilden. Spanne Bauch und Gesäß leicht an.","Beuge die Arme und senke den Oberkörper langsam ab. Die Ellbogen zeigen schräg nach hinten, nicht senkrecht zur Seite.","Drücke dich beim Ausatmen zurück nach oben. Kopf und Becken bleiben in einer Linie.","Senke dich nur so weit, wie du sicher wieder hochkommst. Bei Bedarf weniger Wiederholungen oder Handflächen-Druck wählen."],"pronew":["Lege dich bäuchlings auf einen angenehmen, festen Boden. Der Kopf bleibt in Verlängerung der Wirbelsäule.","Beuge die Arme so, dass Oberarme und Unterarme ein W bilden; Ellbogen liegen seitlich neben dem Oberkörper.","Ziehe die Schulterblätter sanft zusammen und hebe Hände und Ellbogen ein kleines Stück an.","Halte kurz, atme normal weiter und senke die Arme kontrolliert ab.","Heb den Brustkorb nicht mit Schwung an. Falls Bauchlage unangenehm ist, wähle Schulterblatt-Zug im Stand."],"selfcurl":["Stehe aufrecht, einen Ellbogen seitlich am Körper. Der Unterarm zeigt nach vorne, die Handfläche nach oben.","Lege die andere Hand auf den Unterarm und gib nur leichten Gegendruck.","Beuge den trainierenden Arm langsam, während die andere Hand etwas bremst. Schulter bleibt tief.","Senke den Arm langsam in die Ausgangsposition zurück und löse den Druck.","Wechsle die Seite nach dem Satz. Widerstand so gering halten, dass du normal atmest und die Bewegung sauber bleibt."],"scapular":["Stehe locker mit weichen Knien, die Arme hängen zunächst seitlich.","Beuge die Ellbogen auf ungefähr 90 Grad und führe sie sanft seitlich etwas nach hinten.","Ziehe die Schulterblätter leicht zueinander und nach unten, ohne die Brust übertrieben herauszudrücken.","Halte kurz, atme weiter und bringe die Arme wieder nach vorn.","Langsam und ohne Schwung wiederholen. Keine Bewegung erzwingen oder den Kopf vorschieben."],"minisquat":["Stehe etwas breiter als hüftbreit auf einem ebenen Boden, die Füße zeigen leicht nach außen.","Schiebe das Becken etwas nach hinten und beuge beide Knie nur ein kleines Stück.","Lass die Knie in Richtung der Zehen zeigen und halte das Gewicht auf dem ganzen Fuß.","Drücke dich kontrolliert hoch, ohne die Knie ruckartig durchzustrecken.","Verringere die Tiefe bei Unsicherheit und wähle bei fehlender Balance eine Bodenübung."],"squat":["Stelle die Füße schulterbreit auf, Zehen leicht nach außen, Brust aufrecht. Arme locker nach vorne zur Balance.","Leite die Bewegung ein, indem du Hüfte und Knie beugst, als würdest du dich nach hinten setzen.","Senke dich langsam bis zu einer angenehmen Tiefe. Fersen bleiben am Boden, Knie folgen der Fußrichtung.","Atme aus und drücke dich über beide Füße zurück in den Stand.","Beginne mit kleinen Kniebeugen, wenn der Bewegungsweg zu anspruchsvoll ist; nicht bis zur Erschöpfung trainieren."],"heel":["Stelle die Füße hüftbreit und parallel auf, Gewicht gleichmäßig verteilt.","Hebe beide Fersen langsam um ein kleines Stück, sodass du auf den Fußballen stehst.","Halte kurz die Balance und bleibe im Oberkörper aufrecht. Atme entspannt.","Senke beide Fersen langsam wieder ab. Wiederhole ohne Federn.","Hebe nur so hoch, wie du sicher stehen kannst. Bei unsicherem Gleichgewicht Aufgabe tauschen."],"reverselunge":["Stehe hüftbreit und aufrecht. Setze einen Fuß mit einem kleinen Schritt nach hinten ab.","Beuge beide Knie leicht und halte den Rumpf aufrecht. Das vordere Knie folgt der Fußrichtung.","Drücke dich mit dem vorderen Fuß langsam wieder in den Stand.","Wechsle nach jeder Wiederholung oder nach einem Satz die Seite.","Bleibe bei sehr kleinen Schritten. Bei Knieschmerzen oder unsicherer Balance lieber Mini-Kniebeugen."],"sidelying":["Lege dich seitlich auf den Boden, stütze den Kopf mit dem unteren Arm und beuge das untere Bein leicht.","Das obere Bein bleibt lang, Hüften und Schultern zeigen nach vorne. Spanne den Bauch sanft an.","Hebe das obere Bein langsam ein Stück nach oben, ohne nach hinten zu kippen. Zehen zeigen ungefähr nach vorn.","Senke es kontrolliert wieder ab. Wiederhole und wechsle dann die Seite.","Eine kleine Bewegung reicht; wenn die Hüfte unangenehm zieht oder du den Rücken verdrehst, weniger hoch heben."],"bridge":["Lege dich auf den Rücken und stelle beide Füße hüftbreit auf. Knie gebeugt, Arme neben dem Körper.","Spanne den Bauch sanft an und drücke die Fersen in den Boden.","Hebe das Becken langsam, bis Rumpf und Oberschenkel ungefähr eine Linie bilden; nicht ins Hohlkreuz drücken.","Halte 1–2 Sekunden, atme normal weiter und senke das Becken langsam wieder ab.","Wenn die Höhe unangenehm ist, hebe nur wenige Zentimeter. Die Bewegung kommt aus Hüfte und Gesäß."],"standingbrace":["Stelle dich aufrecht mit lockeren Knien hin. Lass Becken und Schultern in einer natürlichen Position.","Spanne die Bauchmuskeln leicht rundum an, als würdest du den Rumpf stabilisieren.","Halte diese moderate Spannung 3–5 Sekunden und atme ruhig ein und aus.","Löse vollständig und entspanne vor der nächsten Wiederholung.","Nicht den Bauch maximal einziehen und nicht die Luft anhalten."],"bird":["Beginne im Vierfüßlerstand, Hände unter Schultern und Knie unter Hüften; Rücken neutral.","Spanne den Bauch leicht an. Streck langsam einen Arm nach vorn und das gegenüberliegende Bein nach hinten.","Hebe nur bis zur Höhe, bei der Hüfte und Rücken stabil bleiben. Der Blick geht zum Boden.","Halte kurz, führe Arm und Bein zurück und wechsle die Seite.","Wenn die Balance schwierig ist, bewege nur einen Arm oder nur ein Bein."],"deadbug":["Lege dich auf den Rücken, Arme nach oben, Knie gebeugt über den Hüften. Der untere Rücken bleibt angenehm stabil.","Spanne den Bauch leicht an und senke langsam einen Arm und das gegenüberliegende Bein voneinander weg.","Stoppe, bevor dein Rücken ins Hohlkreuz geht. Du musst den Boden nicht erreichen.","Führe Arm und Bein langsam zurück und wechsle die Seite; atme durchgehend.","Leichter: ein Bein allein absenken, Knie stärker gebeugt lassen oder den Fuß kurz aufsetzen."],"kneeplank":["Lege die Unterarme auf den Boden, Ellbogen unter den Schultern. Knie bleiben am Boden.","Schiebe den Oberkörper vor, bis Kopf, Rumpf, Hüfte und Knie ungefähr eine Linie bilden.","Spanne Bauch und Gesäß sanft an und verteile das Gewicht auf beide Unterarme.","Halte für die eingetragene Zeit bei ruhiger Atmung. Setze die Hüfte danach kontrolliert ab und pausiere.","Verkürze auf wenige Sekunden, wenn der Rücken durchhängt oder die Haltung unsicher wird."],"heeltap":["Lege dich auf den Rücken, beide Knie gebeugt, Arme neben dem Körper.","Hebe die Beine so weit an, wie du den Rumpf angenehm stabil halten kannst; alternativ bleibt ein Fuß am Boden.","Senke eine Ferse langsam Richtung Boden und tippe kurz auf.","Hebe sie zurück und wechsle die Seite. Atme entspannt weiter.","Beginne mit einem kleinen Bewegungsweg oder abwechselndem Fersenschieben am Boden."],"crunch":["Lege dich auf den Rücken, Füße aufgestellt, Knie gebeugt, Arme auf der Brust oder neben dem Körper.","Spanne den Bauch an und hebe Kopf und Schulterblätter langsam ein kleines Stück an.","Halte den Nacken locker und lass zwischen Kinn und Brust Platz. Nicht am Kopf ziehen.","Atme aus beim Heben, ein beim langsamen Absenken.","Der untere Rücken bleibt am Boden. Bei Nacken- oder Rückenbeschwerden andere Rumpfübung wählen."],"push":["Beginne im Stütz mit Händen etwa schulterbreit und Füßen am Boden. Kopf, Rücken und Beine bilden eine Linie.","Halte Bauch und Gesäß angespannt und beuge die Arme kontrolliert.","Senke den Oberkörper bis zur gut machbaren Tiefe. Ellbogen zeigen schräg nach hinten.","Drücke dich zurück nach oben, ohne die Hüfte durchhängen zu lassen.","Wenn du nicht sauber hochkommst, nutze Knie-Liegestütze oder eine andere Oberkörperübung."],"situp":["Lege dich auf den Rücken, Knie gebeugt, Füße auf dem Boden. Lege die Arme locker vor der Brust ab.","Spanne den Bauch langsam an und rolle den Oberkörper nur so weit nach oben, wie du ohne Schwung kontrollieren kannst.","Atme beim Anheben aus und halte den Nacken entspannt. Die Füße werden nicht fixiert.","Senke den Oberkörper langsam wieder ab. Keine ruckartige Bewegung.","Wenn Rücken oder Nacken unangenehm reagieren, nutze Dead Bug oder kleine Crunches statt Sit-ups."],"plank":["Stütze dich auf Unterarmen und Zehen ab. Ellbogen bleiben unter den Schultern.","Spanne Bauch und Gesäß an, damit der Körper eine möglichst gerade Linie bildet.","Halte den Nacken neutral und blicke zum Boden. Atme weiter ruhig.","Halte so lange wie gut kontrolliert möglich; setze anschließend die Knie ab.","Bei Hohlkreuz oder nachlassender Form sofort verkürzen oder auf den Knien stützen."],"walk":["Wähle einen ebenen, sicheren Weg oder gehe in einer freien Fläche zu Hause.","Beginne ein paar Minuten locker, bevor du das Tempo nach Wohlbefinden etwas erhöhst.","Lass die Arme natürlich mitschwingen, Blick nach vorn; die Schritte müssen nicht besonders lang sein.","Du solltest noch zusammenhängend sprechen können. Bei Bedarf langsamer gehen oder Pausen machen.","Zum Ende das Tempo schrittweise reduzieren. Die Zeit darf auf mehrere kurze Abschnitte verteilt werden."],"intervalwalk":["Starte einige Minuten mit entspanntem Gehen.","Wechsle etwa zwei Minuten lockeres Gehen und eine Minute etwas zügigeres Gehen ab.","Halte das zügige Tempo so, dass du weiterhin in ganzen Sätzen sprechen kannst.","Wiederhole den Wechsel bis zur eingetragenen Dauer, angepasst an dein Körpergefühl.","Beende mit lockerem Gehen. Wenn du dich müde fühlst, bleibe komplett beim lockeren Tempo."],"side":["Sorge für etwas freie, rutschfeste Fläche. Starte mit lockerem Gehen auf der Stelle.","Mache zwei kleine Schritte nach rechts, dann zwei nach links. Knie bleiben leicht gebeugt.","Wechsle die Seitenfolge mit Gehen auf der Stelle ab; halte die Füße beim Landen weich.","Lass die Arme sanft mitbewegen. Wähle Tempo und Bewegungsgröße so, dass du sprechen kannst.","Mache zwischendurch kurze Pausen oder gehe langsamer weiter, wenn die Belastung zu hoch wird."],"march":["Stehe auf einer ebenen, freien Fläche und beginne abwechselnd die Füße zu heben.","Gehe gleichmäßig auf der Stelle. Hebe Knie nur so hoch, wie es angenehm ist.","Bewege die Arme locker mit und halte den Rumpf aufrecht.","Wechsle nach Wunsch zwischen langsamem und leicht zügigem Gehen, ohne zu hüpfen.","Teile die Dauer bei Bedarf in mehrere kurze Blöcke und lass das Tempo am Ende abklingen."],"mobility":["Stehe entspannt. Kreise die Schultern langsam vorwärts und rückwärts.","Lass die Arme locker nach vorne und seitlich schwingen, ohne sie ruckartig hochzureißen.","Lege die Hände auf die Hüften und beschreibe kleine Hüftkreise in beide Richtungen.","Verlagere das Gewicht von einem Fuß zum anderen und rolle die Füße sanft ab.","Führe jede Bewegung etwa eine halbe bis eine Minute aus; nur so weit, wie sie angenehm ist."],"shoulders":["Stehe stabil, Arme zunächst locker neben dem Körper, Schultern tief.","Kreise die Schultern langsam einige Male vorwärts und rückwärts.","Öffne die Arme seitlich auf eine angenehme Höhe und führe sie locker wieder vor den Körper.","Drehe die Handflächen dann nach vorn, ziehe die Schulterblätter leicht zusammen und löse wieder.","Wiederhole in ruhigem Tempo. Keine Dehnung in Schmerz hinein und nicht ins Hohlkreuz gehen."],"balance":["Stehe mit etwas Abstand zwischen beiden Füßen auf einer freien, ebenen Fläche.","Verlagere dein Gewicht langsam nach links und rechts, ohne einen Fuß heben zu müssen.","Rolle sanft von der Ferse Richtung Fußballen und wieder zurück, nur in einer sicheren Reichweite.","Mache kleine seitliche Schritte und kehre kontrolliert in den Stand zurück.","Behalte beide Füße am Boden, wenn einbeinige Bewegungen unsicher sind. Bei Schwindel stoppen."],"__warmup":["Beginne mit etwa zwei Minuten lockerem Gehen auf der Stelle oder ein paar Schritten im Raum.","Kreise die Schultern und lass die Arme sanft schwingen. Halte die Bewegungen klein und kontrolliert.","Verlagere das Gewicht abwechselnd auf beide Beine und mach einige kleine Seitwärtsschritte.","Steigere die Wärme im Körper behutsam, ohne zu schnaufen. Atme ruhig und halte bei Bedarf kurz an.","Wenn du noch nicht bereit für den Hauptteil bist, wärme dich etwas länger auf."],"__cooldown":["Reduziere das Tempo langsam mit lockerem Gehen und lasse die Atmung ruhiger werden.","Lockere die Hände, Arme und Schultern mit kleinen, entspannten Bewegungen.","Bewege auf Wunsch die Hüften und Beine sanft durch; bleibe in einem angenehmen Bewegungsbereich.","Atme einige Male ruhig und entspanne die Muskulatur. Trinke bei Bedarf Wasser.","Beende das Training ohne zusätzliche Belastungsaufgabe. Erholung ist Teil des Plans."]};
const exerciseRows=[["palmpress","Handflächen-Druck","strength","upper",10,"Wdh.",3,5,"leicht","Drücke deine Handflächen vor der Brust zusammen.",true],["kneepush","Liegestütze auf den Knien","strength","upper",5,"Wdh.",2,5,"normal","Die leichtere Bodenvariante der klassischen Liegestütze.",true],["pronew","W-Heben in Bauchlage","strength","upper",8,"Wdh.",2,5,"normal","Aktiviere den oberen Rücken ohne Gewichte.",true],["selfcurl","Bizepscurls mit Eigenwiderstand (je Seite)","strength","upper",8,"Wdh.",2,5,"leicht","Die zweite Hand gibt sanften Widerstand.",true],["scapular","Schulterblatt-Zug im Stand","strength","upper",12,"Wdh.",3,5,"leicht","Kräftigt die Schulterblattmuskulatur ohne Geräte.",true],["minisquat","Mini-Kniebeugen","strength","lower",10,"Wdh.",3,5,"leicht","Kleine Kniebeugen, kontrolliert und ohne Stuhl.",true],["squat","Kniebeugen","strength","lower",8,"Wdh.",3,5,"normal","Gehe nur so tief, wie du stabil wieder aufstehen kannst.",true],["heel","Wadenheben","strength","lower",12,"Wdh.",3,5,"leicht","Hebe und senke die Fersen im stabilen Stand.",true],["reverselunge","Kleine Ausfallschritte rückwärts (je Bein)","strength","lower",6,"Wdh.",2,5,"normal","Optionale anspruchsvollere Beinübung ohne Springen.",false],["sidelying","Seitliches Beinheben im Liegen (je Seite)","strength","lower",8,"Wdh.",2,5,"leicht","Trainiert seitliche Hüfte und Gesäß am Boden.",true],["bridge","Glute Bridge","strength","lower",10,"Wdh.",3,5,"normal","Beckenheben zur Kräftigung von Gesäß und hinterer Kette.",true],["standingbrace","Bauchspannung im Stand","core","core",8,"Wdh.",2,5,"leicht","Sanfte Rumpfspannung ohne Anhalten des Atems.",true],["bird","Bird Dog (je Seite)","core","core",6,"Wdh.",2,5,"normal","Stabilisiert den Rumpf im Vierfüßlerstand.",true],["deadbug","Dead Bug (je Seite)","core","core",6,"Wdh.",2,5,"normal","Langsame gegengleiche Arm- und Beinbewegungen in Rückenlage.",true],["kneeplank","Unterarmstütz auf den Knien","core","core",20,"Sek.",3,5,"normal","Statisch halten, mit den Knien am Boden.",true],["heeltap","Fersentippen in Rückenlage (je Seite)","core","core",8,"Wdh.",2,5,"leicht","Leichtere Rumpfübung mit einzelnem Bein.",true],["crunch","Kleine Crunches","core","core",8,"Wdh.",2,5,"normal","Nur Schulterblätter leicht vom Boden anheben.",false],["push","Klassische Liegestütze","strength","upper",5,"Wdh.",2,5,"normal","Anspruchsvollere Variante, nur bei sicherer Technik aktivieren.",false],["situp","Sit-ups","core","core",5,"Wdh.",2,5,"normal","Optionale Übung nur bei guter Verträglichkeit.",false],["plank","Unterarmstütz am Boden","core","core",15,"Sek.",3,5,"normal","Statischer Rumpfstütz; Knievariante ist leichter.",false],["walk","Zügiger Spaziergang","cardio","cardio",20,"Min.",1,20,"leicht","Gehen in einem persönlich angenehmen Tempo.",true],["intervalwalk","Spaziergang mit Tempowechsel","cardio","cardio",20,"Min.",1,20,"normal","Wechsel locker und etwas zügiger, ohne Sprints.",true],["side","Low-Impact-Schrittfolge","cardio","cardio",20,"Min.",1,20,"normal","Seitwärtsschritte und Gehen auf der Stelle ohne Sprünge.",true],["march","Gehen auf der Stelle","cardio","cardio",20,"Min.",1,20,"leicht","Ausdauer daheim, ohne Sprünge oder Geräte.",true],["mobility","Ganzkörper-Mobilität","mobility","mobility",5,"Min.",1,5,"leicht","Lockere Gelenke mit kleinen, angenehmen Bewegungen.",true],["shoulders","Schultern und Brust mobilisieren","mobility","mobility",5,"Min.",1,5,"leicht","Sanfte Bewegungen für Schultern und Brustkorb.",true],["balance","Balance und Beweglichkeit","mobility","mobility",5,"Min.",1,5,"leicht","Einfache Gewichtsverlagerungen mit sicherem Stand.",true]];
const defaults=exerciseRows.map(([id,name,group,focus,amount,unit,sets,minutes,difficulty,note,enabled])=>({id,name,group,focus,amount,unit,sets,minutes,difficulty,note,enabled,details:guides[id]}));
const phaseExercise=(id,name,minutes,note)=>({id,name,group:"mobility",focus:"mobility",amount:minutes,unit:"Min.",sets:1,minutes,difficulty:"leicht",note,enabled:true,details:guides[id]});
const warmup=phaseExercise("__warmup","Aufwärmen",5,"Locker gehen oder auf der Stelle marschieren und die Gelenke sanft bewegen.");
const cooldown=phaseExercise("__cooldown","Cool-down",5,"Tempo langsam reduzieren und bei Bedarf angenehm dehnen.");
// Classic bodyweight quest selection. Existing state.version remains 3.
const CLASSIC_STYLE="classic-v1";
const QUEST_SCORE_LEGACY="actual-v1";
const QUEST_SCORE_MODE="actual-v2";
const QUEST_MAX_PENALTY=20;
const QUEST_BASE_XP=20;
const QUEST_MAX_XP=30;
const QUEST_ACTUAL_LIMIT=20000;
const questGoal=q=>Math.max(1,Math.round(q.amount*q.sets));
function questReward(actual,goal,mode=QUEST_SCORE_MODE){
 const ratio=Math.max(0,actual/Math.max(1,goal));
 if(ratio<1){
   const penalty=Math.max(1,Math.ceil(QUEST_MAX_PENALTY*Math.pow(1-ratio,1.5)-1e-10));
   // Prior completed partial entries are evaluated under their original EP rules.
   return mode===QUEST_SCORE_LEGACY?Math.max(0,QUEST_BASE_XP-penalty):-penalty;
 }
 // The optional bonus tops out at 150% completion. No extra points for going further.
 return Math.min(QUEST_MAX_XP,QUEST_BASE_XP+Math.floor(Math.min(.5,ratio-1)*20+1e-10));
}
function resetQuestScore(q){
 if(!classicExercise(q))return false;
 const changed=q.scoreMode!==QUEST_SCORE_MODE||q.xp!==QUEST_BASE_XP||q.actualTotal!=null||q.actualSets!=null;
 q.scoreMode=QUEST_SCORE_MODE;q.xp=QUEST_BASE_XP;delete q.actualTotal;delete q.actualSets;
 return changed;
}
function actualQuest(q){return [QUEST_SCORE_LEGACY,QUEST_SCORE_MODE].includes(q.scoreMode)}
function plannedSets(q){
 const count=Math.max(1,Math.min(10,Math.round(q.sets)));
 const goal=questGoal(q);
 return Array.from({length:count},(_,i)=>Math.floor(goal/count)+(i<goal%count?1:0));
}
function setResultTotal(q,sets){
 if(!Array.isArray(sets)||sets.length!==plannedSets(q).length)return null;
 const n=v=>Number.isInteger(v)&&v>=0&&v<=QUEST_ACTUAL_LIMIT;
 if(amountEachSide(q)){
   if(!sets.every(r=>r&&n(r.left)&&n(r.right)))return null;
   const left=sets.reduce((a,r)=>a+r.left,0),right=sets.reduce((a,r)=>a+r.right,0);
   if(left>QUEST_ACTUAL_LIMIT||right>QUEST_ACTUAL_LIMIT)return null;
   return Math.min(left,right);
 }
 if(!sets.every(r=>r&&n(r.count)))return null;
 const total=sets.reduce((a,r)=>a+r.count,0);
 return total<=QUEST_ACTUAL_LIMIT?total:null;
}
function readQuestResult(q,data){
 if(!q||!data)return null;
 // Each planned set is entered independently; bilateral tasks use both sides.
 const read=k=>{const value=data[k];if(typeof value!=="string"||!value.trim())return null;const n=Number(value);return Number.isInteger(n)&&n>=0&&n<=QUEST_ACTUAL_LIMIT?n:null};
 const side=amountEachSide(q);
 const sets=plannedSets(q).map((_,i)=>side?{left:read("set_"+i+"_left"),right:read("set_"+i+"_right")}:{count:read("set_"+i)});
 const actual=setResultTotal(q,sets);
 if(actual===null)return null;
 return {actual,sets};
}
function recordQuestResult(q,actual,sets=null){
 if(!q||q.status!=="open"||!actualQuest(q)||!Number.isInteger(actual)||actual<0||actual>QUEST_ACTUAL_LIMIT)return false;
 if(sets!==null&&setResultTotal(q,sets)!==actual)return false;
 q.scoreMode=QUEST_SCORE_MODE;q.actualTotal=actual;q.xp=questReward(actual,questGoal(q),q.scoreMode);
 if(sets!==null)q.actualSets=sets.map(r=>({...r}));else delete q.actualSets;
 q.status="done";q.completedAt=new Date().toISOString();q.curveVersion=3;return true;
}
function validQuestScore(q){
 // Completed quests from older releases keep their original, fixed XP.
 if(q.scoreMode==null)return q.actualTotal==null&&[10,15,20].includes(q.xp);
 if(!actualQuest(q)||!classicExercise(q))return false;
 if(q.status==="done")return Number.isInteger(q.actualTotal)&&q.actualTotal>=(q.scoreMode===QUEST_SCORE_LEGACY?1:0)&&q.actualTotal<=QUEST_ACTUAL_LIMIT&&q.xp===questReward(q.actualTotal,questGoal(q),q.scoreMode)&&(q.actualSets==null||setResultTotal(q,q.actualSets)===q.actualTotal);
 if(q.status==="skipped"&&q.actualTotal===0)return q.scoreMode===QUEST_SCORE_LEGACY&&q.xp===0;
 return ["open","skipped"].includes(q.status)&&q.actualTotal==null&&q.xp===QUEST_BASE_XP;
}
const classicIds=new Set(["kneepush","pronew","minisquat","squat","heel","reverselunge","sidelying","bridge","bird","deadbug","kneeplank","heeltap","crunch","push","situp","plank"]);
const defaultIds=new Set(defaults.map(e=>e.id));
const legacyNonClassicIds=new Set(["wall","incline","row","curl","chair","stepup","hip","brace","wallplank","bike"]);
const movementBuckets={
 kneepush:"press",push:"press",pronew:"back",
 minisquat:"squat",squat:"squat",reverselunge:"squat",
 bridge:"hip",sidelying:"hip",heel:"calf",
 situp:"flex",crunch:"flex",heeltap:"flex",
 plank:"stability",kneeplank:"stability",bird:"stability",deadbug:"stability"
};
const bucketFor=e=>movementBuckets[e.exerciseId??e.id]||("custom:"+String(e.exerciseId??e.id));
function classicExercise(e){
 const id=e.exerciseId??e.id;
 return ["upper","lower","core"].includes(e.focus)&&["Wdh.","Sek."].includes(e.unit)&&e.phase!=="warmup"&&e.phase!=="cooldown"&&!legacyNonClassicIds.has(id)&&(!defaultIds.has(id)||classicIds.has(id));
}
const classicDefaults=defaults.filter(classicExercise).map(e=>{
 const next={...e};
 if(["push","situp","crunch","plank"].includes(e.id))next.enabled=true;
 if(["kneepush","pronew","bird","deadbug","kneeplank","bridge"].includes(e.id))next.difficulty="leicht";
 if(e.id==="push")next.note="Klassische Liegestütze. Bei Bedarf auf die Knie wechseln oder weniger Wiederholungen machen.";
 if(e.id==="situp")next.note="Kontrolliert und nur so weit, wie du sicher und beschwerdefrei üben kannst. Bei Bedarf Crunches oder Dead Bug wählen.";
 return next;
});
function classicLibraryMigration(s){
 if(s.questStyle===CLASSIC_STYLE||!Array.isArray(s.exercises))return s;
 // Preserve custom exercises and edited values; update only unchanged built-in settings.
 const before=new Map(defaults.map(e=>[e.id,e]));
 const after=new Map(classicDefaults.map(e=>[e.id,e]));
 s.exercises=s.exercises.map(e=>{
   const old=before.get(e.id),next=after.get(e.id);
   if(!old||!next)return e;
   const updated={...e};
   for(const k of ["enabled","difficulty","note"])if(e[k]===old[k])updated[k]=next[k];
   return updated;
 });
 // Missing templates may have been intentionally deleted: never recreate them.
 s.questStyle=CLASSIC_STYLE;
 return s;
}
// Nutrition lives alongside the existing v3 save, independent of exercise XP.
const foodPortionFactors=[1,1.1,1.15,1.25,1.5,1.75,2];
const nutritionDefaults=()=>({vegetarian:false,maxMinutes:0,portions:1,portionFactor:1,exclude:"",budget:0});
const FOOD=window.QUESTFIT_RECIPES;
const foodKinds=["breakfast","lunch","dinner"],foodLabels={breakfast:"Frühstück",lunch:"Mittagessen",dinner:"Abendessen"},foodCategories={veg:"Vegetarisch",fish:"Fisch",meat:"Fleisch"},dayNames=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const foodById=new Map(FOOD.recipes.map(r=>[r.id,r]));
let nutritionView="plan",nutritionWeekOffset=0;
function addDates(day,amount){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10)}
function foodWeek(){return addDates(weekKey(),nutritionWeekOffset*7)}
function foodPrevWeek(week=foodWeek()){return [...Object.keys(state.mealPlans),weekKey()].filter(w=>w<week).sort().at(-1)}
function foodNextWeek(week=foodWeek()){return [...Object.keys(state.mealPlans),weekKey(),addDates(weekKey(),7)].filter(w=>w>week&&w<=addDates(weekKey(),7)).sort()[0]}
function selectFoodWeek(week){if(!week)return false;nutritionWeekOffset=Math.round((Date.parse(week)-Date.parse(weekKey()))/604800000);return true}
function foodShortDate(day){return new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",timeZone:"Europe/Berlin"}).format(new Date(day+"T12:00:00Z"))}
function foodRandom(key){let seed=2166136261;for(const c of key){seed=Math.imul(seed^c.charCodeAt(0),16777619)}return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function foodShuffled(list,rng){const result=[...list];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
function foodEligible(r,prefs){
 const excluded=prefs.exclude.toLocaleLowerCase("de-DE").split(",").map(v=>v.trim()).filter(Boolean);
 return (!prefs.vegetarian||r.category==="veg")&&(!prefs.maxMinutes||r.minutes<=prefs.maxMinutes)&&!excluded.some(v=>r.ingredients.some(([id])=>FOOD.ingredients[id].name.toLocaleLowerCase("de-DE").includes(v)));
}
function foodTotals(r,factor=1){
 const n={kcal:0,protein:0,fiber:0,cost:0};
 for(const [id,g] of r.ingredients){const x=FOOD.ingredients[id];n.kcal+=x.kcal*g*factor/100;n.protein+=x.protein*g*factor/100;n.fiber+=x.fiber*g*factor/100;n.cost+=x.cost*g*factor/1000}
 return n;
}
function makeFoodWeek(week,prefs=state.nutritionPrefs,variation=""){
 const rng=foodRandom(week+"|"+state.profile.name+"|"+variation),prev=state.mealPlans[addDates(week,-7)],recent=new Set(prev?.slots.flat()||[]),used=new Set(),usedIngredients=new Map(),slots=Array.from({length:7},()=>[]);
 const target={breakfast:["veg","veg","veg","veg","veg","veg","fish"],lunch:["veg","veg","veg","veg","fish","meat","fish"],dinner:["veg","veg","veg","veg","fish","meat","meat"]};
 for(const kind of foodKinds){
  const valid=FOOD.recipes.filter(r=>r.meal===kind&&foodEligible(r,prefs));
  const types=foodShuffled(prefs.vegetarian?Array(7).fill("veg"):target[kind],rng);
  for(let i=0;i<7;i++){
   let candidates=valid.filter(r=>!used.has(r.id));
   const newOnes=candidates.filter(r=>!recent.has(r.id));if(newOnes.length)candidates=newOnes;
   const matching=candidates.filter(r=>r.category===types[i]);if(matching.length)candidates=matching;
   const scored=candidates.map(r=>({r,score:rng()*4+r.ingredients.reduce((a,[id])=>a+Math.min(2,usedIngredients.get(id)||0)*.10,0)})).sort((a,b)=>b.score-a.score);
   const pick=scored[0]?.r;
   slots[i].push(pick?.id||null);
   if(pick){used.add(pick.id);for(const [id] of pick.ingredients)usedIngredients.set(id,(usedIngredients.get(id)||0)+1)}
  }
 }
 return {slots,checked:[],portions:prefs.portions,portionFactor:prefs.portionFactor,budget:prefs.budget};
}
function ensureFoodWeek(week=foodWeek()){
 if(!Object.hasOwn(state.mealPlans,week)){state.mealPlans[week]=makeFoodWeek(week);save()}
 return state.mealPlans[week];
}
function foodSlot(id){
 const match=/^(\d{4}-\d{2}-\d{2}):(\d):([0-2])$/.exec(id||"");if(!match)return null;
 const [,week,d,m]=match,plan=state.mealPlans[week];if(!plan||+d>6)return null;
 return {week,d:+d,m:+m,plan,r:foodById.get(plan.slots[+d][+m])};
}
function foodShop(plan){
 const map=new Map();
 for(const id of plan.slots.flat()){const r=foodById.get(id);if(!r)continue;for(const [key,g] of r.ingredients)map.set(key,(map.get(key)||0)+g*plan.portions*plan.portionFactor)}
 return [...map.entries()].map(([key,g])=>({key,g,...FOOD.ingredients[key]})).sort((a,b)=>a.group.localeCompare(b.group,"de")||a.name.localeCompare(b.name,"de"));
}
function foodAmount(key,g){
 if(key==="egg")return fmt(Math.round(g/55*10)/10)+" Eier (ca. "+fmt(Math.round(g))+" g)";
 if(g>=1000)return fmt(Math.round(g/10)/100)+" kg";
 return fmt(Math.round(g))+" g";
}
function foodPrice(n){return "ca. "+Math.round(n)+" €"}
function foodDayCalories(plan,i){
 const meals=plan.slots[i].map(id=>foodById.get(id)).filter(Boolean);
 return {calories:meals.reduce((sum,r)=>sum+foodTotals(r,plan.portionFactor).kcal,0),complete:meals.length===3};
}
function foodFactor(value){return Number(value).toLocaleString("de-DE",{maximumFractionDigits:2})}
function foodKcal(amount){return fmt(Math.round(amount/10)*10)+" kcal"}
function foodWeekCalories(plan){
 const days=plan.slots.map((_,i)=>foodDayCalories(plan,i)).filter(x=>x.complete);
 return days.length?days.reduce((a,x)=>a+x.calories,0)/days.length:null;
}
function foodCard(week,plan,i,j){
 const id=plan.slots[i][j],r=foodById.get(id),slot=week+":"+i+":"+j,kind=foodKinds[j];
 return '<div class="food-slot"><span class="food-mobile-label">'+foodLabels[kind]+' · '+(j===2?"warm":"kalt")+'</span>'+
 (r?'<button class="food-recipe" type="button" data-action="food-recipe" data-id="'+slot+'"><span class="food-recipe-title">'+esc(r.name)+'</span><span class="food-card-energy">~ '+foodKcal(foodTotals(r,plan.portionFactor).kcal)+'</span><span class="food-recipe-meta">'+r.minutes+' Min. · '+foodCategories[r.category]+' <span aria-hidden="true">›</span></span></button>':'<div class="food-recipe missing">Kein passendes Rezept</div>')+
 button(r?"⇄ Tauschen":"+ Rezept auswählen","food-swap","subtle sm",'data-id="'+slot+'" aria-label="'+foodLabels[kind]+' '+dayNames[i]+' tauschen"')+'</div>';
}
function renderFood(){
 const tabs='<div class="food-tabs">'+button("Wochenplan","food-tab",nutritionView==="plan"?"primary":"subtle",'data-id="plan" aria-pressed="'+(nutritionView==="plan")+'"')+button("Tagebuch","food-tab",nutritionView==="diary"?"primary":"subtle",'data-id="diary" aria-pressed="'+(nutritionView==="diary")+'"')+'</div>';
 if(nutritionView==="diary")return tabs+renderFoodDiary();
 const week=foodWeek(),plan=ensureFoodWeek(week);
 const prevAllowed=!!foodPrevWeek(week),nextAllowed=!!foodNextWeek(week);
 const cost=foodShop(plan).reduce((s,x)=>s+x.cost*x.g/1000,0),filled=plan.slots.flat().filter(id=>foodById.has(id)).length;
 const period=foodShortDate(week)+" – "+dateLabel(addDates(week,6)),weekCalories=foodWeekCalories(plan);
 return heading("Ernährung","Dein abwechslungsreicher Wochenplan. Jeden Montag beginnt eine neue Woche.")+tabs+
 '<section class="panel food-overview"><div class="food-weekbar"><div class="food-week-select">'+button("‹","food-week","sm",'data-id="-1" aria-label="Vorherige Woche" '+(prevAllowed?"":"disabled"))+'<div><span class="eyebrow">'+(nutritionWeekOffset===0?"Aktuelle Woche":nutritionWeekOffset===1?"Nächste Woche":"Vergangene Woche")+'</span><h2>'+esc(period)+'</h2></div>'+button("›","food-week","sm",'data-id="1" aria-label="Nächste Woche" '+(nextAllowed?"":"disabled"))+'</div><div class="food-actions">'+button("Einkaufsliste","food-shopping","primary")+button("Portionen","food-plan-portions","sm")+button("Optionen","food-prefs","sm")+'</div></div>'+
 '<div class="food-summary"><span><strong>'+filled+'/21</strong> Gerichte</span><span><strong>'+plan.portions+'</strong> '+(plan.portions===1?"Person":"Personen")+'</span><span><strong>'+foodFactor(plan.portionFactor)+'×</strong> Rezeptportion</span>'+(weekCalories!==null?'<span class="weekly-energy"><strong>~ '+foodKcal(weekCalories)+'</strong> Ø pro geplantem Tag / Person</span>':'')+'<span><strong>'+foodPrice(cost)+'</strong> Zutatenwert'+(plan.budget?' / '+fmt(plan.budget)+' € Budget':'')+'</span></div>'+
 '<div class="food-grid"><div class="food-grid-header"><span>Tag</span><span>Frühstück <small>kalt</small></span><span>Mittagessen <small>kalt</small></span><span>Abendessen <small>warm</small></span></div>'+
 plan.slots.map((_,i)=>'<div class="food-day '+(addDates(week,i)===dateKey()?"is-today":"")+'"><div class="food-day-label"><strong>'+dayNames[i]+'</strong><small>'+foodShortDate(addDates(week,i))+(addDates(week,i)===dateKey()?" · Heute":"")+'</small><span class="food-day-energy'+(foodDayCalories(plan,i).complete?"":" incomplete")+'">~ '+foodKcal(foodDayCalories(plan,i).calories)+(foodDayCalories(plan,i).complete?"":" · Teilplan")+'</span></div>'+foodKinds.map((_,j)=>foodCard(week,plan,i,j)).join("")+'</div>').join("")+'</div>'+
 '<div class="food-foot"><p class="panel-note">Klicke auf ein Gericht für Zutaten, Nährwertschätzungen und Zubereitung. Frühstück und Mittagessen werden kalt gegessen; manche Gerichte werden dafür vorgekocht. Zutatenpreise sind grobe Planungswerte (verwendete Mengen, keine Packungspreise).</p>'+button("Woche neu planen","food-regenerate-prompt","subtle sm")+'</div></section>'+
 '<p class="panel-note food-note">Kalorienwerte beziehen sich nur auf die drei geplanten Mahlzeiten pro Person, nicht auf den gesamten Tagesbedarf. Getränke, Extras und Snacks kommen gegebenenfalls hinzu. Die kompakteren Basisportionen liegen im Rezeptpool bei etwa 1.800 kcal für die drei Mahlzeiten im Tagesmittel. Das ist kein persönliches Tageslimit. Bei deiner Aktivität können mehr Energie und zusätzliche Mahlzeiten sinnvoll sein. Passe die Mengen an Hunger, Aktivität und Bedarf an, z. B. mit Joghurt, Obst, Nüssen oder Brot. Essen und Gewicht verändern deine EP nicht.</p>';
}
function showFoodRecipe(id){
 const s=foodSlot(id);if(!s?.r){toast("Dieses Rezept ist nicht verfügbar.");return}
 const {r,plan,d,m,week}=s,totals=foodTotals(r,plan.portionFactor),factor=plan.portions*plan.portionFactor;
 const lines=r.ingredients.map(([key,g])=>'<li><span>'+esc(FOOD.ingredients[key].name)+'</span><strong>'+esc(foodAmount(key,g*factor))+'</strong></li>').join("");
 dialog(r.name,dayNames[d]+" · "+foodLabels[foodKinds[m]]+" · "+(m===2?"warm":"kalt")+" · "+r.minutes+" Min. (ggf. zusätzliche Kühlzeit)",'<div class="food-facts"><span><strong>~'+Math.round(totals.kcal/10)*10+'</strong> kcal</span><span><strong>~'+Math.round(totals.protein)+'</strong> g Protein</span><span><strong>~'+Math.round(totals.fiber)+'</strong> g Ballaststoffe</span></div><p class="panel-note">Nährwerte pro Person bei '+foodFactor(plan.portionFactor)+'× Rezeptportion · grob geschätzt</p><h3>Zutaten für '+plan.portions+' '+(plan.portions===1?"Person":"Personen")+'</h3><ul class="food-ingredients">'+lines+'</ul><p class="panel-note">Salz, Pfeffer und Gewürze nach Geschmack; Wasser zum Kochen nach Bedarf. '+foodPrice(totals.cost*plan.portions)+' Zutatenwert für diese Mengen.</p><h3>Zubereitung</h3><ol class="food-instructions">'+r.steps.map(t=>'<li>'+esc(t.trim())+'</li>').join("")+'</ol>'+(m!==2?'<p class="panel-note">Vorgekochte Zutaten rasch abkühlen und gekühlt aufbewahren bzw. transportieren. TK-Beeren nach Packungsangabe zubereiten und abkühlen lassen.</p>':'')+'<div class="form-actions">'+button("Tauschen","food-swap","sm",'data-id="'+id+'"')+button("Schließen","close","primary")+'</div>');
}
function showFoodSwap(id){
 const s=foodSlot(id);if(!s)return;
 const used=new Set(s.plan.slots.flat()),kind=foodKinds[s.m];
 const candidates=FOOD.recipes.filter(r=>r.meal===kind&&!used.has(r.id)&&foodEligible(r,state.nutritionPrefs)).sort((a,b)=>a.name.localeCompare(b.name,"de"));
 if(modal.open)modal.close();
 dialog("Gericht tauschen",dayNames[s.d]+" · "+foodLabels[kind],(candidates.length?'<div class="food-swap-list">'+candidates.map(r=>'<button class="food-swap-option" type="button" data-action="food-swap-confirm" data-id="'+id+':'+r.id+'"><strong>'+esc(r.name)+'</strong><small>'+r.minutes+' Min. · '+foodCategories[r.category]+' · ~ '+foodKcal(foodTotals(r,s.plan.portionFactor).kcal)+'</small></button>').join("")+'</div>':'<p class="panel-note">Keine weiteren passenden Gerichte. Lockere bei Bedarf die Rezeptfilter unter Optionen.</p>')+'<div class="form-actions">'+button("Abbrechen","close","subtle")+'</div>');
}
function replaceFoodSlot(id){
 const parts=(id||"").split(":"),recipe=foodById.get(parts.pop()),s=foodSlot(parts.join(":"));if(!s||!recipe||recipe.meal!==foodKinds[s.m]||s.plan.slots.flat().includes(recipe.id)||!foodEligible(recipe,state.nutritionPrefs))return false;
 s.plan.slots[s.d][s.m]=recipe.id;s.plan.checked=[];commit("Gericht ausgetauscht. Einkaufsliste aktualisiert.");return true;
}
function showFoodShopping(){
 const week=foodWeek(),plan=ensureFoodWeek(week),items=foodShop(plan);
 const groups=[...new Set(items.map(x=>x.group))];
 dialog("Einkaufsliste",foodShortDate(week)+" – "+foodShortDate(addDates(week,6))+" · "+plan.portions+" "+(plan.portions===1?"Person":"Personen"),'<div class="food-shopping-summary"><strong>'+items.length+' Zutaten</strong><span>'+foodPrice(items.reduce((s,x)=>s+x.cost*x.g/1000,0))+' Zutatenwert</span></div><p class="panel-note">Zusammengefasste Mengen für alle geplanten Mahlzeiten. Prüfe deinen Vorrat und kaufe bei Bedarf Packungsgrößen. Änderungen am Plan setzen Häkchen zurück.</p><div class="food-shopping">'+groups.map(group=>'<h3>'+esc(group)+'</h3><div>'+items.filter(x=>x.group===group).map(x=>'<label class="food-shop-row"><input type="checkbox" data-shop-key="'+x.key+'" data-shop-week="'+week+'" '+(plan.checked.includes(x.key)?"checked":"")+'><span>'+esc(x.name)+'</span><strong>'+esc(foodAmount(x.key,x.g))+'</strong></label>').join("")+'</div>').join("")+'</div><div class="form-actions">'+button("Liste kopieren","food-copy","sm",'data-id="'+week+'"')+button("↓ PDF exportieren","food-pdf","primary",'data-id="'+week+'"')+button("Schließen","close","subtle")+'</div>');
}
// A small, dependency-free A4 PDF exporter. All PDF content is ASCII (WinAnsi
// text encoded as hex strings), so byte offsets remain correct in any browser.
function foodPdfHex(text){
 const windows1252={"€":128,"‚":130,"„":132,"…":133,"‘":145,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151};
 return Array.from(String(text),c=>{
  const n=c.codePointAt(0),b=windows1252[c]??(n>=32&&n<=255?n:63);
  return b.toString(16).padStart(2,"0");
 }).join("");
}
function foodPdfWrap(text,max=57){
 const lines=[];let line="";
 for(const word of String(text).split(/\s+/)){
  if(line&&line.length+word.length+1>max){lines.push(line);line=""}
  line+=(line?" ":"")+word;
 }
 if(line)lines.push(line);return lines.length?lines:[""];
}
function buildShoppingPdf(week,plan){
 const items=foodShop(plan),groups=[...new Set(items.map(x=>x.group))],pages=[];
 const formatDate=d=>new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"Europe/Berlin"}).format(new Date(d+"T12:00:00Z"));
 const dateRange=formatDate(week)+" – "+formatDate(addDates(week,6));
 let commands=[],y;
 const text=(x,baseline,value,size=11,bold=false,color="0.13 0.18 0.15")=>{
  commands.push(color+" rg BT /"+(bold?"F2":"F1")+" "+size+" Tf 1 0 0 1 "+x+" "+baseline+" Tm <"+foodPdfHex(value)+"> Tj ET");
 };
 const rule=(baseline)=>commands.push("0.84 0.87 0.84 RG 0.5 w 44 "+baseline+" m 551 "+baseline+" l S");
 const page=()=>{
  commands=[];pages.push(commands);
  text(44,805,"QUESTFIT",10,true,"0.22 0.39 0.18");
  text(44,774,"Einkaufsliste",25,true);
  text(44,753,dateRange+"   |   "+plan.portions+" "+(plan.portions===1?"Person":"Personen")+"   |   "+foodFactor(plan.portionFactor)+"× Rezeptportion",11);
  text(44,734,items.length+" Zutaten  ·  "+foodPrice(items.reduce((sum,x)=>sum+x.cost*x.g/1000,0))+" Zutatenwert (Schätzung)",10,false,"0.32 0.37 0.33");
  rule(721);
  text(64,706,"ZUTAT",9,true,"0.30 0.36 0.30");
  text(422,706,"GESAMTMENGE",9,true,"0.30 0.36 0.30");
  y=685;
 };
 const groupHeader=(group,continued=false)=>{
  commands.push("0.92 0.95 0.91 rg 44 "+(y-5)+" 507 23 re f");
  text(53,y+3,group+(continued?" (Fortsetzung)":""),11,true,"0.22 0.39 0.18");y-=26;
 };
 const row=(item,lines)=>{
  const checked=plan.checked.includes(item.key);
  commands.push("0.38 0.45 0.38 RG 0.8 w 47 "+(y-2)+" 11 11 re S");
  if(checked)commands.push("0.18 0.43 0.20 RG 1.5 w 49 "+(y+3)+" m 51 "+(y+1)+" l 56 "+(y+7)+" l S");
  lines.forEach((line,i)=>text(65,y-i*14,line,10.5,false,checked?"0.42 0.46 0.42":"0.13 0.18 0.15"));
  text(422,y,foodAmount(item.key,item.g),10.5,true);
  y-=Math.max(17,lines.length*14+3);rule(y+11);
 };
 page();
 if(!items.length)text(44,y,"Keine Zutaten im aktuellen Wochenplan.",12);
 for(const group of groups){
  const entries=items.filter(x=>x.group===group);
  if(y-26-Math.max(17,foodPdfWrap(entries[0].name).length*14+3)<61)page();
  groupHeader(group);
  for(const item of entries){
   const lines=foodPdfWrap(item.name);
   if(y-Math.max(17,lines.length*14+3)<61){page();groupHeader(group,true)}
   row(item,lines);
  }
  y-=7;
 }
 // Page footers after pagination is known.
 for(let i=0;i<pages.length;i++){
  commands=pages[i];rule(49);
  text(44,33,"Mengen sind Rezeptmengen, nicht Packungsgrößen. Vorrat vor dem Einkauf prüfen.",8.5,false,"0.36 0.40 0.36");
  text(505,33,(i+1)+" / "+pages.length,9,true);
 }
 const objects=["<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Count "+pages.length+" /Kids ["+pages.map((_,i)=>(5+i*2)+" 0 R").join(" ")+"] >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"];
 pages.forEach((cmd,i)=>{
  const stream=cmd.join("\n")+"\n";
  objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+(6+i*2)+" 0 R >>");
  objects.push("<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream");
 });
 let pdf="%PDF-1.4\n",offsets=[0];
 objects.forEach((object,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+object+"\nendobj\n"});
 const xref=pdf.length;
 pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(offset=>String(offset).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
 return Uint8Array.from(pdf,c=>c.charCodeAt(0));
}
function downloadFoodShoppingPdf(week){
 const plan=state.mealPlans[week];if(!plan)return;
 try{
  const blob=new Blob([buildShoppingPdf(week,plan)],{type:"application/pdf"});
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="QuestFit-Einkaufsliste-"+week+".pdf";
  link.style.display="none";document.body.appendChild(link);
  try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)}
  toast("PDF-Einkaufsliste erstellt.");
 }catch(error){toast("PDF konnte nicht erstellt werden. Bitte versuche es erneut.")}
}

async function copyFoodShopping(week){
 const plan=state.mealPlans[week];if(!plan)return;
 const value="Einkaufsliste "+foodShortDate(week)+" – "+foodShortDate(addDates(week,6))+"\n"+foodShop(plan).map(x=>(plan.checked.includes(x.key)?"✓ ":"□ ")+x.name+" – "+foodAmount(x.key,x.g)).join("\n");
 try{await navigator.clipboard.writeText(value);toast("Einkaufsliste kopiert.")}catch{if(modal.open)modal.close();dialog("Einkaufsliste kopieren","Markiere und kopiere den Text manuell.",'<textarea class="food-copy-text" readonly rows="12">'+esc(value)+'</textarea><div class="form-actions">'+button("Schließen","close","primary")+'</div>')}
}

function showFoodPlanPortions(){
 const week=foodWeek(),p=ensureFoodWeek(week);
 dialog("Portionen dieser Woche","Ändere die Mengen, ohne die Gerichte neu auszulosen. Die Einkaufsliste wird entsprechend neu berechnet.",formWrap("food-plan-portions-form",
 '<input type="hidden" name="week" value="'+week+'">'+
 field("fp-portions","Personen",'<select id="fp-portions" name="portions">'+[1,2,3,4,5,6].map(v=>'<option value="'+v+'" '+(v===p.portions?"selected":"")+'>'+v+'</option>').join("")+'</select>')+
 field("fp-factor","Rezeptportion je Person",'<select id="fp-factor" name="portionFactor">'+foodPortionFactors.map(v=>'<option value="'+v+'" '+(v===p.portionFactor?"selected":"")+'>'+foodFactor(v)+'×</option>').join("")+'</select>')+
 '<label class="check"><input type="checkbox" name="future" checked> Auch für künftige Wochen übernehmen</label><p class="panel-note">1× entspricht den kompakteren Basisportionen (im Rezeptpool ca. 1.800 kcal für drei Mahlzeiten im Tagesmittel). Das ist kein Tageslimit. Bei Hunger oder mehr Aktivität kannst du die Mengen erhöhen oder ergänzen. Die Häkchen der Einkaufsliste werden bei einer Mengenänderung zurückgesetzt.</p>'));
}

function showFoodPrefs(){
 const p=state.nutritionPrefs;
 const select=(name,values,current,labels)=>'<select id="nf-'+name+'" name="'+name+'">'+values.map((v,i)=>'<option value="'+v+'" '+(v===current?"selected":"")+'>'+labels[i]+'</option>').join("")+'</select>';
 dialog("Ernährungsoptionen","Einstellungen für neue Wochen und Rezeptvorschläge. Die angezeigte Woche kannst du danach auf Wunsch neu planen.",formWrap("nutrition-form",
 '<label class="check"><input name="vegetarian" type="checkbox" '+(p.vegetarian?"checked":"")+'> Nur vegetarische Gerichte</label>'+
 field("nf-maxMinutes","Maximale Zubereitungszeit",select("maxMinutes",[0,15,20,30,40,50],p.maxMinutes,["Egal","15 Minuten","20 Minuten","30 Minuten","40 Minuten","50 Minuten"]))+
 '<p class="panel-note">Bei engen Filtern kann ein Platz frei bleiben. Abkühl- und Quellzeit können zusätzlich anfallen.</p>'+
 field("nf-portions","Für wie viele Personen?",select("portions",[1,2,3,4,5,6],p.portions,["1 Person","2 Personen","3 Personen","4 Personen","5 Personen","6 Personen"]))+
 field("nf-portionFactor","Portionsgröße pro Person",select("portionFactor",foodPortionFactors,p.portionFactor,["1× Basisportion","1,1×","1,15×","1,25×","1,5×","1,75×","2×"]))+
 field("nf-exclude","Zutaten ausschließen (optional)",'<input id="nf-exclude" name="exclude" maxlength="200" value="'+esc(p.exclude)+'" placeholder="z. B. Champignons, Paprika">')+
 '<p class="panel-note">Kommagetrennte Wörter werden in Zutatennamen gesucht. Keine Garantie für Allergene oder Spuren; Produktetiketten prüfen.</p>'+
 field("nf-budget","Ungefähres Wochenbudget (€; 0 = egal)",'<input id="nf-budget" name="budget" type="number" step="1" min="0" max="2000" value="'+p.budget+'">')+
 '<p class="panel-note">Das Budget wird nur zum Vergleich angezeigt, nicht als strikter Filter. Portionsgrößen sind anpassbar; iss bei Hunger zusätzlich.</p>'));
}
function nutritionValid(s){
 if(s.nutritionPrefs!=null){const p=s.nutritionPrefs;if(typeof p!=="object"||typeof p.vegetarian!=="boolean"||![0,15,20,30,40,50].includes(p.maxMinutes)||!Number.isInteger(p.portions)||!num(p.portions,1,6)||!foodPortionFactors.includes(p.portionFactor)||typeof p.exclude!=="string"||p.exclude.length>200||!num(p.budget,0,2000))return false}
 if(s.mealPlans!=null){if(typeof s.mealPlans!=="object"||Array.isArray(s.mealPlans))return false;
 for(const [week,p] of Object.entries(s.mealPlans)){
  if(!dateValid(week)||weekKey(week)!==week||!p||!Array.isArray(p.slots)||p.slots.length!==7||!p.slots.every(row=>Array.isArray(row)&&row.length===3&&row.every(id=>id===null||idValid(id)))||!Array.isArray(p.checked)||!p.checked.every(id=>idValid(id))||!Number.isInteger(p.portions)||!num(p.portions,1,6)||!foodPortionFactors.includes(p.portionFactor)||!num(p.budget,0,2000))return false;
 }}
 return true;
}

const fresh=()=>{const p=window.QF_REMOTE.initialProfile;return {version:3,questStyle:CLASSIC_STYLE,profile:{name:p.name,start:p.start,target:p.target,workoutMinutes:40,difficulty:"normal",stepGoal:8000},exercises:classicDefaults.map(e=>({...e})),days:{},weights:[{id:uid(),date:dateKey(),value:p.start}],meals:[],steps:{},swims:{},mealPlans:{},nutritionPrefs:nutritionDefaults()}};
const defaultFocus=e=>e.group==="strength"?"upper":e.group;
function upgrade(s){
 if(!s||typeof s!=="object")return s;
 if(s.version===1){
  const legacy=s.exercises||[];
  const legacyById=new Map(legacyDefaults.map(e=>[e.id,e]));
  const updated=legacy.map(e=>{
   const old=legacyById.get(e.id),newer=legacyV2Defaults.find(x=>x.id===e.id);
   if(old&&newer&&Object.keys(old).every(k=>e[k]===old[k]))return {...newer};
   return {...e,focus:newer?.focus||defaultFocus(e),sets:e.unit==="Min."?1:2,minutes:e.unit==="Min."?Math.min(e.amount,45):5};
  });
  const added=legacyV2Defaults.filter(e=>!legacyById.has(e.id)&&!updated.some(x=>x.id===e.id));
  s.exercises=[...updated,...added];s.profile={...s.profile,workoutMinutes:40,difficulty:"normal",stepGoal:8000};s.steps={};
  if(s.days?.[dateKey()]&&!s.days[dateKey()].quests.some(q=>q.status==="done"))delete s.days[dateKey()];
  for(const d of Object.values(s.days||{})){d.kind=d.rest?"recovery":"strength";for(const q of d.quests){q.sets=1;q.minutes=q.unit==="Min."?Math.min(q.amount,120):2;q.focus=defaultFocus(q);q.phase="exercise"}}
  s.version=2;
 }
 if(s.version===2){
  const replacements={wall:"palmpress",incline:"kneepush",row:"pronew",curl:"selfcurl",chair:"minisquat",stepup:"reverselunge",hip:"sidelying",brace:"standingbrace",wallplank:"kneeplank",bike:"march"};
  const oldById=new Map(legacyV2Defaults.map(e=>[e.id,e])),newById=new Map(defaults.map(e=>[e.id,e]));
  const mapped=[],ids=new Set();
  for(const old of s.exercises||[]){
   const previous=oldById.get(old.id),newer=newById.get(replacements[old.id]||old.id);
   let next=old;
   if(previous&&newer){
    if(replacements[old.id])next={...newer,enabled:old.enabled===previous.enabled?newer.enabled:old.enabled};
    else next={...newer,amount:old.amount,unit:old.unit,sets:old.sets,minutes:old.minutes,difficulty:old.difficulty,enabled:old.enabled,note:old.note===previous.note?newer.note:old.note};
   }else next={...old,details:Array.isArray(old.details)?old.details:[old.note||"Eigene Übung: Wähle eine kontrollierte, beschwerdefreie Ausführung."]};
   if(!ids.has(next.id)){mapped.push(next);ids.add(next.id)}
  }
  for(const e of defaults)if(!ids.has(e.id))mapped.push({...e});
  s.exercises=mapped;
  for(const d of Object.values(s.days||{}))for(const q of d.quests){
   if(q.status==="done")q.curveVersion=2;
   const source=newById.get(q.exerciseId);const match=source&&source.name===q.name;
   q.details=match?source.details:guides[q.exerciseId]&&q.phase!=="exercise"?guides[q.exerciseId]:[q.note||"Diese Aufgabe stammt aus einem früheren Spielstand."];
  }
  const today=s.days?.[dateKey()];
  if(today){
   if(!today.quests.some(q=>q.status==="done"))delete s.days[dateKey()];
   else for(const q of today.quests)if(q.status==="open"){
    const replacement=newById.get(replacements[q.exerciseId]||q.exerciseId)||[warmup,cooldown].find(e=>e.id===q.exerciseId);
    if(replacement&&(replacements[q.exerciseId]||oldById.has(q.exerciseId)||q.phase!=="exercise")){
     const keepTime=q.unit==="Min."&&replacement.unit==="Min.";
     Object.assign(q,{exerciseId:replacement.id,name:replacement.name,group:replacement.group,focus:replacement.focus,amount:keepTime?q.amount:replacement.amount,unit:replacement.unit,sets:keepTime?1:replacement.sets,minutes:keepTime?q.minutes:replacement.minutes,note:replacement.note,details:replacement.details});
    }
   }
  }
  for(const e of Object.values(s.steps||{}))if(e.settled)e.ruleVersion=2;
  s.swims={};s.version=3;
 }
 if(s.version===3){if(s.mealPlans==null)s.mealPlans={};if(s.nutritionPrefs==null)s.nutritionPrefs=nutritionDefaults();return classicLibraryMigration(s)}
 return s;
}
function load(){
 try{const source=window.QF_REMOTE.candidate??window.QF_REMOTE.state;return source?upgrade(JSON.parse(JSON.stringify(source))):fresh()}catch{return null}
}
let state=load(), page="quests",toastTimer,filter="alle";
let revision=window.QF_REMOTE.revision,lastCommitted=window.QF_REMOTE.state?JSON.stringify(window.QF_REMOTE.state):"",pending=null,inFlight=false,conflict=false,retryTimer=null;
function status(message,error=false){const el=$("#sync-status");el.textContent=message;el.classList.toggle("sync-error",error)}
function save(){
 if(conflict){status("Konflikt · Backup sichern",true);return false}
 const snapshot=JSON.stringify(state);
 if(!inFlight&&snapshot===lastCommitted){pending=null;status("Cloud gespeichert");return true}
 pending=snapshot;status("Speichere …");flushRemote();return true;
}
async function flushRemote(){
 if(inFlight||!pending||conflict)return;
 if(retryTimer){clearTimeout(retryTimer);retryTimer=null}
 inFlight=true;const snapshot=pending;pending=null;
 try{
  const result=await window.QF_REMOTE.transport.save(revision,JSON.parse(snapshot));
  if(result.conflict){pending=pending||snapshot;conflict=true;status("Anderes Gerät hat gespeichert",true);$("#reload-cloud").hidden=false;toast("Ein neuerer Cloud-Spielstand existiert. Sichere bei Bedarf ein Backup, bevor du den Serverstand lädst.");return}
  revision=result.revision;lastCommitted=snapshot;
  status(pending?"Speichere …":"Cloud gespeichert");
 }catch(error){pending=pending||snapshot;status("Nicht gespeichert · erneut versuchen",true);clearTimeout(retryTimer);retryTimer=setTimeout(()=>{retryTimer=null;flushRemote()},5000)}
 finally{inFlight=false;if(pending&&!conflict&&!retryTimer)queueMicrotask(flushRemote)}
}
async function refreshRemote(){
 if(conflict||pending||inFlight||modal.open||document.hidden||["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName))return;
 try{const info=await window.QF_REMOTE.transport.get();if(info.revision>revision&&!pending&&!inFlight&&!modal.open){const next=upgrade(info.state);if(!validBackup(next))return;state=next;revision=info.revision;lastCommitted=JSON.stringify(info.state);render();if(!pending&&!inFlight&&!conflict)status("Cloud synchronisiert")}}catch{}
}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3400)}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function pool(focus,lightOnly=false){return state.exercises.filter(x=>x.enabled&&classicExercise(x)&&((state.profile.difficulty==="normal"&&!lightOnly)||x.difficulty==="leicht")&&(!focus||x.focus===focus))}
function makeQuest(e,overrides={}){return {id:uid(),exerciseId:e.id,name:e.name,group:e.group,focus:e.focus,amount:e.amount,unit:e.unit,sets:e.sets||1,minutes:e.minutes??5,note:e.note,details:[...(e.details||[])],xp:20,status:"open",phase:"exercise",...overrides}}
function exerciseQuest(focus,exclude=[],blockedBuckets=[],kind=kindForDate(questDayKey())){
 const light=kind!=="strength";
 const e=shuffle(pool(focus,light).filter(e=>!exclude.includes(e.id)&&!blockedBuckets.includes(bucketFor(e))))[0];
 if(!e)return null;
 return makeQuest(e,{...(light?{sets:1,minutes:Math.min(e.minutes,4)}:{}),xp:QUEST_BASE_XP,scoreMode:QUEST_SCORE_MODE});
}
function kindForDate(key){const wd=new Date(key+"T12:00:00Z").getUTCDay();return wd===0?"recovery":[1,3,5].includes(wd)?"strength":"cardio"}
const kindNames={strength:"Ganzkörpertraining",cardio:"Leichte Körpergewichtsübungen",recovery:"Optionale Erholung"};
function plan(kind,excluded=[],maxCount=null){
 const light=kind!=="strength",target=state.profile.workoutMinutes;
 const fullCount=kind==="recovery"?2:light?3:target===30?5:target===35?6:target===40?6:7;
 const count=Math.max(0,Math.min(maxCount??Infinity,fullCount));
 const candidates=shuffle(pool(null,light).filter(e=>!excluded.includes(e.id)));
 const usedBuckets=new Set(excluded.map(id=>movementBuckets[id]||("custom:"+id)));
 let chosen=[];
 function add(e){
   if(!e||chosen.length>=count||chosen.some(x=>x.id===e.id)||usedBuckets.has(bucketFor(e)))return;
   chosen.push(e);usedBuckets.add(bucketFor(e));
 }
 // Always try to balance upper body, legs and core before adding more exercises.
 for(const focus of shuffle(kind==="recovery"?["lower","core"]:["upper","lower","core"])){
   add(candidates.find(e=>e.focus===focus&&!usedBuckets.has(bucketFor(e))));
 }
 // Distribute additional quests to the currently least-represented muscle group.
 while(chosen.length<count){
   const f=["upper","lower","core"].sort((a,b)=>chosen.filter(e=>e.focus===a).length-chosen.filter(e=>e.focus===b).length);
   const next=f.map(focus=>candidates.find(e=>e.focus===focus&&!chosen.some(x=>x.id===e.id)&&!usedBuckets.has(bucketFor(e)))).find(Boolean);
   if(!next)break;add(next);
 }
 // Strength plans are time budgets including generously timed rest, not timers or compulsory quotas.
 const budget=count===0?0:Math.min(target,Math.round(target*chosen.length/fullCount));
 return chosen.map((e,i)=>{
   const minutes=light?Math.min(e.minutes,4):Math.max(1,Math.floor(budget/Math.max(1,chosen.length))+(i<budget%Math.max(1,chosen.length)?1:0));
   return makeQuest(e,{sets:light?1:e.sets,minutes,xp:QUEST_BASE_XP,scoreMode:QUEST_SCORE_MODE});
 });
}
function classicizeToday(d){
 if(d.questStyle===CLASSIC_STYLE&&!d.quests.some(q=>q.status==="open"&&!classicExercise(q)))return false;
 const kept=d.quests.filter(q=>q.status!=="open");
 if(!kept.length){
   d.quests=plan(d.kind);
 }else{
   // Do not discard completed or deliberately skipped entries (or their XP).
   // Replace only open legacy tasks, without increasing the day's planned quest count.
   const open=d.quests.filter(q=>q.status==="open"&&classicExercise(q));
   const previousCount=d.quests.length;
   const remaining=Math.max(0,previousCount-kept.length-open.length);
   const next=plan(d.kind,[...kept,...open].map(q=>q.exerciseId),remaining);
   d.quests=[...kept,...open,...next];
 }
 d.questStyle=CLASSIC_STYLE;
 return true;
}
function daily(key=dateKey()){
 if(!allowedQuestDay(key))return null;
 if(!state.days[key]){const kind=kindForDate(key);state.days[key]={date:key,rest:kind==="recovery",kind,questStyle:CLASSIC_STYLE,quests:plan(kind),...(key!==dateKey()?{createdLate:true}:{})};save()}
 else{
   let changed=classicizeToday(state.days[key]);
   for(const q of state.days[key].quests)if(q.status==="open"&&resetQuestScore(q))changed=true;
   if(changed)save();
 }
 return state.days[key];
}
function viewedDay(){return daily(questDayKey())}
function allQuests(){return Object.values(state.days).flatMap(d=>d.quests)}

function legacyStepDelta(count,goal,paused=false){if(paused)return 0;if(count<goal)return -Math.ceil(40*Math.pow((goal-count)/goal,1.5));return 20+(count>goal?Math.min(3,1+Math.floor((count-goal)/1000)):0)}
function stepDelta(count,goal,paused=false){
 if(paused)return 0;
 if(count<=goal)return legacyStepDelta(count,goal,false);
 const excess=count-goal;
 const extra=excess<2000?Math.min(3,1+Math.floor(excess/1000)):3+Math.min(7,Math.floor((excess-2000)*7/10000));
 return 20+extra;
}
function levelCost(level){return Math.round(100*Math.pow(1.1,level-1))}
function levelInfo(xp){let level=1,floor=0;while(xp-floor>=levelCost(level)){floor+=levelCost(level);level++}const cost=levelCost(level);return {level,floor,cost,progress:xp-floor}}
function convertLegacyXp(xp){const oldLevel=1+Math.floor(xp/100),oldProgress=xp%100;let floor=0;for(let i=1;i<oldLevel;i++)floor+=levelCost(i);const cost=levelCost(oldLevel);return floor+Math.min(cost-1,Math.round(oldProgress/100*cost))}
function weekKey(day=dateKey()){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)}
function swimWeek(day=dateKey()){return Object.values(state.swims).filter(a=>weekKey(a.date)===weekKey(day)).sort((a,b)=>a.date.localeCompare(b.date))}
function swimReward(day){return swimWeek(day).filter(a=>a.xp>0).length<2?25:0}
function settleStep(entry,when=new Date().toISOString()){
 if(entry.settled)return false;
 entry.settled=true;entry.settledAt=when;entry.ruleVersion=3;entry.delta=stepDelta(entry.count,entry.goal,entry.paused);
 return true;
}
function settlePastSteps(){let changed=false;for(const e of Object.values(state.steps).sort((a,b)=>a.date.localeCompare(b.date))){if(e.date<dateKey()&&!e.settled){settleStep(e);changed=true}}if(changed)save()}

function scoreEvents(){
 const events=[];
 for(const d of Object.values(state.days))for(const q of d.quests){if(q.status==="done")events.push({time:q.completedAt||d.date+"T12:00:00Z",delta:q.xp,id:q.id,type:"quest",legacy:q.curveVersion===2})}
 for(const e of Object.values(state.steps)){if(e.settled)events.push({time:e.settledAt,delta:e.delta,id:e.date,type:"step",legacy:e.ruleVersion===2})}
 for(const a of Object.values(state.swims)){events.push({time:a.recordedAt,delta:a.xp,id:a.date,type:"swim",legacy:false})}
 return events.sort((a,b)=>Number(b.legacy)-Number(a.legacy)||a.time.localeCompare(b.time)||a.type.localeCompare(b.type)||a.id.localeCompare(b.id));
}
function stats(){
 const done=allQuests().filter(q=>q.status==="done"&&q.actualTotal!==0);
 let xp=0,earned=0,stepNet=0,converted=false;const applied={},questApplied={};
 for(const ev of scoreEvents()){
  if(!ev.legacy&&!converted){xp=convertLegacyXp(xp);converted=true}
  const previous=xp;
  if(ev.delta>=0){xp+=ev.delta;earned+=ev.delta}else{const floor=ev.legacy?Math.floor(xp/100)*100:levelInfo(xp).floor;xp=Math.max(floor,xp+ev.delta)}
  if(ev.type==="step"){applied[ev.id]=xp-previous;stepNet+=xp-previous}
  if(ev.type==="quest")questApplied[ev.id]=xp-previous;
 }
 if(!converted)xp=convertLegacyXp(xp);
 const info=levelInfo(xp),ranks=["Rekrut","Entdecker","Abenteurer","Wächter","Veteran","Held","Legende"];
 return {done:done.length,xp,earned,...info,rank:ranks[Math.min(ranks.length-1,Math.floor((info.level-1)/3))],active:new Set([...Object.values(state.days).filter(d=>d.quests.some(q=>q.status==="done"&&q.actualTotal!==0)).map(d=>d.date),...Object.keys(state.swims)]).size,stepNet,applied,questApplied};
}
function signed(n){return n>0?"+"+n:n<0?"−"+Math.abs(n):"0"}
function weight(){let sorted=[...state.weights].sort((a,b)=>a.date.localeCompare(b.date));return sorted.length?sorted.at(-1).value:state.profile.start}
function weightPercent(){let {start,target}=state.profile;return start===target?100:clamp((start-weight())/(start-target)*100,0,100)}
function heading(title,subtitle,actions=""){return '<div class="page-heading"><div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+actions+'</div>'}
function button(label,action,style="",extra=""){return '<button class="button '+style+'" data-action="'+action+'" '+extra+'>'+label+'</button>'}
function metric(symbol,value,label,color=""){return '<div class="metric"><div class="metric-symbol '+color+'" aria-hidden="true">'+symbol+'</div><div><strong>'+value+'</strong><small>'+label+'</small></div></div>'}
function fmtAmount(q){return (q.sets>1? q.sets+" × ":"")+fmt(q.amount)+" "+q.unit}
function resultAmount(q){return fmt(q.actualTotal)+" / "+fmt(questGoal(q))+" "+q.unit}
function amountEachSide(q){return /je\s+(Seite|Bein|Arm)/i.test(q.name)}
function currentQuest(id,day=questDayKey()){return allowedQuestDay(day)?state.days[day]?.quests.find(x=>x.id===id):null}
function questAwardText(q,actual){
 const raw=questReward(actual,questGoal(q),QUEST_SCORE_MODE);
 if(raw<0){
   const possible=Math.max(raw,-stats().progress);
   return signed(raw)+" EP"+(possible!==raw?" · mit Level-Schutz: "+signed(possible)+" EP":" · Ziel nicht erreicht");
 }
 return signed(raw)+" EP"+(raw===QUEST_BASE_XP?" · Ziel erreicht":" · "+signed(raw-QUEST_BASE_XP)+" Bonus-EP");
}
function actualSummary(q,result){
 if(!result)return "Bitte alle Sätze mit ganzen Zahlen ausfüllen (0, wenn nicht gemacht).";
 const side=amountEachSide(q);
 if(side){
   const left=result.sets.reduce((a,r)=>a+r.left,0),right=result.sets.reduce((a,r)=>a+r.right,0);
   return "Links "+fmt(left)+" · rechts "+fmt(right)+" · Wertung "+fmt(result.actual)+" / "+fmt(questGoal(q))+" "+q.unit+" je Seite";
 }
 return fmt(result.actual)+" / "+fmt(questGoal(q))+" "+q.unit+" insgesamt";
}
function questResultDialog(q){
 if(!q||q.status!=="open"||!actualQuest(q))return;
 const day=questDayKey(),goal=questGoal(q),unit=q.unit==="Sek."?"Sekunden":"Wiederholungen",side=amountEachSide(q);
 const targets=plannedSets(q);
 const input=(key,n,label)=>field(key,label,'<input id="'+key+'" name="'+key+'" data-quest-input="true" type="number" min="0" max="'+QUEST_ACTUAL_LIMIT+'" step="1" inputmode="numeric" required value="'+n+'">');
 const rows=targets.map((n,i)=>'<div class="result-set"><div class="result-set-title"><strong>Satz '+(i+1)+'</strong><span>Geplant: '+fmt(n)+' '+q.unit+(side?' je Seite':'')+'</span></div>'+(side?'<div class="form-grid">'+input("set_"+i+"_left",n,"Links ("+unit+")")+input("set_"+i+"_right",n,"Rechts ("+unit+")")+'</div>':input("set_"+i,n,"Geschafft ("+unit+")"))+'</div>').join("");
 const initial={actual:goal,sets:targets.map(n=>side?{left:n,right:n}:{count:n})};
 dialog("Ergebnis eintragen",q.name+" · "+dateLabel(day)+" · Ziel: "+fmtAmount(q)+(side?" je Seite":""),formWrap("quest-result-form",'<input type="hidden" name="questId" value="'+q.id+'"><input type="hidden" name="date" value="'+day+'">'+rows+'<section class="panel quest-result-preview"><div class="section-title"><h3>Deine EP</h3><span class="xp" id="quest-xp-preview" role="status">'+esc(questAwardText(q,goal))+'</span></div><p id="quest-actual-summary" class="panel-note">'+esc(actualSummary(q,initial))+'</p><p class="panel-note">+20 EP ab '+fmt(goal)+' '+q.unit+(side?' je Seite':'')+'; +30 EP ab '+fmt(Math.ceil(goal*1.5))+' '+q.unit+(side?' je Seite':'')+'. Bei weniger als dem Ziel: bis −20 EP mit Level-Schutz.'+(side?' Bei verschiedenen Seiten zählt die niedrigere Gesamtsumme, nicht die Summe beider Seiten.':'')+' Mehr ist freiwillig; du kannst ohne Abzug aussetzen.</p></section><div class="form-actions" style="justify-content:flex-start">'+button("Aussetzen (0 EP)","skip","subtle sm",'type="button" data-id="'+q.id+'"')+'</div>',"Ergebnis speichern"));
}
function resultDetail(q){
 if(!Array.isArray(q.actualSets))return "";
 const parts=q.actualSets.map((r,i)=>"Satz "+(i+1)+": "+(amountEachSide(q)?fmt(r.left)+"/"+fmt(r.right)+" L/R":fmt(r.count))+" "+q.unit);
 return '<p class="quest-set-summary">'+esc(parts.join(" · "))+'</p>';
}
function guideDetails(details){
 if(!Array.isArray(details)||!details.length)return "";
 return '<details class="exercise-details"><summary>Ausführung &amp; Tipps</summary><ol>'+details.map(d=>'<li>'+esc(d)+'</li>').join("")+'</ol></details>';
}
function questCard(q,s){const g=groups[q.group]||groups.mobility;const raw=q.status==="skipped"?0:q.xp,applied=q.status==="done"?(s?.questApplied[q.id]??raw):raw;return '<article class="quest '+q.status+'" data-quest-id="'+q.id+'"><div class="quest-icon '+g.color+'" aria-hidden="true">'+g.icon+'</div><div><h3>'+esc(q.name)+'</h3><p><strong>'+esc(fmtAmount(q))+'</strong> · '+g.label+' · ca. '+fmt(q.minutes)+' Min.'+'</p>'+(q.note?'<p>'+esc(q.note)+'</p>':'')+(actualQuest(q)&&Number.isInteger(q.actualTotal)?'<p class="accent">Erfasst: '+esc(resultAmount(q))+(amountEachSide(q)?' je Seite':'')+'</p>':'')+(q.status==="done"?resultDetail(q):'')+(q.swimDate&&q.status==="done"?'<p class="accent">✓ Schwimmen angerechnet</p>':'')+guideDetails(q.details)+'</div><div class="quest-action"><span class="'+(applied<0||raw<0?"penalty":"xp")+'">'+signed(applied)+' EP</span>'+(q.status==="done"&&applied!==raw?'<span class="panel-note">Level-Schutz ('+signed(raw)+' EP)</span>':"")+(q.status==="open"?button(actualQuest(q)?"Ergebnis eintragen":"Erledigt","done","primary",'data-id="'+q.id+'"')+'<button class="textlink" data-action="adjust" data-id="'+q.id+'">Anpassen</button>':q.status==="done"?'<span class="pill">'+(actualQuest(q)&&q.actualTotal===0?'Nicht geschafft':actualQuest(q)&&q.actualTotal<questGoal(q)?'Teilziel erfasst':'✓ Erledigt')+'</span><button class="textlink" data-action="undo" data-id="'+q.id+'">Rückgängig</button>':'<span class="pill inactive">Ausgesetzt</span><button class="textlink" data-action="restore" data-id="'+q.id+'">Reaktivieren</button>')+'</div></article>'}
function goalCard(){const {start,target}=state.profile;return '<section class="panel"><div class="eyebrow">Gewichtsentwicklung</div><div class="weight-big">'+fmt(weight())+' <span>kg</span></div><div class="bar" role="progressbar" aria-label="Gewichtsverlauf zum persönlichen Ziel" aria-valuenow="'+Math.round(weightPercent())+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+weightPercent()+'%"></span></div><div class="mini-labels"><span>Start: '+fmt(start)+' kg</span><span>Ziel: '+fmt(target)+' kg</span></div><div class="progress-sub"><span>Persönliches Ziel</span><strong>'+Math.round(weightPercent())+'%</strong></div><div style="margin-top:15px">'+button("+ Gewicht eintragen","add-weight","wide")+'</div><p class="panel-note">Gewicht ist nur ein Teil deines Fortschritts. Dafür gibt es keine EP.</p></section>'}

function stepsCard(day=dateKey()){
 const e=state.steps[day],goal=e?.goal??state.profile.stepGoal;
 const today=day===dateKey();
 const value=e?.count??null,pc=value===null?0:clamp(value/goal*100,0,100);
 let description=e?.paused?"Tagesziel pausiert · keine Wertung":e?.settled?"Tagesabschluss: "+signed(stats().applied[e.date]??0)+" EP":value===null?"Noch kein Schrittstand eingetragen":value>=goal?"Ziel erreicht · "+signed(stepDelta(value,goal))+" EP beim Abschluss":"Noch "+fmt(goal-value)+" Schritte bis zum Ziel · "+signed(stepDelta(value,goal))+" EP beim Abschluss";
 return '<section class="panel steps-card"><div class="section-title"><h3>Schritte '+(today?"heute":"gestern")+'</h3><span class="pill">'+fmt(goal)+' Ziel</span></div><div class="weight-big">'+(value===null?"–":fmt(value))+' <span>Schritte</span></div><div class="bar" role="progressbar" aria-label="Schritte am ausgewählten Tag" aria-valuenow="'+Math.round(pc)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+pc+'%"></span></div><p class="panel-note">'+description+'</p><div class="stack" style="margin-top:13px">'+(e?.settled&&page==="steps"?'<span class="pill">✓ Abgeschlossen</span>':button(e?.settled?"Schritte ansehen":"Schritte eintragen",e?.settled?"go-steps":"add-steps","wide primary",'data-id="'+day+'"'))+(e&&!e.settled&&today?button("Tagesabschluss","settle-today","wide sm"):"")+'</div></section>';
}

function swimCard(day=dateKey()){
 const entries=swimWeek(day),hits=entries.filter(a=>a.xp>0).length,logged=!!state.swims[day];
 return '<section class="panel swim-card"><div class="section-title"><h3>Schwimmen diese Woche</h3><span class="pill">'+hits+' / 2</span></div><div class="swim-markers">'+[0,1].map(i=>'<div class="swim-marker '+(i<hits?"earned":"")+'"><span>'+(i<hits?"✓":"≈")+'</span><strong>'+(i<hits?"Geschafft":"Einheit "+(i+1))+'</strong><small>+25 EP</small></div>').join("")+'</div><p class="panel-note">Freiwilliger Wochenbonus · '+hits*25+' / 50 EP. Schwimmen darf dein Ausdauertraining ersetzen.</p><div style="margin-top:13px">'+(logged&&page==="swim"?button("Einheit bearbeiten","edit-swim","wide",'data-id="'+dateKey()+'"'):button(logged?"Schwimmverlauf":"Schwimmen eintragen",logged?"go-swim":"add-swim","wide",'data-id="'+day+'"'))+'</div></section>';
}
function renderSwim(){
 const entries=Object.values(state.swims).sort((a,b)=>b.date.localeCompare(a.date)),week=swimWeek();
 return heading("Schwimmen","Zwei freiwillige Schwimmeinheiten pro Woche. Bonus-EP unabhängig von Tempo und Dauer.",button("+ Einheit eintragen","add-swim","primary"))+
 '<div class="metrics">'+metric("≈",week.length,"Einheiten diese Woche")+metric("✦",week.reduce((a,e)=>a+e.xp,0)+" EP","Wochenbonus","purple")+metric("◈",entries.length,"Einheiten gesamt","amber")+'</div>'+
 '<div class="two-col"><div class="stack">'+swimCard()+'<section class="panel"><h3>Wochenregeln</h3><p class="panel-note">Die ersten zwei erfassten Schwimmtage pro Woche geben je 25 EP. Eine Woche läuft von Montag bis Sonntag. Weitere Einheiten können protokolliert werden, bringen aber keine zusätzlichen EP.</p><p class="panel-note">Schwimmen ist eine separate Bonusaktivität. An Schwimmtagen kannst du die Körpergewichtsquests reduzieren oder einen Erholungstag wählen.</p></section></div>'+
 '<section class="panel"><div class="section-title"><h2>Schwimmtagebuch</h2><span class="count">'+entries.length+' Einheiten</span></div>'+(entries.length?entries.slice(0,90).map(a=>'<div class="list-row"><div><strong>'+dateLabel(a.date)+'</strong><small>'+fmt(a.minutes)+' Minuten'+(a.replacedQuestId?" · Ausdauerquest angerechnet":"")+'</small>'+(a.note?'<small>'+esc(a.note)+'</small>':'')+'</div><div class="row-actions"><span class="xp">+'+a.xp+' EP</span>'+button("Bearbeiten","edit-swim","sm",'data-id="'+a.date+'"')+'</div></div>').join(""):'<div class="empty">Noch keine Schwimmeinheit eingetragen.</div>')+'</section></div>';
}
function renderQuests(){
 const d=viewedDay(),s=stats(),done=d.quests.filter(q=>q.status==="done").length,previous=d.date!==dateKey();
 const duration=d.quests.reduce((a,q)=>a+(q.status==="skipped"?0:q.minutes||0),0),doneTime=d.quests.filter(q=>q.status==="done").reduce((a,q)=>a+(q.minutes||0),0);
 return heading("Hey, "+esc(state.profile.name)+"! <span class='accent'>✦</span>","Dein nächstes Level beginnt mit einem kleinen Schritt.")+
 '<section class="hero"><div class="level-emblem"><div class="level-number"><small>LEVEL</small>'+s.level+'</div></div><div class="hero-content"><div class="eyebrow">Dein Charakter</div><div class="hero-title"><strong>'+s.rank+'</strong><span>Level '+s.level+'</span></div><p>'+s.xp+' EP im Spielstand · '+s.earned+' EP verdient</p><div class="bar" role="progressbar" aria-label="EP bis zum nächsten Level" aria-valuenow="'+s.progress+'" aria-valuemin="0" aria-valuemax="'+s.cost+'"><span style="width:'+(s.progress/s.cost*100)+'%"></span></div><div class="bar-labels"><span>'+s.progress+' / '+fmt(s.cost)+' EP</span><span>'+fmt(s.cost-s.progress)+' EP bis Level '+(s.level+1)+'</span></div></div></section>'+
 '<div class="metrics">'+metric("◈",done+" / "+d.quests.length,"Ergebnisse erfasst")+metric("✦",doneTime+" / "+duration+" Min.","Trainingszeit (ca.)","purple")+metric("↗",s.active,"Aktive Tage","amber")+'</div>'+
 '<div class="grid-main"><section><div class="quest-day-picker" role="group" aria-label="Trainingstag wählen">'+button("Heute · "+dateLabel(dateKey()),"select-quest-day",previous?"subtle":"primary",'data-id="today" aria-pressed="'+(!previous)+'"')+button("Gestern · "+dateLabel(previousDayKey()),"select-quest-day",previous?"primary":"subtle",'data-id="yesterday" aria-pressed="'+previous+'"')+'</div>'+(previous?'<p class="panel-note backfill-note">'+(d.createdLate?'Für gestern wurde einmalig ein Plan erstellt, weil noch keiner gespeichert war. ':'')+'Ergebnisse werden dem gestrigen Tag zugeordnet. EP werden jetzt verrechnet.</p>':'')+'<div class="section-title"><div><h2>'+(previous?"Gestrige Tagesquests":"Deine Tagesquests")+'</h2><p>'+kindNames[d.kind]+' · ca. '+duration+' Minuten inkl. Pausen</p></div><div class="quest-actions-top">'+button(d.rest?"Trainingstag":"Erholungstag",d.rest?"training":"rest","subtle sm")+'</div></div>'+
 (d.rest?'<div class="rest-note">Optionale leichte Körpergewichtsübungen. Du darfst auch komplett pausieren, ohne Quests nachzuholen.</div>':'<div class="rest-note workout-note">Körpergewichtsübungen mit Sätzen und Wiederholungen. Ziel erreicht: +20 EP. Darunter bis zu −20 EP; freiwilliger Bonus bis +30 EP. Abzüge können kein erreichtes Level zurücksetzen.</div>')+
 (d.quests.length?'<div class="quest-list">'+d.quests.map(q=>questCard(q,s)).join("")+'</div>':'<div class="empty">Keine passenden Übungen aktiviert. '+button("Übungen verwalten","go-exercises","sm")+'</div>')+
 (previous?'':'<div class="workout-actions">'+button("Tagesplan neu ziehen","refresh-plan","subtle sm")+'</div>')+'<p class="panel-note">Passe Aufgaben an, wenn du mehr Zeit zur Erholung brauchst. Nicht bis zum Muskelversagen trainieren. Bei Schmerzen, Schwindel oder ungewöhnlicher Atemnot abbrechen.</p></section><div class="stack">'+stepsCard(d.date)+swimCard(d.date)+goalCard()+
 '<section class="panel note-panel"><strong>✦ Dein Tempo zählt</strong><p>Schritt- und Quest-Abzüge betreffen nur den Fortschritt im aktuellen Level. Ein bereits erreichtes Level geht durch einen Abzug nicht verloren.</p></section></div></div>';
}
function renderExercises(){const active=state.exercises.filter(classicExercise);const rows=filter==="archiv"?state.exercises.filter(e=>!classicExercise(e)):active.filter(e=>filter==="alle"||e.group===filter);return heading("Übungsbibliothek","Klassische Körpergewichtsübungen ohne Geräte. Öffne die Anleitung für die genaue Ausführung.",button("+ Neue Übung","new-exercise","primary"))+
 '<div class="filterbar">'+[["alle","Alle"],["strength","Kraft"],["core","Rumpf"],...(state.exercises.some(e=>!classicExercise(e))?[["archiv","Archiv"]]:[])].map(([k,v])=>button(v,"filter","sm "+(filter===k?"active":""),'data-id="'+k+'"')).join("")+'</div>'+
 '<section class="panel"><div class="section-title"><h2>Deine Übungen</h2><span class="count">'+active.filter(e=>e.enabled).length+' aktiv · '+active.length+' gesamt</span></div>'+
 (rows.length?rows.map(e=>'<div class="list-row"><div><strong>'+esc(e.name)+'</strong><small>'+esc(fmtAmount(e))+' · ca. '+fmt(e.minutes)+' Min. · '+groups[e.group].label+' · '+esc(e.difficulty)+'</small>'+(e.note?'<small>'+esc(e.note)+'</small>':'')+guideDetails(e.details)+'</div><div class="row-actions">'+button(e.enabled?"Aktiv":"Inaktiv","toggle-exercise",e.enabled?"sm":"subtle sm",'data-id="'+e.id+'" aria-pressed="'+e.enabled+'"')+button("Bearbeiten","edit-exercise","sm",'data-id="'+e.id+'"')+'</div></div>').join(""):'<div class="empty">Keine Übungen in dieser Kategorie.</div>')+
 '<p class="panel-note">Nur Kraft- und Rumpfübungen mit Wiederholungen oder Haltezeit kommen in neue Tagesquests. Frühere Übungsarten bleiben im Archiv; erledigte Aufgaben bleiben im Verlauf.</p></section>'}

function renderSteps(){
 const s=stats(),entries=Object.values(state.steps).sort((a,b)=>b.date.localeCompare(a.date));
 const hits=entries.filter(e=>e.settled&&!e.paused&&e.count>=e.goal).length;
 return heading("Schritte","Trage deinen Tagesstand aus dem Handy oder Fitnesstracker ein.",button("+ Schritte eintragen","add-steps","primary"))+
 '<div class="metrics">'+metric("◉",fmt(state.profile.stepGoal),"Tagesziel")+metric("✦",hits,"Ziel erreicht","purple")+metric("↗",signed(s.stepNet)+" EP","Schritt-EP netto","amber")+'</div>'+
 '<div class="two-col"><div class="stack">'+stepsCard()+
 '<section class="panel"><h3>EP-Regeln</h3><div class="list-row"><div><strong>Unter Tagesziel</strong><small>Je größer die Abweichung, desto stärker der Abzug</small></div><span class="penalty">−1 bis −40 EP</span></div><div class="list-row"><div><strong>Ziel erreicht</strong><small>'+fmt(state.profile.stepGoal)+' Schritte</small></div><span class="xp">+20 EP</span></div><div class="list-row"><div><strong>Über Tagesziel</strong><small>Gestaffelter kleiner Bonus bis '+fmt(state.profile.stepGoal+12000)+' Schritten</small></div><span class="xp">Max. +30 EP</span></div><div class="list-row"><div><strong>Ziel pausiert / kein Eintrag</strong><small>Bei Krankheit, Erholung oder fehlenden Messwerten</small></div><span class="pill inactive">0 EP</span></div><div class="sep"></div><h3>Beispielwertung</h3><div class="step-tier-list">'+[0,.25,.5,.75,.9,1,1+2000/state.profile.stepGoal,1+4000/state.profile.stepGoal,1+8000/state.profile.stepGoal,1+12000/state.profile.stepGoal].map(f=>{const amount=Math.round(state.profile.stepGoal*f),delta=stepDelta(amount,state.profile.stepGoal);return '<div class="step-tier"><span>'+fmt(amount)+' Schritte</span><div class="bar"><span style="width:'+Math.min(100,f*100)+'%"></span></div><strong class="'+(delta<0?"penalty":"xp")+'">'+signed(delta)+' EP</strong></div>'}).join("")+'</div><p class="panel-note">Abzüge treffen nur die EP zum nächsten Level. Beispiel: Level 3 mit 6/121 EP bleibt bei einem Abzug von 15 EP auf Level 3 mit 0/121 EP. Keine EP-Schulden.</p></section></div>'+
 '<section class="panel"><div class="section-title"><h2>Schritttagebuch</h2><span class="count">'+entries.length+' Einträge</span></div>'+
 (entries.length?entries.slice(0,60).map(e=>'<div class="list-row"><div><strong>'+dateLabel(e.date)+'</strong><small>'+ (e.paused?"Pausiert":fmt(e.count)+' / '+fmt(e.goal)+' Schritte')+'</small><small>'+ (e.settled?'Abgeschlossen':'Offen · Wertung folgt am Tagesende')+'</small></div><div class="row-actions">'+ (e.settled?'<span class="'+((s.applied[e.date]??0)<0?"penalty":"xp")+'">'+signed(s.applied[e.date]??0)+' EP</span>':button("Bearbeiten","edit-steps","sm",'data-id="'+e.date+'"'))+'</div></div>').join(""):'<div class="empty">Noch keine Schritte eingetragen.</div>')+
 '<p class="panel-note">Einträge sind bis zum Tagesabschluss veränderbar. Ältere offene Einträge werden beim nächsten Öffnen einmalig ausgewertet. Fehlende Einträge werden nicht als 0 Schritte gewertet.</p></section></div>';
}
function renderProgress(){const s=stats();const weights=[...state.weights].sort((a,b)=>b.date.localeCompare(a.date));const days=Object.values(state.days).filter(d=>d.quests.some(q=>q.status==="done")).sort((a,b)=>b.date.localeCompare(a.date));const achievements=[["✦","Erster Schritt","1 Quest erledigt",s.done>=1],["◆","Questjäger","10 Quests erledigt",s.done>=10],["↗","Dranbleiber","7 aktive Tage",s.active>=7],["★","Aufgestiegen","Level 5 erreicht",s.level>=5]];return heading("Dein Fortschritt","Schau zurück, wie weit du schon gekommen bist.",button("+ Gewicht eintragen","add-weight","primary"))+
 '<div class="metrics">'+metric("✦",s.xp,"EP-Spielstand")+metric("◈",s.level,"Aktuelles Level","purple")+metric("↗",s.active,"Aktive Tage","amber")+'</div><div class="two-col"><div class="stack"><section class="panel"><div class="section-title"><h2>Gewichtsverlauf</h2><span class="pill">'+fmt(weight())+' kg</span></div><div class="chart-wrap"><canvas id="weightChart" role="img" aria-label="Gewichtsverlauf; genaue Werte stehen in der Tabelle darunter"></canvas></div><div class="chart-legend"><span>Gewicht</span><span>Zielgewicht</span></div></section><section class="panel"><h3>Gewichtstagebuch</h3>'+(weights.length?'<table class="history-table"><thead><tr><th>Datum</th><th>Gewicht</th><th>Aktion</th></tr></thead><tbody>'+weights.map(w=>'<tr><td>'+dateLabel(w.date)+'</td><td>'+fmt(w.value)+' kg</td><td>'+button("×","delete-weight","subtle sm",'data-id="'+w.id+'" aria-label="Eintrag löschen"')+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Noch keine Einträge.</div>')+'</section></div><div class="stack"><section class="panel"><h3>Erfolge</h3><div class="badge-grid">'+achievements.map(([i,n,t,a])=>'<div class="achievement '+(a?"":"locked")+'"><span>'+i+'</span><strong>'+n+'</strong><small>'+t+(a?" · Erreicht":"")+'</small></div>').join("")+'</div></section><section class="panel"><h3>Quest-Chronik</h3>'+(days.length?days.slice(0,30).map(d=>{const qs=d.quests.filter(q=>q.status==="done");return '<div class="day-log"><div><strong>'+dateLabel(d.date)+'</strong><small>'+qs.map(q=>esc(q.name)+" ("+esc(actualQuest(q)&&Number.isInteger(q.actualTotal)?resultAmount(q):fmtAmount(q))+")").join(", ")+'</small></div><span class="'+(qs.reduce((a,q)=>a+(s.questApplied[q.id]??q.xp),0)<0?"penalty":"xp")+'">'+signed(qs.reduce((a,q)=>a+(s.questApplied[q.id]??q.xp),0))+' EP</span></div>'}).join(""):'<div class="empty">Deine erledigten Quests erscheinen hier.</div>')+'</section></div></div>'}
function renderFoodDiary(){const meals=[...state.meals].sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created),todays=meals.filter(m=>m.date===dateKey());return heading("Ernährung","Ein unkompliziertes Essenstagebuch ohne Bewertung oder Pflichtziele.",button("+ Mahlzeit","add-meal","primary"))+
 '<div class="two-col"><section class="panel"><h2>Heute</h2>'+(todays.length?todays.map(mealRow).join(""):'<div class="empty">Noch keine Mahlzeiten notiert.<br>Was gab es heute?</div>')+'<div style="margin-top:16px">'+button("+ Mahlzeit notieren","add-meal","wide")+'</div></section><section class="panel"><h2>Letzte Einträge</h2>'+(meals.length?meals.slice(0,40).map(mealRow).join(""):'<div class="empty">Hier entsteht dein persönliches Tagebuch.</div>')+'</section></div><p class="panel-note">Du kannst ganz frei notieren, was du gegessen hast und wie du dich dabei gefühlt hast. Essen oder dein Gewicht beeinflussen weder EP noch Level.</p>'}
function mealRow(m){return '<div class="list-row"><div><strong>'+esc(m.kind)+' · '+dateLabel(m.date)+'</strong><small class="meal-name">'+esc(m.text)+'</small>'+(m.note?'<small class="meal-name">'+esc(m.note)+'</small>':'')+'</div>'+button("×","delete-meal","subtle sm",'data-id="'+m.id+'" aria-label="Mahlzeit löschen"')+'</div>'}

function renderSettings(){const p=state.profile;return heading("Einstellungen","Passe das Abenteuer an dich an.")+
 '<div class="two-col"><section class="panel"><h2>Dein Profil</h2><form id="settings-form"><div class="field"><label for="name">Name</label><input id="name" name="name" maxlength="40" required value="'+esc(p.name)+'"></div><div class="form-grid"><div class="field"><label for="start">Startgewicht (kg)</label><input id="start" name="start" type="number" step=".1" min="20" max="500" required value="'+p.start+'"></div><div class="field"><label for="target">Persönliches Ziel (kg)</label><input id="target" name="target" type="number" step=".1" min="20" max="500" required value="'+p.target+'"></div></div>'+
 '<div class="field"><label for="duration">Geplante Trainingszeit</label><select id="duration" name="duration">'+[30,35,40,45].map(n=>'<option '+(p.workoutMinutes===n?"selected":"")+' value="'+n+'">'+n+' Minuten</option>').join("")+'</select><small>Richtwert an Krafttagen, inklusive Satzpausen. Leichte Tage sind bewusst kürzer; bei Bedarf weniger trainieren.</small></div>'+
 '<div class="field"><label for="difficulty">Aufgabenauswahl</label><select id="difficulty" name="difficulty"><option value="leicht" '+(p.difficulty==="leicht"?"selected":"")+'>Nur leichte Übungen</option><option value="normal" '+(p.difficulty==="normal"?"selected":"")+'>Leichte & normale Übungen</option></select><small>Mo, Mi und Fr Ganzkörpertraining; Di, Do und Sa leichte Körpergewichtsübungen; So optionale Erholung. Mengen lassen sich reduzieren.</small></div>'+
 '<div class="field"><label for="step-goal">Tägliches Schrittziel</label><input id="step-goal" name="stepGoal" type="number" min="500" max="20000" step="100" required value="'+p.stepGoal+'"><small>Standard: 8.000. Änderungen gelten für neue Einträge. Passe das Ziel an deine Belastbarkeit an.</small></div><button class="button primary wide" type="submit">Speichern</button></form></section><div class="stack"><section class="panel"><h2>Deine Daten</h2><p class="panel-note">Dein Spielstand wird in deiner persönlichen Cloud-Datenbank gespeichert und zwischen Geräten synchronisiert. Exportiere trotzdem gelegentlich ein Backup. Ein älterer lokaler Spielstand lässt sich hier importieren.</p><div class="stack" style="margin-top:17px">'+button("Backup herunterladen","backup","wide")+button("Backup importieren","import","wide")+'<input type="file" id="import-file" accept=".json,application/json" hidden></div></section>'+
 '<section class="panel"><h3>Levelaufstieg</h3><p class="panel-note">Level 1: 100 EP. Jedes nächste Level benötigt 10 % mehr (gerundet). Deine erreichten Level bleiben bei Schritt- und Quest-Abzügen geschützt.</p></section><section class="panel"><h3>Übungsgrundlagen</h3><p class="panel-note">Die Zusammenstellung orientiert sich an seriösen Bewegungsempfehlungen, ist aber kein individueller medizinischer Trainingsplan.</p><ul class="sources-list"><li><a href="https://www.nhs.uk/live-well/exercise/strength-exercises/" target="_blank" rel="noopener noreferrer">NHS · Kraftübungen für den Einstieg</a></li><li><a href="https://www.nhs.uk/live-well/exercise/balance-exercises/" target="_blank" rel="noopener noreferrer">NHS · Gleichgewicht und Step-ups</a></li><li><a href="https://www.who.int/europe/news-room/fact-sheets/item/physical-activity/" target="_blank" rel="noopener noreferrer">WHO · Bewegungsempfehlungen</a></li><li><a href="https://www.cdc.gov/physical-activity-basics/measuring/index.html" target="_blank" rel="noopener noreferrer">CDC · Belastung einschätzen</a></li><li><a href="https://www.nhs.uk/live-well/exercise/strength-and-resistance/body-blast-warm-up/" target="_blank" rel="noopener noreferrer">NHS · Aufwärmen</a></li><li><a href="https://www.oxfordhealth.nhs.uk/wp-content/uploads/sites/22/2023/10/Core-Strength.pdf" target="_blank" rel="noopener noreferrer">Oxford Health NHS · Rumpfübungen</a></li><li><a href="https://www.acefitness.org/resources/everyone/exercise-library/13/bent-knee-push-up/" target="_blank" rel="noopener noreferrer">ACE · Knie-Liegestütze</a></li><li><a href="https://www.acefitness.org/resources/everyone/exercise-library/249/prone-scapular-shoulder-stabilization-series-i-y-t-w-o-formation/" target="_blank" rel="noopener noreferrer">ACE · Schulterblattübungen</a></li><li><a href="https://www.southtees.nhs.uk/resources/functional-hip-strengthening-class/" target="_blank" rel="noopener noreferrer">NHS · Kniebeugen und Beckenheben</a></li><li><a href="https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/" target="_blank" rel="noopener noreferrer">ACE · Bird Dog</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/40713949/" target="_blank" rel="noopener noreferrer">Übersichtsarbeit · Schritte und Gesundheit (2025)</a></li></ul></section>'+
 '<section class="panel"><h3>Neustart</h3><p class="panel-note">Setzt deinen persönlichen Cloud-Spielstand auf den Anfang zurück. Andere Nutzer bleiben unberührt.</p><div style="margin-top:14px">'+button("Daten zurücksetzen","reset","danger")+'</div></section></div></div>'}
function render(){settlePastSteps();const s=stats();$("#dateText").textContent=todayLabel();$("#sidebarRank").textContent="Level "+s.level+" · "+s.rank;$(".sidebar-bottom strong").textContent=state.profile.name;$(".player-avatar").textContent=state.profile.name.slice(0,1).toUpperCase()||"Q";document.querySelectorAll("nav button").forEach(b=>{b.classList.toggle("selected",b.dataset.page===page);if(b.dataset.page===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});view.innerHTML=({quests:renderQuests,exercises:renderExercises,progress:renderProgress,steps:renderSteps,swim:renderSwim,food:renderFood,settings:renderSettings}[page]||renderQuests)();if(page==="progress")requestAnimationFrame(drawChart)}
function navigate(p){if(!["quests","exercises","progress","steps","swim","food","settings"].includes(p))return;page=p;history.replaceState(null,"","#"+p);render();window.scrollTo({top:0,behavior:"instant"})}
function drawChart(){const c=$("#weightChart");if(!c)return;const rect=c.getBoundingClientRect(),dpr=devicePixelRatio||1;c.width=rect.width*dpr;c.height=rect.height*dpr;const ctx=c.getContext("2d");ctx.scale(dpr,dpr);const W=rect.width,H=rect.height,pad={l:45,r:14,t:18,b:34},w=W-pad.l-pad.r,h=H-pad.t-pad.b;const data=[...state.weights].sort((a,b)=>a.date.localeCompare(b.date)),target=state.profile.target;const vals=[state.profile.start,target,...data.map(a=>a.value)];let min=Math.floor((Math.min(...vals)-2)/5)*5,max=Math.ceil((Math.max(...vals)+2)/5)*5;if(max===min)max=min+5;const y=v=>pad.t+(max-v)/(max-min)*h;let minD=data.length?Date.parse(data[0].date):Date.parse(dateKey()),maxD=data.length?Date.parse(data.at(-1).date):minD;const x=d=>maxD===minD?pad.l+w/2:pad.l+(Date.parse(d)-minD)/(maxD-minD)*w;
ctx.font="12px system-ui";ctx.textBaseline="middle";
for(let i=0;i<=4;i++){let v=min+(max-min)*i/4,yy=y(v);ctx.fillStyle="#a2ada4";ctx.textAlign="right";ctx.fillText(fmt(v),pad.l-8,yy);ctx.strokeStyle="#303b32";ctx.beginPath();ctx.moveTo(pad.l,yy);ctx.lineTo(W-pad.r,yy);ctx.stroke()}
ctx.beginPath();ctx.setLineDash([6,5]);ctx.strokeStyle="#859586";ctx.moveTo(pad.l,y(target));ctx.lineTo(W-pad.r,y(target));ctx.stroke();ctx.setLineDash([]);
if(data.length){ctx.strokeStyle="#c6fd66";ctx.lineWidth=2.5;ctx.beginPath();data.forEach((v,i)=>{if(i===0)ctx.moveTo(x(v.date),y(v.value));else ctx.lineTo(x(v.date),y(v.value))});ctx.stroke();data.forEach(v=>{ctx.beginPath();ctx.arc(x(v.date),y(v.value),4,0,Math.PI*2);ctx.fillStyle="#c6fd66";ctx.fill()});ctx.fillStyle="#a2ada4";ctx.textAlign="center";if(data.length===1){ctx.fillText(dateLabel(data[0].date),x(data[0].date),H-12)}else{[data[0],data.at(-1)].forEach((v,i)=>{ctx.textAlign=i?"right":"left";ctx.fillText(dateLabel(v.date),i?W-pad.r:pad.l,H-12)})}}
}
function dialog(title,desc,body,submitLabel="Speichern"){ $("#modalContent").innerHTML='<h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':'')+body;modal.showModal() }
function formWrap(id,fields,submit="Speichern"){return '<form id="'+id+'">'+fields+'<div class="form-actions"><button type="button" class="button subtle" data-action="close">Abbrechen</button><button type="submit" class="button primary">'+submit+'</button></div></form>'}
function field(name,label,html){return '<div class="field"><label for="'+name+'">'+label+'</label>'+html+'</div>'}

function editExercise(id){const e=state.exercises.find(x=>x.id===id)||{name:"",group:"strength",focus:"upper",amount:8,unit:"Wdh.",sets:2,minutes:5,difficulty:"normal",note:"",enabled:true};
 dialog(id?"Übung bearbeiten":"Neue Übung","Wähle eine für dich machbare Menge, Satzanzahl und geschätzte Zeit inklusive Pausen.",formWrap("exercise-form",'<input type="hidden" name="exerciseId" value="'+esc(id||"")+'">'+field("e-name","Name",'<input id="e-name" name="name" required maxlength="70" value="'+esc(e.name)+'">')+'<div class="form-grid">'+field("e-focus","Trainingsbereich",'<select id="e-focus" name="focus">'+[["upper","Oberkörper"],["lower","Unterkörper"],["core","Rumpf"],["cardio","Ausdauer"],["mobility","Mobilität"]].map(([k,v])=>'<option value="'+k+'" '+(e.focus===k?"selected":"")+'>'+v+'</option>').join("")+'</select>')+field("e-diff","Schwierigkeit",'<select id="e-diff" name="difficulty"><option '+(e.difficulty==="leicht"?"selected":"")+' value="leicht">Leicht</option><option '+(e.difficulty==="normal"?"selected":"")+' value="normal">Normal</option></select>')+'</div><div class="form-grid">'+field("e-amount","Menge je Satz",'<input id="e-amount" name="amount" type="number" min="1" max="1000" required value="'+e.amount+'">')+field("e-unit","Einheit",'<select id="e-unit" name="unit">'+["Wdh.","Min.","Sek.","Schritte"].map(x=>'<option '+(e.unit===x?"selected":"")+'>'+x+'</option>').join("")+'</select>')+'</div><div class="form-grid">'+field("e-sets","Sätze / Durchgänge",'<input id="e-sets" name="sets" type="number" min="1" max="10" required value="'+e.sets+'">')+field("e-minutes","Geschätzte Gesamtdauer (Min.)",'<input id="e-minutes" name="minutes" type="number" min="1" max="60" required value="'+e.minutes+'">')+'</div>'+field("e-note","Hinweis (optional)",'<textarea id="e-note" name="note" maxlength="400">'+esc(e.note)+'</textarea>')+field("e-guide","Ausführliche Anleitung (ein Schritt pro Zeile)",'<textarea id="e-guide" name="details" required maxlength="4000" rows="7" placeholder="Ausgangsposition, Bewegung, Atmung, Tipps">'+esc((e.details||[]).join("\n"))+'</textarea>')+'<label class="check"><input name="enabled" type="checkbox" '+(e.enabled?"checked":"")+'> In Tagesquests aufnehmen</label>'+(id?button("Übung löschen","delete-exercise","danger sm",'type="button" data-id="'+id+'"'):"")));
}
function addSteps(day=dateKey()){
 const e=state.steps[day];
 if(e?.settled){toast("Dieser Tag ist bereits abgeschlossen.");return}
 dialog("Schritte eintragen","Trage den gesamten Schrittstand für den ausgewählten Tag ein. Heute kannst du ihn bis zum Abschluss ändern.",formWrap("steps-form",field("s-date","Datum",'<input id="s-date" name="date" type="date" max="'+dateKey()+'" required value="'+day+'">')+field("s-count","Schritte insgesamt",'<input id="s-count" name="count" type="number" min="0" max="200000" step="1" placeholder="z. B. 6500" value="'+(e?.count??"")+'">')+'<label class="check"><input id="s-pause" name="paused" type="checkbox" '+(e?.paused?"checked":"")+'> Tagesziel aussetzen (keine EP-Wertung)</label><p class="panel-note">Vergangene Tage werden beim Speichern sofort ausgewertet. Heute erfolgt die Wertung beim Tagesabschluss oder morgen beim Öffnen.</p>',"Speichern"));
}

function addSwim(day=dateKey(),editing=false){
 const e=state.swims[day],today=day===dateKey();
 const q=today?daily().quests.find(q=>q.status==="open"&&q.focus==="cardio"):null;
 dialog(editing?"Schwimmeinheit bearbeiten":"Schwimmeinheit eintragen","Zwei Termine pro Woche bringen jeweils 25 EP. Tempo und Dauer bestimmen die EP nicht.",formWrap("swim-form",'<input type="hidden" name="editing" value="'+(editing?"1":"0")+'">'+field("sw-date","Datum",'<input id="sw-date" name="date" type="date" '+(editing?"readonly":"")+' max="'+dateKey()+'" required value="'+day+'">')+field("sw-minutes","Dauer insgesamt (Minuten)",'<input id="sw-minutes" name="minutes" type="number" step="1" min="1" max="300" required value="'+(e?.minutes??30)+'">')+field("sw-note","Notiz (optional)",'<textarea id="sw-note" name="note" maxlength="1000" placeholder="z. B. entspannt geschwommen">'+esc(e?.note??"")+'</textarea>')+(!editing?'<label class="check" id="sw-replace-row" '+(q?"":"hidden")+'><input name="replace" type="checkbox" '+(q?"checked":"")+'> Als heutige offene Ausdauerquest anrechnen</label><p class="panel-note">Schwimmen bringt eigene Bonus-EP. Du musst an einem Schwimmtag kein zusätzliches Training erzwingen.</p>':'<p class="panel-note">Datum und bereits verbuchte EP bleiben unverändert.</p>'+button("Eintrag entfernen","delete-swim","danger sm",'type="button" data-id="'+day+'"')),"Speichern"));
}
function addWeight(){dialog("Gewicht eintragen","Ein persönlicher Messwert, keine Aufgabe.",formWrap("weight-form",field("w-date","Datum",'<input id="w-date" name="date" type="date" max="'+dateKey()+'" required value="'+dateKey()+'">')+field("w-value","Gewicht (kg)",'<input id="w-value" name="value" type="number" min="20" max="500" step=".1" required value="'+weight()+'">')))}
function addMeal(){dialog("Mahlzeit notieren","Notiere so viel oder so wenig du möchtest.",formWrap("meal-form",field("m-date","Datum",'<input id="m-date" name="date" type="date" max="'+dateKey()+'" value="'+dateKey()+'" required>')+field("m-kind","Mahlzeit",'<select id="m-kind" name="kind"><option>Frühstück</option><option>Mittagessen</option><option>Abendessen</option><option>Snack</option><option>Sonstiges</option></select>')+field("m-text","Was gab es?",'<textarea id="m-text" name="text" required maxlength="1000" placeholder="z. B. Brot, Käse und Obst"></textarea>')+field("m-note","Notiz (optional)",'<textarea id="m-note" name="note" maxlength="1000" placeholder="Wie hat es dir geschmeckt?"></textarea>')))}

function adjust(q){if(!q||q.status!=="open")return;dialog("Quest anpassen",q.name+" · "+fmtAmount(q),formWrap("adjust-form",'<input type="hidden" name="questId" value="'+q.id+'"><input type="hidden" name="date" value="'+questDayKey()+'">'+field("q-amount","Neue Menge pro Satz",'<input id="q-amount" name="amount" type="number" min="1" max="'+q.amount+'" value="'+q.amount+'" required>')+(q.sets>1?field("q-sets","Sätze / Durchgänge",'<input id="q-sets" name="sets" type="number" min="1" max="'+q.sets+'" value="'+q.sets+'" required>'):'<input type="hidden" name="sets" value="1">')+'<p class="panel-note">Hier passt du das geplante Ziel vor dem Training an. Die tatsächliche Menge trägst du danach unter „Ergebnis eintragen“ ein.</p><div class="form-actions" style="justify-content:flex-start">'+(q.phase==="exercise"?button("Andere Übung","replace","sm",'type="button" data-id="'+q.id+'"'):"")+button("Aussetzen (0 EP)","skip","subtle sm",'type="button" data-id="'+q.id+'"')+'</div>',"Menge übernehmen"))}
function confirmAction(title,message,action,id=""){dialog(title,message,'<div class="form-actions">'+button("Abbrechen","close","subtle")+button("Bestätigen",action,"danger",'data-id="'+id+'"')+'</div>')}

function changeDay(rest){
 const d=viewedDay(),kind=rest?"recovery":kindForDate(d.date)==="recovery"?"cardio":kindForDate(d.date);
 if(d.kind===kind)return;
 if(d.quests.some(q=>q.status==="done")){
  if(rest){d.kind="recovery";d.rest=true;for(const q of d.quests){if(q.status==="open")q.status="skipped"}commit("Erholungstag aktiviert. Deine erledigten Quests bleiben erhalten.");return}
  toast("Deine heutigen erledigten Quests bleiben erhalten. Morgen gibt es den nächsten regulären Plan.");return;
 }
 d.kind=kind;d.rest=rest;d.quests=plan(kind);commit(rest?"Erholungstag aktiviert.":"Trainingstag aktiviert.");
}
function refreshPlan(){
 const d=viewedDay();if(d.date!==dateKey()){toast("Gestrige Quests können nachgetragen, aber nicht neu gezogen werden.");return}
 if(d.quests.some(q=>q.status==="done")){toast("Nach einer erledigten Quest kannst du einzelne offene Aufgaben tauschen oder anpassen.");return}
 d.quests=plan(d.kind);commit("Neuen Tagesplan gezogen.");
}
function commit(message){save();if(modal.open)modal.close();render();if(message)toast(message)}
document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.page){navigate(b.dataset.page);return}const a=b.dataset.action,id=b.dataset.id;if(!a)return;let q;
switch(a){
 case "close":modal.close();break;
 case "go-exercises":navigate("exercises");break;
 case "go-steps":navigate("steps");break;
 case "go-swim":navigate("swim");break;
 case "add-swim":addSwim(allowedQuestDay(id)?id:dateKey());break;
 case "edit-swim":addSwim(id,true);break;
 case "delete-swim":if(modal.open)modal.close();confirmAction("Schwimmeinheit entfernen?","Der Eintrag und seine Bonus-EP werden entfernt. Eine dadurch angerechnete Ausdauerquest wird wieder geöffnet.","confirm-delete-swim",id);break;
 case "confirm-delete-swim":{const a=state.swims[id];if(a){const q=state.days[id]?.quests.find(q=>q.id===a.replacedQuestId&&q.swimDate===id);if(q){q.status="open";delete q.completedAt;delete q.swimDate;delete q.curveVersion}delete state.swims[id];commit("Schwimmeinheit entfernt.")}break}
 case "add-steps":addSteps(allowedQuestDay(id)?id:dateKey());break;
 case "edit-steps":addSteps(id);break;
 case "settle-today":{const e=state.steps[dateKey()];if(e&&!e.settled)confirmAction("Schritttag abschließen?","Dein Schrittstand wird einmalig gewertet ("+signed(stepDelta(e.count,e.goal,e.paused))+" EP vor Level-Schutz). Danach kannst du diesen Tag nicht erneut ändern.","confirm-steps",e.date);break}
 case "confirm-steps":{const e=state.steps[id];if(e&&settleStep(e)){const applied=stats().applied[id]??0;commit("Schritte abgeschlossen: "+signed(applied)+" EP.")}break}
 case "select-quest-day":questDayOffset=id==="yesterday"?1:0;render();break;
 case "refresh-plan":refreshPlan();break;
 case "done":{q=viewedDay().quests.find(x=>x.id===id);if(!q||q.status!=="open")break;if(actualQuest(q)){questResultDialog(q);break}const before=stats().level;q.status="done";q.completedAt=new Date().toISOString();q.curveVersion=3;const after=stats().level;commit(after>before?"Level "+after+" erreicht! ✦ +"+q.xp+" EP":"Quest geschafft! +"+q.xp+" EP");break}
 case "undo":q=viewedDay().quests.find(x=>x.id===id);if(q&&q.status==="done"){q.status="open";delete q.completedAt;delete q.curveVersion;delete q.swimDate;resetQuestScore(q);commit("Quest wieder offen.")}break;
 case "adjust":adjust(viewedDay().quests.find(x=>x.id===id));break;
 case "skip":q=viewedDay().quests.find(x=>x.id===id);if(q&&q.status==="open"){q.status="skipped";commit("Aufgabe ausgesetzt · 0 EP.")}break;
 case "restore":q=viewedDay().quests.find(x=>x.id===id);if(q&&q.status==="skipped"){q.status="open";resetQuestScore(q);commit("Quest reaktiviert.")}break;

 case "replace":{const d=viewedDay();q=d.quests.find(x=>x.id===id);if(!q||q.status!=="open"||q.phase!=="exercise")break;const others=d.quests.filter(x=>x.id!==id);const excluded=[...others.map(x=>x.exerciseId),q.exerciseId];const replacement=exerciseQuest(q.focus,excluded,others.map(bucketFor),d.kind);if(!replacement){toast("Keine weitere passende Übung verfügbar.");break}replacement.xp=QUEST_BASE_XP;replacement.minutes=q.minutes;d.quests=d.quests.map(x=>x.id===id?replacement:x);commit("Neue Quest gezogen.");break}
 case "rest":changeDay(true);break;case "training":changeDay(false);break;
 case "filter":filter=id;render();break;
 case "new-exercise":editExercise();break;case "edit-exercise":editExercise(id);break;
 case "toggle-exercise":{const e=state.exercises.find(x=>x.id===id);if(e){e.enabled=!e.enabled;commit(e.enabled?"Übung aktiviert.":"Übung deaktiviert.")}break}
 case "delete-exercise":{if(modal.open)modal.close();confirmAction("Übung löschen?","Bereits erzeugte Quests und der Verlauf bleiben erhalten.","confirm-exercise",id);break}
 case "confirm-exercise":state.exercises=state.exercises.filter(x=>x.id!==id);commit("Übung gelöscht.");break;
 case "add-weight":addWeight();break;
 case "delete-weight":confirmAction("Gewichtseintrag löschen?","Der ausgewählte Eintrag wird aus deinem Verlauf entfernt.","confirm-weight",id);break;
 case "confirm-weight":state.weights=state.weights.filter(x=>x.id!==id);commit("Gewichtseintrag gelöscht.");break;
 case "food-tab":nutritionView=id==="diary"?"diary":"plan";render();break;
 case "food-week":{const n=Number(id);if(selectFoodWeek(n===1?foodNextWeek():n===-1?foodPrevWeek():null))render();break}
 case "food-recipe":showFoodRecipe(id);break;
 case "food-swap":showFoodSwap(id);break;
 case "food-swap-confirm":replaceFoodSlot(id);break;
 case "food-shopping":showFoodShopping();break;
 case "food-copy":copyFoodShopping(id);break;
 case "food-pdf":downloadFoodShoppingPdf(id);break;
 case "food-prefs":showFoodPrefs();break;
 case "food-plan-portions":showFoodPlanPortions();break;
 case "food-regenerate-prompt":confirmAction("Woche neu planen?","Die Gerichte und Häkchen dieser Woche werden ersetzt. Tagebuch, andere Wochen und EP bleiben erhalten.","food-regenerate",foodWeek());break;
 case "food-regenerate":if(id===foodWeek()){state.mealPlans[id]=makeFoodWeek(id,state.nutritionPrefs,uid());commit("Woche neu geplant.")}break;
 case "add-meal":addMeal();break;
 case "delete-meal":confirmAction("Mahlzeit löschen?","Der ausgewählte Eintrag wird entfernt.","confirm-meal",id);break;
 case "confirm-meal":state.meals=state.meals.filter(x=>x.id!==id);commit("Mahlzeit gelöscht.");break;
 case "backup":{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="questfit-backup-"+dateKey()+".json";link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast("Backup erstellt.");break}
 case "import":$("#import-file").click();break;
 case "reset":confirmAction("Wirklich neu starten?","Deine Quests, Übungen, Mahlzeiten, Wochenpläne, Schritte, Schwimmeinheiten und Gewichte werden überschrieben. Exportiere vorher ein Backup.","confirm-reset");break;
 case "confirm-reset":window.QF_REMOTE.initialProfile={name:state.profile.name,start:state.profile.start,target:state.profile.target};state=fresh();commit("QuestFit zurückgesetzt.");break;
}});
document.addEventListener("submit",ev=>{
 const f=ev.target,formId=f.getAttribute("id");
 if(!["settings-form","exercise-form","weight-form","meal-form","adjust-form","steps-form","swim-form","quest-result-form","nutrition-form","food-plan-portions-form"].includes(formId))return;
 ev.preventDefault();
 const d=Object.fromEntries(new FormData(f));
 if(formId==="food-plan-portions-form"){
  const plan=state.mealPlans[d.week],portions=Number(d.portions),factor=Number(d.portionFactor);
  if(!plan||!Number.isInteger(portions)||!num(portions,1,6)||!foodPortionFactors.includes(factor)){toast("Bitte Portionen überprüfen.");return}
  if(plan.portions!==portions||plan.portionFactor!==factor){plan.portions=portions;plan.portionFactor=factor;plan.checked=[]}
  if(d.future==="on"){state.nutritionPrefs.portions=portions;state.nutritionPrefs.portionFactor=factor}
  commit("Portionen aktualisiert.");return;
 }
 if(formId==="nutrition-form"){
  const prefs={vegetarian:d.vegetarian==="on",maxMinutes:Number(d.maxMinutes),portions:Number(d.portions),portionFactor:Number(d.portionFactor),exclude:String(d.exclude||"").trim(),budget:Number(d.budget||0)};
  if(!nutritionValid({nutritionPrefs:prefs})){toast("Bitte Optionen überprüfen.");return}
  state.nutritionPrefs=prefs;commit("Optionen gespeichert. Neu geplante Wochen verwenden deine Auswahl.");return;
 }
 if(formId==="quest-result-form"){
   const day=d.date||questDayKey(),q=currentQuest(d.questId,day),result=readQuestResult(q,d),before=stats().level;
   if(!result||!recordQuestResult(q,result.actual,result.sets)){toast("Bitte alle Sätze korrekt ausfüllen.");return}
   const after=stats(),applied=after.questApplied[q.id]??q.xp;
   commit((after.level>before?"Level "+after.level+" erreicht! ✦ ":"Ergebnis erfasst: ")+signed(applied)+" EP"+(applied!==q.xp?" (Level-Schutz)":"")+" · Level "+after.level+": "+after.progress+"/"+after.cost+" EP");
   return;
 }
 if(formId==="settings-form"){state.profile={name:d.name.trim()||"Spieler",start:Number(d.start),target:Number(d.target),workoutMinutes:Number(d.duration),difficulty:d.difficulty,stepGoal:Number(d.stepGoal)};commit("Einstellungen gespeichert. Neue Quests nutzen deine Auswahl.")}
 if(formId==="exercise-form"){const e={id:d.exerciseId||uid(),name:d.name.trim(),group:["upper","lower"].includes(d.focus)?"strength":d.focus,focus:d.focus,difficulty:d.difficulty,amount:Number(d.amount),unit:d.unit,sets:Number(d.sets),minutes:Number(d.minutes),note:d.note.trim(),details:d.details.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),enabled:d.enabled==="on"};if(!e.name)return;const i=state.exercises.findIndex(x=>x.id===e.id);if(i>=0)state.exercises[i]=e;else state.exercises.push(e);commit("Übung gespeichert.")}
 if(formId==="weight-form"){const entry={id:uid(),date:d.date,value:Number(d.value)};const existing=state.weights.find(w=>w.date===d.date);if(existing)Object.assign(existing,{value:entry.value});else state.weights.push(entry);commit("Gewicht eingetragen.")}
 if(formId==="meal-form"){if(!d.text.trim())return;state.meals.push({id:uid(),date:d.date,kind:d.kind,text:d.text.trim(),note:d.note.trim(),created:Date.now()});commit("Mahlzeit gespeichert.")}


 if(formId==="swim-form"){
  const old=state.swims[d.date];
  if(d.editing==="1"){
   if(!old){toast("Eintrag nicht gefunden.");return}
   old.minutes=Number(d.minutes);old.note=d.note.trim();commit("Schwimmeinheit aktualisiert.");return;
  }
  if(old){toast("Für diesen Tag ist bereits eine Schwimmeinheit erfasst.");return}
  const a={date:d.date,minutes:Number(d.minutes),note:d.note.trim(),xp:swimReward(d.date),recordedAt:new Date().toISOString()};
  if(d.replace==="on"&&d.date===dateKey()){
   const q=daily().quests.find(q=>q.status==="open"&&q.focus==="cardio");
   if(q){q.status="done";q.completedAt=a.recordedAt;q.curveVersion=3;q.swimDate=d.date;a.replacedQuestId=q.id}
  }
  state.swims[d.date]=a;commit("Schwimmeinheit eingetragen. +"+a.xp+" Bonus-EP.");return;
 }
 if(formId==="steps-form"){
  const old=state.steps[d.date];
  if(old?.settled){toast("Dieser Tag ist bereits abgeschlossen.");return}
  const paused=d.paused==="on";if(!paused&&(!d.count.trim()||!Number.isInteger(Number(d.count)))){toast("Bitte Schrittzahl eintragen oder Tagesziel pausieren.");return}
  const e={date:d.date,count:Number(d.count||0),goal:old?.goal??state.profile.stepGoal,paused,settled:false};
  state.steps[d.date]=e;
  if(e.date<dateKey())settleStep(e);
  commit(e.settled?"Schritte gespeichert: "+signed(stats().applied[e.date]??0)+" EP.":"Schrittstand gespeichert.");
 }
 if(formId==="adjust-form"){const q=currentQuest(d.questId,d.date||questDayKey());if(q&&q.status==="open"){const oldTotal=q.amount*q.sets;q.amount=clamp(Number(d.amount),1,q.amount);q.sets=clamp(Number(d.sets),1,q.sets);q.minutes=q.unit==="Min."?q.amount*q.sets:Math.max(1,Math.round(q.minutes*q.amount*q.sets/oldTotal));commit("Quest angepasst.")}}
});

const dateValid=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+"T12:00:00Z").toISOString().slice(0,10)===d;
const idValid=id=>typeof id==="string"&&/^[\w-]+$/.test(id);
const num=(n,a,b)=>typeof n==="number"&&Number.isFinite(n)&&n>=a&&n<=b;
const focusValid=f=>["upper","lower","core","cardio","mobility"].includes(f);
const unitValid=u=>["Wdh.","Min.","Sek.","Schritte"].includes(u);
function validBackup(s){
 return !!(s&&s.version===3&&nutritionValid(s)&&s.profile&&typeof s.profile.name==="string"&&num(s.profile.start,20,500)&&num(s.profile.target,20,500)&&[30,35,40,45].includes(s.profile.workoutMinutes)&&num(s.profile.stepGoal,500,20000)&&["leicht","normal"].includes(s.profile.difficulty)
 &&Array.isArray(s.exercises)&&s.exercises.every(e=>idValid(e.id)&&typeof e.name==="string"&&Object.hasOwn(groups,e.group)&&focusValid(e.focus)&&num(e.amount,1,1000)&&unitValid(e.unit)&&num(e.sets,1,10)&&num(e.minutes,1,60)&&["leicht","normal"].includes(e.difficulty)&&typeof e.enabled==="boolean"&&typeof e.note==="string"&&Array.isArray(e.details)&&e.details.every(x=>typeof x==="string"))
 &&s.days&&typeof s.days==="object"&&!Array.isArray(s.days)&&Object.entries(s.days).every(([day,d])=>dateValid(day)&&d.date===day&&typeof d.rest==="boolean"&&Object.hasOwn(kindNames,d.kind)&&Array.isArray(d.quests)&&d.quests.every(q=>idValid(q.id)&&typeof q.name==="string"&&Object.hasOwn(groups,q.group)&&focusValid(q.focus)&&num(q.amount,1,1000)&&unitValid(q.unit)&&num(q.sets,1,10)&&num(q.minutes,1,120)&&validQuestScore(q)&&["open","done","skipped"].includes(q.status)&&["exercise","warmup","cooldown"].includes(q.phase)&&(q.note==null||typeof q.note==="string")&&Array.isArray(q.details)&&q.details.every(x=>typeof x==="string")&&(q.completedAt==null||typeof q.completedAt==="string")))
 &&Array.isArray(s.weights)&&s.weights.every(w=>idValid(w.id)&&dateValid(w.date)&&num(w.value,20,500))
 &&Array.isArray(s.meals)&&s.meals.every(m=>idValid(m.id)&&dateValid(m.date)&&typeof m.kind==="string"&&typeof m.text==="string"&&typeof m.note==="string")
 &&s.steps&&typeof s.steps==="object"&&!Array.isArray(s.steps)&&Object.entries(s.steps).every(([day,e])=>dateValid(day)&&e.date===day&&Number.isInteger(e.count)&&num(e.count,0,200000)&&num(e.goal,500,20000)&&typeof e.paused==="boolean"&&typeof e.settled==="boolean"&&(!e.settled||(typeof e.settledAt==="string"&&Number.isFinite(Date.parse(e.settledAt))&&e.delta===(e.ruleVersion===2?legacyStepDelta(e.count,e.goal,e.paused):stepDelta(e.count,e.goal,e.paused)))))
 &&s.swims&&typeof s.swims==="object"&&!Array.isArray(s.swims)&&Object.entries(s.swims).every(([day,a])=>dateValid(day)&&a.date===day&&num(a.minutes,1,300)&&typeof a.note==="string"&&[0,25].includes(a.xp)&&typeof a.recordedAt==="string"&&Number.isFinite(Date.parse(a.recordedAt))&&(a.replacedQuestId==null||idValid(a.replacedQuestId))));
}
document.addEventListener("input",ev=>{
 if(!ev.target.dataset?.questInput||ev.target.form?.getAttribute("id")!=="quest-result-form")return;
 const data=Object.fromEntries(new FormData(ev.target.form)),q=currentQuest(data.questId,data.date);
 const result=readQuestResult(q,data),preview=$("#quest-xp-preview"),summary=$("#quest-actual-summary");
 if(!preview||!summary)return;
 preview.textContent=result?questAwardText(q,result.actual):"Noch keine Wertung";
 summary.textContent=result?actualSummary(q,result):"Bitte alle Sätze mit ganzen Zahlen ausfüllen.";
 preview.classList.toggle("penalty",!!result&&questReward(result.actual,questGoal(q))<0);
 preview.classList.toggle("xp",!result||questReward(result.actual,questGoal(q))>=0);
});
document.addEventListener("change",async ev=>{if(ev.target.dataset?.shopKey){const {shopKey,shopWeek}=ev.target.dataset,plan=state.mealPlans[shopWeek];if(plan&&foodShop(plan).some(x=>x.key===shopKey)){plan.checked=plan.checked.filter(x=>x!==shopKey);if(ev.target.checked)plan.checked.push(shopKey);save()}return}if(ev.target.id==="sw-date"){const row=$("#sw-replace-row");if(row){const today=ev.target.value===dateKey()&&daily().quests.some(q=>q.status==="open"&&q.focus==="cardio");row.hidden=!today;row.querySelector("input").checked=!!today}return}if(ev.target.id==="s-date") {const e=state.steps[ev.target.value];$("#s-count").value=e?.count??"";$("#s-pause").checked=!!e?.paused;if(e?.settled)toast("Dieser Tag ist bereits abgeschlossen.");return}if(ev.target.id!=="import-file")return;const file=ev.target.files[0];if(!file)return;try{if(file.size>8000000)throw Error();const imported=upgrade(JSON.parse(await file.text()));if(!validBackup(imported))throw Error();if(window.confirm("Dein aktueller Spielstand wird durch das Backup ersetzt. Fortfahren?")){state=imported;commit("Backup importiert.")}}catch{toast("Diese Datei ist kein gültiges QuestFit-Backup.")}finally{ev.target.value=""}});
window.addEventListener("resize",()=>{if(page==="progress")drawChart()});
window.addEventListener("hashchange",()=>navigate(location.hash.slice(1)));
let lastDate=dateKey();setInterval(()=>{if(dateKey()!==lastDate){lastDate=dateKey();questDayOffset=0;if(modal.open)modal.close();render()}},30000);
if(!validBackup(state)){
 window.QF_REMOTE.showError("Der Spielstand ist nicht kompatibel. Er wurde nicht überschrieben. Lade die Seite neu oder verwende ein gültiges QuestFit-Backup.");
}else{
 window.QF_REMOTE.showApp();
 $("#reload-cloud").addEventListener("click",()=>{if(confirm("Ungespeicherte Änderungen gehen beim Neuladen verloren. Sichere vorher bei Bedarf ein Backup unter Einstellungen.")){pending=null;conflict=false;window.location.reload()}});
 $("#signout").addEventListener("click",async()=>{if(pending||inFlight||conflict){toast("Bitte warte auf die Speicherung oder sichere deine Änderungen als Backup.");return}try{await window.QF_REMOTE.transport.signOut();location.reload()}catch{toast("Abmelden fehlgeschlagen. Bitte erneut versuchen.")}});
 window.addEventListener("beforeunload",e=>{if(pending||inFlight||conflict){e.preventDefault();e.returnValue=""}});
 window.addEventListener("focus",refreshRemote);
 window.addEventListener("online",()=>{flushRemote();refreshRemote()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshRemote()});
 setInterval(refreshRemote,30000);
 save();
 navigate(location.hash.slice(1)||"quests");
}
