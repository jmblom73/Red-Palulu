/* CijferLijst: de naam, eenheid en grenzen van elk getal dat je in de cijfereditor (js/cijfereditor.js) kunt veranderen. De getallen zelf staan in js/spel.js (REG).
   Elke regel: pad | naam | eenheid | uitleg. Eenheid: % (het spel rekent met een deel van 1), %0 (al een percentage), x (keer), m, s, m/s, cm, d (dagen), mnd, f (gulden), p (punten op de kaart).
   Een getal zonder regel komt vanzelf onderaan zijn groep, dus er kan niets vergeten worden. */
const CijferLijst = (() => {
  /* js/standaardcijfers.js is het bestand met de standaard: per regel [pad, zoals het in de code staat, de standaard]. Alleen waar die twee verschillen, verandert er iets. Het spel leest dat bestand en schrijft er nooit in */
  const BASIS = {}, inBestand = Array.isArray(globalThis.STANDAARDCIJFERS); try { for (const r of inBestand ? globalThis.STANDAARDCIJFERS : []) if (Array.isArray(r) && typeof r[0] === 'string' && Number.isFinite(r[1]) && Number.isFinite(r[2]) && Math.abs(r[2] - r[1]) > 1e-9 && Spel.cijfer(r[0]) !== undefined) BASIS[r[0]] = r[2]; Spel.zetStandaard(BASIS); } catch (e) { console.warn('js/standaardcijfers.js niet gebruikt', e); } Object.freeze(BASIS);
  const EIG = Spel.EIG, EK = Spel.EK, KL = { A: 'klasse A', B: 'klasse B', C: 'klasse C', V: 'vrije klasse', T: 'titelwedstrijd' }, GES = { reu: 'reuen', teef: 'teven' };
  const NAAM = { lotje: 'Lotje', tineke: 'Tineke', esmee: 'Esmée', mads: 'Mads', paapie: 'Paapie', evi: 'Evi', tinka: 'Tinka', mikkel: 'Mikkel', ella: 'Ella', tootje: 'Tootje', milan: 'Milan', kanon: 'Kanonskogel', whippet: 'Alle whippets', greyhound: 'Alle Greyhounds' }; for (const r of Spel.REUEN) NAAM[r.id] = r.naam;
  const VAST = ['lotje', 'tineke', 'esmee', 'mads', 'paapie', 'evi', 'tinka', 'mikkel', 'kanon'], STAND = { rustig: 'Rustig inlopen', sprint: 'Met sprintjes', geen: 'Niet inlopen' };
  const MOM = { superstart: 'Superstart', slechtestart: 'Slechte start', tevroeg: 'Te vroeg weg', vleugels: 'Vleugels', superbocht: 'Superbocht', wijdebocht: 'Wijde bocht', eindboost: 'Tweede adem', pijpleeg: 'Pijp leeg', misstap: 'Misstap', afgeleid: 'Afgeleid', kramp: 'Spierkramp' };
  const naamVan = (o, k) => o[k]?.n || o[k]?.naam || k, MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  /* ---------- groepen: [id, naam, wat het is, de proef die erbij past] ---------- */
  const GROEP = [['honden', 'Honden', 'De eigenschappen van elke hond, van 0 tot 99. Kies alle whippets of alle Greyhounds tegelijk, of één hond.', 'rennen'], ['eig', 'Gewicht van eigenschappen', 'Wat één punt van een eigenschap waard is in de ren.', 'rennen'], ['snel', 'Snelheid en adem', 'Hoe hard de honden lopen, en hoe dat over de baan verloopt.', 'rennen'], ['start', 'Start', 'De klep van het hok en de eerste sprongen.', 'rennen'], ['bocht', 'Bochten en veld', 'Lijn langs de reling, achterstand en inhalen.', 'rennen'], ['eind', 'Eindsprint', 'De laatste meters.', 'rennen'], ['mom', 'Momenten', 'Meevallers en tegenvallers tijdens de ren.', 'rennen'], ['stuur', 'Boost en stap opzij', 'Wat jij tijdens de ren kunt doen.', ''], ['stoor', 'Storen en duwen', 'Als honden elkaar raken.', 'rennen'], ['inloop', 'Inlopen, moeheid en vorm', 'Wat er voor de ren gebeurt.', 'rennen'], ['bles', 'Blessures', 'Kansen en rustdagen.', 'rennen'], ['train', 'Training', 'Wat elke training oplevert en kost.', 'opgroeien'], ['voer', 'Voer', 'Wat elk voer doet.', 'opgroeien'], ['groei', 'Groei en leeftijd', 'Opgroeien, beste jaren en ouder worden.', 'opgroeien'], ['fok', 'Fokken', 'Nesten, aanleg en bijzondere honden.', 'nesten'], ['buff', 'Buffs', 'Blijvende en tijdelijke extra’s van een hond.', 'rennen'], ['klas', 'Klassen en tegenstanders', 'Hoe sterk de anderen zijn en hoe je promoveert.', 'rennen'], ['geld', 'Geld', 'Prijzengeld, dekgeld en kopen.', 'loopbaan'], ['leven', 'Leven naast de baan', 'Leermeesters, vriendschap en verveling. Dit telt in het spel, maar niet in de proefrennen.', ''], ['weer', 'Weer', 'Regen, plassen en onweer.', 'weer'], ['grey', 'Greyhounds en Paapie', 'De finale van de grote honden.', 'rennen'], ['kans', 'Verwachting op het programma', 'Alleen de kansen die het spel vooraf laat zien. De ren zelf verandert niet.', '']];
  const T = `
#snel
BASIS_V.whippet|Basissnelheid whippet|m/s|De kale snelheid. Hier komen de eigenschappen bij en af.
BASIS_V.cm|Extra snelheid per cm schofthoogte|m/s
BASIS_V.ruis|Toeval in de snelheid per ren|m/s|Groter betekent: de uitslag is minder te voorspellen.
BASIS_V.op|Optrekken na de start|
BASIS_V.optrek|Optrekken per punt start|
ADEM.verbruik|Verbruik van adem per seconde|%
ADEM.leeg|Onder deze voorraad wordt een hond moe|%
ADEM.verlies|Snelheid die een hond zonder adem verliest|%
LOOP.whippet.top|Topsnelheid bereikt na|m
LOOP.whippet.op|Nog te winnen per meter tot de top|%
LOOP.whippet.zakt|Terugval na de top|%
LOOP.whippet.kop|Hoogte van de top|x
LOOP.punt|Minder terugval per punt uithouding|%
LOOP.mid|Terugval: neutraal bij uithouding|p
VORM.mid|Snelheidsverloop: neutraal bij|p
VORM.duur|Verloop per punt uithouding|%
VORM.top|Verloop per punt topsnelheid|%
VORM.midden|Verloop midden, per punt bochten en inzicht|%
VORM.eind|Verloop op het eind, per punt haasvast en fel|%
VORMMAAT.dag|Hoe zwaar de dagvorm telt|m/s
VORMMAAT.ronde|Hoe zwaar de vorm per ronde telt|m/s
HAASAF.whippet|Voorsprong van de haas|m
HAASAF.speling|Speling in die voorsprong|m
#start
START.traag|Reactietijd bij start 0|s
START.punt|Sneller weg per punt start|s
START.spreid|Toeval in de reactie|s
START.trek|Toeval in het optrekken|
START.vroeg.0|Te vroeg gestart kost minstens|s
START.vroeg.1|Te vroeg gestart kost hooguit|s
START.hok|Hoe ver de honden achter in het hok staan|m
START.sprong|Extra kracht bij de eerste sprong, whippet|%
START.vol.0|Volle kracht tot|m/s
START.vol.1|Extra kracht is op bij|m/s
START.rem|Algemene rem op de snelheid, whippet|x|Lager maakt alle whippets langzamer. De onderlinge verschillen blijven.
KLEP.duur|Klep helemaal open na|s
KLEP.deel|Whippets kunnen weg als de klep zo ver open is|%
LOTJESTART.spreid|Toeval in Lotjes start, vergeleken met anderen|x
LOTJESTART.mis|Lotjes misstarts, vergeleken met anderen|x
#eig
WEEG.top.punt|Topsnelheid: per punt|m/s
WEEG.top.mid|Topsnelheid: neutraal bij|p
WEEG.duur.punt|Uithouding: minder ademverbruik per punt|%
WEEG.duur.mid|Uithouding: neutraal bij|p
WEEG.bocht.punt|Bochten: snelheid per punt in de bocht|%
WEEG.bocht.mid|Bochten: neutraal bij|p
WEEG.bocht.straal|Bochten: gemeten bij een straal van|m|Een kleinere bocht telt zwaarder, een grotere lichter.
WEEG.hart.punt|Haasvastheid: snelheid per punt|%
WEEG.hart.mid|Haasvastheid: neutraal bij|p
WEEG.sterk.punt|Kracht: optrekken per punt|
WEEG.sterk.mid|Kracht: neutraal bij|p
#bocht
KRAP|Snelheid die een krappe binnenbocht kost|%|Geldt voor een hond zonder bochtenwerk. Met 99 punten kost het bijna niets.
BUITEN|Hoe zwaar extra meters buitenom tellen|x
LIJN.naar|Racelijn: zoveel dichter langs de reling|m|Hoger is dichter langs de reling. Tijden en winkansen blijven gelijk. Het gesleten spoor op de grond schuift mee.
LIJN.naarArm|Racelijn: hetzelfde in Amsterdam|m|Daar ligt de draad van de haas langs de reling, dus blijven de honden er iets verder vandaan.
JAAG|Terugkomen na pech: sneller per meter achterstand|%
JAAGMAX|Terugkomen na pech: hooguit|%
JAAGNA|Achterop: sneller per meter achterstand|%
JAAGNAMAX|Achterop: hooguit|%
WIND|Rem door de wind voor iedereen|x
RUIM.lijn|Lotjes afstand tot de reling in de laatste bocht|m
RUIM.uit.0|Lotje wordt naar buiten geduwd, vast deel|
RUIM.uit.1|Lotje wordt naar buiten geduwd, extra in krappe bochten|
RUIM.kans|Kans dat Lotje uitwaaiert|%
RUIM.ver|Lotje waaiert per keer uit|m
RUIM.max|Lotje waaiert uit tot hooguit|m
INZICHT.ver.0|Hoe ver een hond vooruit kijkt|m
INZICHT.ver.1|Extra vooruit kijken bij veel koersinzicht|m
INZICHT.mis|Vergissingen bij het kiezen van een lijn|
INZICHT.traag|Trager beslissen bij weinig inzicht|
INZICHT.mid|Koersinzicht: neutraal bij|p
INZICHT.gat|Inhalen: sneller per punt inzicht|%
INZICHT.duur|Inhalen: zo lang|s
INZICHT.hak|Ingesloten: minder verlies per punt inzicht|%
HITBOX.lang|Lengte van een hond bij botsen|m
HITBOX.whippet.dun|Breedte bij botsen, whippet|m
HITBOX.whippet.stoor|Breedte bij storen, whippet|m
HITBOX.whippet.naast|Ruimte om ernaast te lopen, whippet|m
HITBOX.whippet.vrij|Ruimte om erlangs te gaan, whippet|m
HITBOX.whippet.rail|Afstand tot de reling, whippet|m
HITBOX.whippet.stijf|Stevigheid bij het opzij duwen, whippet|
#eind
SPURT.m|Eindsprint begint op zijn vroegst op|m
SPURT.laatst|Eindsprint begint uiterlijk op|m
SPURT.mid|Haasvast en fel: neutraal bij|p
SPURT.hart|Sneller per punt haasvastheid|%
SPURT.fel|Sneller per punt felheid|%
SPURT.nek|Zij aan zij: sneller per punt felheid|%
SPURT.laf|Zij aan zij: neutraal bij felheid|p
SPURT.kop|Zij aan zij telt voor de hond die voor ligt|x
SPURT.bij|Zij aan zij is binnen|m
SPURT.taai|Minder inzakken per punt haasvastheid|%
SPURT.basis|Vaste versnelling in de eindsprint|x
SPURT.vanaf|Vechtlust kan vanaf felheid|p
INZICHT.slot|Inhalen in de eindsprint: per punt inzicht|%
INZICHT.slotduur|Inhalen in de eindsprint: zo lang|s
#stuur
CRUISE.nodig|Nodig voor cruise: uithouding|p
CRUISE.tot|Tot hier kan cruise of Versnelling, daarna Eindboost|%
CRUISE.laag|Cruise: lager tempo per 100 m die nog komt|%
CRUISE.lang|Cruise: inhouden telt zwaarder op een lange baan|x
CRUISE.spaar|Cruise: zoveel minder inzakken|%
CRUISE.adem|Cruise: extra adem gespaard|%
CRUISE.in|Cruise gaat in binnen|s
CRUISE.rit|Cruise en Versnelling stoppen als je hond zo lang vastzit|s
CRUISE.vooraf|Net te vroeg voor de Eindboost: zo ver ervoor wacht de hond|m
VERSNEL.nodig|Nodig voor de Versnelling: uithouding|p
VERSNEL.v|Versnelling: zoveel harder|km/u
VERSNEL.in|Versnelling gaat in binnen|s
VERSNEL.op|Versnelling: extra adem per seconde|%
VERSNEL.traag|Versnelling: zoveel ervan haalt een hond die niet snel is|%
PAST.cruisemis|Cruise die niet past werkt zoveel keer zo sterk|
PAST.cruisewel|Cruise die precies past werkt zoveel keer zo sterk|
PAST.boostmis|Een Eindboost die niet past werkt zoveel keer zo sterk|
PAST.boostwel|Een Eindboost die precies past werkt zoveel keer zo sterk|
PAST.top|De Versnelling begint te passen vanaf topsnelheid|p
PAST.adem|De Eindboost begint te passen vanaf uithouding|p
PAST.ruim|Zoveel punten erboven past de knop helemaal|p
PAST.weinig|Cruise past bij een hond met minder uithouding dan|p
PAST.nat|Zo nat is de baan als cruise helemaal past|%
PAST.glad|Versnelling op een natte baan: zoveel minder|%
BOOST.kracht|Eindboost: sneller per eenheid adem over, met 50 m te gaan|%
BOOST.max|Eindboost: hooguit zoveel sneller|%
BOOST.samen|Eindboost bij Samen spelen: adem over|%
BOOST.nodig|Nodig voor de Eindboost: uithouding|p
OPZIJ.nodig|Nodig voor de stap opzij: koersinzicht|p
OPZIJ.breed|Hoe ver opzij|m
OPZIJ.duur|Zo lang|s
OPZIJ.v|Snelheid tijdens de stap|x
OPZIJ.dicht|Nuttig als er iemand loopt binnen|m
LICHT.breed|Kleine stap: breedte|x
LICHT.deel|Kleine stap: effect|x
#stoor
STOOR.kans|Kans op storen|%|Per seconde, voor een hond met volle aanleg om te storen.
STOOR.ver|Zoekt een slachtoffer binnen|m
STOOR.loert|Zo lang probeert hij ernaast te komen|s
STOOR.bek|Bek achter de neus van de ander|m
STOOR.half|Raak tot halverwege de ander|m
STOOR.zij|Raak bij een zijafstand tot|m
DUW.flink|Een flinke duw vanaf|m/s
DUW.kracht|Kracht telt per punt mee voor|m/s
DUW.tik|Een klein duwtje duurt|s
DUW.deel|Snelheid die een duwtje kost|x
DUW.stap|Stap opzij is een flinke duw bij verschil in kracht|p
#inloop
CONDITIE.vorm|Hoe zwaar de vorm telt|%|Zo veel lagere eigenschappen heeft een hond met vorm 0.
CONDITIE.moe|Eigenschappen omlaag per punt moeheid|%
CONDITIE.zwaar|Te zwaar telt|x
CONDITIE.mager|Te mager telt|x
WARMTE.zomer|Warmste dag van het jaar|dagnr
WARMTE.midden|Gemiddelde kou|%
WARMTE.zwaai|Verschil tussen zomer en winter|%
WARMTE.dag|Verschil per dag|%
WARMTE.nat|Kouder als het regent|%
WARMTE.liep|Warmer als hij al gelopen heeft|%
WARMTE.zwak.0|Voordeel van inlopen begint onder start|p
WARMTE.zwak.1|Voordeel van inlopen is het grootst bij start|p
WARMTE.geen.traag.0|Niet inlopen, altijd: later weg|s
WARMTE.geen.traag.1|Niet inlopen, koud weer: extra later weg|s
WARMTE.geen.acc.0|Niet inlopen, altijd: trager optrekken|%
WARMTE.geen.acc.1|Niet inlopen, koud weer: extra trager optrekken|%
WARMTE.geen.v.0|Niet inlopen, altijd: langzamer|%
WARMTE.geen.v.1|Niet inlopen, koud weer: extra langzamer|%
WARMTE.geen.e|Niet inlopen: adem bij de start|x
WARMTE.sprint.traag.0|Sprintjes, altijd: sneller weg|s
WARMTE.sprint.traag.1|Sprintjes, koud weer: extra sneller weg|s
WARMTE.sprint.traag.2|Sprintjes, slechte starter: extra sneller weg|s
WARMTE.sprint.acc.0|Sprintjes, altijd: beter optrekken|%
WARMTE.sprint.acc.1|Sprintjes, koud weer: extra beter optrekken|%
WARMTE.sprint.acc.2|Sprintjes, slechte starter: extra beter optrekken|%
WARMTE.sprint.e|Sprintjes: adem bij de start|x
LOTJEINLOOP.trek|Lotje trekt aan de lijn, vergeleken met een hond met haar aard|x
LOTJEINLOOP.min|Lotje trekt elke keer minstens zo lang (boven 0,08 is één keer)|
TREK.e|Adem bij de start van een hond die zich moe trok|x
TREK.moe|Moeheid door trekken aan de lijn|p
TREK.p|Trekken: hoe laat het pas telt|
TREK.k|Trekken: hoe grillig|
TREK.max|Trekken: hooguit|%
TREK.grens.0|Trekken: grens zo goed als fris|%
TREK.grens.1|Trekken: grens licht moe|%
TREK.grens.2|Trekken: grens moe|%
TREK.grens.3|Trekken: grens erg moe|%
UITLOOP.duur|Uitloopfilmpje duurt|s
UITLOOP.rust|Vermoeidheid eraf tussen twee rennen|p
UITLOOP.eind|Vermoeidheid eraf na de laatste ren|p
#bles
LOTJEINLOOP.koud|Lotje, niet inlopen en koude spieren: kans op een spierblessure|%
LOTJEINLOOP.warm|Lotje, niet inlopen en nog warm: kans op een spierblessure|%
VALKANS|Kans op een val door een misstap|%
VALBLES|Kans op een blessure na een val|%
TEENKANS|Kans op een dikke teen door een misstap|%
SCHEURT|Deel van de spierblessures dat een scheuring is|%
SPIERSD|Verschil tussen honden in zwakke spieren|
SPIERGRENS|Grootste verschil in zwakke spieren|
RUST.scheur|Rust na een spierscheuring|d
RUST.verrek.0|Rust na een verrekking, minstens|d
RUST.verrek.1|Rust na een verrekking, hooguit|d
RUST.teen|Rust na een dikke teen|d
#groei
RUSTVORM.af|Vorm die twee weken rust kost|p
RUSTVORM.min|Rust kost geen vorm meer onder|p
LEER.tempo|Leertempo|%|Dit deel van wat een hond nog kan leren, komt er per twee weken bij.
LEER.jong|Leertempo tot 15 maanden|x
LEER.herstel|Herstel van moeheid per twee weken|p
LEER.moeVan|Moe leert slechter vanaf|p
LEER.moeLeert|Moe leert zo veel|x
LEER.spel|Extra leren door zelf te spelen|%
LEER.heuvel|Extra leren van bal op de heuvel|%
LEER.overVan|Overtraind vanaf moeheid|p
LEER.over|Kans op een blessure bij overtraining|%
LEER.overDagen|Rust na overtraining|d
LEER.kg|Aankomen per punt voer|%
EXTRA.max|Extra oefeningen bij een training|st
EXTRA.deel|Een extra oefening levert op|x
EXTRA.moe|Een extra oefening maakt moe|x
ZATERDAG.voor|Clubzaterdag valt voor de wedstrijd|d
ZATERDAG.max|Oefeningen per hond op een clubzaterdag|st
ZATERDAG.haas|Achter de haas maakt moe|p
ZATERDAG.start|Starthok oefenen maakt moe|p
ZATERDAG.proef|Proefren maakt moe|p
ZATERDAG.jeugd|Jeugdloopje maakt moe|p
ZATERDAG.jeugdVer|Lengte van het jeugdloopje|m
ZATERDAG.licht|Lichte training vlak voor een wedstrijd maakt moe|p
ZATERDAG.maten|Clubgenoten in de proefren, hooguit|st
ZATERDAG.lichtDeel|Een lichte training levert op|x
ZATERDAG.club|Score als de club het doet|%
ZATERDAG.vorm|Vorm die een goede clubzaterdag geeft|p
ZATERDAG.kans|Kans op een voorval op zaterdag|%
BIJZ.roem|Bijzondere dag: aanzien voor de winnaar|p
BIJZ.tweede|Bijzondere dag: aanzien voor de tweede plaats|p
BIJZ.mee|Bijzondere dag: aanzien voor meedoen|p
BIJZ.vorm|Bijzondere dag: vorm erbij|p
BIJZ.samen|Bijzondere dag: beter in groepsgedrag|%
BIJZ.moe|Bijzondere dag maakt moe|p
BIJZ.tussen|Lampenavond: moeheid erbij per ronde|p
BIJZ.mee2|Lampenavond: eigen honden, hooguit|st
BIJZ.zwaar|Landenren: zo veel sneller zijn de Belgen|s
BIJZ.licht|Lampenavond: zo veel langzamer zijn de anderen|s
BIJZ.jongVan|Dag voor jonge honden vanaf|mnd
BIJZ.jongTot|Dag voor jonge honden tot en met|mnd
BIJZ.jongVer|Dag voor jonge honden: lengte van een loopje|m
BIJZ.straf|Bijzondere dag: tijd erbij na storen of vallen|s
BIJZ.roep|Dag voor jonge honden: roepen kan in de laatste|m
BIJZ.lok|Dag voor jonge honden: roepen met het lievelingsding|x
BIJZ.lokMis|Dag voor jonge honden: roepen met het verkeerde|x
BIJZLEER.hart|Bijzondere dag: haasvastheid|%
BIJZLEER.inzicht|Bijzondere dag: koersinzicht|%
BIJZLEER.duur|Bijzondere dag: uithouding|%
BIJZLEER.start|Bijzondere dag: start|%
BIJZLEER.bocht|Bijzondere dag: bochtenwerk|%
BIJZLEER.top|Bijzondere dag: topsnelheid|%
BOKAAL.vanaf|Eigen wedstrijd: kan vanaf zoveel in kas|f
BOKAAL.tin|Bokaal van tin|f
BOKAAL.koper|Bokaal van koper|f
BOKAAL.zilver|Bokaal van zilver|f
BOKAAL.goud|Bokaal, verguld|f
BOKAAL.massief|Bokaal van massief goud|f
BOKAAL.amfoor|Bokaal: een vaas met oren kost extra|f
BOKAAL.terrine|Bokaal: een soepterrine kost extra|f
BOKAAL.beeld|Bokaal: een beeldje kost extra|f
BOKAAL.plaatje|Bokaal: een plaatje erbij|f
BOKAAL.huur|Eigen wedstrijd: huur van een baan|f
BOKAAL.ver|Eigen wedstrijd: huur van Beringen|f
BOKAAL.snert|Eigen wedstrijd: snert voor iedereen|f
BOKAAL.fanfare|Eigen wedstrijd: de fanfare|f
BOKAAL.lampen|Eigen wedstrijd: lampen langs de baan|f
BOKAAL.a|Gasten: prijzengeld voor een gewone A-hond|f
BOKAAL.b|Gasten: erbij per punt boven de 60|f
BOKAAL.c|Gasten: extra voor de top|f
BOKAAL.perB|Gasten: per punt boven de 52, in klasse B en C|f
BOKAAL.top|Gasten: de bekendste hond|f
BOKAAL.ster|Gasten: korting per ster|%
BOKAAL.basis|Cijfer van de reling: begin|
BOKAAL.veld|Cijfer: voor sterke honden, hooguit|
BOKAAL.spanning|Cijfer: voor een spannende finish, hooguit|
BOKAAL.saai|Cijfer: eraf voor een saaie ren|
BOKAAL.leeg|Cijfer: eraf per leeg hok|
BOKAAL.nat|Cijfer: eraf voor regen|
BOKAAL.warm|Cijfer: voor de snert|
BOKAAL.muziek|Cijfer: voor de fanfare|
BOKAAL.licht|Cijfer: voor de lampen|
BOKAAL.weer|Cijfer: eraf als je zelf blijft winnen|
BOKAAL.bekend|Een ster vanaf dit cijfer|
BOKAAL.roem|Eigen wedstrijd: aanzien|
GLANS.tin|Cijfer: voor een bokaal van tin|
GLANS.koper|Cijfer: voor een bokaal van koper|
GLANS.zilver|Cijfer: voor een bokaal van zilver|
GLANS.goud|Cijfer: voor een vergulde bokaal|
GLANS.massief|Cijfer: voor een bokaal van massief goud|
OEFENING.haas.w|Achter de haas kan vanaf|mnd
OEFENING.start.w|Starthok oefenen kan vanaf|mnd
OEFENING.proef.w|Proefren kan vanaf|mnd
OEFENING.jeugd.w|Jeugdloopje kan vanaf|mnd
OEFENING.jeugd.tot|Jeugdloopje kan tot|mnd
OEFENING.haas.e.hart|Achter de haas: haasvastheid|%|Dit deel van wat een hond nog kan leren, komt erbij bij een volle score.
OEFENING.haas.e.top|Achter de haas: topsnelheid|%
OEFENING.haas.e.bocht|Achter de haas: bochten|%
OEFENING.haas.e.inzicht|Achter de haas: koersinzicht|%
OEFENING.start.e.start|Starthok oefenen: start|%
OEFENING.start.e.sterk|Starthok oefenen: kracht|%
OEFENING.start.e.fel|Starthok oefenen: felheid|%
OEFENING.proef.e.inzicht|Proefren: koersinzicht|%
OEFENING.proef.e.duur|Proefren: uithouding|%
OEFENING.proef.e.bocht|Proefren: bochten|%
OEFENING.jeugd.e.hart|Jeugdloopje: haasvastheid|%
OEFENING.jeugd.e.inzicht|Jeugdloopje: koersinzicht|%
RIJP.0.0|Pup vanaf|mnd
RIJP.0.1|Pup kan al|%
RIJP.1.0|Jonge hond vanaf|mnd
RIJP.1.1|Jonge hond kan al|%
RIJP.2.0|Volwassen vanaf|mnd
RIJP.2.1|Volwassen hond kan zonder training|%
LOTJE87.van|Lotjes eerste jaar: inzicht, bochten en uithouding het laagst tot|mnd
LOTJE87.tot|Lotjes eerste jaar: niveau van de zomer vanaf|mnd
LOTJE87.eind|Lotjes tweede jaar begint bij|mnd
LOTJE87.begin|Lotjes eerste jaar: inzicht, bochten en uithouding lager in het begin|%
LOTJE87.zomer|Lotjes eerste jaar: inzicht, bochten en uithouding lager in de zomer|%
LOTJE87.vol|Lotjes eerste twee jaar: deel van die verlaging dat voor haar andere cijfers geldt|%
LOTJE88.eind|Lotjes tweede jaar: op volle kracht vanaf|mnd
LOTJE88.af|Lotjes tweede jaar: inzicht, bochten en uithouding lager|%
LOTJE91.van|Lotjes laatste jaar: minder vanaf|mnd
LOTJE91.tot|Lotjes laatste jaar: volledig minder vanaf|mnd
LOTJE91.af|Lotjes laatste jaar: eigenschappen lager|%
LAAT.start|Lotjes groei: hoe zwaar bij de start|x
LAAT.bocht|Lotjes groei: hoe zwaar bij de bochten|x
LAAT.inzicht|Lotjes groei: hoe zwaar bij koersinzicht|x
NEST.deel|Minder na een nest|%
NEST.max|Minder na nesten, hooguit|%
#fok
ERF.ruis|Toeval bij het erven|p
ERF.perk|Kans dat een buff erft|%
ERF.maat|Schofthoogte erft|%
SPREID|Verschil in schofthoogte binnen een nest|cm
GEWICHT.teef|Ideaal gewicht van een gewone teef|kg
GEWICHT.reu|Ideaal gewicht van een gewone reu|kg
GEWICHT.cm|Ideaal gewicht: bij deze schofthoogte|cm
GEWICHT.macht|Ideaal gewicht: hoe zwaar de schofthoogte telt|
GEWICHT.bouw|Ideaal gewicht: verschil tussen fijn en stevig gebouwd|%
GEWICHT.min|Ideaal gewicht: lichtste whippet|kg
GEWICHT.max|Ideaal gewicht: zwaarste whippet|kg
KRACHTLIJF.bouw|Kracht erbij als een hond heel stevig gebouwd is|p
KRACHTLIJF.cm|Kracht erbij per cm schofthoogte|p
KRACHTLIJF.eigen|Kracht: zo veel blijft toeval|%
KRACHTLIJF.talent|Kracht: vanaf dit verschil is het een talent|p
KRACHTLIJF.erft|Kracht: zo veel geven de ouders door|%
GROOTTE.top|Grootte: gunstigst, zo veel cm boven het midden|
GROOTTE.krom|Grootte: hoe zwaar het telt|x
GROOTTE.deel.start|Grootte: deel voor start|x
GROOTTE.deel.top|Grootte: deel voor topsnelheid|x
GROOTTE.deel.duur|Grootte: deel voor uithouding|x
GROOTTE.deel.bocht|Grootte: deel voor bochten|x
GROOTTE.deel.fel|Grootte: deel voor felheid|x
GROOTTE.klasse.A|Grootte: klasse A|p
GROOTTE.klasse.B|Grootte: klasse B|p
GROOTTE.klasse.C|Grootte: klasse C|p
GROOTTE.los|Grootte: ruimte voor uitzonderingen|p
UITGROEI.eind|Groei: volgroeid met|mnd
UITGROEI.sekse|Groei: verschil reu en teef|mnd
UITGROEI.cm|Groei: later klaar per cm|mnd
UITGROEI.kg|Groei: gewicht dat nog komt|%
UITGROEI.hoog|Groei: hoogte die nog komt, per maand|%
UITGROEI.rijp|Groei: op volle kracht, later per cm|mnd
SUPER.pup|Kans op superaanleg bij een pup|%
SUPER.koop|Kans op superaanleg bij een hond te koop|%
SUPER.aanleg.0|Superaanleg: minstens|p
SUPER.aanleg.1|Superaanleg: hooguit|p
SUPER.grens|Telt als superaanleg vanaf|p
AARD.uit|Kans op een uitgesproken pup|%
AARD.laat|Kans op een laatbloeier|%
AARD.erf|Kans op een laatbloeier als een ouder het was|%
AARD.op.0|Uitgesproken: sterke kant, minstens|p
AARD.op.1|Uitgesproken: sterke kant, hooguit|p
AARD.neer.0|Uitgesproken: zwakke kant, minstens|p
AARD.neer.1|Uitgesproken: zwakke kant, hooguit|p
AARD.hoog|Uitgesproken: hoogste aanleg|p
AARD.laag|Uitgesproken: laagste aanleg|p
AARD.later.0|Laatbloeier is later klaar, minstens|mnd
AARD.later.1|Laatbloeier is later klaar, hooguit|mnd
AARD.meer.0|Laatbloeier krijgt extra aanleg, minstens|p
AARD.meer.1|Laatbloeier krijgt extra aanleg, hooguit|p
AARD.jong|Laatbloeier is jong minder|%
AARD.zie|Kans dat je een laatbloeier vermoedt|%
AARD.loos|Kans op een vals vermoeden|%
UITSCHIETER.kans|Kans op een pup met één uitblinker|%
UITSCHIETER.op.0|Uitblinker: sterkste kant, minstens|p
UITSCHIETER.op.1|Uitblinker: sterkste kant, hooguit|p
UITSCHIETER.neer.0|Uitblinker: zwakste kant, minstens|p
UITSCHIETER.neer.1|Uitblinker: zwakste kant, hooguit|p
UITSCHIETER.traag.0|Uitblinker met trage start, minstens|p
UITSCHIETER.traag.1|Uitblinker met trage start, hooguit|p
UITSCHIETER.erft.0|Uitblinker erft als de sterkste kant minstens is|p
UITSCHIETER.erft.1|Uitblinker erft als de zwakste kant hooguit is|p
KRACHTLIJN.koop|Krachtlijn: kans bij een hond te koop|%
KRACHTLIJN.kans.A|Krachtlijn: kans bij een tegenstander in A|%
KRACHTLIJN.kans.B|Krachtlijn: kans bij een tegenstander in B|%
KRACHTLIJN.kans.C|Krachtlijn: kans bij een tegenstander in C|%
KRACHTLIJN.kans.V|Krachtlijn: kans in de vrije klasse|%
KRACHTLIJN.bouw|Krachtlijn: zo veel gespierder|x
KRACHTLIJN.hint|Krachtlijn: kans op een goede hint|%
KRACHTLIJN.vals|Krachtlijn: kans op een valse hint|%
KRACHTLIJN.een.start|Krachtlijn, van één ouder: start erbij|p
KRACHTLIJN.een.sterk|Krachtlijn, van één ouder: kracht erbij|p
KRACHTLIJN.een.top|Krachtlijn, van één ouder: topsnelheid erbij|p
KRACHTLIJN.twee.start|Krachtlijn, van beide ouders: start erbij|p
KRACHTLIJN.twee.sterk|Krachtlijn, van beide ouders: kracht erbij|p
KRACHTLIJN.twee.duur|Krachtlijn, van beide ouders: uithouding erbij|p
KRACHTLIJN.twee.bocht|Krachtlijn, van beide ouders: bochten erbij|p
KRACHTLIJN.ruim|Krachtlijn: telt vol tot zo veel punten onder 97|p
KRACHTLIJN.kg|Krachtlijn, van beide ouders: zwaarder|x
KRACHTLIJN.scheur|Krachtlijn, van beide ouders: spierblessures|x
KRACHTLIJN.kramp|Krachtlijn, van beide ouders: kans op kramp in een ren|%
NESTGELUK.ruis|Verschil tussen pups uit één nest|p
NESTGELUK.terug|Pups vallen terug naar de gewone whippet|%
NESTGELUK.midden|Aanleg van een gewone whippet|p
NESTGELUK.kans|Kans op een klapper bij gewone ouders, per pup|%
NESTGELUK.van|Aanleg van een klapper, minstens|p
NESTGELUK.tot|Aanleg van een klapper, hooguit|p
NESTGELUK.tophond|Telt als tophond vanaf|p
GEHEIM.pup|Kans op een verborgen supertalent|%
GEHEIM.erft|Kans dat een verborgen supertalent erft|%
GEHEIM.hint|Kans op een goede hint in het nest|%
GEHEIM.vals|Kans op een valse hint in het nest|%
GEHEIM.praat|Kans op praatjes op het erf, per week|%
GEHEIM.loos|Kans op loze praatjes, per week|%
GEHEIM.week|Kans dat het thuis uitkomt, per week|%
GEHEIM.ronde.0|Komt uit in een serie|%
GEHEIM.ronde.1|Komt uit in een herkansing|%
GEHEIM.ronde.2|Komt uit in een halve finale|%
GEHEIM.ronde.3|Komt uit in een finale|%
GEHEIM.dagen|Komt zeker uit na zo veel wedstrijddagen|st
GEHEIM.v|Snelheid als het talent uitkomt|x
GEHEIM.duur|Dat duurt|s
HOOG.teef.0|Kleinste teef|cm
HOOG.teef.1|Grootste teef|cm
HOOG.reu.0|Kleinste reu|cm
HOOG.reu.1|Grootste reu|cm
MIDDEN.teef|Gewone teef|cm
MIDDEN.reu|Gewone reu|cm
LOOPS|Loops duurt|d
NALOOPS|Na de loopsheid minder in vorm|d
NALOOPREM|Na de loopsheid minder kracht|%
#klas
JAARGROEI|Tegenstanders beter, per jaar na 1991|p
PROMO|Punten voor promotie of degradatie|st
KENNELMAX|Plaats voor honden in je kennel|st
DEG.half|Degradatiepunten na de halve finale|st
DEG.her|Degradatiepunten na de herkansing|st
GRENS.teef|Te groot voor de klasse, teven boven|cm
GRENS.reu|Te groot voor de klasse, reuen boven|cm
MADSKOMT|Kans dat Mads er is|%
RIVALEKOMT|Kans dat Tineke er is|%
RIVALEDOM|Tineke is eigenwijs|%|In dit deel van haar rennen wil ze niet om een ander heen.
ESMEEKOMT|Kans dat Esmée er is|%
JONGKOMT|Kans dat Evi, Tinka of Mikkel er is|%
#geld
DEKGELD.van|Dekgeld van een gewone reu|f
DEKGELD.tot|Dekgeld net onder een topreu|f
DEKGELD.topvan|Dekgeld van een topreu, minstens|f
DEKGELD.top|Dekgeld van een topreu, hooguit|f
DEKGELD.vanaf|Topreu vanaf gemiddeld|p
DEKGELD.eigen|Dekgeld voor je eigen reu|f
PUP.prijs|Een pup levert op|f
PUP.kosten|Een nest kost|f
AANVRAAG.van|Dekgeld voor je eigen reu bij een ander, minstens|f
AANVRAAG.tot|Dekgeld voor je eigen reu bij een ander, hooguit|f
AANVRAAG.kans|Kans op een dekaanvraag|%
AANVRAAG.extra|Extra kans bij een bekende reu|%
AANVRAAG.rust|Dagen tussen twee dekkingen|d
KOOP.van|Hond kopen, minstens|f
KOOP.tot|Hond kopen, hooguit|f
MARKT|Honden te koop|st
#klas
TEGENSTAND.licht|Lichte tegenstanders: punten erbij of eraf|p|Bij elke eigenschap. Alleen in een kennel die met lichte tegenstanders begon.
TEGENSTAND.zwaar|Zware tegenstanders: punten erbij of eraf|p|Bij elke eigenschap. Alleen in een kennel die met zware tegenstanders begon.
LOTJEGAST.komt|Lotje als tegenstander: hoe vaak ze er is|%|Alleen in een kennel zonder Lotje.
#geld
SCHULD.bedrag|Schuld van de oude kennel bij het begin|f
SCHULD.deel|Schuld: deel van je geld dat de bank houdt|%
SCHULD.rente|Schuld: rente per nieuw jaar|%
SCHULD.roem|Aanzien van de oude kennel bij het begin|
SCHULD.vrij|Aanzien erbij als de schuld is betaald|
#leven
OPDRACHT.finale|Opdracht: een finale is makkelijk vanaf deze kans om te winnen|%
OPDRACHT.ronde|Opdracht: een andere ren is makkelijk vanaf deze kans om door te gaan|%
OPDRACHT.geld|Opdracht gehaald: geld van de club|f
OPDRACHT.zonder|Opdracht: zo vaak lukt hij zonder knop, in de serie en als je knop al op is|%
OPDRACHT.met|Opdracht: zo vaak lukt hij zonder knop, als je de knop nog hebt|%
AANMOEDIG.raak|Aanmoedigen: vanaf zo vaak op de maat is een deuk meteen over|%
AANMOEDIG.half|Aanmoedigen: vanaf zo vaak op de maat duurt een deuk korter|%
AANMOEDIG.kort|Aanmoedigen: dit blijft er dan van de deuk over|%
AANMOEDIG.ruim|Aanmoedigen: zo ver mag een klap naast de tel zitten|%
LEEN.niveau|Leenhond: aanleg|p
LEEN.maand|Leenhond: leeftijd|mnd
LEEN.dagen|Leenhond: zo veel wedstrijden blijft hij|st
LEEN.prijs|Leenhond: houden kost|f
HEK.kans|Aan het hek: kans op een praatje na een verloren dag|%
HEK.wen|Aan het hek: zo veel praatjes met die kans|st
HEK.later|Aan het hek: de kans daarna|%
HEK.tip|Aan het hek: zo veel meer leert je hond met een tip|%
HEK.dagen|Aan het hek: zo veel wedstrijden blijft een revanche staan|st
HEK.roem|Aan het hek: aanzien voor een gewonnen revanche|p
HEK.pup|Aan het hek: een beloofde pup brengt zo veel keer de gewone prijs op|x
HEK.lijst|Aan het hek: zo veel mensen wachten hooguit op een pup|st
HEK.krap|Aan het hek: krap verloren is minder dan|s
HEK.ruim|Aan het hek: ruim verloren is meer dan|s
JAARDOEL.roem.0|Doel voor het seizoen: aanzien voor een rustig doel|p
JAARDOEL.roem.1|Doel voor het seizoen: aanzien voor een stevig doel|p
JAARDOEL.roem.2|Doel voor het seizoen: aanzien voor een gewaagd doel|p
JAARDOEL.half|Doel voor het seizoen: later kiezen kan met minstens zo veel wedstrijddagen over|st
JAARDOEL.rivaal|Doel voor het seizoen: zo vaak eerder binnen dan een rivaal|st
JAARDOEL.opdracht|Doel voor het seizoen: opdrachten van de dag in een heel jaar|st
JAARDOEL.spaar|Doel voor het seizoen: zo veel sparen|f
OUDRIVAAL.later|Een oude rivaal: komt in 1994, en minstens zo veel jaar na je eerste seizoen|st
OUDRIVAAL.zeges|Een oude rivaal: zo veel wedstrijddagen voor zijn is winnen|st
OUDRIVAAL.minder|Een oude rivaal: zo veel punten minder dan jouw beste hond|p
OUDRIVAAL.maanden|Een oude rivaal: zo oud is de jonge hond|mnd
OUDRIVAAL.roem|Een oude rivaal: aanzien als je wint|p
JAARVERHAAL.dagen|Jaarverhaal (1992 tot en met 1996): zo veel wedstrijddagen moeten er nog zijn om te beginnen|st
JAARVERHAAL.midden|Jaarverhaal (1992 tot en met 1996): de tweede bladzijde komt na zo veel wedstrijddagen|st
JAARVERHAAL.finales|Jaarverhaal (1992 tot en met 1996): zo veel finales zijn genoeg voor de film en de sponsor|st
JAARVERHAAL.goedhond|Jaarverhaal (1992 tot en met 1996): finales die daar per hond bij komen|st
JAARVERHAAL.film|Jaarverhaal (1992 tot en met 1996): de filmploeg betaalt bij jou thuis, per wedstrijddag met een finale|f
JAARVERHAAL.filmbaan|Jaarverhaal (1992 tot en met 1996): de filmploeg betaalt alleen op de baan, per wedstrijddag met een finale|f
JAARVERHAAL.filmmoe|Jaarverhaal (1992 tot en met 1996): moeheid door de filmploeg thuis|
JAARVERHAAL.rust|Jaarverhaal (1992 tot en met 1996): rust zonder filmploeg|
JAARVERHAAL.veld|Jaarverhaal (1992 tot en met 1996): prijs van het trainingsveld|f
JAARVERHAAL.veldclub|Jaarverhaal (1992 tot en met 1996): de club haalt zelf op, per wedstrijddag|f
JAARVERHAAL.veldgift|Jaarverhaal (1992 tot en met 1996): zo veel geef je per keer|f
JAARVERHAAL.teken|Jaarverhaal (1992 tot en met 1996): zo veel handtekeningen zijn nodig|st
JAARVERHAAL.tekendag|Jaarverhaal (1992 tot en met 1996): handtekeningen per wedstrijddag|st
JAARVERHAAL.tekenfinale|Jaarverhaal (1992 tot en met 1996): handtekeningen per finale|st
JAARVERHAAL.tekenwinst|Jaarverhaal (1992 tot en met 1996): handtekeningen per gewonnen finale|st
JAARVERHAAL.benzine|Jaarverhaal (1992 tot en met 1996): benzine naar het andere veld|f
JAARVERHAAL.zand|Jaarverhaal (1992 tot en met 1996): kracht door het mulle zand|
JAARVERHAAL.voer|Jaarverhaal (1992 tot en met 1996): de slager betaalt het voer, per hond|f
JAARVERHAAL.garage|Jaarverhaal (1992 tot en met 1996): de garage betaalt per wedstrijddag|f
JAARVERHAAL.bonus|Jaarverhaal (1992 tot en met 1996): extra van de garage in december|f
JAARVERHAAL.vrij|Jaarverhaal (1992 tot en met 1996): aanzien per finale zonder sponsor|
JAARVERHAAL.logees|Jaarverhaal (1992 tot en met 1996): moeheid door de gasten in januari|
JAARVERHAAL.soep|Jaarverhaal (1992 tot en met 1996): rust en vorm door de soep van Bep|
JAARVERHAAL.koos|Jaarverhaal (1992 tot en met 1996): leren starten van de papegaai|
JAARVERHAAL.dijk|Jaarverhaal (1992 tot en met 1996): aanzien per finale van de mensen van de dijk|
JAARVERHAAL.worst|Jaarverhaal (1992 tot en met 1996): rust en vorm door de worst van tante Riet|
JAARVERHAAL.oefen|Jaarverhaal (1992 tot en met 1996): geld voor het oefenen met de haas|f
OPNIEUW.na|Opnieuw in 1987 met een eigen pup: na zo veel seizoenen|st
ROL.max|Foto's op het rolletje van een seizoen|st
ROL.mis|Mislukte foto's op een vol rolletje|st
JAARHOND.wk|Hond van het jaar: wereldtitel|p
JAARHOND.ek|Hond van het jaar: Europese titel|p
JAARHOND.nk|Hond van het jaar: Nederlandse titel|p
JAARHOND.win|Hond van het jaar: een andere finale winnen|p
JAARHOND.podium|Hond van het jaar: tweede of derde in de finale|p
JAARHOND.finale|Hond van het jaar: vierde tot en met zesde in de finale|p
LES.vanaf|Leermeester vanaf|mnd
LES.inzicht|Leermeester vanaf koersinzicht|p
LES.jong.0|Leerling vanaf|mnd
LES.jong.1|Leerling tot|mnd
LES.plek|Leerlingen per leermeester|st
LES.max|Een leerling leert er hooguit bij|p
BAAN.graag|Lievelingsbaan na zo veel goede ervaringen|st
BAAN.bang|Bang voor een baan bij|st
BAAN.v|Lievelingsbaan: sneller|m/s
BAAN.angst|Bange hond: sneller of langzamer|m/s
BAND.vriend|Vrienden vanaf|
BAND.ruzie|Ruzie vanaf|
BAND.v|Samen met een vriend: sneller|m/s
BAND.les|Leren van een vriend|x
JURY.foto|Aan de jurytafel: waardering per goede foto|p
JURY.drie|Aan de jurytafel: erbij als alle drie goed zijn|p
JURY.weer|Aan de jurytafel: de club vraagt het weer na|d
JURY.kans|Aan de jurytafel: kans dat de club het dan vraagt|%
#weer
NAT.hond|Verschil tussen regenhonden en andere|%
NAT.gras|Nat gras maakt langzamer|%
NAT.zand|Nat zand maakt langzamer|%
NAT.plas|Een plas kost|%
NAT.modder|Modder kost|%
NAT.spoor|Slimme honden lopen om een plas heen|
NAT.lijn|Slimme honden lopen naast de modder|
NAT.heel|Vallen, glijden en blessures die ze daar ontlopen|%
NAT.glij|Kans op uitglijden in een plas|%
NAT.glijmodder|Kans op uitglijden in modder|%
NAT.val|Uitglijden wordt een val|%
REGEN.weinig|Keuze Weinig regen|x
REGEN.normaal|Keuze Normaal|x
REGEN.veel|Keuze Veel regen|x
REGEN.altijd|Keuze Altijd regen|x
REGEN.geen|Keuze Geen regen|x
ONWEER.vanaf|Onweer kan bij buien vanaf|%
OVER.kans|Finale overdoen: kans op vermoeide benen|%
OVER.rem|Finale overdoen: met vermoeide benen langzamer|%
BREUK.kans|Kans dat de haas kapotgaat|%
BREUK.moe|Overlopen maakt moe|p
BREUK.rem.touw|Gebroken touw: hoe hard de haas remt|m/s²
BREUK.rem.klos|Kapotte klos: hoe hard de haas remt|m/s²
#grey
BASIS_V.greyhound|Basissnelheid Greyhound|m/s
BASIS_V.opG|Optrekken na de start, Greyhound|
LOOP.greyhound.top|Topsnelheid bereikt na, Greyhound|m
LOOP.greyhound.op|Nog te winnen per meter tot de top, Greyhound|%
LOOP.greyhound.zakt|Terugval na de top, Greyhound|%
LOOP.greyhound.kop|Hoogte van de top, Greyhound|x
HAASAF.greyhound|Voorsprong van de haas, Greyhounds|m
START.sprongG|Extra kracht bij de eerste sprong, Greyhound|%
START.remG|Algemene rem op de snelheid, Greyhound|x
KLEP.deelG|Greyhounds kunnen weg als de klep zo ver open is|%
GREY.n|Aantal Greyhounds|st
GREY.niv|Gemiddeld niveau|p
GREY.top|Hoogste topsnelheid behalve Paapie|p
GREY.stopt|Een Greyhound stopt na|mnd
GREY.komt|Kans dat Paapie er is|%
TURBO.plus|Paapie: extra snelheid|m/s
TURBO.laag|Paapie: houdt zich eerst in|%
TURBO.extra|Paapie: extra inhouden na een slome start|%
TURBO.rest|Paapie: turbo begint op|m
TURBO.over|Paapie: turbo is vol na|m
TURBO.mee|Paapie: hooguit sneller dan de snelste ander|m/s
TURBO.los.0|Paapie: slome start, minstens|
TURBO.los.1|Paapie: slome start, hooguit|
TURBO.vlug|Paapie: sneller weg na een goede dag|s
HITBOX.greyhound.dun|Breedte bij botsen, Greyhound|m
HITBOX.greyhound.stoor|Breedte bij storen, Greyhound|m
HITBOX.greyhound.naast|Ruimte om ernaast te lopen, Greyhound|m
HITBOX.greyhound.vrij|Ruimte om erlangs te gaan, Greyhound|m
HITBOX.greyhound.rail|Afstand tot de reling, Greyhound|m
HITBOX.greyhound.stijf|Stevigheid bij het opzij duwen, Greyhound|
#kans
MSW|Hoe zwaar momenten tellen|x
LEEGMID|Pijp leeg: neutraal bij uithouding|p
HAP|Een hap van de haas telt|x
HAPKANS|Kans op een hap van de haas|%
`;
  const G = {}; { let g = ''; for (const r of T.trim().split('\n')) { if (r[0] === '#') { g = r.slice(1); continue; } const [p, n, e, u] = r.split('|'); G[p] = { g, n, e: e || '', u }; } }
  G.HAP.g = G.HAPKANS.g = 'mom'; G.HAP.n = 'Na een hap van de haas: eigenschappen in de volgende ren'; G.BREUK = undefined; delete G.BREUK;
  // families: dezelfde uitleg voor veel getallen
  const PERK = b => ({ v: ['m/s harder', 'm/s'], d: ['duurt', 'd'], bles: ['kans op blessure', 'x'], herstel: ['herstel van moeheid', 'x'], trek: ['trekken aan de lijn', 'x'], kg: ['aankomen', ''], ren: ['geldt voor rennen', 'st'] })[b];
  function familie(p) {
    const [a, b, c, d] = p.split('.'); switch (a) {
      case 'HOND': return { g: 'honden', h: b, n: EK.includes(c) ? EIG[c] : c === 'stoor' ? `Aanleg om te storen (${+d + 1})` : c, e: 'p', eig: EK.includes(c) };
      case 'JAAR': return { g: 'honden', h: b, n: `${EIG[d]} in ${c}`, e: 'x', jr: +c, eig: true };
      case 'ALLE': return { g: 'honden', h: b, n: d ? `${EIG[d]} in ${c}` : EIG[c], e: 'p', aj: d ? +c : 0 };
      case 'LENGTE': return { g: 'honden', h: b, n: 'Schofthoogte', e: 'cm' };
      case 'DEKREU': return { g: 'honden', h: b, n: { geld: 'Dekgeld', roem: 'Roem nodig', regen: 'Regenhond', maat: 'Schofthoogte, keer het gemiddelde', bouw: 'Bouw, van fijn (-1) tot stevig (1)' }[c], e: { geld: 'f', roem: 'st', regen: '%', maat: 'x' }[c] || '' };
      case 'ROEM': return { g: 'klas', n: `Roem voor plaats ${+b + 1}`, e: 'st' };
      case 'PRO': return { g: 'klas', n: `Promotiepunten voor plaats ${+b + 1}`, e: 'st' };
      case 'NIV': return { g: 'klas', n: `Gemiddeld niveau, ${KL[b]}`, e: 'p' };
      case 'POULE': return { g: 'klas', n: `Aantal ${GES[c]}, ${KL[b]}`, e: 'st' };
      case 'STOPT': return { g: 'klas', n: `Een tegenstander stopt na, ${KL[b]}`, e: 'mnd' };
      case 'PRIJS': return { g: 'geld', n: `${b === 'nat' ? 'Nationaal' : 'Internationaal'}, plaats ${+c + 1}`, e: 'f' };
      case 'MOMX': return { g: 'mom', n: `${MOM[b]}: hoe vaak`, e: 'x', u: 'Zo veel keer vaker of minder vaak dan gewoon. Bij 0 komt het niet meer voor.' };
      case 'MOMENT': return { g: 'mom', n: `${MOM[b]}: ${c === 'v' ? 'snelheid' : 'duurt'}`, e: c === 'v' ? 'x' : 's' };
      case 'INLOPEN': return { g: c === 'scheur' ? 'bles' : 'inloop', n: `${STAND[b]}: ${{ scheur: 'kans op een spierblessure', laat: 'kans op te laat bij het hok', trek: 'trekken aan de lijn', warm: 'kans op een spierblessure als hij nog warm is', leeg: 'kans op een lege pijp' }[c]}`, e: c === 'trek' ? 'x' : '%' };
      case 'TRAINING': { const n = naamVan(Spel.TRAINING, b); return { g: 'train', n: `${n}: ${c === 'e' ? EIG[d].toLowerCase() : { moe: 'moeheid', eet: 'honger', w: 'zelf meespelen vanaf' }[c]}`, e: c === 'e' ? 'x' : c === 'moe' ? 'p' : c === 'w' ? 'mnd' : '' }; }
      case 'VOEDING': { const n = naamVan(Spel.VOEDING, b); return { g: 'voer', n: `${n}: ${c === 'e' ? EIG[d].toLowerCase() : { a: 'al het andere leren', kcal: 'voedingswaarde', moe: 'moeheid', vorm: 'vorm', geld: 'kosten' }[c]}`, e: c === 'e' || c === 'a' ? 'x' : c === 'geld' ? 'f' : c === 'kcal' ? '' : 'p' }; }
      case 'TOPJAREN': return { g: 'groei', n: `${EIG[b]}: ${['beste jaren vanaf', 'beste jaren tot', 'daarna minder per maand'][c]}`, e: c === '2' ? '%' : 'mnd' };
      case 'LOTJEGROEI': return { g: 'groei', n: `Lotjes groei, punt ${+b + 1}: ${['leeftijd', 'alle eigenschappen lager', 'bochten en inzicht lager'][c]}`, e: c === '0' ? 'mnd' : '%' };
      case 'PERKS': case 'TIJDELIJK': { const n = naamVan(Spel[a], b), q = c === 'mom' ? [`hoe vaak ${MOM[d]?.toLowerCase()}`, 'x'] : PERK(c); return q && { g: 'buff', n: `${n}: ${q[0]}`, e: q[1] }; }
      case 'WGBAAN': return { g: 'kans', n: `${{ groot: 'Grote baan', klein: 'Kleine baan', lang: 'Lange afstand' }[b]}: ${EIG[c].toLowerCase()} telt`, e: '' };
      case 'SLEUR': return { g: 'leven', n: +b < 1 ? 'Een nieuwe training werkt' : `Dezelfde training, keer ${+b + 1}: werkt nog`, e: 'x' };
      case 'NATMAAND': return { g: 'weer', n: `Kans op regen in ${MND[b]}`, e: '%' };
      case 'ONWEER': return { g: 'weer', n: `Kans op onweer bij zware buien in ${MND[c]}`, e: '%' };
    } return null;
  }
  // wat een getal wel is, maar geen statistiek: vachtkleur, aan of uit, en het dubbel van een dekreu
  const NIET = /(\.|^)(goed|git|vaal|effen|neutraal)$|\.tint\.|^DEKREU\.\w+\.gen\.|^KLEP\.(weg|grey)$|^START\.klep$|^NIV\.T$/; // NIV.T gebruikt het spel niet
  const DEC = x => { const s = String(+(+x).toPrecision(6)); return s.includes('.') ? s.split('.')[1].length : 0; };
  function maak(pad) {
    const st = Spel.standaard(pad), q = G[pad] || familie(pad) || { g: 'kans', n: pad, e: '' }, s = q.e === '%' ? 100 : 1, v = st * s, i = { pad, st, ...q, s }; if (!q.n) i.n = pad;
    if (/^ZWAKKE/.test(pad)) return i; const a = Math.abs(v), kansje = q.e === '%' && st >= 0 && /kans|deel|komt|scheuring|Kan |eigenwijs|erft|kan al|kan zonder/i.test(i.n);
    if (q.e === 'p' && !/moe|adem|toeval|extra|kost|duw|vorm |lager/i.test(i.n) && pad !== 'RUSTVORM.af' && v >= 0) { i.min = q.eig ? 1 : 0; i.max = 99; i.stap = 1; } else if (q.e === 'st') { i.min = 0; i.max = Math.max(4, Math.ceil(v * 3)); i.stap = 1; } else if (q.e === 'x') { i.min = Math.abs(v - 1) < .12 && v ? rond(v - Math.max(.05, Math.abs(v - 1) * 4), 3) : 0; i.max = Math.abs(v - 1) < .12 && v && !/hoe vaak|vaker|leren|kosten/.test(i.n) ? rond(v + Math.max(.05, Math.abs(v - 1) * 4), 3) : rond(Math.max(3, v * 3), 2); }
    else if (q.e === 'cm') { i.min = 38; i.max = 62; i.stap = .5; } else if (v < 0) { i.min = v * 3; i.max = a * 2; } else { i.min = 0; i.max = v ? v * 3 : q.e === '%' ? 20 : 5; if (kansje) i.max = Math.min(100, Math.max(i.max, 1)); }
    if (p0(pad) === 'ALLE') { i.min = -40; i.max = 40; i.stap = 1; }
    if (q.jr) { i.min = .05; i.max = 3; i.stap = .01; } // de editor laat dit zien als cijfer op de kaart, zie js/cijfereditor.js
    // een basissnelheid of rem mag niet op nul: dan komt niemand binnen
    if (/^(CRUISE\.(tot|spaar|adem)|AANMOEDIG\.(raak|half|kort))$/.test(pad)) { i.min = 0; i.max = 100; } if (pad === 'AANMOEDIG.ruim') { i.min = 5; i.max = 45; } if (/^BASIS_V\.(whippet|greyhound)$/.test(pad)) { i.min = 10; i.max = 22; } if (/^(BASIS_V\.op|BASIS_V\.opG)$/.test(pad)) { i.min = 1; i.max = 12; } if (/^(START\.rem|START\.remG|WIND)$/.test(pad)) { i.min = .8; i.max = 1.15; } if (/^LOOP\.\w+\.kop$/.test(pad)) { i.min = .9; i.max = 1.25; } if (/^ADEM\.verlies$|^KRAP$/.test(pad)) i.max = 40; if (pad === 'KLEP.duur') i.min = .05; if (/^KLEP\.deel/.test(pad)) { i.min = 1; i.max = 95; } if (pad === 'SPURT.laatst') i.min = 10; if (pad === 'SPURT.m') i.min = 10; if (/\.straal$|^SPURT\.bij$|^TURBO\.over$|^TREK\.[pk]$|^ADEM\.leeg$/.test(pad)) i.min = Math.max(1.1, v * .3); if (pad === 'KENNELMAX') { i.min = 1; i.max = 24; } if (/^POULE/.test(pad)) { i.min = 6; i.max = 30; } if (pad === 'GREY.n') { i.min = 12; i.max = 40; } if (/^(STOPT|GREY\.stopt)/.test(pad)) { i.min = 40; i.max = 140; } if (pad === 'PROMO') i.min = 10; if (/^LIJN/.test(pad)) { i.min = 0; i.max = pad === 'LIJN.naar' ? .45 : .3; i.stap = .05; } if (/^HITBOX/.test(pad) && v) { i.min = v * .4; i.max = v * 1.8; } if (/^LOTJEGROEI/.test(pad) && q.e === '%') { i.min = -20; i.max = 30; } if (/^TOPJAREN\.\w+\.[01]$|^RIJP\.\d\.0$/.test(pad)) { i.min = 1; i.max = Math.max(110, v); } if (/^LOTJE91\.(van|tot)$/.test(pad)) { i.min = 30; i.max = 110; } if (/^DEKREU\.\w+\.bouw$/.test(pad)) { i.min = -1; i.max = 1; i.stap = .05; } if (/^DEKREU\.\w+\.maat$/.test(pad)) { i.min = .85; i.max = 1.2; i.stap = .005; } if (pad === 'WARMTE.zomer') { i.min = 1; i.max = 365; } if (/^WGBAAN/.test(pad)) i.min = .001; if (/^BOOST\.v$|^OPZIJ\.v$/.test(pad)) { i.min = .95; i.max = 1.2; } if (pad === 'REGEN.altijd') i.max = 20; if (pad === 'SPREID') { i.min = 0; i.max = 6; i.stap = .05; } if (pad === 'BAAN.bang') { i.min = -10; i.max = 0; } if (q.e === '%' && v <= 100 && !/^START\.sprong/.test(pad)) i.max = Math.min(100, i.max); if (/^(LEER|TREK\.moe|CONDITIE|RUSTVORM)/.test(pad) && q.e === 'p') i.max = Math.min(100, i.max);
    if (!i.stap) { const r = i.max - i.min, p = 10 ** Math.floor(Math.log10(r / 100 || 1)); i.stap = +(r / 100 >= 5 * p ? 5 * p : r / 100 >= 2 * p ? 2 * p : p).toPrecision(1); if (/^(d|mnd|f|dagnr)$/.test(q.e)) i.stap = Math.max(1, Math.round(i.stap)); } i.min = +(+i.min).toPrecision(4); i.max = +(+i.max).toPrecision(4); i.dec = Math.min(6, Math.max(DEC(v), DEC(i.stap))); return i;
  }
  function p0(x) { return x.split('.')[0]; }
  function rond(x, n = 2) { return Math.round(x * 10 ** n) / 10 ** n; }
  const alles = []; (function loop(o, p, d) { for (const k of Object.keys(o)) { const v = o[k], q = p ? p + '.' + k : k; if (typeof v === 'number') alles.push(q); else if (v && typeof v === 'object' && d < 7) { if (/^HOND\.\w+$/.test(p) && EK.includes(k)) alles.push(q); else loop(v, q, d + 1); } } })(Spel.REG, '', 0);
  const volg = Object.keys(G), lijst = alles.filter(p => !NIET.test(p)).map(p => maak(p.replace(/^LOS\./, ''))), op = Object.fromEntries(lijst.map(i => [i.pad, i]));
  lijst.sort((a, b) => { const x = volg.indexOf(a.pad), y = volg.indexOf(b.pad); return (x < 0 ? 1e4 : x) - (y < 0 ? 1e4 : y); });
  /* ---------- ideeën om mee te beginnen (Jeroen: "Doe suggesties"). maal = keer het gewone cijfer, zet = een vast cijfer. Wat het doet, meet de editor zelf ---------- */
  const IDEE = [
    { n: 'Sterkere tegenstanders', x: 'Klasse A gaat 4 punten omhoog. Lotje moet er harder voor werken.', taak: 'rennen', zet: { 'NIV.A': 70 } },
    { n: 'Meer verrassingen', x: 'De vorm van de dag en het toeval tellen twee keer zo zwaar. De favoriet verliest vaker.', taak: 'rennen', maal: { 'BASIS_V.ruis': 2, 'VORMMAAT.dag': 2, 'VORMMAAT.ronde': 2 } },
    { n: 'Lotje schiet uit het hok', x: 'Haar start gaat naar 95. Kijk naar „Eerste na 30 meter”.', taak: 'rennen', zet: { 'HOND.lotje.start': 95 } },
    { n: 'Snellere honden', x: 'Alle whippets lopen een halve meter per seconde harder. De tijden zakken, de kansen blijven ongeveer gelijk.', taak: 'rennen', zet: { 'BASIS_V.whippet': 15 } },
    { n: 'Half zo veel blessures', x: 'Spierblessures, dikke tenen en vallen komen half zo vaak voor.', taak: 'rennen', maal: { 'INLOPEN.geen.scheur': .5, 'INLOPEN.rustig.scheur': .5, 'INLOPEN.sprint.scheur': .5, VALKANS: .5, TEENKANS: .5 } },
    { n: 'Snellere leerlingen', x: 'Honden leren de helft sneller en rusten sneller uit.', taak: 'opgroeien', maal: { 'LEER.tempo': 1.5, 'LEER.herstel': 1.3 } },
    { n: 'Vaker een wonderpup', x: 'Superaanleg en verborgen talent komen twee keer zo vaak voor.', taak: 'nesten', maal: { 'SUPER.pup': 2, 'GEHEIM.pup': 2 } },
    { n: 'Een natte zomer', x: 'In juni, juli en augustus regent het twee keer zo vaak.', taak: 'weer', maal: { 'NATMAAND.5': 2, 'NATMAAND.6': 2, 'NATMAAND.7': 2 } },
    { n: 'Rijke wedstrijden', x: 'Al het prijzengeld gaat keer twee.', taak: '', maal: Object.fromEntries(['nat', 'int'].flatMap(k => [0, 1, 2, 3, 4, 5].map(i => [`PRIJS.${k}.${i}`, 2]))) }
  ].map(q => ({ ...q, l: [...Object.entries(q.zet || {}), ...Object.entries(q.maal || {}).map(([p, m]) => [p, op[p].st * m])] }));
  const EENHEID = { '%': '%', x: '×', m: 'm', s: 's', 'm/s': 'm/s', cm: 'cm', d: 'dagen', mnd: 'maanden', f: 'gulden', p: '', st: '', dagnr: 'e dag' };
  return { BASIS, inBestand, GROEP, IDEE, lijst, op, NAAM, VAST, HONDEN: [...VAST, ...Spel.REUEN.map(r => r.id).filter(id => !VAST.includes(id))], los: lijst.filter(i => !G[i.pad] && !familie(i.pad)).map(i => i.pad),
    eenheid: i => EENHEID[i.e] ?? i.e, kaart: (i, x) => x * i.s, spel: (i, x) => +(x / i.s).toPrecision(9),
    // zoals het in beeld staat, met een komma
    tekst: (i, x = i.st) => { const v = x * i.s; return String(+v.toFixed(Math.max(i.dec, Math.abs(v) < 1 && v ? 3 : 0))).replace('.', ',').replace('-', '−'); } };
})();
if (typeof module !== 'undefined') module.exports = CijferLijst;
