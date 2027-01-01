/* Jouw eigen wedstrijd met een bokaal (rapport ronde 2, punt 15 en 18). Jeroen koos bij vraag 4 voor A: "Eén keer per jaar betaal jij de bokaal. Die heet naar je beste hond, en jij kiest de baan en wie er mag komen."
   En over de bokaal: "Je kiest de vorm, het lint en wat erin gegraveerd staat. Hij blijft in je Prijzenkast staan." Hier staan de regels, de prijzen en de teksten. De schermen staan in js/bokaalscherm.js, de bokaal zelf in js/bokaal3d.js.
   Alles eraan is verzonnen: de wedstrijd, de prijzen, de uitslag en wat de mensen zeggen. Tineke en Esmée komen nooit: die horen bij de echte wedstrijden.
   S.bokaal = { o: de bokaal { vorm, stof, lint, naam, hond: nummer van de hond, dier: hoe hij eruitziet, tekst, van: jaar }, ed: [{ j, naam, e }] de plaatjes op de voet, f: foto, oud: [{ o, ed, f }] eerdere bokalen,
     ster: hoe bekend je wedstrijd is, j: { jaar: uitslag }, nu: de wedstrijd die eraan komt { j, t, b, geld, plek, g: gasten, x: extra's, betaald, o: nieuwe bokaal, v: het veld op de dag zelf } } */
const Bokaal = (() => {
  const DAG = 864e5, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), jaarVan = t => new Date(t).getUTCFullYear(), BANEN = Spel.BANEN;
  /* alle bedragen in guldens. vanaf: zoveel moet er in kas zijn voordat het kaartje verschijnt. a, b en c: wat de eigenaar van een hond uit klasse A wil zien (a bij 60 punten, en dan oplopend), perB: per punt boven de 52. top: wat de bekendste hond kost.
     ster: zoveel minder vragen ze per ster die je wedstrijd heeft. De rest zijn punten voor het rapportcijfer van de reling */
  const BOKAAL = { vanaf: 150, tin: 60, koper: 110, zilver: 240, goud: 480, massief: 4500, amfoor: 20, terrine: 40, beeld: 90, plaatje: 15, huur: 60, ver: 90, snert: 45, fanfare: 120, lampen: 80, a: 100, b: 30, c: 2.2, perB: 10, top: 2500, ster: .12,
    basis: 5.5, veld: 1.2, spanning: 1.1, saai: .4, leeg: .35, nat: .5, warm: .2, muziek: .2, licht: .3, weer: .3, bekend: 7, roem: 1 };
  // zoveel vindt de reling van het metaal
  const GLANS = { tin: 0, koper: .15, zilver: .3, goud: .45, massief: .7 };
  Object.assign(Spel.REG, { BOKAAL, GLANS });
  const PRIJZEN = [0, 250, 1000, 2500], VER = ['beringen'], NIET = ['versoix'], PLEK = 6;
  const VORMEN = { kelk: 'Beker', amfoor: 'Vaas met oren', schaal: 'Schaal', terrine: 'Soepterrine', beeld: 'Beeldje van de hond' }, STOFFEN = { tin: 'Tin', koper: 'Koper', zilver: 'Zilver', goud: 'Verguld', massief: 'Massief goud' }, LINTEN = { rood: 'Rood', blauw: 'Blauw', groen: 'Groen', oranje: 'Oranje', nl: 'Nederlandse vlag', be: 'Belgische vlag' };
  const SPREUK = ['Niet omkijken', 'Zonder haas geen ren', 'Voor wie het eerst thuis is', 'Tweede is ook snel', 'Met dank aan de achterpoten'], MAXTEKST = 28;
  const EXTRA = { snert: ['Snert voor iedereen', 'Greet kookt. Met regen telt het dubbel.'], fanfare: ['De fanfare', 'Ze kennen vier nummers, en jij hoort ze alle vier.'], lampen: ['Lampen langs de baan', 'Dan lopen we \'s avonds.'] };
  const SOORT = { n: 'Jouw eigen wedstrijd', kort: 'Eigen wedstrijd', naar: 'Naar jouw eigen wedstrijd' }, VERZONNEN = 'Verzonnen. In het echt was er geen wedstrijd die zo heette.';

  /* ---------- de hond naar wie hij heet ---------- */
  const ruw = (h, t) => Spel.totaal(Spel.kracht(h, t)), zeges = (S, h) => (S.bekers || []).filter(b => b.id === h.id && b.p === 1).length, thuis = S => S.thuisbaan || 'son', eigen = (S, h) => S.honden.some(q => q.id === h.id);
  // Slimme Wendela van de Zandkuil heet gewoon Wendela, net als in js/scherm.js
  const roep = h => { if (h.echt) return 'Lotje'; const l = h.naam.replace(/^Red Palulu('s)?\s+/i, '').split(' '); return l[1] && /^[A-Z][a-z]+e$/.test(l[0]) && /^[A-Z]/.test(l[1]) ? l[1] : l[0]; };
  // je beste hond staat voorop: de meeste gewonnen finales, en daarna de sterkste
  const naamhonden = S => [...S.honden].sort((a, b) => zeges(S, b) - zeges(S, a) || ruw(b, S.t) - ruw(a, S.t));
  // alleen wat nodig is om hem te tekenen, zodat het beeldje blijft als de hond er niet meer is
  const dier = h => { const q = {}; for (const k of ['id', 'naam', 'echt', 'sekse', 'maat', 'bouw', 'zaad', 'gen', 'k', 'geb', 'ruw']) if (h[k] !== undefined) q[k] = JSON.parse(JSON.stringify(h[k])); return q; };
  const ontwerp = (h, q = {}) => ({ vorm: 'kelk', stof: 'zilver', lint: 'nl', tekst: SPREUK[0], ...q, naam: roep(h), hond: h.id, dier: dier(h) });
  const volnaam = o => `De ${o.naam} Bokaal`;

  /* ---------- wanneer ---------- */
  // de zaterdagen van dit seizoen waarop je club vrij is: geen lichte training, en geen bijzondere dag
  function zaterdagen(S, j) { const nu = Math.max(S.t, S.zat || 0), bezet = Object.values(Bijzonder.plan(S, j)); return Bijzonder.zaterdagen(S, j).filter(t => t > nu && !bezet.includes(t)); }
  // het jaar waarvoor je nu kunt uitschrijven. In de winter is dat het volgende
  function jaar(S) { const j = jaarVan(S.t); return [j, j + 1].find(q => !S.bokaal?.j?.[q] && zaterdagen(S, q).length) || 0; }
  const mag = S => !S.oefen && !S.vrij && !S.einde && !S.nestIn && (!!S.bokaal || (S.kas || 0) >= BOKAAL.vanaf);
  // je was er niet: de wedstrijd gaat naar de volgende vrije zaterdag, en anders krijg je alles terug
  function kijk(S) {
    const B = S.bokaal, n = B?.nu; if (!n || S.zat === n.t || S.t < n.t && !S.einde) return ''; const was = n.t, l = S.einde ? [] : zaterdagen(S, n.j);
    if (l.length) { n.t = l[0]; delete n.v; return `Je was er niet op ${Spel.datum(was)}, en zonder jou begint niemand. Wim heeft jouw wedstrijd verzet naar zaterdag ${Spel.datum(n.t)}.`; }
    const terug = afblazen(S); return `Jouw eigen wedstrijd ging dit jaar niet door, want je was er niet bij. Je krijgt ${terug} gulden terug. De graveur was gelukkig nog niet begonnen.`;
  }

  /* ---------- wie wil er komen? ---------- */
  function vraagt(S, h) { const r = ruw(h, S.t), p = h.vast ? BOKAAL.top : r >= 60 ? BOKAAL.a + BOKAAL.b * (r - 60) + BOKAAL.c * (r - 60) ** 2 : Math.max(0, (r - 52) * BOKAAL.perB); return Math.min(BOKAAL.top, Math.round(p * (1 - BOKAAL.ster * (S.bokaal?.ster || 0)) / 10) * 10); }
  const vind = (S, id) => { for (const k in S.riv) { const h = S.riv[k].find(q => q.id === id); if (h) return h; } return null; };
  // een rijtje van ongeveer zestien honden uit de vaste groep, van sterk naar zwak: de top van klasse A, een paar uit B en C, en de bekendste van allemaal. Wie je al koos, blijft erbij staan
  function lijst(S, gekozen = []) {
    Spel.poule(S); const vrij = l => Spel.startklaar(S, l).filter(h => !h.vast && !h.land), groep = kl => ['reu', 'teef'].flatMap(s => vrij(S.riv[s + kl] || [])).sort((a, b) => ruw(b, S.t) - ruw(a, S.t)), strooi = (l, n) => Array.from({ length: Math.min(n, l.length) }, (_, i) => l[Math.round(i * (l.length - 1) / Math.max(1, n - 1))]);
    const A = groep('A'), ster = (S.riv.reuA || []).find(h => h.vast && h.land === 'B' && Spel.startklaar(S, [h]).length); // Mads, en later zijn zoon
    const l = [ster, ...A.slice(0, 3), ...strooi(A.slice(3), 4), ...strooi(groep('B'), 5), ...strooi(groep('C'), 3), ...gekozen.map(id => vind(S, id))]; return [...new Set(l.filter(Boolean))].sort((a, b) => ruw(b, S.t) - ruw(a, S.t));
  }
  const komt = (S, h, geld) => vraagt(S, h) <= geld;
  // in één tik een veld: de sterksten die willen komen, honden van de kracht van je eigen hond, of van alles wat
  function vul(S, q, wie) {
    const l = lijst(S, q.g).filter(h => komt(S, h, q.geld)), n = PLEK - q.plek, r = h => ruw(h, S.t), eig = S.honden.filter(h => !h.pensioen).map(r), mik = eig.length ? Math.max(...eig) : 55; if (wie === 'leeg') return q.g = [];
    const s = wie === 'gelijk' ? [...l].sort((a, b) => Math.abs(r(a) - mik) - Math.abs(r(b) - mik)) : wie === 'mix' ? Array.from({ length: Math.min(n, l.length) }, (_, i) => l[Math.round(i * (l.length - 1) / Math.max(1, n - 1))]) : l; return q.g = [...new Set(s)].slice(0, n).map(h => h.id);
  }

  /* ---------- uitschrijven ---------- */
  const huur = (S, b) => b === thuis(S) ? 0 : VER.includes(b) ? BOKAAL.ver : BOKAAL.huur, banen = S => [thuis(S), ...Object.keys(BANEN).filter(b => b !== thuis(S) && !NIET.includes(b))];
  // een begin om mee te spelen: je beste hond, je eigen baan, en zoveel prijzengeld als je makkelijk kunt missen
  function klad(S) {
    const B = S.bokaal, n = B?.nu; if (n) return { j: n.j, t: n.t, b: n.b, geld: n.geld, plek: n.plek, g: [...n.g], x: { ...n.x }, nieuw: !!n.o, o: n.o ? { ...n.o } : { ...B.o } };
    const j = jaar(S); if (!j) return null; const kas = S.kas || 0, h = naamhonden(S)[0], q = { j, t: zaterdagen(S, j)[0], b: thuis(S), geld: kas > 900 ? 250 : 0, plek: 1, g: [], x: {}, nieuw: !B?.o, o: B?.o ? { ...B.o } : ontwerp(h, { stof: kas > 700 ? 'zilver' : kas > 320 ? 'koper' : 'tin' }) }; vul(S, q, 'gelijk'); return q;
  }
  const bokaalprijs = o => BOKAAL[o.stof] + (BOKAAL[o.vorm] || 0);
  const rekening = (S, q) => [q.nieuw ? [`${VORMEN[q.o.vorm]}, ${STOFFEN[q.o.stof].toLowerCase()}`, bokaalprijs(q.o)] : ['Een plaatje erbij op de voet', BOKAAL.plaatje], ...(huur(S, q.b) ? [[`Huur van de baan in ${BANEN[q.b].n}`, huur(S, q.b)]] : []), ...(q.geld ? [['Prijzengeld', q.geld]] : []), ...Object.keys(EXTRA).filter(k => q.x[k]).map(k => [EXTRA[k][0], BOKAAL[k]])];
  const kost = (S, q) => rekening(S, q).reduce((s, r) => s + r[1], 0), ruimte = S => (S.kas || 0) + (S.bokaal?.nu?.betaald || 0); // wat je al betaalde, telt mee als je nog iets verandert
  function bestel(S, q) {
    const k = kost(S, q); if (k > ruimte(S)) return false; const B = S.bokaal ||= { ed: [], oud: [], j: {}, ster: 0 }; S.kas = ruimte(S) - k;
    B.nu = { j: q.j, t: q.t, b: q.b, geld: q.geld, plek: q.plek, g: q.g.slice(0, PLEK - q.plek), x: { ...q.x }, betaald: k, ...(q.nieuw ? { o: { ...q.o, van: q.j } } : {}) }; return true;
  }
  function afblazen(S) { const B = S.bokaal, n = B?.nu; if (!n) return 0; S.kas = (S.kas || 0) + n.betaald; delete B.nu; if (!B.o && !Object.keys(B.j).length) delete S.bokaal; return n.betaald; }

  /* ---------- de dag zelf ---------- */
  const dag = (S, z) => { const n = S.bokaal?.nu; return z && n && n.t === z.t ? n : null; }, uitslag = (S, z) => { const u = z && S.bokaal?.j?.[jaarVan(z.t)]; return u && u.t === z.t ? u : null; };
  const nuO = S => S.bokaal?.nu?.o || S.bokaal?.o;
  const kopie = h => { const q = JSON.parse(JSON.stringify(h)); q.uitslagen = []; q.boek = []; q.moe = 0; q.blessure = 0; for (const k of ['inzet', 'inl', 'foto']) delete q[k]; return q; };
  const magNiet = (S, h, z) => Spel.zatMag(S, h, 'proef', z) || (Spel.zatVan(h, z).n.length ? 'Heeft vandaag al geoefend' : ''), eigenLijst = (S, z) => S.honden.filter(h => !magNiet(S, h, z)).sort((a, b) => ruw(b, z.t) - ruw(a, z.t));
  const hond = (S, id) => S.honden.find(h => h.id === id) || S.bokaal?.nu?.v?.x.find(h => h.id === id);
  // op de dag zelf: wie is er gekomen? Is een gast loops of geblesseerd, dan komt er iemand anders voor in de plaats
  function open(S, z) {
    const n = dag(S, z); if (!n) return null; if (n.v) return n.v; Spel.poule(S); const er = [], weg = [];
    for (const id of n.g) { const h = vind(S, id); h && Spel.startklaar(S, [h]).length ? er.push(h) : weg.push(h?.naam || ''); }
    const over = lijst(S).filter(h => !er.includes(h) && !n.g.includes(h.id) && komt(S, h, n.geld)), ruil = []; for (const w of weg) { const mik = er.length ? er.reduce((s, h) => s + ruw(h, S.t), 0) / er.length : 50, h = over.sort((a, b) => Math.abs(ruw(a, S.t) - mik) - Math.abs(ruw(b, S.t) - mik)).shift(); if (h) er.push(h); ruil.push([w, h?.naam || '']); }
    // kan er geen hond van jezelf lopen, dan blijft dat hok niet leeg
    const kan = eigenLijst(S, z).length; if (n.g.length + n.plek >= PLEK) for (let i = kan; i < n.plek; i++) { const h = over.shift(); if (h) { er.push(h); ruil.push(['', h.naam]); } }
    return n.v = { x: er.map(kopie), ruil, e: eigenLijst(S, z).slice(0, n.plek).map(h => h.id) };
  }
  const plekken = n => PLEK - n.v.x.length; // zoveel eigen honden passen erbij: een lege plek mag je vullen, met hooguit twee
  function kiesEigen(S, z, id) { const n = dag(S, z), v = n && open(S, z); if (!v) return; const max = Math.min(2, plekken(n)); v.e = v.e.includes(id) ? v.e.filter(q => q !== id) : max ? [...v.e, id].slice(-max) : v.e; }
  const veld = (S, z) => { const v = open(S, z); return v ? [...v.e.map(id => hond(S, id)).filter(Boolean), ...v.x] : []; };
  function koers(S, z) {
    const n = dag(S, z), l = veld(S, z), b = BANEN[n.b], v = Object.assign([...l], { hok: Spel.lotHok(l.length) }), K = new Spel.Koers(v, b, Spel.kort(b), n.t, { veilig: true, weer: Bijzonder.weer(S, z, n.x.lampen ? 'lamp' : ''), hand: h => eigen(S, h) }); K.bijz = 1; K.dag = n.t; return K;
  }
  const goed = d => d.f && !d.storen && !d.val;

  /* ---------- wat vindt de reling ervan? ----------
     Een rapportcijfer, uit dingen die je zelf in de hand hebt en één ding dat je niet in de hand hebt: hoe spannend het wordt. Bij elk onderdeel zegt iemand iets. In Jeroens maatstaf voor een grap: iemand zegt iets ernstigs, en een kort droog antwoord laat zien dat het erger is */
  const PRAAT = {
    tin: ['"Waar is de bokaal?" vraagt de burgemeester. "U heeft uw as erin getikt," zegt Greet.', '"Tin," zegt Ome Cor. "Net als mijn bruiloft." "Hoe ging die?" "Ook gedeukt."'],
    koper: ['"Echt koper," zegt Wim trots. "Klopt," zegt de loodgieter. "Die leiding mis ik."', 'De bokaal glimt prachtig. "Vanmorgen zat er nog soep in," zegt Greet.'],
    zilver: ['Tante Riet poetste de bokaal tot ze zichzelf erin zag. "Te hard," zegt Wim. "De naam is eraf."', '"Is het echt zilver?" vraagt Patrick. Ome Cor heeft erin gebeten. Zijn tand staat er nog in.'],
    goud: ['"Verguld," zegt de voorzitter. "Wat zit eronder?" "Niet krabben," zegt de graveur.', '"Goud!" roept Patrick. Hij heeft hem voor de zekerheid geschuurd. Nu is hij van zilver.'],
    massief: ['"Massief goud," zegt de voorzitter. "Wie past erop?" "Ome Cor." "En waar is Ome Cor?"', 'De prijzentafel zakte door zijn poten. De tweede ook. Hij staat nu op het dressoir van tante Riet. Zij weet het nog niet.'],
    sterk: ['"Zulke honden zie je hier nooit," zegt tante Riet. "Nee," zegt Wim. "Ik heb gezegd dat het in Parijs was."', '"Wat een veld," zegt de krant. "Hoe krijg je die mensen hier?" "Ik heb taart beloofd," zegt de voorzitter. Er is geen taart. Ze kijken al een uur naar hem.'],
    zwak: ['"Een gezellig veld," zegt de voorzitter. Dat zei hij vorig jaar ook over de brand.', '"Een ren met ruimte voor verbetering," zegt de omroeper. Ze waren nog niet gestart.'],
    nek: ['"Wie won er?" vraagt tante Riet. "Dat weten we dinsdag," zegt de jury. "De foto ligt bij de drogist."', 'De eigenaar van de nummer twee heeft het verschil nagemeten. Vier keer. Het werd steeds groter.'],
    saai: ['"Was het spannend?" vraagt tante Riet, die te laat kwam. "De winnaar is al thuis," zegt Wim.', 'De nummer twee is ook binnengekomen. Daar zijn getuigen van.'],
    leeg: ['"Niet alle hokken zijn bezet," zegt Wim. "Dan is iedereen bijna kampioen."', '"Waar zijn de anderen?" vraagt de krant. "Die zijn zo snel dat je ze niet ziet," zegt Ome Cor.'],
    snert: ['"Lekkere snert," zegt Patrick. "Die is van dinsdag," zegt Greet. "Welke dinsdag?" Greet rekent nog.', 'Er was snert voor zestig man, en er kwamen er veertig. "En de rest?" "Ome Cor," zegt Greet. "Hij ligt bij de EHBO."'],
    fanfare: ['De fanfare speelde het volkslied. "Van welk land?" vraagt tante Riet. Daar wordt nog over vergaderd.', '"Mooi, die fanfare," zegt tante Riet. "Ze zijn nog aan het stemmen," zegt Wim. Het was het laatste nummer.'],
    lampen: ['"Prachtig, die lampen," zegt tante Riet. "Ja," zegt Wim. "Het hele dorp zit zonder stroom."', 'Onder de lampen zag je alles. Ook wie zijn contributie nog niet had betaald.'],
    regen: ['"Het klaart op," zei Wim om twee uur. Om vier uur zei hij het weer, vanaf het dak.', '"De baan is wat zacht," zegt de baancommissaris. Hij stond erop toen hij dat zei. Nu zie je alleen zijn pet nog.'],
    zelf: ['Jouw hond wint jouw bokaal. "Toevallig," zegt Ome Cor. Dat zegt hij nu al een uur.', '"En de winnaar is ... van de organisator." Het applaus kwam in delen.'],
    weer: ['"Alweer jij," zegt Greet. "Zullen we de bokaal anders gewoon bij je thuis laten?"', 'De graveur had het plaatje al klaar. Hij rekent op vaste klanten.']
  };
  const zin = (k, j) => PRAAT[k][j % PRAAT[k].length];
  // geeft { c: het cijfer, l: [[wat, punten, wat iemand zegt]] }
  function cijfer(S, n, K, o) {
    const j = n.j, l = [], t = n.t, O = nuO(S), m = o.filter(goed), v = m.length > 1 ? m[1].f - m[0].f : 2, r = K.d.reduce((s, d) => s + ruw(d.h, t), 0) / K.d.length, nat = (K.weer?.nat || 0) > .1, kr = clamp((r - 44) / 26, 0, 1), uit = (w, p, z) => l.push([w, Math.round(p * 10) / 10, z]);
    uit(`De bokaal: ${STOFFEN[O.stof].toLowerCase()}`, GLANS[O.stof], zin(O.stof, j)); uit('Het veld', BOKAAL.veld * kr, kr > .6 ? zin('sterk', j) : kr < .3 ? zin('zwak', j) : '');
    uit('De finish', v <= .05 ? BOKAAL.spanning : v <= .12 ? BOKAAL.spanning * .75 : v <= .25 ? BOKAAL.spanning * .45 : v <= .5 ? BOKAAL.spanning * .15 : v > 1 ? -BOKAAL.saai : 0, v <= .05 ? zin('nek', j) : v > 1 ? zin('saai', j) : '');
    if (K.d.length < PLEK) uit('Lege hokken', -BOKAAL.leeg * (PLEK - K.d.length), zin('leeg', j)); if (nat) uit('Regen', -BOKAAL.nat, zin('regen', j));
    if (n.x.snert) uit('De snert', BOKAAL.warm * (nat ? 2 : 1), zin('snert', j)); if (n.x.fanfare) uit('De fanfare', BOKAAL.muziek, zin('fanfare', j)); if (n.x.lampen) uit('De lampen', BOKAAL.licht, zin('lampen', j));
    const ik = m[0] && eigen(S, m[0].h); if (ik) { let al = 0; while (S.bokaal.j[j - 1 - al]?.e) al++; uit(al ? 'Weer een hond van jou' : 'Een hond van jou', al ? -BOKAAL.weer * Math.min(3, al) : 0, zin(al ? 'weer' : 'zelf', j)); }
    return { c: Math.round(clamp(l.reduce((s, q) => s + q[1], BOKAAL.basis), 1, 10) * 10) / 10, l };
  }
  function meld(S, z, h) { // een eigen hond heeft zijn zaterdag gehad: net zo goed als een training
    const q = Spel.zatVan(h, z), p = Spel.doel(h, z.t), win = {}, L = Bijzonder.LEER, D = Bijzonder.BIJZ; for (const e in L) { const d = Math.max(0, p[e] - h.k[e]) * L[e]; h.k[e] += d; win[e] = d; } q.vorm += D.vorm; h.sociaal = clamp((h.sociaal || 0) + D.samen, 0, 1); for (let i = 0; i < z.max; i++) q.n.push({ w: 'bijz', k: 1, b: 'eigen' }); q.moe += D.moe; h.zat = q; return win;
  }
  const plaatnaam = h => h.naam.length > 24 ? roep(h) : h.naam;
  // verwerkt de ren: cijfer, plaatje, geld, aanzien en het bericht in De Lange Neus. Geeft { U: de uitslag, o: de honden op volgorde, win: wat je eigen honden leerden }
  function verwerk(S, z, K) {
    const B = S.bokaal, n = dag(S, z); if (!n) return null; const o = [...K.uitslag()].sort((a, b) => !goed(a) - !goed(b)), w = o[0], e = eigen(S, w.h), win = {}, { c, l } = cijfer(S, n, K, o);
    for (const d of K.d) if (eigen(S, d.h)) win[d.h.id] = meld(S, z, S.honden.find(h => h.id === d.h.id));
    if (n.o) { if (B.o) B.oud.push({ o: B.o, ed: B.ed, ...(B.f ? { f: B.f } : {}) }); B.o = n.o; B.ed = []; delete B.f; } B.ed.push({ j: n.j, naam: plaatnaam(w.h), ...(e ? { e: 1 } : {}) });
    const ster = c >= BOKAAL.bekend && (B.ster || 0) < 5 ? 1 : 0, roem = Math.round(BOKAAL.roem * (c >= 9 ? 6 : c >= 8 ? 4 : c >= 7 ? 3 : c >= 6 ? 2 : 1)); B.ster = (B.ster || 0) + ster; S.roem = (S.roem || 0) + roem; if (e) { S.kas = (S.kas || 0) + n.geld; }
    const mijn = o.map((d, i) => [d, i + 1]).filter(([d]) => eigen(S, d.h)), U = { t: n.t, b: n.b, w: w.h.id, n: w.h.naam, ...(e ? { e: 1 } : {}), ti: goed(w) ? +w.f.toFixed(2) : 0, c, l, geld: n.geld, roem, ster, kost: n.betaald, m: mijn.map(([d, p]) => [d.h.id, d.h.naam, goed(d) ? p : 0]), win }; B.j[n.j] = U; delete B.nu; krant(S, U); return { U, o, win };
  }
  const snel = (S, z) => { const K = koers(S, z); K.uit(); return verwerk(S, z, K); };
  function krant(S, U) {
    const j = jaarVan(U.t), O = S.bokaal.o, b = BANEN[U.b].n, n = S.bokaal.ed.length, keer = Object.keys(S.bokaal.j).length, [, , zei] = U.l.filter(q => q[2]).sort((a, c) => Math.abs(c[1]) - Math.abs(a[1]))[0] || ['', 0, ''];
    globalThis.Leven?.nieuws?.(S, U.c >= 8 ? 80 : 68, `${U.n} wint ${volnaam(O).replace(/^De/, 'de')}`, `${keer === 1 ? 'De eerste keer' : `Alweer de ${keer}e keer`}, op de baan in ${b}. ${zei} De reling geeft de dag een ${String(U.c).replace('.', ',')}.`);
  }

  /* ---------- voor de Prijzenkast en de uitdaging ---------- */
  const jaren = S => Object.entries(S.bokaal?.j || {}).map(([j, u]) => [+j, u]).sort((a, b) => a[0] - b[0]), beste = S => Math.max(0, ...jaren(S).map(([, u]) => u.c));
  return { BOKAAL, GLANS, PRIJZEN, VORMEN, STOFFEN, LINTEN, SPREUK, MAXTEKST, EXTRA, SOORT, VERZONNEN, PLEK, PRAAT, roep, ruw, naamhonden, ontwerp, volnaam, zaterdagen, jaar, mag, kijk, vraagt, lijst, komt, vul, huur, banen, klad, bokaalprijs, rekening, kost, ruimte, bestel, afblazen, dag, uitslag, nuO, open, plekken, kiesEigen, magNiet, eigenLijst, hond, veld, koers, verwerk, snel, jaren, beste, jaarVan, thuis, vind };
})();
