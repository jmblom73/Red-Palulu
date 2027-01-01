/* CijferUitleg: de tekst achter het info-icoontje bij elk getal in de cijfereditor (wens van Jeroen, 31-12-2026: "Plaats bij alle aan te passen stats een klein info icoontje dat tekst en uitleg geeft als je met de muis erboven zweeft").
   Elke regel: pad | wat het is | hoger | lager. De laatste twee mogen weg. In een pad staat * voor elk stuk. {v} wordt het gewone cijfer van dit getal, {PAD} dat van een ander getal.
   De teksten volgen de regels in js/spel.js en js/leven.js. Verandert daar iets, dan ook hier. Een nieuw getal zonder regel valt op in de test (test-tv/cijfereditor/uitleg.js). */
const CijferUitleg = (() => {
  const L = CijferLijst, { EIG, EK } = Spel, KL = { A: 'klasse A', B: 'klasse B', C: 'klasse C', V: 'de vrije klasse' }, klein = e => EIG[e].toLowerCase();
  // wat een eigenschap in de ren doet
  const EIGT = {
    start: 'Hoe snel een hond reageert als het hok opengaat, en hoe snel hij daarna op gang komt.', top: 'Hoe hard een hond kan lopen. Eén punt is ongeveer {WEEG.top.punt}.', duur: 'Hoe zuinig een hond met zijn adem omgaat. Met veel uithouding zakt hij na zijn top minder in.',
    bocht: 'Hoe hard en hoe strak een hond door de bocht loopt. Wie hier laag scoort, verliest snelheid en zakt naar buiten.', inzicht: 'Hoe slim een hond loopt: gaten zien, een goede lijn kiezen en vlot inhalen.', hart: 'Hoe vast een hond achter de haas aan jaagt. Het telt in de eindsprint en als hij moe wordt. Hij is ook minder snel afgeleid, maar trekt bij het inlopen harder aan de lijn.',
    fel: 'Hoe graag een hond vecht om de plaats. Het telt vooral zij aan zij in de eindsprint. Een felle hond trekt harder aan de lijn en is vaker te vroeg weg.', sterk: 'Hoe goed een hond optrekt en blijft staan als een ander tegen hem aan duwt. Op nat zand heeft een sterke hond minder last.'
  };
  const MOMT = { superstart: 'De hond schiet als eerste uit het hok. Gebeurt vaker bij een hoge start.', slechtestart: 'De hond komt slecht uit het hok. Gebeurt vaker bij een lage start.', tevroeg: 'De hond springt al tegen de klep voor die open is, en verliest daardoor tijd. Gebeurt vaker bij een snelle en felle starter.', vleugels: 'De hond loopt op het rechte stuk ineens harder. Gebeurt vaker bij een hoge topsnelheid.', superbocht: 'De hond loopt een bocht heel goed. Gebeurt vaker bij hoge bochten.', wijdebocht: 'De hond loopt een bocht te wijd. Gebeurt vaker bij lage bochten.', eindboost: 'De hond heeft op het eind nog over. Gebeurt vaker bij veel uithouding.', pijpleeg: 'De hond is op het eind leeg. Gebeurt vaker bij weinig uithouding, en bij een vermoeide hond.', misstap: 'De hond zet een poot verkeerd. Dat kan elke hond overkomen.', afgeleid: 'De hond kijkt even om zich heen. Gebeurt vaker bij weinig haasvastheid.', kramp: 'De hond krijgt op het eind kramp. Alleen bij honden met de krachtlijn van beide ouders.' }, GOED = ['superstart', 'vleugels', 'superbocht', 'eindboost'];
  const T = `
WEEG.top.punt|Zo veel sneller loopt een hond per punt topsnelheid.|Topsnelheid wordt belangrijker, en het verschil tussen snelle en langzame honden groter.
WEEG.top.mid|Een hond met dit cijfer krijgt er door topsnelheid niets bij en niets af. Daarboven loopt hij harder, daaronder langzamer.
WEEG.duur.punt|Zo veel minder adem verbruikt een hond per seconde, per punt uithouding.|Uithouding wordt belangrijker, vooral op een lange afstand.
WEEG.duur.mid|Een hond met dit cijfer verbruikt de gewone hoeveelheid adem. Daarboven is hij zuiniger, daaronder raakt hij eerder leeg.
WEEG.bocht.punt|Zo veel sneller loopt een hond in de bocht, per punt bochten.|Bochten worden belangrijker, en het verschil in de bocht groter.
WEEG.bocht.mid|Een hond met dit cijfer loopt de bocht op de gewone snelheid. Daarboven sneller, daaronder langzamer.
WEEG.bocht.straal|Bij een bocht met deze straal telt het cijfer voor bochten precies zoals hierboven. In een krappere bocht telt het zwaarder, in een ruimere lichter.|Bochten tellen op alle banen zwaarder.|Bochten tellen op alle banen lichter.
WEEG.hart.punt|Zo veel sneller loopt een hond de hele ren, per punt haasvastheid.|Haasvastheid wordt belangrijker.
WEEG.hart.mid|Een hond met dit cijfer krijgt er door haasvastheid niets bij en niets af.
WEEG.sterk.punt|Zo veel beter trekt een hond op, per punt kracht. Een hond trekt gewoon op met ongeveer {BASIS_V.op}, dus dit is een klein beetje.|Sterke honden komen sneller op gang.
WEEG.sterk.mid|Een hond met dit cijfer krijgt er bij het optrekken door kracht niets bij en niets af.
BASIS_V.whippet|De snelheid van een whippet voordat zijn eigenschappen meetellen.|Alle whippets lopen harder. De tijden zakken, de winkansen blijven bijna gelijk.|Alle whippets lopen langzamer.
BASIS_V.greyhound|De snelheid van een Greyhound voordat zijn eigenschappen meetellen.|Alle Greyhounds lopen harder.|Alle Greyhounds lopen langzamer.
BASIS_V.cm|Een grotere whippet loopt per centimeter zo veel harder.|Groot zijn is een groter voordeel.|Kleine honden hebben minder nadeel. Bij 0 maakt de hoogte niets uit.
BASIS_V.ruis|Elke hond krijgt per ren een beetje geluk of pech in zijn snelheid. Dit is hoe groot dat meestal is.|De favoriet verliest vaker.|De beste hond wint vaker.
BASIS_V.op|Hoe snel een whippet na de start op gang komt, voordat start en kracht meetellen.|Alle whippets zijn eerder op snelheid.
BASIS_V.opG|Hoe snel een Greyhound na de start op gang komt, voordat start en kracht meetellen.|Alle Greyhounds zijn eerder op snelheid.
BASIS_V.optrek|Zo veel beter komt een hond op gang, per punt start.|Snelle starters pakken in de eerste meters meer voorsprong.
ADEM.verbruik|Zo veel van zijn adem verbruikt een gewone hond per seconde als hij hard loopt. Aan het begin heeft hij 100%.|Honden zijn eerder leeg, dus uithouding wordt belangrijker.|Honden houden het langer vol.
ADEM.leeg|Zakt de adem onder deze grens, dan gaat de hond langzamer lopen.|De honden worden eerder in de ren moe.
ADEM.verlies|Zo veel snelheid verliest een hond die helemaal geen adem meer heeft.|Leeg raken wordt duurder.
LOOP.whippet.top|Zo ver na de start loopt een whippet op zijn hardst.|De top komt later in de ren.
LOOP.greyhound.top|Zo ver na de start loopt een Greyhound op zijn hardst.|De top komt later in de ren.
LOOP.*.op|Voor de top loopt een hond nog niet op zijn hardst. Dit is wat er per meter bijkomt.|Het eerste stuk gaat langzamer en het verschil met de top is groter.
LOOP.*.zakt|Zo veel snelheid verliest een gewone hond na zijn top, per 100 meter.|De honden zakken aan het eind meer in.
LOOP.*.kop|Hoe hoog de topsnelheid ligt, vergeleken met de gewone snelheid van de hond. Bij 1,05 is dat 5% hoger.|Alle honden van dit ras lopen harder, want de rest van de ren hangt eraan vast.
LOOP.punt|Zo veel minder zakt een hond na zijn top in, per punt uithouding en per 100 meter.|Honden met veel uithouding halen op het eind meer in.
LOOP.mid|Een hond met deze uithouding zakt na zijn top gewoon in. Daarboven minder, daaronder meer.
VORM.mid|Hieromheen verdeelt het spel de snelheid over de ren. Een hond die op alles dit cijfer heeft, loopt een gemiddelde ren.
VORM.duur|Een hond met veel uithouding verdeelt zijn snelheid anders over de ren. Dit is hoe sterk, per punt. Zijn gemiddelde snelheid blijft gelijk.|Het verschil in verloop tussen honden wordt groter.
VORM.top|Een hond met veel topsnelheid verdeelt zijn snelheid anders over de ren. Dit is hoe sterk, per punt. Zijn gemiddelde snelheid blijft gelijk.|Het verschil in verloop tussen honden wordt groter.
VORM.midden|Honden met goede bochten en veel koersinzicht zijn in het midden van de ren sterker. Dit is hoeveel, per punt. Hun gemiddelde snelheid blijft gelijk.|Zij pakken hun winst meer in het midden.
VORM.eind|Haasvaste en felle honden zijn op het eind sterker. Dit is hoeveel, per punt. Hun gemiddelde snelheid blijft gelijk.|Zij pakken hun winst meer op het eind.
VORMMAAT.dag|Elke hond heeft een goede of een slechte dag. Dit is hoeveel snelheid dat ongeveer scheelt, de hele wedstrijddag lang.|Er zijn meer verrassingen.|De beste hond wint vaker.
VORMMAAT.ronde|Een hond is ook niet elke ronde even goed. Dit is hoeveel snelheid dat ongeveer scheelt.|De uitslag verschilt meer van ronde tot ronde.
HAASAF.whippet|Zo ver loopt de haas voor de eerste whippet uit. Op een baan met klossen kan het iets meer zijn.
HAASAF.greyhound|Zo ver loopt de haas voor de eerste Greyhound uit.
HAASAF.speling|Zo veel mag die voorsprong ongeveer afwijken voordat de haas bijstuurt.|De afstand tot de haas schommelt meer.
START.traag|Zo lang wacht een hond met startcijfer 0 voordat hij weggaat.|Alle honden gaan later weg.
START.punt|Zo veel eerder gaat een hond weg, per punt start. Tien punten verschil is dus tien keer dit getal.|Een goede start levert meer op.
START.spreid|De ene start is de andere niet. Dit is hoeveel de reactietijd meestal verschilt.|De start is minder te voorspellen.
START.trek|Hoeveel geluk of pech een hond heeft bij het op gang komen. Een hond trekt gewoon op met ongeveer {BASIS_V.op}.|De eerste meters zijn minder te voorspellen.
START.vroeg.0|Een hond die te vroeg tegen de klep springt, verliest minstens zo veel tijd.|Te vroeg weg wordt duurder.
START.vroeg.1|Een hond die te vroeg tegen de klep springt, verliest hooguit zo veel tijd.|Te vroeg weg kan meer kosten.
START.hok|Zo ver staan de honden achter de startlijn, in het hok.|Ze lopen een stukje verder, dus de tijden worden iets langer.
START.sprong|De eerste sprongen geven extra vaart. Dit is hoeveel beter een whippet dan optrekt.|Whippets komen explosiever uit het hok.
START.sprongG|De eerste sprongen geven extra vaart. Dit is hoeveel beter een Greyhound dan optrekt.|Greyhounds komen explosiever uit het hok.
START.vol.0|Tot deze snelheid telt de extra kracht van de eerste sprongen helemaal mee.|De honden trekken langer hard op.
START.vol.1|Vanaf deze snelheid is de extra kracht van de eerste sprongen helemaal weg.|De honden trekken langer hard op.
START.rem|Hiermee wordt de snelheid van elke whippet vermenigvuldigd. Het stelt de tijden bij.|Alle whippets lopen harder. De onderlinge verschillen blijven.|Alle whippets lopen langzamer.
START.remG|Hiermee wordt de snelheid van elke Greyhound vermenigvuldigd. Het stelt de tijden bij.|Alle Greyhounds lopen harder.|Alle Greyhounds lopen langzamer.
KLEP.duur|Zo lang duurt het voordat de klep van het starthok helemaal open is.|De klep gaat langzamer open en de honden wachten langer.
KLEP.deel|De klep hoeft niet helemaal open te zijn. Vanaf dit deel kan een whippet eronderdoor.|De whippets komen later weg.
KLEP.deelG|De klep hoeft niet helemaal open te zijn. Vanaf dit deel kan een Greyhound eronderdoor.|De Greyhounds komen later weg.
LOTJESTART.spreid|Lotje start vaker zoals je van haar verwacht. Bij 0,5 is het toeval in haar start half zo groot als bij andere honden.|Haar start wisselt meer.|Haar start is bijna altijd even goed.
LOTJESTART.mis|Hoe vaak Lotje een slechte start heeft of te vroeg weg is, vergeleken met een andere hond met haar cijfers.|Ze mist haar start vaker. Bij 1 net zo vaak als een ander.|Ze mist haar start minder vaak.
KRAP|Wie strak langs de reling door de bocht gaat, loopt een kortere weg maar verliest snelheid. Dit verliest een hond zonder bochtenwerk. Met 99 punten bochten kost het bijna niets.|Bochten worden belangrijker.
BUITEN|Wie buitenom loopt, legt meer meters af. Bij 1 tellen al die meters mee, bij 0,5 de helft.|Buitenom lopen en inhalen in de bocht kost meer.|Buitenom lopen kost minder.
LIJN.naar|Zo veel dichter langs de reling lopen de honden. Het gesleten spoor op de grond schuift mee. Tijden en winkansen blijven gelijk.|De honden lopen dichter langs de reling.
LIJN.naarArm|Hetzelfde voor de baan in Amsterdam. Daar ligt de draad van de haas langs de reling, dus blijven de honden er iets verder vandaan.|De honden lopen dichter langs de reling.
JAAG|Een hond die pech had, zoals een botsing of een slechte start, loopt iets harder om terug te komen. Dit komt erbij per meter achterstand op de eerste.|Een hond met pech komt sneller terug.
JAAGMAX|Een hond die pech had, loopt om terug te komen hooguit zo veel harder.|Ook na veel pech komt een hond nog goed terug.
JAAGNA|Een hond die gewoon achter ligt, jaagt iets harder. Dit komt erbij per meter achterstand op de eerste. Zo blijft het veld bij elkaar.|De verschillen aan de finish worden kleiner.|De honden lopen verder uit elkaar.
JAAGNAMAX|Een hond die gewoon achter ligt, loopt daardoor hooguit zo veel harder.|De laatste hond blijft dichter bij de rest.
WIND|De tegenwind, voor elke hond gelijk. Bij 0,99 loopt iedereen 1% langzamer. Een hond die achter ligt, haalt dat weer in door harder te jagen.|Iedereen loopt iets harder.|Iedereen loopt iets langzamer.
RUIM.lijn|Zo ver van de reling loopt Lotje het liefst in de laatste bocht.|Ze loopt de laatste bocht ruimer en legt meer meters af.
RUIM.uit.0|Hoe hard Lotje in de bocht naar buiten zakt. Dit deel geldt altijd.|Ze zakt verder naar buiten.
RUIM.uit.1|Hoe hard Lotje in de bocht naar buiten zakt als ze strak langs de reling loopt. Het komt boven op het vaste deel.|Ze zakt in een krappe lijn verder naar buiten.
RUIM.kans|In zo veel van haar rennen waaiert Lotje na de laatste bocht naar buiten, op weg naar de zandbak.|Ze waaiert vaker uit.
RUIM.ver|Zo ver schuift Lotje naar buiten, elke keer dat ze kiest. Dat gaat in stapjes tot de grens hieronder.|Ze is sneller aan de buitenkant.
RUIM.max|Verder dan dit van de reling waaiert Lotje niet uit.|Ze waaiert verder uit en legt meer meters af.
INZICHT.ver.0|Zo ver kijkt een hond zonder koersinzicht vooruit om een vrije weg te zoeken.|Alle honden zien een opening eerder.
INZICHT.ver.1|Zo veel verder kijkt een hond met heel veel koersinzicht vooruit.|Slimme honden zien een opening eerder.
INZICHT.mis|Hoe vaak een hond een minder goede lijn kiest. Honden met veel koersinzicht hebben er weinig last van.|Honden met weinig inzicht lopen vaker verkeerd.|Honden kiezen vaker de beste lijn. Bij 0 altijd.
INZICHT.traag|Een hond met weinig koersinzicht kiest minder vaak opnieuw waar hij loopt. Dit is hoe groot dat verschil is.|Een hond met weinig inzicht reageert trager op een opening.
INZICHT.mid|Een hond met dit cijfer haalt gewoon in. Daarboven gaat het sneller, daaronder langzamer.
INZICHT.gat|Een hond die een opening ziet en erlangs gaat, loopt even zo veel sneller per punt koersinzicht.|Koersinzicht wordt belangrijker bij het inhalen.
INZICHT.duur|Zo lang duurt die versnelling bij het inhalen.|Slimme honden halen makkelijker in, honden met weinig inzicht juist moeilijker.
INZICHT.hak|Een hond die achter een ander vastzit, moet inhouden. Per punt koersinzicht verliest hij zo veel minder.|Slimme honden hebben minder last van drukte.
INZICHT.slot|In de eindsprint krijgt een hond die een ander inhaalt er per punt koersinzicht zo veel snelheid bij. Dat telt één keer per ingehaalde hond.|Slimme honden halen op het eind vaker in.
INZICHT.slotduur|Zo lang duurt die versnelling in de eindsprint.|Het inhalen levert meer meters op.
HITBOX.lang|Zo lang is een hond als het spel kijkt of twee honden elkaar raken.|De honden zitten eerder achter elkaar vast.
HITBOX.*.dun|Zo dicht kunnen twee honden naast elkaar komen, gemeten van midden tot midden. Daarbinnen botsen ze.|Ze botsen eerder.
HITBOX.*.stoor|Hoe dichtbij een ander mag lopen als een hond stoort.|Een storende hond blijft verder van de ander af.
HITBOX.*.naast|Zo ver opzij gaat een hond die naast een ander wil lopen.|Er zit meer ruimte tussen honden die naast elkaar lopen.
HITBOX.*.vrij|Zo veel ruimte moet er opzij zijn voordat een hond denkt dat hij erlangs kan.|Honden zitten vaker ingesloten.
HITBOX.*.rail|Zo dicht kan een hond bij de reling komen, gemeten vanaf het midden van zijn lijf.|De honden blijven verder van de reling af.
HITBOX.*.stijf|Hoe hard twee honden uit elkaar gaan als ze te dicht op elkaar zitten. Zo lopen ze niet door elkaar heen.|Ze gaan sneller uit elkaar.
SPURT.m|De eindsprint begint per hond en per ren ergens tussen dit punt en het punt hieronder. Dit is het vroegste.|Sommige honden beginnen eerder, dus haasvastheid en felheid tellen langer mee.
SPURT.laatst|Op dit punt voor de finish is elke hond aan zijn eindsprint begonnen.|Alle honden beginnen eerder, dus haasvastheid en felheid tellen langer mee.
SPURT.mid|Een hond met dit cijfer voor haasvastheid en felheid wint en verliest er in de eindsprint niets mee.
SPURT.hart|Zo veel sneller is een hond in de eindsprint, per punt haasvastheid.|Haasvastheid beslist vaker de ren.
SPURT.fel|Zo veel sneller is een hond in de eindsprint, per punt felheid. Dit telt altijd, ook zonder hond naast zich.|Felheid beslist vaker de ren.
SPURT.nek|Loopt er een ander vlakbij, dan is een hond in de eindsprint nog eens zo veel sneller per punt felheid.|Felle honden winnen vaker een nek-aan-nekrace.
SPURT.laf|Een hond met deze felheid wint en verliest niets als er een ander naast hem loopt. Daaronder houdt hij juist in.
SPURT.kop|Voor de hond die voor ligt, telt zo'n duel minder zwaar dan voor de hond die achter ligt. Bij 1 is het gelijk.|De koploper kan zich beter verdedigen.
SPURT.bij|Honden die binnen deze afstand van elkaar lopen, tellen als zij aan zij.|Er zijn vaker duels, dus felheid telt meer.
SPURT.taai|Een moeie hond met veel haasvastheid zakt minder in. Dit is hoeveel minder, per punt.|Haasvaste honden houden het tempo langer vast.
SPURT.basis|Zo veel sneller loopt elke hond in de eindsprint, los van zijn cijfers. Bij 1,004 is dat 0,4%.|Alle honden lopen op het eind harder.
SPURT.vanaf|Vanaf deze felheid kan een hond in de laatste meters vechtlust tonen. Dat zie je als melding in beeld. Sneller wordt hij er niet van.|Je ziet de melding minder vaak.
HAP|Een hond die de haas heeft gepakt, is in zijn volgende ren beter in haasvastheid en felheid. Bij 1,02 is dat 2%.|Een hap van de haas levert meer op.
HAPKANS|De kans dat de hond die als eerste in de zandbak is, de haas echt te pakken krijgt. Bij een haasvaste en felle hond is de kans groter.|Er wordt vaker een haas gepakt.
CRUISE.nodig|Een hond heeft minstens deze uithouding nodig om cruise te kunnen gebruiken.|Minder honden kunnen het.
CRUISE.tot|Tot dit deel van de ren is de knop cruise, daarna is hij Eindboost. Bij 85% is dat 53 meter voor de finish op 350 meter, en 71 meter op 475 meter.|De Eindboost kan pas later.|De Eindboost kan eerder.
CRUISE.laag|Met cruise loopt een hond iets langzamer dan zijn top. Dit gaat eraf voor elke 100 meter die hij na zijn top nog moet.|Cruise kost meer snelheid.|Cruise kost minder snelheid en wordt dus sterker.
CRUISE.lang|Op een lange baan houdt een hond met cruise wat meer in. Dit is hoe sterk. Bij 0 maakt de lengte niets uit.|Cruise kost op 475 meter meer snelheid.
CRUISE.spaar|Zo veel minder zakt een hond met cruise op het eind in.|Cruise wordt sterker.
CRUISE.adem|Met cruise verbruikt een hond al minder adem, omdat hij rustiger loopt. Dit komt daar nog bij.|Cruise wordt sterker.
CRUISE.in|Zo lang duurt het voordat cruise na het drukken helemaal werkt.|Cruise begint geleidelijker.
CRUISE.rit|Zit je hond na het drukken zo lang achter een ander vast, dan stopt cruise, en de Versnelling ook. Bij 0 stopt het nooit.|Cruise en Versnelling houden het in de drukte langer vol.
CRUISE.vooraf|Druk je net te vroeg voor de Eindboost, dan wacht je hond die paar meter en krijgt hij gewoon zijn Eindboost. Dit is hoe ver voor de grens dat nog kan.|Je mag eerder drukken.
VERSNEL.nodig|Een hond heeft minstens deze uithouding nodig om de Versnelling te kunnen gebruiken.|Minder honden kunnen het.
VERSNEL.v|Zoveel kilometer per uur loopt je hond harder zolang de Versnelling duurt.|De hond is sneller, maar zijn adem is ook eerder op.
VERSNEL.in|Zo lang duurt het voordat de Versnelling na het drukken helemaal werkt.|De Versnelling begint geleidelijker.
VERSNEL.op|Harder lopen kost vanzelf al meer adem. Dit gaat er elke seconde nog bij. Is de adem op, dan stopt de Versnelling en zakt je hond in.|De Versnelling stopt eerder. Te vroeg drukken wordt duurder.
VERSNEL.traag|De 2 km/u erbij is voor een snelle hond. Een hond met een lage topsnelheid haalt dit deel ervan.|De Versnelling helpt ook honden die niet snel zijn.|De Versnelling is meer iets voor snelle honden.
PAST.cruisemis|Elke knop past ergens bij. Zo sterk werkt cruise op een korte, droge baan bij een hond met genoeg uithouding. 1 is gewoon.|Het maakt minder uit of cruise past.|Cruise helpt minder als hij niet past.
PAST.cruisewel|Zo sterk werkt cruise op een lange of natte baan, of bij een hond met weinig uithouding. 1 is gewoon.|Cruise helpt meer als hij past.|Het maakt minder uit of cruise past.
PAST.boostmis|Zo sterk werkt de Eindboost bij een hond met weinig uithouding. 1 is gewoon.|Het maakt minder uit of de Eindboost past.|De Eindboost helpt minder als hij niet past.
PAST.boostwel|Zo sterk werkt de Eindboost bij een hond met heel veel uithouding. 1 is gewoon.|De Eindboost helpt meer als hij past.|Het maakt minder uit of de Eindboost past.
PAST.top|Vanaf deze topsnelheid wordt de Versnelling beter voor een hond.|Alleen heel snelle honden hebben er veel aan.|Meer honden hebben er veel aan.
PAST.adem|Vanaf deze uithouding wordt de Eindboost beter voor een hond.|Alleen honden met heel veel adem hebben er veel aan.|Meer honden hebben er veel aan.
PAST.ruim|Zo veel punten boven die grens past de Versnelling of de Eindboost helemaal.|Het verschil tussen honden loopt geleidelijker op.|Een paar punten maken al veel uit.
PAST.weinig|Onder deze uithouding past cruise steeds beter. Tien punten eronder past hij helemaal.|Cruise past bij meer honden.|Cruise past alleen bij honden met heel weinig adem.
PAST.nat|Op een natte baan past cruise. Vanaf zo nat past hij helemaal. 0 is droog, 100 is drijfnat.|Cruise past pas bij veel regen.|Cruise past al na een bui.
PAST.glad|Op een natte baan glijdt je hond bij het versnellen een beetje weg. Zo veel minder doet de Versnelling dan. Bij de Eindboost is het de helft.|Bij regen kun je de Versnelling beter laten.|Regen maakt voor de knoppen minder uit.
BOOST.kracht|Aan het begin van de Eindboost telt wat je hond aan adem over heeft, boven wat hij tot de finish nodig heeft. Dit is hoe goed hij die adem omzet in snelheid. Bij 18% loopt een hond met een kwart adem over en nog 50 meter te gaan ongeveer 4,5% harder.|De Eindboost wordt sterker.
BOOST.max|Harder dan dit kan een hond met de Eindboost niet, hoeveel adem hij ook over heeft. Zet je hem heel laat in, dan loop je tegen deze grens aan en blijft er adem ongebruikt.|Laat inzetten wordt beter.
BOOST.samen|Bij Samen spelen heeft elke hond bij de Eindboost evenveel adem over, anders is het niet eerlijk. Dit is hoeveel.|De Eindboost is bij Samen spelen sterker.
BOOST.nodig|Een hond heeft minstens deze uithouding nodig voor de Eindboost. Met Dieselmotor, Grote longen of Volle tank kan het ook met minder.|Minder honden kunnen het.
OPZIJ.nodig|Een hond heeft minstens dit koersinzicht nodig voor de grote stap opzij. Met de vaardigheid Wedstrijdinzicht mag het ook met minder.|Minder honden kunnen het.
OPZIJ.breed|Zo ver gaat je hond met de grote stap naar links of rechts.|Hij komt makkelijker om een ander heen.
OPZIJ.duur|Zo lang houdt je hond zijn nieuwe plek vast na een stap opzij, ook na de kleine stap.|De stap werkt langer door.
OPZIJ.v|Hiermee wordt de snelheid vermenigvuldigd als de stap nut heeft: er liep iemand voor je hond en ernaast is het vrij.|Op het goede moment opzij gaan levert meer op.
OPZIJ.dicht|Een stap opzij levert alleen snelheid op als er binnen deze afstand een hond voor de jouwe loopt.|De stap heeft vaker nut.
LICHT.breed|De kleine stap kan elke hond één keer per ren. Dit is hoe ver hij opzij gaat, in meters.|Hij komt makkelijker om een ander heen.
LICHT.deel|Hoeveel een kleine stap oplevert, vergeleken met een grote. Bij 0,5 is dat de helft.|De kleine stap wordt sterker.
STOOR.kans|De kans per seconde dat een hond met volle aanleg om te storen het ook probeert. Bij minder aanleg is de kans veel kleiner. Storen kan hooguit één keer per ren.|Er wordt vaker gestoord, en dus vaker gediskwalificeerd.
STOOR.ver|Een hond die wil storen, kijkt of er binnen deze afstand een ander loopt.|Hij vindt vaker een slachtoffer.
STOOR.loert|Zo lang probeert hij naast de ander te komen. Lukt dat niet op tijd, dan gebeurt er niets.|Het storen lukt vaker.
STOOR.bek|Zo ver zit de bek van een hond achter het punt van zijn neus waarmee het spel meet. Het bepaalt vooral of een hap er in beeld goed uitziet.
STOOR.half|Een hond kan de ander raken tussen diens neus en zo veel meter daarachter.|Het storen lukt vaker.
STOOR.zij|De twee honden moeten opzij binnen deze afstand lopen, anders raakt hij de ander niet.|Het storen lukt vaker.
DUW.flink|Honden die tegen elkaar komen, geven elkaar een duw. Vanaf dit verschil in snelheid opzij raakt de zwakste uit zijn pas. Daaronder is het een klein duwtje.|Er zijn minder flinke duwen.|Er zijn meer flinke duwen.
DUW.kracht|Is een hond sterker dan de ander, dan komt de duw harder aan. Dit is hoeveel, per punt verschil in kracht.|Kracht wordt belangrijker in de drukte.
DUW.tik|Zo lang heeft een hond last van een klein duwtje.|Een duwtje kost meer tijd.
DUW.deel|Een klein duwtje kost zo veel van het snelheidsverlies van een flinke duw. Bij 0,25 is dat een kwart.|Een duwtje kost meer.
DUW.stap|Raakt je hond een ander bij een kleine stap opzij, dan is dat pas een flinke duw bij dit verschil in kracht. Bij de grote stap is het altijd een flinke duw.|Kleine stappen blijven vaker een duwtje.
CONDITIE.vorm|Zo veel lager zijn alle eigenschappen van een hond met vorm 0. Bij vorm 100 gaat er niets af, bij 50 de helft.|In vorm zijn wordt belangrijker.
CONDITIE.moe|Zo veel gaat er van alle eigenschappen af, per punt moeheid. Een hond met moeheid 30 verliest dus dertig keer dit getal.|Uitrusten wordt belangrijker.
CONDITIE.zwaar|Hoe zwaar overgewicht telt voor start, topsnelheid en uithouding. Bij 1 kost 1% te zwaar ook 1% kracht. De eerste 2,5% kost niets.|Te zwaar zijn kost meer.
CONDITIE.mager|Hoe zwaar ondergewicht telt voor start, topsnelheid, uithouding en kracht. Bij 1 kost 1% te licht ook 1% kracht. De eerste 3,5% kost niets.|Te mager zijn kost meer.
WARMTE.zomer|De dag in het jaar waarop het gemiddeld het warmst is. Dag 200 is 19 juli.|De warmste tijd valt later in het jaar.|De warmste tijd valt eerder.
WARMTE.midden|Het spel rekent met kou van 0% (warm) tot 100% (erg koud). Dit is het gemiddelde over het jaar. Hoe kouder, hoe meer inlopen helpt.|Het is vaker koud, dus inlopen is vaker nodig.
WARMTE.zwaai|Zo veel kouder dan gemiddeld is het midden in de winter, en zo veel warmer midden in de zomer.|De seizoenen verschillen meer.
WARMTE.dag|De ene dag is warmer dan de andere. Dit is het grootste verschil tussen twee dagen in dezelfde tijd van het jaar.|Het weer wisselt meer van dag tot dag.
WARMTE.nat|Zo veel kouder telt het als het regent.|Bij regen helpt inlopen meer.
WARMTE.liep|Zo veel minder kou voelt een hond die vandaag al heeft gelopen.|Inlopen voor een volgende ren is minder nodig.
WARMTE.zwak.0|Sprintjes helpen een trage starter meer dan een snelle. Dat extra voordeel begint onder dit startcijfer. Een hond die sneller start, krijgt alleen het gewone voordeel.|Meer honden hebben iets extra's aan sprintjes.
WARMTE.zwak.1|Bij dit startcijfer of lager is het extra voordeel van sprintjes op zijn grootst.|Trage starters krijgen eerder het volle voordeel.
WARMTE.geen.traag.0|Zo veel later is een hond weg als hij rechtstreeks naar het starthok gaat, ook op een warme dag. Onder nul betekent: juist eerder weg.|Niet inlopen kost meer.
WARMTE.geen.traag.1|Zo veel komt daar op een heel koude dag bij. Is het half zo koud, dan is het de helft.|Niet inlopen kost bij kou meer.
WARMTE.geen.acc.0|Zo veel slechter komt een hond op gang als hij niet is ingelopen, ook op een warme dag.|Niet inlopen kost meer.
WARMTE.geen.acc.1|Zo veel komt daar op een heel koude dag bij.|Niet inlopen kost bij kou meer.
WARMTE.geen.v.0|Zo veel langzamer loopt een hond de hele ren als hij niet is ingelopen, ook op een warme dag.|Niet inlopen kost meer.
WARMTE.geen.v.1|Zo veel komt daar op een heel koude dag bij.|Niet inlopen kost bij kou meer.
WARMTE.geen.e|Een hond die niet inloopt, begint frisser. Bij 1,055 heeft hij 5,5% meer adem dan na rustig inlopen.|Rechtstreeks naar het starthok wordt aantrekkelijker.
WARMTE.sprint.traag.0|Zo veel eerder is een hond weg na inlopen met sprintjes. Dit geldt voor elke hond en elk weer.|Sprintjes leveren meer op.
WARMTE.sprint.traag.1|Zo veel komt daar op een heel koude dag bij.|Sprintjes leveren bij kou meer op.
WARMTE.sprint.traag.2|Zo veel komt daar bij een heel trage starter bij.|Sprintjes leveren een trage starter meer op.
WARMTE.sprint.acc.0|Zo veel beter komt een hond op gang na inlopen met sprintjes. Dit geldt voor elke hond en elk weer.|Sprintjes leveren meer op.
WARMTE.sprint.acc.1|Zo veel komt daar op een heel koude dag bij.|Sprintjes leveren bij kou meer op.
WARMTE.sprint.acc.2|Zo veel komt daar bij een heel trage starter bij.|Sprintjes leveren een trage starter meer op.
WARMTE.sprint.e|Sprintjes kosten adem. Bij 0,97 begint een hond de ren met 97% van zijn adem.|Sprintjes kosten minder.|Sprintjes kosten meer.
LOTJEINLOOP.trek|Hoe hard Lotje aan de lijn trekt, vergeleken met een andere hond met haar haasvastheid en felheid. Bij 1,2 is dat 20% harder.|Ze wordt bij het inlopen vaker moe.|Inlopen met Lotje wordt aantrekkelijker.
LOTJEINLOOP.min|Trekken loopt van 0 (niet) tot 1 (de hele tijd). Vanaf {TREK.grens.0} telt het als één keer. Met dit getal trekt Lotje altijd minstens één keer. Dat kost bijna niets.|Ze trekt elke keer langer.
LOTJEINLOOP.koud|De kans op een spierblessure als Lotje rechtstreeks naar het starthok gaat en nog niet warm is.|Rechtstreeks gaan is gevaarlijker.
LOTJEINLOOP.warm|Dezelfde kans als ze nog warm is van een vorige ren waarna ze goed is uitgelopen.|Rechtstreeks gaan is gevaarlijker.
TREK.e|Een hond die de hele tijd aan de lijn trok, begint de ren met dit deel van zijn adem. Bij 0,72 is dat 72%. Wie half zo veel trok, verliest maar ongeveer een vijfde daarvan.|Trekken kost minder.|Trekken kost meer.
TREK.moe|Zo veel moeheid komt erbij als een hond de hele tijd aan de lijn trok. Wie half zo veel trok, krijgt er maar ongeveer een vijfde van.|Trekken maakt meer moe.
TREK.p|Even trekken kost bijna niets, lang trekken veel. Dit getal bepaalt hoe steil dat oploopt.|Alleen heel lang trekken kost nog iets.|Ook even trekken kost al iets.
TREK.k|Hoe hard een hond trekt, verschilt per keer. Dit getal bepaalt hoeveel.|Een hond trekt vaker zoals je verwacht.|Het verschilt meer van keer tot keer.
TREK.max|Hoe hard de ergste trekkers gemiddeld trekken. 100% is de hele tijd.|Alle honden trekken meer.
TREK.grens.0|Trekt een hond korter dan dit, dan telt het niet. Vanaf hier heeft hij één keer getrokken en heet hij zo goed als fris.|Honden trekken vaker helemaal niet.
TREK.grens.1|Vanaf hier heeft hij een paar keer getrokken en heet hij licht moe. Dit is de tekst die je ziet; wat het kost, staat bij adem en moeheid.
TREK.grens.2|Vanaf hier heeft hij lang getrokken en heet hij moe. Dit is de tekst die je ziet; wat het kost, staat bij adem en moeheid.
TREK.grens.3|Vanaf hier heeft hij de hele tijd getrokken en heet hij erg moe. Dit is de tekst die je ziet; wat het kost, staat bij adem en moeheid.
UITLOOP.duur|Zo lang duurt een filmpje van het uitlopen. Voor het herstel maakt het niets uit of je kijkt.
UITLOOP.rust|Zo veel vermoeidheid raakt een hond kwijt tussen twee rennen op dezelfde dag.|Je hond begint frisser aan de volgende ren.
UITLOOP.eind|Zo veel vermoeidheid raakt een hond kwijt na zijn laatste ren van de dag.|Je hond is na een wedstrijd sneller weer fit.
INLOPEN.geen.warm|De kans op een spierblessure als een hond rechtstreeks naar het starthok gaat, maar nog warm is van de vorige ren. Lotje heeft een eigen getal.|Rechtstreeks gaan is gevaarlijker.
INLOPEN.geen.scheur|De kans op een spierblessure als een hond rechtstreeks naar het starthok gaat. Dit is het gemiddelde; per hond verschilt het. Lotje heeft een eigen getal.|Niet inlopen is gevaarlijker.
INLOPEN.rustig.scheur|De kans op een spierblessure per ren na rustig inlopen. Dit is het gemiddelde; per hond verschilt het. De tegenstanders lopen altijd rustig in.|Alle honden zijn vaker geblesseerd.
INLOPEN.sprint.scheur|De kans op een spierblessure per ren na inlopen met sprintjes. Dit is het gemiddelde; per hond verschilt het.|Sprintjes zijn gevaarlijker.
INLOPEN.*.laat|De kans dat je na dit inlopen te laat bij het hok bent. Je mist dan de loting en krijgt het buitenste hok.|Je bent vaker te laat.
INLOPEN.*.trek|Hoeveel een hond bij deze keuze aan de lijn trekt. 1 is zoals bij rustig inlopen, 0 is niet.|De hond wordt er vaker moe van.
INLOPEN.sprint.leeg|De kans dat een hond na sprintjes aan het eind van de ren leeg is. Met veel uithouding is de kans kleiner, met weinig groter. Bij Lotje is het precies dit getal.|Sprintjes worden minder aantrekkelijk.
VALKANS|De kans per ren dat een hond door een misstap valt. Er vallen hooguit twee honden per ren.|Er wordt vaker gevallen.
VALBLES|De kans dat een hond die valt ook geblesseerd raakt. Anders staat hij gewoon weer op.|Een val heeft vaker gevolgen.
TEENKANS|De kans per ren dat een hond door een misstap een dikke teen krijgt. Hij loopt dan iets langzamer en moet daarna rusten.|Er zijn vaker dikke tenen.
SCHEURT|Een spierblessure is een verrekking of een scheuring. Dit deel is een scheuring, met veel langer rust.|Spierblessures zijn vaker ernstig.
SPIERSD|Niet elke hond heeft even sterke spieren. Dit is hoeveel de kans op een spierblessure meestal per hond verschilt. Bij 0,33 is dat ongeveer een derde.|De verschillen tussen honden worden groter.|Bij 0 heeft elke hond dezelfde kans.
SPIERGRENS|Een grens aan dat verschil, zodat geen hond heel veel of helemaal geen kans heeft. Een hond wijkt hooguit zo veel keer het getal hierboven af.|Er zijn meer honden met heel zwakke of heel sterke spieren.
RUST.scheur|Zo lang mag een hond niet rennen na een spierscheuring.|Hij mist meer wedstrijden.
RUST.verrek.0|Een verrekking duurt de ene keer korter dan de andere. Dit is de kortste rust.|Hij mist meer wedstrijden.
RUST.verrek.1|Een verrekking duurt de ene keer langer dan de andere. Dit is de langste rust.|Hij mist meer wedstrijden.
RUST.teen|Zo lang mag een hond niet rennen met een dikke teen.|Hij mist meer wedstrijden.
RUSTVORM.af|Kies je rust als training, dan gaat er per twee weken zo veel vorm af.|Veel rusten wordt minder slim.
RUSTVORM.min|Door rust zakt de vorm niet verder dan dit.|Een hond die veel rust, blijft beter in vorm.
LEER.tempo|Dit deel van wat een hond nog kan leren, komt er per twee weken bij, bij een training met leerfactor 1. Hoe dichter bij zijn top, hoe langzamer het dus gaat.|Honden leren sneller.
LEER.jong|Tot 15 maanden leert een hond zo veel keer zo snel als daarna.|Jonge honden leren sneller.
LEER.herstel|Zo veel moeheid gaat er in twee weken vanzelf af.|Honden zijn sneller uitgerust en kunnen vaker rennen.
LEER.moeVan|Is een hond moeier dan dit, dan leert hij minder van een training.|Je kunt harder trainen zonder nadeel.
LEER.moeLeert|Een hond die te moe is, leert nog zo veel. Bij 0,4 is dat 40% van gewoon.|Te moe zijn is minder erg.
LEER.spel|Speel je een oefening zelf en haal je de volle score, dan leert je hond zo veel meer. Bij een halve score is het de helft.|Zelf spelen levert meer op.
LEER.heuvel|Gooi je de bal de heuvel op, dan leert je hond zo veel extra. Dat telt hooguit twee keer.|De heuvel levert meer op.
LEER.overVan|Is een hond na de training moeier dan dit, dan kan hij overtraind raken.|Je kunt harder trainen zonder gevaar.
LEER.over|De kans dat een hond die te moe is, ook echt geblesseerd raakt. Het telt per periode tussen twee wedstrijden.|Te hard trainen is gevaarlijker.
LEER.overDagen|Zo lang moet een overtrainde hond rusten.|Hij mist meer wedstrijden.
LEER.kg|Zo veel zwaarder wordt een hond in twee weken, per punt dat zijn voer meer geeft dan de training kost.|Het gewicht verandert sneller, omhoog en omlaag.
EXTRA.max|Zo veel andere oefeningen die je zelf speelde, tellen mee naast de gekozen training.|Veel zelf spelen levert meer op.
EXTRA.deel|Een extra oefening levert dit deel op van wat een gewone training geeft, bij een volle score.|Extra oefeningen leveren meer op.
EXTRA.moe|Een extra oefening kost dit deel van de moeheid van een gewone training.|Extra oefeningen maken meer moe.
ZATERDAG.voor|De gewone clubzaterdag is zo veel dagen voor de wedstrijd.|Je hond heeft langer om uit te rusten.
ZATERDAG.max|Zo veel oefeningen kan een hond op een gewone clubzaterdag doen.|Een clubzaterdag levert meer op, maar maakt ook meer moe.
ZATERDAG.haas|Zo veel moeheid geeft de oefening achter de haas.|De oefening maakt meer moe.
ZATERDAG.start|Zo veel moeheid geeft het oefenen in het starthok.|De oefening maakt meer moe.
ZATERDAG.proef|Zo veel moeheid geeft een proefren.|De oefening maakt meer moe.
ZATERDAG.jeugd|Zo veel moeheid geeft een jeugdloopje.|Het loopje maakt meer moe.
ZATERDAG.jeugdVer|Zo ver loopt een pup in een jeugdloopje. Het spel zoekt daar een recht stuk bij om te starten, dus op sommige banen is het iets korter of langer.|Het loopje is langer.
ZATERDAG.licht|Is er alleen de dag voor de wedstrijd tijd, dan is het een lichte training. Zo veel moeheid geeft die.|De lichte training maakt meer moe.
ZATERDAG.maten|Zo veel clubgenoten lopen er hooguit mee in een proefren.|Een proefren is soms drukker.
ZATERDAG.lichtDeel|Een lichte training levert dit deel op van een gewone oefening.|De lichte training levert meer op.
ZATERDAG.club|Laat je de training aan de club over, dan telt die als deze score.|Het aan de club overlaten levert meer op.
ZATERDAG.vorm|Zo veel vorm geeft een clubzaterdag met alle oefeningen en een volle score.|Je hond komt sneller in vorm.
ZATERDAG.kans|De kans dat er op een clubzaterdag iets bijzonders gebeurt, zoals een tip of een bui.|Er gebeurt vaker iets.
BIJZ.roem|Zo veel aanzien krijgt je kennel als je een bijzondere dag wint: de avond onder de lampen, de ren tegen België of de dag voor jonge honden.|Winnen levert meer op.
BIJZ.tweede|Zo veel aanzien geeft de tweede plaats op de lampenavond of de dag voor jonge honden.|Tweede worden levert meer op.
BIJZ.mee|Zo veel aanzien geeft meedoen, ook als je niet bij de eerste twee zit.|Meedoen levert meer op.
BIJZ.vorm|Zo veel vorm krijgt een hond die meeloopt op een bijzondere dag.|Je hond komt sneller in vorm.
BIJZ.samen|Een hond die meeloopt, went aan andere honden. Zo veel gaat zijn groepsgedrag omhoog.|Honden leren sneller netjes te lopen in een groep.
BIJZ.moe|Zo veel moeheid geeft een bijzondere dag.|De dag maakt meer moe.
BIJZ.tussen|Op de lampenavond worden alle honden elke ronde een beetje moe. Zo veel komt er per ronde bij.|De finale loopt langzamer, en uithouding telt zwaarder.
BIJZ.mee2|Zo veel eigen honden mag je hooguit meenemen naar de lampenavond.|Je kunt met meer honden meedoen.
BIJZ.zwaar|Het spel zoekt Belgische honden die aan die van jou gewaagd zijn. Gemiddeld lopen ze zo veel seconden sneller.|De landenren wordt moeilijker.
BIJZ.licht|Het spel zoekt voor de lampenavond honden die aan die van jou gewaagd zijn. Zo veel seconden zijn ze gemiddeld langzamer.|De lampenavond wordt makkelijker.
BIJZ.jongVan|Zo oud moet een hond zijn voor de dag voor jonge honden.|Je moet langer wachten met een pup.
BIJZ.jongTot|Tot en met deze leeftijd mag een hond meedoen aan de dag voor jonge honden.|Een hond kan langer meedoen.
BIJZ.jongVer|Zo ver is een loopje op de dag voor jonge honden. Het spel zoekt daar een recht stuk bij om te starten.|De loopjes zijn langer.
BIJZ.straf|Stoort een hond of valt hij op de dag voor jonge honden of in de landenren, dan krijgt hij de tijd van de langzaamste hond en komt dit erbij.|Storen kost meer.
BIJZ.roep|Op de dag voor jonge honden kun je je hond roepen in het laatste stuk. Zo lang is dat stuk.|Je kunt eerder roepen.
BIJZ.lok|Elke jonge hond komt ergens het liefst voor: worst, de piepende eend of een fluitje. Kies je dat goed, dan versnelt hij zo veel keer harder.|Goed kiezen levert meer op.
BIJZ.lokMis|Kies je iets waar de hond niets om geeft, dan werkt het roepen nog maar voor dit deel.|Verkeerd kiezen kost minder.
BIJZLEER.hart|Dit deel van wat een hond nog kan leren aan haasvastheid, leert hij op een bijzondere dag.|Je hond leert er meer van.
BIJZLEER.inzicht|Dit deel van wat een hond nog kan leren aan koersinzicht, leert hij op een bijzondere dag.|Je hond leert er meer van.
BIJZLEER.duur|Dit deel van wat een hond nog kan leren aan uithouding, leert hij op een bijzondere dag.|Je hond leert er meer van.
BIJZLEER.start|Dit deel van wat een hond nog kan leren aan de start, leert hij op een bijzondere dag.|Je hond leert er meer van.
BIJZLEER.bocht|Dit deel van wat een hond nog kan leren aan bochtenwerk, leert hij op een bijzondere dag.|Je hond leert er meer van.
BIJZLEER.top|Dit deel van wat een hond nog kan leren aan topsnelheid, leert hij op een bijzondere dag.|Je hond leert er meer van.
BOKAAL.vanaf|Zoveel geld moet er in kas zijn voordat je voor het eerst een eigen wedstrijd kunt uitschrijven.|Je kunt er later mee beginnen.|Je kunt er eerder mee beginnen.
BOKAAL.tin|Zoveel kost een bokaal van tin.|Duurder.
BOKAAL.koper|Zoveel kost een bokaal van koper.|Duurder.
BOKAAL.zilver|Zoveel kost een bokaal van zilver.|Duurder.
BOKAAL.goud|Zoveel kost een vergulde bokaal.|Duurder.
BOKAAL.massief|Zoveel kost een bokaal van massief goud. Dit is het duurste wat er in het spel te koop is.|Je moet er langer voor sparen.
BOKAAL.amfoor|Zoveel komt er bij de prijs van het metaal als je de vaas met oren kiest.|Duurder.
BOKAAL.terrine|Zoveel komt er bij de prijs van het metaal als je de soepterrine kiest.|Duurder.
BOKAAL.beeld|Zoveel komt er bij de prijs van het metaal als je het beeldje van je hond kiest.|Duurder.
BOKAAL.plaatje|Gebruik je dezelfde bokaal nog een jaar, dan betaal je alleen het plaatje met de naam van de winnaar.|Een volgende keer kost meer.
BOKAAL.huur|Zoveel kost het om je wedstrijd op een andere baan dan je eigen te houden.|Weggaan kost meer.
BOKAAL.ver|Zoveel kost de baan in België.|Beringen kost meer.
BOKAAL.snert|Zoveel vraagt Greet voor de snert.|Duurder.
BOKAAL.fanfare|Zoveel vraagt de fanfare.|Duurder.
BOKAAL.lampen|Zoveel kosten de lampen, zodat je in de avond kunt rennen.|Duurder.
BOKAAL.a|Een hond uit klasse A komt niet voor niets. Dit vraagt de eigenaar als de hond gemiddeld 60 punten heeft.|Goede honden komen minder snel.|Goede honden komen sneller.
BOKAAL.b|Zoveel vraagt de eigenaar meer, per punt dat de hond beter is dan 60.|Sterke honden worden duurder.|Sterke honden worden goedkoper.
BOKAAL.c|Dit telt steeds zwaarder mee, hoe verder de hond boven de 60 punten zit.|Vooral de allerbesten worden duurder.|De allerbesten komen sneller.
BOKAAL.perB|Honden onder de 52 punten komen voor de eer. Daarboven vraagt de eigenaar dit per punt.|Goede honden uit klasse B kosten meer.
BOKAAL.top|Voor minder dan dit bedrag komt de bekendste hond niet.|De bekendste hond komt minder snel.|De bekendste hond komt sneller.
BOKAAL.ster|Je wedstrijd krijgt een ster als de reling een goed cijfer geeft. Per ster vragen de eigenaren zoveel minder.|Een bekende wedstrijd trekt sneller goede honden.
BOKAAL.basis|Met dit cijfer begint elke eigen wedstrijd.|Hogere cijfers.|Lagere cijfers.
BOKAAL.veld|Zoveel komt erbij als er zes toppers lopen.|Een sterk veld telt zwaarder.
BOKAAL.spanning|Zoveel komt erbij als de eerste twee bijna gelijk over de streep komen.|Een spannende finish telt zwaarder.
BOKAAL.saai|Zoveel gaat eraf als de winnaar meer dan een seconde voor is.|Een saaie ren kost meer.
BOKAAL.leeg|Zoveel gaat eraf voor elk starthok waar geen hond in zit.|Lege hokken kosten meer.
BOKAAL.nat|Zoveel gaat eraf als het regent.|Regen kost meer.
BOKAAL.warm|Zoveel komt erbij als er snert is. Met regen telt het dubbel.|Snert levert meer op.
BOKAAL.muziek|Zoveel komt erbij als de fanfare speelt.|De fanfare levert meer op.
BOKAAL.licht|Zoveel komt erbij als er lampen langs de baan staan.|De lampen leveren meer op.
BOKAAL.weer|Wint er jaar na jaar een hond van jou, dan gaat er per jaar op rij zoveel af, tot hooguit drie keer.|Je eigen bokaal winnen kost meer.
BOKAAL.bekend|Geeft de reling minstens dit cijfer, dan krijgt je wedstrijd er een ster bij.|Sterren worden moeilijker.|Sterren worden makkelijker.
BOKAAL.roem|Het aanzien dat je kennel krijgt, van 1 bij een laag cijfer tot 6 bij een negen, maal dit getal.|Je wedstrijd levert meer aanzien op.|Je wedstrijd levert minder aanzien op.
GLANS.tin|Zoveel komt erbij voor een bokaal van tin.|Tin levert meer op.
GLANS.koper|Zoveel komt erbij voor een bokaal van koper.|Koper levert meer op.
GLANS.zilver|Zoveel komt erbij voor een bokaal van zilver.|Zilver levert meer op.
GLANS.goud|Zoveel komt erbij voor een vergulde bokaal.|Verguld levert meer op.
GLANS.massief|Zoveel komt erbij voor een bokaal van massief goud.|Massief goud levert meer op.
JURY.foto|Zo veel waardering van de club krijg je voor elke finishfoto die je goed leest.|Goed kijken levert meer op.
JURY.drie|Dit komt erbij als je alle drie de finishfoto's goed hebt.|Alles goed is meer waard.
JURY.weer|Zit je aan de jurytafel, dan vraagt de club het op zijn vroegst na zo veel dagen weer. In de kantine mag het elke wedstrijddag.|De club vraagt het minder vaak.
JURY.kans|Zo groot is dan per clubdag de kans dat de club je voor de jurytafel vraagt.|De club vraagt het vaker.
RIJP.0.0|Tot deze leeftijd kan een pup alleen het deel hieronder. Daarna groeit hij door.|Pups beginnen later met groeien.
RIJP.0.1|Dit deel van zijn aanleg kan een pup al, zonder training.|Pups zijn eerder goed.
RIJP.1.0|Op deze leeftijd kan een hond het deel hieronder.|Jonge honden worden later goed.
RIJP.1.1|Dit deel van zijn aanleg kan een hond dan al, zonder training.|Jonge honden zijn eerder goed.
RIJP.2.0|Vanaf deze leeftijd is een hond volwassen en groeit hij niet meer vanzelf.|Honden zijn later volwassen.
RIJP.2.1|Dit deel van zijn aanleg kan een volwassen hond zonder training. De rest komt door trainen.|Training wordt minder belangrijk.
LOTJE87.van|In haar eerste jaar is Lotje nog niet zo goed in inzicht, bochten en uithouding. Tot deze leeftijd zijn die het laagst. In maart 1987 is ze 27 maanden.|Ze blijft langer op haar beginniveau.
LOTJE87.tot|Vanaf deze leeftijd is Lotje op haar niveau van de zomer van 1987.|Ze doet er langer over.
LOTJE87.eind|Op deze leeftijd begint haar tweede jaar, met het getal voor 1988. 36 maanden is december 1987.|Ze blijft langer op haar niveau van 1987.
LOTJE87.begin|Zo veel lager is Lotje in maart 1987 in koersinzicht en uithouding dan een jaar of twee later. Ook haar bochten zijn dan lager.|Ze wint in het begin minder.|Ze is vanaf het begin beter.
LOTJE87.zomer|Zo veel lager is Lotje in de zomer van 1987 in koersinzicht en uithouding. Ook haar bochten zijn dan lager.|Ze wint in 1987 minder.|Ze wint in 1987 meer.
LOTJE87.vol|Welk deel van die verlaging ook geldt voor haar start, topsnelheid, haasvastheid, felheid en kracht. Bij 0% zijn die al op hun gewone niveau.|Ze is in haar eerste twee jaar op alles minder.
LOTJE87.bocht*|Voor haar bochten in 1987 geldt een eigen verlaging.|Ze loopt de bochten in 1987 minder goed.
LOTJE88.eind|Vanaf deze leeftijd is Lotje op volle kracht. 48 maanden is december 1988.|Ze is later op haar best.
LOTJE88.af|Zo veel lager is Lotje in 1988 in inzicht, bochten en uithouding.|Ze wint in 1988 minder.
LOTJE91.van|Vanaf deze leeftijd wordt Lotje minder. 71 maanden is november 1990.|Ze blijft langer goed.
LOTJE91.tot|Vanaf deze leeftijd is de hele verlaging van haar laatste jaar ingegaan. 75 maanden is maart 1991.|Ze wordt langzamer minder.
LOTJE91.af|Zo veel lager is Lotje in 1991 op alles, behalve koersinzicht en haasvastheid.|Ze wint in 1991 minder.
LAAT.start|Lotje moet in het begin nog ervaring opdoen. Bij de vier punten van haar groei staat hoeveel. Dit is hoe zwaar dat voor haar start telt.|Haar start begint lager.
LAAT.bocht|Lotje moet in het begin nog ervaring opdoen. Dit is hoe zwaar dat voor haar bochten telt.|Haar bochten beginnen lager.
LAAT.inzicht|Lotje moet in het begin nog ervaring opdoen. Dit is hoe zwaar dat voor haar koersinzicht telt.|Haar koersinzicht begint lager.
LOTJEGROEI.*.0|Lotjes groei staat op vier leeftijden vast. Dit is er een van. Ertussenin gaat het geleidelijk.
LOTJEGROEI.*.1|Zo veel lager dan haar potentieel is Lotje op die leeftijd, op alles. Onder nul betekent: er net boven.|Ze is op die leeftijd minder goed.
LOTJEGROEI.*.2|Zo veel gaat er op die leeftijd nog extra af van haar bochten. Bij koersinzicht en start telt het zoals bij „hoe zwaar”.|Ze heeft op die leeftijd minder ervaring.
NEST.deel|Een teef wordt na een nest iets minder, op alles behalve koersinzicht en haasvastheid. Na het eerste nest is dat één keer dit getal, na het tweede drie keer en na het derde zes keer.|Een nest kost meer.
NEST.max|Meer dan dit gaat er door nesten nooit af.|Heel veel nesten kosten meer.
ERF.ruis|Een pup krijgt de helft van zijn aanleg van zijn vader en de helft van zijn moeder. Daar komt geluk of pech bij. Dit is hoe groot dat meestal is.|Pups verschillen meer van hun ouders.
ERF.perk|De kans dat een pup een blijvende vaardigheid of zwakte van een ouder krijgt. Daar komt nog een kleine kans bij die past bij zijn eigen aanleg.|Vaardigheden blijven vaker in de familie.
ERF.maat|Hoeveel de hoogte van een pup op die van zijn ouders lijkt. Bij 0% maakt het niet uit hoe groot de ouders zijn.|Grote ouders krijgen vaker grote pups.
SPREID|Honden zijn niet allemaal even groot. Dit is hoeveel de hoogte meestal van het gemiddelde afwijkt.|Er zijn meer heel kleine en te grote honden.
GEWICHT.teef|Zo zwaar hoort een teef met een gemiddelde bouw te zijn, bij een schofthoogte van {GEWICHT.cm}. Met dit getal wegen alle teven samen gemiddeld 11,9 kg. Alleen te zwaar of te mager zijn kost snelheid.|Alle teven worden zwaarder. Lotje zelf blijft 11,8 kg.
GEWICHT.reu|Zo zwaar hoort een reu met een gemiddelde bouw te zijn, bij een schofthoogte van {GEWICHT.cm}. Alleen te zwaar of te mager zijn kost snelheid.|Alle reuen worden zwaarder.
GEWICHT.cm|De schofthoogte waar het gewicht van een gewone teef en reu bij hoort. Andere honden worden daarmee vergeleken.|Alle honden worden lichter.|Alle honden worden zwaarder.
GEWICHT.macht|Hoe snel het gewicht stijgt met de schofthoogte. Bij 1 is een hond die 10% hoger is ook 10% zwaarder. Bij 3 is dat 33%.|Grote honden worden zwaarder en kleine lichter.
GEWICHT.bouw|Een heel stevig gebouwde hond is zo veel zwaarder dan een gewone hond van dezelfde hoogte, en een heel fijne zo veel lichter.|Honden van dezelfde hoogte verschillen meer in gewicht.
GEWICHT.min|Lichter dan dit hoort een gezonde volgroeide whippet niet te zijn, hoe klein en fijn hij ook is.|Kleine honden worden zwaarder.
GEWICHT.max|Zwaarder dan dit hoort een gezonde volgroeide whippet niet te zijn, hoe groot en gespierd hij ook is. Honden met twee keer de krachtlijn mogen zwaarder zijn.|Grote honden worden zwaarder.
KRACHTLIJF.bouw|Zo veel meer aanleg voor kracht krijgt een heel stevige nieuwe hond, tegenover zijn andere eigenschappen. Een heel fijne hond krijgt zo veel minder. Honden die er al zijn, veranderen niet.|Je ziet beter aan een hond hoe sterk hij is.
KRACHTLIJF.cm|Zo veel aanleg voor kracht krijgt een nieuwe hond erbij voor elke cm boven het midden van zijn sekse, en eraf voor elke cm eronder.|Grote honden zijn vaker sterk en kleine vaker niet.
KRACHTLIJF.eigen|Hoeveel van het toeval in kracht overblijft. Bij 0% ligt kracht helemaal vast aan bouw en hoogte.|Kracht past minder goed bij het lijf.
KRACHTLIJF.talent|Een hond met een uitgesproken talent voor kracht mag die houden, en krijgt dan een stevig lijf. Dit is hoeveel punten hij daarvoor moet afwijken van zijn andere eigenschappen.|Er zijn minder echte krachtpatsers.
KRACHTLIJF.erft|Hoeveel van de extra of ontbrekende kracht van de ouders een pup meekrijgt, los van zijn eigen bouw en hoogte.|Pups lijken in kracht meer op hun ouders.
GROOTTE.top|Zo veel cm boven het midden van zijn sekse is een hond op zijn best. Nog groter is niet beter.|Grotere honden zijn in het voordeel.
GROOTTE.krom|Hoe snel de aanleg daalt als een hond verder van de gunstigste hoogte af zit. Bij 0 telt grootte niet mee.|Kleine honden krijgen minder aanleg.
GROOTTE.deel.start|Hoe zwaar de grootte telt voor de aanleg voor start.|Kleine honden krijgen minder start.
GROOTTE.deel.top|Hoe zwaar de grootte telt voor de aanleg voor topsnelheid.|Kleine honden krijgen minder topsnelheid.
GROOTTE.deel.duur|Hoe zwaar de grootte telt voor de aanleg voor uithouding.|Kleine honden krijgen minder uithouding.
GROOTTE.deel.bocht|Hoe zwaar de grootte telt voor de aanleg voor bochten.|Kleine honden krijgen minder bochten.
GROOTTE.deel.fel|Hoe zwaar de grootte telt voor de aanleg voor felheid.|Kleine honden krijgen minder felheid.
GROOTTE.klasse.A|Tegenstanders in klasse A zijn gemiddeld wat groter. Dit is hoe sterk dat is.|Meer grote honden in klasse A.
GROOTTE.klasse.B|Hoe groot tegenstanders in klasse B gemiddeld zijn. Bij 0 gewoon.|Meer grote honden in klasse B.
GROOTTE.klasse.C|Tegenstanders in klasse C zijn gemiddeld wat kleiner. Dit is hoe sterk dat is.|Meer grote honden in klasse C.
GROOTTE.los|Hoe los de hoogte van een tegenstander van zijn niveau mag staan.|Meer kleine honden die toch goed zijn, en grote die tegenvallen.
UITGROEI.eind|Leeftijd waarop een gewone hond al zijn spieren en gewicht heeft. Een teef is eerder klaar, een reu later.|Jonge honden blijven langer licht.
UITGROEI.sekse|Zo veel maanden is een teef eerder klaar, en een reu later.|Teven zijn nog eerder klaar en reuen later.
UITGROEI.cm|Zo veel maanden later is een hond klaar voor elke cm boven het midden van zijn sekse.|Grote honden groeien langer door.
UITGROEI.kg|Zo veel lichter is een hond van 12 maanden dan als hij volgroeid is.|Jonge honden zijn lichter op de kaart.
UITGROEI.hoog|Zo veel lager is een hond voor elke maand die hij nog in de hoogte groeit. Alleen wat je op de kaart ziet.|Jonge honden zijn lager op de kaart.
UITGROEI.rijp|Zo veel maanden later komt een hond op volle kracht voor elke cm schofthoogte. Kleine honden zijn er dus eerder.|Grote honden zijn later op hun best.
SUPER.pup|De kans per pup op superaanleg: één eigenschap die bijna zo hoog is als het kan.|Er zijn meer toppers in een nest.
SUPER.koop|Dezelfde kans bij een hond die te koop staat.|Kopen wordt aantrekkelijker.
SUPER.aanleg.0|De eigenschap met superaanleg wordt minstens zo hoog.|De toppers zijn nog beter.
SUPER.aanleg.1|De eigenschap met superaanleg wordt hooguit zo hoog.|De toppers zijn nog beter.
SUPER.grens|Vanaf deze aanleg noemt het spel het superaanleg, met de vaardigheid die erbij hoort.|Minder honden tellen als super.
AARD.uit|De kans op een pup die in één of twee dingen duidelijk beter en in andere duidelijk minder is.|Er zijn meer uitgesproken pups en minder gemiddelde.
AARD.laat|De kans op een laatbloeier: jong zwakker, later beter dan de rest. Geldt als geen van de ouders er een was.|Er zijn meer laatbloeiers.
AARD.erf|Dezelfde kans als de vader of moeder ook een laatbloeier was.|Het blijft vaker in de familie.
AARD.op.0|Zo veel hoger is de sterke kant van een uitgesproken pup, op zijn minst.|De sterke kant is sterker.
AARD.op.1|Zo veel hoger is de sterke kant van een uitgesproken pup, op zijn hoogst.|De sterke kant is sterker.
AARD.neer.0|Zo veel lager is de zwakke kant van een uitgesproken pup, op zijn minst.|De zwakke kant is zwakker.
AARD.neer.1|Zo veel lager is de zwakke kant van een uitgesproken pup, op zijn hoogst.|De zwakke kant is zwakker.
AARD.hoog|Hoger dan dit wordt de sterke kant er niet door.|De sterke kant kan verder omhoog.
AARD.laag|Lager dan dit wordt de zwakke kant er niet door.|De zwakke kant blijft beter.
AARD.later.0|Een laatbloeier is zo veel maanden later op zijn best dan een gewone hond, op zijn minst.|Je moet langer geduld hebben.
AARD.later.1|Een laatbloeier is zo veel maanden later op zijn best dan een gewone hond, op zijn hoogst.|Je moet langer geduld hebben.
AARD.meer.0|Zo veel extra aanleg krijgt een laatbloeier op alles behalve felheid, op zijn minst.|Wachten wordt meer beloond.
AARD.meer.1|Zo veel extra aanleg krijgt een laatbloeier op alles behalve felheid, op zijn hoogst.|Wachten wordt meer beloond.
AARD.jong|Zo veel zwakker is een laatbloeier als hij nog jong is. Bij koersinzicht en haasvastheid is het de helft.|Een jonge laatbloeier valt meer tegen.
AARD.zie|De kans dat je bij een laatbloeier een hint krijgt dat er meer in zit.|Je herkent ze vaker.
AARD.loos|De kans dat je zo'n hint krijgt bij een gewone pup.|De hint is minder te vertrouwen.
UITSCHIETER.kans|De kans op een hond die in één ding heel goed en in één ding heel slecht is. Zo'n hond krijgt een bijnaam. Het geldt ook voor nieuwe tegenstanders.|Er zijn meer uitblinkers.
UITSCHIETER.op.0|Zo hoog is de sterkste kant van zo'n hond, op zijn minst.|De uitblinkers zijn beter.
UITSCHIETER.op.1|Zo hoog is de sterkste kant van zo'n hond, op zijn hoogst.|De uitblinkers zijn beter.
UITSCHIETER.neer.0|Zo laag is de zwakste kant van zo'n hond, op zijn minst.|De zwakke kant is minder erg.
UITSCHIETER.neer.1|Zo laag is de zwakste kant van zo'n hond, op zijn hoogst.|De zwakke kant is minder erg.
UITSCHIETER.traag.0|Is de start de zwakste kant, dan is die minstens zo hoog. Een trage start kost veel, dus die hoeft minder laag te zijn.|De trage start is minder erg.
UITSCHIETER.traag.1|Is de start de zwakste kant, dan is die hooguit zo hoog.|De trage start is minder erg.
UITSCHIETER.erft.0|Een pup krijgt de bijnaam van zijn vader of moeder als zijn sterkste kant minstens zo hoog is.|De bijnaam erft minder vaak.
UITSCHIETER.erft.1|En als zijn zwakste kant hooguit zo hoog is.|De bijnaam erft vaker.
KRACHTLIJN.koop|De krachtlijn is een erfelijke aanleg voor extra spieren. Dit is de kans dat een hond die te koop staat hem heeft.|Je koopt er vaker een.
KRACHTLIJN.kans.*|De krachtlijn is een erfelijke aanleg voor extra spieren. Dit is de kans dat een nieuwe tegenstander in deze klasse hem heeft.|Er zijn meer gespierde tegenstanders.
KRACHTLIJN.bouw|Zo veel gespierder ziet een hond met de krachtlijn van één ouder eruit, op een schaal van -1 (fijn) tot 1 (stevig).|Je ziet het beter aan de hond.
KRACHTLIJN.hint|De kans dat je een hint krijgt als een pup de krachtlijn van één ouder heeft.|Je ontdekt het vaker.
KRACHTLIJN.vals|De kans dat je zo'n hint krijgt bij een pup zonder de krachtlijn.|De hint is minder te vertrouwen.
KRACHTLIJN.een.*|Zo veel punten krijgt een hond met de krachtlijn van één ouder er in de ren bij.|De krachtlijn wordt aantrekkelijker.
KRACHTLIJN.twee.*|Zo veel punten krijgt een hond met de krachtlijn van beide ouders er in de ren bij. Onder nul gaat het eraf.|Zo'n hond is beter in de ren.|Zo'n hond is slechter in de ren.
KRACHTLIJN.ruim|Een hond die al bijna 97 haalt, krijgt minder extra. Zit hij er zo veel punten onder, dan telt de krachtlijn helemaal mee.|Goede honden hebben er minder aan.
KRACHTLIJN.kg|Zo veel keer zwaarder is een hond met de krachtlijn van beide ouders.|Zo'n hond is zwaarder.
KRACHTLIJN.scheur|Zo veel keer vaker heeft een hond met de krachtlijn van beide ouders een spierblessure.|Fokken met twee dragers is een groter risico.
KRACHTLIJN.kramp|De kans dat een hond met de krachtlijn van beide ouders in een ren kramp krijgt.|Zo'n hond verliest vaker.
NESTGELUK.ruis|Hoeveel de pups uit één nest in totale aanleg van elkaar verschillen. Bij 0 lijken ze allemaal op het midden van hun ouders.|Er zitten vaker toppers in een gewoon nest, en vaker tegenvallers in een duur nest.
NESTGELUK.terug|Pups van heel goede ouders vallen meestal iets terug, en pups van zwakke ouders vallen iets mee. Dit deel van het verschil met een gewone whippet gaat eraf.|Een topreu geeft minder zekerheid.
NESTGELUK.midden|Naar deze aanleg vallen pups terug. Na 1991 schuift hij mee omhoog met de tegenstanders.|Alle nesten worden iets beter.
NESTGELUK.kans|De kans per pup op een klapper: een tophond die niemand zag aankomen, wie de ouders ook zijn.|Ook uit gewone nesten komt vaker een tophond.
NESTGELUK.van|Een klapper heeft minstens deze aanleg.|Een klapper is nog beter.
NESTGELUK.tot|Een klapper heeft hooguit deze aanleg.|Een klapper is nog beter.
NESTGELUK.tophond|Vanaf deze aanleg noemt het spel een pup een tophond, bij de kans die je onder Fokken ziet. Aan de honden zelf verandert dit niets.|De kans die je bij Fokken ziet, wordt kleiner.
GEHEIM.pup|De kans dat er in een pup een supertalent zit dat niemand nog ziet.|Er zijn meer verborgen talenten.
GEHEIM.erft|De kans dat een nog niet ontdekt talent van een ouder overgaat op de pup.|Het blijft vaker in de familie.
GEHEIM.hint|De kans dat iemand bij het nest iets over zo'n pup zegt.|Je weet vaker welke pup je moet houden.
GEHEIM.vals|De kans dat iemand zoiets zegt over een gewone pup.|Zo'n opmerking is minder te vertrouwen.
GEHEIM.praat|De kans per week op praatjes over een jonge hond met een verborgen talent. In het spel telt een deel hiervan, zodat het niet te vaak gebeurt.|Je hoort vaker iets.
GEHEIM.loos|De kans per week op praatjes over een gewone jonge hond.|Praatjes zijn minder te vertrouwen.
GEHEIM.week|De kans per week dat het talent bij het trainen blijkt. Drie keer zo groot als je de goede eigenschap traint.|Het komt eerder uit.
GEHEIM.ronde.*|De kans dat het talent in een ren van deze ronde ineens blijkt.|Het komt eerder uit.
GEHEIM.dagen|Op deze wedstrijddag blijkt het talent zeker, als het niet eerder uitkwam.|Het kan langer verborgen blijven.
GEHEIM.v|Op het moment dat het talent blijkt, loopt de hond even harder. Bij 1,045 is dat 4,5%.|De verrassing in die ren is groter.
GEHEIM.duur|Zo lang loopt de hond dan harder.|De verrassing in die ren is groter.
HOOG.*.0|Kleiner dan dit wordt een hond van dit geslacht niet.|Heel kleine honden komen minder voor.
HOOG.*.1|Groter dan dit wordt een hond van dit geslacht niet.|Heel grote honden komen iets vaker voor.
MIDDEN.*|Zo hoog is een gewone hond van dit geslacht. De meeste honden zitten daar hooguit 2 cm boven of onder.|De honden worden gemiddeld groter.
LOOPS|Zo lang is een teef loops. Ze mag dan niet rennen.|Teven missen meer wedstrijden.
NALOOPS|Zo lang is een teef na de loopsheid nog iets minder snel.|Ze is later weer op volle kracht.
NALOOPREM|Zo veel lager zijn haar start, topsnelheid, uithouding en kracht meteen na de loopsheid. Daarna wordt het elke dag minder.|De weken na de loopsheid zijn zwaarder.
JAARGROEI|Na 1991 wordt er overal beter gefokt. De tegenstanders krijgen er elk jaar zo veel punten bij, tot en met 1996. Voor Mads, Tineke en de andere vaste honden geldt het niet.|De latere jaren worden moeilijker.
PROMO|Haal je zo veel promotiepunten in tien wedstrijden, dan gaat je hond een klasse omhoog. Voor degradatie geldt hetzelfde aantal.|Promoveren en degraderen duurt langer.
KENNELMAX|Zo veel honden passen er in je kennel. Honden met pensioen tellen niet mee.|Je kunt meer honden houden.
DEG.half|Zo veel degradatiepunten krijgt een hond die in de halve finale blijft steken.|Een hond zakt sneller een klasse.
DEG.her|Zo veel degradatiepunten krijgt een hond die na de herkansing klaar is.|Een hond zakt sneller een klasse.
GRENS.*|Een hond die groter is dan dit, loopt in de vrije klasse. Daar zijn geen prijzen.|Minder honden zijn te groot.
MADSKOMT|Op zo veel van de wedstrijden is Mads er. Op een internationaal kampioenschap altijd, en op een Nederlands kampioenschap nooit: hij is een Belg.|Je komt hem vaker tegen.
RIVALEKOMT|Op zo veel van de wedstrijden is Tineke er. Op een kampioenschap altijd.|Lotje komt haar vaker tegen.
ESMEEKOMT|Op zo veel van de wedstrijden is Esmée er. Op een kampioenschap altijd.|Lotje komt haar vaker tegen.
JONGKOMT|Op zo veel van de wedstrijden zijn Evi, Tinka en Mikkel er, elk apart. Op een kampioenschap altijd, maar Mikkel is een Belg en loopt niet in een Nederlands kampioenschap.|Je komt ze vaker tegen.
RIVALEDOM|In dit deel van haar rennen wil Tineke niet om een ander heen en blijft ze binnen lopen.|Ze zit vaker vast en wint minder.
TEGENSTAND.licht|Koos je bij het begin voor lichte tegenstanders, dan komt dit bij al hun eigenschappen. Onder nul gaat het eraf.|De tegenstanders zijn sterker.|De tegenstanders zijn zwakker.
TEGENSTAND.zwaar|Koos je bij het begin voor zware tegenstanders, dan komt dit bij al hun eigenschappen.|De tegenstanders zijn sterker.|De tegenstanders zijn zwakker.
LOTJEGAST.komt|Begon je een kennel zonder Lotje, dan kom je haar als tegenstander tegen. Op zo veel van de wedstrijden is ze er.|Je komt haar vaker tegen.
DEKGELD.van|Een gewone reu van de baan kost zo veel. Hoe beter de reu, hoe duurder. De vaste dekreuen hebben elk een eigen prijs.|Fokken wordt duurder.
DEKGELD.tot|Een reu van de baan die net geen topreu is, kost zo veel.|Fokken wordt duurder.
DEKGELD.topvan|Een topreu kost minstens zo veel. Mads vraagt dit ook.|Toppers worden duurder.
DEKGELD.top|De allerbeste topreu kost zo veel.|Toppers worden duurder.
DEKGELD.vanaf|Vanaf deze gemiddelde aanleg telt een dekreu als topreu.|Minder reuen kosten de topprijs.
DEKGELD.eigen|Ook een nest van je eigen reu kost geld. Dit is hoeveel.|Fokken met een eigen reu wordt duurder.
PUP.prijs|Zo veel levert een pup op die niet in de kennel blijft.|Een nest levert meer op.
PUP.kosten|Zo veel kost een pup die je verkoopt aan voer en verzorging. Het gaat van de verkoopprijs af.|Een nest levert minder op.
AANVRAAG.van|Zo veel betaalt een andere kennel minstens als jouw reu daar mag dekken. Hoe bekender je reu, hoe meer.|Een eigen goede reu levert meer op.
AANVRAAG.tot|Zo veel betaalt een andere kennel hooguit, voor een heel beroemde reu van jou.|Een eigen topreu levert meer op.
AANVRAAG.kans|De kans, telkens als je naar de volgende wedstrijd gaat, dat een andere kennel je reu wil laten dekken. Je reu moet eerst een finale in klasse A of een titel hebben gewonnen.|Je verdient vaker dekgeld.
AANVRAAG.extra|Bij een beroemde reu komt er zo veel kans bij.|Een beroemde reu levert meer op.
AANVRAAG.rust|Zo lang zit er minstens tussen twee dekkingen van dezelfde reu.|Een reu wordt minder vaak gevraagd.
KOOP.van|De goedkoopste jonge hond op de markt kost zo veel.|Kopen wordt duurder.
KOOP.tot|De duurste jonge hond op de markt kost zo veel.|Goede honden worden duurder.
MARKT|Zo veel honden staan er tegelijk te koop. Soms komt er nog een bekende hond bij.|Je hebt meer keus.
SCHULD.bedrag|Begin je met een oude kennel, dan heb je zo veel schuld.|Het begin is moeilijker.
SCHULD.deel|Zolang er schuld is, houdt de bank dit deel van al het geld dat binnenkomt.|Je schuld is eerder weg, maar je houdt minder over.
SCHULD.rente|Elk nieuw jaar komt er zo veel bij de schuld.|Lang wachten met betalen wordt duurder.
SCHULD.roem|Met zo veel aanzien begint een oude kennel. Hoe meer aanzien, hoe betere dekreuen je mag vragen.|Je kunt eerder een goede dekreu vragen.
SCHULD.vrij|Zo veel aanzien komt erbij als de hele schuld is betaald.|Aflossen wordt meer beloond.
OPDRACHT.finale|Heeft je hond minstens deze kans om de finale te winnen, dan geeft de club een opdracht mee.|Je krijgt in finales minder vaak een opdracht.|Je krijgt ook een opdracht in finales die spannend zijn.
OPDRACHT.ronde|Heeft je hond in een serie, herkansing of halve finale minstens deze kans om door te gaan, dan geeft de club een opdracht mee.|Je krijgt minder vaak een opdracht.|Je krijgt vaker een opdracht.
OPDRACHT.geld|Zo veel geld krijg je van de club als de opdracht lukt.|Je spaart sneller.
OPDRACHT.zonder|De club kiest een opdracht die ongeveer zo vaak lukt zonder cruise, Versnelling of Eindboost. Dit geldt in de serie en de herkansing, en later op de dag als je die knop al gebruikte.|De opdrachten worden makkelijker.|De opdrachten worden zwaarder.
OPDRACHT.met|Hetzelfde, maar dan in de halve finale en de finale als je de knop nog hebt. Met de knop lukt de opdracht vaker dan dit.|De opdrachten worden makkelijker.|De opdrachten worden zwaarder.
AANMOEDIG.raak|Klap je minstens zo vaak op de maat van de galop, dan is een deuk in het zelfvertrouwen van je hond na de ren meteen over.|Je moet beter klappen om een deuk weg te krijgen.|Een deuk is makkelijker weg te klappen.
AANMOEDIG.half|Klap je minstens zo vaak op de maat, dan duurt een deuk in het zelfvertrouwen korter.|Alleen wie goed klapt, helpt zijn hond.|Ook wie slordig klapt, helpt zijn hond.
AANMOEDIG.kort|Klapte je redelijk op de maat, dan blijft dit deel over van de dagen die de deuk nog zou duren.|Een deuk blijft langer.|Een deuk is eerder over.
AANMOEDIG.ruim|Zo ver mag je klap voor of na de tel zitten. 50% is precies halverwege twee tellen.|Klappen op de maat wordt makkelijker.|Klappen op de maat wordt moeilijker.
LEEN.niveau|De aanleg van de jonge hond die je in het begin mag lenen. Bij {LEEN.niveau} wint hij ongeveer 4 van de 10 rennen in klasse B. Geldt voor een hond die nog moet komen.|De leenhond is beter.
LEEN.maand|Hoe oud de leenhond is als hij komt. Vanaf 15 maanden mag een hond rennen.|Hij is verder in zijn groei en loopt sneller.
LEEN.dagen|Na zo veel wedstrijden kies je of je de leenhond koopt of teruggeeft.|Je hebt langer de tijd om te sparen.
LEEN.prijs|Zo veel betaal je om de leenhond te houden.|Je moet langer sparen.
HEK.kans|Verloor je hond op een wedstrijddag de laatste ren, dan komt met deze kans de baas van de winnaar een praatje maken. De eerste keer komt er altijd iemand.|Er komt vaker iemand langs.
HEK.wen|Na zo veel praatjes komt er minder vaak iemand.|Het duurt langer voordat het rustiger wordt aan het hek.
HEK.later|De kans op een praatje als je er al een paar had.|Er blijft vaker iemand langskomen.
HEK.tip|Neem je een tip aan, dan leert je hond tot de volgende wedstrijd zo veel meer van die training.|Een tip levert meer op.
HEK.dagen|Zo veel wedstrijddagen kan een revanche nog doorgaan. Komen de twee honden elkaar dan niet tegen, dan vervalt hij.|Je hebt langer de tijd.
HEK.roem|Zo veel aanzien krijgt je kennel als je hond een revanche wint.|Je mag eerder een betere dekreu vragen.
HEK.pup|Wie aan het hek om een pup vroeg, betaalt zo veel keer de gewone prijs.|Een nest levert meer geld op.
HEK.lijst|Zo veel mensen kunnen tegelijk op een pup van jou wachten.|Je kunt meer pups voor een hoge prijs verkopen.
HEK.krap|Scheelt het minder dan dit, dan praat de baas van de winnaar over een spannende ren. Alleen voor de tekst.|Een ren heet eerder spannend.
HEK.ruim|Scheelt het meer dan dit, dan praat de baas van de winnaar over een ruime zege. Alleen voor de tekst.|Een ren heet minder snel een ruime zege.
JAARDOEL.roem.0|Zo veel aanzien krijgt je kennel als je een rustig doel haalt.|Je mag eerder een betere dekreu vragen.
JAARDOEL.roem.1|Zo veel aanzien krijgt je kennel als je een stevig doel haalt.|Je mag eerder een betere dekreu vragen.
JAARDOEL.roem.2|Zo veel aanzien krijgt je kennel als je een gewaagd doel haalt.|Je mag eerder een betere dekreu vragen.
JAARDOEL.half|Koos je in de winter nog geen doel, dan kan het later alsnog, zolang er zo veel wedstrijddagen over zijn. Dit geldt ook voor een kennel van voor deze doelen.|Je moet eerder in het jaar kiezen.
JAARDOEL.rivaal|Bij het doel om een vaste rivaal te verslaan: zo vaak moet jouw hond in een heel seizoen eerder binnen zijn.|Het doel is moeilijker.
JAARDOEL.opdracht|Bij het doel om opdrachten van de dag te halen: zo veel in een heel seizoen. Voor elke hond die kan lopen komt de helft erbij, tot drie honden.|Het doel is moeilijker.
JAARDOEL.spaar|Bij het doel om te sparen: zo veel moet er in een heel seizoen bij komen.|Het doel is moeilijker.
OUDRIVAAL.later|Iemand uit je eerste seizoen staat in 1994 weer aan het hek. Was je eerste seizoen later dan 1987, dan wacht hij minstens zo veel jaar.|Je moet langer wachten.
OUDRIVAAL.zeges|Wie het eerst op zo veel wedstrijddagen voor de ander eindigt, heeft gewonnen.|Het duurt langer voordat het beslist is.
OUDRIVAAL.minder|De jonge hond is ongeveer zo goed als jouw beste hond. Dit gaat van al zijn eigenschappen af.|Het wordt makkelijker om van hem te winnen.
OUDRIVAAL.maanden|De leeftijd van de jonge hond als hij aan het hek staat.|Hij is eerder over zijn beste jaren heen.
OUDRIVAAL.roem|Zo veel aanzien krijgt je kennel als je van de oude rivaal wint.|Je mag eerder een betere dekreu vragen.
JAARVERHAAL.dagen|Zo veel wedstrijddagen moeten er dat jaar nog komen, anders begint het verhaal niet meer. Dit telt vooral voor een oudere kennel die je halverwege een jaar opent.|Het verhaal begint alleen vroeg in het jaar.
JAARVERHAAL.midden|Na zo veel wedstrijddagen komt de bladzijde halverwege, met een tweede keuze.|De tweede keuze komt later in het jaar.
JAARVERHAAL.finales|In 1992 en 1994 telt het hoeveel finales jouw honden liepen. Dit is het vaste deel van wat je nodig hebt.|De goede afloop is moeilijker.
JAARVERHAAL.goedhond|Voor elke hond die kan lopen, tot vier, komen er zo veel finales bij die je nodig hebt.|Met veel honden is de goede afloop moeilijker.
JAARVERHAAL.film|Dit betaalt de filmploeg na elke wedstrijddag waarop een hond van jou de finale liep, als ze ook bij je thuis mogen filmen.|Je verdient meer aan de film.
JAARVERHAAL.filmbaan|Hetzelfde, maar dan mogen ze alleen op de renbaan filmen.|Je verdient meer aan de film.
JAARVERHAAL.filmmoe|Met een filmploeg in huis rusten je honden minder. Zo veel moeheid komt er per wedstrijddag bij.|Je honden zijn vermoeider.
JAARVERHAAL.rust|Zeg je nee tegen de film, dan gaat er na elke wedstrijddag zo veel moeheid af.|Je honden zijn eerder uitgerust.
JAARVERHAAL.veld|Zo veel heeft de club in 1993 nodig om het trainingsveld zelf te kopen, voor 1 oktober.|Je moet zelf meer geld geven.
JAARVERHAAL.veldclub|Dit halen de leden van de club per wedstrijddag op voor het veld.|Je hoeft zelf minder te geven.
JAARVERHAAL.veldgift|Met één druk op de knop geef je zo veel uit je eigen kas.|Je hoeft minder vaak te drukken.
JAARVERHAAL.teken|Zo veel handtekeningen moeten er op 1 oktober 1993 liggen.|Het veld redden is moeilijker.
JAARVERHAAL.tekendag|Zo veel handtekeningen komen er na elke wedstrijddag bij, hoe je honden ook liepen.|Het veld redden is makkelijker.
JAARVERHAAL.tekenfinale|Loopt een hond van jou een finale, dan tekenen er zo veel mensen extra.|Finales helpen het veld meer.
JAARVERHAAL.tekenwinst|Wint een hond van jou een finale, dan komen er nog zo veel bij.|Winnen helpt het veld meer.
JAARVERHAAL.benzine|Kies je voor een ander veld, dan kost de rit per wedstrijddag zo veel.|Het andere veld is duurder.
JAARVERHAAL.zand|In het mulle zand van het andere veld krijgen je honden per wedstrijddag zo veel kracht erbij, tot wat ze in zich hebben.|Je honden worden sneller sterker.
JAARVERHAAL.voer|De slager uit 1994 betaalt per wedstrijddag zo veel voor elke hond die kan lopen.|De slager levert je meer op.
JAARVERHAAL.garage|De garage uit 1994 betaalt per wedstrijddag zo veel.|De garage levert je meer op.
JAARVERHAAL.bonus|Dit komt er in december bij als je genoeg finales liep voor de garage.|De garage levert je meer op.
JAARVERHAAL.vrij|Kies je geen sponsor, dan krijgt je kennel per finale zo veel aanzien.|Je mag eerder een betere dekreu vragen.
JAARVERHAAL.logees|In 1995 logeren Bep en haar honden tien dagen bij jou. Zo veel moeheid komt er bij je eigen honden bij.|Je begint het jaar met vermoeide honden.
JAARVERHAAL.soep|Bep staat daarna bij elke wedstrijd met soep. Zo veel moeheid gaat eraf en zo veel vorm komt erbij, per wedstrijddag.|Je honden zijn eerder uitgerust.
JAARVERHAAL.koos|De papegaai doet de klep van het starthok na. Je honden leren daarvan zo veel start per wedstrijddag, tot wat ze in zich hebben.|Je honden leren sneller starten.
JAARVERHAAL.dijk|Hielp je zandzakken vullen, dan levert elke finale zo veel aanzien op.|Je mag eerder een betere dekreu vragen.
JAARVERHAAL.worst|Leert tante Riet de haas trekken in 1996, dan brengt ze worst mee. Zo veel moeheid gaat eraf en zo veel vorm komt erbij, per wedstrijddag.|Je honden zijn eerder uitgerust.
JAARVERHAAL.oefen|Leer je zelf de haas trekken, dan krijg je per wedstrijddag zo veel van de club.|Je verdient er meer mee.
OPNIEUW.na|Na zo veel hele seizoenen mag je opnieuw beginnen in 1987, met Lotje en één hond die je zelf fokte.|Je moet langer wachten.
ROL.max|Zo veel foto's kun je in een seizoen maken tijdens de rennen.|Er passen meer foto's op een rolletje.
ROL.mis|Op een vol rolletje mislukken er zo veel: bewogen, een duim voor de lens of dubbel belicht. Op een rolletje met weinig foto's zijn het er minder.|Er mislukken meer foto's.
JAARHOND.wk|Zo veel punten geeft een wereldtitel voor de hond van het jaar. De Lange Neus telt ze in december op.|Een wereldtitel telt zwaarder.
JAARHOND.ek|Zo veel punten geeft een Europese titel voor de hond van het jaar.|Een Europese titel telt zwaarder.
JAARHOND.nk|Zo veel punten geeft een Nederlandse titel voor de hond van het jaar, ook op de lange baan.|Een Nederlandse titel telt zwaarder.
JAARHOND.win|Zo veel punten geeft elke andere gewonnen finale in klasse A voor de hond van het jaar.|Gewone wedstrijden winnen telt zwaarder.
JAARHOND.podium|Zo veel punten geeft een tweede of derde plaats in een finale van klasse A voor de hond van het jaar.|Honden die vaak op het podium staan, maken meer kans.
JAARHOND.finale|Zo veel punten geeft een vierde, vijfde of zesde plaats in een finale van klasse A voor de hond van het jaar.|Honden die vaak in de finale staan, maken meer kans.
LES.vanaf|Vanaf deze leeftijd kan een hond leermeester zijn voor een jonge hond.|Je hebt later een leermeester.
LES.inzicht|Een leermeester moet minstens dit koersinzicht hebben.|Minder honden kunnen lesgeven.
LES.jong.0|Vanaf deze leeftijd kan een jonge hond in de leer.|Pups beginnen later.
LES.jong.1|Tot deze leeftijd kan een jonge hond in de leer.|Honden kunnen langer leren.
LES.plek|Zo veel leerlingen kan een leermeester tegelijk hebben.|Je kunt meer jonge honden laten leren.
LES.max|Zo veel punten koersinzicht krijgt een leerling er hooguit bij, ook in zijn aanleg.|Een leermeester levert meer op.
BAAN.graag|Een hond onthoudt hoe het op een baan ging. Bij zo veel goede ervaringen wordt het zijn lievelingsbaan.|Het duurt langer.
BAAN.bang|Zakt zijn gevoel voor een baan tot dit getal en is hij er gevallen, dan is hij er bang.|Hij wordt sneller bang.|Hij wordt minder snel bang.
BAAN.v|Zo veel harder loopt een hond op zijn lievelingsbaan.|Een lievelingsbaan levert meer op.
BAAN.angst|Zo veel verandert de snelheid op een baan waar de hond bang is. Onder nul is het langzamer.|Bang zijn kost minder.|Bang zijn kost meer.
BAND.vriend|Honden in je kennel krijgen een band met elkaar, van -100 tot 100. Vanaf dit getal zijn het vrienden.|Vriendschap duurt langer.
BAND.ruzie|Onder dit getal hebben twee honden ruzie.|Er is vaker ruzie.|Er is minder vaak ruzie.
BAND.v|Zo veel harder loopt een hond als er een vriend in dezelfde ren loopt.|Vriendschap levert meer op.
BAND.les|Zo veel sneller leert een hond bij het trainen met een vriend. Bij 1,15 is dat 15%.|Vriendschap levert meer op.
SLEUR.0|Hoeveel een training oplevert die je hond net daarvoor niet deed. 1 is gewoon. Afwisselende training en rust gaan nooit vervelen.|Trainen levert meer op.
SLEUR.*|Doe je steeds dezelfde training, dan raakt je hond erop uitgekeken. Dit is wat hij er nog van leert. 1 is gewoon, 0,5 de helft.|Afwisselen is minder nodig.|Afwisselen wordt belangrijker.
NAT.hond|Sommige honden lopen graag in de regen, andere niet. Zo veel harder loopt een echte regenhond op een natte baan. Een hond die er niet van houdt, loopt zo veel langzamer.|Regen verandert de uitslag vaker.
NAT.gras|Zo veel langzamer loopt elke hond op nat gras.|De tijden bij regen zijn langer.
NAT.zand|Zo veel langzamer loopt een hond op nat zand. Een sterke hond heeft er minder last van.|De tijden op zandbanen zijn bij regen langer.
NAT.plas|Zo veel langzamer loopt een hond in een plas.|Om de plassen heen lopen is belangrijker.
NAT.modder|Zo veel langzamer loopt een hond in de modder.|De racelijn langs de reling kost bij regen meer.
NAT.spoor|Hoe graag honden met koersinzicht om een plas heen lopen.|Slimme honden ontwijken vaker een plas.
NAT.lijn|Hoe graag honden met koersinzicht net naast de modder lopen, ook als dat een iets langere weg is.|Slimme honden lopen vaker naast de modder.
NAT.heel|Wie naast de modder loopt, heeft meer grip. Dit deel van de vallen en blessures gaat dan niet door.|Naast de modder lopen is veiliger.
NAT.glij|De kans dat een hond in een bocht door een plas uitglijdt. Bij goede bochten is de kans kleiner.|Er wordt vaker uitgegleden.
NAT.glijmodder|De kans dat een hond in een bocht door de modder uitglijdt. Bij goede bochten is de kans kleiner.|Er wordt vaker uitgegleden.
NAT.val|De kans dat een hond die uitglijdt ook valt.|Uitglijden is gevaarlijker.
REGEN.*|Bij Instellingen kies je hoeveel het regent. Bij deze keuze wordt de kans op regen met dit getal vermenigvuldigd. Bij 0 regent het nooit.|Het regent bij deze keuze vaker.
ONWEER.vanaf|Hoe hard het regent, loopt van 0% tot 100%. Alleen bij buien die harder zijn dan dit, kan het onweren.|Er is minder onweer.|Er is meer onweer.
OVER.kans|Doe je een finale over, dan is dit de kans dat de honden vermoeide benen hebben.|Overdoen wordt een groter risico.
OVER.rem|Zo veel langzamer loopt je hond in een overgedane finale als hij vermoeide benen heeft.|Overdoen wordt een groter risico.
BREUK.kans|De kans per wedstrijddag dat de haas kapotgaat. In Amsterdam kan het niet.|Er is vaker een ren die over moet.
BREUK.moe|Moet een ren over, dan komt er zo veel moeheid bij de honden bij.|Overlopen is zwaarder.
BREUK.rem.*|Hoe hard de haas remt als hij kapotgaat. Een gebroken touw laat hem uitrollen, een kapotte klos zet hem bijna meteen stil.|De haas ligt sneller stil.|De haas rolt verder uit.
GREY.n|Zo veel Greyhounds doen er in het hele spel mee.|Er zijn meer verschillende honden.
GREY.niv|Hoe goed de Greyhounds gemiddeld zijn, behalve Paapie. Geldt voor honden die er nieuw bij komen.|Paapie wint minder.|Paapie wint vaker.
GREY.top|Geen andere Greyhound krijgt een hogere topsnelheid dan dit, zodat Paapie de snelste blijft.|De anderen kunnen dichter bij Paapie komen.
GREY.stopt|Op deze leeftijd stopt een Greyhound met rennen. Voor Paapie geldt het niet.|De honden lopen langer mee.
GREY.komt|Op zo veel van de wedstrijden is Paapie er. Op een kampioenschap altijd.|Je ziet hem vaker.
TURBO.plus|Zo veel harder loopt Paapie dan zijn cijfers zeggen. Hij krijgt het vooral te pakken als zijn turbo aangaat.|Hij wint vaker.|Hij wint minder.
TURBO.laag|Voordat zijn turbo aangaat, loopt Paapie zo veel langzamer dan hij kan.|Hij ligt langer achter en moet meer inhalen.
TURBO.extra|Na een slome start houdt Paapie nog iets meer in. Dit is hoeveel.|Een slome start kost hem meer.
TURBO.rest|Zo ver voor de finish gaat Paapies turbo aan.|Hij komt eerder op gang en wint vaker.
TURBO.over|Over zo veel meter komt zijn turbo op volle kracht.|Hij komt geleidelijker op gang.
TURBO.mee|Paapie loopt op het eind hooguit zo veel harder dan de snelste andere hond.|Hij kan verder uitlopen.
TURBO.los.0|Elke ren loot het spel hoe sloom Paapie vertrekt, tussen dit getal en het getal hieronder. 0 is vlot, 1 is sloom.|Hij vertrekt gemiddeld slomer.
TURBO.los.1|Elke ren loot het spel hoe sloom Paapie vertrekt, tussen het getal hierboven en dit getal. 0 is vlot, 1 is sloom.|Hij vertrekt gemiddeld slomer.
TURBO.vlug|Bij een vlotte start is Paapie zo veel eerder weg.|Zijn beste starts zijn beter.
MSW|Bij de verwachting telt mee hoeveel meevallers en tegenvallers een hond meestal heeft. Dit is hoe zwaar. Het verandert alleen de verwachting, niet de ren.|Vaardigheden tellen in de verwachting zwaarder.
LEEGMID|Na sprintjes kan een hond leeg raken. Een hond met deze uithouding heeft daarop de gewone kans. Met meer uithouding is de kans kleiner.|Meer honden raken leeg.`;
  const regels = T.trim().split('\n').map(r => { const [p, ...t] = r.split('|'); return [p, t]; }), vast = Object.fromEntries(regels.filter(r => !r[0].includes('*'))), los = regels.filter(r => r[0].includes('*')).map(([p, t]) => [new RegExp('^' + p.replace(/\./g, '\\.').replace(/\*/g, '[^.]*') + '$'), t]);
  // een gewoon cijfer met zijn eenheid, voor in de tekst
  const met = (i, x) => { const e = L.eenheid(i); return L.tekst(i, x) + (e === '%' ? '%' : e === '×' ? ' keer' : e ? ' ' + e : ''); };
  const MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], naam = (o, k) => o[k]?.n || k;
  // de families: dezelfde soort uitleg voor een hele rij getallen
  function familie(p) {
    const [a, b, c, d] = p.split('.'); switch (a) {
      case 'HOND': return EK.includes(c) ? [EIGT[c], b[0] === 'd' ? 'De pups van deze reu krijgen meer aanleg.' : 'De hond is hier alle jaren beter in.', b[0] === 'd' ? 'De pups krijgen minder aanleg.' : 'De hond is hier alle jaren minder goed in.'] : [`Hoeveel aanleg de hond heeft om een ander te storen. Hij heeft er twee, van elke ouder een. Dit is de ${d === '0' ? 'eerste' : 'tweede'}. Samen met felheid en weinig haasvastheid bepalen ze hoe vaak hij het doet.`, b === 'lotje' ? 'Lotje stoort zelf nooit, maar haar pups krijgen er meer aanleg voor.' : 'Hij stoort vaker, en zijn pups ook.'];
      case 'JAAR': return [`${EIGT[d]} Dit cijfer geldt alleen in ${c}, voor een hond die goed getraind en fit is.`, `De hond is hier in ${c} beter in. Hoger dan zijn potentieel kan niet.`, `De hond is hier in ${c} minder goed in.`];
      case 'ALLE': { const wie = b === 'whippet' ? 'alle whippets' : 'alle Greyhounds', e = d || c; return [`${EIGT[e]} Dit getal komt erbij, of gaat eraf, bij ${wie} tegelijk${d ? ', in het jaar van die kolom' : ', in alle jaren'}. 0 is gewoon.`, `${wie[0].toUpperCase() + wie.slice(1)} worden hier beter in.`, `${wie[0].toUpperCase() + wie.slice(1)} worden hier minder goed in.`]; }
      case 'LENGTE': return ['Hoe hoog de hond is, gemeten bij de schouder. ' + (/paapie|kanon/.test(b) ? 'Bij een Greyhound staat hier een whippetmaat. In het spel is hij 1,42 keer zo groot.' : 'Een grotere whippet loopt per centimeter {BASIS_V.cm} harder.'), /paapie|kanon/.test(b) ? 'Hij wordt groter en zwaarder.' : 'De hond loopt iets harder, en je ziet hem groter op de baan.'];
      case 'DEKREU': return { geld: ['Zo veel kost een dekking door deze reu.', 'Fokken met deze reu wordt duurder.'], roem: ['Zo veel aanzien heeft je kennel nodig voordat je deze reu mag vragen.', 'Je kunt hem pas later vragen.'], regen: ['Hoe graag deze reu in de regen loopt, van -100% (niet graag) tot 100% (heel graag). Zijn pups erven een deel.', 'Zijn pups zijn vaker regenhonden.'], maat: ['Hoe hoog deze reu is. Bij 1 is hij zo hoog als een gemiddelde whippet, 48,7 cm. Zijn pups erven een deel.', 'Zijn pups worden groter, en dus vaker te groot voor de klasse.'], bouw: ['Hoe gespierd deze reu is, van -1 (fijn) tot 1 (stevig). Zijn pups erven een deel. Een stevige hond weegt iets meer.', 'Zijn pups worden steviger.'] }[c];
      case 'ROEM': return [`Zo veel aanzien geeft plaats ${+b + 1} als basis. In klasse A telt het zwaarder dan in B en C, en bij een internationale wedstrijd of een kampioenschap nog zwaarder.`, 'Je kunt eerder een betere dekreu vragen.'];
      case 'PRO': return [`Zo veel promotiepunten krijgt een hond die als ${+b + 1}e eindigt. Met {PROMO} punten in tien wedstrijden gaat hij een klasse omhoog.`, 'Een hond promoveert sneller.'];
      case 'NIV': return [`Hoe goed de tegenstanders in ${KL[b]} gemiddeld zijn. De ene hond is wat beter, de andere wat minder. Opgeslagen kennels schuiven mee.`, 'Winnen in deze klasse wordt moeilijker.', 'Winnen in deze klasse wordt makkelijker.'];
      case 'POULE': return [`Zo veel ${c === 'reu' ? 'reuen' : 'teven'} zitten er in de vaste groep van ${KL[b]}. Dat zijn de honden die je steeds weer tegenkomt.`, 'Je komt meer verschillende honden tegen.', 'Je komt vaker dezelfde honden tegen.'];
      case 'STOPT': return [`Op deze leeftijd stopt een tegenstander in ${KL[b]}. Daarna komt er een andere hond voor in de plaats.`, 'De tegenstanders lopen langer mee.', 'Er komen vaker nieuwe honden.'];
      case 'PRIJS': return [`Zo veel prijzengeld krijg je als je hond in de finale van een ${b === 'nat' ? 'gewone' : 'internationale'} wedstrijd als ${+c + 1}e eindigt.`, 'Je hebt sneller geld voor een dekking of een nieuwe hond.'];
      case 'MOMX': return [`${MOMT[b]} Dit is hoeveel keer zo vaak het gebeurt, bij alle honden. 1 is gewoon, 2 is twee keer zo vaak.`, 'Het gebeurt vaker.', 'Het gebeurt minder vaak. Bij 0 nooit.'];
      case 'MOMENT': return c === 'v' ? [`${MOMT[b]} Zolang het duurt, wordt zijn snelheid hiermee vermenigvuldigd. Bij 1 gebeurt er niets.`, GOED.includes(b) ? 'Het voordeel is groter.' : 'Het kost minder.', GOED.includes(b) ? 'Het voordeel is kleiner.' : 'Het kost meer.'] : [`${MOMT[b]} Dit is hoelang het duurt.`, GOED.includes(b) ? 'Het levert meer op.' : 'Het kost meer.'];
      case 'TRAINING': { const n = naam(Spel.TRAINING, b); return c === 'e' ? [`Hoe goed ${klein(d)} vooruitgaat door ${n.toLowerCase()}. Bij 1 leert een hond in het gewone tempo, bij 1,5 anderhalf keer zo snel.`, 'Deze training helpt hier meer voor.'] : { moe: [`Zo veel moeheid geeft ${n.toLowerCase()} per twee weken.${b === 'rust' ? ' Onder nul gaat er moeheid af.' : ` In dezelfde tijd gaat er {LEER.herstel} punten vanzelf af.`}`, b === 'rust' ? 'De hond rust minder uit.' : 'De hond heeft vaker rust nodig.', b === 'rust' ? 'De hond rust beter uit.' : ''], eet: [`Zo veel eten kost ${n.toLowerCase()}. Vergelijk het met de voedingswaarde van het voer. Is die hoger, dan komt de hond aan. Is die lager, dan valt hij af.`, 'De hond heeft meer eten nodig.'], w: ['Vanaf deze leeftijd kun je deze oefening met een hond zelf spelen.', 'Je kunt pas later met een pup spelen.'] }[c]; }
      case 'OEFENING': return c === 'tot' ? ['Tot deze leeftijd mag een hond een jeugdloopje doen. Daarna mag hij echt rennen.', 'Honden mogen langer meedoen.'] : c === 'w' ? ['Vanaf deze leeftijd mag een hond deze oefening op een clubzaterdag doen.', 'Jonge honden mogen pas later meedoen.'] : [`Dit deel van wat een hond nog kan leren in ${klein(d)}, komt erbij als hij deze oefening met een volle score doet.`, 'De oefening levert meer op.'];
      case 'VOEDING': { return c === 'e' ? [`Met dit voer leert een hond ${klein(d)} zo veel keer zo snel als met gewone brok.`, 'Dit voer helpt hier meer voor.'] : { a: ['Met dit voer leert een hond al het andere zo veel keer zo snel als met gewone brok. Bij 1 is er geen verschil.', 'Dit voer is een betere keus.'], kcal: ['Hoeveel eten er in dit voer zit. Vergelijk het met de honger bij de training. Is het voer hoger, dan komt de hond aan. Is het lager, dan valt hij af.', 'De hond wordt sneller te zwaar.', 'De hond valt sneller af.'], moe: ['Zo veel moeheid komt er door dit voer per twee weken bij. Onder nul gaat er moeheid af.', 'De hond rust minder uit.', 'De hond rust beter uit.'], vorm: ['Zo veel vorm komt er door dit voer per twee weken bij.', 'De hond is sneller in vorm.'], geld: ['Zo veel kost dit voer per hond, elke keer dat je naar de volgende dag op de kalender gaat.', 'Het voer wordt duurder.'] }[c]; }
      case 'TOPJAREN': return [[`Vanaf deze leeftijd is een hond op zijn best in ${klein(b)}. Daarvoor is hij nog wat minder. Vroegrijpe en laatrijpe honden wijken iets af.`, 'Jonge honden moeten langer wachten.'], [`Tot deze leeftijd blijft een hond op zijn best in ${klein(b)}. Bij Lotje en de andere vaste honden duurt het 16 maanden langer.`, 'Honden blijven langer goed.'], [`Na zijn beste jaren gaat er elke maand zo veel af van ${klein(b)}. Meer dan 30% gaat er nooit af.`, 'Oude honden worden sneller minder.']][+c];
      case 'PERKS': case 'TIJDELIJK': { const P = Spel[a][b], k = `${P.n}: ${P.x}.`; return c === 'mom' ? [`${k} ${MOMT[d]} Met dit getal gebeurt het zo veel keer zo vaak als gewoon.`, 'Het gebeurt bij zo\'n hond vaker.', 'Het gebeurt bij zo\'n hond minder vaak. Bij 0 nooit.'] : { v: [`${k} Zo veel harder loopt zo'n hond. Onder nul loopt hij langzamer.`, 'De hond loopt harder.', 'De hond loopt langzamer.'], trek: [`${k} Zo veel keer zo hard trekt hij bij het inlopen aan de lijn.`, 'Hij wordt er vaker moe van.'], bles: [`${k} Zo veel keer zo groot is de kans dat hij door te veel training geblesseerd raakt.`, 'Te hard trainen is voor hem gevaarlijker.'], herstel: [`${k} Zo veel keer zo snel rust hij uit en is een blessure voorbij.`, 'Hij kan vaker rennen.'], kg: [`${k} Zo veel telt er bij zijn voer op, dus hij komt makkelijker aan.`, 'Hij wordt sneller te zwaar.'], d: [`${k} Zo lang duurt het.`, 'Het werkt langer door.'], ren: [`${k} Voor zo veel rennen geldt het.`, 'Het werkt langer door.'] }[c]; }
      case 'WGBAAN': return [`Hoe zwaar ${klein(c)} telt in de verwachting op het programma, ${{ groot: 'op een gewone grote baan', klein: 'op een kleine baan', lang: 'bij een lange afstand' }[b]}. Het verandert alleen de verwachting, niet de ren zelf.`, 'Honden die hier goed in zijn, staan hoger in de verwachting.'];
      case 'NATMAAND': return [`Hoe vaak het in ${MND[b]} op een wedstrijddag regent, bij de instelling Normaal. Per dag kan de kans kleiner of groter zijn.`, `Het regent in ${MND[b]} vaker.`];
      case 'ONWEER': return [`Bij een heel zware bui in ${MND[c]} is dit de kans dat het ook onweert. De ren wordt dan stilgelegd.`, 'Er wordt vaker een ren stilgelegd.'];
    } return null;
  }
  function van(p) {
    if (/^TOTAAL\.(whippet|greyhound)/.test(p)) return ['Alle acht eigenschappen schuiven samen op, bij alle honden van dit ras.', 'Alle honden worden op alles beter. De tijden zakken.', 'Alle honden worden op alles minder. De tijden lopen op.']; if (/^TOTAAL\./.test(p)) { const j = p.split('.')[2]; return [`Alle acht eigenschappen in één cijfer${j ? `, in ${j}` : ''}. Topsnelheid telt het zwaarst, kracht het lichtst. Verander je dit, dan schuiven alle eigenschappen samen op.`, 'De hond wordt op alles beter.', 'De hond wordt op alles minder.']; }
    if (/^KENNEL\./.test(p)) { const [, , c, d] = p.split('.'); if (c === 'stoor') return ['Hoeveel aanleg de hond heeft om een ander te storen. Samen met felheid en weinig haasvastheid bepaalt dit hoe vaak hij het doet.', 'Hij stoort vaker en wordt dus vaker gediskwalificeerd. Zijn pups krijgen er ook meer aanleg voor.', 'Hij stoort minder vaak.']; if (c === 'cm') return ['Hoe hoog de hond is, gemeten bij de schouder. Een grotere whippet loopt per centimeter {BASIS_V.cm} harder. Een teef mag tot {GRENS.teef} en een reu tot {GRENS.reu} in de gewone klassen lopen. Bij een Greyhound staat hier een whippetmaat.', 'Hij wordt groter en zwaarder. Is een eigen hond te groot, dan gaat hij naar de vrije klasse.', 'Hij wordt kleiner en lichter.']; return d ? familie(`JAAR.x.${c}.${d}`) : [EIGT[c], 'Je hond kan hier beter in worden, en is het nu ook al.', 'Je hond wordt hier minder goed in.']; }
    return vast[p] || familie(p) || los.find(r => r[0].test(p))?.[1] || null;
  }
  // { wat, hoger, lager } of null. Bij een rij in de tabel per jaar geldt e: de eigenschap, zonder jaar
  function tekst(p, i) { const t = p.startsWith('RIJ.') ? [EIGT[p.slice(4)], 'De hond is in dat jaar beter. Hoger dan zijn potentieel kan niet.', 'De hond is in dat jaar minder goed.'] : van(p); if (!t) return null; const vul = s => s && s.replace(/\{([\w.]+)\}/g, (_, q) => q === 'v' ? met(i, i.st) : met(L.op[q], L.op[q].st)); return { wat: vul(t[0]), hoger: vul(t[1]) || '', lager: vul(t[2]) || '' }; }
  return { tekst, met };
})();
if (typeof module !== 'undefined') module.exports = CijferUitleg;
