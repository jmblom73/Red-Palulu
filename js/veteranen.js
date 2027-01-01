/* Het rondje van de oude honden (tweede beoordeling, punt 8; Jeroen koos op 1-1-2027 alle suggesties): "Na haar pensioen loopt ze één keer per jaar mee met de oude honden. Zonder uitslag, want die verzin ik niet bij een echte hond."
   Eén keer per jaar vanaf 1992, op de wedstrijddag in Oude Pekela. Kom je daar in een kort seizoen zelf niet, dan op de laatste dag waar je wel komt. Lotje gaat mee, en ook andere eigen honden met pensioen.
   Er is geen klok, geen stand en geen uitslag, ook niet in de kennel: daar staat alleen dat ze liep. Tineke en Esmée doen nooit mee.
   Het rondje, de andere honden en alles wat er gezegd wordt is verzonnen. Echt is alleen wat Jeroen vertelde over 21 mei 1989.
   S.vet[jaar] = { t: dag, b: baan, l: [eigen honden], h: 1 als je hond de haas pakte } */
self.Veteranen = (() => {
  const { KAL, BANEN, clamp, maanden } = Spel, jaarVan = t => new Date(t).getUTCFullYear(), jaren = (h, t) => Math.floor(maanden(h, t) / 12), BAAN = 'pekela', VAN = 1992, TOT = 1996;
  const MAAT = { oud: 72 /* vanaf zoveel maanden hoort een hond bij de oude honden */, eigen: 3, veld: 6, ver: 200 /* meter */, tempo: .87, af: .013 /* en zo veel langzamer per jaar boven de zeven */, trek: .74, roep: 85, jong: 3 /* in het laatste jaar telt je eigen hond zo: als je roept pakt hij de haas 26 van de 30 keer, anders 3 van de 30 */ };
  // de vaste oude honden. n: het lot voor hun vacht, j: hoe oud in juni 1992
  const VAST = [
    { id: 'majoor', naam: 'Majoor', sekse: 'reu', n: 7, j: 7.6 }, { id: 'mientje', naam: 'Mientje van de Overkant', sekse: 'teef', n: 2, j: 7.1 }, { id: 'pim', naam: 'Pim', sekse: 'reu', n: 11, j: 8.7 },
    { id: 'toos', naam: 'Tante Toos', sekse: 'teef', n: 3, j: 8.2 }, { id: 'otto', naam: 'Otto van de Houtkachel', sekse: 'reu', n: 8, j: 7.9 }
  ];
  // per jaar: wie er zeker bij is, de kaart, wat de omroeper zegt (weg, een vaste hond, je eigen hond, het laatste stuk, binnen) en wat er daarna gebeurt
  const JAAR = {
    1992: { met: 'majoor', x: 'De club hier heeft iets nieuws bedacht. Tussen de rennen door lopen de honden met pensioen nog één keer over de baan. Geen klok, geen uitslag, wel worst.', h: '{n} is {j} en kijkt al een half uur naar het starthok.',
      z: ['Daar gaan ze! Zes honden, samen {som} jaar.', 'Majoor blaft de hele bocht door. Hij wil dat iedereen aansluit.', 'En daar is {n}! {Hij} loopt nu voor de worst, en dat is aan {hem} te zien.', 'Het laatste stuk! De klok staat uit, dus kijk vooral naar de honden.', 'Ze zijn er allemaal. Meer komt er niet op het bord.'],
      na: ['{n} kan het nog', '{Hij} liep het hele stuk met de oren plat. Bij de finish keek {hij} om zich heen waar de volgende ren bleef.'] },
    1993: { met: 'mientje', x: 'Vorig jaar vroeg iedereen of het nog eens kon. Dus staan de oude honden er weer. De bazen zijn ook een jaar ouder, maar daar vraagt niemand naar.', h: '{n} is {j} en begon al te piepen bij de afslag.',
      z: ['Daar gaan ze weer! Samen zijn ze {som} jaar.', 'Mientje kijkt opzij of haar baas wel meeloopt. Haar baas loopt mee.', '{n} zoekt de reling op. Dat hoeft niemand {hem} meer te vertellen.', 'Het laatste stuk! Wie het eerst binnen is, moet het langst op de worst wachten.', 'Allemaal binnen! De jury heeft niets opgeschreven en is heel tevreden.'],
      na: ['Weer een rondje', '{n} kwam hijgend naar je toe en ging op je voet staan. Zo zei {hij} vroeger ook al dat het goed was.'] },
    1994: { met: 'pim', x: 'Het rondje hoort er nu bij. Eén baas heeft er thuis zelfs voor getraind. Zijn hond lag op de bank en keek toe.', h: '{n} is {j} en heeft de hele weg rechtop in de auto gezeten.',
      z: ['En weg zijn ze! Samen {som} jaar, en niemand die het ze aanziet.', 'Pim hoort niet zo goed meer. De klep hoorde hij wel.', '{n} is {j}, en heeft dat zelf nog niet gehoord.', 'Het laatste stuk! Nu worden ze moe. Dat zeggen de bazen.', 'Allemaal binnen! Wie er won? Dat heeft niemand gezien.'],
      na: ['Iedereen kent {hem} nog', 'Langs de reling riepen mensen {zijn} naam die jij nog nooit had gezien. {n} deed of {hij} ze allemaal kende.'] },
    1995: { met: 'toos', x: 'Nog steeds geen klok en geen uitslag. Vorig jaar vroeg iemand wie er gewonnen had. Die moest de worst snijden.', h: '{n} is {j} en trekt nog steeds aan de riem zodra {hij} de haas ruikt.',
      z: ['Daar gaan ze! Samen {som} jaar, en allemaal hetzelfde idee.', 'Tante Toos neemt de bocht heel netjes. Zo deed ze vroeger alles.', '{n} weet nog precies waar de bocht ophoudt. {Hij} zet alvast aan.', 'Het laatste stuk! Kom maar, oudjes, kom maar!', 'Allemaal binnen! Nu is het even stil, want er wordt gekauwd.'],
      na: ['De snuit wordt grijs, de poten niet', 'Een meisje vroeg of {hij} vroeger goed was. Je had een half uur nodig voor het antwoord. {n} sliep toen al.'] },
    1996: { met: 'otto', x: 'De laatste wedstrijd van het jaar. Ome Cor heeft de motor extra gesmeerd, speciaal voor de oude honden.', h: '{n} is {j}. {Hij} staat bij het hok en weet precies waarvoor.',
      z: ['Daar gaan ze! Samen {som} jaar. Petten af, mensen.', 'Otto keek vanmorgen nog of hij de trap wel af kon. Nu kijkt hij nergens meer naar.', 'En daar komt {n}, {j}. De hele reling klapt al, en {hij} is er nog niet eens.', 'Het laatste stuk! Ome Cor laat de haas heel zachtjes uitlopen.', 'Allemaal binnen. En klappen maar, mensen. Blijven klappen.'],
      na: ['Het laatste rondje', 'Ome Cor liet de haas zo zachtjes lopen dat geen hond hem kwijtraakte. Hij zei dat de motor haperde. De motor haperde niet.'], pak: 'Ome Cor liet de haas zo zachtjes lopen dat {n} hem kon pakken. Hij zei dat de motor haperde. De motor haperde niet.' }
  };
  const WAAR = [0, .2, .45, .72]; // waar op de baan de zinnen komen, van start (0) tot finish (1)
  const VERZONNEN = 'Verzonnen: zo\'n rondje is niet echt gelopen.';

  // welke eigen honden horen erbij? Lotje eerst, dan de oudste
  const mee = (S, t = S.t) => S.honden.filter(h => h.pensioen && !h.drachtig && maanden(h, t) >= MAAT.oud).sort((a, b) => (b.echt || 0) - (a.echt || 0) || a.geb - b.geb).slice(0, MAAT.eigen);
  // de dag van dit jaar: [plek in de kalender], of -1. Ook vooruit te zien, voor de agenda
  function dagVan(S, j) {
    if (S.oefen || S.vrij || j < VAN || j > TOT) return -1; if (S.vet?.[j]) return KAL.findIndex(e => e.t === S.vet[j].t); const i = KAL.findIndex(e => e.baan === BAAN && jaarVan(e.t) === j); if (!globalThis.Kort?.aan(S)) return i;
    const l = Kort.komend(S, j).filter(q => jaarVan(KAL[q].t) === j); return l.includes(i) ? i : l.at(-1) ?? -1;
  }
  // is het vandaag? q = { j, e, h: eigen honden, af: al gelopen }
  function van(S) { const e = S && !S.einde && KAL[S.i]; if (!e?.baan) return null; const j = jaarVan(e.t); if (!JAAR[j] || dagVan(S, j) !== S.i) return null; const af = S.vet?.[j], h = af ? S.honden.filter(x => af.l.includes(x.id)) : mee(S); return h.length ? { j, e, h, af } : null; }

  const kopie = h => { const q = JSON.parse(JSON.stringify(h)); q.uitslagen = []; q.boek = []; q.moe = 0; q.blessure = 0; q.vorm = 80; delete q.inzet; delete q.inl; delete q.turbo; return q; };
  function vast(t) { return VAST.map(v => { const h = Spel.metLot(`oudjes|${v.naam.split(' ').find(x => x !== 'Tante')}|${v.n}`, () => Spel.rivaal(v.sekse, 'B', KAL[84].t, new Set())); return Object.assign(h, { id: 'oud-' + v.id, naam: v.naam, geb: Date.UTC(1992, 5, 8) - v.j * 365.25 * Spel.DAG, moe: 0, vorm: 80, leer: { ...h.leer } }); }); }
  /* het veld: eerst de eigen honden, dan de hond waar de omroeper het dit jaar over heeft, dan de rest. Het hok is geloot, net als bij een echte ren */
  function koers(S, q, weer) {
    const { j, e } = q, eigen = q.h.map(kopie), v = vast(e.t), eerst = v.find(h => h.id === 'oud-' + JAAR[j].met), veld = [...eigen, eerst, ...v.filter(h => h !== eerst)].slice(0, MAAT.veld), b = BANEN[e.baan];
    const K = new Spel.Koers(Object.assign(veld, { hok: Spel.lotHok(veld.length) }), b, stuk(b, veld[0], e.t), e.t, { veilig: true, weer, hand: h => h === eigen[0] });
    for (const d of K.d) { const ouder = j === TOT && d.h === eigen[0] ? MAAT.jong : Math.max(0, maanden(d.h, e.t) / 12 - 7); /* op de allerlaatste dag voelt je eigen hond zich even weer jong, dan is de haas haalbaar als je roept */ d.vm *= MAAT.tempo - MAAT.af * ouder; d.acc *= MAAT.trek; d.mom = ''; d.kanCruise = d.kanVer = d.kanLicht = d.kanOpzij = d.opzijWeg = d.cruiseWeg = d.boostWeg = 0; }
    const d = K.d.find(d => d.h === eigen[0]); d.kanBoost = 2; K.bijz = K.roep = 1; K.sOm = K.sFin - MAAT.roep; K.lok = 1; K.lokw = 'worst'; K.dag = e.t;
    const som = Math.floor(veld.reduce((a, h) => a + maanden(h, e.t), 0) / 12); K.oud = { som, z: JAAR[j].z.map(x => vul(q.h[0], x, e.t, som)), n: 0, laatst: j === TOT, mij: d.i }; return K;
  }
  // ongeveer 200 meter, met een start op een recht stuk
  function stuk(b, h, t) { const K = new Spel.Koers([h], b, MAAT.ver, t, { veilig: true }), recht = a => !K.bocht(K.sFin - a) && !K.bocht(K.sFin - a + 14); for (let d = 0; d < 80; d++) for (const a of [MAAT.ver + d, MAAT.ver - d]) if (a > 130 && recht(a)) return a; return MAAT.ver; }
  const roepnaam = h => h.echt ? 'Lotje' : h.naam, vul = (h, x, t, som, naam = roepnaam(h)) => Jeugdloop.zeg(h, x.replace(/\{j\}/g, `${jaren(h, t)} jaar`).replace(/\{som\}/g, som), naam);
  // de omroeper noemt geen plaatsen. Aan het eind, als je eigen hond als eerste in de zandbak is, krijgt die in het laatste jaar de haas
  function roep(K, hud) {
    const o = K.oud, a = K.stand()[0], u = (a.s - K.s0) / (K.sFin - K.s0); while (o.n < WAAR.length && u >= WAAR[o.n]) hud.o.textContent = o.z[o.n++];
    if (K.klaar.length && o.laatst && K.pak == null && !K.bron) K.pak = K.klaar[0].i === o.mij ? o.mij : -1; if (K.klaar.length >= K.d.length && !o.af) { o.af = 1; hud.o.textContent = o.z[4]; }
  }

  /* ---------- het scherm. G zijn de gereedschappen uit js/scherm.js, dezelfde als van BijzScherm ---------- */
  function scherm(G) {
    const { esc } = G, $ = id => document.getElementById(id), en = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`, namen = l => en(l.map(h => esc(roepnaam(h)))), pic = h => `<span class="bzf">${G.stal(Spel.vacht(h.gen, h.zaad), h)}</span>`;
    function kaart() {
      const S = G.S, q = van(S); if (!q) return ''; const h = q.h[0], zeg = x => vul(h, x, q.e.t, 0, esc(roepnaam(h)));
      if (q.af) return `<section class="bzk bz-oud af" id="oudjes">${pic(h)}<div><h3>${namen(q.h)} ${q.h.length > 1 ? 'liepen' : 'liep'} het rondje</h3><p>${zeg('{n} ligt nu in de auto en rent in {zijn} slaap nog door.')}</p></div></section>`;
      return `<section class="bzk bz-oud" id="oudjes">${pic(h)}<div><small>Alleen vandaag</small><h3>Het rondje van de oude honden</h3><p>${JAAR[q.j].x} ${zeg(JAAR[q.j].h)}</p><p class="bzkn"><button id="oudjesgo" data-doe="oudjes">${namen(q.h)} meenemen</button><span class="bzv" title="${VERZONNEN}">Verzonnen</span></p></div></section>`;
    }
    function ren() {
      const S = G.S, q = van(S); if (!q || q.af) return G.teken(); G.wacht(() => {
        const K = koers(S, q, G.weer(q.e)), mij = K.oud.mij; let kiek = ''; G.hudKoers(K, mij, 'De oude honden'); $('rec').textContent = `REC ${Spel.datum(q.e.t).toUpperCase()}`; G.zegOmroep('Dames en heren, daar zijn ze weer: de oude honden! De klok mag uit.'); Fotorol.hud(K, $('hud'), 'De oude honden');
        Toneel.startKoers(K, mij, { vlug: true, kiek: mij + 1, stempel: G.stempel(q.e.t), foto(f) { kiek = f; }, beeld: G.hudStap, klaar() { while (!K.over) K.stap(); $('beeld').classList.remove('hondogen'); Toneel.stop(); klaar(q, K, kiek); } });
      }, 'De oude honden lopen nog een blokje om.', 'oude-hond');
    }
    function klaar(q, K, kiek) {
      const S = G.S, { j, e } = q, h = q.h[0], n = roepnaam(h), pak = K.pak === K.oud.mij, zeg = x => vul(h, x, e.t, 0, esc(n)), [kop, na] = JAAR[j].na, b = BANEN[e.baan].n; (S.vet ||= {})[j] = { t: e.t, b: e.baan, l: q.h.map(x => x.id), ...(pak ? { h: 1 } : {}) };
      Leven.plak(S, 'oud', `${n}, ${jaren(h, e.t)} jaar, bij de oude honden in ${b}`, kiek ? Fotos.zet(kiek) : '', h, e.t); Leven.nieuws(S, 58, ['Geen klok, wel worst', 'De oude honden doen het nog eens', 'Rondje van de oude honden', 'Grijze snuiten, snelle poten', 'De oude honden krijgen het laatste applaus'][j - VAN], `Zes oude honden liepen in ${b} hun rondje. ${n} (${jaren(h, e.t)}) was erbij. Wie er won, staat hier niet, want dat heeft niemand bijgehouden.`); G.bewaar();
      const el = $('uitslag'), echt = h.echt && e.baan === BAAN ? `<p class="klein"><b>Echt gebeurd.</b> Op 21 mei 1989 won Lotje hier de Euro Cup, met een baanrecord van 22,76 seconden in de halve finale (verteld door Jeroen).${e.t === Spel.dat('1995-05-21') ? ' Dat is vandaag precies zes jaar geleden.' : ''}</p>` : ''; $('hud').hidden = true;
      el.innerHTML = `<div class="bzuits bz-oud"><div class="in"><h2>${zeg(kop)}</h2><div class="naast">${kiek ? `<figure class="kiek"><img src="${kiek}" width="540" height="360" alt="${esc(n)} rent bij de oude honden"></figure>` : ''}<div><p>${zeg(pak && JAAR[j].pak || na)}</p><p>${zeg('Iedereen kreeg een plakje worst. {n} kreeg er twee.')}</p>${echt}<p class="klein">Dit rondje is verzonnen. Daarom is er geen tijd en geen uitslag.${kiek ? ' De foto zit in je plakboek.' : ''}</p></div></div><button class="groot" data-doe="oudjesklaar" data-terug>Verder</button></div></div>`;
      el.hidden = false; el.scrollTop = 0; el.querySelector('.groot').focus({ preventScroll: true });
    }
    // een rij in de kalender, en een regel op de kaart van een hond met pensioen
    const kalender = j => { const S = G.S, i = mee(S, Date.UTC(j, 11, 31)).length || S.vet?.[j] ? dagVan(S, j) : -1, t = KAL[i]?.t; return i < 0 ? [] : [{ t, html: `<tr class="bzkal${t < S.t ? ' oud' : ''}"><td>${Spel.datum(t).replace(/ \d{4}$/, '')}</td><td><b>Rondje van de oude honden</b><br><span class="klein">tussen de rennen door, verzonnen</span></td><td>${S.vet?.[j] ? 'liep mee' : ''}</td></tr>` }]; };
    function regel(h) { const S = G.S; if (!h.pensioen || S.oefen || S.vrij) return ''; for (let j = Math.max(VAN, jaarVan(S.t)); j <= TOT; j++) { const i = dagVan(S, j); if (i < 0 || KAL[i].t < S.t || S.vet?.[j] || S.einde) continue; if (maanden(h, KAL[i].t) < MAAT.oud) continue; return `<p>Eén keer per jaar mag ${h.sekse === 'teef' ? 'ze' : 'hij'} nog de baan op, bij het rondje van de oude honden. ${KAL[i].t === S.t ? 'Dat is vandaag.' : `Dat is op ${Spel.datum(KAL[i].t)} in ${BANEN[KAL[i].baan].n}.`}</p>`; } return ''; }
    return { kaart, kalender, regel, DOE: { oudjes: ren, oudjesklaar() { $('uitslag').hidden = true; G.terug3d(); G.teken(); $('oudjes')?.scrollIntoView({ block: 'center' }); } } };
  }
  return { MAAT, VAST, JAAR, VAN, TOT, mee, dagVan, van, vast, koers, roep, scherm };
})();
