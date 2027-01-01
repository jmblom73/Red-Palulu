/* Drie bijzondere dagen per jaar (werklijst van Jeroen, 31-12-2026, punt 21): "Een avondren onder de lampen, een ren met vier honden als ploeg tegen België, en een dag voor jonge honden. Elk met eigen regels, en met het label verzonnen."
   Een bijzondere dag valt op een clubzaterdag. De kalender met wedstrijden blijft dus zoals hij is, en overslaan kost niets. Wie meedoet, heeft zijn training van die zaterdag gehad. Er zijn geen punten voor de klasse en geen prijzengeld: je wint een aandenken en wat aanzien.
   Alles op deze dagen is verzonnen: de dagen zelf, de bekers, de honden van de club, de Belgische ploeg en de uitslagen.
   S.bijz[jaar][soort] = de uitslag. S.bijzNu = de dag die bezig is: { k: soort, t: dag, b: baan, r: hoeveel rennen er al waren, e: eigen honden, x: de andere honden, ... }. Hij blijft bewaard, dus na opnieuw laden ga je verder waar je was.
   Dit bestand kent de regels, de teksten en de tekeningen. De schermen staan in js/scherm.js (bijzBlad), het licht van de avond in js/nacht3d.js */
self.Bijzonder = (() => {
  const { DAG, KAL, clamp } = Spel, jaarVan = t => new Date(t).getUTCFullYear(), rnd = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.floor(Math.random() * l.length)], LOT = l => { const v = [...l]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
  const BIJZ = { roem: 8 /* aanzien voor winnen */, tweede: 4, mee: 1, vorm: 8, samen: .04, moe: 5 /* per ren */, tussen: 9 /* zo moe wordt een hond op de avond tussen twee rondes */, jongVan: 15, jongTot: 24, jongVer: 250, straf: 1.5 /* seconden erbij als een jonge hond niet meeliep */, roep: 85 /* roepen kan in de laatste zoveel meter */, lok: 1.7, lokMis: .45, zwaar: .12 /* zoveel seconden sneller is de Belgische ploeg, per hond */, licht: .15 /* en zoveel langzamer het veld op de avond, want je moet drie keer door */, mee2: 2 /* zoveel eigen honden mogen er naar de avond */ };
  // wat een hond ervan leert, op dezelfde manier als Spel.OEFENING: het deel van wat hij nog kan leren
  const BIJZLEER = { hart: .05, inzicht: .05, duur: .04, start: .04, bocht: .04, top: .02 };
  Object.assign(Spel.REG, { BIJZ, BIJZLEER });
  const DOEL = { jong: [5, 1], ploeg: [6, 14], lamp: [8, 25] } /* rond deze dag, als [maand vanaf 0, dag] */, SOORTEN = Object.keys(DOEL);
  const SOORT = {
    jong: { n: 'Dag voor jonge honden', kort: 'Jonge honden', naar: 'Naar de dag voor jonge honden', x: 'Zes honden die net mogen rennen, en jij staat bij de finish om die van jou te roepen.', prijs: 'de Belofte', p: 'Belofte',
      get regels() { return [`Twee korte loopjes van ongeveer ${BIJZ.jongVer} meter. De tijden worden opgeteld.`, `Alleen voor honden van ${BIJZ.jongVan} tot en met ${BIJZ.jongTot} maanden.`, 'Je kunt je hond één keer per loopje roepen, op het laatste stuk.']; } },
    ploeg: { n: 'Nederland tegen België', kort: 'Landenren', naar: 'Naar de ren tegen België', x: 'Vier honden tegen vier honden, twee aan twee. Jij bepaalt wie tegen wie loopt.', prijs: 'de Landenbeker', p: 'Landenbeker',
      regels: ['Vier rennen van één tegen één. Elke zege is een punt.', 'De Belgen hebben hun volgorde al op tafel gelegd. Jij kiest wie ertegenover staat.', 'Na twee rennen mag de ploeg die achterstaat zijn laatste twee honden omdraaien.', 'Bij 2 tegen 2 worden alle tijden opgeteld.'] },
    lamp: { n: 'Avond onder de lampen', kort: 'Lampenavond', naar: 'Naar de avond onder de lampen', x: 'Het is donker en de masten gaan aan. Zes honden beginnen, en elke ronde vallen er twee af.', prijs: 'de Gouden Lamp', p: 'Gouden Lamp',
      regels: ['Ronde 1: van zes honden gaan er vier door. Ronde 2: van vier gaan er twee door. Dan de finale met twee.', 'Je mag maar één keer op de hele avond ingrijpen met cruise, Versnelling of Eindboost. Wanneer, dat kies je zelf.', 'Elke ronde worden de honden een beetje moe.'] }
  };
  const VERZONNEN = 'Verzonnen. Zo\'n dag stond niet echt op de kalender.';

  /* ---------- welke zaterdag is het? ---------- */
  // de clubzaterdagen van een jaar waar je zelf kunt komen. Een lichte training telt niet mee: dan is de wedstrijd de dag erna al
  const memo = new Map();
  function zaterdagen(S, j) {
    if (S.na) { const z = Spel.zaterdag(S); return z && !z.licht && jaarVan(z.t) === j ? [z.t] : []; } // na het feest (js/doorspelen.js) is er alleen de zaterdag voor de ren die je koos
    const kort = !!globalThis.Kort?.aan(S), sl = Spel.slot(S), sleutel = `${j}|${kort}|${sl}`; if (memo.has(sleutel)) return memo.get(sleutel); const l = [];
    KAL.forEach((e, i) => { const n = KAL[i + 1]; if (i >= sl || !n?.baan || jaarVan(n.t) !== j || kort && !Kort.groot(i)) return; const z = Spel.zaterdag({ i, t: e.t, einde: 0, honden: [], oud: S.oud }); if (z && !z.licht) l.push(z.t); }); memo.set(sleutel, l); return l;
  }
  // per jaar krijgt elke soort de zaterdag die het dichtst bij zijn plek in het jaar ligt
  /* kort seizoen (1-1-2027): op welke zaterdagen je komt, hangt ervan af wie er in een kampioenschap mag starten. Zonder hond in klasse A viel tot twee van de drie dagen weg. Daarom wordt er steeds opnieuw gekeken
     welke zaterdagen er dit jaar nog komen, en krijgt elke soort die nog moet de zaterdag die het beste past, in de vaste volgorde. S.bijzd = { j, soort: dag }: wat dit jaar al aan de beurt was. In 1987 niet voor 10 mei: dan leer je het spel */
  const BEGIN = Date.UTC(1987, 4, 10);
  function planKort(S, j) {
    const uit = {}, al = S.bijzd?.j === j ? S.bijzd : {}; for (const k of SOORTEN) { const t = S.bijz?.[j]?.[k]?.t || al[k]; if (t) uit[k] = t; }
    const l = Kort.komend(S, j).map(i => Spel.zaterdag({ i, t: KAL[i].t, einde: 0, honden: [], oud: S.oud })).filter(z => z && !z.licht && jaarVan(z.t) === j && z.t >= BEGIN && !Object.values(uit).includes(z.t)).map(z => z.t);
    const rest = SOORTEN.filter(k => !uit[k]), ver = (k, t) => Math.abs(t - Date.UTC(j, ...DOEL[k], 12)) / Spel.DAG; let best = { n: -1 };
    (function leg(a, b, n, som, q) { if (n > best.n || n === best.n && som < best.som) best = { n, som, q }; for (let i = a; i < rest.length; i++) for (let m = b; m < l.length; m++) leg(i + 1, m + 1, n + 1, som + ver(rest[i], l[m]), { ...q, [rest[i]]: l[m] }); })(0, 0, 0, 0, {});
    return { ...uit, ...best.q };
  }
  function plan(S, j) { if (S.na) { const uit = {}, z = Spel.zaterdag(S), al = S.bijz?.[j] || {}; for (const k of SOORTEN) if (al[k]) uit[k] = al[k].t; if (S.na.bz && !uit[S.na.bz] && z && !z.licht && jaarVan(z.t) === j) uit[S.na.bz] = z.t; return uit; } // dan kies je zelf welke zaterdag bijzonder is
    if (globalThis.Kort?.aan(S)) return planKort(S, j); const l = zaterdagen(S, j), uit = {}; for (const k of SOORTEN) { const wil = Date.UTC(j, ...DOEL[k], 12), v = l.filter(t => !Object.values(uit).includes(t)).sort((a, b) => Math.abs(a - wil) - Math.abs(b - wil))[0]; if (v) uit[k] = v; } return uit; }
  const uitslag = (S, z, k) => S.bijz?.[jaarVan(z.t)]?.[k] || null;
  // de soort van deze zaterdag, of ''. Was hij dit jaar al op een andere dag (na wisselen van lang naar kort seizoen), dan niet nog een keer
  function van(S, z = S && Spel.zaterdag(S)) { if (!S || S.oefen || S.vrij || S.einde || !z || z.licht) return ''; const j = jaarVan(z.t), p = plan(S, j), k = SOORTEN.find(q => p[q] === z.t) || '', u = k && uitslag(S, z, k); if (k && globalThis.Kort?.aan(S) && Spel.zaterdag(S)?.t === z.t) { if (S.bijzd?.j !== j) S.bijzd = { j }; S.bijzd[k] = z.t; } return u && u.t !== z.t ? '' : k; }
  // de drie dagen van een jaar, voor de agenda: [soort, dag]
  const agenda = (S, j) => S.oefen || S.vrij ? [] : Object.entries(plan(S, j)).filter(([k, t]) => { const u = S.bijz?.[j]?.[k]; return !u || u.t === t; });

  /* ---------- wie mag er mee? ---------- */
  const ruw = (h, t) => Spel.totaal(Spel.kracht(h, t)), maand = (h, t) => Math.floor(Spel.maanden(h, t));
  /* hoe hard loopt een hond gemiddeld? Aan de eigenschappen alleen is dat niet goed te zien, en bij Lotje zit er een schep elk jaar bij of af. Daarom loopt elke hond een paar keer alleen, in de computer en met grote stappen.
     Dat kost ongeveer 1,3 milliseconde per keer op een pc, en de volgorde klopt voor 99,8% met het echte rekenen (31-12-2026) */
  const klok = new Map();
  function tijd(h, t, n = 18) { const s = `${h.id}|${h.naam}|${t}|${n}`; if (klok.has(s)) return klok.get(s); const oud = h.moe; h.moe = 0; let som = 0; try { Spel.metLot(`bijz|${s}`, () => { for (let i = 0; i < n; i++) { const K = new Spel.Koers(Object.assign([h], { hok: [2] }), Spel.BANEN.son, 350, t, { veilig: true }); let m = 0; while (!K.klaar.length && m++ < 700) K.stap(1 / 12); som += K.d[0].f || 32; } }); } finally { h.moe = oud; } klok.set(s, som / n); return som / n; }
  function magNiet(S, h, z, k) { // leeg = mag mee
    const w = Spel.zatMag(S, h, 'proef', z); if (w) return w; if (Spel.zatVan(h, z).n.length) return 'Heeft vandaag al geoefend'; return k === 'jong' && maand(h, z.t) > BIJZ.jongTot ? 'Te oud voor deze dag' : '';
  }
  const kandidaten = (S, z, k) => S.honden.filter(h => !magNiet(S, h, z, k)).sort((a, b) => ruw(b, z.t) - ruw(a, z.t));
  const hond = (S, id) => S.honden.find(h => h.id === id) || S.bijzNu?.x.find(h => h.id === id);
  // honden van de vaste groep als losse kopie: wat hier gebeurt, verandert niets aan hun cijfers bij de wedstrijden
  const kopie = h => { const q = JSON.parse(JSON.stringify(h)); q.uitslagen = []; delete q.boek; q.boek = []; q.moe = 0; q.blessure = 0; delete q.inzet; delete q.inl; return q; };
  // Lotje loopt hier nooit tegen Tineke of Esmée: die horen bij de echte wedstrijden (Jeroen, 31-12-2026, over de proefren)
  function groep(S, kl = ['A', 'B', 'C']) { Spel.poule(S); return kl.flatMap(k => ['reu', 'teef'].flatMap(s => Spel.startklaar(S, S.riv[s + k] || []).filter(h => !h.vast && !h.land))); }
  // zoekt bij elke gewenste tijd in `wil` een hond uit l: eerst grof met vier loopjes, dan de drie die het dichtst zitten nog eens met acht
  function zoek(l, wil, t) { const uit = [], grof = l.map(h => [h, tijd(h, t, 4)]); for (const w of wil) { const k = grof.filter(q => !uit.includes(q[0])).sort((a, b) => Math.abs(a[1] - w) - Math.abs(b[1] - w)).slice(0, 3).map(q => [q[0], Math.abs(tijd(q[0], t, 8) - w)]).sort((a, b) => a[1] - b[1])[0]; if (k) uit.push(k[0]); } return uit; }
  const bezet = S => new Set([...S.honden, ...Object.values(S.riv || {}).flat(), ...(S.greys || [])].filter(Boolean).map(h => h.naam));

  /* ---------- een dag beginnen ---------- */
  function open(S, z) {
    const k = van(S, z); if (!k) return null; if (S.bijzNu && S.bijzNu.t === z.t && S.bijzNu.k === k) return S.bijzNu; if (uitslag(S, z, k)) return null;
    const e = kandidaten(S, z, k).slice(0, k === 'ploeg' ? 4 : 1).map(h => h.id); return S.bijzNu = maak(S, z, k, e);
  }
  // het lot hangt aan de dag, de kennel en de gekozen honden: opnieuw openen geeft dezelfde honden
  function maak(S, z, k, e) {
    return Spel.metLot(`bijz|${S.weerz || 1}|${z.t}|${k}|${e.join()}`, () => { const N = { k, t: z.t, b: k === 'ploeg' && jaarVan(z.t) % 2 === 0 ? 'beringen' : S.thuisbaan || 'son', r: 0, e, x: [] }, eigen = e.map(id => S.honden.find(h => h.id === id)); ({ jong: maakJong, ploeg: maakPloeg, lamp: maakLamp })[k](S, z, N, eigen); return N; });
  }
  // een andere eigen hond kiezen, zolang er nog niet gelopen is
  function kiesEigen(S, z, id) {
    const N = S.bijzNu; if (!N || N.r || N.k === 'ploeg') return; const max = N.k === 'lamp' ? BIJZ.mee2 : 1, e = N.e.includes(id) ? N.e.filter(q => q !== id) : [...N.e, id].slice(-max); if (!e.length) return; S.bijzNu = maak(S, z, N.k, e);
  }
  // de club heeft altijd genoeg jonge honden. Ze staan niet in de vaste groep, dus ze worden hier bedacht
  function jongeren(S, t, n) { const namen = bezet(S); return Array.from({ length: n }, (_, i) => { const h = Spel.rivaal(i % 2 ? 'reu' : 'teef', i % 4 ? 'B' : 'C', t, namen); h.geb = t - rnd(BIJZ.jongVan + .3, BIJZ.jongTot - .2) * 30.44 * DAG; h.leer.n = 0; h.moe = 0; h.vorm = rnd(70, 95); return h; }); }
  function maakJong(S, z, N, eigen) {
    const l = jongeren(S, z.t, 26), t0 = eigen[0] ? tijd(eigen[0], z.t) : l.map(h => tijd(h, z.t, 4)).sort((a, b) => a - b)[12]; N.x = zoek(l, [...(eigen.length ? [] : [t0]), -.2, -.08, .02, .12, .26].map((d, i, a) => a.length === 6 ? i ? t0 + d : d : t0 + d), z.t);
    if (!eigen.length) { N.leen = N.x[0].id; N.e = [N.leen]; } N.l = LOT([...N.e, ...N.x.map(h => h.id).filter(id => id !== N.leen)]); N.s = {}; N.lokken = [];
  }
  function maakLamp(S, z, N, eigen) {
    const g = groep(S), m = eigen.length ? eigen.reduce((a, h) => a + ruw(h, z.t), 0) / eigen.length : 62, l = [...g].sort((a, b) => Math.abs(ruw(a, z.t) - m) - Math.abs(ruw(b, z.t) - m)).slice(0, 40), t0 = eigen.length ? eigen.reduce((a, h) => a + tijd(h, z.t), 0) / eigen.length : tijd(l[0], z.t);
    N.x = zoek(l, [-.1, 0, .06, .12, .2, 0].slice(0, 6 - eigen.length).map(d => t0 + BIJZ.licht - .06 + d), z.t).map(kopie); if (!eigen.length) { N.leen = N.x[0].id; N.e = [N.leen]; }
    N.l = LOT([...N.e, ...N.x.map(h => h.id).filter(id => id !== N.leen)]); N.weg = []; N.s = {};
  }
  function maakPloeg(S, z, N, eigen) {
    // vier sterktes met ruimte ertussen, dan maakt de volgorde iets uit. Een eigen hond krijgt de plek die het best past, de club vult de rest
    const l = groep(S, ['A', 'B']).sort((a, b) => ruw(b, z.t) - ruw(a, z.t)).filter((h, i) => i < 8 || i % 2), snel = l.map(h => tijd(h, z.t, 4)).sort((a, b) => a - b).slice(0, 4).reduce((a, x) => a + x, 0) / 4 + .06, plek = [0, .24, .48, .74, .9, .36].map(d => snel + d), over = plek.slice(0, 4);
    for (const h of eigen) { const s = tijd(h, z.t), i = over.map((x, j) => [Math.abs(x - s), j]).sort((a, b) => a[0] - b[0])[0][1]; over.splice(i, 1); }
    N.x = zoek(l, [...over, ...plek.slice(4)], z.t).map(kopie);
    const team = [...N.e, ...N.x.slice(0, 4 - eigen.length).map(h => h.id)], bank = [...kandidaten(S, z, 'ploeg').slice(4).map(h => h.id), ...N.x.slice(4 - eigen.length).map(h => h.id)]; N.nl = LOT(team); N.bank = bank;
    const wij = team.map(id => tijd(N.x.find(h => h.id === id) || S.honden.find(h => h.id === id), z.t)).sort((a, b) => a - b), namen = bezet(S), belg = (S.riv.reuA || []).find(h => h.vast && h.land === 'B' && Spel.startklaar(S, [h]).length) /* Mads, en vanaf 1993 zijn zoon Mikkel: Belgen, dus altijd in deze ploeg (Jeroen, 1-1-2027) */, wil = wij.map(x => x - BIJZ.zwaar + rnd(-.05, .05)), kapitein = belg ? kopie(belg) : null;
    // is hij sneller of trager dan de plek vraagt, dan maken de andere drie dat samen goed: zo blijft de ploeg even sterk
    if (kapitein) { const d = clamp((tijd(kapitein, z.t) - wil[0]) / 3, -.12, .12); for (let i = 1; i < wil.length; i++) wil[i] -= d; }
    const zij = Array.from({ length: 24 }, (_, i) => { const h = Spel.rivaal(i % 2 ? 'reu' : 'teef', i % 5 ? 'A' : 'B', z.t, namen, 'B', i % 3 * 2 - 3); h.moe = 0; return h; }), be = [...(kapitein ? [kapitein] : []), ...zoek(zij, kapitein ? wil.slice(1) : wil, z.t)];
    N.x.push(...be); N.be = LOT(be.map(h => h.id)); N.d = [];
  }

  /* ---------- de rennen ---------- */
  const weer = (S, z, k) => { const nat = Spel.zatVoorval(S, z) === 'regen', w = nat ? { valt: .55, nat: .6, soort: 'regen', z: `zat|${z.t}` } : { ...Spel.DROOG }; if (k === 'lamp') w.lamp = 1; return w; };
  // zo ver mogelijk naar `wil` meter, maar met een start op een recht stuk
  function korteAfstand(b, wil, t) { const h = { veilig: true }, K = new Spel.Koers([Spel.REUEN[0].k ? Spel.REUEN[0] : proefhond(t)], b, wil, t, h), recht = a => !K.bocht(K.sFin - a) && !K.bocht(K.sFin - a + 14); for (let d = 0; d < 80; d++) for (const a of [wil + d, wil - d]) if (a > 170 && recht(a)) return a; return wil; }
  let PH = null; const proefhond = t => PH ||= Spel.metLot('bijzproef', () => Spel.rivaal('reu', 'B', t, new Set()));
  // even moe maken voor deze ren, daarna staat de hond weer zoals hij was
  function maakKoers(veld, b, ver, t, o, moe = 0) { const oud = veld.map(h => h.moe); veld.forEach(h => { h.moe = clamp((h.moe || 0) + moe, 0, 100); }); const v = Object.assign([...veld], { hok: Spel.lotHok(veld.length) }); try { const K = new Spel.Koers(v, b, ver, t, { veilig: true, ...o }); K.bijz = 1; return K; } finally { veld.forEach((h, i) => { h.moe = oud[i]; }); } }
  const vanJou = (S, N) => h => S.honden.includes(h) || h.id === N.leen || N.k === 'ploeg' && N.nl.includes(h.id);
  function koers(S, z) {
    const N = S.bijzNu, b = Spel.BANEN[N.b], w = weer(S, z, N.k), hand = vanJou(S, N); let K;
    if (N.k === 'lamp') K = maakKoers(N.l.map(id => hond(S, id)), b, Spel.kort(b), N.t, { weer: w, hand }, N.r * BIJZ.tussen);
    if (N.k === 'ploeg') { const v = [hond(S, N.nl[N.r]), hond(S, N.be[N.r])]; K = maakKoers(v, b, Spel.kort(b), N.t, { weer: w, hand }); }
    if (N.k === 'jong') { const veld = N.l.map(id => hond(S, id)); for (const h of veld) delete h.inzet; K = maakKoers(veld, b, N.ver ||= korteAfstand(b, BIJZ.jongVer, N.t), N.t, { weer: w, hand }); K.roep = 1; K.sOm = K.sFin - BIJZ.roep; K.lok = lokMaat(hond(S, N.e[0]), N.lok); K.lokw = N.lok; for (const d of K.d) if (hand(d.h)) { d.kanCruise = d.kanVer = d.kanLicht = d.kanOpzij = d.opzijWeg = d.cruiseWeg = d.boostWeg = 0; d.kanBoost = 2; } }
    K.dag = N.t; return K;
  }
  const mij = (S, N, K) => { const f = vanJou(S, N); return K.d.findIndex(d => f(d.h)); };

  /* waar komt een jonge hond op af? Dat weet je pas als je het geprobeerd hebt. Het hangt aan de hond, dus na het eerste loopje kun je iets anders kiezen */
  const LOK = { worst: { n: 'Een stukje worst', kort: 'de worst' }, eend: { n: 'De piepende eend', kort: 'de eend' }, stem: { n: 'Fluiten op je vingers', kort: 'je fluitje' } }, LOKKEN = Object.keys(LOK);
  const lokVoor = h => { const g = Math.floor((h.zaad || 1) * 997) % 6; return [['worst', 'eend', 'stem'], ['worst', 'stem', 'eend'], ['eend', 'worst', 'stem'], ['eend', 'stem', 'worst'], ['stem', 'worst', 'eend'], ['stem', 'eend', 'worst']][g]; };
  const lokMaat = (h, w) => w ? [BIJZ.lok, 1, BIJZ.lokMis][lokVoor(h).indexOf(w)] : 1;
  const LOKZIN = { worst: ['{Hij} rook de worst al bij de laatste bocht en gaf alles.', '{Hij} vond de worst best lekker, maar de haas ook.', '{Hij} keek niet eens naar de worst.'], eend: ['De eend piepte één keer en {hij} vloog.', 'De eend piepte, en {hij} draaide een oor.', 'Van de eend moest {hij} niks hebben. Even hield {hij} zelfs in.'], stem: ['{Hij} hoorde jouw fluitje boven alles uit en kwam recht op je af.', '{Hij} hoorde je wel fluiten, maar de haas was ook leuk.', 'Er floten zoveel mensen dat {hij} het jouwe niet hoorde.'] };

  /* ---------- na een ren ---------- */
  const goed = d => d.f && !d.storen && !d.val;
  function meld(S, z, h) { // deze hond heeft zijn zaterdag gehad
    const N = S.bijzNu, q = Spel.zatVan(h, z), eerst = !q.n.some(x => x.w === 'bijz'); if (!S.honden.includes(h)) return null; let win = null;
    if (eerst) { const p = Spel.doel(h, z.t); win = {}; for (const e in BIJZLEER) { const d = Math.max(0, p[e] - h.k[e]) * BIJZLEER[e]; h.k[e] += d; win[e] = d; } q.vorm += BIJZ.vorm; h.sociaal = clamp((h.sociaal || 0) + BIJZ.samen, 0, 1); for (let i = 0; i < z.max; i++) q.n.push({ w: 'bijz', k: 1, b: N.k }); (N.win ||= {})[h.id] = win; }
    q.moe += BIJZ.moe; h.zat = q; return win;
  }
  // verwerkt de ren en geeft terug wat er op het scherm moet: { l: [{ id, d, f, door }], klaar }
  function verwerk(S, z, K) {
    const N = S.bijzNu, o = K.uitslag(), f = d => goed(d) ? d.f : null, uit = { o, r: N.r, k: N.k }; for (const d of K.d) meld(S, z, d.h);
    if (N.k === 'lamp') { const door = [4, 2, 1][N.r], l = [...o].sort((a, b) => !goed(a) - !goed(b)); uit.o = l; uit.door = l.slice(0, door).map(d => d.h.id); uit.weg = l.slice(door).map(d => d.h.id); for (const d of l) (N.s[d.h.id] ||= []).push(f(d)); N.weg.push(...uit.weg.reverse().map(id => ({ id, r: N.r }))); N.l = N.l.filter(id => uit.door.includes(id)); N.r++; uit.klaar = N.r === 3; }
    if (N.k === 'ploeg') { const a = K.d[0], b = K.d[1], w = !goed(a) ? 'be' : !goed(b) ? 'nl' : o[0] === a ? 'nl' : 'be', ta = f(a), tb = f(b), rust = Math.max(ta || 0, tb || 0) || 26; N.d.push({ w, a: ta || +(rust + BIJZ.straf).toFixed(2), b: tb || +(rust + BIJZ.straf).toFixed(2), x: !goed(a) || !goed(b) ? 1 : 0 }); N.r++; uit.w = w; const s = stand(N); uit.klaar = N.r === 4; if (N.r === 2 && s.nl === 2) uit.om = omdraaien(S, N); }
    if (N.k === 'jong') { const l = K.d.filter(goed).map(d => d.f), max = l.length ? Math.max(...l) : 20; for (const d of K.d) (N.s[d.h.id] ||= []).push(goed(d) ? d.f : +(max + BIJZ.straf).toFixed(2)); uit.lok = N.lok; uit.riep = !!K.d[mij(S, N, K)]?.boostOp; if (N.lok) N.lokken.push([N.lok, uit.riep ? 1 : 0]); N.r++; uit.klaar = N.r === 2; }
    if (uit.klaar) uit.eind = sluit(S, z); return uit;
  }
  const stand = N => ({ nl: N.d.filter(q => q.w === 'nl').length, be: N.d.filter(q => q.w === 'be').length, a: N.d.reduce((s, q) => s + q.a, 0), b: N.d.reduce((s, q) => s + q.b, 0) });
  // de Belgen staan met 2-0 achter en draaien hun laatste twee om, als dat hun beter uitkomt
  function omdraaien(S, N) { const s = id => tijd(hond(S, id), N.t), p = (a, b) => kans(s(a) - s(b)) /* de Belg b wint van a */, [a, b] = N.nl.slice(2), [c, d] = N.be.slice(2), nu = p(a, c) * p(b, d), om = p(a, d) * p(b, c); if (om <= nu) return 0; [N.be[2], N.be[3]] = [d, c]; return 1; }
  // de kans dat een hond wint die gemiddeld d seconden sneller is. De dagvorm geeft bij elke hond ongeveer een kwart seconde naar boven of beneden
  const kans = d => 1 / (1 + Math.exp(-d * 4.7));
  const schat = (S, N, i) => kans(tijd(hond(S, N.be[i]), N.t) - tijd(hond(S, N.nl[i]), N.t));
  const totaal = (N, id) => (N.s[id] || []).reduce((a, x) => a + x, 0);
  // de eindstand: [id, ...] van de eerste tot de laatste
  const eindLamp = N => [...N.l, ...[...N.weg].sort((a, b) => b.r - a.r).map(q => q.id)].filter((x, i, l) => l.indexOf(x) === i), eindJong = N => [...N.l].sort((a, b) => totaal(N, a) - totaal(N, b));
  function sluit(S, z) {
    const N = S.bijzNu, j = jaarVan(z.t), U = { t: z.t, b: N.b };
    if (N.k === 'ploeg') { const s = stand(N), win = s.nl > s.be || s.nl === s.be && s.a < s.b; Object.assign(U, { p: win ? 1 : 2, s: `${s.nl}-${s.be}`, tijd: s.nl === s.be ? 1 : 0, l: N.nl.filter(id => S.honden.some(h => h.id === id)).map(id => hond(S, id).naam) }); }
    else { const l = N.k === 'lamp' ? eindLamp(N) : eindJong(N), i = Math.min(...N.e.map(id => l.indexOf(id))), h = hond(S, l[i]); Object.assign(U, { p: i + 1, n: h.naam, w: hond(S, l[0]).naam, ...(S.honden.includes(h) ? { h: h.id } : { leen: 1 }) }); }
    U.roem = U.p === 1 ? BIJZ.roem : U.p === 2 && N.k !== 'ploeg' ? BIJZ.tweede : BIJZ.mee; S.roem = (S.roem || 0) + U.roem; ((S.bijz ||= {})[j] ||= {})[N.k] = U; N.af = 1; krant(S, U, N.k); return U;
  }
  // zonder kijken: de computer rekent de ren uit. Dan grijpt niemand in
  function snel(S, z) { const K = koers(S, z); K.uit(); return verwerk(S, z, K); }
  // wisselen in de landenren: twee plekken van de ploeg, of een plek met iemand van de bank. Na de start alleen nog de laatste twee, en alleen als je achterstaat
  const magWissel = N => N.k === 'ploeg' && (!N.r || N.r === 2 && stand(N).be === 2 && !N.om);
  function wissel(N, a, b) { if (!magWissel(N) || a === b) return false; const l = [...N.nl, ...N.bank], i = l.indexOf(a), j = l.indexOf(b); if (i < 0 || j < 0 || i > 3 && j > 3 || N.r && (Math.min(i, j) < 2 || Math.max(i, j) > 3)) return false; [l[i], l[j]] = [l[j], l[i]]; N.nl = l.slice(0, 4); N.bank = l.slice(4); if (N.r) N.om = 1; return true; }
  // de Lange Neus schrijft erover in het volgende nummer
  function krant(S, U, k) {
    const j = jaarVan(U.t), b = Spel.BANEN[U.b].n, X = {
      lamp: U.p === 1 ? [`${U.n} wint de Gouden Lamp`, `Om negen uur gingen de masten aan, en om tien uur was er nog één hond over. ${U.n} liep iedereen eruit. De sleutel van het lichthok is nog zoek.`] : [`Avond onder de lampen in ${b}`, `${U.w} won de Gouden Lamp. ${U.n} werd ${plaats(U.p)}. De motten hadden ook een mooie avond.`],
      ploeg: U.p === 1 ? [`Nederland klopt België met ${U.s}`, `${U.tijd ? 'Het moest op de optelsom van de tijden. ' : ''}De Landenbeker gaat mee naar huis. De Belgen vatten het sportief op, en kregen de overgebleven frieten mee.`] : [`België te sterk in ${b}`, `Het werd ${U.s}${U.tijd ? ', en de tijden beslisten' : ''}. De Landenbeker staat dit jaar in België. Volgend jaar komt er een nieuwe kans, en betere mayonaise.`],
      jong: U.p === 1 ? [`${U.n} is de Belofte van ${j}`, `Zes jonge honden, twaalf loopjes en één verloren schoen. ${U.n} was over twee loopjes de snelste.`] : [`De Belofte van ${j} heet ${U.w}`, `Zes jonge honden lieten zien wat er aankomt. ${U.n} werd ${plaats(U.p)}, en vond de worst na afloop het mooiste.`] }[k];
    globalThis.Leven?.nieuws?.(S, 66 + (U.p === 1 ? 12 : 0), X[0], X[1]);
  }
  const plaats = n => ['', 'eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'][n];

  /* ---------- tekeningen ---------- */
  let nr = 0;
  const TEKEN = {
    lamp: aan => { const g = 'bzl' + ++nr; return `<svg class="bzp" viewBox="0 0 72 96" aria-hidden="true">${aan ? `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff6c9"/><stop offset=".45" stop-color="#ffd24a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient></defs><circle cx="36" cy="46" r="35" fill="url(#${g})"/>` : ''}<path d="M20 30C20 6 52 6 52 30" fill="none" stroke="#b07a12" stroke-width="3"/><path d="M27 20h18l4 9H23z" fill="#e9b52e" stroke="#8a5a0a" stroke-width="1.500"/><path d="M31 13h10v7H31z" fill="#f6d264" stroke="#8a5a0a" stroke-width="1.500"/><path d="M25 29h22c5 11 5 23 0 34H25c-5-11-5-23 0-34z" fill="${aan ? '#fff3bf' : '#cfd3cf'}" fill-opacity="${aan ? .9 : .5}" stroke="#8a5a0a" stroke-width="1.500"/>${aan ? '<path d="M36 34c6 8 8 12 8 17a8 8 0 0 1-16 0c0-5 5-8 8-17z" fill="#ff9d1e"/><path d="M36 43c3 5 4 7 4 10a4 4 0 0 1-8 0c0-3 3-5 4-10z" fill="#fff3a8"/>' : ''}<path d="M22 30v32M50 30v32M36 29v5" stroke="#b07a12" stroke-width="2" fill="none"/><path d="M22 63h28l5 13H17z" fill="#e9b52e" stroke="#8a5a0a" stroke-width="1.500"/><path d="M12 76h48v9H12z" fill="#5a3a1c" stroke="#33200e" stroke-width="1.500"/><path d="M26 78h20v5H26z" fill="#f6d264"/></svg>`; },
    ploeg: aan => `<svg class="bzp" viewBox="0 0 72 96" aria-hidden="true"><path d="M17 16C2 16 3 40 21 41M55 16c15 0 14 24-4 25" fill="none" stroke="#8d9499" stroke-width="4"/><path d="M15 10h42c0 24-6 40-21 40S15 34 15 10z" fill="#dfe4e7" stroke="#6d7478" stroke-width="1.500"/><path d="M20 13c1 18 5 28 11 32" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/><path d="M32 50h8v12h-8z" fill="#c3cacd" stroke="#6d7478" stroke-width="1.500"/><path d="M24 62h24l4 8H20z" fill="#dfe4e7" stroke="#6d7478" stroke-width="1.500"/><path d="M12 70h48v15H12z" fill="#5a3a1c" stroke="#33200e" stroke-width="1.500"/><g stroke="#0002" stroke-width=".5"><path d="M22 20h13v5H22z" fill="#c8202b"/><path d="M22 25h13v5H22z" fill="#fff"/><path d="M22 30h13v5H22z" fill="#22499a"/><path d="M37 20h4.400v15H37z" fill="#1b1b1d"/><path d="M41.400 20h4.300v15h-4.300z" fill="#f4c918"/><path d="M45.700 20H50v15h-4.300z" fill="#c8202b"/></g><path d="M28 74h16v7H28z" fill="#e4e6ea"/></svg>`,
    jong: (aan, j = '') => { const p = Array.from({ length: 18 }, (_, i) => { const h = i * Math.PI / 9; return `<circle cx="${(36 + 25 * Math.cos(h)).toFixed(1)}" cy="${(34 + 25 * Math.sin(h)).toFixed(1)}" r="6.400"/>`; }).join(''); return `<svg class="bzp" viewBox="0 0 72 96" aria-hidden="true"><path d="M25 54 18 92l11-7 6 9 4-36zM47 54l7 38-11-7-6 9-4-36z" fill="#2f8f4a" stroke="#17572a" stroke-width="1.500"/><g fill="#f4c918" stroke="#a87f06" stroke-width="1.200">${p}</g><circle cx="36" cy="34" r="20" fill="#fffbe8" stroke="#a87f06" stroke-width="1.500"/><path d="M36 ${j ? 38 : 44}V${j ? 26 : 30}" stroke="#2f8f4a" stroke-width="2.600" stroke-linecap="round"/><path d="M36 ${j ? 29 : 34}c-8 1-11-3-11-9 7-1 11 2 11 9zM36 ${j ? 26 : 31}c0-7 4-10 11-9 0 7-4 10-11 9z" fill="#4db35c" stroke="#17572a" stroke-width="1.200"/>${j ? `<text x="36" y="49" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="12" fill="#17572a">${j}</text>` : ''}</svg>`; }
  };
  const prijs = (k, aan = true, j) => TEKEN[k](aan, j);
  // de prijzen in de Prijzenkast: per soort de jaren waarin je hem won
  const gewonnen = (S, k) => Object.entries(S.bijz || {}).filter(([, q]) => q[k]?.p === 1).map(([j, q]) => [+j, q[k]]);
  const geweest = S => Object.values(S.bijz || {}).some(q => Object.keys(q).length);
  return { BIJZ, LEER: BIJZLEER, DOEL, SOORT, SOORTEN, VERZONNEN, LOK, LOKKEN, LOKZIN, lokVoor, lokMaat, plan, zaterdagen, van, agenda, uitslag, magNiet, kandidaten, hond, tijd, open, maak, kiesEigen, koers, mij, vanJou, weer, verwerk, snel, sluit, stand, schat, kans, totaal, eindLamp, eindJong, magWissel, wissel, plaats, prijs, gewonnen, geweest, jaarVan };
})();
