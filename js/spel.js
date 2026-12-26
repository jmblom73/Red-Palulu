/* Spel: alles zonder beeld. Erfelijkheid, training, kalender, klassen en de koers zelf.
   Draait ook in Node, zodat de balans te testen is. */
const Spel = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), kies = l => l[Math.floor(Math.random() * l.length)];
  const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };
  const DAG = 864e5, dat = s => Date.parse(s + 'T12:00:00Z'), MND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const datum = t => { const d = new Date(t); return `${d.getUTCDate()} ${MND[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

  const EIG = { start: 'Start uit de kist', top: 'Topsnelheid', duur: 'Uithouding', bocht: 'Bochten', inzicht: 'Koersinzicht', hart: 'Haasvastheid', fel: 'Felheid', sterk: 'Kracht' };
  const EK = Object.keys(EIG);
  const KLASSEN = ['C', 'B', 'A'], ROEM = [15, 10, 7, 4, 2, 1], PROMO = 60,
    // Uit het Belgische reglement (2021): iedereen begint in B, en 60 promotie- of degradatiepunten binnen 10 rennen in dezelfde klasse wisselen je van klasse. De verdeling per plaats is van dit spel.
    KENNELMAX = 8;

  /* ---------- banen ----------
     De namen zijn echt. Tien banen zijn op 25-12-2026 opgemeten op de luchtfoto's van Jeroen, met de schaalbalk op de foto (afwijking ongeveer 2%, in Versoix 3 tot 4%): Lelystad, Oude Pekela, Rijssen,
     Son en Breugel, Beringen, Geldrop, Rotterdam, Den Haag, Jubbega en Versoix. Oss is opgemeten op de kaart van 1998 en nagekeken op een luchtfoto uit 1989, en Amsterdam (Ookmeer, de baan van 1965 tot 2003) op die van 1988; Jeroen bevestigde plek en vorm van Ookmeer (26-12-2026). De meeste foto's zijn van later: of elke baan er rond 1990 ook zo bij lag, weten we niet.
     L = lengte van het rechte stuk, R = straal van de reling. De afstand wordt gemeten op 1 m van de binnenrand (VDH-reglement). f = plek van de finish op het rechte stuk: haaks op het juryhuisje.
     hoek = hoeveel bocht (radialen) er nog volgt na de uitloper, waar het hok van de korte ren staat. m = afstand van de whippets, lang = de lange afstand.
     Son is 366 m (Jeroen, 26-12-2026; eerder 362 en 365), Oude Pekela 350 m (ook van hem). De andere afstanden kloppen op de foto met de hokken en met uitslagen van 2014 tot en met 2025: Lelystad, Oude Pekela en Rijssen 350 en 475,
     Jubbega ook 350 en 475 (in Lelystad staan ze ook op de site van de club), Geldrop 350 en 490, Rotterdam 350 en 480, Beringen 345 en 480. In Amsterdam zijn de finish, de hokken en de afstanden (350 en 475) geschat, en ook of de lijn op de kaart de binnenrand is. Jeroens luchtfoto van Amsterdam is de nieuwe baan in Spaarndam (wrvamsterdam.nl) en telt dus niet mee. In Rijssen ligt het hok van de korte ren in de schaduw, en in Den Haag en
     Jubbega staat er geen hok op de foto: die plekken zijn afgeleid. In Den Haag geeft een ronde met de bocht rechtsonder erbij 350 m. In Versoix staan de drie hokken op ongeveer 480, 360 en 280 m.
     Afstand s loopt langs de reling vanaf het begin van het rechte stuk aan de overkant; s < 0 is de uitloper buiten de baan. De finish ligt op het rechte stuk bij het publiek. */
  // Verteld door Jeroen: Son en Breugel, Den Haag en Breda waren kleine banen, met een bocht meer om te lopen (thuis: start voor het finishrechte stuk). Rotterdam was in deze jaren als enige een zandbaan, de rest was gras (Jeroen, 25-12-2026).
  // Son en Breugel (26-12-2026): Jeroen bevestigde ("ja ok") op zijn luchtfoto waar het starthok staat, met een ren van ongeveer 362 m (eerder 365). Het hok staat buiten de bocht, in het verlengde van het finishrechte stuk, op ongeveer 50 m
  // voor het midden; de finish lag bij het juryhuisje (aanname), en ligt op Jeroens wens 4 m verder, zodat de ren vanaf hetzelfde hok 366 m is. Jeroen mat 75 m van reling tot reling, dus een straal van 37,5. Zo dicht langs de reling is de weg maar 346 m; met een straal van 40,7 kloppen het hok en de 362 m allebei.
  // Venlo (Herungerberg, van Jeroens luchtfoto, 25-12-2026) is ook een kleine baan: een ronde van ongeveer 311 m langs de reling. Finish bij het juryhutje; op de foto staat een hokje op 341 tot 350 m naast de bocht. Daarom ligt de start daar in de bocht
  // (hoek), en niet in het verlengde van het rechte stuk. De 350 m, de lange afstand en de jaren zijn een schatting.
  // Oss: op de kaart van 1998 staat een ovaal van 178 bij 88 m. Gelezen als de buitenkant is een ronde 412 m, ongeveer even groot als Lelystad, Geldrop, Rijssen en Oude Pekela (zo groot moet hij zijn, vertelde Jeroen). Op een luchtfoto uit 1989 bevestigde Jeroen de plek en de maat (26-12-2026). De finish en het hok van de korte ren zijn daar gekozen.
  // De vorm van Breda is geschat, en ook de afstand in Breda en Oss. Voor internationale banen is de straal minstens 40 m.
  const BANEN = {
    denhaag: { n: 'Den Haag', L: 26, R: 40, f: .81, thuis: 1, foto: 1, grond: 'gras', bos: .6, licht: 'wolk', stad: 1 }, jubbega: { n: 'Jubbega', L: 71.3, R: 43, f: .835, hoek: 1.26, foto: 1, grond: 'gras', bos: .9, licht: 'zon' },
    son: { m: 366, n: 'Son en Breugel', L: 32, R: 40.7, f: .425, thuis: 1, hei: 1, woud: 1, foto: 1, grond: 'gras', bos: 1, licht: 'zon' }, oss: { m: 360, n: 'Oss', L: 90, R: 37, hoek: 1.3, lint: 1, grond: 'gras', bos: .7, licht: 'wolk' },
    breda: { m: 360, n: 'Breda', L: 34, R: 40, f: .18, thuis: 1, grond: 'gras', bos: .9, licht: 'laat' }, lelystad: { n: 'Lelystad', L: 63, R: 47, f: .57, hoek: .99, woud: 1, foto: 1, grond: 'gras', bos: 1.1, licht: 'wolk' },
    pekela: { n: 'Oude Pekela', L: 65, R: 45, f: .8, hoek: 1.04, woud: 1, foto: 1, grond: 'gras', bos: .9, licht: 'grijs' }, geldrop: { lang: 490, n: 'Geldrop', L: 76, R: 44, f: .505, hoek: 1.33, woud: 1, foto: 1, grond: 'gras', bos: 1, licht: 'laat' },
    rijssen: { n: 'Rijssen', L: 76, R: 41.5, f: .757, hoek: 1.35, woud: 1, foto: 1, grond: 'gras', bos: 1.1, licht: 'zon' }, amsterdam: { n: 'Amsterdam', arm: 1, L: 76, R: 42, f: .8, hoek: 1.33, grond: 'gras', bos: .5, licht: 'zon', stad: 1 },
    rotterdam: { lang: 480, n: 'Rotterdam', L: 61.5, R: 46.7, f: .645, hoek: 1.46, foto: 1, grond: 'zand', bos: .8, licht: 'wolk', stad: 1 }, beringen: { m: 345, lang: 480, n: 'Beringen', L: 54, R: 52, f: .237, hoek: 1.34, foto: 1, grond: 'gras', bos: .9, licht: 'laat' },
    versoix: { m: 360, lang: 480, n: 'Versoix', L: 64.4, R: 44.7, f: .673, hoek: 1.55, foto: 1, grond: 'gras', bos: .8, licht: 'zon', berg: 1 }, venlo: { n: 'Venlo', L: 43.9, R: 35.5, f: .35, hoek: .45, thuis: 1, foto: 1, grond: 'gras', bos: .8, licht: 'zon' }
  };
  for (const k in BANEN) BANEN[k].id = k;
  // De baan in Oostenrijk is eruit (Jeroen, 26-12-2026). Alleen de naam blijft, voor uitslagen en bekers in kennels die daar al gerend hebben
  Object.defineProperty(BANEN, 'oostenrijk', { value: { ...BANEN.lelystad, n: 'Oostenrijk', id: 'oostenrijk' } });
  /* klossen in de bocht (Jeroen, 26-12-2026: "bereken waar de klossen (3 of 4 per bocht) moeten staan en hoever het haas voor de honden uitgetrokken moet worden om ze te laten denken dat langs de railing rennen de kortste weg naar het haas is").
     Vier per bocht: met drie loopt de draad ertussenin over de reling. o = meters buiten de reling, zo dicht mogelijk zonder dat de draad onder 1 m van de reling komt; a = hoek van de eerste en de laatste, waar de draad van het rechte stuk (3,5 m) de cirkel raakt; h = halve hoek ertussen.
     ver = zover moet de haas voor zijn, in hele meters: dan raakt de rechte lijn van een hond langs de reling naar de haas de reling niet. In Amsterdam zit de haas aan de reling en blijft het gewoon 15 tot 20 meter */
  const KLOS = new Map(), klos = R => { let m = KLOS.get(R); if (!m) { let o = 2.5, a, h; for (; o < 6.9; o += .01) { a = Math.acos((R + 3.5) / (R + o)); h = (Math.PI - 2 * a) / 6; if ((R + o) * Math.cos(h) >= R + 1) break; } KLOS.set(R, m = { o, a, h, ver: Math.ceil(Math.sqrt((R + o) ** 2 - (R + 1) ** 2)) }); } return m; };
  /* waar de klossen per baan liggen (Jeroen, 26-12-2026: "Verdeel de klossen zo dat ze nooit in de weg liggen bij het rennen"). Eerst de bocht na de finish, dan de bocht voor de finish; per klos de graden vanaf het begin van die bocht (onder 0 of boven 180 = nog op het rechte stuk) en de meters buiten de reling.
     Berekend uit de sporen van honden in 40 rennen per baan en afstand (test spoorkaart.js, zoeken met klosplan): geen klos binnen 45 m recht voor een starthok, minstens 1 m van elk spoor en van de weg naar de zandbak, en de draad blijft overal 1 m van de reling */
  const KLOSPLEK = { rijssen: [[[1, 5.4], [50.5, 5.4], [104.5, 7.2], [159, 5.5]], [[3, 5.6], [53.5, 5.5], [104, 5.5], [154.5, 5.5]]], rotterdam: [[[12.5, 5.8], [62.5, 6.1], [112.5, 5.9], [161, 5.4]], [[11.5, 5.5], [59, 5.6], [107, 5.5], [155, 5.7]]], beringen: [[[29, 5.7], [75, 5.5], [121.5, 5.9], [168.5, 5.9]], [[28.5, 6.6], [79.5, 6.9], [130, 6.3], [181, 7.2]]], versoix: [[[10, 5.5], [59, 5.6], [108.5, 5.8], [157.5, 5.4]], [[25.5, 5.8], [75.5, 5.8], [125.5, 5.7], [178.5, 7.2]]], jubbega: [[[5, 5.5], [55, 5.6], [108.5, 7.2], [162, 5.6]], [[10.5, 5.5], [59.5, 5.6], [109.5, 5.5], [159, 5.5]]], oss: [[[-4.5, 5.3], [49, 5.6], [106.5, 7.2], [163.5, 5.4]], [[3, 5.3], [55, 5.4], [107, 5.5], [160, 5.5]]], lelystad: [[[28.5, 5.5], [77, 5.8], [125.5, 5.5], [172.5, 5.4]], [[27.5, 5.8], [78, 6.4], [129.5, 6.3], [181.5, 6.6]]], pekela: [[[30, 6.5], [80.5, 5.5], [128.5, 5.3], [177, 5.7]], [[22, 5.5], [71, 5.7], [120, 5.6], [169.5, 6.1]]], geldrop: [[[14.5, 6.2], [66, 5.8], [116, 5.6], [165.5, 5.6]], [[6.5, 5.3], [55, 5.6], [104, 5.5], [154, 5.9]]], denhaag: [[[31.5, 4.6], [78, 4.9], [126, 5.3], [175, 5.4]], [[30, 5.5], [81, 5.5], [132, 5.4], [187.5, 7.1]]], son: [[[34, 5.3], [83.5, 5.6], [134, 5.4], [183, 5.4]], [[29, 4.9], [76.5, 5.2], [126.5, 5.5], [181, 7.1]]], breda: [[[33, 5.4], [81.5, 5.5], [132.5, 5.5], [181, 4.6]], [[31, 5.5], [80.5, 5.3], [130.5, 5.5], [186, 7.1]]], venlo: [[[30.5, 4.6], [80.5, 5.4], [134, 5.4], [181, 4.9]], [[31, 5.6], [84, 5.4], [137, 5.3], [194.5, 5.5]]] };
  // m0 = waar de uitloper op de ronde aansluit, sFin = afstand van de finish voor een ren over `af` meter
  const BREED = 7, m0 = b => b.naast ? b.naast.m : (b.thuis ? b.L + Math.PI * b.R : 0) - (b.hoek || 0) * b.R, kort = b => b.m || 350, lang = b => b.lang || 475;
  const sFin = (b, af) => b.kort ? sFin(b.kort, af) : b.L * (1 + (b.f || .85)) + Math.PI * b.R + ((af > 420 ? 1 : 0) + (b.thuis ? 1 : 0)) * 2 * (b.L + Math.PI * b.R);
  // de lange ren op een grote baan: het hok staat in het verlengde van het finishrechte stuk, zoals op de luchtfoto's. aan = hoeveel meter ervoor, zij = hoe ver het naar buiten staat, zodat de honden er in de volgende
  // ronde langs kunnen. Komt het hok op minder dan 14 m uit, dan staat het op de baan zelf en gaat het na de start weg
  /* Vijf banen hebben het lange hok naast de renstrook, zodat het na de start kan blijven staan. De plek en de richting wees Jeroen zelf aan op de kaart (26-12-2026): [z van het midden van het hok, looprichting].
     Amsterdam, Oude Pekela en Oss staan buiten de baan, Jubbega en Rijssen binnen de reling. In Oss koos Jeroen de kant (buiten de baan) en Claude de precieze plek. De honden draaien over INVOEG meter de baan op, en daar is de afrastering open. zij = hoe ver de binnenkant van vak 1 van de reling staat (min = binnen) */
  const NAAST = { amsterdam: [53.23, .1835], pekela: [54.56, .146], jubbega: [39.58, -.093], rijssen: [37.78, -.1435], oss: [48.2, .15] }, INVOEG = 44;
  const naast = b => { const [z, h] = NAAST[b.id], s0 = sFin(b, lang(b)) - lang(b), k = Math.tan(h); return { ...b, kort: b, naast: { s0, k, D: INVOEG, m: s0 + INVOEG, zij: z - b.R - 3.4 * Math.cos(h) - 1.35 * k } }; };
  const LANGS = new Map(), langs = b => { if (b.thuis) return b; let q = LANGS.get(b); if (!q) { const B = b.L + Math.PI * b.R, aan = B - sFin(b, lang(b)) + lang(b); LANGS.set(b, q = NAAST[b.id] ? naast(b) : aan < 14 ? b : { ...b, hoek: 0 /* de hoek hoort bij het hok van de korte ren. Bleef hij staan, dan lag het lange hok dwars over de bocht (gezien door Jeroen in Lelystad, 26-12-2026) */, thuis: 1, kort: b, aan, zij: Math.max(0, Math.sqrt((b.R + BREED) ** 2 - aan * aan) - b.R + .1) }); } return q; };
  /* Europees kampioenschap: eind september (Jeroen, 26-12-2026), telkens de laatste zondag. In 1987 was het op 12 en 13 september (bron: Geschiedenis van de WRV Amsterdam).
     De UICL-plaatsen van 1987 tot en met 1990 zijn echt; het kampioenschap in Lelystad is verzonnen. Per jaar: datum, baan, naam, en de datum in de eerste kalender van het spel */
  const EK_UICL = 'Europees kampioenschap (UICL)', TITEL = { 1987: ['1987-09-13', 'amsterdam', EK_UICL, '1987-09-12'], 1988: ['1988-09-25', 'beringen', EK_UICL, '1988-09-10'], 1989: ['1989-09-24', 'versoix', EK_UICL, '1989-09-09'], 1990: ['1990-09-30', 'beringen', EK_UICL, '1990-09-08'], 1991: ['1991-09-29', 'lelystad', 'Europees kampioenschap', '1991-09-14'], 1992: ['1992-09-27', 'lelystad', 'Europees kampioenschap', '1992-09-12'] };
  /* Seizoen: nationale en internationale wedstrijden, het Nederlands kampioenschap en het Europees kampioenschap. Datums en verdeling zijn verzonnen, behalve de plaats van de titelrennen in 1987-1990.
     Het seizoen loopt van half maart tot eind oktober, met het NK begin september en het EK eind september (Jeroen, 26-12-2026: "Laat het seizoen eerder beginnen en later eindigen met eenzelfde aantal wedstrijden").
     e.o = de datum in de eerste kalender (5 april tot 4 oktober). Aantallen en weer rekenen daarmee, zodat die gelijk bleven, en bij() zet er een oudere kennel mee over
     ev.int = internationaal, ev.titel = kampioenschap (alleen klasse A) */
  // Langebaankampioenschap over ongeveer 475 meter: 1 keer per jaar, rouleert over de grote banen en Geldrop hoorde daarbij (verteld door Jeroen). In Geldrop staat het hok op 490 m.
  // Jubbega, de datum en het aantal honden in 1987 en 1992 komen uit de krant (Delpher). De banen, data en aantallen van 1988 tot en met 1991 zijn verzonnen.
  const LANG = { 1987: ['1987-08-09', 'jubbega', 91], 1988: ['1988-08-07', 'amsterdam', 86], 1989: ['1989-08-06', 'pekela', 88], 1990: ['1990-08-05', 'geldrop', 94], 1991: ['1991-08-11', 'rijssen', 84], 1992: ['1992-08-02', 'jubbega', 80] };
  // Het spel loopt van 1987 tot en met 1991 (Jeroen, 26-12-2026: "Tussen 1987 en 1991. ik was eerder abuis."). 1992 staat er alleen nog in voor kennels die al zo ver waren: die maken hun seizoen af
  const KAL = [], zondag = (d, n = 0) => { const x = dat(d); return x + ((7 - new Date(x).getUTCDay()) % 7 + n) * DAG; }; // de eerste zondag vanaf een datum
  const VOORNK = [175, 154, 140, 119, 105, 84, 63, 49, 35, 14]; // de tien gewone wedstrijden: zoveel dagen voor het NK
  for (let j = 1987; j <= 1992; j++) {
    const rij = ['son', 'oss', 'breda', 'lelystad', 'pekela', 'geldrop', 'rijssen', 'amsterdam', 'beringen', 'jubbega', 'denhaag'].concat(j > 1987 ? ['rotterdam'] : []);
    let o = dat(j + '-04-05'); const nkDag = zondag(j + '-09-02'), v = (j * 3) % rij.length, m = b => kort(BANEN[b]);
    if (j > 1987) KAL.push({ t: zondag(j + '-01-29'), o: dat(j + '-02-08'), winter: 'De baan ligt onder het zeil. Tijd voor conditie, en voor een nest.' });
    for (let i = 0; i < 10; i++) { const b = rij[(i + v) % rij.length]; const laat = j === 1992 && i === 8 ? 7 * DAG : 0; KAL.push({ t: nkDag - VOORNK[i] * DAG + laat, o: o + laat, baan: b, afstand: m(b), ...(b === 'beringen' || i === 3 || i === 8 ? { int: 1 } : {}) }); o += (i === 4 ? 21 : 14) * DAG; }
    KAL.push({ t: dat(LANG[j][0]), o: dat(j < 1992 ? j + '-08-09' : LANG[j][0]), baan: LANG[j][1], afstand: lang(BANEN[LANG[j][1]]), titel: 'Nederlands kampioenschap langebaan', n: LANG[j][2] });
    const nk = [2, 3, 4, 5, 6, 7].map(i => rij[(v + i) % rij.length]).find(b => b !== 'beringen' && !BANEN[b].thuis); KAL.push({ t: nkDag, o: dat(j + '-08-30'), baan: nk, afstand: m(nk), titel: 'Nederlands kampioenschap' });
    const [d, b, n, oud] = TITEL[j]; KAL.push({ t: dat(d), o: dat(oud), baan: b, afstand: m(b), titel: n, int: 1 });
    KAL.push({ t: zondag(j + '-10-25'), o: dat(j + '-10-04'), baan: 'venlo', afstand: m('venlo'), ...(j > 1991 ? { weg: 1 } : {}) }); // het seizoen sluit in Venlo: jaren van Jeroen, datum en afstand zijn een schatting
    if (j < 1992) KAL.push({ t: zondag(j + '-12-10'), o: dat(j + '-11-29'), winter: 'De laatste bekers staan op de kast. De honden liggen bij de kachel.' });
  }
  KAL.sort((a, b) => a.t - b.t);
  // de dagvorm hangt aan de wedstrijddag. Met het nummer uit de eerste kalender bleven Lotjes goede en slechte dagen, en dus haar winst per jaar, gelijk toen de data verschoven
  const OUDEDAG = new Map(KAL.map(e => [e.t, e.o])), dagNr = t => Math.round((OUDEDAG.get(t) ?? t) / DAG);
  const eindDag = j => KAL.map(e => !!e.baan && !e.weg && new Date(e.t).getUTCFullYear() === j).lastIndexOf(true), SLOT = [eindDag(1991), eindDag(1992)];
  const slot = S => SLOT[S.t > KAL[SLOT[0]].t ? 1 : 0], komend = S => KAL.slice(S.i, Math.max(S.i, slot(S)) + 1); // de laatste wedstrijddag van deze kennel, en wat er nog komt
  // verteld door Jeroen; de afstand is niet bekend
  const ECHTRECORD = { pekela: { jaar: 1990, t: 22.76, m: 350 }, oss: { jaar: 1990, t: 23.05 }, amsterdam: { jaar: 1990, t: 22.93 }, son: { jaar: 1990, t: 23.66, m: 366 } }; // baanrecords van Lotje, verteld door Jeroen; m ontbreekt waar hij de afstand niet noemde
  const soortWedstrijd = e => e.titel || (e.int ? 'Internationale wedstrijd' : 'Nationale wedstrijd');
  // honden op een wedstrijddag (verteld door Jeroen): nationaal 60-100, internationaal 80-140, kampioenschappen 150-160.
  // Bij gewone wedstrijden zijn dat in het spel alleen whippets, zodat de starthokken vol zijn (wens van Jeroen). De kranten uit die tijd telden alle rassen samen. Bij een kampioenschap telt het spel ook alle rassen; een kwart loopt in jouw groep
  const GROEPEN = ['reuB', 'teefB', 'reuA', 'teefA', 'reuC', 'teefC'], lot = (e, n) => { const x = Math.sin((e.o || e.t) / DAG * 7.13 + n * 31.7 + 3) * 43758.5453; return x - Math.floor(x); }, inschrijving = new Map();
  // hoeveel honden er per groep starten (Jeroen, 26-12-2026: "in de b-en a klasse lopen meer honden dan in de c-klasse" en "nationale rennen zijn vaak ook wel redelijk gevuld"). Nationaal meestal 80 tot 100 whippets, en een op de drie keer een kleine wedstrijd met 65 tot 70 (Jeroen, 26-12-2026: "1 op de 3", eerder één op de zes).
  // Dan komen er in één klasse zo weinig dat reuen en teven gemengd lopen (verteld door Jeroen); klasse C loopt ook op andere dagen wel eens gemengd. Internationaal zijn een paar groepen in A en B veel groter, met honden uit het buitenland. Eerder nam het spel in elke klasse evenveel honden. De verdeling is verzonnen
  function indeling(e) {
    if (inschrijving.has(e.t)) return inschrijving.get(e.t); const klein = !e.int && lot(e, 4) < .34, u = lot(e, 2), mix = klein ? u < .5 ? 'C' : u < .75 ? 'A' : 'B' : !e.int && lot(e, 1) < .15 ? 'C' : '', G = {};
    GROEPEN.forEach((k, i) => { const kl = k.slice(-1), x = lot(e, 10 + i); if (kl !== mix) G[k] = kl === 'C' ? 9 + Math.floor(x * 2) : klein ? 11 + Math.floor(x * 2) : e.int ? 12 + Math.floor(x * 3) : 14 + Math.floor(x * 4); }); if (mix) G['mix' + mix] = mix === 'C' ? 12 : 16;
    if (e.int) { const l = GROEPEN.filter(k => k.slice(-1) !== 'C'), van = Math.floor(lot(e, 3) * 4), n = Math.floor(lot(e, 0) * 5); for (let i = 0; i < n; i++) G[l[(van + i) % 4]] += 12; }
    if (!e.titel) G.mixV = 8 + Math.floor(lot(e, 30) * 5); // de vrije klasse: 8 tot 12 honden in totaal (Jeroen)
    inschrijving.set(e.t, G); return G;
  }
  const deelnemers = e => e.n || (e.titel ? 150 + Math.floor(lot(e, 0) * 11) : Object.values(indeling(e)).reduce((x, y) => x + y, 0));
  const FEITEN = [
    ['1987-08-15', 'Op 12 en 13 september 1987 waren de UICL-titelrennen in Amsterdam, op de baan Ookmeer.'], ['1987-10-10', "Insulotjes nestzus Hattrick's Insulientje werd in 1987 Nederlands kampioen op 475 meter."],
    ['1988-04-01', 'Rotterdam begon in 1988 met een nieuwe zandbaan.'], ['1989-08-01', 'In 1989 waren de UICL-titelrennen in Versoix, in Zwitserland.'],
    ['1990-02-01', "Op 17 februari 1990 kreeg de echte Hattrick's Insulotje een nest van zes pups."], ['1991-04-01', 'In 1991 ging Amsterdam samenwerken met de Federatie Greyhounds Nederland.'], ['1992-08-20', 'In 1992 was het wereldkampioenschap in Oostenrijk.']
  ].map(([d, x]) => ({ t: dat(d), x }));

  /* ---------- erfelijkheid ---------- */
  const TINT = ['#e8cfa0', '#d6ab6e', '#c48a4c', '#a8622f'], meng = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // dezelfde aanleg geeft nooit twee keer dezelfde hond: hoeveel wit, hoe dicht de stroming en hoe donker het masker is, hangt van het zaad af
  const vlek = (z, n) => { const x = Math.sin((Math.round((z || 0) * 100) + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  function vacht(g, zaad) {
    const K = g.K.includes('K') ? 'K' : g.K.includes('b') ? 'b' : 'y', blauw = g.D[0] === 'd' && g.D[1] === 'd', s = g.S.filter(x => x === 's').length, u = n => vlek(zaad, n);
    const t = clamp((g.tint[0] + g.tint[1]) / 2, 0, .999) * 3, zand0 = meng(TINT[Math.floor(t)], TINT[Math.floor(t) + 1], t % 1), zand = g.vaal ? meng(zand0, '#d6a684', .72) : zand0, zwart = blauw ? '#5a636d' : g.git ? '#0b0a0b' : '#1e1b1b', dicht = .62 + u(1) * .78;
    const v = { basis: K === 'K' ? zwart : blauw ? meng(zand, '#a7a39c', .45) : K === 'b' ? meng(zand, '#9b7046', .1 + .38 * u(2)) : zand, donker: blauw ? '#4c545d' : '#1f1613', gestroomd: K === 'b' ? dicht : 0, wit: s === 2 ? .6 + .32 * u(3) : s === 1 ? .08 + .42 * u(3) : g.git ? 0 : .02, masker: K !== 'K' && s < 2 && (g.M || []).includes('M') ? 1 : K === 'y' && !s ? .44 + .28 * u(4) : .12, zaad, neus: blauw ? '#3d4248' : '#0d0b0b' }; if (g.effen) Object.assign(v, { wit: 0, masker: 0 }); if (g.vaal) Object.assign(v, { wit: .08, masker: .55, oor: .85, droog: .9 }); // zoals Lotjes rivale op de foto van 1990: vaal zand, grijze snuit, donkere oren, witte tenen en een droge, gespierde bouw
    const licht = t < 1 ? 'crème' : t < 2.1 ? 'zandkleurig' : 'rood', kl = K === 'K' ? (blauw ? 'blauw' : g.git ? 'gitzwart' : 'zwart') : K === 'b' ? (blauw ? 'blauw gestroomd' : dicht > 1.18 ? 'donker gestroomd' : dicht < .84 ? 'licht gestroomd' : 'gestroomd') : (blauw ? 'blauwzand' : licht);
    v.naam = s === 2 ? 'wit met ' + kl : s === 1 && v.wit > .4 ? kl + ' bont' : s === 1 ? kl + ' met wit' : kl; return v;
  }
  const plafond = g => { const p = {}; for (const k of EK) p[k] = clamp(.4 * (g[k][0] + g[k][1]) + .2 * Math.max(...g[k]), 5, 99); return p; };
  // aanleg om te storen: de meeste honden erven bijna niets, een enkele veel
  const stoorGen = () => [0, 1].map(() => Math.random() < .1 ? rnd(42, 95) : rnd(0, 16));
  function maakGen(niv, spr = 9, kleur = {}) { const g = {}; for (const k of EK) g[k] = [0, 1].map(() => clamp(niv + gauss() * spr, 10, 99)); g.stoor = stoorGen(); g.K = kleur.K || [kies('KKbyyyy'), kies('byyyyy')]; g.D = kleur.D || [kies('DDDd'), kies('DDd')]; g.S = kleur.S || [kies('SSs'), kies('Sss')]; g.tint = kleur.tint || [rnd(), rnd()]; return g; }
  // superaanleg (wens van Jeroen, 25-12-2026): af en toe is een pup of een jonge hond die te koop is uitzonderlijk goed aangelegd voor één eigenschap. Dat zit in de aanleg zelf, dus zijn pups erven er een deel van, en de blijvende buff die erbij past hoort er altijd bij. Hoe hoog is verzonnen. Sinds 26-12-2026 twee keer zo vaak (Jeroen): ongeveer 1 op de 3 nesten en 1 op de 10 honden te koop
  const SUPER = { pup: .08, koop: .1, aanleg: [96, 99], grens: 94, buff: { start: 'kanon', top: 'raket', duur: 'diesel', bocht: 'rails', inzicht: 'kijker', hart: 'haasgek', sterk: 'ijzer' } }, superVan = h => { const p = plafond(h.gen); return EK.filter(e => p[e] >= SUPER.grens); };
  const maakSuper = (gen, kans) => { if (Math.random() >= kans) return 0; gen[kies(Object.keys(SUPER.buff))] = [rnd(...SUPER.aanleg), rnd(...SUPER.aanleg)]; return 1; };
  // aard (wens van Jeroen, 25-12-2026): naast gemiddelde honden zijn er pups en honden te koop met een uitgesproken talent of een echte zwakke plek, en laatbloeiers: veel aanleg, maar zwak als jonge hond. Talent en zwakte zitten in de aanleg en zijn dus deels erfelijk. Honden die er al waren, veranderen niet. Kansen en maten zijn verzonnen
  const AARD = { uit: .26, laat: .22, /* twee keer zo vaak: wens van Jeroen, 26-12-2026 */ erf: .32, op: [13, 21], neer: [15, 27], hoog: 93, laag: 14, later: [11, 18], meer: [5, 9], jong: .19, zie: .75, loos: .06 };
  /* Uitschieters (wens van Jeroen, 26-12-2026: maak sterke en zwakke punten af en toe iets extremer, en daarna: iets minder extreem mag): ongeveer 1 op de 10 nieuwe honden is in één eigenschap bijna top en in een andere juist zwak.
     Zo'n hond krijgt een bijnaam op de hondenkaart. Tegenstanders kunnen het ook zijn, naar de maat van hun klasse. Lotje, Tineke, Mads en honden die er al waren, veranderen niet. Bijnamen, kansen en maten zijn verzonnen */
  const UITSCHIETER = { kans: .1, op: [86, 94], neer: [30, 42], traag: [41, 50] /* een trage start kost zoveel, dat iets minder zwak al genoeg is */, erft: [80, 50], typen: {
    raket: { op: 'top', neer: 'bocht', n: 'De Raket', x: 'Vliegt op het rechte stuk, en soms ook uit de bocht.' },
    kanon: { op: 'start', neer: 'duur', n: 'Het Kanon', x: 'Ligt meteen op kop en moet dan hopen dat de finish snel komt.' },
    professor: { op: 'inzicht', neer: 'start', n: 'De Professor', x: 'Komt vaak als laatste weg en vindt daarna elk gat.' },
    bulldozer: { op: 'sterk', neer: 'inzicht', n: 'De Bulldozer', x: 'Niet opzij te krijgen, maar loopt zich vaak vast.' },
    dromer: { op: 'top', neer: 'hart', n: 'De Dromer', x: 'Supersnel, tot er iets leukers te zien is.' },
    marathon: { op: 'duur', neer: 'start', n: 'De Marathonloper', x: 'Begint rustig en is aan het eind nog fris.' },
    schaatser: { op: 'bocht', neer: 'sterk', n: 'De Kunstschaatser', x: 'Danst door de bocht, maar één duw en het is gedaan.' },
    vechter: { op: 'fel', neer: 'duur', n: 'De Straatvechter', x: 'Geeft kop aan kop niets toe, zolang de adem het volhoudt.' },
    magneet: { op: 'hart', neer: 'fel', n: 'De Magneet', x: 'Zit vast aan de haas, maar gaat voor niemand vechten.' } } };
  const maakType = gen => { const k = kies(Object.keys(UITSCHIETER.typen)), T = UITSCHIETER.typen[k]; gen[T.op] = [0, 1].map(() => rnd(...UITSCHIETER.op)); gen[T.neer] = [0, 1].map(() => rnd(...UITSCHIETER[T.neer === 'start' ? 'traag' : 'neer'])); return { aard: 'uit', type: k }; };
  // een pup van een uitschieter erft een deel; lijkt hij er genoeg op, dan krijgt hij dezelfde bijnaam
  const erfType = (gen, ...ouders) => { const p = plafond(gen), k = ouders.map(o => o.type).find(k => k && p[UITSCHIETER.typen[k].op] >= UITSCHIETER.erft[0] && p[UITSCHIETER.typen[k].neer] <= UITSCHIETER.erft[1]); return k ? { aard: 'uit', type: k } : null; };
  function geefAard(gen, ouderLaat, magLaat = 1) {
    if (Math.random() < UITSCHIETER.kans) return maakType(gen);
    const r = Math.random(), L = magLaat ? ouderLaat ? AARD.erf : AARD.laat : 0, zet = (e, d) => { gen[e] = gen[e].map(v => d > 0 ? Math.max(v, Math.min(AARD.hoog, v + d)) : Math.min(v, Math.max(AARD.laag, v + d))); };
    if (r < L) { for (const e of EK) if (e !== 'fel') zet(e, rnd(...AARD.meer)); return { aard: 'laat', laat: rnd(...AARD.later) }; }
    if (r > L + AARD.uit) return {};
    const [t, z] = kies([[1, 1], [1, 1], [1, 1], [1, 1], [2, 1], [2, 1], [1, 2], [1, 2], [1, 0], [0, 1]]), l = schud(EK.filter(e => e !== 'fel')); for (let i = 0; i < t + z; i++) zet(l[i], i < t ? rnd(...AARD.op) : -rnd(...AARD.neer)); return { aard: 'uit' };
  }
  // wat de fokker of de verkoper denkt te zien. Een laatbloeier lijkt minder dan hij is, en de hint klopt niet altijd
  const kijkOog = (h, ruis) => { const p = plafond(h.gen); return Object.fromEntries(EK.map(e => [e, p[e] >= SUPER.grens ? 5 : clamp(Math.round((p[e] - (h.laat ? 11 : 0) + gauss() * ruis) / 20 * 2) / 2, .5, 5)])); }, geefHint = h => { if (Math.random() < (h.laat ? AARD.zie : h.aard ? 0 : AARD.loos)) h.hint = 1; };
  // M = het zwarte masker, zoals Lotje het heeft op de foto van Ookmeer (1990). Eén M is genoeg, en ze geeft hem aan ongeveer de helft van haar pups. Dat erven is zo gekozen, niet verteld
  function kruis(a, b) { const g = { M: [kies(a.M || ['m', 'm']), kies(b.M || ['m', 'm'])] }; for (const k of [...EK, 'K', 'D', 'S', 'tint']) g[k] = [kies(a[k]), kies(b[k])]; for (const k of EK) g[k] = g[k].map(v => clamp(v + gauss() * 3.2, 5, 99)); g.stoor = [kies(a.stoor), kies(b.stoor)].map(v => clamp(v + gauss() * 3, 0, 99)); g.tint = g.tint.map(v => clamp(v + gauss() * .13, 0, 1)); return g; }
  // een nest is bijna nooit eenkleurig: zijn er bij deze ouders meer kleuren mogelijk, dan liggen er minstens drie (bij vier pups of meer) in de werpkist
  const soort = g => vacht(g, 0).naam.replace(/(licht|donker) gestroomd/, 'gestroomd').replace(/ bont$/, ' met wit');
  function kleurNest(l, va, mo) {
    const kan = new Set([...Array(160)].map(() => soort(kruis(va, mo)))), doel = Math.min(3, kan.size, l.length); let n = 0;
    while (new Set(l.map(h => soort(h.gen))).size < doel && n++ < 600) { const tel = {}; l.forEach(h => { const k = soort(h.gen); tel[k] = (tel[k] || 0) + 1; }); const meest = Object.keys(tel).sort((a, b) => tel[b] - tel[a])[0], h = kies(l.filter(x => soort(x.gen) === meest)), q = kruis(va, mo); for (const k of ['K', 'D', 'S', 'tint']) h.gen[k] = q[k]; }
    return l;
  }
  // andere honden dan Insulotje worden geschat naar hoogte en bouw
  // Lotje, verteld door Jeroen: een van de snelsten, sterk vergeleken met andere teven, hele goede start, uithouding en koersinzicht, in de laatste bocht minder strak langs de reling (ruim). De cijfers zelf zijn verzonnen
  const LOTJEPERK = ['kanon', 'diesel', 'kijker', 'zandbak']; // verteld door Jeroen: start, uithoudingsvermogen, een goede race-indeling op 475 meter (dan spaart ze eerst), koersinzicht en uitwaaieren
  // Lotje loopt met dezelfde regels en dezelfde som als elke andere hond, zonder extra snelheid (wens van Jeroen, 25-12-2026). Haar eigenschappen zijn zo gekozen dat ze gemiddeld ongeveer 53% van haar rennen won. Met de cijfers die Jeroen op 26-12-2026 koos is dat ongeveer 55%, en dat mag zo blijven ("ja"). Op 26-12-2026 opnieuw geijkt, toen haasvastheid, felheid en koersinzicht zwaarder gingen tellen
  const LOTJE = { start: [84, 79], top: [83, 78], duur: [82, 77], bocht: [72, 67], inzicht: [79, 74], hart: [84, 79], fel: [67, 62], sterk: [81, 76] }, LOTJEMAAT = 17; /* maat 15: tabel die Jeroen zelf invulde, 26-12-2026, ook voor Tineke (RIVALE). Lotje start 82, top 80, uithouding 79, bochten 68, inzicht 82, haasvast 87, felheid 65, kracht 79 (daarna overal 2 minder, uithouding 1, start 0). Laatste stap: top 81, uithouding 80, bochten 70, inzicht 77, haasvast 82. Eerder: maat 14 (Jeroen, 26-12-2026: "lotjes bochten mogen iets beter ten koste van koersinzichten in mindere mate felheid"): bochten 64 naar 69, koersinzicht 84 naar 80, felheid 69 naar 67. Eerder: besluit van Jeroen, 26-12-2026: haasvastheid 83 op de kaart, uithouding 1 punt eraf, felheid 1 punt erbij. Later die dag: start 84, bochten 64, haasvastheid 84, kracht 79. Topsnelheid 85 gaf 75% winst, daarom koos hij eerst weer 76 en daarna start 82 met topsnelheid 78 (maat 13) */
  // haar bochten (wens van Jeroen, 25-12-2026): de bocht is haar zwakke punt en dus haar laagste cijfer. Ze loopt de laatste bocht strakker dan eerst, maar niet super, en waaiert daarna nog wel uit, minder ver en minder opvallend.
  // lijn = haar plek in de laatste bocht (was 1,82 m), uit = hoe hard ze naar buiten zakt, kans = hoe vaak ze uitwaaiert, ver en max = hoe ver (was 1,5 en 4,4 m). Alle maten zijn verzonnen
  const RUIM = { lijn: 1.4, uit: [.05, .09], kans: .65, ver: .85, max: 3.2 };
  // schofthoogte (verteld door Jeroen): teven 46-51 cm, reuen 47-52 cm. maat 1 = 48,73 cm. Insulotje was 48,5 cm (Jeroen, 24-12-2026), en haar ideale gewicht was 11,8 kg (Jeroen, 26-12-2026)
  // de hoogte is normaal verdeeld (wens van Jeroen, 26-12-2026): de meeste honden zitten rond het midden, ongeveer 95 op de 100 binnen zijn gewone maten, en heel soms wordt een reu 46 of 53 cm en een teef 45 of 52 cm. Pups lijken op hun ouders
  const CM = 48.73, HOOG = { teef: [45, 52], reu: [46, 53] }, SPREID = 1.25, midden = s => (HOOG[s][0] + HOOG[s][1]) / 2, cm = h => (h.maat || 1) * CM;
  /* De vrije klasse, buiten klasse (wens van Jeroen, 26-12-2026): "De maximaal toegestane schofthoogte is bij teven 50 cm, en bij reuen 51 cm." Wie groter wordt, loopt niet mee om de echte prijzen, maar in een eigen groep van 8 tot 12 honden
     met alleen een serie en een finale. Gemeten wordt op een halve centimeter, bij een hond van 12 maanden: dan is hij uitgegroeid. In het spel is dat klasse V */
  const GRENS = { teef: 50, reu: 51 }, maatHalf = h => Math.round(cm(h) * 2) / 2, teGroot = h => maatHalf(h) > GRENS[h.sekse || 'reu'];
  const kiesMaat = (sekse, ouders) => { const [a, b] = HOOG[sekse], erft = ouders ? ouders.reduce((q, o) => q + cm(o) - midden(o.sekse || 'reu'), 0) / ouders.length * .75 : 0; let x, n = 0; do x = midden(sekse) + erft + gauss() * SPREID * (ouders ? .85 : 1); while ((x < a || x > b) && n++ < 50); return clamp(x, a, b) / CM; };
  // bouw: -1 fragiel, 0 gemiddeld, +1 gespierd. Erft over, en een geboren sprinter is vaak wat gespierder
  const kiesBouw = (gen, ouders) => { const m = e => (gen[e][0] + gen[e][1]) / 2, aanleg = (m('start') - m('duur')) / 60 * .7 + (gen.sterk ? (m('sterk') - (m('start') + m('duur') + m('top')) / 3) / 45 : 0); return clamp(ouders ? (ouders[0].bouw + ouders[1].bouw) / 2 * .8 + aanleg * .2 + gauss() * .28 : aanleg * .5 + gauss() * .45, -1, 1); };
  // vorm voor het 3D-model: [gespierd, borstdiepte, opgetrokken buik, hals en kop]. Conditie en gewicht tellen mee
  const lijf = h => { const z = Math.sin((h.zaad || 0) * 12.9) , y = Math.sin((h.zaad || 0) * 7.7 + 1), b = h.bouw || 0, vet = clamp(over(h) * 8, -.6, .8), fit = h.k ? clamp((h.k.top + h.k.start - 100) / 160 + (h.echt ? 0 : ((h.k.sterk ?? 55) - 55) / 180), -.4, .4) : 0; return h.pupM ? [0, 0, 0, 0] : [clamp(b * .9 + fit + vet * .2 + (h.echt ? .85 : 0) /* Lotje was droog gespierd (Jeroen, 26-12-2026) */, -1, 1.35), clamp(.25 * b + .55 * z + vet * .5, -1, 1), clamp(-.35 * b + .5 * y - vet + (h.echt ? .45 : 0), -1, 1), clamp((h.sekse === 'reu' ? .55 : -.25) + .35 * b, -1, 1)]; };
  const ideaal = h => h.echt ? 11.8 : 13 * Math.pow((h.maat || 1) / .985, 2.7) * (1 + .055 * (h.bouw || 0)), over = h => (h.kg || ideaal(h)) / ideaal(h) - 1;
  let teller = 1;
  /* ---------- buffs en nerfs (wens van Jeroen): blijvende horen bij de hond en zijn deels erfelijk, tijdelijke verdienen of krijgen ze onderweg. Alle maten zijn verzonnen.
     mom = zo veel keer vaker die meevaller of tegenvaller, v = snelheid in m/s, trek = moe van het trekken, bles = blessures, herstel = uitrusten, kg = aankomen */
  const PERKS = {
    kanon: { n: 'Kanonstart', goed: 1, uit: 'start', x: 'heeft veel vaker een superstart', mom: { superstart: 2.4, slechtestart: .4, tevroeg: .7 } },
    rails: { n: 'Op rails', goed: 1, uit: 'bocht', x: 'loopt veel vaker een superbocht', mom: { superbocht: 2.4, wijdebocht: .3 } },
    diesel: { n: 'Dieselmotor', goed: 1, uit: 'duur', x: 'heeft veel vaker een eindboost', mom: { eindboost: 2.4, pijpleeg: .3 } },
    raket: { n: 'Raket', goed: 1, uit: 'top', x: 'krijgt op het rechte stuk vaker vleugels', mom: { vleugels: 2.4 } },
    haasgek: { n: 'Haasgek', goed: 1, uit: 'hart', x: 'laat zich nooit afleiden', mom: { afgeleid: 0 }, v: .02 },
    kijker: { n: 'Wedstrijdinzicht', goed: 1, uit: 'inzicht', x: 'ziet gaten op tijd en deelt de ren goed in', mom: { misstap: 0 }, v: .02 },
    koel: { n: 'Stalen zenuwen', goed: 1, x: 'trekt zelden aan de riem en mist zelden de start', mom: { slechtestart: .5, tevroeg: .3 }, trek: .2 },
    ijzer: { n: 'IJzersterk', goed: 1, x: 'raakt zelden geblesseerd en rust sneller uit', bles: .35, herstel: 1.25 },
    slaapkop: { n: 'Slaapkop', uit: 'start', x: 'mist vaker de start', mom: { slechtestart: 2.8, superstart: .3, tevroeg: .3 } },
    wijd: { n: 'Bochtenvrees', uit: 'bocht', x: 'vliegt vaker uit de bocht', mom: { wijdebocht: 2.8, superbocht: .3 } },
    tankje: { n: 'Kleine tank', uit: 'duur', x: 'heeft vaker de pijp leeg', mom: { pijpleeg: 2.4, eindboost: .3 } },
    dromer: { n: 'Rondkijker', uit: 'hart', x: 'is vaker afgeleid', mom: { afgeleid: 3 } },
    zenuw: { n: 'Zenuwpees', x: 'trekt vaker lang aan de riem bij het inlopen en wil vaker te vroeg weg', trek: 2, mom: { tevroeg: 1.9 } },
    glas: { n: 'Glazen spieren', x: 'raakt vaker geblesseerd', bles: 2 },
    snoeper: { n: 'Snoeperd', x: 'komt sneller aan', kg: .3 },
    zandbak: { n: 'Naar de zandbak!', neutraal: 1, x: 'waaiert bij het uitkomen van de bocht vaak uit naar rechts' }
  };
  const TIJDELIJK = {
    vertrouwen: { n: 'Zelfvertrouwen', goed: 1, d: 28, x: 'na een gewonnen finale, iets sneller', v: .035, weg: 'deuk' },
    duinbenen: { n: 'Duinbenen', goed: 1, d: 28, x: 'na goed baltrainen, vaker een superstart', mom: { superstart: 1.8 } },
    longen: { n: 'Grote longen', goed: 1, d: 28, x: 'na goed fietsen, vaker een eindboost', mom: { eindboost: 1.8, pijpleeg: .5 } },
    bochtvast: { n: 'Vast in de bocht', goed: 1, d: 28, x: 'na goed bochten lopen, vaker een superbocht', mom: { superbocht: 1.8, wijdebocht: .5 } },
    gatzoeker: { n: 'Gatenzoeker', goed: 1, d: 28, x: 'na goed koersen in de groep, laat zich niet afleiden en maakt minder fouten', mom: { afgeleid: .3, wijdebocht: .7 }, v: .008 },
    haasdol: { n: 'Dol op de haas', goed: 1, d: 28, x: 'na goed trekken aan de sok, niet af te leiden', mom: { afgeleid: 0 }, v: .015 },
    los: { n: 'Lekker los', goed: 1, d: 14, x: 'na rust en massage, minder kans op blessures', mom: { slechtestart: .6 }, bles: .5, weg: 'stram' },
    tank: { n: 'Volle tank', goed: 1, d: 14, x: 'door extra rijst en pasta, minder snel leeg', mom: { eindboost: 1.3, pijpleeg: .5 } },
    stijf: { n: 'Stijve poten', d: 1, x: 'niet goed uitgelopen, vandaag langzamer', v: -.035, mom: { slechtestart: 1.6 } },
    stram: { n: 'Stramme spieren', d: 14, x: 'niet uitgelopen, iets langzamer', v: -.045, mom: { slechtestart: 1.6 }, weg: 'los' },
    deuk: { n: 'Deuk in het zelfvertrouwen', d: 14, x: 'gestoord door een ander, iets voorzichtiger', v: -.03, weg: 'vertrouwen' },
    herstel: { n: 'Net hersteld', d: 21, x: 'komt terug van een blessure, nog niet op volle kracht', v: -.045 }
  };
  // aanleg geeft de kans: een goede starter heeft vaker Kanonstart. Ouders geven hun blijvende eigenschappen in ruim een derde van de gevallen door
  function kiesPerks(gen, ouders = []) {
    const l = superVan({ gen }).map(e => SUPER.buff[e]).filter(Boolean).slice(0, 2), tegen = (a, b) => a !== b && PERKS[a].uit && PERKS[a].uit === PERKS[b].uit, erf = new Set(ouders.flatMap(o => o || []));
    for (const k of Object.keys(PERKS).sort(() => Math.random() - .5)) { const P = PERKS[k]; if (P.neutraal || l.includes(k) || l.some(q => tegen(q, k)) || l.filter(q => !!PERKS[q].goed === !!P.goed).length > 1) continue; const g = P.uit ? (gen[P.uit][0] + gen[P.uit][1]) / 2 : 50, kans = !P.uit ? .07 : P.goed ? clamp((g - 52) * .008, .015, .3) : clamp((58 - g) * .007, .01, .22); if (Math.random() < (erf.has(k) ? .36 + kans : kans)) l.push(k); }
    return l;
  }
  const krijgt = (h, k, t) => { const P = TIJDELIJK[k]; h.tijd = (h.tijd || []).filter(q => q.k !== k && q.k !== P.weg && q.tot > t); h.tijd.push({ k, tot: t + P.d * DAG }); };
  // alles wat nu op een hond werkt, blijvend en tijdelijk, met hoeveel dagen het nog duurt
  const buffs = (h, t) => [...(h.perks || []).map(k => ({ k, ...PERKS[k], vast: 1 })), ...(h.tijd || []).filter(q => q.tot > t).map(q => ({ k: q.k, ...TIJDELIJK[q.k], dagen: Math.ceil((q.tot - t) / DAG) }))];
  const maal = (h, t, wat) => buffs(h, t).reduce((a, b) => a * (b[wat] ?? 1), 1), plus = (h, t, wat) => buffs(h, t).reduce((a, b) => a + (b[wat] || 0), 0);
  function hond(o) {
    const id = o.id || 'h' + Date.now().toString(36) + (teller++), p = plafond(o.gen), z = o.zaad ?? 10 + rnd(10) /* tot 26-12-2026 was dit 0 tot 10. Vanaf 10 kan een bonte hond de platen uit Jeroens patroon krijgen (hond3d.js); honden die er al waren, houden zo hun vlekken */, maat = o.maat ?? kiesMaat(o.sekse), bouw = o.bouw ?? kiesBouw(o.gen);
    return { id, naam: o.naam, sekse: o.sekse, geb: o.geb, gen: o.gen, zaad: z, vader: o.vader || null, moeder: o.moeder || null, pid: o.pid || [], k: Object.fromEntries(EK.map(e => [e, p[e] * (o.klaar ?? .58)])), vorm: o.vorm ?? 60, moe: 0, blessure: 0, klasse: o.klasse || 'B', boek: [], uitslagen: [], leer: { lijn: { binnen: [0, 0], midden: [0, 0], buiten: [0, 0] }, tempo: { voluit: [0, 0], sparen: [0, 0] }, n: 0 }, training: 'mix', karakter: o.karakter || kies(['Dromer', 'Lefgozer', 'Slimmerik', 'Goedzak', 'Druktemaker', 'Stille kracht']), maat, bouw, kg: o.kg || ideaal({ maat, bouw }) * rnd(.98, 1.04), voeding: 'brok', sociaal: 0, stoorde: 0, echt: o.echt || 0, ...(o.ruim ? { ruim: 1 } : {}), ...(o.regen != null ? { regen: o.regen } : {}), ...(o.aard ? { aard: o.aard } : {}), ...(o.type ? { type: o.type } : {}), ...(o.laat ? { laat: o.laat } : {}), perks: o.perks || kiesPerks(o.gen, o.ouderperks) };
  }
  const maanden = (h, t) => (t - h.geb) / DAG / 30.44, leeftijd = (h, t) => { const m = Math.floor(maanden(h, t)); return m < 24 ? `${m} maanden` : `${Math.floor(m / 12)} jaar`; };
  // vroegrijp of laatrijp, in maanden (min = vroeg). Vast per hond, komt voor de helft van de lijn (duur tegenover start). Verzonnen maten
  const rijpType = h => h.echt || h.vast ? 0 : clamp(Math.sin((h.zaad || 0) * 5.3 + 2) * 3.4 + ((h.gen.duur[0] + h.gen.duur[1]) - (h.gen.start[0] + h.gen.start[1])) * .03, -4, 5) + (h.laat || 0);
  // hoe de leeftijd meetelt, per eigenschap: start en topsnelheid zijn er vroeg en slijten het eerst, uithouding komt later en blijft langer, inzicht slijt niet
  const TOPJAREN = { start: [22, 54, .0046], top: [23, 56, .0044], duur: [31, 66, .0036], bocht: [26, 62, .0034], inzicht: [20, 200, 0], hart: [18, 70, .002], fel: [18, 60, .003], sterk: [26, 66, .003] };
  // Lotje in 1991 (verteld door Jeroen, 26-12-2026: "1991 was een minder jaar voor lotje, minder dan in 1987", daarna: "was nog slechter jaar, ging daarna met pensioen"). In de winter van 1990 op 1991 (van.. tot, leeftijd in maanden) levert ze `af` in; haar inzicht en haasvastheid blijven. Hoeveel is verzonnen
  const LOTJE91 = { van: 71, tot: 75.3, af: .1 };
  const leeftijdFactor = (h, t, e) => (h.echt && e !== 'inzicht' && e !== 'hart' ? 1 - LOTJE91.af * clamp((maanden(h, t) - LOTJE91.van) / (LOTJE91.tot - LOTJE91.van), 0, 1) : 1) * jaarFactor(h, t, e);
  const jaarFactor = (h, t, e) => { const m = maanden(h, t), [a, b, w] = TOPJAREN[e], v = a + rijpType(h), slijt = b + (h.echt || h.vast ? 16 : rijpType(h)); return m < v ? 1 - (e === 'duur' ? .1 : .055) * clamp((v - m) / 12, 0, 1.2) - (h.laat ? AARD.jong * (e === 'inzicht' || e === 'hart' ? .5 : 1) * clamp((v - m) / h.laat, 0, 1) : 0) : m <= slijt ? 1 : Math.max(.7, 1 - (m - slijt) * w); };
  const ontwikkeling = (h, t) => { const m = maanden(h, t), r = rijpType(h), top = 24 + r; if (h.laat && m < top) return m < 14 ? 'Loopt achter bij leeftijdsgenoten' : `Een laatbloeier: nu nog zwak, maar groeit door tot ongeveer ${leeftijd({ geb: 0 }, Math.round(top / 6) * 6 * 30.44 * DAG + DAG)}`; return m < top ? (m < 15 ? 'Nog een puber' : 'Volop in de groei') + (r < -1.5 ? ', vroegrijp' : r > 1.5 ? ', laatrijp' : '') : m <= 56 + (h.echt || h.vast ? 16 : r) ? 'In de beste jaren' : 'Een veteraan: de snelheid neemt af, het inzicht blijft'; };
  // loopsheid (verteld door Jeroen): dan niet racen, daarna ongeveer 3 weken minder snel. Duur (3 weken) en tussenpozen (6 tot 8 maanden) zijn gangbare waarden, de data zijn verzonnen
  const LOOPS = 21, NALOOPS = 21, cyclus = h => h.lc = h.lc || { t0: h.geb + rnd(9, 13) * 30.44 * DAG, c: rnd(185, 235) };
  const loops = (h, t) => { if (h.sekse !== 'teef' || h.pupM || h.drachtig || !h.geb) return { fase: '' }; const { t0, c } = cyclus(h), d = (t - t0) / DAG; if (d < 0) return { fase: '', volgt: t0 }; const f = d % c; return f < LOOPS ? { fase: 'loops', tot: t + (LOOPS - f) * DAG } : f < LOOPS + NALOOPS ? { fase: 'na', tot: t + (LOOPS + NALOOPS - f) * DAG, rem: 1 - .12 * (1 - .6 * (f - LOOPS) / NALOOPS) } : { fase: '', volgt: t + (c - f) * DAG }; };
  // elk nest kost een teef iets, en elk nest meer dan het vorige (wens van Jeroen, 25-12-2026). Koersinzicht en haasvastheid blijven gelijk. Het zakt met 1, 3, 6, 10 keer `deel`; de maat is geijkt op Lotje: zonder nest wint ze gemiddeld 53% van haar rennen en na drie nesten 33% (verteld door Jeroen)
  const NEST = { deel: .01, vast: ['inzicht', 'hart'], max: .3 }, nestVal = n => Math.min(NEST.max, NEST.deel * n * (n + 1) / 2), nestF = (h, e, n = h.nesten || 0) => n && !NEST.vast.includes(e) ? 1 - nestVal(n) : 1, kanNu = (h, e) => h.k[e] * nestF(h, e);
  const kracht = (h, t) => { const f = (.93 + .07 * h.vorm / 100) * (1 - h.moe * .0009), o = over(h), zwaar = 1 - Math.max(0, o - .025) * 1.1, mager = (1 - Math.max(0, -o - .035) * 1.7) * (loops(h, t).rem || 1); return Object.fromEntries(EK.map(e => [e, h.k[e] * nestF(h, e) * f * leeftijdFactor(h, t, e) * (e === 'start' || e === 'top' || e === 'duur' ? zwaar * mager : e === 'sterk' ? mager : 1)])); };
  // storen: aanleg en felheid duwen omhoog, haasvastheid en ervaring in de groep omlaag. 0 = nooit, 1 = bijna altijd
  const neiging = h => h.echt ? 0 : clamp((h.gen.stoor[0] + h.gen.stoor[1]) / 200 * (.55 + .0085 * h.k.fel) * clamp(1.35 - .0095 * h.k.hart, .3, 1.3) * (1 - .55 * (h.sociaal || 0)), 0, 1);
  const GEW = { start: .16, top: .29, duur: .16, bocht: .12, inzicht: .08, hart: .08, fel: .06, sterk: .05 }, totaal = k => EK.reduce((a, e) => a + k[e] * GEW[e], 0);

  // jonge honden groeien vanzelf naar hun aanleg toe, ook zonder veel training: ruim de helft als pup, 83% met 15 maanden, 90% met 2 jaar. De rest is training
  const RIJP = [[4, .5], [15, .83], [24, .9]], rijpheid = m => { if (m <= 4) return .5; for (let i = 1; i < 3; i++) if (m < RIJP[i][0]) { const [a, x] = RIJP[i - 1], [b, y] = RIJP[i]; return x + (y - x) * (m - a) / (b - a); } return .9; };
  /* Lotje begint onder haar top. Jeroen, 26-12-2026: "in 1987 was lotje minder aan potentieel dan nu in de game staat", "Ze was geboren in 1984 en begon pas relatief laat met rennen", en daarna de winst per jaar zonder nesten: 1987 42%, 1988 53%, 1989 57%, 1990 59%.
     Haar snelheid heeft ze dus al, de ervaring nog niet: koersinzicht, start en bochten komen er per jaar bij. Per regel: leeftijd in maanden (april 1987, 1988, 1989, 1990), wat er van alles afgaat, en wat er van start en bocht nog extra afgaat (koersinzicht anderhalf keer zo veel).
     De maten zijn geijkt op die percentages. Alleen in een nieuwe kennel (h.groeit); een Lotje die al verder was, houdt wat ze kan */
  /* Kleiner sinds 26-12-2026 (Jeroen: "maak lotjes progressie door de jaren heen kleiner. ze was al snel in 1987"): in 1987 ging er .14 af, nu .05 */
  const LOTJEGROEI = [[27.5, -.004, .05], [39.5, -.003, .01], [51.5, .024, .002], [63.5, -.001, 0]], LAAT = { start: .3, bocht: 1, inzicht: 1.5 };
  const groeiDeel = (h, t, e) => { if (!h.groeit) return 1; const m = maanden(h, t), G = LOTJEGROEI; let i = 1; while (i < G.length - 1 && m > G[i][0]) i++; const a = G[i - 1], b = G[i], u = clamp((m - a[0]) / (b[0] - a[0]), 0, 1); return 1 - (a[1] + (b[1] - a[1]) * u) - (LAAT[e] || 0) * (a[2] + (b[2] - a[2]) * u); };
  // waar de training nu naartoe kan werken
  const doel = (h, t) => { const p = plafond(h.gen); return h.groeit ? Object.fromEntries(EK.map(e => [e, p[e] * groeiDeel(h, t, e)])) : p; };
  const rijp = (h, t) => { if (!h.k || !h.geb) return; const p = doel(h, t), q = rijpheid(maanden(h, t) - (maanden(h, t) > 8 ? rijpType(h) * .7 - (h.laat || 0) * .3 : 0)); for (const e of EK) h.k[e] = Math.max(h.k[e], p[e] * q); };

  /* ---------- training ---------- */
  const TRAINING = { // e: wat het traint, moe: hoe zwaar het is, eet: hoeveel het verbrandt, w: vanaf hoeveel maanden je zelf mee kunt spelen
    mix: { n: 'Afwisselend', x: 'Van alles een beetje.', e: { start: .5, top: .5, duur: .5, bocht: .5, inzicht: .5, hart: .3, fel: .3, sterk: .5 }, moe: 9, eet: 2 },
    fiets: { n: 'Fietsen met de hond', x: 'Voor uithouding.', e: { duur: 1.65, hart: .15 }, moe: 13, eet: 2.7, w: 5 },
    bal: { n: 'Tennisbal in de Drunense Duinen', x: 'Voor startsnelheid.', e: { start: 1.65, top: .75, sterk: .3 }, moe: 15, eet: 2.5, w: 5 },
    sok: { n: 'Trekken aan een sok', x: 'Voor haasvastheid, felheid en kracht. Goed voor een spannende eindsprint.', e: { hart: 1.4, fel: 1.4, sterk: 1.4 }, moe: 7, eet: 1.7, w: 5 },
    bocht: { n: 'Bochten lopen', x: 'Voor de korte, lastige binnenbocht.', e: { bocht: 1.6, inzicht: .3, top: .3 }, moe: 11, eet: 2, w: 8 },
    samen: { n: 'Koersen in de groep', x: 'Leert kijken, kiezen en van anderen afblijven.', e: { inzicht: 1.5, bocht: .3, start: .2 }, moe: 11, eet: 2.2, w: 12 },
    rust: { n: 'Rust en massage', x: 'Moe? Dan is dit beter dan trainen.', e: {}, moe: -45, eet: 1 }
  };
  const VOEDING = { // e: hoeveel beter training aanslaat, kcal: tegenover wat de training verbrandt
    // plus en min staan op het kaartje. geld = guldens per hond per wedstrijd (Jeroen zei ja op dit voorstel, 26-12-2026): zo blijft brok een echte keuze
    brok: { n: 'Gewone brok', plus: 'Van alles genoeg', min: 'Niets groeit extra snel', e: {}, a: 1, kcal: 2 },
    vlees: { n: 'Vers vlees en pens', geld: 5, plus: 'Start, topsnelheid en kracht groeien 35% sneller', min: 'De rest groeit 8% langzamer', e: { start: 1.35, top: 1.35, fel: 1.15, sterk: 1.35 }, a: .92, kcal: 2.2 },
    pasta: { n: 'Extra rijst en pasta', plus: 'Uithouding groeit 45% sneller', min: 'Maakt zwaarder, en de rest groeit 5% langzamer', e: { duur: 1.45 }, a: .95, kcal: 3.7 },
    soep: { n: 'Kippenbouillon met ei', plus: 'Herstelt sneller en komt beter in vorm', min: 'Training slaat 15% minder aan', e: {}, a: .85, kcal: 2, moe: -14, vorm: 3 },
    klein: { n: 'Kleine portie', plus: 'Een te zware hond valt af', min: 'Training slaat 25% minder aan', e: {}, a: .75, kcal: .4 }
  };
  // zelf trainen door de ogen van de hond: een goede score maakt de gekozen training tot 60% beter. Slecht spelen kost niets.
  // bij de tennisbal telt elke worp de zandheuvel op nog eens tot 20% extra mee, voor hooguit twee worpen
  const speelWinst = h => .6 * ((h.spel || {})[h.training] || 0) + (h.training === 'bal' ? .2 * Math.min(2, h.heuvel || 0) : 0);
  /* Meer oefeningen meenemen naar de wedstrijd (Jeroen, 26-12-2026: "waarom kan ik niet meer dan 1 oefenresultaat meenemen naar de wedstrijd?", en over de gekozen training: "zonder extra vermoeidheid"). De gekozen training telt helemaal mee en kost niets extra.
     Daarnaast tellen de beste `max` andere oefeningen die je zelf speelde voor de helft: 100 punten is een halve training, 50 punten een kwart. Elke extra kost `moe` van de vermoeidheid van een hele training. De maten zijn verzonnen */
  const EXTRA = { max: 2, deel: .5, moe: .35 };
  const extras = h => Object.entries(h.spel || {}).filter(([w, sc]) => w !== h.training && sc >= .05 && TRAINING[w]).sort((a, b) => b[1] - a[1]).map(([w, score], i) => ({ w, score, mee: i < EXTRA.max, deel: EXTRA.deel * score, moe: TRAINING[w].moe * EXTRA.moe }));
  function train(h, dagen, t, mee = 1) { const bij_ = extras(h).filter(x => x.mee).map(x => ({ ...x, zin: globalThis.Leven?.zinIn(h, x.w) ?? 1 })), extra = (1 + speelWinst(h)) * mee * (globalThis.Leven?.zinIn(h) ?? 1), zelf = (h.spel || {})[h.training]; if (maanden(h, t) >= 5 && !(h.blessure > 0)) globalThis.Leven?.sleur(h, Math.min(3.2, dagen / 14), zelf); h.spel = null; h.heuvel = 0;
    if (h.rondjes && h.training === 'samen') h.rondjes--; // verwerkt de tijd tussen twee kalenderdagen
    const m = maanden(h, t), f = Math.min(3.2, dagen / 14), T = TRAINING[h.training] || TRAINING.mix, E = VOEDING[h.voeding] || VOEDING.brok, p = doel(h, t), win = {};
    h.moe = clamp(h.moe - 26 * f * maal(h, t, 'herstel'), 0, 100); if (h.training === 'rust') krijgt(h, 'los', t); if (h.voeding === 'pasta') krijgt(h, 'tank', t); if (h.blessure > 0) { h.blessure = Math.max(0, h.blessure - dagen * maal(h, t, 'herstel')); if (!h.blessure) krijgt(h, 'herstel', t); h.moe = 0; h.vorm = clamp(h.vorm - 6 * f, 20, 100); return win; }
    rijp(h, t); if (m < 5) return win; h.kg = ideaal(h) * clamp(1 + over(h) + .0095 * (E.kcal + plus(h, t, 'kg') - T.eet) * Math.min(f, 1.7) * rnd(.8, 1.2), .87, 1.16);
    const jong = m < 15 ? .7 : 1, stram = h.moe > 55 ? .4 : 1;
    for (const e in T.e) { const w = Math.max(0, p[e] - h.k[e]) * .085 * T.e[e] * (E.e[e] || E.a) * f * jong * stram * extra * rnd(.75, 1.25); h.k[e] += w; if (w > .25) win[e] = w; }
    for (const x of bij_) { const X = TRAINING[x.w]; for (const e in X.e) { const w = Math.max(0, p[e] - h.k[e]) * .085 * X.e[e] * (E.e[e] || E.a) * f * jong * stram * x.deel * mee * x.zin * rnd(.75, 1.25); h.k[e] += w; if (w > .25) win[e] = (win[e] || 0) + w; } h.moe = clamp(h.moe + x.moe * Math.min(f, 1.5), 0, 100); }
    if (h.training === 'samen') h.sociaal = clamp((h.sociaal || 0) + .14 * f, 0, 1); h.moe = clamp(h.moe + (T.moe + (E.moe || 0)) * Math.min(f, 1.5), 0, 100); h.vorm = clamp(h.vorm + (E.vorm || 0) * f + (h.training === 'rust' ? 2 : 7 * stram) * f, 0, 100);
    if (h.moe > 70 && Math.random() < .3 * maal(h, t, 'bles')) { h.blessure = 21; win.blessure = 1; } return win;
  }
  function haasTraining(h, kwal, t) { const p = t ? doel(h, t) : plafond(h.gen), w = {}; for (const [e, x] of [['hart', .2], ['top', .09], ['bocht', .09], ['inzicht', .08]]) { const d = Math.max(0, p[e] - h.k[e]) * x * kwal; h.k[e] += d; w[e] = d; } h.vorm = clamp(h.vorm + 10 * kwal, 0, 100); h.moe = clamp(h.moe + 10, 0, 100); return w; }

  /* ---------- fokken ---------- */
  // geld = dekgeld in guldens (wens van Jeroen, 26-12-2026: "sommige reuen zijn beter, maar daarbij kost een dekking veel geld"); de bedragen zijn verzonnen. Zonder bedrag is een dekking gratis, zodat je altijd kunt fokken
  const REUEN = [
    { id: 'd1', naam: 'Bliksem van de Polderdijk', geld: 230, gen: { start: [82, 70], top: [66, 72], duur: [44, 50], bocht: [55, 60], inzicht: [50, 48], hart: [62, 66], fel: [72, 66], sterk: [66, 58], stoor: [30, 12], K: ['b', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [.85, .35] }, x: 'Weg uit de kist als een kurk uit een fles.' },
    { id: 'd2', naam: 'Meneer Janssen', geld: 200, gen: { start: [52, 58], top: [67, 70], duur: [88, 82], bocht: [71, 66], inzicht: [70, 76], hart: [70, 66], fel: [48, 56], sterk: [50, 56], stoor: [4, 6], K: ['y', 'y'], D: ['D', 'd'], S: ['s', 's'], tint: [.2, .4] }, x: 'Komt altijd nog. Vooral op 475 meter.' },
    { id: 'd3', naam: 'Nachttrein naar Luik', geld: 250, gen: { start: [54, 52], top: [90, 84], duur: [58, 54], bocht: [52, 56], inzicht: [46, 52], hart: [74, 70], fel: [62, 58], sterk: [76, 70], stoor: [80, 24], K: ['K', 'b'], D: ['D', 'd'], S: ['S', 's'], tint: [.3, .7] }, x: 'Komt rustig op gang, maar is op het rechte stuk onhoudbaar. Bemoeit zich graag met zijn buurman.' },
    { id: 'd4', naam: 'Blauwe Maandag', geld: 280, roem: 25, gen: { start: [74, 78], top: [80, 78], duur: [70, 66], bocht: [82, 78], inzicht: [72, 66], hart: [72, 76], fel: [64, 60], sterk: [66, 62], stoor: [10, 14], K: ['K', 'y'], D: ['d', 'd'], S: ['S', 's'], tint: [.3, .6] }, x: 'Loopt de bochten alsof hij op rails staat.' },
    { id: 'd5', naam: 'Kapitein Stormwind', geld: 500, roem: 60, gen: { start: [80, 86], top: [90, 82], duur: [78, 82], bocht: [74, 78], inzicht: [80, 76], hart: [88, 84], fel: [88, 80], sterk: [82, 86], stoor: [56, 8], K: ['b', 'y'], D: ['D', 'd'], S: ['s', 's'], tint: [.6, 1] }, x: 'De meest gevraagde dekreu van de renbaan. Fel, soms te fel.' },
    { id: 'd6', naam: 'Oud Goud', geld: 500, roem: 110, gen: { start: [88, 84], top: [92, 90], duur: [88, 90], bocht: [88, 82], inzicht: [90, 86], hart: [92, 90], fel: [80, 82], sterk: [84, 78], stoor: [6, 4], K: ['y', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [.6, .5] }, x: 'Zijn baas laat hem alleen bij teven van naam.' },
    { id: 'd7', naam: "Professor Pluis", geld: 205, maat: 48.5 / CM, bouw: -0.3, gen: { start: [58, 62], top: [66, 70], duur: [62, 66], bocht: [72, 75], inzicht: [90, 85], hart: [70, 74], fel: [44, 50], sterk: [46, 52], stoor: [2, 4], K: ['y', 'y'], D: ['d', 'D'], S: ['S', 's'], tint: [0.45, 0.3] }, x: "Denkt een bocht vooruit. Vergeet soms zijn eten." },
    { id: 'd8', naam: "Zakhorloge", geld: 215, maat: 47.2 / CM, bouw: -0.7, gen: { start: [70, 74], top: [62, 64], duur: [60, 58], bocht: [87, 83], inzicht: [64, 60], hart: [66, 62], fel: [58, 60], sterk: [38, 44], stoor: [8, 14], K: ['b', 'y'], D: ['D', 'D'], S: ['s', 's'], tint: [0.55, 0.6] }, x: "Klein, licht en altijd op tijd. Draait om een kist heen." },
    { id: 'd9', naam: "Trouwe Hendrik", geld: 210, maat: 49.4 / CM, bouw: 0.1, gen: { start: [62, 59], top: [69, 67], duur: [70, 74], bocht: [61, 63], inzicht: [62, 66], hart: [92, 88], fel: [60, 54], sterk: [66, 70], stoor: [0, 2], K: ['K', 'y'], D: ['D', 'D'], S: ['S', 's'], tint: [0.4, 0.5] }, x: "Laat de haas geen moment los. Geen pup van hem kijkt opzij." },
    { id: 'd10', naam: "Beer van de Brug", geld: 240, maat: 51.6 / CM, bouw: 0.85, gen: { start: [74, 68], top: [76, 70], duur: [48, 52], bocht: [46, 50], inzicht: [52, 50], hart: [64, 68], fel: [76, 70], sterk: [92, 88], stoor: [38, 20], K: ['b', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [0.95, 0.45] }, x: "Schouders als een kast. De eerste honderd meter zijn van hem." },
    { id: 'd11', naam: "Jantje Doorsnee", geld: 210, maat: 49 / CM, bouw: 0, gen: { start: [66, 67], top: [67, 66], duur: [66, 64], bocht: [66, 67], inzicht: [64, 66], hart: [67, 66], fel: [63, 62], sterk: [66, 64], stoor: [10, 6], K: ['y', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [0.45, 0.02] }, x: "Nergens de beste, nergens slecht. Zijn pups vallen zelden tegen." },
    { id: 'd12', naam: "Regen in Ieper", geld: 260, regen: .9, roem: 10, maat: 50.2 / CM, bouw: -0.2, gen: { start: [64, 68], top: [71, 75], duur: [86, 81], bocht: [68, 70], inzicht: [70, 68], hart: [74, 72], fel: [62, 66], sterk: [58, 62], stoor: [12, 8], K: ['K', 'b'], D: ['d', 'D'], S: ['S', 's'], tint: [0.75, 0.2] }, x: "Hoe natter het gras, hoe liever hij loopt." },
    { id: 'd13', naam: "Zilveren Dirk", geld: 270, roem: 18, maat: 48.8 / CM, bouw: 0.3, gen: { start: [80, 76], top: [72, 74], duur: [62, 66], bocht: [74, 76], inzicht: [66, 68], hart: [72, 70], fel: [70, 72], sterk: [70, 66], stoor: [16, 20], K: ['b', 'y'], D: ['d', 'd'], S: ['S', 's'], tint: [0.35, 0.45] }, x: "Blauw gestroomd en vlug uit de kist. Weet dat hij mooi is." },
    { id: 'd14', naam: "Graaf van Gisteren", geld: 290, roem: 40, maat: 51 / CM, bouw: -0.4, gen: { start: [70, 74], top: [82, 80], duur: [80, 76], bocht: [72, 70], inzicht: [82, 78], hart: [78, 80], fel: [66, 62], sterk: [58, 62], stoor: [6, 10], K: ['y', 'y'], D: ['D', 'd'], S: ['s', 's'], tint: [0.35, 0.95] }, x: "Lange benen, lange adem. Begint rustig en komt dan voorbij." },
    { id: 'd15', naam: "Donderslag", geld: 300, roem: 50, maat: 51.8 / CM, bouw: 0.9, gen: { start: [90, 86], top: [86, 82], duur: [62, 66], bocht: [68, 64], inzicht: [66, 70], hart: [80, 76], fel: [90, 86], sterk: [94, 88], stoor: [62, 30], K: ['K', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [0.2, 0.75] }, x: "Je hoort hem eerder dan je hem ziet. Houd hem weg bij de buurman." },
    { id: 'd16', naam: "Stille Willem", geld: 500, roem: 85, maat: 49.8 / CM, bouw: 0.2, gen: { start: [82, 78], top: [86, 88], duur: [84, 86], bocht: [90, 86], inzicht: [92, 88], hart: [86, 84], fel: [70, 68], sterk: [76, 80], stoor: [2, 4], K: ['y', 'b'], D: ['D', 'd'], S: ['S', 's'], tint: [0.3, 0.5] }, x: "Blaft nooit, wint meestal. Loopt zijn eigen lijn en die klopt." }
  ];
  { const M = { d1: [48.6, .5], d2: [50.4, -.4], d3: [51.4, .6], d4: [48.2, -.1], d5: [50.8, .6], d6: [50, .2] }; for (const r of REUEN) if (M[r.id]) { r.maat = M[r.id][0] / CM; r.bouw = M[r.id][1]; } REUEN.sort((a, b) => (a.roem || 0) - (b.roem || 0)); }
  // reuen die je op de baan bent tegengekomen, mag je ook vragen. Hoe hoger de klasse, hoe meer aanzien je nodig hebt
  const VRAAG = { C: 0, B: 8, A: 35 }, baanReuen = S => 'ABC'.split('').flatMap(kl => ((S.riv || {})['reu' + kl] || []).filter(h => h.gezien).sort((a, b) => totaal(b.k) - totaal(a.k)).slice(0, 4).map(h => ({ id: h.id, naam: h.naam, sekse: 'reu', gen: h.gen, zaad: h.zaad, maat: h.maat, bouw: h.bouw, pid: [], nr: h.nr, nw: h.nw, roem: h.roem ?? VRAAG[kl], baan: kl, x: h.x || `Tegengekomen op de baan, klasse ${kl}.` })));
  // wat een nest kost, in guldens (Jeroen, 26-12-2026: "alle dekreuen kosten geld 200 tot 300 gulden. Topreuen kosten 500 gulden"): vast bij de bekende dekreuen, naar kwaliteit bij reuen van de baan. Welke reu hoeveel kost, is verzonnen
  // ook een nest van je eigen reu kost geld (Jeroen: "nee kost geld. Eerst geld verdienen met Lotje"); hoeveel is verzonnen
  const DEKGELD = { van: 200, tot: 300, top: 500, vanaf: 81, eigen: 100 }, dekgeld = r => { if (r.geld) return r.geld; if (!r.baan) return DEKGELD.eigen; if (r.id === 'mads') return DEKGELD.top; const p = plafond(r.gen), q = EK.reduce((a, e) => a + p[e] * WG[e], 0) / WGSOM; return q >= DEKGELD.vanaf ? DEKGELD.top : DEKGELD.van + Math.round((DEKGELD.tot - DEKGELD.van) * clamp((q - 62) / 16, 0, 1) / 5) * 5; };
  const NAMEN = ['Pippa', 'Doris', 'Saartje', 'Flits', 'Zus', 'Bikkel', 'Tinus', 'Mazzel', 'Roetsj', 'Fien', 'Wervel', 'Kobus', 'Noor', 'Schicht', 'Vlinder', 'Joris', 'Puck', 'Sproet', 'Zilver', 'Drieka', 'Guus', 'Vonk', 'Wolkje', 'Sientje', 'Banjer', 'Kiek', 'Tureluur', 'Zefier'], VROUW = new Set(['Pippa', 'Doris', 'Saartje', 'Zus', 'Fien', 'Noor', 'Drieka', 'Sientje', 'Kiek']), MAN = new Set(['Tinus', 'Kobus', 'Joris', 'Guus']), past = sekse => n => !(sekse === 'reu' ? VROUW : MAN).has(n); // geen reu die Sientje heet
  // de vaste dekreuen kregen hun blijvende eigenschappen naar hun aanleg
  const DEKPERK = { d1: ['kanon', 'tankje'], d2: ['diesel'], d3: ['raket'], d4: ['rails'] }, perksVan = o => o.perks || DEKPERK[o.id] || [];
  function nest(vader, moeder, t, namen = []) { const ou = [vader, moeder].map((o, i) => ({ sekse: i ? 'teef' : 'reu', maat: o.maat || (i ? 48.5 : 49.5) / CM, bouw: o.bouw ?? kiesBouw(o.gen) })), n = 4 + Math.floor(rnd(4)), l = [], vrij = NAMEN.filter(x => !namen.includes(x)); for (let i = 0; i < n; i++) { const sx = i === 0 ? 'teef' : i === 1 ? 'reu' : kies(['teef', 'reu']), mag = vrij.filter(past(sx)), naam = mag.length ? kies(mag) : 'Pup ' + (i + 1); if (mag.length) vrij.splice(vrij.indexOf(naam), 1); const gen = kruis(vader.gen, moeder.gen); if (l.filter(p => superVan(p).length).length < 2) maakSuper(gen, SUPER.pup); const A = superVan({ gen }).length ? {} : erfType(gen, vader, moeder) || geefAard(gen, vader.laat || moeder.laat, l.filter(p => p.laat).length < 2), h = hond({ ...A, regen: natNest(vader, moeder), naam, sekse: sx, geb: t, gen, vader: vader.naam, moeder: moeder.naam, ouderperks: [perksVan(vader), perksVan(moeder)], pid: [vader.id, moeder.id], klaar: .5, vorm: 50, maat: kiesMaat(sx, ou), bouw: kiesBouw(vader.gen, ou) }); h.ruw = clamp((h.gen.stoor[0] + h.gen.stoor[1]) / 2 + gauss() * 9, 0, 99); h.oog = kijkOog(h, 7); geefHint(h); const q = maakGeheim(gen, [vader, moeder]); if (q) h.geheim = q; if (Math.random() < (q ? GEHEIM.hint : GEHEIM.vals)) h.praat = { x: kies(PRAAT.nest), n: 1 }; l.push(h); } return kleurNest(l, vader.gen, moeder.gen); }
  /* ---------- verborgen supertalent (wens van Jeroen, 26-12-2026): "1 op de 25 pups hebben nog een verborgen supertalent (eventueel ook boven op de al aangekondigde)" ----------
     Je ziet het niet aan de sterren en ook niet aan de gele balk. Soms valt er iemand iets op, en soms is dat loos. Het komt eruit bij het trainen of in een ren, en uiterlijk op de vierde wedstrijddag. De rest van de regels is verzonnen.
     h.geheim = { e: eigenschap, w: de echte aanleg, n: wedstrijddagen }, h.talent = ontdekt, h.praat = wat er gezegd wordt */
  const GEHEIM = { goed: 1, pup: .04, erft: .25, hint: .5, vals: .02, praat: .16, loos: .0015, week: .005, ronde: [.08, .12, .2, .4], dagen: 4, v: 1.045, duur: 2.6, n: 'Verborgen supertalent' };
  const PRAAT = {
    nest: ['De buurman keek vandaag wel heel lang naar deze pup.', 'De dierenarts werd even stil toen deze pup voorbij rende.', 'De melkboer noemt deze pup nu al de kampioen. Dat zegt hij wel vaker.', 'Het buurmeisje wil alleen deze pup vasthouden. Waarom weet ze niet.'],
    erf: ['De buurman stond een kwartier bij het hek naar {n} te kijken. Hij zei niets.', '{n} deed vandaag iets op het erf wat niemand kan uitleggen. Daarna ging {n} gewoon slapen.', 'De oude man van de broodjeskraam knikte naar {n}. Hij knikt nooit.', 'De postbode vroeg wat {n} moet kosten. Zomaar, zei hij.', 'De haasbediener wilde weten hoe {n} heet. Hij schreef het op zijn hand.']
  };
  const maakGeheim = (gen, ouders) => { const p = plafond(gen), erf = ouders.map(o => o.geheim).find(q => q && p[q.e] < SUPER.grens && Math.random() < GEHEIM.erft); if (!erf && Math.random() >= GEHEIM.pup) return null; const vrij = Object.keys(SUPER.buff).filter(e => p[e] < 85); return erf || vrij.length ? { e: erf ? erf.e : kies(vrij), w: [rnd(...SUPER.aanleg), rnd(...SUPER.aanleg)], n: 0 } : null; };
  // het talent komt eruit: vanaf nu telt de echte aanleg, met de blijvende buff die erbij hoort
  function ontdek(S, h, hoe, ev, r) { const { e, w } = h.geheim, buff = SUPER.buff[e], was = totaal(h.k), van = Math.round(plafond(h.gen)[e]); rating(h); h.gen[e] = [...w]; if (h.oog) h.oog[e] = 5; rijp(h, S.t); h.elo = Math.round(h.elo + (totaal(h.k) - was) * 9); if (!h.perks.includes(buff)) h.perks = [...h.perks.filter(k => !(PERKS[k].uit && PERKS[k].uit === PERKS[buff].uit)), buff]; h.talent = { e, t: S.t, hoe, van, naar: Math.round(plafond(h.gen)[e]), ...(ev ? { b: ev.baan, r } : {}) }; delete h.geheim; delete h.praat; S.feest = h.id; return e; }
  // komt het er in deze ren uit? Hoe later op de dag, hoe spannender en hoe groter de kans
  const ontdekNu = (S, h, r) => { const q = h.geheim; if (!q || h.pensioen || !S.honden.includes(h)) return 0; return Math.random() < (q.n + (q.dag === S.t ? 0 : 1) >= GEHEIM.dagen ? 1 : GEHEIM.ronde[r] || GEHEIM.ronde[0]) ? q : 0; };
  // tussen de wedstrijden: praatjes over jonge honden, soms ook over een gewone hond, en soms een ontdekking bij het trainen
  function geheimen(S, h, dg) { const m = maanden(h, S.t), l = [], w = dg / 7; if (h.pensioen || h.echt || h.talent) return l; if (h.geheim && m >= 12 && !(h.blessure > 0) && Math.random() < 1 - Math.pow(1 - Math.min(.9, GEHEIM.week * ((TRAINING[h.training].e || {})[h.geheim.e] ? 3 : 1)), w)) { const e = ontdek(S, h, 'training'); return [`${h.naam} verraste iedereen bij het trainen. Er blijkt een supertalent in te zitten: ${EIG[e].toLowerCase()}.`]; } if (m > 2 && m < 26 && (h.praat?.n || 0) < 2 && Math.random() < 1 - Math.pow(1 - (h.geheim ? GEHEIM.praat / 2.5 : GEHEIM.loos), w)) { const x = kies(PRAAT.erf).replaceAll('{n}', h.naam); h.praat = { x, n: (h.praat?.n || 0) + 1 }; l.push(x); } else if (!h.geheim && h.praat && m > 22) delete h.praat; /* er kwam niets uit */ return l; }
  // een pup met groot talent die je weggaf, loopt later bij een ander: spijt
  /* pups verkopen en dekken voor andere kennels (Jeroen, 26-12-2026): "Honden uit het nest verkopen levert 350 gulden per pup op. Met kosten eraf blijft er 50 gulden winst per pup over" en
     "Eigen topreuen kunnen gevraagd worden om te dekken. dat kan geld opleveren (max 500 gulden)". De kansen en de kennels die vragen, zijn verzonnen */
  const PUP = { prijs: 350, kosten: 300 }, AANVRAAG = { kans: .08, extra: .1, rust: 28 };
  // hoe gewild is een eigen reu? 0 = nog niet, daarna van .01 tot 1: gewonnen finales in klasse A en titels tellen
  const gewild = h => { if (h.sekse !== 'reu') return 0; const w = h.uitslagen.filter(u => u.r === 3 && u.p === 1 && !u.dis && !u.val && (u.kl === 'A' || u.ti)), t = w.filter(u => u.ti).length; return w.length < 2 && !t ? 0 : clamp(.05 * (w.length - 1) + .22 * t, .01, 1); };
  function vraagDek(S) {
    delete S.aanvraag; for (const h of schud(S.honden.filter(h => gewild(h) && maanden(h, S.t) >= 15 && !(h.blessure > 0) && S.t - (h.dekteT || 0) > AANVRAAG.rust * DAG))) { const g = gewild(h); if (Math.random() > AANVRAAG.kans + AANVRAAG.extra * g) continue;
      const teef = kies(NAMEN.filter(x => past('teef')(x) && !S.honden.some(q => q.naam === x))), van = kies(KENNELS); S.aanvraag = { h: h.id, teef, van, geld: Math.round((DEKGELD.van + (DEKGELD.top - DEKGELD.van) * g) / 25) * 25 }; return [`Kennel ${van} wil ${h.naam} als dekreu voor teef ${teef}. Ja of nee?`]; }
    return [];
  }
  function dekUit(S, ja) {
    const a = S.aanvraag, h = a && S.honden.find(x => x.id === a.h); delete S.aanvraag; if (!h || !ja) return null; S.kas += a.geld; h.dekte = [(h.dekte?.[0] || 0) + 1, (h.dekte?.[1] || 0) + a.geld]; h.dekteT = S.t; h.moe = clamp(h.moe + 6, 0, 100);
    const m = hond({ naam: a.teef, sekse: 'teef', geb: S.t - 1200 * DAG, gen: maakGen(clamp(66 + gauss() * 6, 52, 80), 8), klaar: .8 }), p = nest(h, m, S.t + 63 * DAG, S.honden.map(x => x.naam)).sort((x, y) => totaal(plafond(y.gen)) - totaal(plafond(x.gen)))[0]; p.baas = a.van; p.vanReu = h.naam; (S.weg = S.weg || []).push(p); return a; // de beste pup kom je later tegen op de baan
  }
  // wie niet blijft, wordt verkocht. Pups met een talent kom je later op de baan tegen
  function verkoop(S, l) { wegGeven(S, l); const w = l.length * (PUP.prijs - PUP.kosten); S.kas += w; return w; }
  function wegGeven(S, l) { for (const h of l) if (h.geheim || superVan(h).length) (S.weg = S.weg || []).push(h); }
  function terugUitNest(S) { const n = [], V = S.riv; for (const h of (S.weg || []).filter(h => maanden(h, S.t) >= 16.5)) { const geheim = h.geheim, e = geheim ? geheim.e : superVan(h)[0], kl = teGroot(h) ? 'V' : 'B', key = h.sekse + kl; if (geheim) { h.gen[e] = [...geheim.w]; delete h.geheim; } delete h.praat; delete h.hou; h.klasse = kl; h.terug = 1; h.vorm = 80; const p = plafond(h.gen); for (const x of EK) h.k[x] = Math.max(h.k[x], p[x] * .9); h.baas = h.baas || kies(KENNELS); rating(h); const l = V[key] = V[key] || [], i = l.findIndex(x => !x.vast && !x.terug && !x.gezien); if (i >= 0) l.splice(i, 1); l.push(h);
      n.push(h.vanReu ? `${h.naam} van kennel ${h.baas} loopt voortaan mee in ${kl === 'V' ? 'de vrije klasse' : 'klasse B'}. De vader is jouw ${h.vanReu}. Kijk maar naar de kop.` : geheim ? `Ken je ${h.naam} nog, uit het nest van ${h.moeder}? Je verkocht ${h.sekse === 'teef' ? 'haar' : 'hem'} aan kennel ${h.baas}, en daar ontdekten ze een supertalent: ${EIG[e].toLowerCase()}. ${h.sekse === 'teef' ? 'Ze' : 'Hij'} loopt nu mee in ${kl === 'V' ? 'de vrije klasse' : 'klasse B'}.` : `${h.naam}, uit het nest van ${h.moeder}, loopt nu voor kennel ${h.baas} in ${kl === 'V' ? 'de vrije klasse' : 'klasse B'}. Je weet nog wel: de pup met de superaanleg.`); }
    if (S.weg) { S.weg = S.weg.filter(h => maanden(h, S.t) < 16.5); if (!S.weg.length) delete S.weg; } return n; }
  const verwant = (a, b) => a.id === b.id || a.pid.includes(b.id) || b.pid.includes(a.id) || a.pid.some(x => b.pid.includes(x));
  function kanDekken(h, t) { const m = maanden(h, t); if (h.sekse !== 'teef') return 'Alleen een teef kan een nest krijgen.'; if (m < 20) return 'Ze is nog te jong voor een nest.'; if (m > 100) return 'Ze is te oud voor een nest.'; if (h.drachtig) return 'Ze is al drachtig.'; if (h.laatsteNest && t - h.laatsteNest < 300 * DAG) return 'Ze heeft pas een nest gehad en krijgt nu rust.'; return ''; }

  /* ---------- tegenstanders: verzonnen honden die door het spel heen terugkomen ---------- */
  const R1 = ['Snelle', 'Zwarte', 'Dolle', 'Stille', 'Gouden', 'Wilde', 'Kleine', 'Rappe', 'Brave', 'Losse', 'Lange', 'Vrolijke'], RT = ['Mina', 'Babette', 'Trijntje', 'Colette', 'Mathilde', 'Rosa', 'Lola', 'Gerda', 'Josefien', 'Bertha', 'Carmen', 'Odette'], RR = ['Sjaak', 'Marcel', 'Willem', 'Gaston', 'Bertus', 'Fons', 'Karel', 'Rocco', 'Jules', 'Harm', 'Teun', 'Armand'], R2 = ['van het Klaverveld', 'van de Zandkuil', 'uit de Peelhoek', 'van de Witte Reling', 'van het Haventje', 'uit het Kempenland', 'van de Lange Loop', 'van de Molenwiek', 'uit Klein Brabant', 'van de Vennen'];
  const NIV = { C: 40, B: 51, A: 66, V: 52, T: 73 };
  // Mads el Kabal (wens van Jeroen, 25-12-2026): gitzwarte reu, kampioen in klasse A, iets beter dan Lotje en met aanleg om te storen. Zijn cijfers, maat en geboortedatum zijn verzonnen. komt = op hoeveel van de wedstrijden hij er is; op een kampioenschap altijd
  const MADS = { start: [76.6, 71.6], top: [76.6, 72.6], duur: [76.6, 72.6], bocht: [75.6, 71.6], inzicht: [76.6, 72.6], hart: [79.6, 75.6], fel: [79.6, 75.6], sterk: [81.6, 77.6], stoor: [40, 24], K: ['K', 'K'], D: ['D', 'D'], S: ['S', 'S'], tint: [.3, .4], git: 1 }, MADSKOMT = .8;
  const madsHond = () => Object.assign(hond({ id: 'mads', naam: 'Mads el Kabal', sekse: 'reu', geb: dat('1985-07-20'), zaad: 6.6, klasse: 'A', klaar: .97, vorm: 85, maat: 50 / CM, bouw: .3, karakter: 'Lefgozer', perks: ['raket'], gen: JSON.parse(JSON.stringify(MADS)) }), { vast: 1, mv: 2, roem: 45, x: 'Gitzwarte kampioen uit klasse A. Razendsnel, maar bemoeit zich soms met zijn buurman.' });
  // Lotjes rivale (wens van Jeroen, 25-12-2026), naar een echte teef die hij kende. Verteld door Jeroen: ongeveer net zo goed als Lotje, ging heel hard en was sterk, mindere start en soms niet zo slim aan het rennen.
  // Op 26-12-2026 vertelde hij erbij: groot (50 cm) en sterk, maar niet zo slim en haasvast als Lotje, en ze start minder goed.
  // De naam is voorlopig en verzonnen. Ook de cijfers en geboortedatum zijn verzonnen; op 26-12-2026 koos Jeroen start 70, kracht 85, topsnelheid 85, felheid 66, uithouding 82, bochten 71, koersinzicht 72 en haasvastheid 68. eigenwijs = in welk deel van haar rennen ze niet om een ander heen wil, komt = op hoeveel wedstrijden ze er is
  const RIVALE = { start: [75, 70], top: [84, 79], duur: [82, 77], bocht: [76, 71], inzicht: [74, 69], hart: [80, 75], fel: [76, 71], sterk: [85, 80], stoor: [3, 5], K: ['y', 'y'], D: ['D', 'D'], S: ['S', 's'], tint: [.42, .46], vaal: 1 }, RIVALEKOMT = .6, RIVALEDOM = .35;
  const RIVALEVANAF = dat('1989-01-01'); // Jeroen, 26-12-2026: "Tineke rende in 1987 nog niet, pas in 1989"
  const rivale = () => Object.assign(hond({ id: 'rivale', naam: 'Tineke', sekse: 'teef', geb: dat('1987-02-01') /* 1987 verteld door Jeroen (26-12-2026), dag en maand verzonnen */, zaad: 6.4, klasse: 'A', klaar: .97, vorm: 85, maat: 50 / CM, bouw: .6, karakter: 'Druktemaker', perks: ['raket', 'ijzer', 'slaapkop'], gen: JSON.parse(JSON.stringify(RIVALE)) }), { vast: 1, eigenwijs: RIVALEDOM, komt: RIVALEKOMT, rv: 11 });
  // buitenlandse honden: namen en kennels zijn overduidelijk verzonnen
  const LANDEN = {
    B: { t: ['Mieke', 'Godelieve', 'Marleen'], r: ['Jef', 'Staf', 'Lowie'], k: ['van de Frituur', 'van de Vlaamse Regen', 'uit het Koersdorp'] }, D: { t: ['Herta', 'Lotte', 'Uschi'], r: ['Blitz', 'Anton', 'Fritz'], k: ['vom Blauen Fahrrad', 'vom Sonntagskuchen', 'von der Langen Leitung'] },
    F: { t: ['Mireille', 'Babou', 'Fanfare'], r: ['Marcel', 'Gaspard', 'Biscuit'], k: ['du Fromage Volant', 'de la Grande Vitesse', 'du Dernier Croissant'] }, CH: { t: ['Heidi', 'Vreni', 'Nelly'], r: ['Urs', 'Beat', 'Reto'], k: ['vom Käsefondue', 'du Lac Tranquille', 'vom Kuckucksberg'] },
    GB: { t: ['Daisy', 'Mabel', 'Peggy'], r: ['Alfie', 'Winston', 'Dash'], k: ['of Rainy Tuesday', 'of Afternoon Tea', 'of the Second Bus'] }, A: { t: ['Resi', 'Sissi', 'Mitzi'], r: ['Poldi', 'Xaver', 'Franzl'], k: ['vom Apfelstrudel', 'vom Walzertakt'] }
  };
  // hoe vaak wordt een pup van dit paar groter dan de grens? Volgt uit de spreiding in `kiesMaat`
  const kansGroot = (vader, moeder) => Object.fromEntries(['teef', 'reu'].map(s => { const m = midden(s) + ((cm(vader) - midden('reu')) + (cm(moeder) - midden('teef'))) / 2 * .75, z = (GRENS[s] + .25 - m) / (SPREID * .85), t = 1 / (1 + .2316419 * Math.abs(z)), q = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return [s, z > 0 ? q : 1 - q]; }));
  function rivaal(sekse, kl, t, bezet, land) { let n, i = 0; const Q = LANDEN[land]; if (Q) { do n = `${kies(sekse === 'teef' ? Q.t : Q.r)}${i > 8 ? ' ' + kies(['II', 'III', 'IV']) : ''} ${kies(Q.k)}`; while (bezet.has(n) && i++ < 60); } else do n = `${kies(Math.random() < .45 ? R1 : [''])} ${kies(sekse === 'teef' ? RT : RR)} ${Math.random() < .55 ? kies(R2) : ''}`.trim().replace(/ +/g, ' '); while (bezet.has(n) && i++ < 60); bezet.add(n); const niv = NIV[kl] + (Q ? 1.5 : 0) + gauss() * 3.4, gen = maakGen(clamp(niv + 7, 10, 96), 9), g = GRENS[sekse], h = hond({ naam: n, sekse, maat: (kl === 'V' ? Math.min(HOOG[sekse][1], g + .5 + Math.abs(gauss()) * .6) : Math.min(g, kiesMaat(sekse) * CM)) / CM, geb: t - (kl === 'B' && Math.random() < .75 ? rnd(15, 25) : rnd(20, 50)) * 30.44 * DAG, gen, klasse: kl, vorm: rnd(65, 95) }); if (Q) h.land = land; for (const e of EK) h.k[e] = clamp(niv + gauss() * 8.5, 12, 97);
    if (Math.random() < UITSCHIETER.kans) { const k = kies(Object.keys(UITSCHIETER.typen)), T = UITSCHIETER.typen[k]; h.type = k; h.aard = 'uit'; h.k[T.op] = clamp(niv + (T.op === 'top' ? rnd(11, 16) : rnd(17, 24)), 12, 94); h.k[T.neer] = clamp(niv - (T.neer === 'start' ? rnd(14, 20) : rnd(20, 28)), 12, 94); gen[T.op] = [0, 1].map(() => clamp(h.k[T.op] + rnd(0, 4), 12, 94)); gen[T.neer] = [0, 1].map(() => clamp(h.k[T.neer] + rnd(0, 4), 12, 94)); }
    h.leer.n = 6 + Math.floor(rnd(20)); h.leer.lijn[kies(['binnen', 'midden', 'buiten'])] = [.6, 5]; return h; }
  // weinig inschrijvingen (verteld door Jeroen): dan lopen reuen en teven gemengd
  const weinig = (ev, kl) => !ev.titel && 'mix' + kl in indeling(ev);
  const schud = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function maakVeld(S, h, ev) { // één los veld van zes honden: jij en vijf rivalen uit dezelfde klasse
    const v = schud(stel(S, h.klasse, h.sekse, 5, ev.titel)).slice(0, 5); v.push(...gasten(S, h.klasse, h.sekse, 5 - v.length)); v.splice(Math.floor(rnd(6)), 0, h); return v;
  }

  /* ---------- de wedstrijddag (verteld door Jeroen) ----------
     Series; wie lager dan derde eindigt loopt een herkansing; dan halve finales en de finale. Hoeveel honden uit de herkansing doorgaan is een keuze van dit spel.
     Een toernooi T is er per klasse en geslacht: T.r = ronde, T.h = de rennen van die ronde met l = honden (id) op hokvolgorde en uit = uitslag. */
  const RONDE = ['Serie', 'Herkansing', 'Halve finale', 'Finale'];
  const groep = (h, ev) => ev.titel ? h.sekse + 'A' : weinig(ev, h.klasse) ? 'mix' + h.klasse : h.sekse + h.klasse;
  const vind = (S, T, id) => S.honden.find(h => h.id === id) || Object.values(S.riv).flat().find(h => h.id === id);
  const veldVan = (S, T, r) => { const v = r.l.map(id => vind(S, T, id)); v.geloot = r.geloot; return v; };
  const inRennen = (T, r, l, n, spreid) => { const u = Array.from({ length: n }, () => []); l.forEach((id, i) => { const k = spreid ? (Math.floor(i / n) % 2 ? n - 1 - i % n : i % n) : i % n; u[k].push(id); }); T.r = r; T.h = u.map(x => ({ l: schud(x) })); };
  function begin(S, ev, key, eigen) {
    const kl = key.slice(-1), mix = key.startsWith('mix'), T = { key, kl, mijn: eigen.map(h => h.id), op: S.t, r: 0, h: [], oud: [], moe: {} }, n = Math.max(6, eigen.length, ev.titel ? ev.int ? 36 : 24 : indeling(ev)[key] || 12); // 12, 24 en 36 geven volle series en herkansingen
    if (kl === 'V') { // de vrije klasse: reuen en teven samen, en altijd dezelfde groep
      const l = schud(['reu', 'teef'].flatMap(s => stel(S, 'V', s, 9))).slice(0, Math.max(0, n - eigen.length)); T.n = eigen.length + l.length; T.series = Math.max(1, Math.ceil(T.n / 6)); inRennen(T, 0, [...schud(eigen.map(h => h.id)), ...l.map(h => h.id)], T.series); (S.toer = S.toer || {})[key] = T; return T; }
    const land = ev.int ? ev.titel ? Math.round(n * .6) : Math.max(Math.round(n * .35), n - 12) : 0, vrij = n - eigen.length, buiten = Math.min(vrij, land), binnen = vrij - buiten, sx = mix ? ['reu', 'teef'] : [key.slice(0, -1)]; let l = [];
    sx.forEach((sekse, i) => { const q = x => sx.length === 1 ? x : i ? Math.floor(x / 2) : Math.ceil(x / 2); const nl = stel(S, kl, sekse, q(binnen), ev.titel); l.push(...nl, ...gasten(S, kl, sekse, q(buiten) + q(binnen) - nl.length, ev.int, ev.titel)); });
    const series = Math.ceil(n / 6); inRennen(T, 0, [...schud(eigen.map(h => h.id)), ...schud(l.map(h => h.id))], series); T.n = n; T.series = series; (S.toer = S.toer || {})[key] = T; return T;
  }
  // de uitslag van één ren: tijden, ervaring, rating en straffen. De punten komen pas als de hele wedstrijd klaar is
  function verwerk(S, T, r, K, ev) {
    const orde = K.uitslag(), key = ev.baan + ev.afstand, uit = {}, sterk = [...K.d].sort((a, b) => totaal(b.k) - totaal(a.k)); r.geloot = 1; const thuis = (r.terug || []).map(x => ({ id: x.id, f: 0, i: x.i, dis: 1, terug: 1 })); r.uit = orde.map(d => ({ id: d.h.id, f: +(d.f || 0).toFixed(2), i: d.i, ...(d.storen ? { dis: 1 } : {}), ...(d.val ? { val: 1 } : {}), ...(d.hink ? { hink: d.hink } : {}), ...(d.teen ? { teen: 1 } : {}) })).concat(thuis); r.l.push(...thuis.map(x => x.id)); // wie na een gebroken touw is teruggetrokken, staat onderaan en is klaar voor vandaag
    for (const d of K.d) { const h = d.h, eigen = S.honden.includes(h), pl = orde.indexOf(d); h.gezien = 1; if (!eigen && T.moe[h.id] == null) T.moe[h.id] = h.moe; const eerst = !T.oud.some(o => o.h.some(x => x.l.includes(h.id))); h.moe = clamp(h.moe + (eerst ? 14 : 7), 0, 100); if (!d.val && !d.hink) leer(h, d, pl, eigen ? sterk.indexOf(d) : 2.5); else if (!eigen && gewond(d)) h.rust = d.val ? naVal(S).tot : S.t + rustNa(d) * DAG;
      if (!d.storen && !d.val && !d.hink && (!h.tt || !h.tt[key] || d.f < h.tt[key])) h.tt = { ...h.tt, [key]: +d.f.toFixed(2) }; if (!eigen) { telRen(h, !pl && !d.storen && !d.val); continue; }
      if (K.nat > .1) { h.natN = (h.natN || 0) + 1; h.vuil = { t: S.t, v: +d.vuil.toFixed(2) }; }
      const res = uit[h.id] = { plaats: pl + 1, tijd: d.f || 0, val: d.val ? 1 : 0, hink: d.hink || 0, teen: d.teen ? 1 : 0, dis: d.storen, gehinderd: d.gehinderd, ratingWas: rating(h), ronde: T.r }; if (h.geheim) { if (K.ont && K.ont.t && K.ont.i === d.i) res.talent = ontdek(S, h, 'ren', ev, T.r); else if (h.geheim.dag !== S.t) { h.geheim.dag = S.t; h.geheim.n++; } } if (eerst) h.vorm = clamp(h.vorm + 5, 0, 100);
      if (d.storen) { // straffen naar het Belgische reglement: 1e keer in een jaar alleen vandaag, 2e keer 4 weken, 3e keer 8 weken, 4e keer binnen twee jaar de licentie kwijt
        h.stoorde = (h.stoorde || 0) + 1; h.stoorT = [...(h.stoorT || []), S.t]; const jaar = h.stoorT.filter(x => new Date(x).getUTCFullYear() === new Date(S.t).getUTCFullYear()).length, twee = h.stoorT.filter(x => S.t - x < 730 * DAG).length;
        if (twee >= 4) { h.rondjes = 3; h.stoorT = []; res.straf = 'De licentie is ingetrokken. Eerst drie keer goed rond: kies "Koersen in de groep".'; } else if (jaar >= 2) { h.schors = S.t + (jaar === 2 ? 28 : 56) * DAG; res.straf = `Dit is keer ${jaar} dit jaar: ${jaar === 2 ? 'vier' : 'acht'} weken geschorst.`; } else res.straf = 'De eerste keer dit jaar: alleen vandaag geen start meer.';
      }
      if (gewond(d)) { const V = d.val ? naVal(S) : null; h.blessure = Math.max(h.blessure || 0, V ? V.dagen : rustNa(d)); if (V?.e) { h.mist = V.e.t; res.mist = { b: V.e.baan, t: V.e.t }; } res.bles = 1; } res.inl = h.inl; h.inl = null; delete h.warm; // voor de volgende ren kies je opnieuw
      const rec = S.records[key], oudPR = h.pr?.[ev.afstand]; if (!d.storen && !d.val && !d.hink && (!oudPR || d.f < oudPR)) { h.pr = { ...h.pr, [ev.afstand]: d.f }; res.pr = !!oudPR; } if (T.kl !== 'V' && !d.storen && !d.val && !d.hink && (!rec || d.f < rec.t)) { S.records[key] = { t: d.f, n: h.naam }; res.record = !!rec; }
      { const q = doel(h, S.t); for (const [e, x] of [['inzicht', .035], ['bocht', .015]]) h.k[e] += Math.max(0, q[e] - h.k[e]) * x; } // wedstrijdervaring
      h.uitslagen.push({ t: S.t, b: ev.baan, a: ev.afstand, p: pl + 1, s: +(d.f || 0).toFixed(2), ...(d.val ? { val: 1 } : {}), kl: h.klasse, r: T.r, ti: ev.titel || 0, dis: d.storen || 0 }); if (d.gehinderd && !d.storen) krijgt(h, 'deuk', S.t); res.leer = { lijn: d.lijn, tempo: d.tempo, goed: sterk.indexOf(d) - pl };
    }
    telRating(orde.filter(x => !x.val && !x.hink).map(x => x.h), ev.titel ? .9 : .6); for (const id in uit) uit[id].rating = vind(S, T, id).elo; globalThis.Leven?.ren(S, T, r, K, ev, orde, uit); return uit;
  }
  // winpercentage (wens van Jeroen): gewonnen en gelopen rennen in dit spel. Eigen honden hebben een lijst met uitslagen, bij de tegenstanders telt het spel mee (nr en nw)
  const wint = h => { const l = h.uitslagen || []; return [(h.nw || 0) + l.filter(u => u.p === 1 && !u.dis && !u.val).length, (h.nr || 0) + l.length]; }, telRen = (h, won) => { h.nr = (h.nr || 0) + 1; if (won) h.nw = (h.nw || 0) + 1; };
  // de volgende ronde, of het einde: eerst op plaats, dan op tijd
  const opRij = h => h.flatMap(r => r.uit.filter(u => !u.dis && !u.val).map((u, i) => ({ ...u, p: i + 1 }))).sort((a, b) => a.p - b.p || a.f - b.f);
  function verder(S, T, ev) {
    if (T.eind || T.h.some(r => !r.uit)) return T; const rij = opRij(T.h), ids = l => l.map(u => u.id), eigen = id => S.honden.some(h => h.id === id); T.oud.push({ r: T.r, h: T.h });
    // een gediskwalificeerde of geblesseerde hond gaat naar huis
    const fit = l => l.filter(id => { const h = vind(S, T, id); return !h || !(eigen(id) ? h.blessure > 0 : h.rust > S.t); });
    if (T.kl === 'V' && T.r === 0) { inRennen(T, 3, fit(ids(rij)).slice(0, 6), 1); return T; } // alleen een serie en een finale
    if (T.r === 0) { T.direct = fit(ids(rij.filter(u => u.p < 4))); const her = fit(ids(rij.filter(u => u.p > 3))); if (her.length > 2) { inRennen(T, 1, her, Math.ceil(her.length / 6), 1); return T; } T.direct.push(...her); T.h = []; T.r = 1; T.oud.push({ r: 1, h: [] }); }
    if (T.r === 1) { const H = Math.floor(T.series * 3 / 6) + 1, her = fit(ids(opRij(T.h))); T.via = her.slice(0, Math.max(0, Math.min(H * 6 - T.direct.length, Math.ceil(her.length * .75) /* driekwart van de herkansing: dan lopen er in de halve finale vijf of zes honden, en niet vier */))); inRennen(T, 2, schud([...T.direct, ...T.via]), H); return T; } // de halve finales worden geloot (Jeroen, 26-12-2026: "ja"), dus twee favorieten kunnen elkaar daar al treffen
    if (T.r === 2) { inRennen(T, 3, fit(ids(rij)).slice(0, 6), 1); return T; }
    sluit(S, T, ev); return T;
  }
  /* ---------- prijzengeld en honden kopen (wens van Jeroen). Bedragen van Jeroen (26-12-2026): 60 voor de winnaar bij een nationale en 100 bij een internationale wedstrijd, "ook geldprijzen voor lagere klasseringen", en een beker of een sierdek. Wat plaats twee tot en met zes krijgt, is verzonnen, net als de kennels ---------- */
  const PRIJS = { nat: [60, 35, 20, 10, 10, 10], int: [100, 60, 35, 15, 15, 15] }, prijzengeld = (pl, ev) => (ev.int ? PRIJS.int : PRIJS.nat)[pl] || 0;
  const KENNELS = ['De Natte Neus', 'Het Warme Mandje', 'De Losse Lijn', 'De Kromme Haas', 'De Vroege Vogel', 'Het Laatste Bot', 'De Vier Poten', 'De Scheve Bank'], MARKT = 4;
  const waarde = o => EK.reduce((a, e) => a + o[e] * 20 * GEW[e], 0), KOOP = { van: 350, tot: 500 } /* Jeroen, 26-12-2026: "Een hond kopen kost 350 tot 500 gulden" */, rond = x => Math.round((KOOP.van + (KOOP.tot - KOOP.van) * clamp(Math.log(x / 75) / Math.log(360 / 75), 0, 1)) / 5) * 5, schat = (p, ruis) => Object.fromEntries(EK.map(e => [e, p[e] >= SUPER.grens ? 5 : clamp(Math.round((p[e] + gauss() * ruis) / 20 * 2) / 2, .5, 5)]));
  // de vraagprijs volgt wat de verkoper denkt dat erin zit: een schatting, dus soms een koopje en soms een kat in de zak
  const vraagprijs = (h, t) => { const m = maanden(h, t), zicht = m >= 12 ? h.perks.reduce((a, k) => a + (PERKS[k].goed ? .12 : PERKS[k].neutraal ? 0 : -.1), 0) : 0; return rond(75 * Math.exp((waarde(h.oog) - 50) * .055) * (.8 + Math.min(m, 24) * .03) * (1 + zicht) * (h.gezien ? 1.35 : 1) * (m >= 12 && teGroot(h) ? .5 : 1)); }; // een uitgegroeide hond die te groot is, kost het minst
  function teKoop(S, bezet) {
    const t = S.t, sekse = kies(['teef', 'reu']), m = rnd(3, 20), gen = maakGen(clamp(62 + gauss() * 8, 46, 84), 9), vrij = NAMEN.filter(x => past(sekse)(x) && !bezet.has(x)), naam = vrij.length ? kies(vrij) : kies(NAMEN.filter(past(sekse))) + ' II'; bezet.add(naam); const A = maakSuper(gen, SUPER.koop) ? {} : geefAard(gen);
    const h = hond({ ...A, naam, sekse, geb: t - m * 30.44 * DAG, gen, klaar: .5, vorm: 60, vader: `${kies(RR)} ${kies(R2)}`, moeder: `${kies(RT)} ${kies(R2)}` }); rijp(h, t); h.ruw = clamp((gen.stoor[0] + gen.stoor[1]) / 2 + gauss() * 9, 0, 99); h.oog = kijkOog(h, m < 12 ? 7 : 4.5); geefHint(h); h.van = kies(KENNELS); h.prijs = vraagprijs(h, t); return h;
  }
  // het aanbod verandert per wedstrijddag: een deel blijft staan, en jonge honden die je op de baan zag kun je soms overnemen
  function markt(S) {
    if (S.markt && S.markt.t === S.t) return S.markt; const oud = S.markt ? S.markt.l.filter(h => maanden(h, S.t) < 22 && Math.random() < .55) : [], bezet = new Set([...S.honden, ...Object.values(S.riv || {}).flat(), ...oud].map(h => h.naam)); for (const h of oud) { rijp(h, S.t); h.prijs = vraagprijs(h, S.t); }
    while (oud.length < MARKT) oud.push(teKoop(S, bezet)); const kan = schud(Object.entries(S.riv || {}).filter(([k]) => /^(teef|reu)[BC]$/.test(k)).flatMap(([, l]) => l).filter(h => h.gezien && maanden(h, S.t) < 30)).sort((a, b) => (b.terug || 0) - (a.terug || 0)).slice(0, 2);
    for (const h of kan) { h.oog = schat(plafond(h.gen), 3); h.van = h.baas || kies(KENNELS); h.prijs = vraagprijs(h, S.t); } S.markt = { t: S.t, l: oud, baan: kan.map(h => h.id) }; return S.markt;
  }
  const opDeBaan = S => { const M = markt(S), l = Object.values(S.riv || {}).flat(); return M.baan.map(id => l.find(h => h.id === id)).filter(Boolean); };
  // geeft een reden als kopen niet kan
  const gulden = n => 'ƒ\u00a0' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
  function magKopen(S, h) { if (S.honden.filter(x => !x.pensioen).length >= KENNELMAX) return 'Je kennel zit vol.'; if (S.kas < h.prijs) return `Je komt ${gulden(h.prijs - S.kas)} tekort.`; if (Object.values(S.toer || {}).some(T => !T.eind && T.h.concat(...T.oud.map(o => o.h)).some(r => r.l.includes(h.id)))) return 'Loopt vandaag nog. Na de finale kun je praten.'; return ''; }
  function koop(S, id) {
    const M = markt(S), h = M.l.find(x => x.id === id) || opDeBaan(S).find(x => x.id === id); if (!h || magKopen(S, h)) return null; S.kas -= h.prijs; M.l = M.l.filter(x => x !== h); M.baan = M.baan.filter(x => x !== id); for (const k in S.riv) S.riv[k] = S.riv[k].filter(x => x !== h);
    const p = plafond(h.gen); for (const e of EK) h.k[e] = Math.min(h.k[e], p[e]); h.gekocht = { t: S.t, van: h.van, prijs: h.prijs }; h.boek = h.boek || []; delete h.prijs; delete h.van; delete h.warm; delete h.mee; S.honden.push(h); meet(h, S.t); return h;
  }
  const PRO = [15, 12, 9, 6, 4, 2], DEG = { half: 4, her: 10 };
  function sluit(S, T, ev) {
    const gehad = new Set(), eind = []; for (const o of [...T.oud].reverse()) for (const u of opRij(o.h)) if (!gehad.has(u.id)) { gehad.add(u.id); eind.push({ id: u.id, f: u.f, r: o.r }); } const dis = [...new Set(T.oud.flatMap(o => o.h.flatMap(r => r.uit.filter(u => u.dis).map(u => u.id))))]; T.eind = eind.filter(x => !dis.includes(x.id)); T.dis = dis; T.punt = {};
    for (const id in T.moe) { const h = vind(S, T, id); if (h) h.moe = T.moe[id]; } T.moe = {};
    for (const h of S.honden) { if (T.terug && T.terug.includes(h.id)) { S.gelopen[h.id] = T.punt[h.id] = { plaats: 0, terug: 1, val: 0, dis: 0, pro: 0, deg: 0 }; continue; } /* teruggetrokken: geen prijs, maar ook geen punten eraf */ const pl = T.eind.findIndex(x => x.id === h.id), weg = dis.includes(h.id), viel = T.oud.some(o => o.h.some(r => r.uit.some(u => u.id === h.id && u.val))) ? 1 : 0; if (pl < 0 && !weg && !viel) continue; const res = T.punt[h.id] = { plaats: pl + 1, val: viel, dis: weg ? 1 : 0, pro: 0, deg: 0 };
      if (pl < 0 && !weg) { S.gelopen[h.id] = res; continue; } // in de eerste ren gevallen: geen plaats en geen punten
      if (T.kl === 'V') { if (!weg && pl === 0) krijgt(h, 'vertrouwen', S.t); S.gelopen[h.id] = res; continue; } // buiten klasse: geen prijzengeld, geen beker en geen punten
      if (!weg) { res.geld = T.eind[pl].r === 3 ? prijzengeld(pl, ev) : 0; S.kas = (S.kas || 0) + res.geld; }
      if (!weg) S.roem += Math.round((ROEM[pl] ?? 1) * 1.5 * { C: .15, B: .3, A: .5 }[T.kl] * (ev.titel ? 3 : ev.int ? 1.5 : 1)); if (!weg && pl === 0) krijgt(h, 'vertrouwen', S.t); if (!weg && pl < 3) S.bekers.push({ t: S.t, h: h.naam, b: ev.baan, kl: T.kl, ti: ev.titel || 0, p: pl + 1, ...(ev.int ? { int: 1 } : {}), ...(!pl && !ev.titel && S.bekers.filter(b => b.p === 1).length % 3 === 1 ? { dek: 1 } : {}) });
      if (!ev.titel && h.klasse !== 'V') { if (!weg) { res.pro = PRO[pl] || 0; res.deg = viel || h.blessure > 0 || pl < 6 ? 0 : T.eind[pl].r === 2 ? DEG.half : DEG.her; } const ki = KLASSEN.indexOf(h.klasse); h.boek.push([res.pro, res.deg]); if (h.boek.length > 10) h.boek.shift(); const [sp, sd] = stand(h);
        if (sp >= PROMO && ki < 2) { h.klasse = KLASSEN[ki + 1]; h.boek = []; res.promotie = h.klasse; } else if (sd >= PROMO && ki > 0) { h.klasse = KLASSEN[ki - 1]; h.boek = []; res.degradatie = h.klasse; } }
      S.gelopen[h.id] = res; }
  }
  /* ---------- het touw breekt, of de vacht blijft achter een klos hangen. Verteld door Jeroen (26-12-2026): "som wordt het haas niet goed voortgetrokken, omdat het touw breekt en de vacht blijft liggen op de baan of de vacht achter een klos blijft hangen". De ren werd dan overgelopen, "voor wie wilde".
     Verzonnen: hoe vaak het gebeurt (kans per ren waar je naar kijkt, hooguit één keer per dag), hoeveel vermoeider de honden ervan worden (moe), en wie van de tegenstanders zich terugtrekt. In Amsterdam zit de haas aan een arm, dus daar kan het niet ---------- */
  const BREUK = { kans: 1 / 40, moe: 5, rem: { touw: 8, klos: 80 } };
  const kiesBreuk = (S, e) => BANEN[e.baan].arm || S.breuk && S.breuk.t === e.t || Math.random() >= BREUK.kans ? null : { soort: Math.random() < .55 ? 'touw' : 'klos', u: rnd(.28, .7) };
  const brak = (S, e, b, soort) => { S.breuk = { t: e.t, b, soort, n: 0 }; };
  // wie van de tegenstanders niet nog een keer wil: vooral de moede honden, in een finale bijna niemand. Er blijven er minstens vier over
  function wilNiet(S, T, r) { const l = r.l.filter(id => !S.honden.some(h => h.id === id)).map(id => vind(S, T, id)).sort((a, b) => b.moe - a.moe), uit = []; for (const h of l) if (uit.length < 2 && r.l.length - uit.length > 4 && Math.random() < (.05 + .35 * clamp((h.moe - 12) / 40, 0, 1)) * (T.r === 3 ? .3 : 1)) uit.push(h.id); return uit; }
  // de ren wordt overgelopen door wie wil: `uit` doet niet meer mee, en voor de rest wordt opnieuw geloot. Wie nog eens loopt, is iets vermoeider
  function overlopen(S, T, r, uit) {
    for (const id of uit) { const i = r.l.indexOf(id); if (i < 0) continue; r.l.splice(i, 1); (r.terug = r.terug || []).push({ id, i }); (T.terug = T.terug || []).push(id); const h = S.honden.find(q => q.id === id); if (h) { h.inl = null; delete h.warm; naRen(h, 1, S.t, true); } }
    if (uit.length) r.l = schud(r.l); for (const id of r.l) { const h = vind(S, T, id); if (!S.honden.includes(h) && T.moe[id] == null) T.moe[id] = h.moe; h.moe = clamp(h.moe + BREUK.moe, 0, 100); } if (S.breuk) S.breuk.n = uit.length;
  }
  // rennen waar geen hond van jou in loopt, rekent het spel zelf door; met alles = 1 ook die van jou
  function speelDoor(S, T, ev, alles, tot = 9) { let n = 0; while (!T.eind && T.r < tot && n++ < 8) { for (const r of T.h) if (!r.uit) { const mijn = S.honden.filter(h => r.l.includes(h.id)); if (!alles && mijn.length) continue; mijn.forEach(h => inlopen(S, h, T.r)); const K = new Koers(veldVan(S, T, r), BANEN[ev.baan], ev.afstand, S.t, { weer: weer(S, ev, blokVan(T.r, T.kl)), geheim: h => ontdekNu(S, h, T.r) }); K.uit(); verwerk(S, T, r, K, ev); if (T.r < 3) mijn.forEach(h => naRen(h, .5, S.t)); } if (T.h.some(r => !r.uit)) return T; verder(S, T, ev); } return T; }
  /* ---------- de volgorde van de dag (wens van Jeroen, 26-12-2026): per ronde loopt eerst klasse C, dan B en dan A, en een volgende ronde begint pas als alle klassen geweest zijn. De vrije klasse opent de series en de finales (keuze van dit spel) ----------
     Elke ronde van een klasse heeft een vast nummer: 0 serie vrije klasse, 1 series C, 2 series B, 3 series A, 5 herkansingen C, tot en met 15 finale A. De klok is het nummer van de laatste ren die de speler zag of oversloeg. */
  const RIJ = 'VCBA', blokVan = (r, kl) => r * RIJ.length + RIJ.indexOf(kl), blokRonde = b => Math.min(3, Math.floor(b / RIJ.length)), blokKlasse = b => RIJ[b % RIJ.length];
  const blok = T => T.eind ? 99 : blokVan(T.r, T.kl), klok = S => S.dagklok && S.dagklok.t === S.t ? S.dagklok.b : 0;
  // moet er in deze ronde nog een hond van jou lopen? T.auto: de speler slaat deze wedstrijd over, dan loopt hij vanzelf mee op zijn beurt
  const moetNog = (S, T) => !T.eind && !T.kijk && !T.auto && T.h.some(r => !r.uit && r.l.some(id => S.honden.some(h => h.id === id)));
  const beurt = S => Math.min(99, ...Object.values(S.toer || {}).filter(T => moetNog(S, T)).map(blok));
  // laat de wedstrijden met eigen honden doorlopen tot er weer een hond van jou aan de beurt is
  function dagLoop(S, ev) {
    for (let n = 0; n < 60; n++) {
      const l = Object.values(S.toer || {}).filter(T => !T.kijk && !T.eind); if (!l.length) return; const b = Math.min(...l.map(blok)); let stil = false;
      for (const T of l) if (blok(T) === b) { speelDoor(S, T, ev, T.auto ? 1 : 0, T.r + 1); if (blok(T) === b) stil = true; if (T.eind && T.auto) T.auto.forEach(id => { const h = S.honden.find(x => x.id === id); if (h) naRen(h, .5, S.t, true); }); }
      if (stil) return;
    }
  }
  // de dag is bij ronde b: groepen waar je alleen naar kijkt, hebben alles daarvoor al gelopen
  function zetKlok(S, ev, b) { const oud = klok(S), k = Math.max(oud, b); onweerVoorbij(S, ev, oud, k); S.dagklok = { t: S.t, b: k }; for (const T of Object.values(S.toer || {})) if (T.kijk) for (let n = 0; n < 8 && blok(T) < k; n++) speelDoor(S, T, ev, 0, T.r + 1); }
  // een hele wedstrijd overslaan: alleen de honden die nog meedoen lopen verder
  function slaOver(S, T, ev) { T.auto = T.mijn.filter(id => T.h.some(r => r.l.includes(id)) || T.r < 2 && T.direct && T.direct.includes(id)); dagLoop(S, ev); }

  /* ---------- dagvorm en rondevorm (wens van Jeroen: soms een topdag, soms niet, en in de serie soms heel anders dan later). De maten zijn verzonnen ---------- */
  const VORMMAAT = { dag: .12, ronde: .09 };
  /* ---------- meevallers en tegenvallers in de ren (wens van Jeroen). De kans past bij de aanleg: een goede starter heeft vaker een superstart. Hooguit één per hond per ren; kansen en maten zijn verzonnen ---------- */
  const goedK = (v, m) => m * Math.pow(clamp(v, 0, 100) / 100, 3), slechtK = (v, m) => m * Math.pow(1 - clamp(v, 0, 100) / 100, 1.5);
  const MOMENT = { // n = naam, goed = meevaller, kans uit de kracht k van de hond, v = snelheid zolang het duurt (seconden), bij = waar het gebeurt
    superstart: { n: 'Superstart', goed: 1, kans: k => goedK(k.start, .17), bij: 'start', v: 1.015, duur: 1.6 },
    slechtestart: { n: 'Superslechte start', kans: k => slechtK(k.start, .225) /* misstarts bij elke hond anderhalf keer zo vaak (Jeroen, 26-12-2026: "maak een kans op misstart bij elke hond wat hoger") */, bij: 'start', v: .985, duur: 1.4 },
    tevroeg: { n: 'Te vroeg', kans: k => goedK(k.start, .255) * (.65 + .005 * k.fel), bij: 'start', v: .992, duur: 1 },
    vleugels: { n: 'Vleugels', goed: 1, kans: k => goedK(k.top, .13), bij: 'recht', v: 1.026, duur: 2.6 },
    superbocht: { n: 'Superbocht', goed: 1, kans: k => goedK(k.bocht, .17), bij: 'bocht', v: 1.024, duur: 3.2 },
    wijdebocht: { n: 'Uit de bocht', kans: k => slechtK(k.bocht, .14), bij: 'bocht', v: .985, duur: 1.6 },
    eindboost: { n: 'Eindboost', goed: 1, kans: k => goedK(k.duur, .17), bij: 'eind', v: 1.028, duur: 9 },
    pijpleeg: { n: 'Pijp leeg', kans: (k, h) => slechtK(k.duur, .16) + (h.moe > 45 ? .07 : 0), bij: 'eind', v: .97, duur: 9 },
    misstap: { n: 'Misstap', kans: () => .018, bij: 'los', v: .9, duur: .7 },
    afgeleid: { n: 'Afgeleid', kans: k => slechtK(k.hart, .1), bij: 'los', v: .962, duur: 1.4 }
  };
  const momKans = (m, k, h, B) => Math.min(.45, MOMENT[m].kans(k, h) * B.reduce((a, b) => a * (b.mom?.[m] ?? 1), 1) * (h.echt && /slechtestart|tevroeg/.test(m) ? LOTJESTART.mis : 1));
  const kiesMoment = (k, h, t) => { const B = buffs(h, t); let r = Math.random(); for (const m in MOMENT) if ((r -= momKans(m, k, h, B)) < 0) return m; return ''; };
  const momentSaldo = (k, h, t) => { const B = buffs(h, t); let s = 0; for (const m in MOMENT) s += (MOMENT[m].goed ? 1 : -1) * momKans(m, k, h, B); return s; };
  // waar deze hond het vaakst op kan rekenen, en waar je voor moet uitkijken
  const momentKansen = (h, t) => { const k = kracht(h, t), B = buffs(h, t), l = Object.entries(MOMENT).filter(([m]) => m !== 'misstap').map(([m, x]) => [m, x.n, momKans(m, k, h, B), x.goed]); const top = g => l.filter(x => !!x[3] === g).sort((a, b) => b[2] - a[2])[0]; return { goed: top(true), slecht: top(false) }; };
  /* de start (wens van Jeroen, 26-12-2026): van ren tot ren meer verschil, bij alle honden. En een snelle, felle starter wil soms te vroeg weg: dan springt hij tegen de dichte klep en is hij juist later weg.
     traag = reactie in seconden bij 0 punten, punt = winst per punt, spreid = hoe ver het uiteen loopt, trek = verschil in optrekken, vroeg = zoveel seconden kwijt bij een te vroege sprong. De maten zijn verzonnen */
  // Lotjes start lukt vaker (wens van Jeroen, 26-12-2026: "maak de kans groter dat haar goeie start wel lukt"): haar start wisselt half zo veel en mislukt half zo vaak. Ze had na 30 m in 21% van haar rennen de vierde plaats of lager, nu in ongeveer 10%. Haar winst per jaar bleef gelijk, want de rest van LOTJEGROEI is iets verlaagd
  const LOTJESTART = { spreid: .5, mis: .62 }; // Jeroen, 26-12-2026: "nog steeds kan zij, en andere honden ook, een misstart hebben af en toe"
  // Jeroen, 26-12-2026: "de honden iets sneller uit het hok". Ze staan dichter voor de tralies (hok = afstand tot de startplek), reageren eerder en zetten zich de eerste meters harder af (sprong). rem houdt de eindtijden gelijk
  // een duw (Jeroen, 26-12-2026: "Laat een klein duwtje krijgen niet zoveel consequenties hebben, maar een flinke duw wel"). Hoe hard hij is, volgt uit de snelheid opzij en het verschil in kracht. Vanaf `flink` raakt een hond uit de pas, zoals eerst bij elke duw. Daaronder is het een tik: hij houdt even in met een kwart van dat verlies
  const DUW = { flink: 1.5, kracht: .012, tik: .3, deel: .25, stap: 14 /* bij een stapje opzij: verschil in kracht waarbij het een flinke duw is, bij de grote stap is hij dat altijd */ };
  // de klep van het starthok. Jeroen, 26-12-2026: "het starthok moet echt de helft langzamer open. De animatie bedoel ik" (was .54 s) en "de honden starten nooit sneller dan het starthok opengaat": een hond vertrekt op zijn vroegst als de klep "30 procent open" is
  const KLEP = { duur: 1.08, deel: .3, open: t => { const u = clamp(t / KLEP.duur, 0, 1); return u * u * (3 - 2 * u); } }; KLEP.weg = (() => { let t = 0; while (KLEP.open(t) < KLEP.deel) t += .001; return +t.toFixed(3); })();
  const START = { traag: .467, punt: .005 /* het startcijfer telt zwaarder bij de eerste sprong (Jeroen, 26-12-2026: "ja"), bij alle honden; was .27 en .0021, bij een start van 68 blijft de reactie gelijk */, spreid: .058, trek: .3, vroeg: [.13, .26], hok: .85, sprong: 1.8, rem: 1.0102, klep: KLEP.weg - .012 /* de tijd start als de klep losgaat */ };
  const MSW = .6; // geijkt op 5.900 rennen
  const toeval = tekst => { let x = 2166136261; for (let i = 0; i < tekst.length; i++) x = Math.imul(x ^ tekst.charCodeAt(i), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822507); x ^= x >>> 13; x = Math.imul(x, 3266489909); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
  // zelfde hond en dag geeft steeds dezelfde dagvorm: ongeveer -1 tot 1, op een echte topdag of slechte dag tot 2,2
  const dagvorm = (h, t) => { const z = `${h.id}|${h.naam}|${dagNr(t)}`, a = toeval(z + 'a'), b = toeval(z + 'b'), v = toeval(z + 'c') + toeval(z + 'd') - 1; return a < .1 ? 1.4 + b * .8 : a < .2 ? -1.4 - b * .8 : v; };
  const rondevorm = () => Math.random() < .14 ? (Math.random() < .4 ? 1 : -1) * rnd(1.4, 2.4) : gauss() * .6;
  /* ---------- voorbeschouwing: toptijden, landelijke rating en kansen ---------- */
  // rating: iedereen begint bij een schatting op kracht; daarna tellen de uitslagen. De plaats is die op de lijst van alle Nederlandse honden in dit spel. De ratings zelf zijn verzonnen.
  const rating = h => h.elo ??= Math.round(1000 + (totaal(h.k) - 50) * 11 + (vlek(h.zaad, 9) - .5) * 60);
  const ranglijst = S => [...KLASSEN.flatMap(kl => ['reu', 'teef'].flatMap(s => (S.riv || {})[s + kl] || [])), ...S.honden.filter(h => !h.pensioen && h.klasse !== 'V' && (h.echt || h.uitslagen.length))].sort((a, b) => rating(b) - rating(a)), plaatsLijst = (S, h) => ranglijst(S).indexOf(h) + 1; // 0 voor een buitenlandse hond en voor de vrije klasse
  function telRating(orde, zwaar) { const e = orde.map(h => rating(h)); orde.forEach((h, i) => { let d = 0; e.forEach((q, j) => { if (i !== j) d += (i < j ? 1 : 0) - 1 / (1 + Math.pow(10, (q - e[i]) / 400)); }); h.elo = Math.round(e[i] + d * 9 * zwaar); }); }
  const toptijd = (h, b, a) => { const l = (h.uitslagen || []).filter(u => u.b === b && u.a === a && !u.dis && !u.val).map(u => u.s), x = (h.tt || {})[b + a]; if (x) l.push(x); return l.length ? Math.min(...l) : 0; };
  // tegenstanders hebben hier meestal al gelopen: hun toptijd komt uit rennen die het spel zelf doorrekent
  function toptijden(S, veld, ev) { const key = ev.baan + ev.afstand, l = veld.filter(x => !S.honden.includes(x) && !(x.tt && key in x.tt)); if (!l.length) return; for (const x of l) x.tt = { ...x.tt, [key]: 0 }; const mee = l.filter(x => vlek(x.zaad, key.length * 7 + key.charCodeAt(0)) > .22); if (!mee.length) return; for (let i = 0; i < 3; i++) { const K = new Koers(mee, BANEN[ev.baan], ev.afstand, S.t, { veilig: 1 }); K.uit(); if (mee.length > 2) { const w = K.uitslag()[0]; for (const d of K.d) telRen(d.h, d === w && !d.storen); } for (const d of K.klaar) if (!d.storen && d.f && (!d.h.tt[key] || d.f < d.h.tt[key])) d.h.tt[key] = +d.f.toFixed(2); } }
  // winstkans: gewichten geschat uit 13.000 doorgerekende rennen op vier banen
  // sinds 26-12-2026 per soort baan (geijkt met test-tv/ijk.js en ijk.py op 7.400 rennen): op een kleine baan tellen de bochten zwaarder, op 475 meter uithouding en haasvastheid
  const WG = { start: .053, top: .064, duur: .046, bocht: .021, inzicht: .023, hart: .02, fel: .02, sterk: .019 }, WGSOM = Object.values(WG).reduce((a, b) => a + b, 0), WGBAAN = { groot: WG, klein: { ...WG, start: .055, duur: .037, bocht: .031 }, lang: { ...WG, start: .041, top: .067, duur: .083, bocht: .017, hart: .042 } };
  const soortBaan = (baan, afstand) => afstand > 400 ? 'lang' : BANEN[baan]?.thuis ? 'klein' : 'groot';
  const warmKans = (n, k) => { const c = n.kou ?? .5, a = 60 - k.duur; return (n.k === 'geen' ? .05 - c + .017 * a : n.k === 'sprint' ? -.6 + .35 * c + .55 * zwakStart(k.start) - .022 * a : 0) - 1.75 * trekLast(n.trek); };
  function kansen(S, veld, afstand = 350, baan) { const W = WGBAAN[soortBaan(baan, afstand)];
    const s = veld.map((h, i) => { const k = kracht(h, S.t), n = h.inl && h.inl.t === S.t ? h.inl : null; return EK.reduce((a, e) => a + k[e] * W[e], 0) + cm(h) * .1708 + plus(h, S.t, 'v') * 5.5 + momentSaldo(k, h, S.t) * MSW + (veld.geloot ? (i ? 0 : .15) : 0) + (n ? warmKans(n, k) : 0); }), m = Math.max(...s), e = s.map(x => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return e.map(x => x / t); }
  const VERH = [[1, 10], [1, 5], [1, 3], [1, 2], [2, 3], [1, 1], [3, 2], [2, 1], [5, 2], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1], [14, 1], [20, 1], [33, 1], [50, 1], [100, 1]], quote = p => { const o = Math.log((1 - p) / p); return VERH.reduce((a, b) => Math.abs(Math.log(b[0] / b[1]) - o) < Math.abs(Math.log(a[0] / a[1]) - o) ? b : a).join(':'); };
  /* ---------- de vaste groep (wens van Jeroen, 25-12-2026): ongeveer 90 Nederlandse honden, 30 per klasse, die je steeds weer tegenkomt ----------
     Iets meer teven dan reuen, want er is altijd wel een teef loops. Wie te oud wordt, stopt. In klasse A schuift dan de beste hond uit B door, in klasse C komt een oudere hond uit B, en in B komt er een jonge hond bij. Zo blijven het er 90. De maten zijn verzonnen. */
  const POULE = { A: { reu: 16, teef: 18 }, B: { reu: 16, teef: 18 }, C: { reu: 10, teef: 12 } } /* samen 90: 34, 34 en 22. Tot 26-12-2026 was het 30 per klasse */, STOPT = { A: 66, B: 44, C: 66, V: 66 }, POULEV = 6; // vrije klasse: 6 reuen en 6 teven, naast de 90
  function poule(S) {
    S.riv = S.riv || {}; const V = S.riv, n = [], bezig = new Set(Object.values(S.toer || {}).flatMap(T => [...T.h, ...T.oud.flatMap(o => o.h)].flatMap(r => r.l))), bezet = new Set([...Object.values(V).flat(), ...S.honden].map(h => h.naam)), eerste = !(V.reuA && V.reuB && V.reuC); // tijdens een wedstrijddag gaat er niemand weg die nog loopt
    for (const kl of ['A', 'C', 'B']) for (const sekse of ['reu', 'teef']) {
      const key = sekse + kl, max = POULE[kl][sekse]; let l = (V[key] || []).filter(h => bezig.has(h.id) || (h.id !== 'rivale' || S.t >= RIVALEVANAF) && (h.vast || maanden(h, S.t) <= STOPT[kl])); for (const [q, id, maak] of [['reuA', 'mads', madsHond], ['teefA', 'rivale', rivale]]) if (key === q && !l.some(r => r.id === id) && (id !== 'rivale' || S.t >= RIVALEVANAF)) { l.unshift(maak()); if (id === 'rivale' && !eerste) n.push('Nieuw in klasse A: Tineke. Een grote, sterke teef die vooral heel hard kan. Lotje heeft er een rivale bij.'); }
      if (l.length > max) { const weg = new Set(l.filter(h => !h.vast && !bezig.has(h.id)).sort((a, b) => (a.gezien || 0) - (b.gezien || 0)).slice(0, l.length - max)); l = l.filter(h => !weg.has(h)); } // een oudere kennel kende er soms meer: wie je al tegenkwam, blijft
      while (l.length < max) { let h = 0; if (kl !== 'B' && !eerste) { const B = (V[sekse + 'B'] || []).filter(x => !bezig.has(x.id) && maanden(x, S.t) > (kl === 'A' ? 24 : 34)).sort((a, b) => (kl === 'A' ? 1 : -1) * (totaal(b.k) - totaal(a.k))); h = B[0]; }
        if (h) { V[sekse + 'B'] = V[sekse + 'B'].filter(x => x !== h); const d = h.terug ? 0 : NIV[kl] + gauss() * 3.4 - totaal(h.k); for (const e of EK) { h.k[e] = clamp(h.k[e] + d, 12, 95); h.gen[e] = h.gen[e].map(x => clamp(x + d, 10, 95)); } rating(h); h.elo = Math.round(h.elo + d * 11); h.klasse = kl; if (h.gezien) n.push(`${h.naam} loopt voortaan in klasse ${kl}.`); } else h = rivaal(sekse, kl, S.t, bezet); l.push(h); }
      V[key] = l; }
    for (const sekse of ['reu', 'teef']) { const key = sekse + 'V', l = V[key] = (V[key] || []).filter(h => bezig.has(h.id) || maanden(h, S.t) <= STOPT.V); while (l.length < POULEV) l.push(rivaal(sekse, 'V', S.t, bezet)); }
    return n;
  }
  const startklaar = (S, l) => l.filter(r => loops(r, S.t).fase !== 'loops' && !(r.rust > S.t)), sterkst = (a, b) => totaal(b.k) - totaal(a.k);
  // honden uit het buitenland: bij een internationale wedstrijd uit allerlei landen, en anders een gast van net over de grens als er thuis te veel honden loops of geblesseerd zijn
  function gasten(S, kl, sekse, n, int, titel) {
    if (n <= 0) return []; const key = 'int' + sekse + kl, uit = int ? Object.keys(LANDEN) : ['B', 'D'], l = S.riv[key] = (S.riv[key] || []).filter(h => maanden(h, S.t) <= STOPT[kl]), kan = () => startklaar(S, l).filter(h => uit.includes(h.land)), bezet = new Set([...Object.values(S.riv).flat(), ...S.honden].map(r => r.naam)); let g = 0; while (kan().length < n && g++ < 90) l.push(rivaal(sekse, kl, S.t, bezet, kies(uit)));
    return (titel ? kan().sort(sterkst) : schud(kan())).slice(0, n);
  }
  function stel(S, kl, sekse, n, titel) { // n startklare honden uit de vaste groep, of minder als er meer niet zijn. Loopse teven blijven thuis. Een kampioenschap wordt aangevuld met de beste honden uit klasse B
    if (n <= 0) return []; if (!S.riv?.[sekse + kl]) poule(S);
    let v = startklaar(S, S.riv[sekse + kl]); if (titel) v.sort(sterkst); else schud(v); { const i = v.findIndex(r => r.vast); if (i >= 0 && !titel) { const [m] = v.splice(i, 1); if (toeval(`${m.id}|${dagNr(S.t)}`) < (m.komt || MADSKOMT) || v.length < n) v.unshift(m); } } v = v.slice(0, n); if (titel && v.length < n && kl !== 'C') v.push(...stel(S, kl === 'A' ? 'B' : 'C', sekse, n - v.length, titel)); return v;
  }
  // welke groepen er vandaag lopen
  const groepen = ev => ev.titel ? ['reuA', 'teefA'] : Object.keys(indeling(ev)).filter(k => indeling(ev)[k]);
  // de groepen waar je niet bij was, lopen ook: zo veranderen hun rating en winpercentage mee. De volgorde wordt geloot naar de winstkansen, zonder de hele ren door te rekenen
  function overigen(S, ev) {
    for (const key of groepen(ev)) { if (S.toer?.[key]) continue; const T = begin(S, ev, key, []), ren = l => { const v = l.map(id => vind(S, T, id)), k = kansen(S, v, ev.afstand, ev.baan), o = v.map((h, i) => [h, Math.log(k[i] + 1e-9) - Math.log(-Math.log(Math.random() || .5))]).sort((a, b) => b[1] - a[1]).map(x => x[0]); o.forEach((h, i) => telRen(h, !i)); telRating(o, ev.titel ? .9 : .6); return o.map(h => h.id); };
      const deel = (l, n) => Array.from({ length: n }, (_, i) => l.filter((_, j) => j % n === i)).filter(x => x.length > 1).map(ren), kop = (u, a, b) => u.flatMap(x => x.slice(a, b)), s = T.h.map(r => ren(r.l)); if (T.kl === 'V') { deel(kop(s, 0, 3).slice(0, 6), 1); continue; } const her = deel(kop(s, 3, 6), Math.ceil(T.series / 2)), H = Math.floor(T.series / 2) + 1, half = deel([...kop(s, 0, 3), ...kop(her, 0, 3)].slice(0, H * 6), H); deel(kop(half, 0, Math.ceil(6 / H)).slice(0, 6), 1); }
  }

  /* ---------- Greyhounds (wens van Jeroen, 25-12-2026): een vaste groep reuen die elke wedstrijddag een volledig programma loopt, met series, herkansing en halve finales op de achtergrond. De speler ziet alleen de finale, na de finales van de whippets. Aantallen, namen en cijfers zijn verzonnen ----------
     Paapie is een spelnaam voor een Greyhound die echt bestond en net iets anders heette. Verteld door Jeroen: groot, fawn, start nooit snel en is vaak (niet altijd) als laatste weg, een turbodiesel met de hoogste topsnelheid van iedereen, helemaal één kleur zonder zwarte snoet, en loeisterk. Dat hij hier vaak wint, is het spel en geen uitslag van toen */
  const GREY = { n: 26, niv: 60, top: 82, stopt: 62, komt: .85 }, TURBO = { laag: .09, extra: .012, rest: 150, over: 55, mee: 1 /* hooguit zo veel m/s harder dan de snelste ander (Jeroen, 26-12-2026: "veel te veel snelheid op 't laatst. beetje overdreven") */, plus: 1.7, los: [0, 1.1], vlug: .09 }; // hij komt pas in de laatste 150 meter echt op gang (verteld door Jeroen, 25-12-2026); hoeveel dat scheelt is verzonnen
  const GREYS = ['Koning Keizer', 'Donderdag Gehaktdag', 'Zilveren Pijl', 'Lange Leo', 'Vliegende Vlaming', 'Baron Bliksem', 'Rinus Rechtdoor', 'Natte Krant', 'Volle Bak', 'Meneer Pardon', 'Hollandse Nieuwe', 'Ome Cor', 'Windkracht Tien', 'Kapitein Kordaat', 'Laatste Ronde', 'Blauwe Maandag', 'Stille Willem', 'Doctor Draf', 'Boter bij de Vis', 'Goeie Genade', 'Halve Zool', 'Flinke Jongen', 'Zondagskind', 'Tempo Teun', 'Prins Pantoffel', 'Rooie Rakker', 'Volgende Patiënt', 'Spoor Vijf', 'Dikke Mist', 'Gouden Gerrit', 'Koude Kermis', 'Vrije Trap', 'Groot Licht', 'Harde Wind', 'Vaste Klant', 'Sterke Koffie'];
  const paapie = () => Object.assign(hond({ id: 'paapie', naam: 'Paapie', sekse: 'reu', geb: dat('1985-05-20'), zaad: 3.1, klasse: 'A', klaar: .98, vorm: 90, maat: 1.12, bouw: .95, karakter: 'Stille kracht', perks: [], gen: { start: [22, 22], top: [99, 99], duur: [97, 95], bocht: [82, 78], inzicht: [88, 84], hart: [86, 82], fel: [66, 62], sterk: [99, 99], stoor: [0, 0], K: ['y', 'y'], D: ['D', 'D'], S: ['S', 'S'], M: ['m', 'm'], effen: 1, tint: [.5, .56] } }), { vast: 1, turbo: 1, leer: { lijn: { binnen: [0, 0], midden: [.2, 5], buiten: [.6, 5] }, tempo: { voluit: [.6, 5], sparen: [0, 0] }, n: 20 } }); /* hij haalt buitenom in */
  function greys(S) {
    const eerste = !S.greys, l = S.greys = (S.greys || []).filter(h => h.vast || maanden(h, S.t) <= GREY.stopt), bezet = new Set(l.map(h => h.naam)); { const p = l.find(h => h.turbo), q = !(p && p.gen.effen) && paapie(); if (!p) l.unshift(q); else if (q) { p.gen = q.gen; p.bouw = q.bouw; p.k.sterk = q.k.sterk; } } // een oudere kennel krijgt hier de juiste kleur en kracht
    while (l.length < GREY.n) { const vrij = GREYS.filter(n => !bezet.has(n)), naam = kies(vrij.length ? vrij : GREYS.map(n => n + ' II')), gen = maakGen(clamp(GREY.niv + gauss() * 5, 44, 74), 8); bezet.add(naam); gen.top = gen.top.map(x => Math.min(x, GREY.top)); /* niemand haalt de topsnelheid van Paapie */ l.push(hond({ naam, sekse: 'reu', geb: S.t - rnd(20, eerste ? 56 : 27) * 30.44 * DAG, gen, klaar: .95, vorm: rnd(70, 95), maat: rnd(.95, 1.05), perks: [] })); } return l;
  }
  // op de kleine banen lopen de Greyhounds dezelfde afstand als de whippets, uit hetzelfde hok (verteld door Jeroen, 26-12-2026: "op kleine banen als son en den haag"); Breda ook ("ok ook breda"), en Venlo is ook een kleine baan
  const greyAf = b => b.thuis ? kort(b) : lang(b);
  const greyN = ev => ev.titel || ev.int ? 24 : 12, greyVeld = (S, l) => l.map(id => S.greys.find(h => h.id === id)).filter(Boolean), greyKoers = (S, ev, l, r = 3) => new Koers(greyVeld(S, l), BANEN[ev.baan], greyAf(BANEN[ev.baan]), S.t, { ras: 'greyhound', weer: weer(S, ev, r * RIJ.length + 3) });
  // telt een ren: wie won, wie moet rusten, en de tijden met de hoogste snelheid in km/u
  const greyTel = (S, K) => K.uitslag().map((d, i) => { telRen(d.h, !i); if (gewond(d)) d.h.rust = d.val ? naVal(S).tot : S.t + rustNa(d) * DAG; return { id: d.h.id, f: d.val ? 0 : +d.f.toFixed(2), km: Math.round(d.top * 36) / 10, ...(d.hink ? { hink: d.hink } : {}), ...(d.teen ? { teen: 1 } : {}) }; });
  function greyDag(S, ev) {
    if (S.greyDag?.t === S.t) return S.greyDag; const kan = schud(greys(S).filter(h => !(h.rust > S.t))), n = greyN(ev), P = kan.find(h => h.turbo); if (P) { kan.splice(kan.indexOf(P), 1); if (ev.titel || Math.random() < GREY.komt) kan.unshift(P); }
    const ren = (l, r) => { const K = greyKoers(S, ev, schud(l), r); K.uit(); return greyTel(S, K); }, deel = (l, k, r) => { const s = schud(l); return Array.from({ length: k }, (_, i) => s.filter((_, j) => j % k === i)).filter(x => x.length > 1).map(x => ren(x, r)); }, fit = l => l.filter(u => u.f && !u.hink && !u.teen).map(u => u.id), kop = (r, a, b) => r.flatMap(x => fit(x).slice(a, b));
    const serie = deel(kan.slice(0, n).map(h => h.id), n / 6, 0), her = deel(kop(serie, 3, 6), n / 12, 1), H = n / 12 + 1, half = deel([...kop(serie, 0, 3), ...kop(her, 0, 3)], H, 2), fin = kop(half, 0, 6 / H); fin.push(...half.flat().filter(u => u.f && !u.hink && !u.teen && !fin.includes(u.id)).sort((a, b) => a.f - b.f).map(u => u.id).slice(0, 6 - fin.length));
    return S.greyDag = { t: S.t, n, ronden: [serie, her, half], fin: schud(fin), uit: null };
  }
  const greyFinale = (S, K) => { const D = S.greyDag, u = greyTel(S, K), w = S.greys.find(h => h.id === u[0].id); if (u[0].f) w.fin = (w.fin || 0) + 1; return D.uit = u; };

  // rechtstreeks naar het starthok kost snelheid bij de start (keuze van Jeroen, 24-12-2026)
  /* scheur = kans per ren op een spierblessure (Jeroen, 26-12-2026): 1% na inlopen of sprintjes, 8% rechtstreeks met koude spieren, 5% rechtstreeks als de hond nog warm is van de vorige ren */
  const INLOPEN = {
    geen: { n: 'Rechtstreeks naar het starthok' /* zo wil Jeroen het noemen, eerder "Niet inlopen" */, plus: 'Fris en altijd op tijd', min: 'Meer kans op een spierblessure', scheur: .08, warm: .05, laat: 0, trek: 0 },
    rustig: { n: 'Rustig inlopen', plus: 'Warme spieren', min: 'Een trekker wordt moe', scheur: .01, laat: .12, trek: 1 },
    sprint: { n: 'Inlopen met sprintjes', plus: 'Snellere start', min: 'Kost adem', scheur: .01, laat: .18, trek: 1.6 }
  };
  /* Welke manier van inlopen het best is, hangt af van de hond en van de dag (wens van Jeroen, 26-12-2026: het was geen echte keuze). Rustig inlopen is de maat: daar verandert niets. De maten zijn verzonnen en gemeten met test-tv/inloopkeus.js.
     kou: 0 = een warme dag, 1 = guur. In het voorjaar en in de regen koelen spieren af; een hond die vandaag al liep en goed is uitgelopen, is nog warm.
     geen: hoe kouder, hoe trager de start, maar de hond houdt al zijn adem en trekt niet aan de riem. sprint: helpt vooral bij kou en bij een trage starter, en kost adem. Elk rijtje: altijd, bij volle kou, bij de traagste starter */
  const WARMTE = { zomer: 200, midden: .45, zwaai: .4, dag: .16, nat: .22, liep: .32, stijf: .15, zwak: [78, 45], geen: { traag: [-.004, .066], acc: [0, .04], v: [0, .003], e: 1.055 }, sprint: { traag: [-.004, .022, .022], acc: [-.003, .018, .016], e: .92 } };
  /* is de hond nog warm van de vorige ren? Alleen als hij vandaag al liep en goed is uitgelopen. Wie de herkansing mocht overslaan, wacht een hele ronde langer en is weer afgekoeld (die twee voorwaarden zijn een voorstel van Claude) */
  const sloegOver = (S, h, r) => r === 2 && Object.values(S.toer || {}).some(T => !T.kijk && T.mijn?.includes(h.id) && T.oud.some(o => o.r === 1 && o.h.length && !o.h.some(x => x.l.includes(h.id))));
  const nogWarm = (S, h, r = 0) => !!h.uitl && h.uitl.t === S.t && h.uitl.u >= UITLOOP.stijf && !sloegOver(S, h, r);
  // de kans op een spierblessure in deze ren. Wie geen keuze heeft (de tegenstanders), liep gewoon in
  const scheurKans = (soort, warm) => { const x = INLOPEN[soort] || INLOPEN.rustig; return warm && x.warm || x.scheur; };
  function kou(S, h, r = 0) {
    const e = KAL[S.i], w = e && e.baan ? weer(S, e, blokVan(r, h.klasse)) : DROOG, dag = (S.t - Date.UTC(new Date(S.t).getUTCFullYear(), 0, 1)) / DAG, u = h.uitl && h.uitl.t === S.t ? h.uitl.u : -1;
    return clamp(WARMTE.midden - WARMTE.zwaai * Math.cos((dag - WARMTE.zomer) / 365 * 2 * Math.PI) + (toeval(`${dagNr(S.t)}|kou`) - .5) * WARMTE.dag + (w.valt > 0 ? WARMTE.nat : 0) + (u < 0 ? 0 : u < UITLOOP.stijf ? WARMTE.stijf : nogWarm(S, h, r) ? -WARMTE.liep : 0), 0, 1);
  }
  const zwakStart = s => clamp((WARMTE.zwak[0] - s) / (WARMTE.zwak[0] - WARMTE.zwak[1]), 0, 1);
  // wat de keuze in de ren doet
  function warmte(soort, start, c = .5) {
    const G = WARMTE.geen, P = WARMTE.sprint, z = zwakStart(start);
    if (soort === 'geen') return { traag: G.traag[0] + G.traag[1] * c, acc: 1 - G.acc[0] - G.acc[1] * c, v: 1 - G.v[0] - G.v[1] * c, e: G.e };
    if (soort === 'sprint') return { traag: -P.traag[0] - P.traag[1] * c - P.traag[2] * z, acc: 1 + P.acc[0] + P.acc[1] * c + P.acc[2] * z, v: 1, e: P.e };
    return { traag: 0, acc: 1, v: 1, e: 1 };
  }
  // verteld door Jeroen: wie niet inloopt is altijd op tijd voor de loting, en de hond kan niet moe worden van het trekken. De kansen zelf zijn verzonnen.
  // trekken aan de riem is een glijdende schaal van 0 tot 1: niet, één keer, een paar keer, lang, de hele tijd (grens = waar die standen beginnen). Eén keer komt vaak voor, de hele tijd zelden.
  // Wat het kost loopt steil op (wens van Jeroen, 25-12-2026): één keer trekken kost bijna niets, pas lang trekken telt echt. e en moe gelden bij 1
  const TREK = { e: .72, moe: 6, p: 2.4, k: 1.3, max: .56, grens: [.08, .35, .6, .85] }, MOE = ['niet moe', 'zo goed als fris', 'licht moe', 'moe', 'erg moe'], trekLast = x => Math.pow(clamp(x || 0, 0, 1), TREK.p), moeStand = x => TREK.grens.filter(g => x > g).length;
  // hoe hard een hond trekt: haasvaste, felle en jonge honden harder, en Lotje iets minder hard dan een andere hond met haar aard (wens van Jeroen)
  const trekMaat = (h, t, soort = 'rustig') => TREK.max * (1 - Math.exp(-2 * (h.echt ? .75 : 1) * clamp(.05 + ((h.k.hart + h.k.fel) / 2 - 40) * .012 + (h.echt ? 0 : Math.max(0, (h.k.hart + h.k.fel) / 2 - 64) * .02) /* een echte trekker valt op, zodat niet inlopen voor hem soms beter is */ + (maanden(h, t) < 24 ? .1 : 0), .05, .9) * INLOPEN[soort].trek * maal(h, t, 'trek')));
  // de kans op elk van de vijf standen, samen 1
  const trekKansen = (h, t, soort) => { const m = trekMaat(h, t, soort), p = [1, ...TREK.grens.map(g => m ? Math.exp(-Math.pow(g / m, TREK.k)) : 0), 0]; return MOE.map((_, i) => p[i] - p[i + 1]); };
  const trekt = (h, t, soort) => { const x = trekMaat(h, t, soort) * Math.pow(-Math.log(1 - Math.random()), 1 / TREK.k); return x > TREK.grens[0] ? +Math.min(1, x).toFixed(3) : 0; };
  const warmVoor = (S, h, r) => !!h.inl && h.inl.t === S.t && h.inl.r === r;
  const laatKans = (S, k) => INLOPEN[k].laat * (globalThis.Leven?.optijd(S) ? .5 : 1); // een vaste vrijwilliger van de club wordt omgeroepen
  function inlopen(S, h, r = 0, soort) { // voor elke ren opnieuw (verteld door Jeroen); daarna ligt het vast tot de volgende ronde
    if (warmVoor(S, h, r)) return h.inl; const k = INLOPEN[soort] ? soort : 'rustig'; h.warm = k; h.inl = { t: S.t, r, k, ...(nogWarm(S, h, r) ? { nw: 1 } : {}), kou: +kou(S, h, r).toFixed(2), laat: Math.random() < laatKans(S, k), trek: trekt(h, S.t, k) };
    h.moe = clamp(h.moe + TREK.moe * trekLast(h.inl.trek), 0, 100); return h.inl;
  }
  // na elke ren uitlopen (wens van Jeroen): een filmpje dat de speler tijd kost. u = welk deel je uitkeek, 0..1. Wie overslaat kan meteen verder, maar de hond herstelt niet goed. De maten zijn verzonnen
  const UITLOOP = { duur: 20, stijf: .4, moe: .65 }; // moe: vanaf hier is de ergste vermoeidheid voorbij (wens van Jeroen, 25-12-2026). Daar heeft je hond vier vijfde van het herstel binnen, want de eerste minuten helpen het meest
  function naRen(h, u, t = 0, laatste = false) {
    if (h.blessure > 0) return ''; // een geblesseerde hond loopt niet uit, die gaat naar de dierenarts
    u = clamp(+u, 0, 1); const stijf = u < UITLOOP.stijf; h.uitl = { t, u }; u = Math.sqrt(u); /* de eerste minuten helpen het meest */ if (!laatste) { h.moe = clamp(h.moe + 6 - 11 * u, 0, 100); if (stijf) krijgt(h, 'stijf', t); return ''; }
    h.moe = clamp(h.moe + 10 - 19 * u, 0, 100); h.vorm = clamp(h.vorm - 5 * (1 - u), 0, 100); if (!stijf) return ''; krijgt(h, 'stram', t);
    if (!h.blessure && Math.random() < .08 * maal(h, t, 'bles')) { h.blessure = 14; return `${h.naam} is stijf uit de auto gekomen en heeft kramp. Twee weken rust.`; } return `${h.naam} is stijf en extra moe. Volgende keer uitlopen.`;
  }

  /* ---------- de koers ---------- */
  // boost (wens van Jeroen): bij een ren die je bekijkt, zet je hem zelf in, één keer per wedstrijddag. Het kost adem, dus te vroeg is stilvallen. Alleen honden met genoeg uithouding of een buff voor een eindboost kunnen het. Maten en grens zijn verzonnen; sinds 25-12-2026 is de extra snelheid 10% lager (was 5,5%)
  const BOOST = { duur: 2.6, v: 1.0495, adem: .16, nodig: 65 }, kanBoost = (h, t) => kanNu(h, 'duur') >= BOOST.nodig || buffs(h, t).some(b => b.mom?.eindboost > 1);
  // opzij (wens van Jeroen): een hond met goed koersinzicht kun je één keer per wedstrijddag een stap naar links of rechts laten doen, om ruimte te maken voor het inhalen. Rechts is weg van de reling. Grens en maten zijn verzonnen; sinds 25-12-2026 zijn de stap en de winst bij het inhalen een derde kleiner (was 1,3 m en 3%)
  const OPZIJ = { nodig: 65, breed: .87, duur: 2.4, v: 1.02, dicht: 5 }, kanOpzij = h => h.k.inzicht >= OPZIJ.nodig || (h.perks || []).includes('kijker');
  // een lichte stap (wens van Jeroen, 25-12-2026): elke hond van de speler kan elke ren één keer licht opzij, ook zonder koersinzicht en bovenop de grote stap. breed is net genoeg om naast de hond ervoor te komen, deel = hoeveel winst bij het inhalen naast de grote stap. Maten verzonnen
  const LICHT = { breed: .5, deel: .5 };
  // mini-boost (idee van Jeroen, 25-12-2026): een hond onder de grens heeft op sommige wedstrijddagen toch een boost, ongeveer half zo sterk. De kans groeit naar de grens toe en ligt per hond en per dag vast. Kansen en maten zijn verzonnen
  /* Koersinzicht (wens van Jeroen, 26-12-2026: iets zwaarder, vooral bij het inhalen in een vol veld). ver = hoeveel meter een hond vooruit kijkt voordat hij uitwijkt, zonder en met vol inzicht; mis = hoe vaak hij de verkeerde baan kiest;
     traag = hoeveel seconden een hond met weinig inzicht langer nadenkt; gat = wat elk punt boven `mid` geeft in de `duur` seconden dat hij om een ander heen gaat: slim gaat er in één keer langs, een ander aarzelt; hak = hoe goed hij ingesloten het tempo vasthoudt. De maten zijn verzonnen */
  const INZICHT = { ver: [5, 5.5], mis: .8, traag: .25, mid: 62, gat: .0018, duur: 1.3, hak: .0006,
    /* eindsprint (tabel van Jeroen, 26-12-2026): bij het inhalen vanaf d.spurt geeft 10 punten ongeveer 1,0 m. Eén keer per ingehaalde hond, nagemeten met test-tv/inhaal.js */ slot: .00275, slotduur: 2.6 };
  /* De eindsprint (wens van Jeroen, 26-12-2026: haasvastheid en felheid moeten zwaarder meetellen, vooral in een spannende eindsprint). De laatste `m` meter:
     hart, fel = wat elk punt boven `mid` altijd geeft; nek = wat elk punt felheid boven `laf` geeft in een nek-aan-nekstrijd, dus met een andere hond binnen `bij` meter (wie voorop loopt, krijgt er `kop` van: de achtervolger bijt zich vast, dus het blijft spannend); taai = hoeveel minder een haasvaste hond stilvalt als hij moe is. De maten zijn verzonnen en geijkt met test-tv/gewicht.js */
  // Jeroen, 26-12-2026: de sprint begint "ergens in de laatste 120 meter" (was vast op 90). Elke hond krijgt per ren zijn eigen begin, tussen `m` en `laatst` meter voor de finish; gemiddeld 90, dus de winst in meters per punt blijft gemiddeld gelijk
  const SPURT = { m: 120, laatst: 60, mid: 60, hart: .00073, fel: .00034, nek: .00102, laf: 40, kop: .75, bij: 3, taai: .014, basis: 1.004, vanaf: 66 };
  const MINI = { deel: .5, kans: [.05, .3], vanaf: 35 };
  const miniKans = h => { const [a, b] = MINI.kans; return a + (b - a) * clamp((kanNu(h, 'duur') - MINI.vanaf) / (BOOST.nodig - MINI.vanaf), 0, 1); };
  // wat kan deze hond vandaag: 2 = de gewone, 1 = een mini-boost, 0 = niets
  const inzetbaar = (h, t, wat) => (wat === 'boost' ? kanBoost(h, t) : kanOpzij(h)) ? 2 : wat === 'boost' && toeval(`${h.id}|${dagNr(t)}|boost`) < miniKans(h) ? 1 : 0;
  // wat een hond vandaag al heeft ingezet, staat bij de hond zelf
  const gebruikt = (h, t, wat) => !!h.inzet && h.inzet.t === t && !!h.inzet[wat], zetIn = (h, t, wat) => { h.inzet = { ...(h.inzet && h.inzet.t === t ? h.inzet : {}), t, [wat]: 1 }; };
  /* Hoe zwaar elke eigenschap telt (wens van Jeroen, 26-12-2026: topsnelheid was te belangrijk, dus fokken draaide om één getal). `punt` = wat één punt doet, `mid` = het cijfer waarbij er niets verandert, zodat de tijden gelijk blijven.
     top: meter per seconde. duur: hoe langzaam de adem opraakt. bocht: tempo in de bocht, en in een krappe bocht (straal onder 44 m) telt het zwaarder. hart: tempo over de hele ren, want een haasvaste hond houdt nooit in. sterk: optrekken uit het hok. De maten zijn verzonnen en geijkt met test-tv/gewicht.js */
  const WEEG = { top: { punt: .0158, mid: 62 }, duur: { punt: .00044, mid: 58 }, bocht: { punt: .00042, mid: 55, straal: 44 }, hart: { punt: .00017, mid: 60 }, sterk: { punt: .012, mid: 60 } };
  const STAP = 1 / 60;
  // ongelukken (wens van Jeroen): elke hond heeft per ren 1% kans om te vallen, en 5% (INLOPEN.geen) op een spierscheuring zonder inlopen. De rusttijden zijn verzonnen
  /* ---------- het weer (wensen van Jeroen). 25-12-2026: af en toe regent het, met ondiepe plassen en spaarzaam wat modder. 26-12-2026: de kans is in te stellen, het weer verandert in de loop van de dag, en bij veel regen kan het gaan onweren.
     Wat er valt ligt per kennel, dag en ronde (0 tot en met 15, zie blokVan) vast, dus de herhaling en de andere rennen hebben hetzelfde weer. valt = hoe hard het regent, nat = hoe nat de baan is, allebei 0 tot 1.
     Op gras blijven plassen staan, zand (alleen Rotterdam) zuigt het water op en wordt zwaar. Alle kansen en maten zijn verzonnen */
  /* plas, modder en de uitglijder kosten sinds 26-12-2026 een derde minder (Jeroen); de kansen op glijden en vallen zijn gelijk */
  const NATMAAND = [.25, .25, .25, .25, .18, .16, .16, .18, .24, .32, .34, .34], NAT = { hond: .017, gras: .005, zand: .02, plas: .015, modder: .034, spoor: 3.4, glij: .06, glijmodder: .1, val: .1 };
  const DROOG = { valt: 0, nat: 0, soort: 'droog' }, REGEN = { geen: 0, weinig: .45, normaal: 1, veel: 2.2, altijd: 9 }, FRONT = [[.35, .7, 1.2, 1.6], [1.6, 1.15, .6, .35], [.5, 1.45, 1.35, .55], [1, 1, 1, 1]];
  const ONWEER = { maand: [.25, .25, .3, .4, .55, .7, .75, .75, .55, .4, .3, .25], vanaf: .7 };
  // de keuze hoort bij de kennel. Is de wedstrijddag al begonnen, dan geldt een nieuwe keuze pas vanaf de volgende
  const dagBezig = S => S.ingeschreven === S.t || klok(S) > 0 || Object.keys(S.toer || {}).length > 0, regenKeus = S => S.regen?.k || 'normaal', regenStand = (S, e) => S.regen && S.regen.tot === e.t ? S.regen.was : regenKeus(S);
  function zetRegen(S, k) { const was = regenStand(S, KAL[S.i]); S.regen = dagBezig(S) && KAL[S.i].baan ? { k, was, tot: KAL[S.i].t } : { k }; }
  // de kans op regen in procenten, op vijf af: tijdens de series, de herkansingen, de halve finales en de finales
  const weerkansen = (S, e) => { const k = REGEN[regenStand(S, e)]; if (!e.baan || !k) return [0, 0, 0, 0]; if (k > 8) return [100, 100, 100, 100]; const z = `${S.weerz}|${e.o || e.t}`, u = toeval(z + '|kans'), m = NATMAAND[new Date(e.t).getUTCMonth()] * (u < .45 ? .35 : u < .75 ? 1 : u < .92 ? 2.1 : 3) * k; return FRONT[Math.floor(toeval(z + '|front') * FRONT.length)].map(f => clamp(Math.round(m * f * 20) * 5, k < 1 ? 0 : 5, 90)); };
  const weerbericht = (S, e) => Math.max(...weerkansen(S, e));
  // hoe hard het in ronde b regent. Een bui komt op, wordt harder en trekt weer weg: g zijn golven die langzaam verlopen, met samen precies de kans uit het weerbericht
  function valtOp(S, e, b) {
    const K = weerkansen(S, e), z = `${S.weerz}|${e.o || e.t}`, x = clamp((b - 1.5) / 4, 0, 3), r = Math.min(2, Math.floor(x)), k = (K[r] + (K[r + 1] - K[r]) * (x - r)) / 100; if (!k) return 0;
    const g = n => Math.sqrt(-2 * Math.log(Math.max(1e-6, toeval(`${z}|g${n}`)))) * Math.cos(6.2832 * toeval(`${z}|h${n}`)), p = b / 5 + 4 + toeval(z + '|fase'), i = Math.floor(p), f = (p - i) * Math.PI / 2, u = 1 / (1 + Math.exp(-1.702 * (.55 * g('dag') + .835 * (Math.cos(f) * g(i) + Math.sin(f) * g(i + 1)))));
    return u < k ? .18 + .82 * Math.pow(1 - u / k, .75) * (.55 + .45 * Math.min(1, k * 1.4)) : 0;
  }
  function weer(S, e, b = 0) {
    if (!e.baan || S.weerz == null || S.droog === e.t || S.oefen) return DROOG; b = clamp(Math.round(b), 0, 15);
    const z = `${S.weerz}|${e.o || e.t}`, na = S.onweer && S.onweer.t === e.t ? S.onweer.b : 99, altijd = regenStand(S, e) === 'altijd', droogt = BANEN[e.baan].grond === 'zand' ? .2 : .13, val = i => { const v = valtOp(S, e, i); return !v || i < na ? v : altijd ? Math.max(.2, v * .5) : v < .4 ? 0 : v * .5; }; // na het onweer klaart het op
    let v = 0, nat = toeval(z + '|nacht') * 200 < weerkansen(S, e)[0] ? .35 : 0; for (let i = -3; i <= b; i++) { v = val(i); nat = v ? Math.min(1, nat + .12 + .3 * v) : Math.max(0, nat - droogt); if (i === na) nat = Math.max(nat, .85); }
    if (!v && nat < .1) return { ...DROOG, z }; return { valt: v, nat, soort: v > ONWEER.vanaf ? 'stort' : v > .4 ? 'regen' : v ? 'miezer' : 'nat', z, ...(na === 99 && v > ONWEER.vanaf && toeval(z + '|onweer') < ONWEER.maand[new Date(e.t).getUTCMonth()] ? { onweer: 1 } : {}) };
  }
  // onweer: de ren van dat moment telt niet, iedereen schuilt, en daarna wordt hij overgelopen (Jeroen: "ok"). Slaat het toe als je niet kijkt, dan merk je het alleen aan de baan
  const legStil = (S, e, b) => { S.onweer = { t: e.t, b }; }, onweerOp = (S, e) => S.onweer && S.onweer.t === e.t ? S.onweer : null;
  const onweerVoorbij = (S, e, van, tot) => { if (onweerOp(S, e) || tot > 15 || weer(S, e, tot).onweer) return; for (let i = van; i < tot; i++) if (weer(S, e, i).onweer) { S.onweer = { t: e.t, b: i, stil: 1 }; return; } };
  // waar de plassen en de modder liggen: de hele dag op dezelfde plek, en groter als het natter is. s en lat zijn het midden, a en b de halve lengte en breedte in meters
  function plassen(b, w) {
    if (!(w && w.nat > .1)) return []; b = b.kort || b; const u = n => toeval(`${w.z}|${b.id}|${n}`), zand = b.grond === 'zand', B = Math.PI * b.R, ronde = 2 * b.L + 2 * B, l = [], groot = .55 + .45 * w.nat, erbij = (i, modder, bocht) => {
      const s = bocht == null ? u('s' + i) * ronde : (bocht ? 2 * b.L + B : b.L) + (.12 + .76 * u('s' + i)) * B, a = (modder ? 1.1 + 1.3 * u('a' + i) : 1.2 + 1.9 * u('a' + i)) * groot * (zand ? .75 : 1), br = (modder ? .45 + .4 * u('b' + i) : .5 + .55 * u('b' + i)) * groot, lat = br + .25 + Math.pow(u('l' + i), 1.5) * 4; if (l.every(q => Math.abs((q.s - s + ronde * 1.5) % ronde - ronde / 2) > q.a + a + 5)) l.push({ s, lat, a, b: br, modder, z: u('z' + i) }); };
    erbij(0, 0, 0); erbij(1, 0, 1); erbij(2, 1, u('m') < .5 ? 0 : 1); if (!zand) for (let i = 3; i < 5 + Math.round(3 * w.nat); i++) erbij(i, 0); erbij(12, 1); return l;
  }
  // houdt een hond van regen? -1 is een hekel, 1 is een echte regenhond, en de meeste merken er weinig van. Deels erfelijk. Je ontdekt het pas als het regent. Bij Lotje is er niets over bekend, dus zij staat op nul
  const natAanleg = h => h.regen ?? (h.echt ? 0 : (x => Math.sign(x) * x * x)(toeval(`regen|${h.zaad ?? h.naam ?? h.id}`) * 2 - 1)), natNest = (a, b) => clamp((natAanleg(a) + natAanleg(b)) * .42 + gauss() * .33, -1, 1);
  const natTekst = h => { if (!h.natN) return ''; const v = natAanleg(h), l = h.natN < 2 ? 'Lijkt ' : ''; return v > .6 ? `${l ? 'Lijkt een' : 'Een'} echte regenhond: op een natte baan gaat het juist harder` : v > .25 ? `${l ? 'Lijkt' : 'Loopt'} op een natte baan net wat beter${l ? ' te lopen' : ''}` : v < -.6 ? `${l ? 'Lijkt' : 'Heeft'} een grote hekel aan regen${l ? ' te hebben' : ''}` : v < -.25 ? `${l ? 'Lijkt' : 'Houdt'} niet van een natte baan${l ? ' te houden' : ''}` : `Regen ${l ? 'lijkt' : 'maakt'} weinig uit${l ? ' te maken' : ''}`; };
  const VALKANS = .01, TEENKANS = .01 /* een dikke teen door een misstap: "in alle gevallen" 1% (Jeroen, 26-12-2026) */, SCHEURT = .25 /* van de spierblessures is een kwart een echte scheuring, de rest een verrekking (verzonnen) */, RAMP = { val: { n: 'Gevallen' }, glij: { n: 'Uitgegleden' }, glijval: { n: 'Gevallen' }, scheur: { n: 'Spierscheuring' }, verrek: { n: 'Verrekking' }, teen: { n: 'Dikke teen' }, boost: { n: 'Boost', goed: 1 }, turbo: { n: 'De turbo', goed: 1 }, strijd: { n: 'Vechtlust', goed: 1 } }, RUST = { scheur: 42, verrek: [14, 21], teen: 14 } /* dagen, verzonnen */, rustNa = d => d.hink === 2 ? RUST.scheur : d.hink ? d.rek || RUST.verrek[1] : d.teen ? RUST.teen : 28, // d.hink: 1 = verrekking, 2 = scheuring
    // vallen (Jeroen, 26-12-2026): "een hond die valt raakt in 50% van de gevallen geblesseerd en miste de wedstrijd erop ook". d.bles ligt vast zodra de ren begint, zodat je het in beeld ook ziet
    VALBLES = .5, naVal = S => { const e = KAL.slice(S.i + 1).find(q => q.baan), dg = e ? Math.round((e.t - S.t) / DAG) + 1 : 28; return { e, dagen: Math.min(28, dg), tot: S.t + dg * DAG }; }, gewond = d => !!(d.hink || d.teen || d.val && d.bles);
  // binnenbocht (verteld door Jeroen): minder meters, maar moeilijker. KRAP = tempoverlies zonder bochtenwerk, BUITEN = hoe zwaar extra meters tellen
  const KRAP = .062, BUITEN = .8;
  // het veld blijft bij elkaar (wens van Jeroen): wie achterligt jaagt harder, wie op kop loopt vangt de wind
  const JAAG = .0045, JAAGMAX = .045, WIND = .993;
  // wens van Jeroen: de laatste hond ligt meestal niet zo ver achter de eerste. Wie geen botsing of hele slechte start had, blijft er daarom dichter bij
  const JAAGNA = .0137, JAAGNAMAX = .07;
  // storen (Jeroen, 25-12-2026): dat kan alleen van dichtbij, met de bek naast de voorste helft van het lichaam van de ander. s is de neus van een hond; met de kop opzij zit de bek 10 cm verder naar achteren (gemeten aan het 3D-model),
  // en van neus tot midden is 41 cm. Een hond moet er dus eerst naast komen (loert). Haalt hij dat niet binnen de tijd, dan gebeurt er niets. zij = grootste afstand opzij tussen de twee honden, kans = hoe vaak een hond het probeert
  const STOOR = { bek: .1, half: .41, zij: .5, naast: .35, ver: 1.6, loert: 2.2, kans: .15 };
  // wat er per hond per stap verandert: dat gaat op de band voor de herhaling
  const BAND = ['s', 'lat', 'v', 'vl', 'e', 'denk', 'f', 'v0f', 'latF', 'momOp', 'momT', 'stoot', 'wijd', 'stoort', 'hinder', 'storen', 'gehinderd', 'ingesloten', 'uitgevlogen', 'top', 'ontsnapt', 'tijd', 'val', 'uit', 'hink', 'teen', 'boostT', 'boostOp', 'boostS', 'boostX', 'opzijT', 'opzijOp', 'lichtOp', 'opzijK', 'opzijX', 'opzijLat', 'opzijNut', 'opzijRaak', 'loert', 'plas', 'glij', 'vuil', 'gleed'], VLOEI = 4;
  class Koers {
    constructor(veld, baan, afstand, t, o = {}) {
      if (afstand > 420) baan = langs(baan); this.baan = baan; this.afstand = afstand; this.dag = t; this.t = 0; this.ras = o.ras || 'whippet'; const { L, R } = baan; this.ronde = 2 * L + 2 * Math.PI * R; this.sFin = sFin(baan, afstand); this.s0 = this.sFin - afstand; this.log = []; this.klaar = []; this.haasHand = !!o.haasHand; this.dienst = !!o.dienst; /* de speler rijdt de haas in een echte ren: vanaf .9 s, tot de eerste hond binnen is */
      const grey = this.ras === 'greyhound'; this.gapRecht = grey ? 22 : 17.5; this.gapBocht = baan.arm ? this.gapRecht : Math.max(this.gapRecht, klos(R).ver); this.gapWijd = 2.5; this.gapDoel = this.doelBij(this.s0); this.haas = { s: this.s0 + 11 - 11 * (KLEP.weg - .1), v: 11 }; /* de honden wachten op de klep, dus de haas komt net zoveel later langs */ this.weer = !this.haasHand && o.weer || DROOG; this.plassen = plassen(baan, this.weer); this.nat = this.weer.nat; this.flits = o.flits ? this.s0 + afstand * o.flits : 0; /* onweer: vanaf hier wordt de ren stilgelegd */ this.breuk = o.breuk && !this.flits && !baan.arm ? { soort: o.breuk.soort, s: this.s0 + afstand * o.breuk.u } : null; /* de plek waar het touw breekt of de vacht achter een klos haakt */ this.veilig = !!o.veilig; this.gapGoed = 0; this.gapTijd = 0;
      this.d = veld.map((h, i) => {
        const k = kracht(h, t), W = warmte(h.warm, k.start, h.inl && h.inl.t === t ? h.inl.kou : .5), l = h.leer, dom = !!h.eigenwijs && !this.haasHand && Math.random() < h.eigenwijs, kiesUit = o2 => { const e = Object.entries(o2); if (Math.random() < .5 / (1 + l.n * .18)) return kies(e)[0]; return e.sort((a, b) => (b[1][0] + Math.random() * .05) - (a[1][0] + Math.random() * .05))[0][0]; };
        if (dom) k.inzicht *= .35; const dag = dagvorm(h, t), ren = rondevorm(), vv = dag * VORMMAAT.dag + ren * VORMMAAT.ronde + plus(h, t, 'v') + (globalThis.Leven?.extraV(h, baan.id, veld) || 0);
        const mom0 = this.haasHand ? '' : kiesMoment(k, h, t), mom = h.turbo && /start$|vroeg/.test(mom0) ? '' : mom0, sloom = h.turbo ? rnd(...TURBO.los) : 0; /* de ene keer komt de turbo vlotter los dan de andere */
        const vm = (grey ? 17 : 14.5) + .0225 * WEEG.top.mid + WEEG.top.punt * (k.top - WEEG.top.mid) + (grey ? 0 : clamp(cm(h) - 49.5, -4, 4) * .028) + gauss() * .09 + vv + (h.turbo ? TURBO.plus : 0);
        return { h, i, k, naam: h.naam, s: this.s0 - START.hok, v: 0, lat: 1.0 + i * .98, latD: 1.0 + i * .98, vl: 0, e: W.e * (1 - (1 - TREK.e) * (h.inl && h.inl.t === t ? trekLast(h.inl.trek) : 0)), vm: vm * W.v * .9895, dag, ren, mom, momS: this.s0 + 45 + rnd(afstand * .5), momT: 0, spurt: SPURT.laatst + rnd(SPURT.m - SPURT.laatst), reactie: START.klep + W.traag + clamp(START.traag - k.start * START.punt + gauss() * START.spreid * (h.echt ? LOTJESTART.spreid : 1) - ren * .025, .03, .55) + (mom === 'superstart' ? -.055 : mom === 'slechtestart' ? .17 : mom === 'tevroeg' ? rnd(...START.vroeg) : 0) - (h.turbo ? TURBO.vlug * Math.max(0, 1 - sloom) : 0), acc: ((grey ? 4.9 : 4.6) + k.start * .028 + (k.sterk - WEEG.sterk.mid) * WEEG.sterk.punt + gauss() * START.trek * (h.echt ? LOTJESTART.spreid : 1) + (h.turbo ? Math.max(0, 1 - sloom) * .5 : 0)) * W.acc, sloom, dom, lijn: dom ? 'binnen' : kiesUit(l.lijn), tempo: h.echt && afstand > 400 ? 'sparen' : kiesUit(l.tempo), denk: 'wacht', waaier: h.ruim && Math.random() < RUIM.kans, nx: rnd(.1), rem: 1, stoot: 0, tijd: 0, top: 0, ingesloten: 0, neiging: grey ? 0 : neiging(h), stoort: 0, loert: 0, hinder: 0, storen: 0, gehinderd: 0, plas: 0, glij: 0, gleed: 0, bles: Math.random() < VALBLES ? 1 : 0, rek: kies(RUST.verrek), vuil: Math.min(.5, h.vuil && h.vuil.t === t ? h.vuil.v * .5 : 0), regen: natAanleg(h), slim: clamp((k.inzicht - 48) / 38, 0, 1) };
      });
      for (const d of this.d) d.reactie = Math.max(KLEP.weg, d.reactie); // niemand gaat weg voor de klep hoog genoeg is
      if (o.hand) for (const d of this.d) if (o.hand(d.h)) { // de speler stuurt: wat kan deze hond vandaag, en wat is er al op
        const b = inzetbaar(d.h, t, 'boost'), z = inzetbaar(d.h, t, 'opzij'); if (b) { if (gebruikt(d.h, t, 'boost')) d.boostWeg = b; else { d.kanBoost = b; d.boostT = 0; } } d.kanLicht = 1; d.opzijT = 0; d.stappen = []; if (z) { if (gebruikt(d.h, t, 'opzij')) d.opzijWeg = z; else d.kanOpzij = z; }
      }
      if (!this.haasHand && !o.veilig && !this.breuk) { // wie valt of een spier scheurt, en waar op de baan
        let vallers = 0; for (const d of this.d) { const inl = d.h.inl, k = scheurKans(d.h.warm, inl && inl.t === t && inl.nw), valt = Math.random() < VALKANS, scheurt = Math.random() < k, teen = Math.random() < TEENKANS; if (valt && vallers < Math.min(2, this.d.length - 1)) { vallers++; d.ramp = 'val'; d.rampS = this.s0 + 25 + rnd(afstand - 55); } else if (scheurt) { d.ramp = Math.random() < SCHEURT ? 'scheur' : 'verrek'; d.rampS = this.s0 + afstand * rnd(.5, .85); } else if (teen) { d.ramp = 'teen'; d.rampS = this.s0 + afstand * rnd(.2, .85); } if (d.ramp) d.mom = ''; }
      }
      if (!this.haasHand && !o.veilig && !this.flits && !this.breuk && o.geheim) for (const d of this.d) { const q = !this.ont && o.geheim(d.h); if (q) { // hier komt een verborgen supertalent eruit, op een plek die erbij past
        const L = this.baan.L, Rr = this.sFin - this.s0; let s = q.e === 'start' ? this.s0 + 2.6 : this.sFin - ({ top: 62, duur: 78, hart: 86, inzicht: 118, sterk: 104 }[q.e] || 80); if (q.e === 'bocht') { s = this.sFin - 40; while (s > this.s0 + 40 && !this.bocht(s)) s -= 2; s -= 18; } this.ont = { i: d.i, e: q.e, s: Math.max(s, this.s0 + 2.6), op: plafond({ ...d.h.gen, [q.e]: q.w })[q.e] * .86, t: 0 }; if (q.e === 'start') { d.reactie = START.klep + .06; d.acc += .8; } d.ramp = ''; d.mom = ''; d.neiging = 0; d.dom = false; } }
      if (!this.haasHand) this.band = { t: [], haas: [], d: [], haas0: { ...this.haas }, d0: this.d.map(d => ({ ...d })) };
    }
    /* hoe ver de haas voor hoort te lopen als de eerste hond op s is (Jeroen, 26-12-2026: "ja", in de bocht verder vooruit). Hij loopt al uit voordat hij zelf de bocht in gaat, en komt terug als hij er weer uit is */
    doelBij(s) { const { L, R } = this.baan, B = Math.PI * R, H = L + B, G = this.gapBocht, m0_ = m0(this.baan); let u = 0; for (let j = Math.floor((s - L) / H) - 1, c; (c = L + j * H) < Math.min(s + 60, this.sFin ?? 1e9); j++) { const e = c + B; if (e > m0_ + 5) u = Math.max(u, Math.min(1, (s - Math.max(c, m0_) + G + 25) / 25, (e - G + 22 - s) / 22)); } return this.gapRecht + (G - this.gapRecht) * Math.max(0, u); }
    kopS() { return Math.max(...this.d.filter(d => !d.val).map(d => d.s)); }
    // in welke plas (1) of modderplek (2) staat een hond op deze plek? De uitlopers naar de starthokken blijven vrij
    plasOp(s, lat) { if (s < m0(this.baan)) return 0; const ro = this.ronde; for (const p of this.plassen) { const x = ((s - p.s) % ro + ro * 1.5) % ro - ro / 2; if (x > -p.a && x < p.a && (x * x) / (p.a * p.a) + (lat - p.lat) ** 2 / (p.b * p.b) < 1) return p.modder ? 2 : 1; } return 0; }
    // hoeveel water en modder ligt er de komende meters op deze lijn?
    plasVoor(s, lat) { const ro = this.ronde; let m = 0; for (const p of this.plassen) { const x = ((p.s - s) % ro + ro * 1.5) % ro - ro / 2; if (x > -.5 && x < 15 && s + x >= m0(this.baan)) { const in_ = p.b + .22 - Math.abs(lat - p.lat); if (in_ > 0) m = Math.max(m, (p.modder ? 1.35 : 1) * Math.min(1, in_ / .35)); } } return m; }
    bocht(s) { const { L, R } = this.baan, B = Math.PI * R; if (this.baan.naast && s < m0(this.baan)) return false; if (this.baan.thuis ? s < L + B : s < 0) return s > m0(this.baan); s = ((s % this.ronde) + this.ronde) % this.ronde; return (s >= L && s < L + B) || s >= 2 * L + B; }
    laatsteBocht(s) { if (!this.bocht(s)) return false; const n = s + Math.PI * this.baan.R; return n > this.sFin || !this.bocht(n) && n + this.baan.L + 5 > this.sFin; }
    // ruimte in rijbaan `lat` voor hond d, tot de eerste hond ervoor
    vrij(d, lat) { let m = 14, w = null; for (const q of this.d) if (q !== d && !q.uit) { const a = q.s - d.s; if (a > -.75 && a < m && Math.abs(q.lat - lat) < .44) { const x = Math.max(0, a - .2); const rem = q.v < d.v + .35 ? x : x + 5; if (rem < m) { m = rem; w = q; } } } return [m, w]; }
    besluit(d) { // de hond kijkt vooruit, weegt rijbanen af en kiest
      const inz = d.k.inzicht / 100, vast = clamp((d.k.hart - 18) / 52, 0, 1) /* verteld door Jeroen: hoe haasvaster, hoe meer een hond de korte weg naar de haas kiest */, bocht = this.bocht(d.s) || this.bocht(d.s + 16), rest = this.sFin - d.s, ruim = d.h.ruim && this.laatsteBocht(d.s + 4), wens = ruim ? RUIM.lijn : (bocht ? { binnen: .7, midden: .8, buiten: 1.05 } : { binnen: .75, midden: .95, buiten: 1.4 })[d.lijn] + (1 - vast) * .7; let best = -99, bl = d.lat, bw = null, br = 0;
      const [nu, voor] = this.vrij(d, d.lat);
      for (const o of d.dom ? [0, -.7] : [0, -.7, .7, -1.4, 1.4, -2.1, 2.1]) { /* een eigenwijze hond wil alleen naar binnen en loopt zich dan vast achter een ander */ const lat = clamp(d.lat + o, .6, BREED - .5); let [r, w] = this.vrij(d, lat); for (const q of [.5]) r = Math.min(r, this.vrij(d, (d.lat + lat) / 2)[0] + 2); const p = Math.min(r, INZICHT.ver[0] + inz * INZICHT.ver[1]) * .42 - Math.abs(o) * .34 - (ruim ? Math.abs(lat - RUIM.lijn) * .8 : (bocht ? Math.max(lat, .8) * (2 + .4 * d.k.bocht / 100) : Math.max(lat, .8) * 1.25) * (.45 + inz * .3 + vast * .8)) - Math.abs(lat - wens) * .24 - (this.nat && d.slim ? this.plasVoor(d.s, lat) * d.slim * NAT.spoor : 0) + gauss() * Math.max(.05, .95 - inz) * INZICHT.mis; if (p > best) { best = p; bl = lat; bw = w; br = r; } }
      // Lotje (verteld door Jeroen): waaiert vaak uit naar rechts bij het uitkomen van de bocht, om als eerste bij de zandbak te zijn. Hoe vaak en hoe ver staat in RUIM
      const waaier = d.waaier && !d.f && rest < this.baan.L * (this.baan.f || .85) + 16; if (waaier) { const uit = Math.min(RUIM.max, d.lat + RUIM.ver); if (this.vrij(d, d.lat + .7)[0] > .6) bl = Math.max(bl, uit); else bl = Math.max(bl, d.lat); }
      const oud = d.denk; d.latD = bl; d.voor = voor; if (nu < 4 && br > nu + 2 && Math.abs(bl - d.lat) > .3 && !(d.gat > 0) && this.t > 1.5 && !d.f) { const slot = rest < d.spurt, w = slot ? this.vrij(d, d.lat)[1] : null; if (!slot) { d.gat = INZICHT.duur; d.slot = 0; } else if (w && !(d.langs = d.langs || []).includes(w)) { d.langs.push(w); d.gat = INZICHT.slotduur; d.slot = 1; } } /* hij gaat om de hond voor hem heen */
      if (d.stoort > 0 || d.loert > 0) d.denk = d.stoort > 0 ? 'storen' : 'loert'; else if (d.hinder > 0) { d.denk = 'gestoord'; d.latD = clamp(d.lat + (d.lat > d.wie.lat ? .5 : -.5), .4, BREED - .4); } else if (this.t < 2) d.denk = 'start'; else if (d.wijd > 0) d.denk = 'wijd'; else if (d.stoot > 0) d.denk = 'stoot'; else if (d.tik > 0) d.denk = 'tik'; else if (d.stevig > 0) d.denk = 'stevig'; else if (this.nat && d.slim > .2 && Math.abs(bl - d.lat) > .3 && this.plasVoor(d.s, d.lat) > .5 && !this.plasVoor(d.s, bl)) { d.denk = 'omplas'; d.omheen = (d.omheen || 0) + (oud === 'omplas' ? 0 : 1); } else if (waaier) d.denk = 'waaier'; else if (nu < 1.6 && Math.abs(bl - d.lat) < .3) d.denk = 'in'; else if (nu < 5 && bl - d.lat > .5) d.denk = 'buitenom'; else if (nu < 5 && d.lat - bl > .5) d.denk = 'binnendoor'; else if (d.e < .16) d.denk = 'op'; else if (rest < 85 && d.e > .2) d.denk = 'eind'; else if (bocht) d.denk = d.lat < 1.3 ? 'reling' : 'bocht'; else if (this.stand()[0] === d) d.denk = 'kop'; else d.denk = d.dom ? 'eigenwijs' : d.tempo === 'sparen' ? 'sparen' : 'jaag';
      if (d.hink) d.denk = 'hink'; else if (d.opzijT > 0) { d.latD = d.opzijLat; d.denk = d.opzijK < 0 ? 'links' : 'rechts'; } else if (d.boostT > 0) d.denk = 'boost';
      if (d.denk !== oud) this.log.push({ t: this.t, i: d.i, denk: d.denk, wie: (d.stoort > 0 || d.loert > 0 || d.hinder > 0 ? d.wie : voor || bw || {}).naam });
    }
    // klaar als elke hond binnen is of gevallen
    get over() { return this.klaar.length + this.d.filter(d => d.val).length >= this.d.length; }
    stand() { return [...this.d].sort((a, b) => (a.val ? 1 : 0) - (b.val ? 1 : 0) || (a.f || 99) - (b.f || 99) || b.s - a.s); }
    magBoost(i) { const d = this.d[i]; return !this.stil && !!d && !!d.kanBoost && !d.boostOp && !d.f && !d.val && !d.hink && this.t > 2 && d.e > .05; }
    boost(i) { if (!this.magBoost(i)) return false; const d = this.d[i]; zetIn(d.h, this.dag, 'boost'); d.boostOp = 1; d.boostX = d.kanBoost === 1 ? MINI.deel : 1; d.boostT = BOOST.duur; d.boostS = this.sFin - d.s; this.log.push({ t: this.t, i, denk: 'boost', moment: 1 }); return true; }
    // k = -1 naar links (naar de reling), 1 naar rechts. groot = de stap van één keer per wedstrijddag, anders de lichte stap van één keer per ren
    magOpzij(i, k, groot) { const d = this.d[i]; return !this.stil && !!d && (groot ? !!d.kanOpzij && !d.opzijOp : !!d.kanLicht && !d.lichtOp) && !(d.opzijT > 0) && !d.f && !d.val && !d.hink && !(d.stoort > 0 || d.loert > 0) && !!d.ontsnapt && this.t > 1 && (k < 0 ? d.lat > .9 : d.lat < BREED - .9); }
    opzij(i, k, groot) { if (!this.magOpzij(i, k, groot)) return false; const d = this.d[i], X = groot ? OPZIJ : LICHT; if (groot) { zetIn(d.h, this.dag, 'opzij'); d.opzijOp = k; } else d.lichtOp = k; d.opzijK = k; d.opzijRaak = 0; d.opzijX = X.deel || 1; d.opzijT = OPZIJ.duur; d.opzijLat = clamp(d.lat + k * X.breed, .5, BREED - .5); d.stappen.push(d.stap = { k, groot: groot ? 1 : 0, pl: this.stand().indexOf(d) }); d.opzijNut = this.vrij(d, d.lat)[0] < OPZIJ.dicht && this.vrij(d, d.opzijLat)[0] > OPZIJ.dicht ? 1 : 0; /* er zat een hond voor, en ernaast is het vrij: dan trekt je hond door */ d.stap.nut = d.opzijNut; d.nx = 0; return true; }
    // het touw breekt of de vacht blijft achter een klos hangen (verteld door Jeroen, 26-12-2026). De vacht ligt stil en de honden halen hem in. Wie haasvast is, stopt erbij; een ander schiet er eerst voorbij
    breek() { const H = this.haas; this.stil = this.t; this.stilOm = this.breuk.soort; this.stilS = H.s + H.v * H.v / 2 / BREUK.rem[this.stilOm]; for (const d of this.d) { d.trouw = Math.random() < clamp((d.k.hart - 25) / 55, .15, .95); d.door = d.trouw ? 0 : rnd(8, 20); d.stoort = d.loert = d.hinder = d.boostT = d.opzijT = d.momT = 0; d.denk = 'breuk'; } }
    naBreuk(dt) {
      this.t += dt; const H = this.haas, l = this.d.filter(d => !d.val).sort((a, b) => b.s - a.s), hl = this.latHaas ? this.latHaas(this.stilS) : 3; H.v = Math.max(0, H.v - BREUK.rem[this.stilOm] * dt); H.s = Math.min(this.stilS, H.s + H.v * dt); if (!H.v) H.s = this.stilS; this.gap = H.s - (l[0] || H).s;
      l.forEach((d, n) => { d.tijd = this.t; if (d.bij) return; const rest = this.stilS - d.s, naar = d.trouw ? clamp(hl + (d.i - 2.5) * .3, .6, BREED - .6) : hl > BREED / 2 ? Math.max(.7, hl - 1.9 - d.i % 3 * .5) : Math.min(BREED - .7, hl + 1.9 + d.i % 3 * .5), ql = d.lat; if (rest < 34) d.lat += clamp(naar - d.lat, -2.6 * dt, 2.6 * dt); d.vl = dt > 0 ? (d.lat - ql) / dt : 0;
        const voor = l.slice(0, n).find(q => !q.bij && Math.abs(q.lat - d.lat) < .55 && q.s - d.s < 1.8), wil = d.trouw ? 15 : Math.sqrt(Math.max(0, 2 * 7.5 * (rest + d.door))); d.v += clamp(Math.min(wil, voor ? voor.v : 99, Math.max(d.v, 13.5)) - d.v, -11 * dt, 3 * dt); d.s += Math.max(0, d.v) * dt; if (d.trouw ? rest < 11 : rest < 0 && d.v < 2.4) d.bij = this.t; if (!d.trouw && rest < -1) d.denk = 'voorbij'; });
      for (const d of this.d) if (d.val) d.val += dt; return false;
    }
    // de ren is stilgelegd: de haas remt af, en de honden draven uit tot ze bij hem zijn
    uitrollen(dt) {
      this.t += dt; const H = this.haas, l = this.d.filter(d => !d.val).sort((a, b) => b.s - a.s); H.v = Math.max(0, H.v - 6 * dt); H.s += H.v * dt; this.gap = H.s - (l[0] || H).s;
      l.forEach((d, n) => { const voor = l.slice(0, n).find(q => Math.abs(q.lat - d.lat) < .55), eind = Math.min(H.s - .5 - d.i % 3 * .45, voor ? voor.s - 1.4 : 1e9); d.v += clamp(Math.min(eind > d.s ? Math.sqrt(13 * (eind - d.s)) : 0, Math.max(d.v, 4)) - d.v, -10 * dt, 4 * dt); d.s += d.v * dt; d.tijd = this.t; d.stoort = d.loert = d.hinder = d.boostT = d.opzijT = d.momT = 0; d.denk = 'onweer'; });
      for (const d of this.d) if (d.val) d.val += dt; return false;
    }
    // wie niet meer kijkt, bewaart wat hij nog niet had ingezet
    laatLos() { for (const d of this.d) d.kanOpzij = d.kanBoost = d.kanLicht = 0; }
    stap(dt = STAP) {
      if (this.bron) return this.speelAf(dt); const r = this.loop(dt);
      if (this.band) { const b = this.band; b.t.push(this.t); b.haas.push(this.haas.s, this.haas.v, this.gap); b.d.push(this.d.map(d => { const x = BAND.map(k => d[k]); x.push(d.wie ? d.wie.i : -1); return x; })); } return r;
    }
    // dezelfde ren nog een keer, precies zoals hij liep: een koers die de band afspeelt
    herhaal() { /* weer en plassen gaan mee met Object.assign */ const b = this.band, K = Object.create(Koers.prototype); Object.assign(K, this, { bron: b, band: null, t: 0, j: 0, log: [], klaar: [], bronLog: this.log, haas: { ...b.haas0 }, d: b.d0.map(d => ({ ...d })) }); for (const k of ['wacht', 'wacht0', 'naloop', 'uitloop', 'op', 'mij', 'bak', 'oog', 'volg']) delete K[k]; return K; }
    speelAf(dt) {
      const b = this.bron, T = b.t, n = T.length - 1; if (this.t + dt > T[n]) { this.bron = null; if (this.t < T[n]) dt = this.t + dt - T[n]; this.zetBand(n, n, 0); this.t = T[n]; return this.loop(dt); }
      this.t += dt; while (this.j < n && T[this.j + 1] <= this.t) this.j++; const j = this.j; if (this.t < T[0]) return false; this.zetBand(j, Math.min(n, j + 1), clamp((this.t - T[j]) / Math.max(1e-6, T[Math.min(n, j + 1)] - T[j]), 0, 1)); return this.over;
    }
    get duur() { const b = this.bron || this.bronOud; return b ? b.t[b.t.length - 1] : 0; }
    // vooruit- of terugspoelen (wens van Jeroen, 26-12-2026): zet de band op t seconden na de start
    zoek(t) {
      const b = this.bron || this.bronOud; if (!b) return false; const T = b.t, n = T.length - 1; t = clamp(t, 0, T[n] - 1e-3); let j = 0, k = n; while (j < k) { const m = (j + k + 1) >> 1; if (T[m] <= t) j = m; else k = m - 1; }
      this.bron = b; this.t = t; this.j = j; this.klaar = []; this.log = []; this.sprong = (this.sprong || 0) + 1; for (const d of this.d) d.zicht = null;
      if (t < T[0]) { this.bronOud = b; Object.assign(this.haas, b.haas0); this.d.forEach((d, i) => { for (const k2 of BAND) d[k2] = b.d0[i][k2]; d.wie = undefined; }); } else this.zetBand(j, Math.min(n, j + 1), clamp((t - T[j]) / Math.max(1e-6, T[Math.min(n, j + 1)] - T[j]), 0, 1)); return true;
    }
    zetBand(j, q, u) {
      const b = this.bron || this.bronOud, tus = (a, c) => a + (c - a) * u; this.bronOud = b; this.haas.s = tus(b.haas[j * 3], b.haas[q * 3]); this.haas.v = b.haas[j * 3 + 1]; this.gap = b.haas[j * 3 + 2];
      this.d.forEach((d, i) => { const x = b.d[j][i], y = b.d[q][i]; BAND.forEach((k, m) => { d[k] = m < VLOEI ? tus(x[m], y[m]) : x[m]; }); d.wie = x[BAND.length] >= 0 ? this.d[x[BAND.length]] : undefined; if (d.f && !this.klaar.includes(d)) { this.klaar.push(d); this.klaar.sort((p, r) => p.f - r.f); } });
      while (this.log.length < this.bronLog.length && this.bronLog[this.log.length].t <= this.t) this.log.push(this.bronLog[this.log.length]);
    }
    loop(dt) {
      if (this.stil) return this.stilOm ? this.naBreuk(dt) : this.uitrollen(dt); this.t += dt; const { R } = this.baan, veld = this.d.filter(d => !d.val), kop = Math.max(...veld.map(d => d.s)), H = this.haas, gap = H.s - kop; this.gapDoel = this.doelBij(kop); if (this.flits && kop > this.flits) { this.stil = this.t; this.stilS = H.s + H.v * H.v / 12; /* hier komt de haas tot stilstand */ }
      if (!this.haasHand && !(this.dienst && this.t > .9) || this.klaar.length) H.v += clamp((this.gapDoel - gap) * 1.7 + (Math.max(...veld.map(d => d.v)) - H.v) * 2.4, -9, 9) * dt; else H.v += ((this.gas ? 8.5 : -7.2) + (Math.max(...veld.map(d => d.v)) - H.v) * (this.dienst ? 1 : 0)) * dt; /* de motor zakt vanzelf naar het tempo van de honden terug, zodat een mens hem kan bijhouden */ H.v = clamp(H.v, 3.5, 21.5); H.s += H.v * dt; if (this.breuk && !this.stil && H.s >= this.breuk.s) this.breek();
      const g0 = this.gapDoel - this.gapWijd, g1 = this.gapDoel + this.gapWijd; if (this.t > 1.6 && !this.klaar.length) { this.gapTijd += dt; if (gap >= g0 && gap <= g1) this.gapGoed += dt; }
      const trek = gap > g1 + 1 ? 1 - Math.min(.3, (gap - g1 - 1) * .022) : gap < g0 ? 1 + Math.min(.03, (g0 - gap) * .004) : 1; this.gap = gap;
      for (const d of this.d) {
        if (this.t < d.reactie) continue;
        if (d.ramp && !d.rampOp && !d.f && d.s > d.rampS) { d.rampOp = 1; d.denk = d.ramp === 'val' ? 'val' : d.ramp === 'teen' ? 'teen' : 'hink'; if (d.ramp === 'val') { d.val = dt; d.stoort = d.loert = d.hinder = 0; } else if (d.ramp === 'teen') d.teen = 1; else d.hink = d.ramp === 'scheur' ? 2 : 1; this.log.push({ t: this.t, i: d.i, denk: d.ramp, moment: 1 }); }
        if (d.val) { // over de kop, uitglijden, opstaan en daarna hinkend naar de buitenkant van de baan
          d.val += dt; d.uit = d.val > 1 ? 1 : 0; d.v = Math.max(0, d.v - 11 * dt); d.s += d.v * dt; if (d.v > 0) d.lat = clamp(d.lat + .5 * dt, .4, BREED - .5); else if (d.val > 4 && d.lat < BREED - .5) { d.lat += .7 * dt; d.s += .3 * dt; } d.tijd = this.t; continue;
        }
        const k = d.k, inB = this.bocht(d.s), rest = this.sFin - d.s; d.nx -= dt; if (d.nx <= 0) { d.nx = Math.max(.09, .16 + rnd(.08) + (INZICHT.mid - k.inzicht) / 100 * INZICHT.traag); this.besluit(d); }
        if (!d.ontsnapt && d.s > this.s0 + 1.4) d.ontsnapt = 1;
        // tempo: sparen kost eerst wat, geeft aan het eind over
        let eff = d.tempo === 'sparen' && rest > 120 ? .982 : 1; const moeF = d.e > .22 ? 1 : 1 - .115 * (1 - Math.max(0, d.e) / .22) * clamp(1 - (k.hart - SPURT.mid) * SPURT.taai, .45, 1.5);
        let v = d.vm * (1 + (k.hart - WEEG.hart.mid) * WEEG.hart.punt) * eff * moeF * (trek + (1 - trek) * k.hart / 260), x = 1; if (d.h.turbo) { x = clamp((TURBO.rest + 12 - rest) / TURBO.over, 0, 1); v *= 1 - (TURBO.laag + TURBO.extra * d.sloom) * (1 - x); if (x > .3 && !d.turboOp && !d.hink) { d.turboOp = 1; this.log.push({ t: this.t, i: d.i, denk: 'turbo', moment: 1 }); } } /* komt langzaam op toeren */ { const ach = (kop - d.s) * (d.h.turbo ? x : 1); v *= START.rem * WIND + (d.duw > 1 || d.gehinderd || d.storen || d.mom === 'slechtestart' ? Math.min(JAAGMAX, ach * JAAG) : Math.min(JAAGNAMAX, ach * JAAGNA)); } if (rest < d.spurt && !d.f) { d.duel = 0; for (const q of veld) if (q !== d && !q.hink) d.duel = Math.max(d.duel, clamp((SPURT.bij - Math.abs(q.s - d.s)) / (SPURT.bij - 1), 0, 1) * (q.s > d.s ? 1 : SPURT.kop)); v *= SPURT.basis + (k.hart - SPURT.mid) * SPURT.hart + (k.fel - SPURT.mid) * SPURT.fel + (k.fel - SPURT.laf) * SPURT.nek * d.duel;
          if (!d.vocht && d.duel > .5 && rest < 62 && k.fel > SPURT.vanaf && !d.hink && (d.i === this.mij || !this.vocht && d.s > kop - 3)) { d.vocht = 1; if (d.i !== this.mij) this.vocht = 1; this.log.push({ t: this.t, i: d.i, denk: 'strijd', moment: 1 }); } } /* een felle hond laat zien dat hij vecht: je eigen hond altijd, van de anderen alleen de eerste */
        if (d.h.turbo && x > 0 && !d.f) { let m = 0; for (const q of veld) if (q !== d && q.v > m) m = q.v; v = Math.min(v, m + TURBO.mee); }
        const krap = inB ? clamp(1 - (d.lat - .4) / 3.2, 0, 1) : 0; if (inB) v *= .998 + .00015 * WEEG.bocht.mid + (k.bocht - WEEG.bocht.mid) * WEEG.bocht.punt * Math.pow(WEEG.bocht.straal / R, 4) - krap * (1 - k.bocht / 100) * KRAP; if (d.wijd > 0) { d.wijd -= dt; v *= .95; }
        if (this.nat) { // natte baan: gras wordt glad, zand wordt zwaar. In een bocht door een plas of modder: een kleine kans om weg te glijden en een nog kleinere om te vallen (Jeroen)
          const zand = this.baan.grond === 'zand'; v *= 1 + (NAT.hond * d.regen - (zand ? NAT.zand * (1.25 - k.sterk * .005) : NAT.gras)) * this.nat; if (zand) d.e -= dt * .0035 * this.nat; d.vuil = Math.min(1, d.vuil + dt * .012 * this.nat); const p = d.ontsnapt ? this.plasOp(d.s, d.lat) : 0;
          if (p) { v *= 1 - (p > 1 ? NAT.modder : NAT.plas) * (1 - .45 * d.regen); d.vuil = Math.min(1, d.vuil + dt * (p > 1 ? 2.2 : .8)); if (!d.plas && inB && d.v > 8 && !d.f) { const kans = (p > 1 ? NAT.glijmodder : NAT.glij) * (1.5 - k.bocht / 100) * (1 - .4 * d.regen), u = Math.random(); if (u < kans * NAT.val && !this.veilig && !this.d.some(q => q.val)) { d.ramp = 'val'; d.rampOp = 1; d.val = dt; d.gleed = 2; d.stoort = d.loert = d.hinder = 0; d.denk = 'val'; this.log.push({ t: this.t, i: d.i, denk: 'glijval', moment: 1 }); d.plas = p; continue; } if (u < kans) { d.glij = .75; d.gleed = d.gleed || 1; d.wijd = Math.max(d.wijd || 0, .45); d.nx = 0; this.log.push({ t: this.t, i: d.i, denk: 'glij', moment: 1 }); } } } d.plas = p; if (d.glij > 0) { d.glij -= dt; v *= .94; }
        }
        if (this.ont && this.ont.i === d.i) { const O = this.ont; if (!O.t && d.s > O.s && !d.f) { O.t = this.t; d.talT = GEHEIM.duur; const x = Math.max(0, O.op - k[O.e]); k[O.e] += x; if (O.e === 'top') d.vm += WEEG.top.punt * x; this.log.push({ t: this.t, i: d.i, denk: 'talent', moment: 1 }); } if (d.talT > 0) { d.talT -= dt; v *= GEHEIM.v; } }
        if (d.mom) { const M = MOMENT[d.mom]; if (!d.momOp && !d.f && (M.bij === 'start' || M.bij === 'bocht' && inB && this.laatsteBocht(d.s) || M.bij === 'eind' && rest < 82 || d.s > d.momS && (M.bij === 'los' || !inB && rest > 40))) { d.momOp = 1; d.momT = M.duur; this.log.push({ t: this.t, i: d.i, denk: d.mom, moment: 1 }); if (d.mom === 'wijdebocht') { d.wijd = .9; d.nx = 0; } if (d.mom === 'misstap') d.stoot = Math.max(d.stoot, .5); } if (d.momT > 0) { d.momT -= dt; v *= M.v; } }
        if (d.gat > 0) { d.gat -= dt; v *= 1 + (k.inzicht - INZICHT.mid) * (d.slot ? INZICHT.slot : INZICHT.gat); }
        if (d.opzijT > 0) { d.opzijT -= dt; d.latD = d.opzijLat; if (d.opzijNut) v *= 1 + (OPZIJ.v - 1) * d.opzijX; }
        if (d.boostT > 0) { d.boostT -= dt; v *= 1 + (BOOST.v - 1) * d.boostX; d.e -= BOOST.adem * d.boostX / BOOST.duur * dt; }
        // binnenbocht: korter, maar wie te weinig bochtenwerk heeft vliegt eruit
        if (krap > .45 && d.ontsnapt && !(d.wijd > 0) && d.v > d.vm * .9 && Math.random() < dt * krap * Math.pow(1 - k.bocht / 100, 2) * .22) { d.wijd = .8; d.nx = 0; d.uitgevlogen = (d.uitgevlogen || 0) + 1; } const [rm, w] = this.vrij(d, d.lat); d.rem = 1; if (w && w.val) { if (rm < 1.15) v *= .93; } else if (rm < 1.15 && w && w.s > d.s + .05 && d.ontsnapt && !(w === d.wie && (d.loert > 0 || d.stoort > 0))) { v = Math.min(v, w.v * (.985 + rm * .012 + (k.inzicht - INZICHT.mid) * INZICHT.hak)); d.ingesloten += dt; d.rem = 0; } // alleen wie echt voor je loopt houdt je op: anders remmen twee honden naast elkaar elkaar af
        if (d.stoot > 0) { d.stoot -= dt * (.5 + k.fel * .002 + k.sterk * .0075); v *= .86 + (k.sterk - 55) * .0011; } if (d.tik > 0) { d.tik -= dt; if (!(d.stoot > 0)) v *= 1 - DUW.deel * (.14 - (k.sterk - 55) * .0011); } if (d.stevig > 0) d.stevig -= dt;
        if (d.loert > 0 || d.stoort > 0) {
          const q = d.wie, half = STOOR.half * (q.h.maat || 1), x = q.s - (q.tijd === this.t ? q.v * dt : 0) - d.s + STOOR.bek, /* x = hoe ver de bek achter de neus van de ander zit, op hetzelfde moment gemeten */ bij = x >= 0 && x <= half && Math.abs(q.lat - d.lat) <= STOOR.zij, ds = x - half / 2;
          v = Math.max(v * .9, Math.min(v * (d.stoort > 0 ? .985 : 1), q.v * (1 + clamp(ds * .3, -.1, .08)))); d.latD = clamp(q.lat + q.vl * .3 + (d.lat > q.lat ? STOOR.naast : -STOOR.naast), .4, BREED - .4);
          if (d.stoort > 0) { d.stoort -= dt; d.mis = bij ? 0 : d.mis + dt; if (d.mis > .4) d.stoort = 0; /* de ander is ontsnapt */ } else { d.loert -= dt; if (bij) { d.loert = d.mis = 0; d.storen = 1; /* een sterke hond schudt hem eerder af */ d.stoort = rnd(1.1, 1.9) * clamp(1.3 - q.k.sterk * .0055, .7, 1.3); q.gehinderd = 1; q.wie = d; d.nx = q.nx = 0; } }
          if (d.stoort > 0 && bij) { if (!(q.hinder > 0)) q.nx = 0; q.hinder = .08; } if (q.f || q.val || d.f) d.stoort = d.loert = 0;
        }
        if (d.hinder > 0) { d.hinder -= dt; v *= .945 + (k.sterk - 55) * .0006; }
        // wie aanleg heeft om te storen, loert soms naar een hond vlak bij zich. Storen gebeurt hooguit één keer per ren
        if (!d.storen && !(d.loert > 0) && d.neiging > .03 && this.t > 3 && rest > 12 && Math.random() < dt * Math.pow(d.neiging, 1.8) * STOOR.kans) { const q = this.d.filter(x => x !== d && !x.f && !x.val && !(x.stoort > 0) && Math.abs(x.s - d.s) < STOOR.ver && Math.abs(x.lat - d.lat) < STOOR.ver).sort((x, y) => Math.hypot(x.s - d.s, x.lat - d.lat) - Math.hypot(y.s - d.s, y.lat - d.lat))[0]; if (q) { d.loert = STOOR.loert; d.wie = q; d.nx = 0; } }
        if (d.hink) v = Math.min(v, d.hink === 2 ? 8.4 : 10.5); else if (d.teen) v *= .97;
        const a = v > d.v ? Math.min(d.acc * (1 + START.sprong * clamp(1 - d.v / 6, 0, 1)) * (1 - Math.pow(d.v / (d.vm * 1.05), 2.6)) + (d.slot && d.gat > 0 ? 2 : rest < d.spurt && d.duel > .5 ? 1 : .25), (v - d.v) / dt) : Math.max(-6, (v - d.v) / dt); d.v += a * dt; if (d.f) d.v = Math.max(d.v - 2.2 * dt, d.hink ? 5 : 7);
        d.e -= dt * Math.pow(d.v / d.vm / .985, 5) * (.0535 - .00026 * WEEG.duur.mid - (k.duur - WEEG.duur.mid) * WEEG.duur.punt); d.top = Math.max(d.top, d.v);
        const span = .8 + k.bocht * .012, uit = inB ? (1 - k.bocht / 100) * (d.h.ruim ? RUIM.uit[0] + krap * RUIM.uit[1] : .06 + krap * .13) + (d.wijd > 0 ? .8 : 0) : 0; let doel = d.ontsnapt ? d.latD : d.lat; d.vl += clamp((doel - d.lat) * 3.2 + uit - d.vl, -5 * dt * span, 5 * dt * span); d.vl = clamp(d.vl, -1.7, 1.7); d.lat = clamp(d.lat + d.vl * dt, .4, BREED - .4);
        d.s += d.v * dt * (inB ? (R + .8) / (R + .8 + (d.lat - .8) * BUITEN) : 1); d.tijd = this.t;
        if (!d.f && d.s >= this.sFin) { d.f = this.t - (d.s - this.sFin) / d.v; d.v0f = d.v; d.latF = d.lat; this.klaar.push(d); this.klaar.sort((a, b) => a.f - b.f); }
      }
      // duwen: honden kunnen niet door elkaar heen
      for (let a = 0; a < 6; a++) for (let b = a + 1; b < this.d.length; b++) { const p = this.d[a], q = this.d[b], ds = p.s - q.s, dl = p.lat - q.lat; const dun = p.stoort > 0 && p.wie === q || q.stoort > 0 && q.wie === p ? .33 : .38; /* wie stoort, komt dichterbij */ if (Math.abs(ds) < .95 && Math.abs(dl) < dun && p.ontsnapt && q.ontsnapt && !p.uit && !q.uit) { const m = (dun - Math.abs(dl)) * .5 * Math.min(1, dt * 9), t = dl >= 0 ? 1 : -1, wijk = clamp(.5 + (q.k.sterk - p.k.sterk) * .009, .1, .9) /* de zwakste gaat het meest opzij */; p.lat = clamp(p.lat + 2 * m * wijk * t, .4, BREED - .4); q.lat = clamp(q.lat - 2 * m * (1 - wijk) * t, .4, BREED - .4); 
        // raakt een hond een ander bij de stap opzij, dan beslist hun kracht (wens van Jeroen): de zwakste raakt uit de pas, en hoe groter het verschil, hoe langer
        const st = p.opzijT > 0 && !p.opzijRaak ? p : q.opzijT > 0 && !q.opzijRaak ? q : null; if (st && !p.val && !q.val) { const an = st === p ? q : p, sch = st.k.sterk - an.k.sterk, wint = sch + gauss() * 9 > 0, z = wint ? an : st, y = wint ? st : an; st.opzijRaak = wint ? 1 : -1; if (st.stap) Object.assign(st.stap, { raak: st.opzijRaak, wie: an.i }); const flink = st.opzijX === 1 || Math.abs(sch) > DUW.stap; if (st.stap) st.stap.flink = flink ? 1 : 0; if (flink) { z.stoot = Math.max(z.stoot, .35 + clamp((y.k.sterk - z.k.sterk) * .014, 0, .6)); z.duw = (z.duw || 0) + 1; y.hield = (y.hield || 0) + 1; y.stevig = .8; } else { z.tik = DUW.tik; z.tikken = (z.tikken || 0) + 1; } if (!wint) { st.opzijT = 0; st.opzijNut = 0; st.nx = 0; } this.log.push({ t: this.t, i: z.i, denk: flink ? 'stoot' : 'tik', wie: y.naam }); continue; }
        const rel = Math.abs(p.vl - q.vl); if (rel > 1.05 && !p.val && !q.val && Math.random() < dt * 3) { const taai = x => x.k.sterk * .9 + x.k.inzicht * .3 + rnd(45), z = taai(p) < taai(q) ? p : q, y = z === p ? q : p; if (z.stoot <= 0 && !(y.stoot > 0) && !(z.tik > 0) && !(y.tik > 0)) { if (rel + (y.k.sterk - z.k.sterk) * DUW.kracht < DUW.flink) { z.tik = DUW.tik; z.tikken = (z.tikken || 0) + 1; this.log.push({ t: this.t, i: z.i, denk: 'tik', wie: y.naam }); continue; } z.stoot = .55; z.duw = (z.duw || 0) + 1; y.hield = (y.hield || 0) + 1; y.stevig = .8; this.log.push({ t: this.t, i: z.i, denk: 'stoot', wie: (z === p ? q : p).naam }); } } } }
      return this.over;
    }
    // officiële uitslag: wie stoorde, staat onderaan
    uitslag() { return [...this.klaar.filter(d => !d.storen), ...this.klaar.filter(d => d.storen), ...this.d.filter(d => d.val)]; }
    uit() { let n = 0; while (!this.stap() && n++ < 6000); return this.klaar; }
  }

  /* ---------- na de koers: leren, punten, klasse ---------- */
  function leer(h, d, plaats, verwacht) { const r = clamp((verwacht - plaats) / 3, -1, 1), L = h.leer; for (const [o, k] of [[L.lijn, d.lijn], [L.tempo, d.tempo]]) { const q = o[k]; q[1]++; q[0] += (r - q[0]) / Math.min(q[1], 6); } L.n++; const p = plafond(h.gen); h.k.inzicht += Math.max(0, p.inzicht - h.k.inzicht) * .045; h.k.hart += Math.max(0, p.hart - h.k.hart) * .02; }
  const stand = h => h.boek.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
  // na het seizoen van 1991 gaat Lotje met pensioen (verteld door Jeroen). Eén keer, en alleen als er nog een andere hond is of het spel klaar is; de speler mag haar in een lange kennel terughalen
  const afscheid = S => { const h = S.honden.find(h => h.echt); if (!h || h.weg || h.afscheid || h.pensioen || h.drachtig || !S.einde && !S.honden.some(x => x !== h && !x.pensioen)) return []; h.afscheid = h.pensioen = 1; return [`${h.naam} is na het seizoen van 1991 met pensioen gegaan.`]; };
  const magStarten = (h, ev, t) => h.pensioen ? 'Met pensioen' : h.gekocht && h.gekocht.t === t ? 'Net gekocht, went eerst aan de kennel' : maanden(h, t) < 15 ? `Mag starten vanaf 15 maanden` : h.blessure > 0 || h.mist && h.mist >= t ? 'Geblesseerd' : h.rondjes ? `Licentie kwijt: nog ${h.rondjes} keer goed rond in de groepstraining` : h.schors > t ? `Geschorst na storen, tot ${datum(h.schors)}` : h.drachtig || (h.zoogt && t < h.zoogt) ? 'Zorgt voor haar nest' : loops(h, t).fase === 'loops' ? `Loops, mag niet racen tot ${datum(loops(h, t).tot)}` : ev.titel && h.klasse !== 'A' ? h.klasse === 'V' ? 'Loopt buiten klasse en mag dus niet naar een kampioenschap' : 'Alleen klasse A' : '';
  // een hond van 12 maanden is uitgegroeid en wordt gemeten. Geeft 1 als hij te groot blijkt en naar de vrije klasse gaat
  const meet = (h, t) => { if (h.klasse === 'V' || h.pensioen || maanden(h, t) < 12 || !teGroot(h)) return 0; h.klasse = 'V'; h.boek = []; return 1; };
  const meetTekst = h => `${h.naam} is ${String(maatHalf(h)).replace('.', ',')} cm hoog, en dat is te groot: voor ${h.sekse === 'teef' ? 'teven' : 'reuen'} is ${GRENS[h.sekse]} cm de grens. ${h.sekse === 'teef' ? 'Ze' : 'Hij'} loopt ${h.uitslagen.length ? 'voortaan' : 'straks'} in de vrije klasse, buiten de prijzen.${h.uitslagen.length ? ' Wat al gewonnen is, blijft staan.' : ''}`;

  /* ---------- begin en verloop ---------- */
  const T0 = KAL[0].t;
  const LOTJELOOPS = { t0: dat('1986-07-09'), c: 225 }, oudeLoops = lc => !!lc && (lc.c === 205 && lc.t0 === dat('1985-11-20') || lc.c === 214 && lc.t0 === dat('1986-01-01')); // verzonnen: zo valt haar loopsheid nooit op een kampioenschap
  function nieuw(kennel) {
    const S = { hoogte: 2, kv: 3, kal: 2, v: 1, toer: {}, kennel, t: T0, i: 0, roem: 0, kas: 0, geld: 3, honden: [], bekers: [], records: {}, riv: {}, gelopen: {}, haas: 0, haasBest: 0, feit: 0, nestIn: null, nieuws: [], weerz: 1 + Math.floor(Math.random() * 1e9), droog: T0 /* de eerste wedstrijddag blijft droog */ };
    // Echt: naam, geboortedatum, kleur, ouders, maat. Verzonnen: alle eigenschappen en haar klasse in het spel.
    S.honden.push(hond({ id: 'insulotje', naam: "Hattrick's Insulotje", sekse: 'teef', geb: dat('1984-12-16'), zaad: 4.2, echt: 1, klasse: 'A', klaar: .97, vorm: 85, maat: 48.5 / CM, bouw: 0, ruim: 1, kg: 11.8, karakter: 'Slimmerik', perks: [...LOTJEPERK], vader: 'Permit the Grashopper', moeder: 'Aspasia van het Jaagpad', gen: { ...JSON.parse(JSON.stringify(LOTJE)), stoor: [0, 0], K: ['y', 'y'], D: ['D', 'D'], S: ['S', 'S'], M: ['M', 'm'], tint: [.42, .46] } })); S.honden[S.honden.length - 1].ren124 = S.honden[S.honden.length - 1].ren118 = 1; S.honden[S.honden.length - 1].lc = { ...LOTJELOOPS }; S.honden[S.honden.length - 1].lotje = LOTJEMAAT; { const L = S.honden[S.honden.length - 1], p = doel(Object.assign(L, { groeit: 1 }), S.t); for (const e of EK) L.k[e] = p[e] * .985; } poule(S); return S;
  }
  // Fleur was de moeder van het eerste nest. Een nieuwe kennel begint nu met alleen Lotje; Fleur is er nog voor de meetproeven
  const FLEUR = { id: 'fleur', naam: 'Fleur', sekse: 'teef', gen: { start: [56, 62], top: [64, 58], duur: [60, 64], bocht: [58, 66], inzicht: [62, 56], hart: [68, 60], fel: [58, 62], sterk: [54, 60], stoor: [6, 34], K: ['b', 'y'], D: ['D', 'd'], S: ['S', 's'], tint: [.12, .82] } };
  /* Het seizoen begint eerder en eindigt later (26-12-2026). Een oudere kennel houdt dezelfde wedstrijd en dezelfde volgorde, alleen de data schuiven op.
     Wedstrijddagen van vroeger krijgen hun nieuwe datum. Al het andere (geboortes, drachten, loopsheid, blessures) schuift evenveel op als vandaag, zodat iedereen even oud blijft. Echte honden houden hun geboortedatum */
  function nieuweKalender(S) {
    let i = KAL.findIndex(e => e.o >= S.t); if (i < 0) i = KAL.length - 1; if (!(S.kv >= 2)) { S.kv = 2; S.toer = {}; if (KAL[i].o !== S.t) S.gelopen = {}; } // heel oude kennels hadden nog minder wedstrijden
    const schuif = KAL[i].t - S.t, naar = new Map(KAL.map(e => [e.o, e.t])), van = dat('1984-01-01'), tot = dat('1993-12-31'), naam = { 'UICL-titelrennen': EK_UICL, Kampioensrennen: 'Europees kampioenschap' }, vast = h => h.echt || ['mads', 'rivale', 'paapie'].includes(h.id);
    const loop = o => { for (const k of Object.keys(o)) { const x = o[k]; if (typeof x === 'number') { if (x > van && x < tot && !(k === 'geb' && vast(o))) o[k] = naar.get(x) ?? x + schuif; } else if (typeof x === 'string') { for (const a in naam) if (x.includes(a)) o[k] = o[k].replace(a, naam[a]); } else if (x && typeof x === 'object' && !(k === 'lc' && oudeLoops(x))) loop(x); } };
    loop(S); S.i = i; S.t = KAL[i].t; S.kal = 2; (S.nieuws = S.nieuws || []).push(`Nieuwe kalender! Het seizoen loopt nu van half maart tot eind oktober, met evenveel wedstrijden. Het Nederlands kampioenschap is begin september en het Europees kampioenschap eind september. Je kennel gaat verder bij dezelfde wedstrijd, nu op ${datum(S.t)}.`);
  }
  // een oude kennel bijwerken naar de regels van nu
  function bij(S) {
    if (S.kennel === 'Van de Rode Reling') S.kennel = 'Red Palulu'; // de oude standaardnaam
    if (!(S.kal >= 2)) nieuweKalender(S);
    // de eerste versie rekende met bijna vier keer zo hoge bedragen: de kas gaat mee omlaag, zodat je er evenveel hond voor koopt
    if (S.kas != null && S.geld !== 2 && S.geld !== 3) { S.kas = Math.round(S.kas * 75 / 280 / 5) * 5; S.geld = 2; S.markt = null; }
    if (S.kas != null && S.geld !== 3) { S.geld = 3; S.markt = null; (S.nieuws = S.nieuws || []).push(`Nieuwe bedragen! De winnaar krijgt nu ${gulden(PRIJS.nat[0])}, of ${gulden(PRIJS.int[0])} bij een internationale wedstrijd, en er is geld tot en met plaats zes. Een dekking kost ${gulden(DEKGELD.van)} tot ${gulden(DEKGELD.tot)}, een topreu ${gulden(DEKGELD.top)}, en een jonge hond ${gulden(KOOP.van)} tot ${gulden(KOOP.tot)}.`); }
    if (S.kas == null) { S.kas = S.bekers.reduce((a, b) => a + prijzengeld((b.p || 1) - 1, b), 0); S.geld = 3; if (S.kas) (S.nieuws = S.nieuws || []).push(`Er is nu prijzengeld. Voor de bekers die je al had, krijg je ${gulden(S.kas)}. Je kunt er een jonge hond van kopen.`); }
    const nu = KAL.findIndex(e => e.t === S.t); if (nu >= 0) S.i = nu; // de datum telt, ook als de kalender er een wedstrijd bij kreeg
    const gen = (g, bouw = 0) => { if (!g.fel) g.fel = [0, 1].map(i => clamp((g.start[i] + g.hart[i]) / 2 + gauss() * 6, 10, 99)); if (!g.stoor) g.stoor = stoorGen(); if (!g.sterk) g.sterk = [0, 1].map(i => clamp((g.start[i] + g.fel[i]) / 2 + (bouw || 0) * 12 + gauss() * 6, 10, 99)); }; // kracht kwam er later bij: geschat naar bouw, start en felheid
    for (const h of S.honden || []) if (h.echt && !h.ruim) { Object.assign(h.gen, JSON.parse(JSON.stringify(LOTJE))); h.ruim = 1; if (h.k) for (const e of ['start', 'duur', 'inzicht']) h.k[e] = Math.max(h.k[e], plafond(h.gen)[e] * .93); }
    for (const h of S.honden || []) if (h.echt) { if (oudeLoops(h.lc)) h.lc = { ...LOTJELOOPS }; h.maat = 48.5 / CM; h.gen.M ||= ['M', 'm']; if (!h.ren124) { h.ren124 = 1; if (h.kg) h.kg *= 12.4 / 13; } if (!h.ren118) { h.ren118 = 1; if (h.kg) h.kg *= 11.8 / 12.4; } }
    const doe = h => { const nieuw = !h.gen.fel; if (h.echt && !h.gen.sterk) h.gen.sterk = [...LOTJE.sterk]; gen(h.gen, h.bouw); if (h.k.sterk == null) h.k.sterk = plafond(h.gen).sterk * clamp((h.k.start + h.k.top) / Math.max(1, plafond(h.gen).start + plafond(h.gen).top), .4, 1); if (h.oog && h.oog.sterk == null) h.oog.sterk = clamp(Math.round(plafond(h.gen).sterk / 20 * 2) / 2, .5, 5); if (!h.perks) h.perks = h.echt ? [...LOTJEPERK] : kiesPerks(h.gen); if (nieuw && h.echt) { h.gen.fel = [...LOTJE.fel]; h.gen.stoor = [0, 0]; h.kg = 11.8; } if (h.k.fel == null) h.k.fel = Math.min(plafond(h.gen).fel, (h.k.start + h.k.hart) / 2); if (h.oog && h.oog.fel == null) h.oog.fel = clamp(Math.round(plafond(h.gen).fel / 20 * 2) / 2, .5, 5); if (h.ruw == null) h.ruw = (h.gen.stoor[0] + h.gen.stoor[1]) / 2; if (h.bouw == null) { h.bouw = h.echt ? 0 : kiesBouw(h.gen); const [a, b] = HOOG[h.sekse]; if (!h.echt) h.maat = clamp(cm(h), a, b) / CM; h.kg = h.kg ? ideaal(h) * clamp(h.kg / (13 * Math.pow(h.maat / .985, 2.7)), .87, 1.16) : 0; } h.kg = h.kg || ideaal(h); h.voeding = h.voeding || 'brok'; if (h.boek.some(x => typeof x === 'number')) h.boek = []; h.training = { sprint: 'bal', duur: 'fiets' }[h.training] || h.training; if (h.drachtig && h.drachtig.kopie) gen(h.drachtig.kopie.gen, h.drachtig.kopie.bouw); };
    if (S.kv < 3) { if (!Object.keys(S.toer || {}).length) { S.kv = 3; for (const k in S.riv || {}) if (/B$/.test(k)) S.riv[k] = S.riv[k].filter(h => maanden(h, S.t) < 26); } S.honden.forEach(h => rijp(h, S.t)); } // in klasse B lopen vooral leeftijdsgenoten
    S.honden.forEach(doe); if (S.weerz == null) { S.weerz = 1 + Math.floor(Math.random() * 1e9); S.droog = S.t; } // in een oudere kennel begint de regen pas op de volgende wedstrijddag
    // hoeveel nesten een teef al had, werd eerst niet bijgehouden: geteld aan haar kinderen in de kennel, en anders één
    for (const h of S.honden) if (h.nesten == null && h.laatsteNest) h.nesten = Math.max(1, new Set([...S.honden, ...(S.nestIn ? S.nestIn.pups : [])].filter(x => x.pid && x.pid[1] === h.id).map(x => x.geb)).size);
    // in een oudere kennel gaan Lotjes eigenschappen één keer mee naar de nieuwe maat; wat ze al getraind had, blijft in verhouding
    for (const h of S.honden) { if (h.echt && h.lotje !== LOTJEMAAT) { const oud = plafond(h.gen); Object.assign(h.gen, JSON.parse(JSON.stringify(LOTJE))); const nu = plafond(h.gen); for (const e of EK) h.k[e] = Math.min(nu[e], h.k[e] * nu[e] / oud[e]); if (h.groeit) { const d = doel(h, S.t); for (const e of EK) h.k[e] = Math.max(h.k[e], d[e] * .97); } h.lotje = LOTJEMAAT; } if (h.inl && h.inl.trek === true) h.inl.trek = .7; /* moe van het trekken was ja of nee, en is nu een schaal */ }
    for (const h of Object.values(S.riv || {}).flat()) if (h.id === 'mads' && h.mv !== 2) { h.gen = madsHond().gen; for (const e of EK) h.k[e] = Math.max(15, h.k[e] - 2.4); h.mv = 2; } /* opnieuw geijkt bij de nieuwe weging */ else if (h.id === 'rivale') { h.naam = 'Tineke'; if (h.rv !== 11) { const n = rivale(); Object.assign(h, { gen: n.gen, geb: n.geb, k: n.k, maat: n.maat, bouw: n.bouw, rv: 11 }); h.kg = ideaal(h); } } if (S.records?.son365) { S.records.son362 = S.records.son362 || S.records.son365; delete S.records.son365; } [...S.honden, ...Object.values(S.riv || {}).flat()].forEach(h => { if (h?.tt?.son365) { h.tt.son362 = h.tt.son362 || h.tt.son365; delete h.tt.son365; } if (h?.pr?.[365]) { h.pr[362] = h.pr[362] || h.pr[365]; delete h.pr[365]; } }); /* in Son is het hok verzet: 362 in plaats van 365 meter */ { const x = 366 / 362, r = S.records?.son362; if (r) { r.t = +(r.t * x).toFixed(2); if (!(S.records.son366?.t < r.t)) S.records.son366 = r; delete S.records.son362; } [...S.honden, ...Object.values(S.riv || {}).flat()].forEach(h => { for (const [o, a, b] of [[h?.tt, 'son362', 'son366'], [h?.pr, 362, 366]]) if (o?.[a]) { const t = +(o[a] * x).toFixed(2); o[b] = Math.min(t, o[b] || 1e9); delete o[a]; } }); } /* en de finish 4 m verder: oude tijden tellen mee, omgerekend naar 366 meter */ for (const k in S.records || {}) if (S.records[k].n === 'Dientje Volgas') S.records[k].n = 'Tineke'; // zo heet ze sinds 25-12-2026
    Object.values(S.riv || {}).flat().forEach(doe); if (S.markt) S.markt.l.forEach(doe); if (S.nestIn) S.nestIn.pups.forEach(doe);
    // een nest dat nog in de werpkist ligt uit de tijd dat alle pups op elkaar leken, krijgt opnieuw kleur
    if (S.nestIn && !S.nestIn.kleur) { S.nestIn.kleur = 1; const m = S.honden.find(h => h.id === S.nestIn.moeder), v = REUEN.concat(S.honden, baanReuen(S)).find(r => r.id === (S.nestIn.pups[0] || { pid: [] }).pid[0]); if (m && v) kleurNest(S.nestIn.pups, v.gen, m.gen); }
    // reuen waren eerst 48-53 cm en zijn nu 47-52 cm: bestaande reuen schuiven één keer een centimeter mee, met hetzelfde over- of ondergewicht
    if (S.hoogte !== 2) { S.hoogte = 2; const [a, b] = HOOG.reu, lager = h => { if (!h || h.sekse !== 'reu' || !h.maat) return; const vet = h.kg ? h.kg / ideaal(h) : 0; h.maat = clamp(cm(h) - 1, a, b) / CM; if (vet) h.kg = ideaal(h) * vet; }; for (const h of [...S.honden, ...Object.values(S.riv || {}).flat(), ...(S.nestIn ? S.nestIn.pups : [])]) lager(h); for (const h of S.honden) if (h.drachtig && h.drachtig.kopie && h.drachtig.kopie.maat) h.drachtig.kopie.maat = clamp(cm(h.drachtig.kopie) - 1, a, b) / CM; }
    // tegenstanders in klasse A, B en C zijn nooit groter dan de grens. Een eigen hond die te groot is, gaat na de lopende wedstrijd naar de vrije klasse en houdt zijn prijzen
    for (const h of Object.values(S.riv || {}).flat()) if (h.klasse !== 'V' && teGroot(h)) { const vet = h.kg ? h.kg / ideaal(h) : 0; h.maat = GRENS[h.sekse] / CM; if (vet) h.kg = ideaal(h) * vet; }
    for (const h of S.honden) if (!Object.values(S.toer || {}).some(T => T.mijn.includes(h.id)) && meet(h, S.t)) (S.nieuws = S.nieuws || []).push(meetTekst(h));
    poule(S); return S; // de vaste groep van 90
  }
  function vooruit(S) { // naar de volgende kalenderdag
    for (const T of Object.values(S.toer || {})) speelDoor(S, T, KAL[S.i], 1); if (KAL[S.i].baan) { overigen(S, KAL[S.i]); const D = greyDag(S, KAL[S.i]); if (!D.uit) { const K = greyKoers(S, KAL[S.i], D.fin); K.uit(); greyFinale(S, K); } } delete S.greyDag; globalThis.Leven?.blad(S, KAL[S.i], S.t); S.toer = {}; for (const k in S.riv) if (/^int.*[BC]$/.test(k)) delete S.riv[k];
    const nu = S.t; if (S.i >= slot(S)) { S.einde = 1; afscheid(S); return []; } S.i++; S.t = KAL[S.i].t; S.gelopen = {}; S.haas = 0; const dg = (S.t - nu) / DAG, n = vraagDek(S), baan = [...terugUitNest(S), ...poule(S)];
    for (const h of S.honden) { if (h.pensioen) continue; { const v = VOEDING[h.voeding]; if (v?.geld) { if (S.kas >= v.geld) S.kas -= v.geld; else { h.voeding = 'brok'; n.push(`Er is te weinig geld voor vers vlees. ${h.naam} krijgt gewone brok.`); } } } const oudM = maanden(h, nu), w = train(h, dg, S.t, globalThis.Leven?.extraLes(S, h)); if (w.blessure) n.push(`${h.naam} is overtraind en geblesseerd: drie weken rust.`); n.push(...geheimen(S, h, dg)); if (meet(h, S.t)) n.push(meetTekst(h)); if (h.type && oudM < 12 && maanden(h, S.t) >= 12) n.push(`${h.naam} krijgt op het erf een bijnaam: ${UITSCHIETER.typen[h.type].n}. ${UITSCHIETER.typen[h.type].x}`); if (oudM < 15 && maanden(h, S.t) >= 15) n.push(`${h.naam} is 15 maanden en mag starten in ${h.klasse === 'V' ? 'de vrije klasse' : `klasse ${h.klasse}`}!`); const b = Object.keys(w).filter(e => EIG[e]).sort((a, c) => w[c] - w[a])[0]; h.winst = b ? [b, w[b]] : null; if (h.laat && !h.bloei && maanden(h, S.t) >= 24 + rijpType(h)) { h.bloei = 1; n.push(`${h.naam} is opgebloeid! Lang de zwakste van het stel, en nu op volle kracht.`); } const lf = loops(h, S.t), vf = loops(h, nu).fase; if (lf.fase === 'loops') n.push(`${h.naam} is loops en mag tot ${datum(lf.tot)} niet racen.`); else if (lf.fase === 'na' && vf !== 'na') n.push(`${h.naam} is niet meer loops. Ze mag weer starten, maar is tot ongeveer ${datum(lf.tot)} minder snel.`); }
    for (const h of S.honden) if (h.drachtig && S.t >= h.drachtig.t) { const v = REUEN.find(r => r.id === h.drachtig.v) || S.honden.find(x => x.id === h.drachtig.v) || h.drachtig.kopie; S.nestIn = { kleur: 1, moeder: h.id, pups: nest(v, h, h.drachtig.t, S.honden.map(x => x.naam)) }; h.nesten = (h.nesten || 0) + 1; h.laatsteNest = h.drachtig.t; h.zoogt = h.drachtig.t + 56 * DAG; h.lc = { t0: h.drachtig.t + rnd(120, 170) * DAG, c: cyclus(h).c }; h.drachtig = null; n.push(`${h.naam} heeft een nest!${S.nestIn.pups.some(p => superVan(p).length) ? ' Eén pup valt meteen op.' : ''}`); }
    if (S.t >= dat('1991-11-15')) n.push(...afscheid(S)); globalThis.Leven?.dag(S, dg, nu, n); if (baan.length) n.push(kies(baan)); S.nieuws = n; return n;
  }
  return { soortBaan, WGBAAN, plus, kou, warmte, zwakStart, WARMTE, WEEG, laatKans, GRENS, teGroot, kansGroot, maatHalf, meet, RIJ, blokVan, blokRonde, blokKlasse, GREY, greys, greyN, greyAf, greyDag, greyVeld, greyKoers, greyFinale, NEST, nestVal, nestF, kanNu, LICHT, RUIM, MADS, RIVALE, rivale, PRIJS, prijzengeld, markt, opDeBaan, magKopen, koop, PERKS, TIJDELIJK, buffs, krijgt, perksVan, momentSaldo, MOMENT, RAMP, BOOST, kanBoost, OPZIJ, kanOpzij, MINI, miniKans, inzetbaar, gebruikt, wint, SUPER, superVan, DEKGELD, KOOP, PUP, gewild, vraagDek, dekUit, verkoop, GEHEIM, PRAAT, maakGeheim, ontdek, ontdekNu, wegGeven, dekgeld, AARD, geefAard, UITSCHIETER, maakType, weer, weerbericht, weerkansen, REGEN, regenKeus, regenStand, zetRegen, dagBezig, legStil, BREUK, kiesBreuk, brak, wilNiet, overlopen, onweerOp, onweerVoorbij, plassen, natAanleg, natTekst, NAT, DROOG, VALKANS, VALBLES, TEENKANS, SCHEURT, RUST, KLEP, DUW, scheurKans, nogWarm, sloegOver, rustNa, momentKansen, ontwikkeling, indeling, dagvorm, VORMMAAT, RONDE, PRO, DEG, soortWedstrijd, deelnemers, groep, begin, veldVan, vind, verwerk, verder, speelDoor, blok, klok, beurt, moetNog, dagLoop, zetKlok, slaOver, HOOG, kiesMaat, rating, plaatsLijst, ranglijst, groepen, poule, POULE, toptijd, toptijden, kansen, quote, kleurSoort: soort, baanReuen, loops, weinig, cm, lijf, bouwNaam: h => (b => b < -.35 ? 'fijn en licht gebouwd' : b > .35 ? 'stevig en gespierd gebouwd' : 'gemiddeld gebouwd')(h.bouw || 0), m0, sFin, kort, lang, langs, speelWinst, extras, EXTRA, ECHTRECORD, VOEDING, ideaal, over, neiging, bij, EIG, EK, KLASSEN, PROMO, klos, KLOSPLEK, INLOPEN, UITLOOP, warmVoor, inlopen, trekMaat, trekKansen, trekLast, moeStand, MOE, naRen, stand, KENNELMAX, BANEN, KAL, slot, komend, FEITEN, TRAINING, REUEN, NAMEN, NIV, BREED, FLEUR, DAG, Koers, vacht, plafond, maakGen, kruis, hond, nest, verwant, kanDekken, maanden, leeftijd, leeftijdFactor, kracht, totaal, train, haasTraining, maakVeld, rivaal, verwerk, magStarten, nieuw, vooruit, datum, dat, clamp, rnd, kies };
})();
if (typeof module !== 'undefined') module.exports = Spel;
