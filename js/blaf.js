/* Blaf: hondenstemmen. Soorten met een opname (blafecht.js) klinken echt, de andere worden uitgerekend.
   Een stem is een stapel boventonen op een glijdende grondtoon (de stembanden), gekleurd door de bek (formanten), met ruis van de adem erdoor.
   maak(soort, zaad) geeft een Float32Array op Blaf.HZ, opname(soort, nr) een Float32Array op Blaf.OHZ of niets. */
const Blaf = (() => {
  const HZ = 32000, TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const toeval = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // lijn door punten [tijd 0..1, waarde], met zachte overgangen
  const lijn = p => u => { let i = 1; while (i < p.length - 1 && p[i][0] < u) i++; const [a, b] = [p[i - 1], p[i]], t = clamp((u - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); };
  const kleur = (F, f) => { let s = .03; for (const [m, b, g] of F) s += g / (1 + ((f - m) / b) ** 2); return s; };
  function band(x, f, q) { // tweede-orde bandfilter over een hele rij
    const w = TAU * f / HZ, al = Math.sin(w) / 2 / q, a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
  }
  /* o: d duur, f grondtoonlijn, h hardheidslijn, F formanten [Hz, breedte, sterkte], val boventonen per octaaf zachter, ruw schorheid, adem ruis, tril [Hz, diepte] */
  function stem(o, r) {
    const n = Math.floor(o.d * HZ), y = new Float32Array(n), ruis = new Float32Array(n), BLOK = 64; let fase = r() * 6, w1 = 0, w2 = 0, amp = [], doel = [], prut = 0;
    for (let i = 0; i < n; i++) ruis[i] = r() * 2 - 1;
    const lucht = new Float32Array(n); for (const [m, b, g] of o.F) { const q = band(ruis, m, Math.max(.7, m / b / 1.6)); for (let i = 0; i < n; i++) lucht[i] += q[i] * g; }
    for (let i = 0; i < n; i++) {
      const u = i / n; if (i % BLOK === 0) { w1 = w1 * .8 + (r() * 2 - 1) * .2; const f = o.f(u), K = Math.min(60, Math.floor(HZ * .42 / f)); amp = doel.length ? doel : null; doel = []; for (let k = 1; k <= K; k++) doel.push(kleur(o.F, f * k) * Math.pow(k, -(o.val ?? .5))); amp ||= doel; prut = prut * .7 + (r() * 2 - 1) * .3; }
      const f = o.f(u) * (1 + w1 * .09 * (o.ruw || 0) + (o.tril ? Math.sin(i / HZ * TAU * o.tril[0]) * o.tril[1] : 0)); fase += TAU * f / HZ; w2 = (i % BLOK) / BLOK;
      let s = 0; for (let k = 0; k < doel.length; k++) s += Math.sin(fase * (k + 1) + k * k * .37) * ((amp[k] ?? 0) * (1 - w2) + doel[k] * w2);
      // schor: de stembanden slaan om en om harder aan, dat hoor je als een grom door de blaf heen
      const sch = 1 - (o.ruw || 0) * .55 * (.5 + .5 * Math.sin(fase * .5 + prut)); y[i] = (s * sch + lucht[i] * (o.adem || 0) * 3.2) * o.h(u);
    }
    return klaar(y, o.hard ?? 1.6);
  }
  function klaar(y, hard = 1) { let m = 0; for (const v of y) m = Math.max(m, Math.abs(v)); m ||= 1; const n = y.length, rand = Math.min(160, n >> 2); let mm = 0; for (let i = 0; i < n; i++) { y[i] = Math.tanh(y[i] / m * hard) * Math.min(1, i / 40, (n - 1 - i) / rand); mm = Math.max(mm, Math.abs(y[i])); } for (let i = 0; i < n; i++) y[i] *= .9 / mm; return y; }
  const S = {
    // korte, scherpe blaf: de toon schiet omhoog als de bek opengaat en zakt meteen weer
    blaf(r) { const f = 430 + r() * 150, d = .13 + r() * .07, g = .9 + r() * .2; return stem({ d, f: lijn([[0, f * .62], [.16, f * 1.12], [.4, f], [1, f * .5]]), h: lijn([[0, 0], [.05, 1], [.38, .8], [.7, .22], [1, 0]]), F: [[780 * g, 240, 1], [1500 * g, 330, .8], [2900 * g, 600, .34]], val: .35, ruw: .4 + r() * .45, adem: .16, hard: 2.2 }, r); },
    // halve blaf met dichte bek
    woef(r) { const f = 250 + r() * 70; return stem({ d: .12 + r() * .05, f: lijn([[0, f * .8], [.2, f * 1.1], [1, f * .6]]), h: lijn([[0, 0], [.1, 1], [.45, .5], [1, 0]]), F: [[480, 190, 1], [1050, 300, .3]], val: .9, ruw: .5, adem: .22, hard: 1.5 }, r); },
    // piepen van ongeduld: hoog, dun, bijna zonder boventonen
    piep(r) { const f = 980 + r() * 420, d = .28 + r() * .4, k = 1.1 + r() * .35; return stem({ d, f: lijn([[0, f * .8], [.3, f * k], [.65, f * 1.05], [1, f * .72]]), h: lijn([[0, 0], [.18, .75], [.5, 1], [.8, .5], [1, 0]]), F: [[1250, 420, 1], [2600, 500, .2]], val: 1.5, ruw: .06, adem: .05, tril: [7 + r() * 3, .012], hard: 1 }, r); },
    // de gil van een windhond die de haas ziet: rauw, lang en met een knik
    jank(r) { const f = 640 + r() * 190, d = .42 + r() * .4; return stem({ d, f: lijn([[0, f * .6], [.14, f * 1.2], [.34, f * 1.02], [.55, f * (1.3 + r() * .25)], [1, f * .66]]), h: lijn([[0, 0], [.07, 1], [.6, .85], [.85, .3], [1, 0]]), F: [[950, 300, 1], [1750, 380, .75], [3200, 700, .3]], val: .45, ruw: .3 + r() * .3, adem: .14, tril: [11, .018], hard: 1.9 }, r); },
    // grommen bij het sjorren: lage, ratelende toon
    grom(r) { const f = 84 + r() * 22, d = .8 + r() * .5; return stem({ d, f: lijn([[0, f * .85], [.3, f * 1.15], [.7, f], [1, f * .8]]), h: lijn([[0, 0], [.15, .8], [.55, 1], [1, 0]]), F: [[360, 170, 1], [820, 260, .5], [1700, 420, .12]], val: .3, ruw: .95, adem: .2, tril: [23, .05], hard: 1.7 }, r); },
    // hijgen: alleen adem, uit en weer in
    hijg(r) { const d = .3, n = Math.floor(d * HZ), y = new Float32Array(n), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; const uit = band(x, 1150 + r() * 250, 1.1), in_ = band(x, 1900 + r() * 300, 1.5), hu = lijn([[0, 0], [.14, 1], [.45, .1], [.5, 0], [1, 0]]), hi = lijn([[0, 0], [.5, 0], [.68, .6], [.95, .05], [1, 0]]); for (let i = 0; i < n; i++) y[i] = uit[i] * hu(i / n) + in_[i] * hi(i / n); return klaar(y, .8); }
  };
  // opnamen: even hard maken als de uitgerekende stemmen
  const SOORTEN = { blaf: 8, woef: 3, piep: 6, jank: 5, grom: 4, hijg: 3 }, O = {};
  const STAP = [7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767]; // stappentabel van IMA ADPCM
  // welke opnamen van dezelfde hond zijn, met per hond de plekken in de lijst (blaf-1 is plek 0). Een hond in het spel houdt altijd dezelfde stem. Piepen: vier stemmen, piep-1 tot 10, de lagere piep-11 tot 15 van de blauwe whippet, en met de bek dicht de lage piep-16 tot 18 en de hoge piep-19 tot 23
  const rij = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k), STEMMEN = { blaf: [[...rij(0, 5), ...rij(20, 25)], rij(6, 13), rij(14, 19)], blafreeks: [rij(3, 5), rij(0, 2), null], piep: [rij(0, 9), rij(15, 17), rij(10, 14), rij(18, 22)] }, stemNr = t => Math.round(t * 1000) % 3;
  // de lage piepstem is voor grote honden en Greyhounds, de hoge voor kleine en jonge honden. Die twee zijn al op de goede toon opgenomen, dus daar verandert de snelheid maar weinig per hond
  const DICHT = 15, stemVoor = (s, t) => s !== 'piep' || stemNr(t) === 2 ? stemNr(t) : t < 1 ? 1 : t > 1.1 ? 3 : 0, pieptoon = (nr, t) => nr < 15 ? clamp(1 + (t - 1) * 1.7, .8, 1.5) : nr < 18 ? clamp(1 + (t - .95) * .5, .88, 1.05) : clamp(1 + (t - 1.12) * .6, .94, 1.08);
  // janken: whippets met Jeroens eigen opname van jankende whippets (jank-6 en verder), Greyhounds met de zwaardere stem uit Gemini (jank-1 tot 5). Bij jank-11 tot 13 klinken andere honden mee: die alleen in het starthok
  // Uit Jeroens opname van blaffende honden: de hele groep in de zandbak (niet van toon veranderen, het zijn meer honden), een felle losse blaf, en een hond in de verte (los en als reeks)
  const PLEK = { jank: ['jank', rij(5, 9)], hokjank: ['jank', rij(5, 12)], greyjank: ['jank', rij(0, 4)], groep: ['zandbak', [0]], felblaf: ['blaf', [26]], ver: ['blafver', rij(0, 4)], verreeks: ['blafver', [5]] };
  function opnamen(o) { for (const s in o) if (o[s].length) { O[s] = o[s]; SOORTEN[s] = o[s].length; } }
  function opname(s, nr) { const b = O[s]?.[nr]; if (!b) return null; const t = atob(b), d = new Float32Array(t.length * 2); let e = 0, v = 0, i = 0, top = 0; for (let k = 0; k < d.length; k++) { const c = t.charCodeAt(k >> 1) >> (k & 1) * 4 & 15, st = STAP[i]; const u = (st >> 3) + (c & 4 ? st : 0) + (c & 2 ? st >> 1 : 0) + (c & 1 ? st >> 2 : 0); v = clamp(c & 8 ? v - u : v + u, -32768, 32767); i = clamp(i + [-1, -1, -1, -1, 2, 4, 6, 8][c & 7], 0, 88); d[k] = v / 32768; e += d[k] * d[k]; top = Math.max(top, Math.abs(d[k])); } if (/^hijg|lus$|^veld|^poot|^brommer|^regen|^donder|^kantine/.test(s)) return d; /* het hijgen blijft precies zoals Jeroen het goedkeurde */ const g = s === 'klep' ? 1 : Math.min(2, .3 / Math.sqrt(e / d.length || 1), s === 'piep' ? 1.3 / top : 2); /* een piep met een harde piek niet laten vervormen; de klap van het starthok blijft zo hard als opgenomen */ for (let k = 0; k < d.length; k++) d[k] = Math.tanh(d[k] * g * 1.1) / 1.1; return d; }
  return { HZ, OHZ: 48000, SOORTEN, STEMMEN, PLEK, DICHT, stemNr, stemVoor, pieptoon, opnamen, opname, maak: (soort, zaad) => S[soort](toeval(zaad * 7919 + soort.length * 101 + soort.charCodeAt(0))) };
})();
if (typeof module !== 'undefined') module.exports = Blaf;
