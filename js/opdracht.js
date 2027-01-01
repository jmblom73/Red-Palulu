/* Opdracht van de dag, met rozetten. Jeroen koos op 31-12-2026 "Opdracht van de dag en een leenhond": "Elke makkelijke ren krijgt een doel, zoals winnen met vijf meter."
   Zo blijft Lotje in klasse B zo sterk als hij wilde, en valt er toch in elke ren iets te halen. Aan de ren zelf verandert niets: de opdracht kijkt alleen mee.
   De soorten, de teksten, de rozetten en het bedrag zijn verzonnen door Claude. De grenzen komen uit doorgerekende rennen (31-12-2026).
   In de serie en de herkansing vraagt een opdracht nooit om cruise, Versnelling of Eindboost, want die heb je maar één keer per dag (Jeroen, 31-12-2026: "liever in de serie geen cruise, Versnelling of boost opdrachten"). Later op de dag kijkt de opdracht of je die knop nog hebt.
   De opdracht van een ren staat in de ren zelf: r.opd = { k: soort, n: hoeveel, h: van welke hond, z: welk praatje, m: 0 = lukt zonder knop, 1 = met een knop erbij, en na afloop ok en x }. Eenmaal gegeven verandert hij niet meer. S.opd telt alles op. */
const Opdracht = (() => {
  const OPDRACHT = { finale: .6 /* makkelijk is een finale met minstens deze kans om te winnen */, ronde: .8 /* en een andere ren met minstens deze kans om door te gaan */, geld: 10, zonder: .6 /* zo vaak lukt een opdracht zonder knop, in de serie, de herkansing en als je knop al op is */, met: .45 /* en later op de dag als je hem nog hebt; met de knop lukt het dan vaker */ }; Object.assign(Spel.REG, { OPDRACHT });
  const kom = (x, n = 1) => x.toFixed(n).replace('.', ','), OP50 = 50, rond1 = x => Math.round(x * 10) / 10, mt = n => kom(n, n % 1 ? 1 : 0);
  const SOORT = {
    voor: { n: 'Voorsprong', kl: ['#c4222c', '#8e1219'], wat: o => `Win met minstens ${mt(o.n)} meter`, kort: o => `Win met ${mt(o.n)} m`, tip: { boost: 'De Eindboost levert vandaag de meeste meters op.', versnel: 'De Versnelling levert vandaag de meeste meters op. Druk {druk}.', cruise: 'Cruise levert vandaag de meeste meters op. Druk kort na de eerste bocht.' }, zeg: ['Ome Cor: "Winnen kan iedereen. Laat zien hoeveel ruimte erachter zit."', 'Wim: "Dan heb ik tijd om de haas uit het zand te vissen voor nummer twee er is."', 'Tante Riet: "Kom ruim als eerste binnen, dan is de koffie nog warm."', 'Patrick: "Mijn vader zegt dat het niet kan. Mijn vader zegt zoveel."'] },
    tijd: { n: 'Snelle tijd', kl: ['#1f57b5', '#123672'], wat: o => `Loop ${kom(o.n, 2)} seconden of sneller`, kort: o => `${kom(o.n, 2)} of sneller`, tip: { versnel: 'De Versnelling geeft vandaag de snelste tijd. Druk {druk}.', boost: 'De Eindboost geeft vandaag de snelste tijd.', cruise: 'Cruise geeft vandaag de snelste tijd. Druk kort na de eerste bocht.' }, zeg: ['Sjaan: "Ik schrijf de tijd met pen op. Maak er een mooie van."', 'Ome Cor: "Aan mijn motor ligt het niet. Die draait vandaag als een naaimachine."', 'Wim: "Ik heb net geharkt. Aan de baan kan het dus ook niet liggen."'] },
    top: { n: 'Topsnelheid', kl: ['#e0791a', '#97480a'], wat: o => `Haal een topsnelheid van ${o.n} km/u`, kort: o => `Haal ${o.n} km/u`, tip: { versnel: 'Zet de Versnelling vroeg in, kort na de start. Dan is de top het hoogst.' }, zeg: ['Patrick: "Zo hard gaat mijn brommer niet eens."', 'Tante Riet: "In de bebouwde kom is dat een bon."', 'Ome Cor: "Voluit op het rechte stuk. Dat wil ik zien."'] },
    start: { n: 'Snelle start', kl: ['#2f8f4a', '#17572a'], wat: () => 'Lig na 50 meter op kop', kort: () => 'Op kop na 50 m', tip: { sprint: 'Met sprintjes bij het inlopen start je hond vaak sneller.' }, zeg: ['Wim: "Ik sta bij 50 meter met mijn hark. Ik wil jouw dek als eerste zien."', 'Sjaan: "Wie slaapt in het hok, krijgt van mij geen rozet."'] },
    kop: { n: 'Van kop af', kl: ['#e3b10f', '#8a6604'], wat: () => 'Blijf van 50 meter tot de finish op kop', kort: () => 'Blijf op kop', tip: { zelf: 'Dit doet je hond zelf. Geen knop helpt hier veel.' }, zeg: ['Tante Riet: "Niet omkijken. Gewoon vooraan blijven lopen."', 'Ome Cor: "Mijn haas wil er maar één zien, van begin tot eind."'] },
    win: { n: 'Zege in de voorronde', kl: ['#7a3fa0', '#4a2066'], wat: () => 'Win deze ren', kort: () => 'Win deze ren', tip: { boost: 'De Eindboost geeft vandaag de meeste kans om te winnen.', cruise: 'Cruise geeft vandaag de meeste kans om te winnen.', versnel: 'De Versnelling geeft vandaag de meeste kans om te winnen. Druk {druk}.' }, zeg: ['Sjaan: "Doorgaan is netjes, maar ik schrijf liever een winnaar op."', 'Wim: "Doorgaan is niet genoeg vandaag. Ik wil jouw dek als eerste in mijn zand."'] }
  }, SOORTEN = Object.keys(SOORT);
  // een uitdaging die je aan het hek aannam (js/hek.js) is de opdracht van de ren waarin die twee honden samen lopen. Er is geen rozet en geen geld mee te winnen, wel een aandenken
  SOORT.duel = { n: 'Revanche', kl: ['#2b5a3c', '#17352a'], wat: o => `Wees eerder binnen dan ${o.n}`, kort: o => `Voor ${o.n} blijven`, tip: { boost: 'De Eindboost geeft vandaag de meeste kans om nog iemand in te halen.', cruise: 'Met cruise houdt je hond het tempo hoog als de rest eraan komt.', versnel: 'Met de Versnelling kom je er vandaag het makkelijkst voorbij.' }, zeg: ['Sjaan: "Ik schrijf jullie onder elkaar op. Dan zie ik het meteen."', 'Ome Cor: "Dit wil ik van dichtbij zien. Zeg maar waar ik moet gaan staan."', 'Tante Riet: "Wie er ook voor is, daarna drinken jullie samen koffie."'] };
  // kans om te winnen (als ln(p / (1 - p))) tegen de voorsprong die in de helft van de rennen gehaald wordt, in meters
  const MARGE = [[.5, -.1], [.95, .4], [1.3, .8], [1.7, 1.3], [2.2, 1.95], [2.9, 3.1], [4, 4.9], [5.1, 5.8], [6.5, 9]];
  const scheef = p => Math.log(p / (1 - p)) / 1.702; // hoeveel makkelijker (of zwaarder) dan de helft van de keren, in stappen van de spreiding
  const lijn = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = t[i - 1], [c, d] = t[i]; return b + (d - b) * (x - a) / (c - a); } return t[t.length - 1][1]; };
  // toeval dat bij de ren hoort: na opnieuw laden staat er dezelfde opdracht
  const toeval = s => { let z = 2166136261; for (const c of s) z = Math.imul(z ^ c.charCodeAt(0), 16777619); return () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // de kans dat hond i bij de eerste m eindigt, uit de winkansen van het hele veld
  const bijEerste = (p, i, m) => { if (m <= 0) return 0; const som = p.reduce((a, b) => a + b, 0); if (!(som > 0) || !(p[i] > 0)) return 0; let k = p[i] / som; if (m > 1) p.forEach((q, j) => { if (j !== i && q > 0) k += q / som * bijEerste(p.map((x, y) => y === j ? 0 : x), i, m - 1); }); return Math.min(1, k); };
  const hoeveelDoor = T => T.r === 0 ? Spel.serieDoor(T) : T.r === 1 ? Spel.herDoor(T) || 1 : Spel.halveDoor(T) || 1;
  const boek = S => { const q = S.opd = S.opd || { n: 0, m: 0, k: {}, l: [], t: {} }; return q; };

  const klap = () => typeof Instel !== 'undefined' && Instel.get('meedoen') === 'klap'; // de speler moedigt aan, en heeft dan geen knop (js/aanmoedig.js)
  const eerder = (S, h, ev) => h.uitslagen.filter(u => u.b === ev.baan && u.a === ev.afstand && u.s && !u.dis && !u.val && !u.kn /* een tijd met cruise, Versnelling of Eindboost is geen eerlijke grens */ && S.t - u.t < 400 * 864e5).slice(-3).map(u => u.s);

  /* de opdracht bij een ren, of null. x: { nat, uit } ; uit = nu geen nieuwe geven (rondleiding) */
  function voor(S, T, r, ev, x = {}) {
    if (!r || S.vrij || S.oefen || T.kl === 'V' || T.kijk) return null; { const u = r.opd?.k === 'duel' ? null : globalThis.Hek?.opd(S, r); if (u) r.opd = u; } if (r.opd && r.opd.k !== 'duel' && r.opd.m == null && r.opd.ok == null && !r.uit) delete r.opd; /* nog gegeven met de oude regels: opnieuw kiezen */ if (r.opd !== undefined) return r.opd || null;
    if (r.uit || x.uit || !S.honden.some(h => h.uitslagen.length)) return null; // de allereerste ren is al nieuw genoeg
    const v = Spel.veldVan(S, T, r), p = Spel.kansen(S, v, ev.afstand, ev.baan), mijn = v.map((h, i) => S.honden.includes(h) ? i : -1).filter(i => i >= 0).sort((a, b) => p[b] - p[a]); if (!mijn.length) return null;
    const i = mijn[0], h = v[i], fin = T.r === 3; r.opd = 0; if (fin ? p[i] < OPDRACHT.finale || ev.titel /* in de finale om een titel is winnen zelf de opdracht */ : bijEerste(p, i, hoeveelDoor(T)) < OPDRACHT.ronde) return null;
    const q = boek(S), rij = toeval([S.t, T.key, T.r, h.id].join('|')), L = Math.log(Math.max(1e-6, p[i]) / Math.max(1e-6, 1 - p[i])), k = Spel.kracht(h, S.t), droog = !(x.nat > .1), rest = v.filter(y => y !== h), dif = k.start - Math.max(...rest.map(y => Spel.kracht(y, S.t).start)), kies = [];
    const hier = eerder(S, h, ev), vrij = w => !klap() /* wie aanmoedigt, heeft geen knop */ && Spel.inzetbaar(h, S.t, w) && !Spel.gebruikt(h, S.t, 'boost'), m = +(T.r > 1 && ['boost', 'versnel', 'cruise'].some(vrij)), z = scheef(m ? OPDRACHT.met : OPDRACHT.zonder);
    { const n = lijn(MARGE, L) - 1.6 * z + (rij() - .5) * .6, a = n < 3 ? Math.round(n * 2) / 2 : Math.round(n); if (a >= 1) kies.push(['voor', a, 3]); }
    if (droog && hier.length) kies.push(['tijd', Math.round((hier.reduce((a, b) => a + b, 0) / hier.length + .34 * z) * 20) / 20, 2.4]);
    if (m && droog && vrij('versnel')) kies.push(['top', Math.round(55.05 + .077 * k.top + (Spel.soortBaan(ev.baan, ev.afstand) === 'klein' ? -.45 : .15)), 1.7]);
    if (dif > 0 && dif < 12) kies.push(['start', OP50, 1.8]); if (dif > 3 && p[i] >= (m ? .75 : .85)) kies.push(['kop', OP50, 1.5]); if (!fin && p[i] >= (m ? .4 : .6) && p[i] <= (m ? .8 : .92)) kies.push(['win', 1, 2.2]);
    if (!kies.length) return null; const w = kies.map(([a, , g]) => g * (q.l[0] === a ? .04 : q.l[1] === a ? .45 : 1) * (q.k[a] ? 1 : 1.5)); let u = rij() * w.reduce((a, b) => a + b, 0), j = 0; while (j < w.length - 1 && (u -= w[j]) > 0) j++;
    const [s, n] = kies[j]; r.opd = { k: s, n, h: h.id, z: Math.floor(rij() * SOORT[s].zeg.length), m }; q.l = [s, ...q.l].slice(0, 3); return r.opd;
  }
  /* hoe groot is de kans dat het lukt? Jeroen koos op 1-1-2027 "Je kans op de opdracht, in plaats van 99%". Geschat uit bijna 14.000 doorgerekende rennen (1-1-2027), elke start vijf keer: zonder knop en met elke knop.
     Dit verandert niets aan de ren. nu = zonder knop, met = met de knop uit de tip, als die er vandaag nog is. Afgerond op vijf procent, want preciezer is het niet */
  const MID = [[-1.5, -2.3], [-.25, -.3], [.21, .3], [.59, .75], [1, 1.3], [1.43, 1.7], [1.98, 2.35], [2.69, 3.25], [3.54, 4.7], [4.5, 5.5], [5.5, 7.2], [7, 9.4]] /* opnieuw gemeten op 1-1-2027 in 2.266 rennen: de oude tabel gaf een eigen hond zo'n 6 van de 100 keer te weinig */, /* wat een knop erbij doet. Hoeveel meters hij oplevert, staat bij Spel.knopMeter; een meter is .5 waard in de kans om te winnen (log). tijd = seconden sneller en top = km/u harder, in dezelfde vorm: [als hij niet past, zoveel meer als hij precies past, op een lange ren, op een natte baan]. Gemeten met test-tv/knoppen-even-sterk (1-1-2027) */
    ERBIJ = { tijd: { boost: [.06, .08, -.04, -.01], cruise: [.04, .11, .08, 0], versnel: [.1, .11, -.12, -.06] }, top: { versnel: [.86, .31, .08, -.3] } }, SPRINT = .55, METERS = { voor: 1, win: .5, duel: .5 }, KNOP4 = ['boost', 'versnel', 'cruise', 'sprint'],
    pasP = (S, h, ev, T) => [Spel.kracht(h, S.t), ev?.afstand || 350, T && ev ? Spel.weer(S, ev, Spel.blokVan(T.r, T.kl)).nat : 0],
    erbij = (k, q, P) => q === 'sprint' ? k === 'start' ? SPRINT : 0 : METERS[k] ? (Spel.knopMeter(...P)[q] || 0) * METERS[k] : ERBIJ[k] ? Spel.knopMeter(...P, ERBIJ[k])[q] || 0 : 0;
  const s1 = x => 1 / (1 + Math.exp(-x)), vijf = x => Math.min(95, Math.max(5, Math.round(x * 20) * 5)), KNOPN = { boost: 'Met de Eindboost', cruise: 'Met cruise', versnel: 'Met de Versnelling', sprint: 'Met sprintjes vooraf' };
  function kans(S, o, T, r, ev) {
    const v = Spel.veldVan(S, T, r), i = v.findIndex(h => h.id === o.h), h = v[i]; if (!h) return null; const p = Spel.kansen(S, v, ev.afstand, ev.baan), ln = a => Math.log(Math.max(1e-4, a) / Math.max(1e-4, 1 - a)), L = ln(p[i]), k = Spel.kracht(h, S.t), dif = k.start - Math.max(...v.filter(y => y !== h).map(y => Spel.kracht(y, S.t).start)), gesprint = Spel.warmVoor(S, h, T.r) && h.inl.k === 'sprint', t = eerder(S, h, ev);
    const P = pasP(S, h, ev, T); o.nat = P[2] /* voor de tip na de ren */; const reken = q => { const e = erbij(o.k, q, P); if (o.k === 'voor') return s1((lijn(MID, L) + e - o.n) / (1.3 + .18 * Math.max(0, L - 3))); if (o.k === 'win') return s1(L - .05 + e); if (o.k === 'tijd') return t.length ? s1((o.n - t.reduce((a, b) => a + b, 0) / t.length + .01 + e) / .2) : .5; if (o.k === 'top') return s1((55.05 + .077 * k.top + (Spel.soortBaan(ev.baan, ev.afstand) === 'klein' ? -.45 : .15) - .5 + e - o.n) / (q ? .45 : .59)); if (o.k === 'start') return s1(.134 * dif - .42 + (gesprint ? SPRINT : e)); if (o.k === 'kop') return s1(-1.45 + .72 * L - .027 * dif); const j = v.findIndex(y => y.id === o.r); return j < 0 ? .5 : s1(.95 * Math.log(Math.max(1e-4, p[i]) / Math.max(1e-4, p[j])) + e); };
    const zelf = klap() && T.r === 3 && !Spel.gebruikt(h, S.t, 'boost') ? Spel.zelfKies(h, S.t, P[1], P[2]) : '' /* wie aanmoedigt: de hond gebruikt hem in de finale zelf */, nu = reken(zelf), knop = KNOP4.filter(q => erbij(o.k, q, P) > 0 && (q === 'sprint' ? !Spel.warmVoor(S, h, T.r) : o.m !== 0 && !klap() && Spel.inzetbaar(h, S.t, q) && !Spel.gebruikt(h, S.t, 'boost'))).sort((a, b) => reken(b) - reken(a))[0], met = knop ? vijf(reken(knop)) : 0; return { nu: vijf(nu), met: met > vijf(nu) ? met : 0, knop: met > vijf(nu) ? KNOPN[knop] : '', win: p[i] };
  }
  const wat = o => SOORT[o.k].wat(o), kort = o => SOORT[o.k].kort(o), zeg = o => SOORT[o.k].zeg[o.z] || SOORT[o.k].zeg[0];
  // een tip over de knop die nu helpt, alleen als die er vandaag nog is. Na drie keer dezelfde soort weet de speler het wel
  function tip(S, o, ingelopen, T) {
    const h = S.honden.find(x => x.id === o.h), t = SOORT[o.k].tip; if (!h || (S.opd?.t?.[o.k] || 0) >= 3 || o.m === 0 && !(o.k === 'start' && !ingelopen)) return ''; const P = pasP(S, h, Spel.KAL[S.i], T); if (!T) P[2] = o.nat || 0; for (const k of Object.keys(t).sort((a, b) => erbij(o.k, b, P) - erbij(o.k, a, P))) if (k === 'zelf' ? true : k === 'sprint' ? !ingelopen : !klap() && Spel.inzetbaar(h, S.t, k) && !Spel.gebruikt(h, S.t, 'boost')) return t[k].replace('{druk}', P[1] > 420 ? 'in de laatste bocht' : Spel.schikt(...P).versnel > .5 ? 'halverwege de ren' : 'op twee derde van de ren'); return '';
  }

  // een opdracht die zonder knop kan: zeg dat erbij, tot de speler het een paar keer gezien heeft
  const zonder = (S, o) => { const h = S.honden.find(x => x.id === o.h); return o.m !== 0 || !h || klap() || (S.opd?.w || 0) >= 5 ? '' : `Dit lukt ook zonder cruise, Versnelling of Eindboost.${Spel.gebruikt(h, S.t, 'boost') ? '' : ' Bewaar die voor later op de dag.'}`; };

  /* ---------- meten: tijdens de ren en erna. d = de hond, x = wat hij haalde ---------- */
  const doet = q => !q.val && !q.storen, telt = q => q.f && doet(q);
  // lag hij na 50 meter op kop, en bleef dat zo? Uit de band van de ren, dus ook goed als de speler naar de uitslag springt
  function vooraan(K, i) {
    const b = K.band, S = Spel.BAND.indexOf('s'), V = Spel.BAND.indexOf('val'), d = K.d[i]; let op50 = null, kop = true; if (!b) return { op50: false, kop: false };
    for (let j = 0; j < b.t.length; j++) { if (d.f && b.t[j] > d.f) break; const D = b.d[j], s = D[i][S]; if (s - K.s0 < OP50) continue; const vrij = !D.some((x, q) => q !== i && !x[V] && x[S] > s); if (op50 === null) op50 = vrij; if (!vrij) { kop = false; break; } }
    return { op50: !!op50, kop: !!op50 && kop };
  }
  const voorsprong = (K, d) => { const a = K.klaar.filter(q => q !== d && telt(q)).sort((x, y) => x.f - y.f)[0]; return !telt(d) ? null : !a ? 99 : (a.f - d.f) * (a.f > d.f ? a : d).v0f; };
  function uitslag(o, K) {
    const i = K.d.findIndex(d => d.h.id === o.h), d = K.d[i]; if (!d) return null; if (o.k === 'duel') { const a = K.d.find(q => q.h.id === o.r); return !a || !telt(d) || !telt(a) ? { ok: false, x: null } : { ok: d.f < a.f, x: +(a.f - d.f).toFixed(2) }; } if (!telt(d)) return { ok: false, x: null }; const een = K.uitslag()[0] === d, m = o.k === 'voor' ? voorsprong(K, d) : 0, l = o.k === 'start' || o.k === 'kop' ? vooraan(K, i) : null;
    if (o.k === 'voor') return { x: rond1(m), ok: rond1(m) >= o.n }; if (o.k === 'tijd') { const f = +d.f.toFixed(2); return { x: f, ok: f <= o.n }; } if (o.k === 'top') { const t = Math.round(d.top * 3.6); return { x: t, ok: t >= o.n }; }
    if (o.k === 'start') return { x: +l.op50, ok: l.op50 }; if (o.k === 'kop') return { x: +l.kop, ok: l.kop && een }; return { x: een ? 1 : 2, ok: een };
  }
  // na de ren: boeken in de kennel. Geeft terug wat er op het scherm moet, of null
  function reken(S, r, K) {
    const o = r.opd; if (!o || o.ok != null) return null; const u = uitslag(o, K); if (!u) return null; if (o.k === 'duel') { o.ok = +u.ok; o.x = u.x; return { ...u, geld: 0 }; } const q = boek(S), h = S.honden.find(x => x.id === o.h); o.ok = +u.ok; o.x = u.x; q.m++; if (o.m === 0) q.w = (q.w || 0) + 1; q.t[o.k] = (q.t[o.k] || 0) + 1; let eerste = false;
    if (u.ok) { q.n++; eerste = !q.k[o.k]; q.k[o.k] = (q.k[o.k] || 0) + 1; if (h) h.roz = (h.roz || 0) + 1; u.bank = Spel.ontvang(S, OPDRACHT.geld); } return { ...u, eerste, compleet: eerste && SOORTEN.every(k => q.k[k]), geld: u.ok ? OPDRACHT.geld : 0 };
  }
  // wat het werd, in één zin
  const werd = o => o.k === 'duel' ? o.x == null ? 'Ze kwamen niet allebei goed over de finish, dus dit telt niet. De volgende keer opnieuw.' : `Het scheelde ${kom(Math.abs(o.x), 2)} seconde.${o.ok ? ` ${o.w} komt zo langs, met iets voor jou.` : ''}` : o.x == null ? 'Je hond is niet over de finish gekomen of telt niet mee.' : o.k === 'voor' ? o.x < 0 ? `Je hond kwam ${kom(-o.x)} meter tekort voor de winst.` : `Het werd ${kom(o.x)} meter.` : o.k === 'tijd' ? `Het werd ${kom(o.x, 2)}.` : o.k === 'top' ? `Het werd ${o.x} km/u.` : o.k === 'start' ? o.x ? 'Na 50 meter liep er niemand voor.' : 'Na 50 meter liep er een ander voorop.' : o.k === 'kop' ? o.x && o.ok ? 'Niemand kwam erlangs.' : 'Onderweg liep er een ander voorop.' : o.ok ? 'En dat lukte.' : 'Een ander was sneller.';

  /* ---------- het regeltje in beeld tijdens de ren. M = het geheugen van dat regeltje ---------- */
  function live(o, K, M) {
    const i = M.i ??= K.d.findIndex(d => d.h.id === o.h), d = K.d[i]; if (!d) return null; if (d.val || d.storen) return { t: '', s: 'nee' }; if (o.k === 'duel') { const a = K.d.find(q => q.h.id === o.r); if (!a || a.val || a.storen) return { t: '', s: '' }; if (d.f || a.f) { const v = d.f && (!a.f || d.f < a.f); return { t: '', s: v ? 'ja' : 'nee' }; } const x = rond1(d.s - a.s); return { t: d.s - K.s0 < 5 ? '' : `${x < 0 ? '−' : '+'}${kom(Math.abs(x))} m`, s: x > 0 ? 'op' : '' }; } const ander = K.d.filter(q => q !== d && doet(q)), voorste = Math.max(...ander.map(q => q.s)), plek = 1 + ander.filter(q => q.f && d.f ? q.f < d.f : q.f ? true : d.f ? false : q.s > d.s).length, af = d.f && (K.over || ander.some(q => q.f)), m = d.s - K.s0;
    if (d.f && (o.k !== 'voor' || af)) { M.uit ??= uitslag(o, K); return { t: o.k === 'voor' ? `${kom(M.uit.x)} m` : o.k === 'tijd' ? kom(M.uit.x, 2) : o.k === 'top' ? `${M.uit.x} km/u` : '', s: M.uit.ok ? 'ja' : 'nee' }; }
    if (o.k === 'voor') { if (d.f) M.m ??= K.sFin - voorste; const x = rond1(d.f ? M.m : d.s - voorste); return { t: m < 5 ? '' : `${kom(x)} m`, s: m > 5 && x >= o.n ? 'op' : '' }; }
    if (o.k === 'top') { const t = Math.round(d.top * 3.6); return { t: m < 5 ? '' : `${t} km/u`, s: t >= o.n ? 'ja' : '' }; }
    if (o.k === 'tijd') return { t: '', s: '' };
    if (o.k === 'win') return { t: m < 5 ? '' : `${plek}e`, s: m > 5 && plek === 1 ? 'op' : '' };
    if (m >= OP50 && M.op50 === undefined) M.op50 = plek === 1; if (o.k === 'start') return M.op50 === undefined ? { t: m < 5 ? '' : `${plek}e`, s: m > 5 && plek === 1 ? 'op' : '' } : { t: '', s: M.op50 ? 'ja' : 'nee' };
    if (M.op50 !== undefined && plek > 1) M.kwijt = 1; return M.kwijt || M.op50 === false ? { t: '', s: 'nee' } : { t: m < 5 ? '' : `${plek}e`, s: m > 5 && plek === 1 ? 'op' : '' };
  }

  /* ---------- de rozet: per soort een eigen kleur en een eigen teken ---------- */
  const TEKEN = {
    duel: '<path d="M3 5l7 7-7 7M21 5l-7 7 7 7"/>',
    voor: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', tijd: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l3 2M9.500 2.500h5M12 2.500V6"/>', top: '<path d="M4 18a9 9 0 1 1 16 0M12 15l4.500-5.500"/><circle cx="12" cy="15" r="1.200"/>',
    start: '<path d="M3 20V8l3-4h12l3 4v12M9 20V9M15 20V9M3 8h18"/>', kop: '<path d="M6 21V4M6 4h12l-3 4 3 4H6"/>', win: '<path d="M7 4h10v5c0 4-2 6-5 6s-5-2-5-6zM12 15v4M8 20h8M7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5"/>'
  };
  const rozet = (k, heb = true) => { const [a, b] = SOORT[k].kl, plooi = Array.from({ length: 16 }, (_, i) => { const h = i * Math.PI / 8; return `<circle cx="${(32 + 22 * Math.cos(h)).toFixed(1)}" cy="${(30 + 22 * Math.sin(h)).toFixed(1)}" r="6.600"/>`; }).join('');
    return heb ? `<svg class="rozet" viewBox="0 0 64 88" aria-hidden="true"><path d="M20 46 12 84l11-6 7 9 4-37zM44 46l8 38-11-6-7 9-4-37z" fill="${a}" stroke="${b}" stroke-width="1.500" stroke-linejoin="round"/><g fill="${a}" stroke="${b}" stroke-width="1.200">${plooi}</g><circle cx="32" cy="30" r="22" fill="${a}"/><circle cx="32" cy="30" r="17.500" fill="#fffdf3" stroke="${b}" stroke-width="1.500"/><g transform="translate(20 18)" fill="none" stroke="${b}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${TEKEN[k]}</g></svg>`
      : `<svg class="rozet schim" viewBox="0 0 64 88" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path d="M20 53 14 84l10-6 6 8 2-30 2 30 6-8 10 6-6-31" stroke-dasharray="3 4"/><circle cx="32" cy="30" r="25" stroke-dasharray="3 4"/><circle cx="32" cy="30" r="17.500"/><g transform="translate(20 18)">${TEKEN[k]}</g></g></svg>`; };
  return { OPDRACHT, SOORT, SOORTEN, voor, kans, wat, kort, zeg, tip, zonder, uitslag, reken, werd, live, rozet, bijEerste, soorten: S => SOORTEN.filter(k => S.opd?.k?.[k]).length };
})();
