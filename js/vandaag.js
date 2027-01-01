/* Vandaag in 1989 (ronde 2 van de beoordeling, punt 12, door Jeroen gekozen op 1-1-2027: "Open je het spel op 21 mei, dan zie je haar Euro Cup. Op 16 december is ze jarig. Alleen datums met een bron, of die jij vertelde").
   Een scheurkalender. Hij kijkt naar de echte datum op je apparaat. Is er op die dag iets gebeurd, dan hangt het blaadje op het beginscherm.
   Vaste regels: alleen dagen met een bron of die Jeroen vertelde. Geen namen van eigenaren of fokkers, en geen uitslag van een andere hond dan Lotje. Een aankondiging blijft een aankondiging: of de ren doorging weten we dan niet.
   De krantenbronnen per dag staan in de projectnotities wedstrijdkalender-echt en wedstrijdkalender-echt-1992-1996 (Delpher). Het wereldnieuws komt uit js/krant.js, met de bronnen daar.
   De moppen op de achterkant zijn verzonnen. */
self.Vandaag = (() => {
  const K = 'Uit de krant van toen', J = 'Verteld door Jeroen', W = 'Van de Windhondenrenvereniging Amsterdam', A = 'Uit het krantenarchief van Oss', KJ = 'De dag uit de krant van toen, de rest verteld door Jeroen', N = 'Het nieuws is echt, de grap is van De Lange Neus', E = 'Echt nieuws van toen', ERNST = /doden|huis uit|Muur/; // bij ernstig nieuws staat er geen grap bij
  // [dag, kop, tekst, bron, wat er op de achterkant staat (anders een mop), bron daarvan]
  const RIJ = [
    ['1984-12-16', 'Lotje is geboren', "Op deze zondag kwam Hattrick's Insulotje ter wereld. Uit Aspasia van het Jaagpad, gedekt door Permit the Grashopper. Thuis heette ze Lotje.", J, 'foto'],
    ['1987-05-24', 'Rennen in Jubbega', 'Voor de nationale rennen in Jubbega zijn 67 honden ingeschreven. Een jaar eerder waren het er in juli 101, toen een record voor Friesland.', K],
    ['1987-07-19', 'De titels in Den Haag', 'Op Clingendael gaat het om de Nederlandse titels over 350 meter. Bij de Greyhounds mochten per titel alleen de vijftien snelste honden meedoen.', K],
    ['1987-08-09', 'Kampioen op de lange baan', 'Ruim negentig honden lopen in Jubbega om de Nederlandse titels over 475 meter.', K],
    ['1987-09-12', 'Titelrennen op Ookmeer', 'Vandaag en morgen zijn in Amsterdam de titelrennen van de UICL, de internationale bond van windhondenclubs.', W],
    ['1987-09-13', 'De tweede dag op Ookmeer', 'Nog een dag titelrennen in Amsterdam, op het gras. Een rondje is hier ongeveer 418 meter.', W + '. De baan is gemeten op de kaart van 1988'],
    ['1988-05-10', 'Lotje staat in de krant', 'Haar naam staat vandaag in de krant van Oss. Wat erbij stond, hebben we nog niet kunnen lezen.', A],
    ['1988-06-26', 'Derby in Den Haag', 'In Den Haag staat een internationale Derby op de agenda. Gisteren werd Oranje Europees kampioen, dus niet iedereen is even wakker.', K],
    ['1989-05-17', 'Weer in de krant', 'Voor de tweede keer vonden we Insulotje in de krant van Oss. Over vier dagen wint ze in Oude Pekela.', A + ', de winst verteld door Jeroen'],
    ['1989-05-20', 'Morgen wordt er gerend', 'In de krant staat een pagina over de windhonden van Oude Pekela. De kop: "Formule 1 voor de aristocraat onder de honden". Morgen is het zover.', K, 'De baan van Oude Pekela ligt op klei, met een laag veen en een paar decimeter geel zand onder de zoden. De bochten lopen schuin op, als in een kuip.', 'Uit dezelfde krant'],
    ['1989-05-21', 'Lotje wint in Oude Pekela', 'Het is de dag van de Euro Cup. De krant verwachtte ongeveer 150 honden uit acht landen. In de halve finale loopt Lotje 350 meter in 22,76 seconden, een baanrecord. En daarna wint ze.', J + '. Het aantal honden komt uit de krant van gisteren', 'Het programma: series vanaf tien uur, zes honden per ren, en de finales vanaf ongeveer twee uur. Kijken is gratis. Wie wint, krijgt een zilveren ketting met een hanger, met het wapen van Oude Pekela.', 'Uit de krant van 20 mei 1989'],
    ['1989-10-08', 'Najaar in Jubbega', 'Voor de nationale rennen in Jubbega hebben zich ruim tachtig eigenaren aangemeld.', K],
    ['1990-02-17', 'Zes pups voor Lotje', 'Vandaag krijgt de echte Lotje haar nest, zes stuks. In datzelfde jaar rent ze ook op Ookmeer, in Amsterdam.', J],
    ['1990-05-20', 'Breda, internationaal', 'In Breda staan internationale rennen op de agenda. Het is een kleine baan, dus de honden lopen er een bocht meer.', KJ],
    ['1990-06-17', 'Breda, nationaal', 'Vier weken na de internationale rennen zijn de honden er weer. Lotje won in het echt ook in Breda. In welk jaar, dat weten we niet meer.', KJ],
    ['1990-07-15', 'Naar Venlo', 'Ook in Venlo lag een renbaan voor windhonden. Deze zondag staat hij in de agenda van de krant.', K],
    ['1990-07-29', 'Honderd honden', 'In Oude Pekela wordt gerend. Volgens de krant waren er vooraf al zo\'n honderd honden ingeschreven.', K],
    ['1990-08-05', 'De lange afstand', 'Het Nederlands kampioenschap over de lange afstand is in Oude Pekela. Eerst zou het in Amsterdam zijn.', K],
    ['1990-08-26', 'De Zilveren Champignon', 'In Venlo lopen de honden vandaag de Zilveren Champignon-ren. Die naam hebben we niet verzonnen.', K],
    ['1990-09-23', 'De herfst begint in Breda', 'Vandaag begint de herfst, en in Breda staan er gewoon rennen op de agenda.', K],
    ['1990-10-14', 'Wie is de snelste van de club?', 'In Breda staat het clubkampioenschap op de agenda.', K],
    ['1991-06-02', 'Rennen in Jubbega', 'In Jubbega staan rennen op de agenda. Op 25 augustus zijn ze er weer.', K],
    ['1991-08-25', 'Terug in Jubbega', 'De tweede keer dit jaar dat Jubbega met windhonden in de krant staat.', K],
    ['1991-09-01', 'Een week voor de titels', 'Nationale rennen in Breda. Volgende week is in Oude Pekela het Europees kampioenschap.', K],
    ['1991-09-07', 'Europees kampioenschap', 'Vandaag en morgen gaat het in Oude Pekela om de Europese titels.', K],
    ['1991-09-08', 'De tweede dag', 'Nog een dag om de Europese titels, in Oude Pekela.', K],
    ['1991-10-12', 'Onder elkaar', 'Clubkampioenschap in Oude Pekela. De club bestaat al vijfenzestig jaar, sinds 1926.', K],
    ['1991-10-27', 'De najaarsren', 'Eind oktober, en in Oude Pekela rennen ze nog, internationaal.', K],
    ['1992-04-26', 'Breda begint', 'Nationale rennen in Breda. Dit jaar vonden we vier wedstrijden in Breda in de krant, van april tot en met november.', K],
    ['1992-05-17', 'Rennen in Jubbega', 'In Jubbega staan rennen op de agenda. In augustus komen hier de Nederlandse titels op de lange baan.', K],
    ['1992-06-07', 'Eerste pinksterdag', 'Nationale rennen in Breda. Wie er geen genoeg van krijgt, kan morgen naar Oude Pekela.', K],
    ['1992-06-08', 'Tweede pinksterdag', 'Internationale rennen in Oude Pekela, op een maandag.', K],
    ['1992-06-13', 'Naar Lelystad', 'Internationale rennen in Lelystad. Het starthok staat er buiten de baan, en de honden rennen van daaruit zo de baan op.', KJ],
    ['1992-08-02', 'Vijfenveertig keer', 'In Jubbega gaat het om de Nederlandse titels over 475 meter. Tachtig honden van vier rassen lopen samen 45 rennen.', K],
    ['1992-09-06', 'Eerste zondag van september', 'Nationale rennen in Breda. Vorig jaar waren ze er ook op de eerste zondag van september.', K],
    ['1992-10-18', 'Alleen Greyhounds', 'In Geldrop lopen 120 Greyhounds uit acht landen om de Europese titels.', K],
    ['1992-11-08', 'Nog één keer', 'Het is november, en in Breda staan er nog rennen op de agenda.', K],
    ['1993-03-21', 'De Euromast-ren', 'In Rotterdam lopen de honden de Euromast-ren, op het zand. De lente begon gisteren.', KJ],
    ['1993-03-28', 'Een uur minder slaap', 'Vannacht ging de klok vooruit, en in Breda staan rennen op de agenda.', K],
    ['1993-04-25', 'Vier weken later', 'Eind maart waren de honden al in Breda, en vandaag staan ze er weer op de agenda.', K],
    ['1993-06-19', 'Het WK in Rotterdam', 'Vandaag begint het eerste wereldkampioenschap in Nederland, met 290 honden van twaalf rassen uit elf landen.', K],
    ['1993-06-20', 'Het WK, tweede dag', 'In Rotterdam lopen de honden 350 of 480 meter, op het zand.', KJ],
    ['1993-06-27', 'Verder in Den Haag', 'Een week na het wereldkampioenschap in Rotterdam staan er rennen in Den Haag op de agenda.', K],
    ['1993-09-12', 'Rennen in Lelystad', 'In Lelystad staan rennen op de agenda. Lotje won er een paar jaar eerder ook.', KJ],
    ['1993-11-07', 'Internationaal in november', 'In Breda staan internationale rennen op de agenda. De wintertijd is al zes weken bezig.', K],
    ['1994-07-03', 'Zomer in Jubbega', 'In Jubbega staan rennen op de agenda.', K],
    ['1994-10-02', 'Herfst in Jubbega', 'Drie maanden na de rennen van juli zijn de honden hier weer.', K],
    ['1995-08-13', 'Een beker met een lange naam', 'In Rotterdam gaat het om de International Challenge Trophy. Tegen de tijd dat de omroeper dat heeft gezegd, zijn de honden binnen.', K]
  ];
  // de achterkant: een mop, zoals het hoort bij een scheurkalender. Iemand zegt iets ernstigs, en een droog antwoord verklapt dat het erger is
  const MOP = [
    ['Uw hond heeft mijn brood opgegeten!', 'Met kaas?', 'Ja.', 'Dan wordt het voor ons ook een lange avond.'], ['Onze hond is erg zuinig op de bank.', 'Mag hij er niet op?', 'Hij wel. Wij niet.'], ['Ik ren elke ochtend met de hond.', 'Knap van u.', 'Hij heeft mijn schoen.'],
    ['Luistert hij goed?', 'Nee.', 'Roep hem dan eens.', 'Dat doe ik al sinds donderdag.'], ['De dierenarts vond hem te zwaar.', 'En wat vond hij van de dierenarts?', 'Taai.'], ['Mijn hond haalt elke ochtend de krant.', 'Dat doen er wel meer.', 'Wij hebben geen abonnement.'],
    ['Hoe oud is hij?', 'Drie.', 'Hij ziet er ouder uit.', 'Hij woont bij ons.'], ['Slaapt hij?', 'Nee, hij denkt na.', 'Waarover?', 'Of hij zo nog even gaat slapen.'], ["Wat kost zo'n whippet nou?", 'Met of zonder nieuwe bank?'],
    ['Was hij gisteren de eerste?', 'Ja!', 'Gefeliciteerd.', 'Bij het buffet.'], ['Hier staat: rustig, trouw en gek op kinderen.', 'Dat ben ik. De hond staat op de achterkant.'], ['Doet hij iets?', 'Nee. En ik vraag het hem elke dag.'],
    ['Past hij goed op het huis?', 'Heel goed. Hij weet precies wanneer wij weg zijn.'], ['Mijn man en de hond gaan steeds meer op elkaar lijken.', 'Waar merk je dat aan?', 'Ik gooide een bal, en ze bleven allebei liggen.'], ['Hoort hij nog goed?', 'Een koekje op zolder wel. Zijn naam niet.'],
    ['Wat een mooie trui. Zelf gebreid?', 'Ja, hij was er drie weken mee bezig.'], ['Ik heb hem geleerd de deur dicht te doen.', 'Handig!', 'Ik sta al een uur buiten.'], ['Is hij zindelijk?', 'Heel erg. Hij gaat altijd bij de buren.'],
    ['Hij is bang voor onweer.', 'Wat doet hij dan?', 'Dan kruipt hij bij mij in bed.', 'Ach.', 'Het onweert hier al sinds maart.'], ['Zit de hond goed vast?', 'Ja hoor, aan het tuinhek.', 'Welk tuinhek?'], ['Wat eet hij zoal?', 'Brokken.', 'En verder?', 'Een stoel, twee sloffen en de folder van de tandarts.'],
    ['Kan hij een poot geven?', 'Ja. Maar hij wil hem wel terug.'], ['Ik zoek een hond die bij mijn inrichting past.', 'Wat heeft u voor inrichting?', 'Nu nog een bankstel.'], ['Wat kijkt hij verdrietig.', 'Zijn bak is leeg.', 'Krijgt hij dan niets?', 'Hij heeft hem net leeggegeten.']
  ];
  const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], WEEKDAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'], DAG = 864e5;
  const SL = 'red-palulu-kalender-1', utc = s => Date.parse(s + 'T00:00:00Z'), twee = n => String(n).padStart(2, '0'), md = t => { const d = new Date(t); return twee(d.getUTCMonth() + 1) + twee(d.getUTCDate()); };
  let L = null, af = null, nep = null; // nep: een andere datum van vandaag, alleen voor de proeven
  const echtNu = () => nep || new Date(), nu = () => twee(echtNu().getMonth() + 1) + twee(echtNu().getDate()), dagNu = () => `${echtNu().getFullYear()}${nu()}`;

  // alle blaadjes op volgorde van het jaar. Op een dag met meer blaadjes gaat Lotje voor, dan de renbaan, dan het nieuws
  const lijst = () => L ||= [...RIJ.map(([s, k, x, w, a, aw]) => ({ t: utc(s), k, x, w, a, aw, soort: /Lotje|Insulotje/.test(k + x) && w !== KJ ? 0 : 1 })), ...(self.Krant?.WERELD || []).map(q => ({ t: q.t, k: q.k, x: q.x, w: ERNST.test(q.x) ? E : N, soort: 2, ...(/doden/.test(q.x) ? { a: 'Vandaag geen mop.', aw: E } : {}) }))]
    .map(q => ({ ...q, md: md(q.t), j: new Date(q.t).getUTCFullYear() })).sort((a, b) => a.md.localeCompare(b.md) || a.soort - b.soort || a.t - b.t).map((q, i) => ({ ...q, i, mop: MOP[i * 7 % MOP.length] }));
  const vandaag = () => lijst().filter(q => q.md === nu());
  // het eerste blaadje vanaf vandaag, en na december weer van voren af aan
  const volgend = () => lijst().find(q => q.md >= nu()) || lijst()[0];

  /* ---------- wat er op elk blaadje hoort: weekdag, week, hoeveelste dag van het jaar, en de zon ---------- */
  const laatsteZondag = (j, m) => { const d = new Date(Date.UTC(j, m, 0)); return d.getTime() - d.getUTCDay() * DAG; }; // m = 3 is maart
  const zomertijd = t => { const j = new Date(t).getUTCFullYear(); return t >= laatsteZondag(j, 3) && t < laatsteZondag(j, j < 1996 ? 9 : 10); };
  // zon op en zon onder in De Bilt, in minuten na middernacht (gewone formule voor de zonsopkomst, op een minuut nauwkeurig)
  const zon = t => {
    const r = Math.PI / 180, n = t / DAG + 2440587.5 - 2451545 + .0008, b = 5.18, br = 52.1, js = n + .5 - b / 360, M = (357.5291 + .98560028 * js) % 360, C = 1.9148 * Math.sin(M * r) + .02 * Math.sin(2 * M * r) + .0003 * Math.sin(3 * M * r), l = (M + C + 282.9372) % 360;
    const top = js + .0053 * Math.sin(M * r) - .0069 * Math.sin(2 * l * r), dek = Math.asin(Math.sin(l * r) * Math.sin(23.44 * r)), w = Math.acos((Math.sin(-.833 * r) - Math.sin(br * r) * Math.sin(dek)) / (Math.cos(br * r) * Math.cos(dek))) / r / 360;
    const uur = x => Math.round(((x - n) * 1440) + 60 + (zomertijd(t) ? 60 : 0)); return [uur(top - w), uur(top + w)];
  };
  const week = t => { const d = new Date(t), do_ = t + (4 - (d.getUTCDay() || 7)) * DAG; return Math.ceil(((do_ - Date.UTC(new Date(do_).getUTCFullYear(), 0, 1)) / DAG + 1) / 7); };
  const klok = m => `${Math.floor(m / 60)}.${twee(m % 60)}`;
  const gegevens = t => { const d = new Date(t), j = d.getUTCFullYear(), n = Math.round((t - Date.UTC(j, 0, 1)) / DAG) + 1, rest = Math.round((Date.UTC(j + 1, 0, 1) - t) / DAG) - 1, [op, onder] = zon(t); return { dag: d.getUTCDate(), maand: MAAND[d.getUTCMonth()], j, wd: WEEKDAG[d.getUTCDay()], rood: !d.getUTCDay() || t === utc('1992-06-08'), week: week(t), n, rest, op: klok(op), onder: klok(onder) }; };
  const voluit = q => { const g = gegevens(q.t); return `${g.wd} ${g.dag} ${g.maand} ${g.j}`; };

  /* ---------- hoe het eruitziet (css/kalender.css) ---------- */
  const klein = t => { const g = gegevens(t); return `<span class="sblad klein${g.rood ? ' rood' : ''}" aria-hidden="true"><i>${g.maand}</i><b>${g.dag}</b><span>${g.wd}</span><em>${g.j}</em></span>`; };
  const voor = q => { const g = gegevens(q.t); return `<article class="sblad${g.rood ? ' rood' : ''}"><div class="sb-kop"><b>${g.maand}</b><b>${g.j}</b></div><div class="sb-dag"><span>week<br>${g.week}</span><b>${g.dag}</b><span>dag ${g.n}<br>nog ${g.rest}</span></div><p class="sb-wd">${g.wd}</p><div class="sb-tekst"><h3>${q.k}</h3><p>${q.x}</p></div><p class="sb-voet"><span>Zon op ${g.op}, onder ${g.onder}</span><small>${q.w}.</small></p></article>`; };
  const achter = q => { const g = gegevens(q.t); return `<article class="sblad achter"><div class="sb-kop"><b>Achterkant</b><b>${g.dag} ${g.maand}</b></div><div class="sb-tekst">${q.a === 'foto' ? '<figure><img src="img/lotje/ookmeer-1990.webp" width="1400" height="664" alt="Hattrick\'s Insulotje in volle strek op het gras, met muilkorf en het rode dek met nummer 1."><figcaption>Zo liep ze in 1990 in Amsterdam, op Ookmeer. Foto: Cees van Arkel.</figcaption></figure>' : q.a ? `<p>${q.a}</p>` : `<div class="sb-mop">${q.mop.map((z, i) => `<p>${i % 2 ? '<i></i>' : ''}"${z}"</p>`).join('')}</div>`}</div><p class="sb-voet"><small>${q.a === 'foto' ? J : q.a ? q.aw : 'Deze mop is verzonnen'}.</small></p></article>`; };

  /* ---------- de blaadjes die je zelf afscheurde ---------- */
  const lees = () => { if (!af) try { const v = JSON.parse(localStorage.getItem(SL)); af = { l: Array.isArray(v?.l) ? v.l.filter(x => /^\d{4}$/.test(x)) : [], d: String(v?.d || '') }; } catch (e) { af = { l: [], d: '' }; } return af; };
  const bewaar = () => { try { localStorage.setItem(SL, JSON.stringify(af)); } catch (e) { /* dan hangt het blaadje er straks weer */ } };

  // wat er in je eigen kennel op deze dag gebeurde: uit het plakboek, het liefst met een foto
  const eigen = S => (S?.album || []).filter(q => md(q.t) === nu() && q.x).sort((a, b) => !!b.f - !!a.f || b.t - a.t)[0] || null;
  // en hoe je eigen honden in de finale liepen op precies dezelfde dag als op het blaadje (het spel rekent met twaalf uur 's middags, r 3 is de finale)
  const spel = (S, q) => { let b = null; for (const h of S?.honden || []) for (const u of h.uitslagen || []) if (Math.floor(u.t / DAG) === q.t / DAG && u.r === 3 && u.p > 0 && (!b || u.p < b.p)) b = { n: h.echt ? 'Lotje' : h.naam, p: u.p }; return b; };

  return {
    lijst, vandaag, volgend, voor, achter, klein, voluit, eigen, spel, MAAND, MOP, gegevens,
    get aantal() { return lees().l.length; }, heeft: q => lees().l.includes(q.md), get hangt() { return lees().d !== dagNu(); }, get dagNu() { return dagNu(); },
    scheur(q) { lees(); if (q && !af.l.includes(q.md)) af.l.push(q.md); af.d = dagNu(); bewaar(); },
    wis() { af = { l: [], d: '' }; try { localStorage.removeItem(SL); } catch (e) { /* dan niet */ } },
    zet(s) { nep = s ? new Date(s + 'T12:00:00') : null; }
  };
})();
