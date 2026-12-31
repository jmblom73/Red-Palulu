/* Echt gebeurd: korte verhalen van de renbanen van toen, met de bron erbij (werklijst van Jeroen, 31-12-2026, punt 13: "Voor liefhebbers als extra een mogelijkheid voor optie A inbouwen", en optie A is "Korte uitleg, veel clubtaal en echte verhalen").
   Vaste regels: alleen wat een bron heeft of wat Jeroen vertelde. Geen namen van eigenaren of fokkers, en geen uitslag van een andere hond dan Lotje. */
self.Toen = (() => {
  const K = 'Uit de krant van toen', J = 'Verteld door Jeroen', W = 'Van de Windhondenrenvereniging Amsterdam', O = "Van foto's in het Stadsarchief Oss";
  // [baan ('' = overal), niet tonen voor deze dag, verhaal, bron]
  const L = [
    ['lelystad', '', 'In Lelystad stond het starthok buiten de baan. De honden renden van daaruit zo de baan op.', J],
    ['son', '', 'Son en Breugel was Lotjes thuisbaan. Het was een kleine baan: een rondje was ruim 310 meter.', J + ', gemeten op een luchtfoto'],
    ['oss', '', "De renbaan van Oss ging in 1979 open, bij Rusheuvel. De club heette 't Haasje. Het clublokaal was van hout, op een onderkant van baksteen.", O],
    ['breda', '', 'Breda was een kleine baan, net als Den Haag en Son en Breugel. De honden liepen er een bocht meer dan op een grote baan.', J],
    ['jubbega', '', 'In juli 1986 kwamen er 101 honden naar Jubbega. Dat was toen een record voor Friesland.', K],
    ['geldrop', '', 'Whippets liepen maar één keer per jaar 475 meter: op het kampioenschap van de lange baan. Dat ging rond langs de grote banen, en Geldrop hoorde daarbij.', J],
    ['denhaag', '', 'Het Nederlands kampioenschap over 350 meter was in 1987 in Den Haag, op Clingendael. Bij de Greyhounds mochten per titel alleen de vijftien snelste honden meedoen.', K],
    ['amsterdam', '', 'De baan op Ookmeer lag op gras. Hij was 161 meter lang en 85 meter breed, en een rondje was ongeveer 418 meter.', 'Gemeten op de kaart van 1988'],
    ['rijssen', '', 'Lotje won in het echt ook hier in Rijssen, ergens tussen 1987 en 1991. Het juiste jaar weten we niet meer.', J],
    ['amsterdam', '1987-09-12', 'Op 12 en 13 september 1987 waren op Ookmeer de titelrennen van de UICL, de internationale bond van windhondenclubs.', W],
    ['amsterdam', '1988-01-01', 'Op Ookmeer hing de haas aan een arm langs de binnenste reling. Bij de zandbak vloog hij er in een boog af. Dan raapte iemand hem op, voordat de honden er waren.', J],
    ['jubbega', '1988-01-01', 'Op het kampioenschap over 475 meter van 1987, hier in Jubbega, liepen ruim negentig honden.', K],
    ['denhaag', '1988-01-01', 'In Den Haag ging het seizoen lang door. Eind november 1987 was er nog de Sint Nicolaasren.', K],
    ['oss', '1988-01-01', 'Het starthok van Oss had zes hokken naast elkaar, met één kooi van tralies ervoor. Die ging in zijn geheel omhoog.', O],
    ['son', '1988-01-01', 'In Son en Breugel stond het draaiershuis achter de zandbak. Van daaruit werd de haas naar binnen getrokken.', J],
    ['beringen', '1988-07-01', 'In 1988 waren de titelrennen van de UICL hier in Beringen.', 'Uit de uitslagen van toen'],
    ['beringen', '1990-09-01', 'In 1990 kwamen de titelrennen van de UICL terug naar Beringen.', 'Uit de uitslagen van toen'],
    ['geldrop', '1988-01-01', 'Lotje liep in het echt ook de 475 meter in Geldrop. Ze was er redelijk goed in, omdat ze haar krachten goed verdeelde.', J],
    ['rotterdam', '1988-04-01', 'In Rotterdam renden de honden op zand. Die baan was in 1988 nieuw.', J + ' en van de club'],
    ['pekela', '1989-05-22', 'Naar de Euro Cup van 21 mei 1989 kwamen 150 honden, helemaal naar Oude Pekela. Het was de derde in een serie.', K],
    ['pekela', '1990-08-05', 'Het kampioenschap over de lange afstand van 1990 zou eerst in Amsterdam zijn. Het verhuisde naar Oude Pekela.', K],
    ['venlo', '1990-08-26', 'Op 26 augustus 1990 stond in Venlo de Zilveren Champignon-ren op de agenda. Zo heette hij echt.', K],
    ['breda', '1990-09-23', 'In 1990 stond Breda vier keer in de krant met een wedstrijd: in mei, juni, september en oktober.', K],
    ['pekela', '1991-09-07', 'Op 7 en 8 september 1991 stond in Oude Pekela het Europees kampioenschap op de agenda.', K],
    ['jubbega', '1992-08-02', 'Op 2 augustus 1992 was hier het kampioenschap over 475 meter: tachtig honden van vier rassen, en 45 rennen op één dag.', K],
    ['geldrop', '1992-10-19', 'Op 18 oktober 1992 was in Geldrop een Europees kampioenschap voor alleen Greyhounds. Er kwamen 120 honden, uit acht landen.', K],
    ['rotterdam', '1993-03-21', 'Op 21 maart 1993 was in Rotterdam de Euromast-ren.', K],
    ['rotterdam', '1994-01-01', 'Op het wereldkampioenschap van 1993, hier in Rotterdam, liepen de honden over 350 en over 480 meter.', K],
    ['breda', '1993-11-07', 'Breda begon vroeg en stopte laat. In 1993 stonden er wedstrijden in maart, in april en nog een in november.', K],
    ['', '', 'Er waren in die jaren maar ongeveer 120 whippets in Nederland die wedstrijden liepen.', J],
    ['', '', 'Ook in het echt was er prijzengeld voor de winnaars, met een beker erbij of een mooi dek voor de sier.', J],
    ['', '', 'Na de loting stopte elke eigenaar zijn eigen hond in het starthok. In het hok blaften en jankten de honden van de spanning.', J],
    ['', '', 'Bij de zandbak hield iemand de haas hoog in de lucht. Anders hadden de honden hem te pakken.', J],
    ['', '', 'Na elke ren reed iemand de haas op een oude brommer terug. Onderweg legde hij de draad weer om de klossen.', J],
    ['', '', 'De klep van het starthok ging van onder naar boven open, voor alle zes honden tegelijk.', J],
    ['', '', 'De prijzen werden uitgereikt op het gras in het midden van de baan. De eigenaren stonden op een podium, met hun honden.', J],
    ['', '', 'Naar een gewone nationale wedstrijd kwamen 60 tot 100 honden. Bij een groot kampioenschap waren het er 150 tot 160.', J],
    ['', '1989-01-01', 'In 1988 vertelde een eigenaar in de krant dat een whippet boven de 50 centimeter niet meer mocht rennen.', K],
    ['', '1991-01-01', 'In 1990 waren er in Nederland ongeveer duizend windhonden die wedstrijden liepen. Ruim vierhonderd daarvan waren Greyhounds. Er waren vijftien banen.', K]
  ].map(([b, d, x, w]) => ({ b, t: d ? Date.parse(d) : 0, x, w }));
  // elke wedstrijddag hooguit één verhaal, eerst van deze baan. Een verhaal komt hooguit twee keer langs, met minstens dertig wedstrijddagen ertussen
  let plan = null;
  const maak = KAL => { plan = {}; const op = L.map(() => []); KAL.forEach((e, i) => { if (!e.baan) return; const vrij = L.map((q, n) => n).filter(n => L[n].t <= e.t && (!L[n].b || L[n].b === e.baan) && !(e.krant && L[n].w === K && op[n].length === 0 && L[n].t > e.t - 864e5) && op[n].length < 2 && (!op[n].length || i - op[n].at(-1) >= 30)); if (!vrij.length) return; vrij.sort((p, q) => op[p].length - op[q].length || !!L[q].b - !!L[p].b || L[q].t - L[p].t || p - q); op[vrij[0]].push(i); plan[e.t] = L[vrij[0]]; }); };
  const bij = e => { if (!plan) maak(Spel.KAL); return plan[e?.t] || null; };
  const vak = e => { const q = bij(e); return q ? `<div class="toen"><p><b>Echt gebeurd.</b> ${q.x}</p><small>${q.w}</small></div>` : ''; };
  const NAAM = { amsterdam: 'Amsterdam, Ookmeer', beringen: 'Beringen', breda: 'Breda', denhaag: 'Den Haag', geldrop: 'Geldrop', jubbega: 'Jubbega', lelystad: 'Lelystad', oss: 'Oss', pekela: 'Oude Pekela', rijssen: 'Rijssen', rotterdam: 'Rotterdam', son: 'Son en Breugel', venlo: 'Venlo', '': 'Overal' };
  // alle verhalen bij elkaar, voor de handleiding
  const lijst = () => Object.entries(NAAM).map(([k, n]) => `<h3>${n}</h3>${L.filter(q => q.b === k).map(q => `<div class="toen"><p>${q.x}</p><small>${q.w}</small></div>`).join('')}`).join('');
  return { L, bij, vak, lijst };
})();
