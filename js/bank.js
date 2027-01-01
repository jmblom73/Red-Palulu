/* Met zes op de bank (rapport ronde 2, punt 19). Belofte aan Jeroen: "Iedereen kiest een dek. Vijf rennen op de tv, punten voor de eerste drie, en aan het eind de beker van de avond. Zonder geld." Hij koos het op 1-1-2027, "Voor 1 t/m 6 personen".
   Hoe het gaat: wie er zit krijgt een plek op de bank. Voor elke ren kiest ieder om de beurt een dek, en wie achteraan staat mag eerst. De eerste drie krijgen 3, 2 en 1 punt. Eén keer per avond mag je de worst van tante Riet erbij leggen: dan tellen je punten dubbel.
   Lege plekken kunnen de vaste klanten uit de kantine innemen, ieder met zijn eigen gekke manier van kiezen. In je eentje doen ze altijd mee.
   Er is maar één afstandsbediening of telefoon nodig: je geeft hem door. Tijdens de ren valt er niets te drukken, alleen te roepen.
   De honden zijn verzonnen, op Lotje na. Zij loopt de laatste ren, met je beste eigen hond als die goed genoeg is. Tineke en Esmée komen niet. Alles wat de mensen zeggen is verzonnen. */
const Bank = (() => {
  const { clamp, kies } = Spel, PUNT = [3, 2, 1], PLEKKEN = 6, POT = 16, KLANTPAUZE = 1100;
  // de rennen van een avond. kort: deze drie bij een korte avond
  const RONDES = [
    { n: 'De openingsren', kl: 'A', kort: 1, x: 'Iedereen is nog fris. De honden ook.' },
    { n: 'De jeugd', kl: 'B', x: 'Jonge honden. Ze weten nog niet wat ze kunnen, dus jullie ook niet.' },
    { n: 'De lange benen', ras: 'greyhound', kort: 1, x: 'Greyhounds. Die nemen de lange afstand.' },
    { n: 'De modderren', kl: 'A', w: 'stort', x: 'Het regent al de hele dag. De honden vinden het prima.' },
    { n: 'De laatste ren', kl: 'A', uur: 'avond', lotje: 1, kort: 1, x: 'En daar is Lotje. Wie achteraan staat, mag nu als eerste kiezen.' }
  ];
  // wat er in het programmaboekje over een hond staat: zijn beste en zijn zwakste punt, vergeleken met de andere vijf. Het klopt altijd, maar het zegt niet alles
  const ZEGT = {
    start: ['Is weg voordat de klep het weet', 'Denkt eerst na en vertrekt dan'], top: ['Op het rechte stuk de snelste', 'Op het rechte stuk halen ze hem in|Op het rechte stuk halen ze haar in'], duur: ['Loopt na de finish nog een rondje', 'Het laatste stuk is altijd te lang'],
    bocht: ['Gaat door de bocht als op rails', 'Neemt de bocht via de parkeerplaats'], inzicht: ['Vindt altijd een gaatje', 'Ziet gaatjes die er niet zijn'], hart: ['Geeft nooit op', 'Vindt derde ook heel mooi'], fel: ['Ziet alleen de haas', 'Ziet ook het publiek'], sterk: ['Gaat voor niemand opzij', 'Gaat opzij en zegt sorry']
  }, /* hoe zwaar elk punt telt in deze velden, nagemeten over 34.000 rennen (kennelgame/familie/regr.js) */ WEEGT = { start: .11, top: .21, duur: .14, bocht: .13, inzicht: .11, hart: .1, fel: .1, sterk: .1 };
  const zegt = l => { const E = Object.keys(ZEGT), gem = Object.fromEntries(E.map(e => [e, l.reduce((s, h) => s + h.k[e], 0) / l.length])); return l.map(h => { const z = E.map(e => [e, (h.k[e] - gem[e]) * WEEGT[e]]).sort((a, b) => b[1] - a[1]), x = (e, n) => { const q = ZEGT[e][n].split('|'); return q[h.sekse === 'teef' ? q.length - 1 : 0]; }; return [x(z[0][0], 0), x(z.at(-1)[0], 1)]; }); };

  /* ---------- de vaste klanten uit de kantine. kies geeft het dek, l = de honden, vrij = de dekken die nog over zijn. Niemand weet wie er wint: ook ome Cor kijkt alleen naar de vorige drie rennen ---------- */
  const laagste = (vrij, f) => vrij.reduce((b, i) => f(i) < f(b) ? i : b, vrij[0]);
  const KLANT = {
    riet: { n: 'Tante Riet', s: 'Riet', m: 1, kies: (R, vrij) => laagste(vrij, i => R.l[i].kg), x: ['Die is te mager. Die neem ik.', 'Ach, die smalle. Kom maar bij mij.', 'Die heeft vandaag nog niets gegeten. Dat zie ik.'], worst: r => r === 0, bij: 'De worst gaat er meteen bij. Koud is hij niet lekker.' },
    piet: { n: 'Oom Piet', s: 'Piet', m: 2, kies: (R, vrij) => vrij.includes(0) ? 0 : vrij[0], x: ['Rood. Rood wint altijd.', 'Rood. Ik heb er een systeem voor.', 'Rood. Vorige keer was pech.'], mis: ['Rood is al weg? Wie doet nou zoiets.', 'Dan deze. Van een afstand lijkt hij rood.'], worst: () => false },
    cor: { n: 'Ome Cor', s: 'Cor', m: 0, kies: (R, vrij) => laagste(vrij, i => som(R.vorm[i])), x: ['Ik zeg niks. Maar ik neem deze.', 'Die liep gisteren ook al zo.', 'Vraag maar niet hoe ik dat weet.'], worst: (r, n) => r === n - 1, bij: 'En nu de worst erbij.' },
    wim: { n: 'Wim', s: 'Wim', m: 4, kies: (R, vrij) => vrij.includes(2) ? 2 : vrij.at(-1), x: ['Wit. Dat zie ik zonder bril.', 'Wit. Mijn bril ligt nog in de auto.', 'Wit. Of is dat geel?'], mis: ['Dan maar deze. Welke kleur is het?', 'Die andere. Ja, die. Of die ernaast.'], worst: (r, n) => r === Math.floor(n / 2), bij: 'Hé, een worst. Van wie is die?' },
    patrick: { n: 'Patrick', s: 'Patrick', m: 3, kies: (R, vrij, vorig) => vorig != null && vrij.includes(vorig) ? vorig : laagste(vrij, i => -R.l[i].naam.length), x: ['Die won net ook.', 'Zelfde dek als de vorige winnaar. Dat is statistiek.'], mis: ['De langste naam. Daar krijg je het meeste voor.', 'Die naam alleen al.'], worst: () => false }
  };

  /* ---------- een ren maken ---------- */
  function ren(def, baan, gast = [], bezet = new Set()) {
    const b = Spel.BANEN[baan], F = Familie, R = Math.random; let l;
    if (def.ras) l = F.dicht(Spel.greys({ greys: null, riv: {}, honden: [], t: F.T, markt: null }).filter(h => !h.turbo), null, PLEKKEN);
    else { const wie = new Set([...bezet, ...gast.map(h => h.naam)]), pot = Array.from({ length: POT }, () => Spel.rivaal(R() < .5 ? 'teef' : 'reu', def.kl, F.T, wie)); l = [...gast, ...F.dicht(pot, gast.length ? Spel.rating(gast[0]) : null, PLEKKEN - gast.length)]; }
    l = F.schud(l).map((h, i) => F.fit(h, `bank${i}`)); l.forEach(h => bezet.add(h.naam));
    const w = def.w || (R() < .72 ? 'droog' : kies(['nat', 'miezer', 'regen'])), uur = def.uur || kies(['ochtend', 'middag']), tijd = kies(Object.keys(WeekRen.TIJD));
    const Q = { def, baan, afstand: def.ras ? Spel.lang(b) : Spel.kort(b), ras: def.ras || 'whippet', w, uur, tijd, l, hok: Spel.lotHok(l.length), zegt: zegt(l), weer: F.weer(w, uur, tijd, `bank|${R()}`), dag: F.T + Math.floor(R() * 300) * Spel.DAG }; Q.vorm = eerder(Q); return Q;
  }
  /* hoe deze zes de vorige drie keer eindigden. Het spel loopt die drie rennen echt, met een andere loting en een andere dagvorm: net als in het programmaboekje van toen zegt het iets, maar niet alles. Nagemeten: wie er goed naar kijkt, haalt op een avond bijna zeven punten en wint 26 van de 100 avonden van de vijf vaste klanten, wie gokt ruim vijf en 14 */
  const eerder = R => { const v = R.l.map(() => []); for (let n = 1; n <= 3; n++) { const K = koers({ ...R, hok: Spel.lotHok(R.l.length), dag: R.dag - n * 7 * Spel.DAG, weer: Spel.DROOG }); while (!K.over) K.stap(1 / 20); K.uitslag().forEach((d, i) => v[d.i].push(i + 1)); } return v; }, som = l => l.reduce((a, b) => a + b, 0);
  const koers = (R, o = {}) => { const K = new Spel.Koers(Object.assign(structuredClone(R.l), { hok: [...R.hok] }), Spel.BANEN[R.baan], R.afstand, R.dag, { weer: { ...R.weer }, ...(R.ras === 'greyhound' ? { ras: 'greyhound' } : {}), veilig: o.veilig !== false, hand: () => false }); return K; };

  /* ---------- de avond: A = { wie: [{ n, k: vaste klant, p: punten, e: eerste plaatsen, t: tweede, w: 1 als de worst er nog is }], ronden, r, R: de ren, volg: wie er na elkaar kiest, aan, dek: { dek: wie }, worst: Set, log } ---------- */
  function avond(namen, klanten, kort) {
    const wie = namen.slice(0, PLEKKEN).map(n => ({ n, p: 0, e: 0, t: 0, w: 1 })); if (klanten || wie.length === 1) for (const k of Familie.schud(Object.keys(KLANT))) if (wie.length < PLEKKEN && !namen.includes(KLANT[k].n)) wie.push({ n: KLANT[k].n, k, p: 0, e: 0, t: 0, w: 1 });
    return { wie, ronden: RONDES.filter(r => !kort || r.kort), r: 0, banen: Familie.schud(Object.keys(Spel.BANEN)), bezet: new Set(), log: [] };
  }
  function begin(A, gast) { A.R = ren(A.ronden[A.r], A.banen[A.r % A.banen.length], A.ronden[A.r].lotje ? gast() : [], A.bezet); const i = Familie.schud(A.wie.map((_, i) => i)); A.volg = A.r ? i.sort((a, b) => A.wie[a].p - A.wie[b].p || A.wie[a].e - A.wie[b].e) : i; A.aan = 0; A.dek = {}; A.worst = new Set(); A.zeg = ''; A.erbij = 0; A.klaar = 0; return A; }
  const beurt = A => A.aan < A.volg.length ? A.volg[A.aan] : -1, vrij = A => A.R.l.map((_, i) => i).filter(i => !(i in A.dek)), van = (A, w) => Object.keys(A.dek).find(d => A.dek[d] === w);
  // zet het dek van wie er aan de beurt is
  function neem(A, d) { const w = beurt(A); if (w < 0 || d in A.dek || !A.R.l[d]) return false; A.dek[d] = w; if (A.erbij && A.wie[w].w) { A.worst.add(w); } A.erbij = 0; A.aan++; return true; }
  function klant(A) {
    const w = beurt(A), q = A.wie[w]; if (!q?.k) return false; const k = KLANT[q.k], l = vrij(A), vorig = A.log.at(-1)?.dek, d = k.kies(A.R, l, vorig), zin = k.mis && (q.k === 'piet' ? d !== 0 : q.k === 'wim' ? d !== 2 : d !== vorig) ? k.mis : k.x, wo = !!q.w && k.worst(A.r, A.ronden.length); A.erbij = wo ? 1 : 0; neem(A, d);
    q.z = ((q.z ?? Math.floor(Math.random() * 3)) + 1); A.zeg = [q.n, zin[q.z % zin.length] + (wo ? ` ${k.bij}` : '')]; return true;
  }
  // terug naar de vorige keuze van een mens
  function terug(A) { let w; do { if (!A.aan) return false; w = A.volg[--A.aan]; delete A.dek[van(A, w)]; A.worst.delete(w); } while (A.wie[w].k && A.aan); A.zeg = ''; A.erbij = 0; return !A.wie[w].k; }
  // de punten van een gelopen ren. o = de uitslag van de koers
  function tel(A, o) {
    const goed = d => d.f && !d.val && !d.storen, l = o.map((d, p) => { const w = A.dek[d.i], telt = goed(d) && p < PUNT.length ? PUNT[p] * (w != null && A.worst.has(w) ? 2 : 1) : 0; return { d, p, w: w ?? -1, punt: w != null ? telt : 0, goed: !!goed(d) }; });
    for (const q of l) if (q.w >= 0) { const x = A.wie[q.w]; x.p += q.punt; if (q.goed && q.p === 0) x.e++; if (q.goed && q.p === 1) x.t++; } A.worst.forEach(w => { A.wie[w].w = 0; }); A.klaar = 1; A.log.push({ dek: l[0].goed ? l[0].d.i : null, l: l.map(q => [q.w, q.punt]) }); return l;
  }
  const stand = A => A.wie.map((q, i) => ({ q, i })).sort((a, b) => b.q.p - a.q.p || b.q.e - a.q.e || b.q.t - a.q.t || a.i - b.i), winnaars = A => { const l = stand(A), g = (a, b) => a.p === b.p && a.e === b.e && a.t === b.t; return l.filter(x => g(x.q, l[0].q)).map(x => x.q); };

  /* ---------- de mensen op de bank: getekend, per plek een ander kapsel ---------- */
  const TRUI = ['#b8322f', '#3c7a57', '#39598c', '#c98a1e', '#6d4a86', '#b75f2a'], HAAR = [
    '<path d="M15 24c0-13 7-18 15-18s15 5 15 17c-3-6-8-9-14-9-7 0-12 3-16 10z" fill="#5b3a1e"/>', '<circle cx="30" cy="6" r="6" fill="#c9c4bb"/><path d="M14 26c-1-14 7-19 16-19s17 5 16 19c-3-8-8-11-16-11s-13 3-16 11z" fill="#d6d2ca"/><g fill="none" stroke="#3b2f24" stroke-width="1.600"><circle cx="24" cy="25" r="4.500"/><circle cx="36" cy="25" r="4.500"/><path d="M28.500 25h3"/></g>',
    '<path d="M14 25c0-3 1-6 2-8l3 1-2 8zM46 25c0-3-1-6-2-8l-3 1 2 8z" fill="#8b8378"/><path d="M23 32c4-3 10-3 14 0-3 3-11 3-14 0z" fill="#8b8378"/>', '<g fill="#2c1b12"><circle cx="18" cy="16" r="6.500"/><circle cx="25" cy="10" r="7"/><circle cx="35" cy="10" r="7"/><circle cx="42" cy="16" r="6.500"/><circle cx="15" cy="24" r="4.500"/><circle cx="45" cy="24" r="4.500"/></g>',
    '<path d="M14 19c0-9 7-13 16-13s16 4 16 13z" fill="#2f6fae"/><path d="M12 19h38c3 0 3 4 0 4H14c-3 0-4-4-2-4z" fill="#24558a"/>', '<path d="M14 27c-1-15 7-21 16-21s17 6 16 21c-1-8-6-12-13-13-6 4-13 5-19 13z" fill="#d9a441"/><path d="M45 18c8 2 9 12 5 19-1-7-3-10-7-13z" fill="#d9a441"/>'];
  const mens = (v, blij = 0) => `<svg viewBox="0 0 60 78" aria-hidden="true"><path d="M5 78c0-22 8-32 25-32s25 10 25 32z" fill="${TRUI[v % 6]}"/><path d="M24 38h12v10q-6 5-12 0z" fill="#e0b287"/><ellipse cx="30" cy="26" rx="15" ry="17" fill="#f0c9a0"/><circle cx="24" cy="25" r="1.900" fill="#1a1712"/><circle cx="36" cy="25" r="1.900" fill="#1a1712"/>${blij ? '<path d="M22 32q8 10 16 0z" fill="#7c2420"/>' : '<path d="M24 34q6 4 12 0" fill="none" stroke="#8d4a33" stroke-width="2" stroke-linecap="round"/>'}${HAAR[v % 6]}</svg>`;
  // opa krijgt geen knotje: de bekende namen hebben een vast hoofd, de rest dat van hun plek
  const HOOFD = { opa: 2, oma: 1, papa: 0, mama: 5, oom: 4, tante: 3 }, hoofd = (n, i) => HOOFD[n.toLowerCase()] ?? i;
  const WORST = '<svg class="worst" viewBox="0 0 30 18" aria-hidden="true"><path d="M5 6c4 7 15 8 20 2" fill="none" stroke="#7d3320" stroke-width="9.500" stroke-linecap="round"/><path d="M5 6c4 7 15 8 20 2" fill="none" stroke="#c4603c" stroke-width="6.500" stroke-linecap="round"/><path d="M6 5c4 5 13 6 18 2" fill="none" stroke="#eba583" stroke-width="1.600" stroke-linecap="round"/></svg>';

  /* ---------- het scherm ---------- */
  const WINT = ['De beker gaat op de televisie. Daar hoort hij.', 'Er volgt een toespraak. Die duurt langer dan de vijf rennen.', 'De beker gaat vannacht mee naar bed.', 'Morgen weet de hele straat het.', 'De rest wil revanche. Nu meteen, voor de afwas.'], VERLIES = ['{n} zegt dat het om de gezelligheid gaat. Dat zei {n} aan het begin niet.', '{n} vraagt of de punten wel goed zijn opgeteld. Ze zijn goed opgeteld.', '{n} biedt aan om koffie te zetten, en blijft lang weg.'];
  const KLANTWINT = { riet: 'Tante Riet wint. Ze zet een gehaktbal in de beker.', piet: 'Oom Piet wint met rood. Daar horen jullie nog jaren over.', cor: 'Ome Cor wint. Hij zegt niets. Dat is nog erger.', wim: 'Wim wint. Hij dacht dat hij voor een ander dek was.', patrick: 'Patrick wint. Hij had het willen filmen, maar het dopje zat er nog op.' };
  function maak(o) {
    const { $, esc, kom } = o; let A = null, zit = null, klanten = 1, kort = 0, tik = 0, open = 0;
    const plekken = () => zit ||= (l => l.length ? l.slice(0, 1) : ['Jij'])(Familie.lees().namen), nu = () => A && !A.eind ? A : null, ren = () => nu()?.R;
    const stoel = (q, i, x = {}) => `<span class="zits${x.aan ? ' aan' : ''}${x.klaar ? ' klaar' : ''}${q.k ? ' gast' : ''}">${x.boven || ''}${mens(q.k ? KLANT[q.k].m : hoofd(q.n, i), x.blij)}${x.dek != null ? o.dek(+x.dek) : ''}${x.worst ? WORST : ''}<b>${esc(q.k ? KLANT[q.k].s : q.n)}</b>${x.onder || ''}</span>`;
    const weer = R => `${WeekRen.WEER[R.w][0].toLowerCase()}, ${WeekRen.UUR[R.uur][0]}`, zin = s => s.replace(/^./, c => c.toUpperCase());
    // eerst: wie zit er op de bank?
    function wie() {
      const l = plekken(), een = l.length < 2, mag = l.length < PLEKKEN, TV = o.TV();
      o.boek(`<h1>Met zes op de bank</h1><p>Ieder kiest een dek. De eerste drie honden krijgen 3, 2 en 1 punt. Na de laatste ren is er één beker.</p>
      <div class="bankstel" role="group" aria-label="Wie zit er op de bank?">${Array.from({ length: PLEKKEN }, (_, i) => l[i] != null ? `<button data-doe="zbweg" data-w="${i}" id="zb-z${i}" class="zits" aria-label="${esc(l[i])} gaat van de bank">${mens(hoofd(l[i], i))}<b>${esc(l[i])}</b><i aria-hidden="true">×</i></button>` : `<span class="zits leeg"><b>${klanten || een ? 'vaste klant' : 'leeg'}</b></span>`).join('')}</div>
      <section class="vrij"><h2>${mag ? 'Wie komt erbij?' : 'De bank zit vol'}</h2>${mag ? `<div class="rij zbnamen">${Familie.voorstel(l).map((n, i) => `<button data-doe="zbbij" data-w="${esc(n)}" id="zb-n${i}">${esc(n)}</button>`).join('')}</div><div class="weekplak zbzelf"><label for="zb-naam">Of een andere naam</label><div><input id="zb-naam" type="text" maxlength="${Familie.MAXNAAM}" autocomplete="off" placeholder="Naam"><button data-doe="zbnaam">Erbij</button></div></div>` : ''}<p class="klein">${l.length === 1 ? 'Tik op iemand op de bank om te ruilen.' : 'Tik op iemand op de bank om die eraf te halen.'}</p></section>
      <section class="vrij"><h3>Lege plekken</h3><div class="rij" role="group" aria-label="Lege plekken"><button data-doe="zbgast" data-w="1" id="zb-g1" aria-pressed="${!!klanten || een}">De vaste klanten</button><button data-doe="zbgast" data-w="0" id="zb-g0" aria-pressed="${!klanten && !een}"${een ? ' disabled' : ''}>Blijven leeg</button></div><p class="klein">${een ? 'In je eentje speel je tegen de mensen uit de kantine.' : klanten ? 'Oom Piet, tante Riet en de anderen uit de kantine schuiven aan.' : 'Alleen jullie. De andere honden lopen voor niemand.'}</p>
      <h3>Hoeveel rennen</h3><div class="rij" role="group" aria-label="Hoeveel rennen"><button data-doe="zbkort" data-w="0" id="zb-k0" aria-pressed="${!kort}">Vijf</button><button data-doe="zbkort" data-w="1" id="zb-k1" aria-pressed="${!!kort}">Drie</button></div></section>
      <section><p class="klein"><b>De worst van tante Riet.</b> Ieder krijgt er één. Leg hem bij een ren naar keuze, en je punten tellen dubbel.</p>${TV ? '<p class="klein">Eén afstandsbediening is genoeg. Je geeft hem door.</p>' : ''}<div class="rij"><button data-doe="famhub">Terug</button></div></section>`, '<button class="groot" data-doe="zbgo" id="zb-go">Naar de eerste ren</button>', false);
    }
    const rijdek = (i, w, mens) => { const R = A.R, h = R.l[i], [g, z] = R.zegt[i], q = w != null ? A.wie[w] : null; return `<li><button data-doe="zbdek" data-w="${i}" id="zb-d${i}"${q || !mens ? ' disabled' : ''} class="zbd${q ? ' weg' : ''}">${o.dek(i)}${o.stal(Spel.vacht(h.gen, h.zaad), h)}<span class="zbn"><b>${esc(h.naam)}</b><small class="ja">${g}</small><small class="nee">${z}</small></span><em>${q ? `${A.worst.has(w) ? WORST : ''}${esc(q.n)}` : `<i>${R.vorm[i].join(' ')}</i>`}</em></button></li>`; };
    // dan: ieder om de beurt een dek
    function kiesBlad() {
      const R = A.R, b = Spel.BANEN[R.baan], w = beurt(A), q = A.wie[w], mens = !!q && !q.k, klaar = w < 0, laatste = A.r === A.ronden.length - 1;
      o.boek(`<div class="zbblad"><div class="zbl"><h1 class="zbh">${esc(R.def.n)}</h1><p class="zbkop"><b>Ren ${A.r + 1} van ${A.ronden.length}.</b> ${b.n}, ${R.afstand} meter, ${weer(R)}. ${R.def.x}</p>
      <div class="bankstel smal">${A.wie.map((x, i) => stoel(x, i, { aan: i === w, klaar: van(A, i) != null, dek: van(A, i), worst: A.worst.has(i), onder: `<small>${x.p}</small>` })).join('')}</div>
      <div class="zbbeurt" role="status">${klaar ? `<b>Iedereen heeft een dek.</b><span>${A.zeg ? `${esc(A.zeg[0])}: "${esc(A.zeg[1])}"` : laatste ? 'Hierna is de beker bekend.' : 'Roepen mag, dat horen de honden toch niet.'}</span>` : mens ? `<b>${esc(q.n)} kiest een dek</b><span>${A.zeg ? `${esc(A.zeg[0])}: "${esc(A.zeg[1])}"` : A.aan ? 'Geef hem maar door.' : A.r ? `${esc(q.n)} staat achteraan en mag eerst.` : 'Het lot wees de eerste aan.'}</span>` : `<b>${esc(q.n)} denkt na</b><span>${A.zeg ? `${esc(A.zeg[0])}: "${esc(A.zeg[1])}"` : 'Dat kan even duren.'}</span>`}${mens ? `<button data-doe="zbworst" id="zb-w" aria-pressed="${!!A.erbij}"${q.w ? '' : ' disabled'}>${WORST}${q.w ? A.erbij ? 'Worst erbij: punten dubbel' : 'Worst erbij leggen' : 'Je worst is op'}</button>` : ''}</div>
      </div><div class="zbr"><p class="zbvorm"><span>De honden</span><span>Vorige drie rennen</span></p><ol class="veld zbveld">${R.l.map((_, i) => rijdek(i, A.dek[i], mens)).join('')}</ol></div>
      <section class="zbk"><div class="rij">${A.volg.slice(0, A.aan).some(i => !A.wie[i].k) ? '<button data-doe="zbterug">Toch anders</button>' : ''}<button data-doe="famhub">Even stoppen</button></div></section></div>`, `<button class="groot" data-doe="zbstart" id="zb-go"${klaar ? '' : ' disabled'}>${klaar ? 'Naar het starthok' : 'Eerst kiezen'}</button>`, false);
      if (q?.k) { clearTimeout(tik); tik = setTimeout(() => { if (!open || !nu() || A.klaar || beurt(A) !== w || !$('instel').hidden || !$('handboek').hidden) { if (open && nu() && !A.klaar && beurt(A) === w) tik = setTimeout(kiesBlad, 800); return; } klant(A); kiesBlad(); wijs(); }, KLANTPAUZE); }
    }
    // met de afstandsbediening of het toetsenbord staat de keuze klaar op het eerste vrije dek
    const wijs = () => { if (!open || !nu()) return; const w = beurt(A), e = w < 0 ? $('zb-go') : A.wie[w].k ? null : $(`zb-d${vrij(A)[0]}`); if (o.TV() || document.activeElement === document.body || !document.activeElement) e?.focus({ preventScroll: w >= 0 && !o.TV() }); };
    const gasten = () => { const L = Spel.opNiveau(o.lotje(), 1989, Familie.T, 1), e = o.eigen().filter(h => !h.echt).map(h => Spel.opNiveau(h, 0, o.S.t, 1)).filter(h => Math.abs(Spel.rating(h) - Spel.rating(L)) < 70).sort((a, b) => Spel.rating(b) - Spel.rating(a))[0]; return e ? [L, e] : [L]; };
    function go() {
      const a = A, R = A.R, K = koers(R, { veilig: o.veilig() }), naam = `Ren ${A.r + 1} van ${A.ronden.length}`; K.dag = o.S.t; K.wie = R.l.map((_, i) => i in A.dek ? A.wie[A.dek[i]].n : ''); clearTimeout(tik); $('uitslag').hidden = true;
      o.wacht(() => { o.hudKoers(K, -1, naam); Toneel.startKoers(K, -1, { finale: o.finale(K), weg: () => { o.hud.o.textContent = 'En ze zijn weg!'; o.hud.zei = 0; }, beeld: o.hudStap, foto: o.flits, stempel: o.stempel(o.S.t), klaar: () => af(K, naam, a) }); }, o.laadtekst(R.weer), o.laadfoto(R.weer, Spel.BANEN[R.baan]));
    }
    const standLijst = (erbij = {}) => { const l = stand(A), m = Math.max(1, l[0].q.p); let pl = 0; return `<ol class="zbstand">${l.map(({ q, i }, n) => { const v = l[n - 1]?.q; if (!n || v.p !== q.p || v.e !== q.e || v.t !== q.t) pl = n + 1; return `<li class="${pl === 1 ? 'kop' : ''}"><span>${pl}. ${esc(q.n)}</span><i style="--b:${Math.round(q.p / m * 100)}%"></i><b>${q.p}</b><em>${erbij[i] ? `+${erbij[i]}` : ''}</em></li>`; }).join('')}</ol>`; };
    function af(K, naam, a) {
      if (!nu() || a !== A || !open) return; while (!K.over) K.stap(); o.zetHer({ K, mij: -1, naam }); const uit = K.uitslag(), l = A.klaar ? A.uit : A.uit = tel(A, uit), w = l[0], u = $('uitslag'), win = w.w >= 0 && w.goed ? A.wie[w.w] : null, erbij = Object.fromEntries(l.filter(q => q.w >= 0 && q.punt).map(q => [q.w, q.punt])), laatste = A.r === A.ronden.length - 1;
      u.innerHTML = `<div><canvas width="1100" height="300" role="img" aria-label="Finishfoto"></canvas><div class="in"><h2>${win ? `${esc(win.n)} wint ren ${A.r + 1}!` : w.goed ? `${esc(w.d.naam)} wint, en niemand koos dek ${w.d.i + 1}` : 'Geen winnaar in deze ren'}</h2><p>${win ? `Met ${esc(w.d.naam)}, in ${kom(w.d.f)} seconden.${w.punt > PUNT[0] ? ' En met worst, dus dubbele punten.' : ''}` : w.goed ? `In ${kom(w.d.f)} seconden.` : ''}</p>
      <ol class="veld zbuit">${l.map((q, j) => `<li class="${q.punt ? 'ik' : ''}">${o.dek(q.d.i)}<span>${q.goed ? `${j + 1}. ` : ''}<b>${q.w >= 0 ? esc(A.wie[q.w].n) : 'Niemand'}</b> <small>${esc(q.d.naam)}</small></span><span>${q.d.val ? 'gevallen' : q.d.storen ? 'stoorde' : j ? o.gat(uit, j) : kom(w.d.f)}</span></li>`).join('')}</ol>
      <h3>De stand${laatste ? ' aan het eind' : ` na ${A.r + 1} ${A.r ? 'rennen' : 'ren'}`}</h3>${standLijst(erbij)}<div class="rij uit"><button class="groot" data-doe="${laatste ? 'zbbeker' : 'zbvolgende'}">${laatste ? 'De beker van de avond' : `Naar ren ${A.r + 2}`}</button>${o.herKnop}</div></div></div>`;
      $('hud').hidden = true; $('beeld').classList.remove('hondogen'); u.hidden = false; Toneel.stop(); Toneel.finishfoto(K, u.querySelector('canvas')); u.querySelector('.groot').focus({ preventScroll: true });
    }
    // de beker van de avond
    function beker() {
      const l = winnaars(A), s = stand(A), laatste = s.at(-1).q, W = l[0], u = $('uitslag'), namen = l.map(q => q.n), eerst = !A.eind; A.eind = 1;
      if (eerst) { const t = Date.now(); Familie.avond({ t, n: A.ronden.length, l: s.map(({ q }) => [q.n, q.p, q.e, q.k ? 1 : 0]), w: namen }); Familie.onthoud(A.wie.filter(q => !q.k).map(q => q.n)); A.zin = l.length > 1 ? 'Precies gelijk, tot en met de tweede plaatsen. De beker staat de ene week hier en de andere week daar.' : W.k ? KLANTWINT[W.k] : kies(WINT).replace('vijf', A.ronden.length === 3 ? 'drie' : 'vijf'); A.nog = s.length > 1 && !laatste.k && !l.includes(laatste) ? kies(VERLIES).replaceAll('{n}', laatste.n) : ''; A.foto = o.bekerfoto({ vorm: 'kelk', stof: 'zilver', lint: 'nl', naam: 'De beker van de avond', tekst: namen.join(' en ').slice(0, 26) }); A.jaar = typeof FamilieStand === 'undefined' ? '' : FamilieStand.regel(FamilieStand.bankNr(t)); }
      u.innerHTML = `<div class="zbeind"><div class="in"><h2>${esc(Familie.samen(namen))} ${l.length > 1 ? 'winnen samen' : 'wint'} de beker van de avond!</h2><div class="zbpodium">${A.foto ? `<img src="${A.foto}" width="250" height="320" alt="Zilveren beker met de tekst ${esc(namen.join(' en '))}">` : ''}<div>${l.slice(0, 2).map(q => stoel(q, A.wie.indexOf(q), { blij: 1 })).join('')}</div></div><p>${esc(A.zin)}</p>${A.nog ? `<p>${esc(A.nog)}</p>` : ''}${standLijst()}${A.jaar ? `<div class="fsregel"><p>${esc(A.jaar)}</p><button data-doe="famstand">De stand</button></div>` : ''}<div class="rij uit"><button class="groot" data-doe="zbnog">Nog een avond</button><button data-doe="zbandere">Andere mensen</button><button data-doe="zbklaar" data-terug>Klaar</button></div></div></div>`;
      u.hidden = false; u.querySelector('.groot').focus({ preventScroll: true }); o.juich?.();
    }
    const start = () => { Familie.onthoud(plekken()); A = avond(plekken(), klanten, kort); begin(A, gasten); o.ververs(1); o.naarBoven(); wijs(); };
    return {
      in() { open = 1; if (A?.eind) A = null; if (A?.klaar) { $('uitslag').hidden = true; verder(); return; } o.ververs(1); o.naarBoven(); wijs(); }, stil() { open = 0; clearTimeout(tik); }, scherm() { open = 1; return nu() ? kiesBlad() : wie(); }, honden: () => ren()?.l || [], ev: () => ren() ? { t: o.S.t, baan: ren().baan, afstand: ren().afstand, nat: ren().weer.nat > .1 } : null,
      get bezig() { return nu() ? `Ren ${Math.min(A.ronden.length, A.r + 1)} van ${A.ronden.length}.` : ''; }, terug: () => { clearTimeout(tik); return false; }, get A() { return A; }, get vol() { return !!nu(); },
      DOE: {
        zbweg(w) { const l = plekken(); l.splice(+w, 1); if (!l.length) zit = []; o.ververs(); }, zbbij(w) { const l = plekken(); if (l.length < PLEKKEN && !l.includes(w)) l.push(w); o.ververs(); const n = $('zb-n0'); if (o.TV() && n) n.focus({ preventScroll: true }); },
        zbnaam() { const n = Familie.schoon($('zb-naam').value), l = plekken(); if (n && l.length < PLEKKEN && !l.some(x => x.toLowerCase() === n.toLowerCase())) l.push(n); o.ververs(); $('zb-naam')?.focus({ preventScroll: true }); },
        zbgast(w) { klanten = +w; o.ververs(); }, zbkort(w) { kort = +w; o.ververs(); }, zbgo() { if (!plekken().length) zit = ['Jij']; start(); },
        zbdek(w) { if (!nu() || A.klaar || A.wie[beurt(A)]?.k) return; if (neem(A, +w)) { A.zeg = ''; kiesBlad(); wijs(); } }, zbworst() { A.erbij = A.erbij ? 0 : 1; kiesBlad(); $('zb-w')?.focus({ preventScroll: true }); }, zbterug() { clearTimeout(tik); terug(A); kiesBlad(); wijs(); },
        zbstart() { if (nu() && beurt(A) < 0) go(); }, zbvolgende: () => verder(), zbbeker: beker, zbnog() { zit = A.wie.filter(q => !q.k).map(q => q.n); $('uitslag').hidden = true; start(); }, zbandere() { zit = A.wie.filter(q => !q.k).map(q => q.n); A = null; $('uitslag').hidden = true; o.ververs(1); o.naarBoven(); }, zbklaar() { A = null; o.naarHub(); }
      }
    };
    function verder() { if (!nu()) return; if (A.r >= A.ronden.length - 1) return beker(); A.r++; begin(A, gasten); $('uitslag').hidden = true; o.ververs(1); o.naarBoven(); wijs(); }
  }
  return { RONDES, KLANT, ZEGT, PUNT, PLEKKEN, ren, koers, avond, begin, beurt, vrij, neem, klant, terug, tel, stand, winnaars, zegt, mens, hoofd, maak };
})();
if (typeof module !== 'undefined') module.exports = Bank;
