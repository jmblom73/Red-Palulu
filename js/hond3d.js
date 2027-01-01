/* Hond3D: bouwt een windhond als één doorlopend huidvlak (afstandsveld -> surface nets),
   hangt er een skelet in en berekent de dubbele-zweefgalop met inverse kinematica.
   Maten in meters, x = vooruit, y = omhoog, z = rechts. Schofthoogte rond 0,48 m. */
const Hond3D = (() => {
  const V = (x, y, z = 0) => ({ x, y, z });
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // hoe ver de bek open is tijdens een geluid; roep loopt van 1 naar 0. Een blaf is een hap, bij janken blijft de bek open staan
  const hap = (roep, hoog) => { const s = Math.sin(clamp(roep, 0, 1) * Math.PI); return hoog ? 1 - Math.pow(1 - s, 5) : s; };

  /* ---------- skelet in rusthouding (zijaanzicht) ---------- */
  const J0 = {
    lende: V(-.075, .455), hip: V(-.2, .405), knie: V(-.118, .272), hak: V(-.262, .142), achtervoet: V(-.247, .03),
    schoft: V(.095, .455), schouder: V(.165, .345), elleboog: V(.095, .262), pols: V(.103, .118), voorvoet: V(.118, .022), teen: V(.112, .031), teena: V(-.2485, .033),
    nek: V(.15, .425), kop: V(.29, .628), neus: V(.47, .592), staart: V(-.268, .4)
  };
  const ZV = .046, ZA = .05;
  /* Het lijf wordt getekend in de maten hierboven (de rusthouding) en daarna in de echte verhoudingen getrokken: gemeten op zijfoto's.
     Zo houden vacht, spieren, dek en korf hun plek, ook als een ras andere verhoudingen heeft. */
  const zacht = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const isAi = r => r === 'ai' || r === 'aig' || r in PUPS;
  /* Greyhound (aig) en pup hebben een eigen lijf uit een eigen model (aivorm2.js); de pup ook een eigen kop met hangoren.
     Een pup groeit in drie stappen naar de volwassen hond toe: 1 = jonge pup, daaronder een mengvorm van pup en volwassen hond. */
  const PUPS = { pup3: 1, pup2: .66, pup1: .33 }, pupRas = p => p > .8 ? 'pup3' : p > .45 ? 'pup2' : p > .1 ? 'pup1' : 'ai';
  const RAS = { aig: { snuit: 1, lang: .056, hals: [-.006, -.026], kop: [.775, .93, .87], poot: .02, borst: 0, dij: 1, rug: 0 },  whippet: { lang: .05, hals: [-.024, -.058], kop: [.75, 1.06, .98], poot: 0, borst: 0, dij: 1, rug: 0 }, ai: { snuit: 1, lang: .05, hals: [-.024, -.058], kop: [.75, 1.06, .98], poot: 0, borst: 0, dij: 1, rug: 0 }, greyhound: { lang: .056, hals: [-.004, -.022], kop: [.77, .92, .86], poot: .02, borst: .012, dij: 1.2, rug: -.005 } };
  for (const r in PUPS) RAS[r] = RAS.ai;
  const opKopDeel = (x, y, a, b, c = .47, d = .5) => zacht((x - .262) * .957 + (y - .668) * .291, a, b) * zacht(y, c, d); // 0 op de hals, 1 op de kop
  const leesVeld = g => ({ ...g, v: Int8Array.from(atob(g.d), c => c.charCodeAt(0)) }), KOPPEN = {};
  function kopVan(ras) { // de kop die bij een ras hoort: vervorming, breedte, ogen, oren en het veld (of twee velden met een mengdeel)
    if (KOPPEN[ras]) return KOPPEN[ras]; const w = PUPS[ras]; if (w == null) return KOPPEN[ras] = ras === 'ai' ? { ...AIKOP, velden: [leesVeld(AIKOP.rooster)], or: .0138, B: [-.06, .008, .47, .5] } : kopVan('ai');
    const p = KOPPEN.pup ||= { ...AIPUPKOP, velden: [leesVeld(AIPUPKOP.rooster)], or: .0152, schuif: .068 }; if (w === 1) return KOPPEN[ras] = p;
    const a = kopVan('ai'), m = (x, y) => lerp(x, y, w), K = { R: a.R, cT: a.cT.map((r, i) => r.map((q, j) => m(q, p.cT[i][j]))), breed: m(a.breed, p.breed), B: a.B.map((q, i) => m(q, p.B[i])), oog: [m(a.oog[0], p.oog[0])], velden: [a.velden[0], p.velden[0]], w, or: m(a.or, p.or) };
    const o = w > .5 ? p : a, u = kopT(.2925, .645, K), q = kopT(.2925, .645, o), k = lerp(w > .5 ? 1.12 : 1, 1, w), z = K.breed * K.oog[0] / (o.breed * o.oog[0]), V = o.oor.v.slice(); for (let i = 0; i < V.length; i += 3) { V[i] = u[0] + (V[i] - q[0]) * k; V[i + 1] = u[1] + (V[i + 1] - q[1]) * k; V[i + 2] *= z; }
    K.oor = { ...o.oor, v: V }; K.schuif = o.schuif || 0; return KOPPEN[ras] = K;
  }
  function oogRand(K) { // rand om het oog van een pup: ovaal in echte maten, buitenhoek iets lager
    const e = 1e-4, f = (x, y) => kopT(x, y, K), a = f(.3402 + e, .6396), b = f(.3402 - e, .6396), c = f(.3402, .6396 + e), d = f(.3402, .6396 - e), q = RAS.ai.kop, h = .1, C = Math.cos(h), S = Math.sin(h), uit = [];
    for (const [u, v] of [[a[0] - b[0], a[1] - b[1]], [c[0] - d[0], c[1] - d[1]]]) { const X = u / 2 / e * q[0], Y = v / 2 / e * q[1]; uit.push((X * C + Y * S) / .0168, (Y * C - X * S) / .0138); } return uit;
  }
  let KP; // de kop van het ras dat nu aan de beurt is
  const kopVeld = (x, y, z) => { const f = uitRooster(KP.velden[0], x, y, z) ?? .03; return KP.velden[1] ? lerp(f, uitRooster(KP.velden[1], x, y, z) ?? .03, KP.w) : f; };
  function kopT(x, y, K = KP) { const R = K.R, c = K.cT, n = R.length; let u = c[n][0] + c[n + 1][0] * x + c[n + 2][0] * y, v = c[n][1] + c[n + 1][1] * x + c[n + 2][1] * y; for (let i = 0; i < n; i++) { const q = (x - R[i][0]) ** 2 + (y - R[i][1]) ** 2; if (q > 1e-14) { const f = q * Math.log(q) * .5; u += c[i][0] * f; v += c[i][1] * f; } } return [u, v]; }
  function snuitVorm(x, y, z) { // rustmaten van het spel -> de kop van de AI
    const w = opKopDeel(x, y, ...KP.B); if (w <= 0) return [x, y, z]; const [u, v] = kopT(x, y); return [x + (u - x) * w, y + (v - y) * w, z * (1 + (KP.breed - 1) * w)];
  }
  const KOPV = [-.055, 0]; // waar het veld van hals naar kop overgaat
  function snuitOud(x, y, z) { // Lotje: de snuit loopt minder spits toe en is langer; t = 0 bij het oog, 1 bij de bek
    if (x < .325 || y < .54) return [x, y, z]; const t = zacht(x, .335, .425), m = .6165 - (x - .34) * .1, dy = y - m, on = .5 - .5 * Math.tanh(dy / .006), u = zacht(x, .452, .46), X = x + .0135 * zacht(x, .335, .465);
    let Y = m + dy * (1 + t * lerp(.03, .17, on)) + .0012 * t * (1 - on), Z = z * (1 + .13 * t); if (u) { const nx = X - .4795, ny = Y - (m - .001); return [X + nx * .06 * u, Y + ny * .02 * u, Z * (1 + .02 * u)]; } return [X, Y, Z];
  }
  const opSnuit = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...snuitVorm(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
  function kaakHuid() { // rechte doorsneden langs de kaak: [x, halve breedte, onderkant] gemeten in het veld van de kop
    const T = [[.34, .0135, .5935], [.35, .0148, .5915], [.36, .0159, .5899], [.37, .0167, .5871], [.378, .017, .5845], [.386, .0169, .5833], [.394, .0167, .5827], [.402, .0165, .5823], [.41, .0163, .5819], [.418, .0158, .5813], [.426, .0152, .5806], [.434, .0138, .5801], [.441, .0118, .5802], [.4462, .0096, .5818], [.4492, .007, .5834], [.4509, .004, .585], [.4514, .0002, .5862]], P = [], I = [], M = 26, L = x => .5893 + (.45 - x) * .115 + .001;
    T.forEach(([x, w, o], i) => { const y = L(x) - .0012 * zacht(i, 12, 15); for (let j = 0; j <= M; j++) { const t = (j - 3) / (M - 6); let py, z; if (j < 3 || j > M - 3) { const s = j < 3 ? 1 : -1, k = j < 3 ? 3 - j : j - M + 3; z = s * w * (1 - .1 * k - .06 * (k > 2)); py = y - [0, -.0006, .0004, .0045][k]; } else { const a = t * Math.PI, c = Math.cos(a), q = Math.sin(a); z = w * Math.sign(c) * Math.pow(Math.abs(c), .72); py = y - (y - o) * Math.pow(q, .8); } P.push(x, py, z); } if (i) for (let j = 0; j < M; j++) { const a = (i - 1) * (M + 1) + j, e = a + M + 1; I.push(a, a + 1, e, e, a + 1, e + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('schelp', new THREE.Float32BufferAttribute(Float32Array.from({ length: P.length / 3 }, (_, i) => { const j = i % (M + 1); return j < 2 || j > M - 2 ? 1.33 : 0; }), 1)); g.setIndex(I); g.setAttribute('rust', g.attributes.position.clone()); return opSnuit(g);
  }
  const korfAi = (dik = 1) => { // korf op de maat van de AI-kop: ringen om de snuit, met ruimte eromheen. dik: een gelakte korf in de kleur van de kennel heeft dikkere draden, dan zie je hem van verder
    const tv = Kwaliteit.d.zuinig, zijden = tv ? 3 : 5 /* een draad met drie kanten in plaats van vijf */, L = [], r = .00105 * dik, r3 = [[.352, .5842, .652, .0272, .0055], [.4, .5838, .6343, .0205, .0065], [.44, .5812, .6225, .0175, .0075], [.471, .588, .6135, .0125, .0095]].map(([x, a, b, z, m]) => { const o = snuitVorm(x, a, z), t = snuitVorm(x, b, z), l = Math.hypot(t[0] - o[0], t[1] - o[1]), u = [(t[0] - o[0]) / l, (t[1] - o[1]) / l], h = l / 2 + m; return { c: [(o[0] + t[0]) / 2, (o[1] + t[1]) / 2], u: [u[0] * h, u[1] * h], z: o[2] + m * .85 }; });
    { const e = r3[3], n = Math.hypot(...e.u), v = [e.u[1] / n, -e.u[0] / n]; e.c[0] += v[0] * .012; e.c[1] += v[1] * .012; r3.push({ c: [e.c[0] + v[0] * .013, e.c[1] + v[1] * .013], u: e.u.map(q => q * .35), z: e.z * .35 }); }
    const pt = (q, s, c) => new THREE.Vector3(q.c[0] + q.u[0] * s, q.c[1] + q.u[1] * s, q.z * c);
    for (const q of r3.slice(0, 4)) L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(16)].map((_, i) => pt(q, Math.sin(i / 16 * 6.283), Math.cos(i / 16 * 6.283))), true), tv ? 18 : 40, r, zijden, true));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r3.map(q => pt(q, Math.sin(a), Math.cos(a)))), tv ? 10 : 22, r, zijden)); }
    const P = (x, y, z) => new THREE.Vector3(...snuitVorm(x, y, z)), k = r3[0], zij = z => [pt(k, .12, z), P(.318, .622, z * .0362), P(.29, .636, z * .0355), P(.264, .648, z * .025)];
    L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...zij(1), P(.252, .655, 0), ...zij(-1).reverse()]), tv ? 18 : 40, .0022, zijden));
    L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pt(k, 1, 0), P(.3385, .6625, 0), P(.33, .6682, 0), P(.313, .6735, 0), P(.288, .6752, 0), P(.266, .6705, 0), P(.252, .657, 0)]), tv ? 14 : 30, .0013, zijden));
    return voegSamen(L);
  };
  function trekVorm(M, x, y, z) { // rusthouding -> echte verhoudingen
    if (M.snuit) [x, y, z] = snuitVorm(x, y, z);
    const nek = zacht((x - .15) * .55 + (y - .425) * .82, .0, .235) * zacht(y, .4, .47) * zacht(x, .1, .17), romp = zacht(y, .24, .3), achter = zacht(-x, -.06, .115); let X = x - M.lang * achter + M.hals[0] * nek, Y = y + M.hals[1] * nek + M.poot * zacht(y, .03, .25), Z = z;
    Y -= M.borst * Math.exp(-(((x - .06) / .085) ** 2) - ((y - .285) / .05) ** 2) * romp; Y += M.rug * Math.exp(-(((x + .08) / .1) ** 2)) * zacht(y, .38, .44);
    Z *= 1 + (M.dij - 1) * Math.exp(-(((x + .19) / .06) ** 2) - ((y - .34) / .09) ** 2) + (M.dij - 1) * .6 * Math.exp(-(((x - .1) / .05) ** 2) - ((y - .36) / .07) ** 2); return [X, Y, Z];
  }
  const BONES = ['root', 'bekken', 'borst', 'nek', 'kop', 'st1', 'st2', 'st3', 'st4'];
  for (const s of ['L', 'R']) for (const b of ['schouder', 'boven', 'onder', 'pols', 'dij', 'scheen', 'hak']) BONES.push(b + s);
  BONES.push('kaak'); // de onderkaak hangt aan de kop en gaat open bij blaffen en janken
  BONES.push('teenL', 'teenR', 'teenaL', 'teenaR'); // voeten: voor en achter. Zo blijven de tenen plat op de grond als de middenvoet schuin staat
  const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));

  /* ---------- lichaamsdelen: [soort, bot, ...] ---------- */
  // bol: middelpunt, stralen.  kegel: a, b, ra, rb, zijdelingse platheid
  function delen(ras) {
    const P = [];
    const bol = (bot, c, r, k = .03, rot = 0) => P.push({ s: 0, bot: BI[bot] ?? BI[bot + 'L'], c, r, k, rot, co: Math.cos(rot), si: Math.sin(rot) });
    const kegel = (bot, a, b, ra, rb, plat = 1, k = .02) => P.push({ s: 1, bot: BI[bot] ?? BI[bot + 'L'], a, b, ra, rb, plat, k });
    // uit: snijdt een vorm weg (oogspleet, neusgaten)
    const uit = (c, r, k, rot = 0) => P.push({ s: 0, uit: 1, bot: BI.kop, c, r, k, rot, co: Math.cos(rot), si: Math.sin(rot) });
    const poot = (bot, x, z) => { // hazenvoet: kussen, vier gewelfde tenen en nagels
      bol(bot, V(x - .003, .0135, z), V(.0125, .0112, .0115), .012, .1);
      for (const [dx, dz, l] of [[.0075, -.0048, 1], [.0075, .0048, 1], [.002, -.0128, .88], [.002, .0128, .88]]) { bol(bot, V(x + dx + .002, .0135, z + dz), V(.0125 * l, .0088, .0051), .0035, -.42); bol(bot, V(x + dx + .0125 * l, .0072, z + dz), V(.0065, .0062, .0046), .003); kegel(bot, V(x + dx + .0165 * l, .0078, z + dz), V(x + dx + .0235 * l, .0028, z + dz * 1.05), .0021, .0009, 1, .0015); }
    };
    // romp
    bol('borst', V(.05, .37), V(.122, .104, .062), .03, -.2);
    bol('borst', V(.1, .362), V(.07, .08, .054), .035);
    bol('borst', V(-.012, .402), V(.105, .06, .053), .04, -.22);
    kegel('borst', V(.13, .436), V(-.03, .441), .031, .032, 1, .05); kegel('borst', V(.075, .441), V(.17, .462), .022, .03, .8, .05);
    kegel('root', V(-.015, .43), V(-.13, .426), .043, .037, .98, .055);
    bol('bekken', V(-.183, .398), V(.09, .05, .051), .045, .5);
    bol('bekken', V(-.236, .378), V(.042, .046, .042), .03);
    kegel('borst', V(.165, .44), V(.115, .315), .04, .036, .9, .05); // borstbeen: één vloeiende lijn van keel naar voorpoot
    // nek
    kegel('nek', V(.127, .405), V(.213, .515), .056, .04, .78, .045);
    kegel('nek', V(.215, .52), V(.28, .622), .042, .031, .85, .03);
    kegel('nek', V(.15, .462, .012), V(.262, .628, .012), .02, .013, 1, .02); kegel('nek', V(.178, .4, .012), V(.292, .598, .014), .02, .011, 1, .016);
    // kop: schedel, wangspier, wenkbrauw, neusbrug, bovenlip, onderkaak, neus en oogleden
    bol('kop', V(.297, .6375), V(.05, .0365, .032), .02, -.16); bol('kop', V(.308, .617, .0175), V(.027, .0215, .0125), .012, -.35); bol('kop', V(.336, .653, .0165), V(.0135, .0058, .0085), .012, -.3);
    kegel('kop', V(.322, .635), V(.455, .606), .023, .0108, .86, .018); kegel('kop', V(.345, .612, .0055), V(.451, .5985, .0045), .0165, .0112, .9, .01); bol('kop', V(.352, .624, .015), V(.022, .006, .006), .012, -.3);
    kegel('kop', V(.312, .603), V(.434, .5885), .0145, .0068, 1.0, .006); bol('kop', V(.436, .5875), V(.0085, .0055, .0078), .006);
    bol('kop', V(.466, .6035), V(.0108, .0098, .0118), .0055, -.2);
    bol('kop', V(.3375, .6392, .0205), V(.0134, .012, .0112), .007);
    uit(V(.3415, .6394, .0338), V(.0101, .0066, .0098), .0024, -.2); uit(V(.4755, .6035, .0062), V(.0052, .0032, .0032), .0022, .5); uit(V(.4765, .5965, 0), V(.006, .006, .0011), .0015);
    kegel('kop', V(.283, .598), V(.342, .6, 0), .0215, .0125, .9, .018); // keel
    // staart
    kegel('st1', V(-.262, .405), V(-.305, .33), .0125, .0092, 1, .02);
    kegel('st2', V(-.305, .33), V(-.325, .245), .0092, .0072, 1, .0015);
    kegel('st3', V(-.325, .245), V(-.318, .165), .0072, .0056, 1, .0015);
    kegel('st4', V(-.318, .165), V(-.29, .085), .0062, .0054, 1, .0015);
    // poten (één kant, wordt gespiegeld)
    bol('schouder', V(.125, .392, ZV + .006), V(.028, .072, .02), .012, -.65); bol('schouder', V(.098, .39, ZV + .002), V(.018, .058, .016), .01, -.5);
    kegel('boven', V(.15, .352, ZV - .001), V(.1, .272, ZV + .001), .027, .0195, .74, .026);
    bol('boven', V(.086, .312, ZV + .007), V(.0255, .052, .0185), .009, .3); bol('boven', V(.118, .322, ZV + .0095), V(.0155, .037, .0125), .009, -.45);
    bol('boven', V(.077, .272, ZV), V(.0105, .0125, .0095), .014);
    kegel('onder', V(.095, .262, ZV), V(.1, .19, ZV), .0185, .0118, .82, .014); bol('onder', V(.105, .228, ZV + .004), V(.0125, .032, .0105), .007, .05);
    kegel('onder', V(.1, .19, ZV), V(.103, .118, ZV), .0108, .0092, .92, .008); bol('onder', V(.103, .117, ZV), V(.0106, .0145, .0106), .009); bol('onder', V(.0935, .107, ZV), V(.004, .006, .0042), .006);
    kegel('pols', V(.103, .115, ZV), V(.113, .035, ZV), .009, .0086, 1, .008);
    poot('teen', .121, ZV);
    bol('dij', V(-.16, .368, ZA + .001), V(.033, .076, .0245), .018, .5); bol('dij', V(-.198, .35, ZA + .0035), V(.035, .078, .0265), .016, .42);
    kegel('dij', V(-.2, .4, ZA), V(-.13, .285, ZA + .003), .043, .024, .55, .024);
    bol('dij', V(-.232, .342, ZA + .001), V(.0235, .064, .0205), .02, .36); bol('dij', V(-.119, .283, ZA + .002), V(.0155, .018, .0155), .012);
    kegel('dij', V(-.236, .33, ZA), V(-.186, .238, ZA + .001), .0215, .0125, .85, .04); // broekspier loopt door tot in de kuit
    kegel('scheen', V(-.126, .27, ZA + .002), V(-.205, .196, ZA), .0245, .0155, .72, .016); bol('scheen', V(-.158, .25, ZA + .004), V(.0165, .038, .0135), .008, -.95);
    kegel('scheen', V(-.2, .2, ZA), V(-.257, .146, ZA), .0135, .0092, .8, .012); kegel('scheen', V(-.196, .224, ZA), V(-.268, .157, ZA), .0085, .0058, .8, .014);
    bol('scheen', V(-.271, .153, ZA), V(.0105, .0135, .008), .008);
    kegel('hak', V(-.262, .14, ZA), V(-.25, .035, ZA), .0098, .0086, .92, .009);
    poot('teena', -.241, ZA);
    return P;
  }
  let PR = [];
  function afst(p, x, y, z) {
    if (p.s === 0) {
      let dx = x - p.c.x, dy = y - p.c.y; const dz = z - p.c.z;
      const ux = dx * p.co + dy * p.si, uy = -dx * p.si + dy * p.co;
      const a = ux / p.r.x, b = uy / p.r.y, c = dz / p.r.z, k0 = Math.sqrt(a * a + b * b + c * c);
      const a2 = a / p.r.x, b2 = b / p.r.y, c2 = c / p.r.z, k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
      return k1 < 1e-6 ? -Math.min(p.r.x, p.r.y, p.r.z) : k0 * (k0 - 1) / k1;
    }
    const a = p.a, b = p.b, bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, px = x - a.x, py = y - a.y, pz = z - a.z;
    const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
    const qx = px - bx * t, qy = py - by * t, qz = (pz - bz * t) / p.plat;
    return (Math.sqrt(qx * qx + qy * qy + qz * qz) - (p.ra + (p.rb - p.ra) * t)) * (p.plat < .8 ? .85 : 1);
  }
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  // gespiegeld in z: reken met |z|; romp-delen staan op z=0
  let AI = false; // staat aan zolang de vormen van ras 'ai' worden gebouwd
  // het lijf per ras: de whippet uit aivorm.js, Greyhound en pup uit aivorm2.js (die hebben ook hun eigen hals)
  const LIJF = {}, lijfVan = ras => LIJF[ras] ||= (AILIJF[ras] || AIVORM).map(leesVeld); let LV0, LV1, LW = 0; // lijf dat nu gebouwd wordt, het lijf van de pup erbij, en hoeveel pup
  const zetLijf = ras => { const w = PUPS[ras]; KP = kopVan(ras); LV0 = w === 1 ? null : lijfVan(ras === 'aig' ? ras : 'ai'); LV0 && (LV0.hals = ras === 'aig'); LV1 = w ? lijfVan('pup') : null; LW = w || 0; };
  function uitRooster(g, x, y, z) { // gladde tussenwaarde: driemaal een kwadratische B-spline
    const [nx, ny, nz] = g.n, fx = (x - g.o[0]) / g.h, fy = (y - g.o[1]) / g.h, fz = (z - g.o[2]) / g.h, i = Math.round(fx), j = Math.round(fy), k = Math.round(fz); if (i < 1 || j < 1 || k < 1 || i > nx - 2 || j > ny - 2 || k > nz - 2) return null;
    const w = t => [.5 * (.5 - t) ** 2, .75 - t * t, .5 * (.5 + t) ** 2], a = w(fx - i), b = w(fy - j), c = w(fz - k); let s = 0;
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const o = i - 1 + nx * (j - 1 + q + ny * (k - 1 + r)), m = b[q] * c[r]; s += m * (a[0] * g.v[o] + a[1] * g.v[o + 1] + a[2] * g.v[o + 2]); } return s * (g.q || .00025);
  }
  function aiVeld(x, y, z, L = LV0) { let r = uitRooster(L[0], x, y, z); if (y < .062) for (const g of [L[1], L[2]]) { const f = uitRooster(g, x, y, z); if (f != null) { const u = zacht(y, .045, .06); r = r == null ? f : f * (1 - u) + r * u; } } return r ?? .03; }
  // hoeveel van de hals en kop van het spel erin zit: 0 op de romp, 1 vanaf halverwege de hals
  const naarKop = (x, y) => zacht((x - .15) * .55 + (y - .425) * .82, HALS[0], HALS[1]) * zacht(y, .4, .47) * zacht(x, .1, .17), HALS = [.02, .15];
  function veld(x, y, z, lijst) {
    if (!AI) return veldSpel(x, y, z, lijst); z = Math.abs(z);
    const kk = opKopDeel(x, y, KOPV[0], KOPV[1]); if (kk > 0) { const f = kopVeld(x, y, z); return kk >= 1 ? f : lerp(lijfVeld(x, y, z, lijst, 1), f, kk); } return lijfVeld(x, y, z, lijst, 0);
  }
  function lijfVeld(x, y, z, lijst, hoog) {
    if (LV1) { const p = aiVeld(x, y, z, LV1); return LV0 ? lerp(volVeld(x, y, z, lijst, hoog), p, LW) : p; } return volVeld(x, y, z, lijst, hoog);
  }
  function volVeld(x, y, z, lijst, hoog) {
    if (LV0.hals) return aiVeld(x, y, z); if (hoog) return veldSpel(x, y, z, lijst); const k = naarKop(x, y); if (k <= 0) return aiVeld(x, y, z); const s = veldSpel(x, y, z, lijst); return k >= 1 ? s : lerp(aiVeld(x, y, z), s, k);
  }
  function veldSpel(x, y, z, lijst) {
    z = Math.abs(z); let d = 9;
    for (const p of lijst) if (!p.uit) d = d > 8 ? afst(p, x, y, z) : smin(d, afst(p, x, y, z), p.k);
    for (const p of lijst) if (p.uit) d = -smin(-d, afst(p, x, y, z), p.k);
    return d;
  }

  /* ---------- surface nets met blok-uitsluiting ---------- */
  // het lijf krijgt een grof net; kop en voeten een veel fijner net op hetzelfde vlak, zodat de naad onzichtbaar is
  // bij een grof lijf (tv) krijgen ook de onderbenen en de staart het fijne net, anders vallen er gaten in
  const VAKG = [[.268, .56, -.05, .5, .7, .05], [.062, -.012, -.1, .165, .26, .1], [-.36, -.012, -.1, -.19, .36, .1]], VAKF = [[.268, .56, -.05, .5, .7, .05], [.088, -.012, -.075, .165, .05, .075], [-.274, -.012, -.08, -.2, .05, .08]]; let VAK = VAKF;
  const bouwHuid = (h, fijn) => { const s = huidStap(h, fijn); for (;;) { const r = s.next(); if (r.done) return r.value; } };
  function* huidStap(h, fijn) {
    VAK = h > .014 ? VAKG : VAKF;
    const pos = [], idx = []; const bz = AI && LV1 ? .121 : .099; yield* net(h, [-.36, -.012, -bz, .5, .7, bz], pos, idx, fijn ? 1 : 0); if (fijn) for (const [i, v] of VAK.entries()) yield* net(fijn, AI && i ? [v[0], v[1], -.099, v[3], v[4], .099] : v, pos, idx, 0); return yield* huidAfStap(pos, idx);
  }
  function* net(h, vak, pos, idx, gaten) {
    const [x0, y0, z0] = vak, nx = Math.ceil((vak[3] - x0) / h), ny = Math.ceil((vak[4] - y0) / h), nz = Math.ceil((vak[5] - z0) / h);
    const N = (nx + 1) * (ny + 1) * (nz + 1), F = new Float32Array(N).fill(1), id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), B = 6;
    for (let k = 0; k <= nz; k += B) for (let j = 0; j <= ny; j += B) for (let i = 0; i <= nx; i += B) {
      if (!i) yield; const cx = x0 + (i + B / 2) * h, cy = y0 + (j + B / 2) * h, cz = Math.abs(z0 + (k + B / 2) * h), R = Math.max(B * h, .042) * .87 + .05; // ruim genomen: de afstand tot platte ellipsoïden is op afstand maar een schatting
      const l = PR.filter(p => afst(p, cx, cy, cz) < R * 1.5); if (!l.length) continue;
      for (let c = k; c < Math.min(k + B, nz + 1); c++) for (let b = j; b < Math.min(j + B, ny + 1); b++) for (let a = i; a < Math.min(i + B, nx + 1); a++)
        F[id(a, b, c)] = veld(x0 + a * h, y0 + b * h, z0 + c * h, l);
    }
    const vi = new Int32Array(N).fill(-1);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (!i && !(j & 15)) yield; let n = 0, sx = 0, sy = 0, sz = 0; const o = id(i, j, k);
      const c = [F[o], F[o + 1], F[id(i, j + 1, k)], F[id(i + 1, j + 1, k)], F[id(i, j, k + 1)], F[id(i + 1, j, k + 1)], F[id(i, j + 1, k + 1)], F[id(i + 1, j + 1, k + 1)]];
      let m = 0; for (let q = 0; q < 8; q++) if (c[q] < 0) m |= 1 << q; if (!m || m === 255) continue;
      for (const [a, b] of EDGES) if ((c[a] < 0) !== (c[b] < 0)) {
        const t = c[a] / (c[a] - c[b]); n++;
        sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2 & 1, b >> 2 & 1, t);
      }
      vi[o] = pos.length / 3; pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
    }
    const m = h * 2.2, weg = v => { const x = pos[v * 3], y = pos[v * 3 + 1]; return VAK.some(q => x > q[0] + m && x < q[3] - m && y > q[1] - 1 && y < q[4] - (q[1] < 0 ? m : 0) && (q[1] < 0 || y > q[1] + m)); };
    const quad = (a, b, c, d, om) => gaten && weg(a) && weg(b) && weg(c) && weg(d) ? 0 : om ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
    for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
      if (i === 1 && !(j & 31)) yield; const o = id(i, j, k), s = F[o] < 0;
      if (s !== F[o + 1] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[o], vi[id(i, j - 1, k)], !s);
      if (s !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[o], vi[id(i, j, k - 1)], !s);
      if (s !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[o], vi[id(i - 1, j, k)], !s);
    }
  }
  // welk deel van de kop bij de onderkaak hoort (rustmaten): onder de mondlijn, met een zachte overgang bij het kaakgewricht
  const kaakdeel = (x, y) => x > .322 && x < .466 && y > .55 && y < .5893 + (.45 - x) * .115 ? clamp((x - .322) / .03, 0, 1) : 0;
  const klem = d => { const t = clamp((d - .02) / .036, 0, 1); return 1 - t * t * (3 - 2 * t); };
  const huidAf = (pos, idx) => { const s = huidAfStap(pos, idx); for (;;) { const r = s.next(); if (r.done) return r.value; } };
  function* huidAfStap(pos, idx) { // punten op het vlak trekken, normalen uit het veld halen en aan het skelet hangen
    const nor = new Float32Array(pos.length), si = new Uint16Array(pos.length / 3 * 4), sw = new Float32Array(pos.length / 3 * 4);
    for (let v = 0; v < pos.length; v += 3) {
      if (v % 300 === 0) yield; let x = pos[v], y = pos[v + 1], z = pos[v + 2]; const l = PR.filter(p => afst(p, x, y, Math.abs(z)) < .06);
      let gx, gy, gz, L; const e = y < .05 || (x > .27 && y > .56) ? .0009 : .0022;
      for (let r = 0; r < 2; r++) {
        gx = veld(x + e, y, z, l) - veld(x - e, y, z, l); gy = veld(x, y + e, z, l) - veld(x, y - e, z, l); gz = veld(x, y, z + e, l) - veld(x, y, z - e, l);
        L = Math.hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
        if (!r) { const d = clamp(veld(x, y, z, l), -.003, .003); x -= gx * d; y -= gy * d; z -= gz * d; }
      }
      pos[v] = x; pos[v + 1] = y; pos[v + 2] = z; nor[v] = gx; nor[v + 1] = gy; nor[v + 2] = gz;
      // gewichten: hoe dichter bij een lichaamsdeel, hoe meer dat bot meetrekt
      const w = {}; let mn = 9, nb = 0; const ds = l.map(p => { const d = p.uit ? 9 : afst(p, x, y, Math.abs(z)); if (d < mn) { mn = d; nb = p.bot; } return d; }), st = b => b > 4 && b < 9; // de staart buigt soepel, maar trekt nooit aan de achterpoten
      l.forEach((p, q) => {
        if (p.uit) return; let b = p.bot; const naam = BONES[b]; if (/L$/.test(naam)) b = z < 0 ? b : BI[naam.slice(0, -1) + 'R'];
        const zacht = b < 5 ? .02 : st(b) && st(nb) ? .06 : .0105; if (st(nb) ? b > 8 : st(b) && nb > 8) return; w[b] = Math.max(w[b] || 0, Math.exp(-(ds[q] - mn) / zacht) * (AI ? klem(ds[q]) : 1) * (/^boven/.test(naam) ? .7 : /^schouder/.test(naam) ? (AI ? 1.3 : .7) : 1));
      });
      const s4 = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = s4.reduce((a, b) => a + b[1], 0);
      const kw = kaakdeel(x, y); if (kw) { const q = s4.findIndex(a => +a[0] === BI.kop); if (q >= 0) { if (kw >= 1) { s4.length = 0; s4.push([BI.kaak, tot]); } else { const a = s4[q], g = a[1]; a[1] = g * (1 - kw); if (s4.length > 3) s4.pop(); s4.push([BI.kaak, g * kw]); } } }
      s4.forEach(([b, g], q) => { si[v / 3 * 4 + q] = +b; sw[v / 3 * 4 + q] = g / tot; });
    }
    if (idx.length) soepel(pos, idx, si, sw);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.setIndex(idx); return g;
  }
  // de huid bij heup, dij en schouder: de gewichten vloeien over een paar centimeter in elkaar over, zodat een ver gestrekte of opgetrokken poot geen knik of blok trekt
  function soepel(pos, idx, si, sw) {
    const n = pos.length / 3, nb = BONES.length, maat = i => { const x = pos[i * 3], y = pos[i * 3 + 1]; return x < -.1 ? zacht(y, .19, .25) : x < .02 ? zacht(y, .19, .25) * (1 - zacht(x, -.1, .02) * zacht(y, .36, .41)) : x < .24 ? zacht(y, ...(AI ? [.2, .25] : [.25, .3])) * (AI ? .9 : .8) * (1 - zacht(y, ...(AI ? [.41, .47] : [.36, .41]))) : 0; }, mee = new Int32Array(n).fill(-1), lijst = [];
    for (let i = 0; i < n; i++) if (maat(i) > 0) { mee[i] = lijst.length; lijst.push(i); }
    const k = lijst.length; let W = new Float32Array(k * nb), V = new Float32Array(k * nb); const A = new Uint8Array(k); const ed = [];
    for (let q = 0; q < k; q++) for (let c = 0; c < 4; c++) W[q * nb + si[lijst[q] * 4 + c]] += sw[lijst[q] * 4 + c];
    for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = mee[idx[i + e]], b = mee[idx[i + (e + 1) % 3]]; if (a < 0 || b < 0) continue; ed.push(a, b); A[a]++; A[b]++; }
    if (!k) return; let m = 0; for (let i = 0; i < Math.min(ed.length, 2000); i += 2) { const a = lijst[ed[i]] * 3, b = lijst[ed[i + 1]] * 3; m += Math.hypot(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]); } m /= Math.min(ed.length, 2000) / 2;
    const keer = clamp(Math.round(((AI ? .028 : SOEPEL) / m) ** 2), 2, 60);
    for (let r = 0; r < keer; r++) { V.set(W); for (let i = 0; i < ed.length; i += 2) { const a = ed[i] * nb, b = ed[i + 1] * nb; for (let c = 0; c < nb; c++) { V[a + c] += W[b + c]; V[b + c] += W[a + c]; } } for (let q = 0; q < k; q++) { const f = 1 / (1 + A[q]); for (let c = 0; c < nb; c++) V[q * nb + c] *= f; } [W, V] = [V, W]; }
    for (let q = 0; q < k; q++) { const i = lijst[q], u = maat(i), M = {}; for (let c = 0; c < 4; c++) M[si[i * 4 + c]] = (M[si[i * 4 + c]] || 0) + sw[i * 4 + c] * (1 - u); for (let c = 0; c < nb; c++) if (W[q * nb + c] > .004) M[c] = (M[c] || 0) + W[q * nb + c] * u;
      const s = Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = s.reduce((a, b) => a + b[1], 0); for (let c = 0; c < 4; c++) { si[i * 4 + c] = s[c] ? +s[c][0] : 0; sw[i * 4 + c] = s[c] ? s[c][1] / tot : 0; } }
  }
  const SOEPEL = .028;
  const EDGES = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) EDGES.push([a, a | b]);

  /* ---------- dekje: een eigen lap stof die over de rug hangt ----------
     Elke kolom loopt van zoom tot zoom over de rug. De stof volgt het lijf tot de breedste rib en hangt daarna recht omlaag (wens van Jeroen, 25-12-2026: geen tweede huid).
     hang: hoe ver de stof daar van het lijf hangt, lint: 1 voor het elastiek onder de buik en voor de borst. */
  const zoomY = x => { const ha = clamp((-.026 - x) / .078, 0, 1), q = clamp(x / .16, 0, 1); return .318 + .016 * q * q * (3 - 2 * q) + .092 * (1 - Math.sqrt(Math.max(0, 1 - ha * ha))); }, voorX = y => .126 + (.47 - y) * .34;
  let RAND = null;
  function bouwDek(fijn) {
    const romp = new Set([BI.root, BI.bekken, BI.borst]), lijf = PR.filter(p => !p.uit && /^(root|bekken|borst|nek|schouder|boven|dij)/.test(BONES[p.bot])), kaal = PR.filter(p => !p.uit && /^(root|bekken|borst|schouder)/.test(BONES[p.bot]));
    const raak = (l, ox, oy, dx, dy, dz, ver) => { let a = ver, b = -1; for (let r = ver; r > 0; r -= .007) { if (veld(ox + dx * r, oy + dy * r, dz * r, l) < 0) { b = r; break; } a = r; } if (b < 0) return 0; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (veld(ox + dx * m, oy + dy * m, dz * m, l) < 0) b = m; else a = m; } return b; }; // de buitenste rand van het lijf langs een lijn
    const NU = fijn ? 40 : 28, NV = fijn ? 24 : 17, P = [], H = [], L = [], I = [], huidP = [], K = 44, m = 2 * NV + 1;
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, X = y => lerp(-.104, voorX(y), u); let top = .44; for (let q = 0; q < 4; q++) { const x = X(top); top = .36 + raak(lijf, x, .36, 0, 1, 0, .16); }
      let hem = .33; for (let q = 0; q < 5; q++) hem = zoomY(X(hem));
      const hf = .0045 + .0055 * zacht(X(top), .02, .09); /* bij de schoft iets ruimer: daar komt het schouderblad in de galop omhoog */ const lijn = [[top + hf, 0, 0]]; let zm = 0; for (let k = 1; k <= K; k++) { const w = k / K, y = lerp(top, hem, w * w * .75 + w * .25), z = raak(lijf, X(y), y, 0, 0, 1, .11); zm = Math.max(zm, z + .0035); lijn.push([y + hf * (1 - w), zm, Math.max(0, zm - z - .0035)]); }
      const len = [0]; for (let k = 1; k <= K; k++) len.push(len[k - 1] + Math.hypot(lijn[k][0] - lijn[k - 1][0], lijn[k][1] - lijn[k - 1][1]));
      const kol = []; for (let j = 0; j <= NV; j++) { const d = len[K] * j / NV; let k = 1; while (k < K && len[k] < d) k++; const f = clamp((d - len[k - 1]) / Math.max(1e-6, len[k] - len[k - 1]), 0, 1); kol.push([0, 1, 2].map(c => lerp(lijn[k - 1][c], lijn[k][c], f))); }
      for (let r = 0; r < 3; r++) for (let j = 1; j < NV; j++) kol[j][1] = Math.max(kol[j][1], (kol[j - 1][1] + kol[j + 1][1]) / 2); // geen knik waar de stof van het lijf komt
      for (let v = -NV; v <= NV; v++) { const [y, z, h] = kol[Math.abs(v)], zij = v < 0 ? -1 : 1; P.push(X(y), y, z * zij); H.push(h); L.push(0); }
    }
    { const T = P.slice(); for (let r = 0; r < 3; r++) for (let i = 1; i < NU; i++) for (let j = 0; j < m; j++) { const v = (i * m + j) * 3; for (const c of [1, 2]) { const g = (P[v - m * 3 + c] + P[v + m * 3 + c]) / 2, zij = c === 2 && T[v + 2] < 0 ? -1 : 1; P[v + c] = zij * Math.max(zij * P[v + c], zij * g * .5 + zij * P[v + c] * .5); } } } // en glad van voor naar achter, over de kuilen tussen de spieren heen
    for (let i = 0; i < NU; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; I.push(a, a + 1, b, b, a + 1, b + 1); }
    // de zoom (wens van Jeroen, 25-12-2026): de rand is naar binnen omgevouwen, dus de stof houdt niet op als een vel papier. De naad zelf tekent dekMat
    { const rand = []; for (let j = 0; j < m; j++) rand.push(j); for (let i = 1; i <= NU; i++) rand.push(i * m + m - 1); for (let j = m - 2; j >= 0; j--) rand.push(NU * m + j); for (let i = NU - 1; i > 0; i--) rand.push(i * m); const o = P.length / 3, n = rand.length;
RAND = { o, rand }; rand.forEach(v => { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], l = Math.hypot(y - .4, z) || 1; P.push(x + Math.sign(.03 - x) * (v < m || v >= NU * m ? .0012 : 0), y - (y - .4) / l * .0032, z - z / l * .0032); H.push(H[v]); L.push(0); }); for (let k = 0; k < n; k++) { const a = rand[k], b = rand[(k + 1) % n], c = o + k, d = o + (k + 1) % n; I.push(a, c, b, b, c, d); } }
    // het elastiek: onder de buik door, en voor de borst langs
    const lint = (n, punt, dik) => { const o = P.length / 3; for (let i = 0; i <= n; i++) for (const s of [-1, 0, 1]) { P.push(...punt(i / n * 2 - 1, s * .0085, dik)); H.push(0); L.push(1); } for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = o + i * 3 + k; I.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } };
    const N1 = fijn ? 44 : 28; const buik = (a, s, d) => { const sn = Math.sin(a), cs = -Math.cos(a), yc = .385; let y = .33, x = 0, r = 0; for (let q = 0; q < 4; q++) { x = -.022 - (y - .32) * .4 + s; r = raak(kaal, x, yc, 0, cs, sn, .15) + d; y = yc + cs * r; } return [x, y, sn * r]; }; let aM = 1.2; while (aM < 2.6) { const [x, y] = buik(aM, 0, .0028); if (y > zoomY(x) + .003) break; aM += .02; } lint(N1, (t, s, d) => buik(t * aM, s, d), .0028);
    lint(N1, (t, s, d) => { const a = t * 1.5, cs = Math.cos(a), sn = Math.sin(a), y = lerp(.41, .345, Math.pow(Math.abs(t), .8)) + s * .95, r = raak(kaal, .13, y, cs, 0, sn, .15) + d; return [.13 + cs * r, y, sn * r]; }, .003);
    const g0 = huidAf(P.slice(), []), si = g0.attributes.skinIndex.array, sw = g0.attributes.skinWeight.array, n = P.length / 3; let W = new Float32Array(n * 3); // alleen de romp trekt aan de stof: poten en hals bewegen eronder door
    for (let v = 0; v < n; v++) { const x = P[v * 3], q = [0, 0, 0]; for (let k = 0; k < 4; k++) { const b = si[v * 4 + k]; if (romp.has(b)) q[b === BI.root ? 0 : b === BI.bekken ? 1 : 2] += sw[v * 4 + k]; } const t = q[0] + q[1] + q[2]; if (t < .08) { const a = clamp((.03 - x) / .13, 0, 1); q[1] = a; q[2] = 1 - a; q[0] = 0; } const T = q[0] + q[1] + q[2]; W.set(q.map(z => z / T), v * 3); }
    for (let r = 0; r < 5; r++) { const N = W.slice(); for (let i = 0; i <= NU; i++) for (let j = 0; j < m; j++) { const v = i * m + j; for (let c = 0; c < 3; c++) { let s = W[v * 3 + c] * 2, k = 2; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + di >= 0 && i + di <= NU && j + dj >= 0 && j + dj < m) { s += W[((i + di) * m + j + dj) * 3 + c]; k++; } N[v * 3 + c] = s / k; } } W = N; }
    const g = new THREE.BufferGeometry(), S = [], w4 = []; for (let v = 0; v < n; v++) { S.push(BI.root, BI.bekken, BI.borst, 0); w4.push(W[v * 3], W[v * 3 + 1], W[v * 3 + 2], 0); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('hang', new THREE.Float32BufferAttribute(H, 1)); g.userData.rand = RAND; g.setAttribute('lint', new THREE.Float32BufferAttribute(L, 1)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w4, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
  }

  /* ---------- halsband: een riem op het huidvlak van de hals ----------
     Elk punt van de riem weet op welk punt van de huid het ligt (rust, huidn) en hangt aan dezelfde botten. Zo buigt de band met de hals mee en blijft hij overal evenveel boven de vacht. */
  const RIEM = { x: .222, y: .528, dx: .5465, dy: .8375, w: .0138 };
  function bouwBand(M, n) {
    const { x, y, dx, dy, w } = RIEM, S = [-1, -1, -.93, -.6, 0, .6, .93, 1, 1], D = [-.0025, .0024, .0038, .0043, .0044, .0043, .0038, .0024, -.0025], m = S.length, P = [], I = [];
    const l = PR.filter(p => afst(p, x, y, 0) < .09);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, u = Math.cos(a), rz = Math.sin(a), rx = dy * u, ry = -dx * u; // a = 0 is de keel
      for (const s of S) { const cx = x + dx * w * s, cy = y + dy * w * s; let r0 = .008, r1 = .085; for (let q = 0; q < 22; q++) { const r = (r0 + r1) / 2; if (veld(cx + rx * r, cy + ry * r, rz * r, l) < 0) r0 = r; else r1 = r; } P.push(cx + rx * r0, cy + ry * r0, rz * r0); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = inVorm(huidAf(P, I), M), p = g.attributes.position, h = g.attributes.normal.clone(); g.setAttribute('huidn', h);
    for (let v = 0; v < p.count; v++) { const d = D[v % m]; p.setXYZ(v, p.getX(v) + h.getX(v) * d, p.getY(v) + h.getY(v) * d, p.getZ(v) + h.getZ(v) * d); }
    g.computeVertexNormals();
    // de ring ligt onder de band plat tegen de keel
    const k = m >> 1, q = A => [0, 1, 2, 3].slice(0, A.itemSize).map(c => A.array[k * A.itemSize + c]), hn = q(h), ru = q(g.attributes.rust), si = q(g.attributes.skinIndex), sw = q(g.attributes.skinWeight), r = new THREE.TorusGeometry(.0086, .0013, 7, 22), t = r.attributes.position.count, vul = (a, C = Float32Array) => { const b = new C(t * a.length); for (let i = 0; i < t; i++) b.set(a, i * a.length); return new THREE.BufferAttribute(b, a.length); };
    const nn = new THREE.Vector3(...hn), zz = new THREE.Vector3(0, 0, 1), op = new THREE.Vector3().crossVectors(zz, nn).normalize(); r.applyMatrix4(new THREE.Matrix4().makeBasis(zz, op, nn).setPosition(p.getX(k) + nn.x * .0016 - op.x * .0118 * Math.sign(op.y), p.getY(k) + nn.y * .0016 - op.y * .0118 * Math.sign(op.y), p.getZ(k)));
    r.setAttribute('rust', vul(ru)); r.setAttribute('huidn', vul(hn)); r.setAttribute('skinIndex', vul(si, Uint16Array)); r.setAttribute('skinWeight', vul(sw)); return [g, r];
  }

  /* ---------- kleine delen aan de kop ---------- */
  // voor een tv: punten die dicht bij elkaar liggen en dezelfde kant op kijken worden er één. Alle gegevens van een punt blijven bij elkaar
  function grover(g, h) {
    const p = g.attributes.position, n = g.attributes.normal, ix = g.index.array, M = new Map(), nr = new Int32Array(p.count), eerst = [], som = [];
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], a = [n.getX(i), n.getY(i), n.getZ(i)], k = a.reduce((m, x, j) => Math.abs(x) > Math.abs(a[m]) ? j : m, 0), s = v.map(x => Math.floor(x / h + .37)).join() + k + (a[k] > 0); let q = M.get(s); if (q === undefined) { M.set(s, q = eerst.length); eerst.push(i); som.push([0, 0, 0, 0]); } nr[i] = q; const w = som[q]; w[0] += v[0]; w[1] += v[1]; w[2] += v[2]; w[3]++; }
    const uit = new THREE.BufferGeometry(), J = []; for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, b = new Float32Array(eerst.length * s); eerst.forEach((o, i) => { for (let j = 0; j < s; j++) b[i * s + j] = k === 'position' ? som[i][j] / som[i][3] : a.array[o * s + j]; }); uit.setAttribute(k, new THREE.BufferAttribute(b, s)); }
    for (let i = 0; i < ix.length; i += 3) { const a = nr[ix[i]], b = nr[ix[i + 1]], c = nr[ix[i + 2]]; if (a !== b && b !== c && a !== c) J.push(a, b, c); } uit.setIndex(J); return uit;
  }
  function voegSamen(lijst) {
    let n = 0, m = 0; lijst.forEach(g => { n += g.attributes.position.count; m += g.index.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(m); let a = 0, b = 0;
    for (const g of lijst) { P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3); for (let i = 0; i < g.index.count; i++) I[b++] = g.index.array[i] + a; a += g.attributes.position.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
  function korf(dik = 1) {
    const L = [], r = .00105 * dik, ring = (x, y, ry, rz) => { const c = new THREE.CatmullRomCurve3([...Array(12)].map((_, i) => new THREE.Vector3(x + Math.sin(i / 12 * 6.283) * ry * .18, y + Math.sin(i / 12 * 6.283) * ry, Math.cos(i / 12 * 6.283) * rz)), true); L.push(new THREE.TubeGeometry(c, 28, r, 5, true)); };
    ring(.355, .612, .037, .034); ring(.4, .605, .031, .029); ring(.44, .598, .028, .026); ring(.476, .592, .023, .021);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, s = Math.sin(a), c = Math.cos(a); L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.355, .612, .037, .034], [.4, .605, .031, .029], [.44, .598, .028, .026], [.476, .592, .023, .021], [.49, .589, .008, .007]].map(q => new THREE.Vector3(q[0] + s * q[2] * .18, q[1] + s * q[2], c * q[3]))), 18, r, 5)); }
    L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.355, .616, .034), new THREE.Vector3(.3, .625, .036), new THREE.Vector3(.262, .652, .02), new THREE.Vector3(.255, .66, 0), new THREE.Vector3(.262, .652, -.02), new THREE.Vector3(.3, .625, -.036), new THREE.Vector3(.355, .616, -.034)]), 30, .0022, 5));
    L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.36, .648], [.343, .6655], [.315, .6805], [.284, .6815], [.258, .663]].map(q => new THREE.Vector3(q[0], q[1], 0))), 26, .0013, 5));
    return voegSamen(L);
  }
  function oor(z) { // rozenoor: een dun, gewelfd blad dat omhoog komt en naar achteren vouwt
    const c = new THREE.CatmullRomCurve3([[.294, .65, .0215], [.285, .6605, .031], [.273, .662, .0405], [.259, .655, .0475], [.246, .643, .051], [.236, .63, .051]].map(q => new THREE.Vector3(...q))), P = [], I = [], N = 22, M = 20, t = new THREE.Vector3(), q = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { const u = i / N; c.getPoint(u, q); c.getTangent(u, t); n.set(.1, .55 - u * .75, 1).normalize(); b.crossVectors(n, t).normalize(); n.crossVectors(t, b).normalize(); const w = .0165 * Math.pow(Math.sin(Math.PI * Math.min(1, .24 + u * .755)), .7) + .0004, d = .0011 * (1 - u * .5) + .003 * Math.max(0, .12 - u) * 8, k = .0085 * (1 - u * .55);
      for (let j = 0; j <= M; j++) { const a = j / M * TAU, y = Math.cos(a), o = Math.sin(a) * d - k * y * y + .0035 * Math.sin(u * 5) * y; P.push(q.x + b.x * y * w + n.x * o, q.y + b.y * y * w + n.y * o, z * (q.z + b.z * y * w + n.z * o)); }
      if (i) for (let j = 0; j < M; j++) { const a = (i - 1) * (M + 1) + j, e = a + M + 1; z < 0 ? I.push(a, a + 1, e, e, a + 1, e + 1) : I.push(a, e, a + 1, e, e + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  function oorKop(z) { // oor uit het AI-model, al in de maten van de kop
    const g = new THREE.BufferGeometry(), v = KP.oor.v.slice(), f = KP.oor.f.slice(); if (z < 0) { for (let i = 2; i < v.length; i += 3) v[i] *= -1; for (let i = 0; i < f.length; i += 3) [f[i], f[i + 1]] = [f[i + 1], f[i]]; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(f); g.computeVertexNormals(); return g;
  }
  const schelp = g => { const b = KP.oor.b; g.setAttribute('schelp', new THREE.Float32BufferAttribute([...b, ...b], 1)); return g; };
  function oorAi(z) { // rozenoor naar Lotje: smaller, met een schelp die naar buiten openstaat en een punt die naar achteren omvouwt
    const c = new THREE.CatmullRomCurve3([[.2925, .649, .0195], [.286, .6585, .0275], [.2755, .663, .0355], [.262, .6595, .0425], [.248, .648, .0465], [.2345, .6335, .0475]].map(q => new THREE.Vector3(...q))), P = [], I = [], N = 28, M = 24, t = new THREE.Vector3(), q = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= N; i++) { const u = i / N; c.getPoint(u, q); c.getTangent(u, t); n.set(.25, .5 - u * .5, 1).normalize(); b.crossVectors(n, t).normalize(); n.crossVectors(t, b).normalize(); const w = .0132 * Math.pow(Math.sin(Math.PI * Math.min(1, .3 + u * .695)), .85) + .0005, d = .0010 * (1 - u * .4) + .003 * Math.max(0, .12 - u) * 8, vouw = zacht(u, .2, .75), k = lerp(.0085, -.0065, vouw) * Math.min(1, w / .0125);
      for (let j = 0; j <= M; j++) { const a = j / M * TAU, y = Math.cos(a), o = Math.sin(a) * d + k * y * y * (1 - .35 * y) - .0045 * (1 - vouw); P.push(q.x + b.x * y * w + n.x * o, q.y + b.y * y * w + n.y * o, z * (q.z + b.z * y * w + n.z * o)); }
      if (i) for (let j = 0; j < M; j++) { const a = (i - 1) * (M + 1) + j, e = a + M + 1; z < 0 ? I.push(a, a + 1, e, e, a + 1, e + 1) : I.push(a, e, a + 1, e, e + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const TAU = Math.PI * 2;

  /* ---------- vacht in de shader ---------- */
  const RUIS = `
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}
  `;
  // spieren die in het ritme van de galop aanspannen: x = schouder links, y = rechts, z = dij links, w = dij rechts
  const SPIER = `uniform vec4 uSp;float spier(vec3 p){float l=step(p.z,0.);vec2 s=vec2(mix(uSp.y,uSp.x,l),mix(uSp.w,uSp.z,l));float zij=smoothstep(.02,.05,abs(p.z));
  return zij*(s.x*(exp(-dot((p.xy-vec2(.09,.315))*vec2(1.,.6),(p.xy-vec2(.09,.315))*vec2(1.,.6))*1500.)*.0062+exp(-dot(p.xy-vec2(.13,.39),p.xy-vec2(.13,.39))*900.)*.0035)+s.y*(exp(-dot((p.xy-vec2(-.19,.35))*vec2(1.,.6),(p.xy-vec2(-.19,.35))*vec2(1.,.6))*900.)*.0075+exp(-dot(p.xy-vec2(-.155,.25),p.xy-vec2(-.155,.25))*2400.)*.0045));}
  `;
  // bouw per hond: x = gespierd (+) of fragiel (-), y = diepte van de borst, z = opgetrokken buik, w = zwaarte van hals en kop
  const BOUW = `uniform vec4 uBw;float bg(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
  vec3 bouw(vec3 p,vec3 n){float a=smoothstep(.012,.045,abs(p.z)),m=uBw.x;vec3 o=vec3(0.);
    float sp=bg(p.xy,vec2(-.195,.345),vec2(.055,.075))*1.25+bg(p.xy,vec2(-.15,.262),vec2(.03,.04))*.75+bg(p.xy,vec2(.105,.345),vec2(.045,.07))*.95+bg(p.xy,vec2(.08,.3),vec2(.03,.035))*.5;
    o+=n*m*sp*a*.0078;o+=n*m*bg(p.xy,vec2(-.07,.46),vec2(.1,.035))*.0045;o+=n*m*.0011*smoothstep(.25,.19,p.y)*smoothstep(.03,.06,p.y);
    o+=n*(uBw.w*.55+m*.45)*.0048*smoothstep(.13,.18,p.x)*smoothstep(.31,.26,p.x)*smoothstep(.4,.46,p.y);
    float los=smoothstep(.255,.3,p.y);
    o.y-=uBw.y*.015*bg(p.xy,vec2(.075,.285),vec2(.085,.055))*los;
    o.y+=uBw.z*.014*bg(p.xy,vec2(-.095,.375),vec2(.06,.045))*smoothstep(.43,.38,p.y)*(1.-a*.4);
    return o;}
  `;
  // lengte van de haren: kort op kop en voeten, langer op hals, broek en staart
  const LIJN = 'float lijn(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);float e=length(q-d*h)/w;return exp(-e*e)*smoothstep(0.,.18,h)*smoothstep(1.,.75,h);}\n';
  const HAAR = `float haarl(vec3 p){float kop=smoothstep(.27,.31,p.x)*smoothstep(.54,.58,p.y);float l=.0019;l+=.0021*smoothstep(-.215,-.25,p.x)*smoothstep(.2,.3,p.y);l+=.0009*smoothstep(.36,.29,p.y)*smoothstep(.05,.02,abs(p.z));l*=1.-.62*kop;l*=mix(.4,1.,smoothstep(.02,.2,p.y));l*=1.-smoothstep(.425,.452,p.x);l*=smoothstep(.013,.02,length((p.xy-vec2(.341,.6394))*vec2(.85,1.3)));return l;}
  `;
  // echt haar: Jeroens vachtbeeld in grijs, van kop naar staart en langs de poten omlaag; tegel van 20 cm
  const HAARTEX = (() => { const t = new THREE.Texture(); t.image = { data: new Uint8Array([128, 128, 128, 255]), width: 1, height: 1 }; t.isDataTexture = true; t.needsUpdate = true; const u = { value: t };
    if (typeof VACHTHAAR !== 'undefined') { const im = new Image(); im.onload = () => { const h = new THREE.Texture(im); h.wrapS = h.wrapT = THREE.RepeatWrapping; h.anisotropy = Math.min(8, Kwaliteit.d.an); h.needsUpdate = true; u.value = h; t.dispose(); }; im.src = VACHTHAAR; } return u; })();
  const VACHTTEX = `uniform sampler2D uPlaat;uniform sampler2D uHaar;float hs(vec2 p){return texture2D(uHaar,p*5.).r;}
  float echt(vec3 r){vec3 n=abs(normalize(cross(dFdx(r),dFdy(r))+1e-12));float zij=smoothstep(.45,.75,n.z);vec3 q=r+.004*vec3(sin(r.y*31.),sin(r.x*23.),sin(r.x*19.));
    float romp=mix(hs(vec2(-q.x,q.z+.31)),hs(vec2(-q.x+.17*step(0.,r.z),q.y)),zij),poot=mix(hs(vec2(-q.y,q.z+.53)),hs(vec2(-q.y+.23*step(0.,r.z),q.x)),zij);
    float om=max(smoothstep(.31,.25,r.y),smoothstep(.75,.95,n.x)*step(r.y,.52));return mix(romp,poot,om)-.5;}
  `;
  const vuilVan = bw => bw ? bw.vuil ||= { value: new THREE.Vector2() } : { value: new THREE.Vector2() }; // x: modder, y: hoe nat
  function vachtMat(vacht, sp, schil, bw, bek, oor) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .26, clearcoatRoughness: .4, sheen: .38, sheenRoughness: .4, sheenColor: new THREE.Color(vacht.basis).lerp(new THREE.Color('#fff'), .45), envMapIntensity: .75 }), git = vacht.naam === 'gitzwart'; if (git) { m.sheen = .12; m.sheenColor.set('#4b525e'); m.clearcoat = .1; m.envMapIntensity = .5; m.specularColor.set('#7f9ccc'); m.specularIntensity = .8; } // gitzwart: geen bruine gloed, wel een koele glans
    m.customProgramCacheKey = () => 'vacht' + (schil ? 's' : ''); m.onBeforeCompile = s => { s.uniforms.uMasker = Kwaliteit.masker; s.fragmentShader = 'uniform float uMasker;\n' + s.fragmentShader;
      Object.assign(s.uniforms, { uVuil: vuilVan(bw), uHaar: HAARTEX, uPlaat: Grond.platen, uBek: bek || { value: 0 }, uBw: { value: bw || new THREE.Vector4() }, uSp: { value: sp || new THREE.Vector4() }, uB: { value: new THREE.Color(vacht.basis) }, uD: { value: new THREE.Color(vacht.donker) }, uWit: { value: vacht.wit }, uStr: { value: +vacht.gestroomd || 0 }, uMas: { value: vacht.masker || 0 }, uZ: { value: vacht.zaad || 0 }, uN: { value: new THREE.Color(vacht.neus || '#0d0b0b') }, uGit: { value: git ? 1 : 0 }, uOor: { value: oor ? 1 + (vacht.oor || 0) : 0 }, uDroog: { value: vacht.droog || (m.userData.pup ? -1 : 0) }, uSnuit: { value: vacht.snuit || 0 }, uLip: { value: vacht.lip || 0 }, uFijn: { value: vacht.fijn || 0 }, uPt: { value: new THREE.Vector4(...(vacht.punt || [0, 0, 0, 0])) }, uBl: { value: vacht.snoet || 0 }, uOg: { value: new THREE.Vector4(...(vacht.og || [0, 0, 0, 0])) } });
      s.vertexShader = 'varying vec3 vR;varying float vK;attribute float schelp;varying float vSch;attribute vec3 rust;uniform float uSnuit,uLip,uFijn;\n' + SPIER + BOUW + (schil ? HAAR + 'attribute float laag;varying float vL;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rust;vSch=schelp;vK=step(.5893+(.45-rust.x)*.115,rust.y);transformed+=normal*spier(rust)+bouw(rust,normal);/* Lotjes snuit is iets steviger (Jeroen, 26-12-2026), het meest bij de bek */transformed-=normal*uFijn*.0011*smoothstep(.34,.4,rust.x)*smoothstep(.55,.57,rust.y);transformed+=normal*uSnuit*(1.-uLip)*.0034*smoothstep(.345,.385,rust.x)*smoothstep(.462,.44,rust.x)*smoothstep(.55,.57,rust.y)*(1.+.35*smoothstep(.6,.585,rust.y));/* en iets langer (Jeroen, 27-12-2026) */transformed.x+=uSnuit*(1.-uLip)*.0085*smoothstep(.365,.445,rust.x)*smoothstep(.5,.52,rust.y);' + (schil ? 'vL=laag;{float hl=haarl(rust);vec3 km=vec3(-1.,mix(-1.3,-.3,smoothstep(.2,.4,rust.y)),0.);km=normalize(km-normal*dot(km,normal)+1e-5);transformed+=normal*hl*(laag*.8+.04)+km*hl*laag*laag*1.5;}' : ''));
      s.fragmentShader = (schil ? 'varying float vL;\n' + HAAR : '') + 'varying float vSch;varying vec3 vR;varying float vK;uniform float uBek;uniform vec4 uBw;uniform vec3 uB,uD;uniform float uWit,uStr,uMas,uZ,uGit,uOor,uDroog,uSnuit,uLip,uBl;uniform vec4 uPt,uOg;uniform vec3 uN;uniform vec2 uVuil;\nfloat bg(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}\n' + LIJN + RUIS + VACHTTEX + s.fragmentShader
        .replace('#include <color_fragment>', `
        vec3 r=vR;float az=abs(r.z);if(uBek>.06&&r.x>.353&&r.y>.55&&(uLip>.5?(vK<.97||r.y<.5893+(.45-r.x)*.115+.0028)&&r.x<.462:vK>.03&&vK<.97))discard;vec3 q=r+uZ*vec3(1.7,.9,1.3);
        vec3 col=uB;
        col=mix(col,uB*1.22+.03,smoothstep(.36,.25,r.y)*.55);           // lichtere buik en poten
        col*=.9+.2*fb(q*9.);
        // natuurlijk verloop: donkerder zadel over de rug, bleke buik, keel, billen en binnenkant van de poten
        float rug=smoothstep(.39,.475,r.y)*smoothstep(-.26,-.12,r.x)*smoothstep(.3,.12,r.x);col*=1.-(.1+.16*vn(vec3(uZ*3.,1.,2.)))*rug*(.6+.8*fb(q*11.));
        float bleek=max(mix(.15,1.,smoothstep(.01,.06,uB.g))*smoothstep(.335,.27,r.y)*smoothstep(.055,.02,az)*smoothstep(.2,.24,r.y),smoothstep(-.225,-.255,r.x)*smoothstep(.2,.3,r.y)*smoothstep(.44,.38,r.y));col=mix(col,col*.55+vec3(.4,.34,.26),bleek*.5);
        col=mix(col,col*vec3(1.1,.97,.86),(fb(q*5.+9.)-.4)*.9);
        // stroming: dunne, gebroken strepen met rafelige randen
        if(uStr>.5){float raf=vn(vec3(r.x*380.,r.y*95.,r.z*320.));vec3 w=vec3(r.x+r.y*.22+(fb(q*9.)-.5)*.055,r.y,r.z);
          float d=fb(q*vec3(8.,5.,7.)+3.);                                     // hier dicht, daar bijna kaal
          float a=vn(vec3(w.x*125.+uZ*7.,w.y*15.,w.z*34.)),b=vn(vec3(w.x*235.+uZ*3.,w.y*30.+5.,w.z*62.)),e=a*.66+b*.34+(raf-.5)*.2;
          float g=mix(.62,.4,smoothstep(.28,.64,d))-(uStr-1.)*.2;float l=smoothstep(g,g+.13,e);l+=.22*smoothstep(.45,.7,d);l*=1.-.72*smoothstep(.3,.37,r.x)*step(.5,r.y);l*=1.-.55*bleek;col=mix(col,mix(uD,uB,.16),clamp(l,0.,1.)*.88);}
        // masker. Vanaf .9 is het een vol masker, zoals bij Lotje op de foto van 1990: zwarte snuit tot voorbij het oog, donkere kaak, keel en oren, en een bleke schedel
        float vol=smoothstep(.85,.95,uMas),mk=0.,bl=0.,dr=max(uDroog*smoothstep(.3,.24,r.x),step(-.5,uDroog)*(.5+.4*clamp(uBw.x,-1.,1.))*smoothstep(.3,.24,r.x)*(1.-uGit)); /* elke volwassen whippet is droog gespierd (Gemini-beelden van Jeroen, 26-12-2026) */col=mix(col,uD,uMas*(1.-vol)*smoothstep(.385,.44,r.x)*smoothstep(.55,.57,r.y));
        if(vol>0.){float rf=(fb(q*55.)-.5)*.014+(vn(vec3(r.x*300.,r.y*420.,r.z*300.))-.5)*.005;
          col=mix(col,col*.5+vec3(.38,.31,.23),vol*mix(.62,.12,uLip)*smoothstep(.262,.3,r.x)*smoothstep(.595,.622,r.y));
          col=mix(col,col*.6+vec3(.3,.235,.17),vol*.5*smoothstep(.3,.2,r.y));
          vec2 ed=r.xy-vec2(.343,.6375);ed*=vec2(ed.x<0.?25.:34.,ed.y>0.?74.:62.);float oo=smoothstep(1.3,.86,length(ed)+rf*16.);
          float sn=smoothstep(.33,.35,r.x+rf*1.3-(r.y-.615)*.42)*smoothstep(.55,.565,r.y);
          float ka=smoothstep(.608,.5955,r.y+rf+(r.x-.34)*.115)*smoothstep(.27,.308,r.x)*smoothstep(.55,.565,r.y);
          vec2 kv=r.xy-vec2(.213,.515);float kd=dot(kv,vec2(.788,-.616)),kl=dot(kv,vec2(.616,.788));float ke=smoothstep(.008,.034,kd+rf)*smoothstep(-.17,.09,kl)*.86*step(.2,r.y);
          float on=uSnuit*smoothstep(1.2,.8,length((r.xy-vec2(.332,.6145))/vec2(.035,.025))+rf*9.); /* bij Lotje zelf is ook het stuk onder en naast het oog zwart, tussen oog en wang (Jeroen, 26-12-2026) */
          mk=vol*min(1.,max(max(max(max(sn,oo),on),max(ka,ke)),min(uOor,1.)*(.72+.5*fb(q*70.))));vec3 kz=uD*(.4+.35*fb(q*30.));
          if(uLip>.5){float hr=(vn(vec3(r.x*150.+r.y*70.,r.y*1250.,az*1250.))-.5)*.0085+rf*.45,md=r.y-(.5893+(.45-r.x)*.115),ach=mix(.3255,.345,smoothstep(.003,-.005,md)); // achterrand: recht omlaag achter het oog, onder de bek begint het zwart pas bij de mondhoek
            float A=smoothstep(ach-.009,ach+.008,r.x+hr),yt=.6445+.0075*smoothstep(.322,.336,r.x)+.0015*smoothstep(.336,.346,r.x)+.03*smoothstep(.345,.357,r.x),Bv=smoothstep(.0045,-.003,r.y-yt+hr*.5);
            float sp0=smoothstep(1.25,.7,length((r.xy-vec2(.3275,.6412))/vec2(.0105,.0046))+hr*30.);
            float od=min(uOor,1.)*mix(.35,1.,smoothstep(.283,.262,r.x+hr))*(.8+.35*fb(q*70.));mk=vol*min(1.,max(max(A*Bv,sp0*.9)*step(uOor,.5),od));
            float gl=smoothstep(.352,.385,r.x)*smoothstep(.456,.43,r.x)*smoothstep(.6,.609,r.y)*smoothstep(.642,.624,r.y);kz=mix(vec3(.0105,.0085,.0082),vec3(.05,.042,.039),gl*(.25+.75*vn(vec3(r.x*90.,r.y*650.,az*650.))));
            kz=mix(kz,uB*vec3(.7,.55,.45),.42*smoothstep(.45,.85,vn(vec3(r.x*170.+r.y*90.,r.y*2300.,az*2300.)))*smoothstep(1.,.2,length((r.xy-vec2(.332,.624))/vec2(.021,.014))));col*=mix(vec3(1.),vec3(1.,.84,.74),vol*smoothstep(.25,.3,r.x)*step(uOor,.5));
            float kl2=smoothstep(.022,.05,kd+hr*.5)*smoothstep(-.2,-.02,kl)*smoothstep(.026,.012,az-hr)*step(.2,r.y)*step(uOor,.5);col=mix(col,vec3(.6,.52,.43)*(.8+.4*fb(q*30.)),vol*kl2*.75*(1.-mk));}
          col=mix(col,kz,mk*.95);float lf=vol*smoothstep(.3,.24,r.x);col*=mix(vec3(1.),vec3(1.,.86,.84),lf*smoothstep(.2,.34,r.y));
          dr=max(dr,lf);
          // kale billen (Jeroen over Lotje, 26-12-2026: "droger gespierd, met kale billen en meer zwart op de snoet"): achterop de dij schijnt de grijsroze huid door, met een losse rand
          {vec2 a=vec2(-.247,.375),d=vec2(.05,-.15);float h=clamp(dot(r.xy-a,d)/dot(d,d),0.,1.);float e=length((r.xy-a-d*h)*vec2(1.,.8))+(fb(q*34.)-.5)*.03+(vn(vec3(r.x*420.,r.y*300.,r.z*400.))-.5)*.008;bl=vol*smoothstep(.052,.02,e)*step(r.x,-.1);col=mix(col,vec3(.3,.19,.155)*(.85+.3*fb(q*60.)),bl*.8);}}
        if(uOor>1.)col=mix(col,uD*(.6+.5*fb(q*40.)),(uOor-1.)*(.55+.5*fb(q*70.)));
        // droge, gespierde bouw: schaduw in de groeven van lende, dij en schouder, licht op de spier ernaast
        if(dr>0.){float gr=lijn(r.xy,vec2(-.05,.434),vec2(-.165,.414),.0105)*.8+lijn(r.xy,vec2(-.075,.418),vec2(-.14,.372),.011)*.75+lijn(r.xy,vec2(-.178,.432),vec2(-.15,.335),.012)+lijn(r.xy,vec2(-.195,.405),vec2(-.152,.285),.0095)*.55+lijn(r.xy,vec2(-.23,.385),vec2(-.18,.265),.009)*.6+lijn(r.xy,vec2(.092,.452),vec2(.148,.362),.011)*.8+lijn(r.xy,vec2(.142,.345),vec2(.092,.285),.0085)*.7+lijn(r.xy,vec2(-.062,.42),vec2(-.03,.33),.011)*.6;
          col*=mix(vec3(1.),mix(vec3(.73),vec3(.74,.66,.6),vol),dr*smoothstep(.02,.038,az)*min(gr,1.)*(1.-.5*bl));}
        if(uGit>.5)col=uB*vec3(.8,.84,.92)*(.85+.3*fb(q*9.));
        // wit: voeten, borst, bles en bij bonte honden grote platen
        float f=fb(q*13.)*.05+(vn(vec3(r.x*260.+r.y*120.,r.y*500.,r.z*400.))-.5)*.006;float wt=0.;
        if(uWit>.05){float so=.03+.24*min(uWit,.55);wt=max(wt,smoothstep(so+f,so-.012+f,r.y));wt=max(wt,smoothstep(.012,-.004,az-.02-f*.6)*smoothstep(.17,.2,r.x)*smoothstep(.55,.45,r.y)*(1.-step(.5,uDroog)));wt=max(wt,smoothstep(.13,.14,-r.x-.18+f)*smoothstep(.15,.13,r.y));}
        if(uWit>.4){float n=fb(q*7.5+vec3(uZ*5.));n+=(vn(vec3(r.x*240.+r.y*110.,r.y*420.,r.z*380.))-.5)*.035;float g=smoothstep(.47,.5,n+(.33-r.y)*.55*uWit+(uWit-.7)*.3);
          // zes op de tien nieuwe bonte honden: grote, ronde platen uit Jeroens patroon (masker-platen), per hond en per kant anders gedraaid en verschoven
          if(uZ>=10.&&fract(uZ*7.3)<.6){float kz=step(0.,r.z),wa=uZ*2.7+kz*1.9;vec2 pu=mat2(cos(wa),sin(wa),-sin(wa),cos(wa))*(r.xy+vec2(0.,az*.8)*smoothstep(.3,.45,r.y)+(fb(q*30.)-.5)*.02+(n-.5)*.03)*(2.1+.5*sin(uZ*3.1))+vec2(uZ*.37,uZ*.61+kz*.43);g=smoothstep(.35,.65,texture2D(uPlaat,pu).r+(.3-r.y)*.8*uWit-(.6-uWit)*.5);}wt=max(wt,g);wt=max(wt,smoothstep(.2,.21,r.x-(r.y-.45)*.35+f*.4)*smoothstep(.585,.56,r.y));wt=max(wt,smoothstep(.007,.003,az-f*.12)*smoothstep(.3,.32,r.x));}
        // eigen aftekening van de bekende tegenstanders (MERK in spel.js)
        if(uPt.x+uPt.y+uPt.z+uPt.w>0.){float ho=r.x>-.05?uPt.y:uPt.z;if(ho>0.)wt=max(wt,smoothstep(ho+f*.4,ho-.012+f*.4,r.y));if(uPt.w>.5)wt=max(wt,smoothstep(.13,.14,-r.x-.18+f)*smoothstep(.15,.13,r.y));
          if(uPt.x>1.5)wt=max(wt,smoothstep(.012,-.004,az-.02-f*.6)*smoothstep(.15,.18,r.x)*smoothstep(.56,.5,r.y));else if(uPt.x>.5)wt=max(wt,smoothstep(1.1,.8,length(vec2((r.y-.37)/.042,az/(.0135-(r.y-.37)*.12)))+(fb(q*38.)-.5)*1.1)*smoothstep(.13,.15,r.x));}
        if(uBl>0.)col=mix(col,vec3(.66,.6,.53)*(.75+.5*fb(q*45.)),uBl*max(smoothstep(.36,.415,r.x+f*.3),.8*smoothstep(.012,.004,az-f*.1)*smoothstep(.3,.33,r.x))*smoothstep(.55,.57,r.y));
        col=mix(col,vec3(.86,.83,.77),wt);
        float haar=vn(vec3(r.x*170.+r.y*60.,r.y*420.,r.z*420.));float ver=length(vViewPosition);float fijn=vn(vec3(r.x*330.+r.y*150.,r.y*1100.-r.x*260.,r.z*1100.));float kaal=smoothstep(.4585,.4605,r.x-(r.y-.6035)*.18)*smoothstep(.589,.592,r.y),hv=echt(r)*(1.-kaal)*(1.-.4*smoothstep(.27,.32,r.x)*smoothstep(.53,.58,r.y));col*=.96+.07*haar+(fijn-.5)*.04*smoothstep(3.2,1.,ver)+hv*1.7;
        // kop: ooglijn, mondlijn, donkere lippen en roze binnenrand; tenen onder aan de poot
        float og=uOg.x>0.?length(mat2(uOg.xy,uOg.zw)*(r.xy-vec2(.3402,.6396))):length((r.xy-mix(vec2(.3415,.6394),vec2(.3392,.6408),uLip))/mix(vec2(.0132,.0098),vec2(.0108,.0074),uLip));mk=max(mk,uLip*smoothstep(1.05,.85,og)*step(.012,az));col=mix(col,vec3(.03,.022,.018),smoothstep(1.,.8,og)*step(.012,az)*.94);
        float mo=abs(r.y-(.5893+(.45-r.x)*.115));if(uLip>0.){float ml=r.y-(.5893+(.45-r.x)*.115+.0035*smoothstep(.385,.35,r.x)),lb=smoothstep(.0145,.004,ml)*smoothstep(-.0005,.0015,ml)*smoothstep(.35,.4,r.x)*smoothstep(.4585,.452,r.x),ob=smoothstep(-.012,-.003,ml)*smoothstep(-.0004,-.0016,ml)*smoothstep(.36,.4,r.x)*smoothstep(.45,.44,r.x);
          col=mix(col,vec3(.2,.175,.16)*(.8+.4*fb(q*60.)),uLip*(lb*.42+ob*.3)*(1.-.75*mk));vec2 sp=vec2((r.x-.4)*210.-floor(ml*260.)*.5,ml*260.);vec2 sf=fract(sp)-.5;float sk=h3(vec3(floor(sp),3.));sf+=(vec2(sk,h3(vec3(floor(sp),7.)))-.5)*.62;sf*=1.+step(.55,sk)*9.;col=mix(col,vec3(.02,.016,.015),uLip*smoothstep(.2,.1,length(sf))*lb*step(.003,ml)*step(.405,r.x)*.75);
          col=mix(col,vec3(.02,.012,.012),uLip*smoothstep(.0019,.0007,abs(ml))*smoothstep(.343,.36,r.x)*step(r.x,.457)*.95);}
        else col=mix(col,vec3(.045,.028,.026),smoothstep(.0015,.0004,mo)*smoothstep(.372,.41,r.x)*step(r.x,.454)*.7);
        col=mix(col,col*.55,smoothstep(.447,.466,r.x)*smoothstep(.55,.57,r.y));
        float ao=smoothstep(-.01,.06,r.y)*.25+.75;ao*=mix(1.,.62,smoothstep(.05,.018,az)*smoothstep(.31,.24,r.y)*step(.03,r.y));col*=ao;
        // neus: nat leer met korrel; nagels; binnenkant van de oren iets roze
        float ns=smoothstep(.4585,.4605,r.x-(r.y-.6035)*.18)*mix(smoothstep(.589,.592,r.y),max(smoothstep(.5945,.5968,r.y+az*.12),smoothstep(.0011,.0004,az)),uLip);col=mix(col,uN*(.75+.5*vn(r*2600.)),ns);
        float ng=(r.x>-.05?smoothstep(.1425,.1445,r.x-step(.0095,abs(az-.046))*-.0065):smoothstep(-.2195,-.2175,r.x-step(.0095,abs(az-.05))*-.0065))*smoothstep(.0115,.0095,r.y);col=mix(col,vec3(.07,.055,.045),ng*.9);
        // natte vacht is donkerder, en modder zit eerst aan de poten en spat dan op buik, borst en broek (wens van Jeroen, 25-12-2026)
        float mod=0.;if(uVuil.x+uVuil.y>.004){float vg=fb(q*15.+4.),vf=fb(q*62.),ho=mix(.03,.27,uVuil.x);mod=smoothstep(ho+.05,ho-.05,r.y+(vg-.5)*.17+(vf-.5)*.05)*min(1.,uVuil.x*4.)*.86;
          float dr1=vn(r*165.+uZ),dr2=vn(r*390.+7.),gr0=.93-.3*uVuil.x+.55*smoothstep(.3,.6,r.y);mod=max(mod,max(smoothstep(gr0,gr0+.05,dr1+.2*(vg-.5)),smoothstep(gr0+.02,gr0+.07,dr2+.2*(vg-.5)))*.85*step(.02,uVuil.x));
          col*=1.-.3*uVuil.y;col=mix(col,vec3(.115,.078,.046)*(.65+.75*vf),mod);}
        ${schil ? `{float hl=haarl(r)*(1.-bl);if(hl<.0003||bl>.35+.4*h3(floor(r*900.)))discard;vec3 hp=r*vec3(820.,1000.,1000.);vec3 id=floor(hp),fc=fract(hp)-.5;float hh=h3(id+3.1);float px=length(fwidth(r))*900.;float rad=.62*(1.-vL*.82);if(vL>.25+.75*hh||length(fc)>mix(rad,.9,smoothstep(.7,1.6,px)*step(vL,.45)))discard;col*=mix(.84,1.05,vL)*(.94+.12*h3(id+9.));}` : ''}
        col=mix(col,mix(col*.45,vec3(.3,.15,.12),.6),clamp(vSch,0.,1.)*.75);diffuseColor.rgb=col;`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.sheenColor*=1.-.9*mk;material.specularColor*=1.-.55*mk;material.clearcoat*=1.-.8*mk;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=1.-uMasker;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.44+.1*haar-hv*.25,.4,ns);roughnessFactor=mix(mix(roughnessFactor,.27,uVuil.y*.7),.62,mod);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float rb=smoothstep(.0,.03,r.x+.055)*smoothstep(.12,.09,r.x)*smoothstep(.27,.31,r.y)*smoothstep(.43,.4,r.y);
        float pp=step(uDroog,-.5),hh=sin((r.x*1.-r.y*.3)*300.)*rb*(.00038-.0003*uBw.x)*(1.-.75*pp)+haar*.00004+hv*.0002;
        // spierlijnen: schouderblad, bovenarm, dijspieren, achillespees en de rand van de ribbenkast
        float az2=smoothstep(.022,.04,abs(r.z)),df=.62+.38*abs(uBw.x)+.35*max(uBw.x,0.);
        float g=lijn(r.xy,vec2(.092,.452),vec2(.148,.362),.0085)*.9+lijn(r.xy,vec2(.142,.345),vec2(.092,.29),.007)+lijn(r.xy,vec2(.06,.35),vec2(.082,.278),.008)*.8
          +lijn(r.xy,vec2(-.195,.405),vec2(-.152,.292),.0095)+lijn(r.xy,vec2(-.232,.385),vec2(-.182,.275),.008)*.85+lijn(r.xy,vec2(-.155,.395),vec2(-.125,.33),.009)*.7
          +lijn(r.xy,vec2(-.23,.205),vec2(-.258,.16),.0045)*.7+lijn(r.xy,vec2(-.062,.425),vec2(-.03,.335),.009)*.6;
        float volw=step(-.5,uDroog),hardb=uMas>.9?1.:volw*clamp(.62+.38*uBw.x,.2,1.);hh+=hardb*az2*(.0095*(bg(r.xy,vec2(-.185,.35),vec2(.03,.05))+.8*bg(r.xy,vec2(-.128,.33),vec2(.022,.05))+.8*bg(r.xy,vec2(-.222,.325),vec2(.018,.05))+.7*bg(r.xy,vec2(-.12,.425),vec2(.05,.018))+.8*bg(r.xy,vec2(.112,.33),vec2(.026,.045))+.7*bg(r.xy,vec2(.108,.405),vec2(.02,.04))+.6*bg(r.xy,vec2(.158,.395),vec2(.018,.045))));g=mix(g,g*1.9+lijn(r.xy,vec2(-.05,.437),vec2(-.165,.418),.0085)*.9+lijn(r.xy,vec2(-.075,.418),vec2(-.14,.375),.008)*.8+lijn(r.xy,vec2(-.095,.43),vec2(-.15,.4),.006)*.6+lijn(r.xy,vec2(-.175,.43),vec2(-.15,.345),.009)*.8+lijn(r.xy,vec2(-.215,.35),vec2(-.165,.235),.007)*.7+lijn(r.xy,vec2(.19,.5),vec2(.13,.44),.012)*.5,hardb);
        hh-=g*az2*df*.0016*(1.-.6*pp);float ad=smoothstep(.62,.7,sin(r.x*95.+sin(r.y*60.+r.x*40.)*1.6+r.y*70.))*smoothstep(.24,.2,r.y)*step(.05,r.y);hh+=ad*.0002;
        vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);vec3 R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1);vec3 gr=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);
        normal=normalize(max(abs(dt),.6*length(cross(sX,sY)))*normal-gr);}`); // ondergrens: waar de huid ver wordt opgerekt klopt de normaal niet meer met het vlak, en ging het haar daar spikkelen
    };
    return m;
  }
  const dekTex = {}, DRINK = [-1.1, .08];
  function dekTextuur(nr, br = 256, eigen) { // br: breedte, voor de brede nummerborden op het starthok. eigen: [stof, strepen], de kleur van de kennel (js/jaardoel.js)
    const id = nr + '-' + br + (eigen || ''); if (dekTex[id]) return dekTex[id];
    const c = document.createElement('canvas'), bord = br > 256, tx = Math.max(1, Kwaliteit.d.tx); c.width = br * tx; c.height = 256 * tx; const g = c.getContext('2d'); g.scale(tx, tx); const D = [['#b5162a', '#f1ece2'], ['#17468f', '#f1ece2'], ['#efece3', '#131214'], ['#17171a', '#f1ece2'], ['#f0ad22', '#1a181a'], ['#f4f1ea', '#c4141f'], ['#7d2a25', '#ead9b2'], ['#eef0ec', '#2f62a0']][nr]; if (eigen) [D[0], D[1]] = nr === 7 ? [D[0], eigen[0]] : eigen;
    g.fillStyle = D[0]; g.fillRect(0, 0, br, 256);
    // dek 6: verticaal zwart-wit gestreept (verteld door Jeroen). De strepen liggen gelijk om het midden, zodat ze over de rug doorlopen
    if (nr === 5) { g.fillStyle = '#17171a'; const s = bord ? br / 17 : 64 / 3; for (let x = br / 2 - s / 2 - 2 * s * Math.ceil(br / 4 / s); x < br; x += 2 * s) g.fillRect(x, 0, s, 256); }
    // 6: een geruite deken en 7: een natte handdoek, voor na de ren bij de auto (js/toneel.js, uitlopen). Daar staat geen nummer op
    if (nr > 5) { const baan = (kl, a, l) => { g.fillStyle = kl; for (const [m, b] of l) { g.globalAlpha = a; g.fillRect(m - b / 2, 0, b, 256); if (nr === 6) g.fillRect(0, m - b / 2, br, b); } g.globalAlpha = 1; }; if (nr === 6) { baan(eigen ? '#101114' : '#1f3a2c', eigen ? .34 : .62, [[32, 40], [160, 40]]); baan(eigen ? '#101114' : '#2b1512', eigen ? .22 : .4, [[96, 26], [224, 26]]); baan(D[1], .8, [[64, 5], [128, 5], [192, 5], [1, 5]]); } else baan(D[1], .85, [[26, 14], [48, 5], [208, 5], [230, 14]]); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Kwaliteit.d.an; t.wrapS = THREE.RepeatWrapping; return dekTex[id] = t; }
    // cijfers van opgenaaide band, zoals op de foto van Ookmeer: de 1 is een rechte streep, de 3 heeft hoeken
    g.strokeStyle = D[1]; g.lineWidth = 17; g.lineJoin = 'miter'; g.lineCap = 'butt'; g.translate(br / 2, bord ? 128 : 130); if (bord) g.scale(1.4, 1.4); g.beginPath();
    [() => { g.moveTo(0, -62); g.lineTo(0, 62); }, () => { g.moveTo(-31, -26); g.bezierCurveTo(-30, -66, 33, -66, 31, -24); g.bezierCurveTo(30, 0, -12, 22, -30, 51); g.lineTo(38, 51); }, () => { g.moveTo(-33, -34); g.lineTo(-18, -51); g.lineTo(16, -51); g.lineTo(30, -36); g.lineTo(30, -16); g.lineTo(14, -2); g.lineTo(-8, -2); g.moveTo(14, -2); g.lineTo(32, 14); g.lineTo(32, 36); g.lineTo(16, 51); g.lineTo(-18, 51); g.lineTo(-34, 34); }, () => { g.moveTo(-10, -62); g.lineTo(-32, 20); g.lineTo(40, 20); g.moveTo(17, -22); g.lineTo(17, 62); }, () => { g.moveTo(32, -51); g.lineTo(-24, -51); g.lineTo(-28, -8); g.bezierCurveTo(-6, -22, 34, -18, 33, 16); g.bezierCurveTo(32, 58, -20, 62, -34, 36); }, () => { g.moveTo(24, -56); g.bezierCurveTo(-14, -50, -32, -14, -31, 18); g.bezierCurveTo(-30, 62, 32, 62, 32, 20); g.bezierCurveTo(32, -18, -26, -16, -30, 16); }][nr](); if (nr === 5) { g.strokeStyle = D[0]; g.lineWidth = 34; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = D[1]; g.lineWidth = 17; } g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Kwaliteit.d.an; t.wrapS = THREE.RepeatWrapping; return dekTex[id] = t;
  }
  // De stof ligt los op de rug en wappert mee (wens van Jeroen, 25-12-2026; op zijn foto's zie je plooien bij het elastiek en een losse zoom).
  // uWap: tijd, hoe hard het waait (0..1), op en neer door de galop (-1..1), eigen toeval. Alles gaat van het lijf af, dus de stof zakt niet in de vacht.
  const STOF = `uniform vec4 uWap;attribute float hang,lint;\n#ifdef DUW\nuniform highp sampler2D uDuw;uniform vec4 uDij;vec4 duw(float kant){float f=clamp(((kant<0.?uDij.x:uDij.y)-uDij.z)/uDij.w,0.,8.999),k=floor(f);int r=textureSize(uDuw,0).y/10,x=gl_VertexID%1024,y=gl_VertexID/1024;return mix(texelFetch(uDuw,ivec2(x,y+int(k)*r),0),texelFetch(uDuw,ivec2(x,y+(int(k)+1)*r),0),f-k);}\n#endif
  float trekt(vec3 p){float bx=p.x+.022+(p.y-.32)*.4,cx=p.x-.172,cy=p.y-.338;return (1.-.82*exp(-bx*bx/.0011)*smoothstep(.4,.325,p.y))*(1.-.75*exp(-(cx*cx+cy*cy)/.001));} // bij het elastiek zit de stof strak
  float plooi=0.;
  float los(vec3 p,float kant){
    float t=smoothstep(.47,.34,p.y),a=smoothstep(.03,-.105,p.x),v=smoothstep(.08,.17,p.x),e=trekt(p),s=uWap.y*.3,T=uWap.x,k=uWap.w*6.28+kant*1.7; // .3: hij wappert maar een klein beetje (wens van Jeroen, 25-12-2026)
    float d=.001+e*(t*.004+a*(.002+.005*t)+v*.003*t);
    vec2 q=p.xy-vec2(-.022,.312),r=p.xy-vec2(.17,.334);float lq=length(q),lr=length(r); // plooien waaieren uit vanaf het elastiek
    float p1=.5+.5*sin(atan(q.x,q.y)*7.+k+s*sin(T*9.)),w1=t*smoothstep(.016,.066,lq)*smoothstep(.17,.06,lq),p2=.5+.5*sin(atan(r.x,r.y)*8.+k*2.+s*sin(T*7.+1.)),w2=t*smoothstep(.012,.05,lr)*smoothstep(.14,.05,lr);
    d+=w1*.0062*p1+w2*.0055*p2;
    d+=s*.004*a+uWap.y*(1.-t)*(.0035*smoothstep(.16,.02,p.x)+.0065*smoothstep(.05,.105,p.x)); // de wind komt er van voren onder en bolt hem op, ook waar de schoft in de galop omhoog komt
    float g=.5+.5*sin(p.x*62.+p.y*16.+T*41.+k),h=.5+.5*sin(p.x*37.-p.y*48.+T*27.+k*1.7),w3=.0025+.026*a*(.3+.7*t)+.0125*t,gh=.62*g+.38*h;
    d+=s*e*w3*gh;plooi=1.-w1*(1.-p1)*.7-w2*(1.-p2)*.6-s*e*w3*45.*(1.-gh);
    return d+s*t*(.0055*e+.016*a)*(.5+.5*uWap.z);} // komt de achterpoot naar voren, dan duwt de dij de zoom omhoog
  `;
  // de zoom langs de hele rand: b = hoe breed de omgevouwen stof is, n = waar de naad zit. Dek 4 heeft een witte bies, zoals op de foto van Ookmeer; de andere dekken een zoom in hun eigen kleur
  const ZOOM = { b: '.0115', n: '.0092' };
  function dekMat(nr, bw, wap, duw, eigen) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: .62, side: THREE.DoubleSide, sheen: .3, sheenRoughness: .5, envMapIntensity: .7 });
    m.onBeforeCompile = s => { s.uniforms.uMasker = Kwaliteit.masker; s.fragmentShader = 'uniform float uMasker;\n' + s.fragmentShader;
      if (duw) { s.uniforms.uDuw = { value: duw.t }; s.uniforms.uDij = duw.u; } s.uniforms.uT = { value: dekTextuur(nr, 256, eigen) }; s.uniforms.uBand = { value: new THREE.Color(nr === 4 ? '#1c1a1b' : '#dcdad2') }; s.uniforms.uZoom = { value: new THREE.Color(['#d98590', '#8fb0dc', '#a9a69c', '#f1ece2', '#8a5a08', '#8d8b86', eigen ? eigen[1] : '#d9c294', '#c9cfcc'][nr]) }; s.uniforms.uBies = { value: nr === 3 ? 1 : 0 }; s.uniforms.uBw = { value: bw || new THREE.Vector4() }; s.uniforms.uWap = wap || { value: new THREE.Vector4() }; s.uniforms.uVuil = vuilVan(bw);
      s.vertexShader = (duw ? '#define DUW\n' : '') + 'varying vec3 vR;varying vec2 vPl;attribute vec3 rust;\n' + BOUW + STOF + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float kant=rust.z<0.?-1.:1.,vrij=1.-lint,l0=los(rust,kant)*vrij;vPl=vec2(plooi,lint);vec3 nD=normal;\n#ifdef DUW\nvec4 dw=duw(kant);if(lint<.5)nD=dw.yzw;\n#endif\n
        if(lint<.5){vec3 n=normalize(nD),u=normalize(cross(vec3(0.,1.,.01),n)),w=cross(n,u);const float E=.004;objectNormal=normalize(n-u*(los(rust+u*E,kant)-l0)/E-w*(los(rust+w*E,kant)-l0)/E);} // de helling van de stof geeft licht en schaduw in de plooien`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rust;transformed+=bouw(rust,normal)+(normalize(normal)+uWap.y*vec3(-.25,.6*smoothstep(.45,.33,rust.y),0.))*l0;transformed.z-=kant*hang*(1.-trekt(rust))*vrij;\n#ifdef DUW\ntransformed.z+=kant*dw.x*vrij;\n#endif\n');
      s.fragmentShader = 'varying vec3 vR;varying vec2 vPl;uniform sampler2D uT;uniform vec3 uBand,uZoom;uniform float uBies;uniform vec2 uVuil;float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+1.),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', `
        // vorm van de foto: van de schoft tot voorbij de ribben, schuine voorkant, vrijwel rechte zoom met een ronde hoek achter, en elastiek onder de buik en voor de borst
        float ha=clamp((-.026-vR.x)/.078,0.,1.),ond=.318+.016*smoothstep(.0,.16,vR.x)+.092*(1.-sqrt(max(0.,1.-ha*ha))),voor=.126+(.47-vR.y)*.34;vec3 dc;
        float helt=ha>0.?.092*ha/sqrt(max(.02,1.-ha*ha))/.078:0.,zd=min((vR.y-ond)/sqrt(1.+helt*helt),min(vR.x+.104,(voor-vR.x)*.947)),zf=smoothstep(.0075,.0025,fwidth(zd)); /* zd = afstand tot de rand van het dek; van veraf vervagen naad en geul */
        if(vPl.y>.5)dc=uBand*(.86+.14*sin(vR.x*2400.));else{
        vec2 uv=vec2((vR.x+.115)/.24,(vR.y-.27)/.2);uv=(uv-vec2(.5,.63))*vec2(1.,.84)+.5;if(vR.z<0.)uv.x=1.-uv.x;
        dc=texture2D(uT,vec2(uv.x,clamp(uv.y,.01,.99))).rgb;
        float fz=max(fwidth(zd),.0003),in1=smoothstep(${ZOOM.b}+fz,${ZOOM.b}-fz,zd);
        dc=mix(dc,mix(dc*.8,uZoom,uBies),in1);dc*=1.-.42*smoothstep(.0016+fz,.0002,abs(zd-${ZOOM.b}-.0008)); // net naast de zoom ligt een schaduwrandje
        float lp=abs(vR.y-ond)<.02&&vR.x>-.09?vR.x:abs(voor-vR.x)<.014||vR.x<-.09?length(vec2(vR.y,vR.z)):vR.x,st=smoothstep(.0011+fz*.5,.0004,abs(zd-${ZOOM.n}))*smoothstep(.2,.3,abs(fract(lp*165.)-.5)*1.25);
        dc=mix(dc,mix(uZoom,uZoom*.72,uBies),st*zf*.6); // de steken
        dc*=mix(vec3(.6,.63,.7),vec3(1.),clamp(vPl.x,0.,1.));if(!gl_FrontFacing)dc*=.6;}
        float wf=sin(vR.x*2600.)*sin(vR.y*2600.);dc*=.97+.05*wf;if(uVuil.x+uVuil.y>.004){vec2 vp=vR.xy+vec2(vR.z*.6,vR.z);float kl=vz(vp*24.),gv=.99-.27*uVuil.x+.5*smoothstep(.34,.5,vR.y);dc*=1.-.24*uVuil.y;dc=mix(dc,vec3(.13,.09,.055)*(.7+.6*kl),max(smoothstep(gv,gv+.05,vz(vp*150.)+.3*(kl-.5)),smoothstep(gv+.02,gv+.07,vz(vp*330.+9.)+.3*(kl-.5)))*.85*step(.02,uVuil.x));}diffuseColor.rgb=dc;`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=1.-uMasker;')
        // de omgevouwen rand is dikker en rond, met een geul waar de naad de stof aantrekt
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(vPl.y<.5&&zf>.02){float hz=.0011*(smoothstep(-.0005,.0022,zd)-smoothstep(${ZOOM.b}-.0012,${ZOOM.b}+.0016,zd)-.55*smoothstep(.0016,.0002,abs(zd-${ZOOM.n})));
        vec3 pz=-vViewPosition,vx=dFdx(pz),vy=dFdy(pz),r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1)*faceDirection;vec3 gr=sign(dt)*(dFdx(hz)*r1+dFdy(hz)*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gr*1.6),zf));}`);
    };
    m.customProgramCacheKey = () => 'dek' + (duw ? 1 : 0); return m;
  }

  /* ---------- gedeelde vormen ---------- */
  // honden krijgen alpha 0: daaraan herkent de nabewerking ze, zodat ze scherp blijven
  const maskeer = m => { const eigen = Object.hasOwn(m, 'onBeforeCompile'), oud = m.onBeforeCompile, sl = eigen ? m.customProgramCacheKey() : ''; m.onBeforeCompile = s => { if (eigen) oud(s); s.uniforms.uMasker = Kwaliteit.masker; s.fragmentShader = 'uniform float uMasker;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=1.-uMasker;'); }; m.customProgramCacheKey = () => 'hondmasker' + sl; return m; };
  const opHuid = (m, bw, naam, fr) => { m.onBeforeCompile = s => { s.uniforms.uBw = { value: bw || new THREE.Vector4() }; s.vertexShader = 'varying vec3 vR;attribute vec3 rust,huidn;\n' + BOUW + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rust;transformed+=bouw(rust,huidn);'); s.fragmentShader = 'varying vec3 vR;\n' + s.fragmentShader.replace('#include <color_fragment>', fr); }; m.customProgramCacheKey = () => naam; return maskeer(m); };
  // leer met een naad langs beide randen
  const bandMat = (kleur, bw) => opHuid(new THREE.MeshPhysicalMaterial({ color: kleur, roughness: .55, clearcoat: .25, clearcoatRoughness: .4 }), bw, 'riem', `vec2 rq=vR.xy-vec2(${RIEM.x},${RIEM.y});float rs=dot(rq,vec2(${RIEM.dx},${RIEM.dy}))/${RIEM.w},ra=atan(vR.z,dot(rq,vec2(${RIEM.dy},-${RIEM.dx})));
        diffuseColor.rgb*=1.-.38*smoothstep(.84,1.,abs(rs));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+.3,smoothstep(.075,.03,abs(abs(rs)-.74))*smoothstep(.3,.42,abs(fract(ra*13.)-.5)*1.4)*smoothstep(1.6,.5,fwidth(rs)*9.)*.75);`);
  const ringMat = bw => opHuid(new THREE.MeshStandardMaterial({ color: '#d8d8d4', metalness: .9, roughness: .25 }), bw, 'riemring', '');
  function oogMat(ai) { // donkerbruine iris met pupil; de oogbol kijkt schuin naar voren
    const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .08, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 });
    m.onBeforeCompile = s => { s.uniforms.uMasker = Kwaliteit.masker; s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=normalize(position);');
      s.fragmentShader = 'uniform float uMasker;varying vec3 vO;\n' + RUIS + s.fragmentShader.replace('#include <color_fragment>', `float a=acos(clamp(dot(normalize(vO),normalize(vec3(.5,.05,.86))),-1.,1.))${ai ? '*.8' : ''};float st=vn(normalize(vO)*38.);vec3 ir=mix(vec3(.12,.045,.014),vec3(.04,.015,.006),smoothstep(.3,.78,a))*(.7+.6*st);
        vec3 oc=mix(vec3(.004),ir,smoothstep(.46,.54,a));oc=mix(oc,vec3(.01,.006,.005),smoothstep(.76,.86,a));oc=mix(oc,vec3(${ai ? '.03,.018,.014' : '.13,.085,.07'}),smoothstep(1.02,1.16,a));diffuseColor.rgb=oc;`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=1.-uMasker;'); };
    m.customProgramCacheKey = () => 'oog' + (ai ? 1 : 0); return m;
  }
  let bekM = null, bekG = null; // gedeeld door alle honden
  const bekMat = () => bekM = bekM || { rood: new THREE.MeshStandardMaterial({ color: '#5b1a1c', roughness: .45, side: THREE.DoubleSide }), tong: new THREE.MeshStandardMaterial({ color: '#c9606a', roughness: .35 }), tand: new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .3 }) };
  function bekVorm() {
    if (bekG) return bekG; const lijn = x => .5893 + (.45 - x) * .115, ei = (x, y, a, b, c, rot) => { const g = new THREE.SphereGeometry(1, 20, 12); g.scale(a, b, c); g.rotateZ(rot); g.translate(x, y, 0); return g; }, tand = (x, z, l, op) => { const g = new THREE.ConeGeometry(l * .27, l, 7); if (!op) g.rotateX(Math.PI); g.translate(x, lijn(x) + (op ? 1 : -1) * l * .42, z); return g; }, br = x => .0125 - (x - .36) * .058;
    const rij = op => { const l = []; for (const z of [-1, 1]) { l.push(tand(op ? .437 : .431, z * .0066, op ? .0088 : .0105, op)); for (let i = 0; i < 6; i++) { const x = .418 - i * .0095; l.push(tand(x, z * br(x) * .94, .0042 + (i > 2 ? .001 : 0), op)); } for (const q of [.0012, .0036]) l.push(tand(op ? .444 : .447, z * q, .0034, op)); } return voegSamen(l); };
    return bekG = { boven: ei(.394, .5995, .055, .0045, .0118, -.115), onder: ei(.388, .5935, .054, .0042, .0098, -.115), tong: ei(.4, .5985, .044, .0032, .0078, -.03), tandB: rij(0), tandO: rij(1) };
  }
  const bekGA = new Map(), bekAi = () => { let g = bekGA.get(KP); if (!g) { const b = bekVorm(); g = {}; for (const k in b) g[k] = opSnuit(b[k].clone()); g.kaak = kaakHuid(); bekGA.set(KP, g); } return g; };
  const G = {};
  // elke vorm onthoudt zijn rusthouding (rust): daar rekenen vacht, spieren en dek mee
  function inVorm(g, M, rond) {
    const p = g.attributes.position, n = g.attributes.normal, R = p.array.slice(), e = .002; g.setAttribute('rust', new THREE.BufferAttribute(new Float32Array(R), 3));
    for (let i = 0; i < p.count; i++) { const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2], o = trekVorm(M, x, y, z), a = trekVorm(M, x + e, y, z), b = trekVorm(M, x, y + e, z), c = trekVorm(M, x, y, z + e), k = q => [(q[0] - o[0]) / e, (q[1] - o[1]) / e, (q[2] - o[2]) / e], A = k(a), B = k(b), C = k(c), kr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], BC = kr(B, C), CA = kr(C, A), AB = kr(A, B), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), N = [0, 1, 2].map(q => BC[q] * nx + CA[q] * ny + AB[q] * nz), l = Math.hypot(...N) || 1;
      p.setXYZ(i, ...o); n.setXYZ(i, N[0] / l, N[1] / l, N[2] / l); }
    return g;
  }
  const oorKleur = g => { if (AI && KP.schuif) { const r = g.attributes.rust; for (let i = 0; i < r.count; i++) r.setX(i, r.getX(i) - KP.schuif); } return g; }; // het hangoor van een pup is groter: zo valt een donker oor er helemaal in
  const opKop = (g, M) => { const [hx, hy] = [M.hals[0], M.hals[1] + M.poot]; g.setAttribute('rust', g.attributes.position.clone()); g.translate(hx, hy, 0); return g; };
  /* ---------- een tv: de vacht als plaatje ----------
     De vacht wordt voor elk beeldpunt uitgerekend: strepen, vlekken, haren, spieren. In een ren was dat op een tv de helft van al het tekenwerk, terwijl een hond daar zo'n 60 beeldpunten hoog is.
     Daarom tekent het spel de vacht één keer, plat van opzij, in een plaatje (links, rechts en de oren). Zolang de hond klein in beeld is, krijgt een grovere vorm dat plaatje. Modder en regen komen er los overheen */
  const PLB = 512, PLH = 256, PLV = [[0, .42], [.42, .84], [.84, 1]], verGeo = (ras, g) => g.ver ||= (() => { pak(ras); AI = isAi(ras); zetLijf(AI ? ras : 'ai'); try { PR = delen(ras); const h = bouwHuid(.025, .0105); return inVorm(h, RAS[ras]); } finally { AI = false; } })();
  const randen = g => g.userData.rand ||= (() => { const b = new THREE.Box3().setFromBufferAttribute(g.attributes.rust), m = .012; return [b.min.x - m, b.min.y - m, 1 / (b.max.x - b.min.x + 2 * m), 1 / (b.max.y - b.min.y + 2 * m), Math.max(Math.abs(b.min.z), Math.abs(b.max.z)) + .01]; })();
  let bakS = null; function bakVacht(R, h) {
    const o = h.o, g = vormen(h.ras), rt = new THREE.WebGLRenderTarget(PLB, PLH, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }), nul = { value: 0 };
    if (!bakS) { const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); bakS = { s: new THREE.Scene(), c: new THREE.Camera(), rt: new THREE.WebGLRenderTarget(PLB, PLH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), vol: new THREE.Mesh(d, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, k: { value: new THREE.Color() } }, vertexShader: 'void main(){gl_Position=vec4(position,1.);}',
      // wat leeg bleef krijgt de kleur van het dichtstbijzijnde stuk vacht, anders krijgt de hond een rand
      fragmentShader: 'uniform sampler2D t;uniform vec3 k;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1;vec4 c=texelFetch(t,p,0);for(int i=1;i<=18&&c.a<.5;i++)for(int j=0;j<16&&c.a<.5;j++){float a=float(j)*.3927;c=texelFetch(t,clamp(p+ivec2(round(vec2(cos(a),sin(a))*float(i))),ivec2(0),m),0);}gl_FragColor=c.a<.5?vec4(k,1.):c;}' })) }; bakS.vol.frustumCulled = false; }
    const teken = (geo, oor, kant, vak) => { const m = vachtMat(o.vacht, new THREE.Vector4(), 0, h.bw.clone(), nul, oor), was = m.onBeforeCompile, [x, y, bx, by, dz] = randen(geo), [u0, u1] = PLV[vak];
      m.side = THREE.DoubleSide; m.customProgramCacheKey = () => 'vachtbak' + (oor ? 'o' : ''); m.onBeforeCompile = (s, r) => { was(s, r); s.uniforms.uMasker = nul; s.uniforms.uVuil = { value: new THREE.Vector2() }; s.uniforms.uVl = { value: new THREE.Vector4(x, y, bx, by) }; s.uniforms.uDoel = { value: new THREE.Vector4(u0, u1 - u0, kant, 1 / dz) };
        s.vertexShader = 'uniform vec4 uVl,uDoel;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec2 pl=(rust.xy-uVl.xy)*uVl.zw;gl_Position=vec4((uDoel.x+pl.x*uDoel.y)*2.-1.,pl.y*2.-1.,-rust.z*uDoel.z*uDoel.w*.9,1.);');
        const f = s.fragmentShader, i = f.indexOf('diffuseColor.rgb=col;'); s.fragmentShader = 'uniform vec4 uDoel;\n' + f.slice(0, i).replace(/#include <(lights_pars_begin|envmap_physical_pars_fragment|cube_uv_reflection_fragment|bsdfs|iridescence_fragment|lights_physical_pars_fragment|transmission_pars_fragment|shadowmap_pars_fragment|bumpmap_pars_fragment|normalmap_pars_fragment|fog_pars_fragment)>/g, '') + (oor ? '' : 'if(vR.z*uDoel.z<-.012)discard;') + 'gl_FragColor=vec4(sqrt(clamp(col,0.,1.)),1.);}'; };
      const q = new THREE.Mesh(geo, m); q.frustumCulled = false; bakS.s.add(q); R.render(bakS.s, bakS.c); bakS.s.remove(q); m.dispose(); };
    const was = R.getRenderTarget(), auto = R.autoClear, kl = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), sch = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(bakS.rt); R.setClearColor(0, 0); R.clear(); R.autoClear = false;
    const ver = verGeo(h.ras, g); teken(ver, 0, -1, 0); R.clearDepth(); teken(ver, 0, 1, 1); R.clearDepth(); teken(g.oren, 1, 1, 2);
    const u = bakS.vol.material.uniforms, b = new THREE.Color(o.vacht.basis); u.t.value = bakS.rt.texture; u.k.value.setRGB(Math.sqrt(b.r), Math.sqrt(b.g), Math.sqrt(b.b)); R.setRenderTarget(rt); bakS.s.add(bakS.vol); R.render(bakS.s, bakS.c); bakS.s.remove(bakS.vol);
    R.setRenderTarget(was); R.setClearColor(kl, al); R.autoClear = auto; R.shadowMap.autoUpdate = sch; return rt;
  }
  // de eenvoudige vacht voor in de verte. uLod: hoe ver de hond weg is, zodat het plaatje niet flikkert
  function verMat(t, h, geo, oor) {
    const [x, y, bx, by] = randen(geo), m = new THREE.MeshStandardMaterial({ roughness: .5, envMapIntensity: .8 }); m.customProgramCacheKey = () => 'vachtver' + (oor ? 'o' : '');
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { uVp: { value: t }, uVl: { value: new THREE.Vector4(x, y, bx, by) }, uLod: h.verLod, uVuil: vuilVan(h.bw), uBw: { value: h.bw } });
      s.vertexShader = 'varying vec3 vR;attribute vec3 rust;\n' + BOUW + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=rust;' + (oor ? '' : 'transformed+=bouw(rust,normal);'));
      s.fragmentShader = 'varying vec3 vR;uniform sampler2D uVp,uRuis;uniform vec4 uVl;uniform float uLod;uniform vec2 uVuil;\n' + s.fragmentShader.replace('#include <color_fragment>', `{vec2 p=clamp((vR.xy-uVl.xy)*uVl.zw,0.,1.);p.x=${oor ? `${PLV[2][0]}+p.x*.16` : 'p.x*.42+.42*step(0.,vR.z)'};vec3 c=textureLod(uVp,p,uLod).rgb;c*=c;
        if(uVuil.x+uVuil.y>.004){float vg=texture2D(uRuis,vR.xy*.5+.13).r,ho=mix(.03,.27,uVuil.x);c*=1.-.3*uVuil.y;c=mix(c,vec3(.115,.078,.046),smoothstep(ho+.05,ho-.05,vR.y+(vg-.5)*.3)*min(1.,uVuil.x*4.)*.86);}diffuseColor.rgb=c;}`); };
    return m;
  }

  // de huid van een ras in stukjes klaarzetten, zodat het beginscherm niet stilstaat terwijl de 3D-vormen binnenkomen (js/later.js). vormen() neemt hem daarna over
  const KLAAR = {};
  function* vormStap(ras = 'whippet') {
    const q = Kwaliteit.d, sl = [ras, q.hond, q.fijn].join(), s = huidStap(q.hond, q.fijn); let pr = null, r; if (KLAAR[sl]) return;
    for (; ;) { if (G[ras]) return; const o = PR, a = AI; AI = isAi(ras); zetLijf(AI ? ras : 'ai'); VAK = q.hond > .014 ? VAKG : VAKF; PR = pr ||= delen(ras); try { r = s.next(); } finally { PR = o; AI = a; } if (r.done) break; yield; }
    KLAAR[sl] = r.value;
  }
  function vormen(ras = 'whippet') {
    if (G[ras]) return G[ras]; const M = RAS[ras], q = Kwaliteit.d; AI = isAi(ras); zetLijf(AI ? ras : 'ai'); try { PR = delen(ras); const sl = [ras, q.hond, q.fijn].join(), huid = KLAAR[sl] || bouwHuid(q.hond, q.fijn); delete KLAAR[sl]; const dek = inVorm(bouwDek(q.hond < .006), M); inVorm(huid, M); let schil = null;
    if (q.schil) { const b = inVorm(bouwHuid(q.schilnet, .0034), M); schil = new THREE.InstancedBufferGeometry(); for (const k in b.attributes) schil.setAttribute(k, b.attributes[k]); schil.setIndex(b.index); schil.setAttribute('laag', new THREE.InstancedBufferAttribute(new Float32Array([...Array(q.schil)].map((_, i) => (i + 1) / q.schil)), 1)); schil.instanceCount = q.schil; }
    const [band, ring] = bouwBand(M, q.fijn ? 72 : 44), tvOor = g => q.zuinig ? grover(g, q.zuinig > 1 ? .009 : .006) : g; return G[ras] = { huid, schil, dek, band, ring, korf: opKop(AI ? korfAi() : korf(), M), korfdik: opKop(AI ? korfAi(2.1) : korf(2.1), M), oren: tvOor(oorKleur(opKop(AI ? schelp(voegSamen([oorKop(1), oorKop(-1)])) : voegSamen([oor(1), oor(-1)]), M))), oog: new THREE.SphereGeometry(.0107, ...(q.zuinig ? [12, 9] : [32, 24])) }; } finally { AI = false; }
  }

  /* De dij duwt de stof van het dek opzij. Eenmaal per ras: de huid door de galop buigen, per stand van de dij opmeten hoe ver hij buiten het dek komt,
     en dat over de stof uitvloeien tot een ronde plooi. De tabel (duw, normaal) gaat als textuur naar het dek; per beeld telt alleen de hoek van elke dij. */
  const DUW = {}, DK = 10, duwWeg = () => { for (const r in DUW) { DUW[r].t.dispose(); delete DUW[r]; } };
  function duwTabel(ras) {
    if (DUW[ras]) return DUW[ras]; const g = vormen(ras), d = new Hond({ vacht: { basis: '#888', donker: '#444', wit: 0 }, ras }), D = g.dek, dp = D.attributes.position.array, dr = D.attributes.rust.array, hang = D.attributes.hang.array, lint = D.attributes.lint.array, dsi = D.attributes.skinIndex.array, dsw = D.attributes.skinWeight.array, n = dp.length / 3;
    const H = g.huid, hp = H.attributes.position.array, hr = H.attributes.rust.array, hsi = H.attributes.skinIndex.array, hsw = H.attributes.skinWeight.array, ix = H.index.array, bones = d.huid.skeleton.bones, inv = d.huid.skeleton.boneInverses;
    const bij = new Int32Array(hr.length / 3).fill(-1), hv = []; const inVak = i => hr[i * 3 + 2] > .004 && hr[i * 3] > -.26 && hr[i * 3] < .12 && hr[i * 3 + 1] > .2 && hr[i * 3 + 1] < .5; const tri = []; for (let i = 0; i < ix.length; i += 3) if (inVak(ix[i]) && inVak(ix[i + 1]) && inVak(ix[i + 2])) for (let k = 0; k < 3; k++) { const v = ix[i + k]; if (bij[v] < 0) { bij[v] = hv.length; hv.push(v); } tri.push(bij[v]); }
    const rechts = []; for (let i = 0; i < n; i++) if (dr[i * 3 + 2] >= 0 && lint[i] < .5) rechts.push(i);
    const F = 36, fasen = [], hoek = []; d.t = 0; const E = new THREE.Matrix4(), M = bones.map(() => new Float32Array(16)), C = .003, X0 = -.42, Y0 = .12, NX = 220, NY = 150, Z = new Float32Array(NX * NY), hq = new Float32Array(hv.length * 3), oy = d.groep.position;
    const trekt = (x, y) => { const bx = x + .022 + (y - .32) * .4, cx = x - .172, cy = y - .338; return (1 - .82 * Math.exp(-bx * bx / .0011) * zacht(y, .4, .325, 1)) * (1 - .75 * Math.exp(-(cx * cx + cy * cy) / .001)); };
    const buig = (p, si, sw, v, uit) => { let x = 0, y = 0, z = 0; const a = p[v * 3], b = p[v * 3 + 1], c = p[v * 3 + 2]; for (let k = 0; k < 4; k++) { const w = sw[v * 4 + k]; if (!w) continue; const m = M[si[v * 4 + k]]; x += w * (m[0] * a + m[4] * b + m[8] * c + m[12]); y += w * (m[1] * a + m[5] * b + m[9] * c + m[13]); z += w * (m[2] * a + m[6] * b + m[10] * c + m[14]); } uit[0] = x; uit[1] = y; uit[2] = z; }, u = [0, 0, 0];
    for (let f = 0; f < F; f++) {
      d.fase = f / F; d.t = 0; d.galop(0, 15); d.groep.updateMatrixWorld(true); bones.forEach((b, i) => { E.multiplyMatrices(b.matrixWorld, inv[i]); M[i].set(E.elements); });
      hv.forEach((v, i) => { buig(hp, hsi, hsw, v, u); hq.set(u, i * 3); }); Z.fill(0);
      for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ax = (hq[a] - X0) / C, ay = (hq[a + 1] - Y0) / C, bx = (hq[b] - X0) / C, by = (hq[b + 1] - Y0) / C, cx = (hq[c] - X0) / C, cy = (hq[c + 1] - Y0) / C, S = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(S) < 1e-6) continue;
        const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), j1 = Math.min(NY - 1, Math.floor(Math.max(ay, by, cy)));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = ((bx - i) * (cy - j) - (cx - i) * (by - j)) / S, q = ((cx - i) * (ay - j) - (ax - i) * (cy - j)) / S, r = 1 - p - q; if (p < -.001 || q < -.001 || r < -.001) continue; const z = p * hq[a + 2] + q * hq[b + 2] + r * hq[c + 2], o = j * NX + i; if (z > Z[o]) Z[o] = z; } }
      const nood = new Float32Array(n); for (const v of rechts) { buig(dp, dsi, dsw, v, u); const x = dr[v * 3], y = dr[v * 3 + 1], z = u[2] - hang[v] * (1 - trekt(x, y)), i = Math.round((u[0] - X0) / C), j = Math.round((u[1] - Y0) / C); if (i < 2 || j < 2 || i > NX - 3 || j > NY - 3) continue; let m = 0; for (const o of [0, 2, -2, 2 * NX, -2 * NX, NX + 1, NX - 1, 1 - NX, -1 - NX]) m = Math.max(m, Z[j * NX + i + o]); if (m > .012) nood[v] = Math.min(.05, Math.max(0, m + .0055 - z)); }
      fasen.push(nood); hoek.push(d.B.dijR.rotation.z);
    }
    const lo = Math.min(...hoek), hi = Math.max(...hoek), st = (hi - lo) / (DK - 1), buur = Array.from({ length: n }, () => new Set()), di = D.index.array, plek = {}; for (let i = 0; i < n; i++) if (lint[i] > .5) buur[i] = null; for (let i = 0; i < di.length; i += 3) for (let e = 0; e < 3; e++) { const a = di[i + e], b = di[i + (e + 1) % 3]; if (buur[a] && buur[b]) { buur[a].add(b); buur[b].add(a); } }
    const nb = buur.map(b => b ? [...b] : null), spiegel = new Map(); rechts.forEach(v => plek[dr[v * 3].toFixed(5) + dr[v * 3 + 1].toFixed(5) + dr[v * 3 + 2].toFixed(4)] = v); const over = []; for (let i = 0; i < n; i++) if (lint[i] < .5 && dr[i * 3 + 2] < 0) { const v = plek[dr[i * 3].toFixed(5) + dr[i * 3 + 1].toFixed(5) + (-dr[i * 3 + 2]).toFixed(4)]; if (v != null) over.push(i, v); }
    const W = 1024, R = Math.ceil(n / W), T = new Float32Array(W * R * DK * 4), G2 = D.clone(), P2 = G2.attributes.position, top = [];
    for (let k = 0; k < DK; k++) { const mid = lo + st * k, no = new Float32Array(n); hoek.forEach((h, f) => { if (Math.abs(h - mid) <= st * 1.001) for (const v of rechts) no[v] = Math.max(no[v], fasen[f][v]); }); for (let i = 0; i < over.length; i += 2) no[over[i]] = no[over[i + 1]];
      let p = no.slice(); for (let r = 0; r < 14; r++) { const q = p.slice(); for (let v = 0; v < n; v++) if (nb[v] && nb[v].length) { let s = 0; for (const b of nb[v]) s += p[b]; q[v] = Math.max(no[v], .985 * s / nb[v].length); } p = q; }
      for (let r = 0; r < 2; r++) { const q = p.slice(); for (let v = 0; v < n; v++) if (nb[v] && nb[v].length) { let s = p[v] * 2; for (const b of nb[v]) s += p[b]; q[v] = s / (nb[v].length + 2); } p = q; } // nog even glad: geen scherpe rand waar de dij begint
      { const { o, rand } = D.userData.rand; rand.forEach((v, k) => { p[o + k] = p[v]; }); } for (let v = 0; v < n; v++) P2.setZ(v, dp[v * 3 + 2] + (dr[v * 3 + 2] < 0 ? -1 : 1) * p[v]); G2.computeVertexNormals(); const N2 = G2.attributes.normal, N1 = D.attributes.normal; for (let v = 0; v < n; v++) { const o = (k * R * W + v) * 4, g0 = Math.min(1, p[v] / .002); T[o] = p[v]; T[o + 1] = lerp(N1.getX(v), N2.getX(v), g0); T[o + 2] = lerp(N1.getY(v), N2.getY(v), g0); T[o + 3] = lerp(N1.getZ(v), N2.getZ(v), g0); } top.push(+Math.max(...p).toFixed(4)); }
    G2.dispose(); d.weg?.(); const t = new THREE.DataTexture(T, W, R * DK, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return DUW[ras] = { t, lo, st, R, top };
  }
  /* ---------- een hond ---------- */
  const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  let SCH = {}; const scharnier = p => { if (p) { SCH = p; delete SK.ai; duwWeg(); } pak('ai'); return Object.fromEntries(Object.entries(J).map(([k, v]) => [k, [v.x, v.y]])); };
  function skelet(ras) { const M = RAS[ras], q = {}; for (const k in J0) { const [x, y] = trekVorm(M, J0[k].x, J0[k].y, 0); q[k] = V(x, y); } if (isAi(ras)) for (const k in SCH) { let [x, y] = SCH[k]; if (ras !== 'ai') { const [X, Y] = SCH[k]; for (let i = 0; i < 12; i++) { const u = trekVorm(RAS.ai, x, y, 0); x += X - u[0]; y += Y - u[1]; } [x, y] = trekVorm(M, x, y, 0); } q[k] = V(x, y); } return { J: q, M,
    LV: [len(q.schouder, q.elleboog), len(q.elleboog, q.pols), len(q.pols, q.voorvoet)], LA: [len(q.hip, q.knie), len(q.knie, q.hak), len(q.hak, q.achtervoet)],
    RV: [ang(q.schouder, q.elleboog), ang(q.elleboog, q.pols), ang(q.pols, q.voorvoet)], RA: [ang(q.hip, q.knie), ang(q.knie, q.hak), ang(q.hak, q.achtervoet)] }; }
  // het skelet van de hond die nu aan de beurt is
  let J, LV, LA, RV, RA; const SK = {}, pak = ras => { KP = kopVan(isAi(ras) ? ras : 'ai'); ({ J, LV, LA, RV, RA } = SK[ras] ||= skelet(ras)); };
  const wrap = a => { while (a > Math.PI) a -= 6.28318531; while (a < -Math.PI) a += 6.28318531; return a; };

  /* Banen van de voeten ten opzichte van schouder of heup: [fase, x, y, hoek middenvoet]. Fase 0 = de voet raakt de grond, hij staat tot .15.
     De fases van het voorbeeldblad van Jeroen (26-12-2026; plaatje 4 vond Jeroen ongelukkig, die fase volgt uit 3 en 5) vallen in de sprong op: afzet .15, gestrekt zweven .31, voorpoten landen .46, steun op de voorpoten .58, laatste voorpoot .68, opgevouwen zweven .84 */
  const BV = [[0, .28, -.33, -.95], [.04, .15, -.322, -1.14], [.075, .02, -.324, -1.35], [.15, -.26, -.3, -2.0], [.24, -.34, -.19, -2.8], [.34, -.31, -.135, -3.1], [.46, -.16, -.125, -3.15], [.58, .02, -.13, -2.7], [.7, .17, -.12, -1.75], [.8, .27, -.125, -1.0], [.9, .35, -.165, -.5]];
  const BA = [[0, .27, -.35, -1.0], [.075, -.03, -.365, -1.35], [.15, -.33, -.325, -2.2], [.22, -.4, -.245, -2.45], [.32, -.43, -.2, -2.5], [.42, -.4, -.185, -2.5], [.5, -.27, -.235, -2.35], [.58, -.09, -.275, -1.85], [.68, .14, -.255, -1.15], [.78, .31, -.205, -.55], [.87, .38, -.19, -.4], [.94, .36, -.27, -.7]];
  // de rug: [fase, strek (1 gestrekt, -1 bol), kanteling van het lijf (boven 0 staat de voorhand hoger), 0]
  const RUG = [[0, -.4, .02, 0], [.09, .3, .05, 0], [.18, .85, .1, 0], [.31, 1, .09, 0], [.45, .75, .025, 0], [.58, -.25, -.035, 0], [.68, -.75, -.06, 0], [.8, -1, -.03, 0], [.91, -.85, .01, 0]];
  /* Galop in gewrichtshoeken: [fase, bovenste bot, onderste bot, middenvoet] in graden, 0 = vooruit, -90 = recht omlaag, -180 = achteruit. Fase 0 = de voet raakt de grond.
     Zwaaifase naar Jeroens galopblad; steun achter naar metingen bij renhazewinden (Williams e.a. 2009: hak 140 -> 105 -> 155, knie 130 -> 110). */
  const RUGA = [[0, -.4, .005, 0], [.09, .3, .025, 0], [.18, .85, .04, 0], [.31, 1, .015, 0], [.45, .75, -.01, 0], [.58, -.25, -.018, 0], [.68, -.75, -.03, 0], [.8, -1, -.03, 0], [.91, -.85, -.01, 0]];
  const HA = [[0, -30, -80, -42], [.045, -46, -114, -46], [.085, -66, -138, -88], [.125, -109, -150, -124], [.18, -139, -164, -148], [.255, -154, -172, -166], [.33, -147, -184, -171], [.415, -118, -205, -158], [.5, -79, -194, -102], [.59, -37, -165, -50], [.68, 7, -124, -8], [.8, 12, -91, 1], [.9, -3, -62, -10], [.95, -21, -68, -27]];
  const HV = [[0, -81, -61, -57], [0.055, -112, -72, -60], [0.1, -128, -104, -76], [0.135, -143, -124, -112], [0.2, -153, -142, -166], [0.29, -159, -149, -214], [0.38, -151, -118, -216], [0.47, -128, -54, -190], [0.565, -94, -8, -130], [0.66, -65, 2, -66], [0.76, -51, 2, -26], [0.86, -48, -13, -12], [0.95, -64, -43, -35]];
  const SB = [[0, 17, 0.003, 0.002], [0.1, -6, -0.003, 0], [0.2, -22, -0.009, 0], [0.3, -25, -0.009, 0], [0.43, -10, 0, 0], [0.55, 18.5, 0.016, 0.006], [0.66, 37, 0.029, 0.013], [0.77, 41, 0.031, 0.014], [0.88, 35, 0.02, 0.009]]; // schouderblad: [fase, draaiing in graden (vooruit is boven 0), schuiven naar voren en naar beneden langs de borstkas in meters]. Een hond heeft geen sleutelbeen: in de strekfase schuift het blad mee naar voren
  const zmax = (a, b, k) => { const h = k > 1e-5 ? Math.max(k - Math.abs(a - b), 0) / k : 0; return Math.max(a, b) + h * h * k * .25; }; // vloeiend naar de grond
  /* Stap en draf van de nieuwe hond. v en a: [fase, hoek van de middenvoet, draaiing van schouderblad of dij-uitslag, vouwen] in graden, 0 = vooruit, -90 = recht omlaag. De voet staat van fase 0 tot D.
     De hiel komt aan het eind van de steun los, daarna vouwt de poot en zwaait hij naar voren. Volgorde van de stap: linksachter, linksvoor, rechtsachter, rechtsvoor. */
  const STAP = { D: .62, wijd: .25, fr: v => .98 + .52 * v, na: [['L', 0, 0], ['L', 1, .8], ['R', 0, .5], ['R', 1, .3]], hv: .06, ha: .045, laag: .013, dein: .006, zwaai: .05,
    v: [[0, -72, 13, 0], [.2, -78, 5, 0], [.4, -90, -4, 0], [.54, -106, -10, 0], [.62, -124, -12, 0], [.7, -148, -9, 0], [.78, -152, -1, 0], [.87, -112, 8, 0], [.95, -76, 13, 0]],
    a: [[0, -64, 0, 0], [.2, -70, 0, 0], [.4, -82, 0, 0], [.54, -98, 0, 0], [.62, -114, 0, 0], [.71, -132, 0, 0], [.8, -122, 0, 0], [.9, -84, 0, 0], [.96, -66, 0, 0]] };
  const DRAF = { D: .37, wijd: .31, fr: v => 1.62 + .25 * v, na: [['L', 1, 0], ['R', 0, .02], ['R', 1, .5], ['L', 0, .52]], hv: .115, ha: .09, laag: .012, dein: 0, zwaai: .035,
    v: [[0, -62, 19, 0], [.1, -70, 11, 0], [.2, -84, 0, 0], [.3, -104, -11, 0], [.37, -126, -16, 0], [.46, -176, -15, 0], [.56, -206, -7, 0], [.67, -190, 5, 0], [.78, -128, 16, 0], [.88, -74, 22, 0], [.95, -58, 21, 0]],
    a: [[0, -54, 0, 0], [.1, -60, 0, 0], [.2, -76, 0, 0], [.3, -98, 0, 0], [.37, -116, 0, 0], [.47, -142, 0, 0], [.58, -148, 0, 0], [.7, -118, 0, 0], [.82, -72, 0, 0], [.92, -48, 0, 0]] };
  const RAD = Math.PI / 180, steun = (p, uit) => { p -= Math.floor(p); return p > .5 ? zacht(p, .95, 1) : 1 - zacht(p, uit, uit + .035); };
  function baan(B, f) {
    f = ((f % 1) + 1) % 1; const n = B.length; let i = n - 1; for (let k = 0; k < n; k++) if (B[k][0] <= f) i = k;
    const g = k => { const q = ((k % n) + n) % n; return [B[q][0] + Math.floor(k / n), B[q][1], B[q][2], B[q][3]]; };
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), t = (f - p1[0]) / (p2[0] - p1[0]);
    return [1, 2, 3].map(c => { const h = p2[0] - p1[0], m1 = (p2[c] - p0[c]) / (p2[0] - p0[0]) * h, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2; });
  }
  let ZIK = false; // zacht uitstrekken: een poot die bijna recht is, schiet niet ineens recht
  let AIH = false; // de heup van ras 'ai' mag verder buigen
  function ik(sx, sy, tx, ty, a, b, richting) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); d = clamp(d, Math.abs(a - b) + .012, a + b - .0025); if (ZIK) { const k = .035 * (a + b), m = a + b - .0025 - k, D = Math.hypot(dx, dy); if (D > m) d = m + k * (1 - Math.exp((m - D) / k)); }
    const t = Math.atan2(dy, dx), q = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), a1 = t + q * richting;
    const ak = richting > 0 && a1 > (AIH ? .22 : .1) ? (AIH ? .22 : .1) : a1, kx = sx + Math.cos(ak) * a, ky = sy + Math.sin(ak) * a; return [ak, Math.atan2(sy + Math.sin(t) * d - ky, sx + Math.cos(t) * d - kx)];
  }

  class Hond {
    constructor(o) {
      const ras = this.ras = o.grof || isAi(o.ras) ? o.ras : !o.ras || o.ras === 'whippet' ? pupRas(o.pup || 0) : 'aig', g = vormen(ras); pak(ras); if (isAi(ras)) o = { ...o, vacht: { lip: 1, fijn: o.teef || 0, og: ras in PUPS ? oogRand(KP) : 0, ...o.vacht } }; this.o = o; this.fase = Math.random(); this.t = Math.random() * 9; this.groep = new THREE.Group(); this.kiep = new THREE.Group(); this.groep.add(this.kiep);
      const bones = BONES.map(n => { const b = new THREE.Bone(); b.name = n; return b; }), B = Object.fromEntries(bones.map(b => [b.name, b])); this.B = B;
      const wp = { root: J.lende, bekken: J.lende, borst: J.lende, nek: J.nek, kop: J.kop, st1: J.staart, kaak: (q => V(q[0] + RAS[ras].hals[0], q[1] + RAS[ras].hals[1] + RAS[ras].poot))(isAi(ras) ? snuitVorm(.332, .604, 0) : [.326, .604]), ...Object.fromEntries([['st2', -.305, .33], ['st3', -.325, .245], ['st4', -.318, .165]].map(([n, x, y]) => { const u = trekVorm(RAS[ras], x, y, 0); return [n, V(u[0], u[1])]; })) }, ou = { bekken: 'root', borst: 'root', nek: 'borst', kop: 'nek', kaak: 'kop', st1: 'bekken', st2: 'st1', st3: 'st2', st4: 'st3' };
      for (const s of ['L', 'R']) { const z = s === 'L' ? -1 : 1, q = (p, d) => V(p.x, p.y, z * d); wp['schouder' + s] = q(J.schoft, ZV); wp['boven' + s] = q(J.schouder, ZV); wp['onder' + s] = q(J.elleboog, ZV); wp['pols' + s] = q(J.pols, ZV); wp['dij' + s] = q(J.hip, ZA); wp['scheen' + s] = q(J.knie, ZA); wp['hak' + s] = q(J.hak, ZA); wp['teen' + s] = q(J.teen, ZV); wp['teena' + s] = q(J.teena, ZA); Object.assign(ou, { ['teen' + s]: 'pols' + s, ['teena' + s]: 'hak' + s, ['schouder' + s]: 'borst', ['boven' + s]: 'schouder' + s, ['onder' + s]: 'boven' + s, ['pols' + s]: 'onder' + s, ['dij' + s]: 'bekken', ['scheen' + s]: 'dij' + s, ['hak' + s]: 'scheen' + s }); }
      this.wp = wp;
      for (const n of BONES) { const p = wp[n], q = ou[n] ? wp[ou[n]] : V(0, 0); B[n].position.set(p.x - q.x, p.y - q.y, (p.z || 0) - (q.z || 0)); if (ou[n]) B[ou[n]].add(B[n]); }
      this.kiep.add(B.root); this.kiep.updateMatrixWorld(true);
      this.wap = { value: new THREE.Vector4(Math.random() * 20, 0, 0, Math.random()) }; const sk = new THREE.Skeleton(bones), sp = this.sp = new THREE.Vector4(), bw = this.bw = new THREE.Vector4(...(o.bouw || [0, 0, 0, 0])), bekU = this.bekU = { value: 0 }, mat = vachtMat(o.vacht, sp, 0, bw, bekU); this.mat = mat; mat.userData.pup = o.pup;
      const mk = (geo, m) => { const s = new THREE.SkinnedMesh(geo, m); s.bind(sk, new THREE.Matrix4()); s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; if (Kwaliteit.d.zuinig) { s.frustumCulled = true; s.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, 0), 1.3); } this.kiep.add(s); return s; };
      this.huid = mk(g.huid, mat); if (g.schil) { this.schil = mk(g.schil, vachtMat(o.vacht, sp, 1, bw, bekU)); this.schil.castShadow = false; this.schil.visible = false; }
      if (o.dek != null) { const dt = isAi(ras) ? duwTabel(ras) : null, du = dt && { value: new THREE.Vector4(0, 0, dt.lo, dt.st) }; this.dek = mk(g.dek, dekMat(o.dek, bw, this.wap, dt && { t: dt.t, u: du }, o.dekkleur)); if (dt) this.dek.onBeforeRender = () => { du.value.x = B.dijL.rotation.z; du.value.y = B.dijR.rotation.z; }; }
      const aanKop = (geo, m, x = 0, y = 0, z = 0) => { const s = new THREE.Mesh(geo, m); s.position.set(x - J.kop.x, y - J.kop.y, z); s.castShadow = true; B.kop.add(s); return s; };
      this.oren = aanKop(g.oren, vachtMat(o.vacht, sp, 0, bw, bekU, 1)); const oog = oogMat(isAi(ras)); for (const z of [-1, 1]) { const oa = isAi(ras) ? snuitVorm(.34, .6394, KP.oog[0]) : [.3373, .639, .0212], or = KP.or; if (isAi(ras)) oa[2] -= (or - .001) / RAS[ras].kop[2];
        const e = aanKop(g.oog, oog, oa[0] + RAS[ras].hals[0], oa[1] + RAS[ras].hals[1] + RAS[ras].poot, z * oa[2]); if (isAi(ras)) e.scale.set(or / .0107 / RAS[ras].kop[0], or / .0107 / RAS[ras].kop[1], z * or / .0107 / RAS[ras].kop[2]); else e.scale.z = z; e.castShadow = false; }
      { // binnenkant van de bek: gehemelte, keel, tanden en tong. Alleen te zien als de bek open is
        const hx = RAS[ras].hals[0], hy = RAS[ras].hals[1] + RAS[ras].poot, m = bekMat(), b = isAi(ras) ? bekAi() : bekVorm(), aan = (geo, mt, bot) => { const s = new THREE.Mesh(geo, mt), j = bot === 'kop' ? J.kop : wp.kaak; s.position.set(hx - j.x, hy - j.y, 0); s.visible = false; B[bot].add(s); return s; };
        this.bekDelen = [aan(b.boven, m.rood, 'kop'), aan(b.tandB, m.tand, 'kop'), aan(b.onder, m.rood, 'kaak'), aan(b.tandO, m.tand, 'kaak'), aan(b.tong, m.tong, 'kaak')]; if (isAi(ras)) this.bekDelen.push(aan(b.kaak, vachtMat(o.vacht, sp, 0, bw), 'kaak')); }
      if (o.korf) this.korfM = aanKop(o.korfkleur ? g.korfdik : g.korf, maskeer(new THREE.MeshStandardMaterial(o.korfkleur ? { color: o.korfkleur, roughness: .42, metalness: .1 } /* gelakt */ : { color: '#e9e7e0', roughness: .35, metalness: .55 })));
      if (o.halsband) { mk(g.band, bandMat(o.halsband, bw)); mk(g.ring, ringMat(bw)); }
      const S = o.schaal || 1; this.S = S; this.groep.scale.set(S, S, S * (1 + .055 * bw.x)); this.kopMaat(1 + .022 * bw.w);
      if (o.pup) this.maakPup(o.pup);
      this.kijk = 0; this.kijkDoel = 0; this.stand(0);
    }
    kopMaat(k) { const q = RAS[this.ras].kop, t = isAi(this.ras) ? this.o.teef || 0 : 0; this.B.kop.scale.set(q[0] * k * (1 - .012 * t), q[1] * k * (1 - .055 * t), q[2] * k * (1 - .06 * t)); }
    maakPup(p) { // p 0..1: hoe jong
      const B = this.B; if (this.ras in PUPS) { this.bw.multiplyScalar(1 - .6 * p); this.pup = p; return; } if (isAi(this.ras)) { this.pup = p; return; } // de vorm zit al in het model; een pup heeft nog weinig spieren
      this.kopMaat(1 + .42 * p); B.nek.scale.setScalar(1 + .05 * p); for (const s of 'LR') { for (const b of ['boven', 'dij']) B[b + s].scale.set(1, 1 - .0 * p, 1); for (const b of ['pols', 'hak']) B[b + s].scale.setScalar(1 + .3 * p); } this.pup = p;
    }
    // hoeveel beeldpunten een meter hond krijgt: van dichtbij komen de losse haren erbij
    // het dek: hoe harder de hond loopt, hoe meer het wappert
    waai(dt, doel, op = 0) { const u = this.wap.value; u.y = lerp(u.y, doel, Math.min(1, dt * 5)); u.x = (u.x + dt * (.12 + .88 * u.y)) % 6283; u.z = op; }
    vachtDetail(px, R) { if (this.schil) this.schil.visible = px > 620; if (R && Kwaliteit.d.zuinig) this.inVerte(px, R); }
    // op een tv: geeft true als er net een plaatje gemaakt is, dan is dit beeld vol genoeg
    inVerte(px, R) {
      const klein = px < [0, 290, 450, 800][Kwaliteit.d.zuinig] * (this.opAf ? 1.14 : 1) && !this.o.pup && !(this.bekU.value > .06 && px > 150); if (klein && !this.verDeel) { if (bakVacht.nu === R.info.render.frame) return; bakVacht.nu = R.info.render.frame; const g = vormen(this.ras), vg = verGeo(this.ras, g); this.verLod = { value: 0 }; const rt = bakVacht(R, this); bakVacht.nu = R.info.render.frame; const v = new THREE.SkinnedMesh(vg, verMat(rt.texture, this, vg)); v.bind(this.huid.skeleton, this.huid.bindMatrix); v.boundingSphere = this.huid.boundingSphere; v.castShadow = v.receiveShadow = true; this.kiep.add(v); const o = new THREE.Mesh(this.oren.geometry, verMat(rt.texture, this, g.oren, 1)); o.castShadow = true; this.oren.add(o); this.verDeel = { rt, v, o, oogjes: this.B.kop.children.filter(q => q.geometry === g.oog) }; v.material.addEventListener('dispose', () => rt.dispose()); }
      if (!this.verDeel) return; const d = this.verDeel; if (klein) this.verLod.value = Math.max(0, Math.log2(PLB * .42 * randen(d.v.geometry)[2] / px) - .35); if (this.opAf !== klein) { this.opAf = klein; d.v.visible = klein; this.huid.visible = !klein; d.o.visible = klein; this.oren.material.visible = !klein; } for (const q of d.oogjes) q.visible = !klein || px > 170;
    }
    zet(n, a) { this.B[n].rotation.z = a; }
    // D = absolute draaiing van elk bot; de lokale draaiing is het verschil met de ouder
    // tn = draaiing van de tenen ten opzichte van de middenvoet
    poot(s, voor, tx, ty, pa, ouder, mix, tn = 0) {
      const B = this.B, L = voor ? LV : LA, R = voor ? RV : RA, n = voor ? ['boven', 'onder', 'pols'] : ['dij', 'scheen', 'hak'], sj = voor ? J.schouder : J.hip;
      // enkel uit voet en middenvoethoek
      const ex = tx - Math.cos(pa) * L[2], ey = ty - Math.sin(pa) * L[2]; const [a1, a2] = ik(0, 0, ex, ey, L[0], L[1], voor ? -1 : 1);
      const d1 = wrap(a1 - R[0]) * mix, d2 = wrap(a2 - R[1]) * mix, d3 = wrap(pa - R[2]) * mix;
      B[n[0] + s].rotation.z = d1 - ouder; B[n[1] + s].rotation.z = wrap(d2 - d1); B[n[2] + s].rotation.z = wrap(d3 - d2); B[(voor ? 'teen' : 'teena') + s].rotation.z = tn;
    }
    // start = 1 vlak na het openen van het hok: laag en met volle uitslag afzetten, korte snelle sprongen. Zakt naar 0 op kruissnelheid
    // rem = 0..1 bij het afremmen in het zand: korte sprongen met de poten ver naar voren en de achterhand laag. Een poot die draagt, blijft op zijn plek staan
    // tempo (Jeroen, 30-12-2026: "nu lijken ze te langzaam te lopen"): echte Greyhounds maken 3,3 tot 3,5 sprongen per seconde (Hudson 2012, Hayati 2019), whippets op een wedstrijdvideo 4,4 vlak na de start en 3,4 tot 3,7 aan het eind. Whippets in het spel: 3,7 op volle snelheid (Jeroen, 1-1-2027; was 3,9). Verandert alleen de beweging, niet de snelheid
    galop(dt, v, helling = 0, start = 0, rem = 0) {
      pak(this.ras); AIH = isAi(this.ras);
      const amp = Math.max(clamp(v / 10, 0, 1), start, rem * .72), gr = this.ras === 'aig' || this.ras === 'greyhound', fr = lerp(tempo(v, this.ras), 3.2, rem), ax = lerp(amp * (gr ? lerp(clamp(.62 + .38 * v / 16, 0, 1), 1, this.samen || 0) /* anders glijden de achtervoeten bij het optrekken naar achteren */ : 1), clamp(v / this.S / (3.7 * fr), 0, 1), rem); this.fase = (this.fase + (this.df ?? dt * Math.max(fr, lerp(fr, gr ? 3.7 : 4.4, start)))) % 1; this.df = null; this.t += dt; const f = this.fase, T = 6.28318531; this.waai(dt, clamp(v / 13, 0, 1), Math.cos(T * (f - .75)));
      const rug = baan(isAi(this.ras) ? RUGA : RUG, f), strek = rug[0] * amp, B = this.B; // +1 gestrekt, -1 gebogen
      const bo = .02 + strek * (strek > 0 ? .015 : .22) - .03 * amp + .05 * Math.sin(T * (f - .1)) * amp;
      B.root.position.y = J.lende.y - .066 * amp + .022 * amp * Math.cos(T * 2 * (f - .33)) + (strek < 0 ? -strek * .045 : 0) - .04 * start - .045 * rem - .1 * (this.duik || 0); /* duik = 0..1: plat onder de opengaande klep door */ B.root.rotation.z = rug[1] * amp * (1 - .5 * (this.duik || 0)) - .07 * start + .12 * rem;
      const rz = B.root.rotation.z; B.bekken.rotation.z = (isAi(this.ras) ? .1 - strek * (strek < 0 ? .52 : .2) : .16 - strek * (strek < 0 ? .46 : .12)) * amp + .16 * rem; B.borst.rotation.z = bo - .02;
      const bz = rz + B.borst.rotation.z, hz = rz + B.bekken.rotation.z;
      if (isAi(this.ras)) return this.galopHoek(f, amp, ax, start, rem, helling, strek);
      const lg = (this.o.laag || 0) * amp * (1 - rem); B.nek.rotation.z = (-.58 - .2 * strek) * amp * (1 - .6 * rem) - bz * .85 + .05 * strek - .1 * start - .13 * lg - .3 * (this.duik || 0); const nz = bz + B.nek.rotation.z; B.kop.rotation.z = -nz - .07 * amp + .04 * strek - .17 * lg; B.kop.rotation.y = this.kijk * .5; B.nek.rotation.y = this.kijk * .4;
      const ry = B.root.position.y, zak = (p, q, a) => (p.x - q.x) * Math.sin(a) + (p.y - q.y) * Math.cos(a), lager = J.hip.y - ry - zak(J.hip, J.lende, hz);
      const F = this.links ? { voorL: f - .45, voorR: f - .55, achterL: f - .07, achterR: f } : { voorL: f - .55, voorR: f - .45, achterL: f, achterR: f - .07 }; // links: na een galopwissel leidt het andere voorbeen
      for (const s of 'LR') {
        const q = baan(BV, F['voor' + s]), sw = clamp(q[0], -.3, .33) * .95 * ax + .08 * rem, sc = bz * .5 + sw * .66; B['schouder' + s].rotation.z = sc - bz;
        const lagerV = J.schouder.y - ry - zak(J.schoft, J.lende, bz) - zak(J.schouder, J.schoft, sc);
        this.poot(s, true, lerp(J.voorvoet.x - J.schouder.x, q[0], ax) + .1 * rem, lerp(J.voorvoet.y - J.schouder.y, q[1] - RAS[this.ras].poot, amp) + lagerV, lerp(RV[2], q[2], amp), sc, 1);
        const a = baan(BA, F['achter' + s]); this.poot(s, false, lerp(J.achtervoet.x - J.hip.x, a[0], ax) + .13 * rem, lerp(J.achtervoet.y - J.hip.y, a[1] - RAS[this.ras].poot, amp) + lager, lerp(RA[2], a[2], amp), hz, 1);
      }
      this.orenPlat(.9 * amp); const st = (-.92 + .18 * Math.sin(T * (f - .1)) + .52 * zacht(strek, .25, 1)) * amp; /* in de strekfase liggen de achterpoten in lijn met het lijf: de staart zweeft er dan boven */ this.zet('st1', st - hz * .6); this.zet('st2', -.18 * amp + .16 * Math.sin(T * (f - .22)) * amp); this.zet('st3', -.26 * amp + .2 * Math.sin(T * (f - .34)) * amp); this.zet('st4', -.95 * amp + .22 * Math.sin(T * (f - .46)) * amp);
      this.kiep.rotation.x = helling; const af = (g, u) => Math.pow(Math.max(0, Math.cos(T * (g - u))), 2) * amp; this.sp.set(af(F.voorL, .1), af(F.voorR, .1), af(F.achterL, .08), af(F.achterR, .08));
    }
    galopHoek(f, amp, ax, start, rem, helling, strek) {
      const hs = Math.sin(helling), hc = Math.cos(helling), vloer = (g, z) => (g + z * hs) / hc; /* in de bocht hangt de hond scheef, de voeten blijven op de grond */ ZIK = true; const B = this.B, T = 6.28318531, X = Hond3D.X || {}, rz = B.root.rotation.z; B.root.position.y = J.lende.y - (X.laag ?? .024) * amp + (X.bob ?? .009) * amp * Math.cos(T * 2 * (f - .33)) + (strek < 0 ? -strek * (X.bol ?? .02) : 0) - .04 * start - .045 * rem - .1 * (this.duik || 0) + .06 * (this.hup || 0) * Math.pow(Math.sin(Math.PI * clamp((f - .12) / .4, 0, 1)), 2);
      const bz = rz + B.borst.rotation.z, hz = rz + B.bekken.rotation.z, lg = (this.o.laag || 0) * amp * (1 - rem);
      B.nek.rotation.z = (-.6 - .32 * strek) * amp * (1 - .6 * rem) - bz * .85 + .05 * strek - .1 * start - .13 * lg - .3 * (this.duik || 0) + .22 * (this.hup || 0); const nz = bz + B.nek.rotation.z; B.kop.rotation.z = -nz - .15 * amp - .09 * strek * amp - .17 * lg; B.kop.rotation.y = this.kijk * .5; B.nek.rotation.y = this.kijk * .4;
      const ry = B.root.position.y, zak = (p, q, a) => (p.x - q.x) * Math.sin(a) + (p.y - q.y) * Math.cos(a), lager = J.hip.y - ry - zak(J.hip, J.lende, hz);
      const sa = this.samen || 0, na = .07 * (1 - .9 * sa), nv = .1 * (1 - .5 * sa), F = this.links ? { voorL: f - .45, voorR: f - .45 - nv, achterL: f - na, achterR: f } : { voorL: f - .45 - nv, voorR: f - .45, achterL: f, achterR: f - na }; // samen = 1: uit het hok zetten beide achterpoten tegelijk af
      const voet = (tab, p, L, R) => { const q = baan(tab, p), a = [0, 1, 2].map(i => lerp(R[i], q[i] * RAD, ax)); return [Math.cos(a[0]) * L[0] + Math.cos(a[1]) * L[1] + Math.cos(a[2]) * L[2], Math.sin(a[0]) * L[0] + Math.sin(a[1]) * L[1] + Math.sin(a[2]) * L[2], a[2]]; };
      for (const s of 'LR') { const zij = s === 'L' ? 1 : -1;
        { const p = F['voor' + s], [x, y, m] = voet(HV, p, LV, RV), st = steun(p, .13), bl = baan(SB, p), sc = bz * .4 + bl[0] * RAD * ax + .05 * rem, gx = bl[1] * ax, gy = -bl[2] * ax, b0 = B['schouder' + s]; b0.rotation.z = sc - bz; b0.position.x = J.schoft.x - J.lende.x + gx; b0.position.y = J.schoft.y - J.lende.y + gy; b0.position.z = -zij * (ZV + 0 * Math.max(0, gx));
          const grond = vloer(J.voorvoet.y, -zij * ZV) - ry - zak(J.schoft, J.lende, bz) - zak(J.schouder, J.schoft, sc) - gx * Math.sin(bz) - gy * Math.cos(bz), Y = zmax(lerp(y, grond, st), grond + .004 * (1 - st), .03 * (1 - st));
          this.poot(s, true, x + .1 * rem, Y, m, sc, 1, lerp(-.25 * amp, -(m - RV[2]), st)); }
        { const p = F['achter' + s], [x, y, m] = voet(HA, p, LA, RA), st = steun(p, .12), grond = vloer(J.achtervoet.y, -zij * ZA) - J.hip.y + lager, Y = zmax(lerp(y, grond, st), grond + .004 * (1 - st), .03 * (1 - st));
          this.poot(s, false, x + .13 * rem, Y, m, hz, 1, lerp(-.2 * amp, -(m - RA[2]), st)); const w = p - Math.floor(p); B['dij' + s].rotation.x = zij * .11 * amp * zacht(w, .55, .8) * 1 + zij * .11 * amp * (w < .5 ? 1 - zacht(w, .02, .12) : 0); }
      }
      ZIK = false; this.kiep.rotation.x = helling; this.vrij();
      this.orenPlat(.9 * amp); const st = -.92 * amp + .18 * Math.sin(T * (f - .1)) * amp; this.zet('st1', st - hz * .6); this.zet('st2', -.18 * amp + .16 * Math.sin(T * (f - .22)) * amp); this.zet('st3', -.26 * amp + .2 * Math.sin(T * (f - .34)) * amp); this.zet('st4', -.95 * amp + .22 * Math.sin(T * (f - .46)) * amp);
      this.kiep.rotation.x = helling; const af = (g, u) => Math.pow(Math.max(0, Math.cos(T * (g - u))), 2) * amp; this.sp.set(af(F.voorL, .1), af(F.voorR, .1), af(F.achterL, .08), af(F.achterR, .08));
    }
    // schrap in het zand: alle vier de poten staan vast en het lijf komt erboven tot stilstand. x = hoeveel meter het lijf nog doorveert, k = 0..1 hoe diep de hond zit
    schrap(dt, x, k) {
      this.stand(dt, 0); const B = this.B, rz = .15 * k, bo = -.06 * k, bk = .07 + .36 * k, bz = rz + bo, hz = rz + bk, sc = .12 * k, ry = J.lende.y - .07 * k, X = x / this.S; B.root.position.y = ry; B.root.rotation.z = rz; B.borst.rotation.z = bo; B.bekken.rotation.z = bk;
      const om = (p, o, a) => { const c = p.x - o.x, y = p.y - o.y; return [c * Math.cos(a) - y * Math.sin(a), c * Math.sin(a) + y * Math.cos(a)]; }, a1 = om(J.schoft, J.lende, bz), a2 = om(J.schouder, J.schoft, bz + sc), a3 = om(J.hip, J.lende, hz), sx = J.lende.x + a1[0] + a2[0], sy = ry + a1[1] + a2[1], hx = J.lende.x + a3[0], hy = ry + a3[1];
      for (const s of 'LR') { const w = (s === 'L' ? .05 : -.05) * k; B['schouder' + s].rotation.z = sc; this.poot(s, true, J.voorvoet.x + X + .06 * k + w - sx, J.voorvoet.y - sy, RV[2] + .3 * k, bz + sc, 1, -.3 * k); this.poot(s, false, J.achtervoet.x + X * .9 + .09 * k - w - hx, J.achtervoet.y - hy, RA[2], hz, 1); }
      B.nek.rotation.z = .12 - bz * .8 + .1 * k; B.kop.rotation.z = -.3 - .05 * k; B.st1.rotation.z = -hz * .6 - .35 * k; B.st2.rotation.z = -.2 * k; this.sp.set(.9 * k, .9 * k, .8 * k, .8 * k);
    }
    // vloeiend van de ene houding in de andere: bewaar de stand van alle botten en meng die er nog even doorheen
    onthoud() { this.oud = {}; for (const n in this.B) { const b = this.B[n]; this.oud[n] = [b.rotation.x, b.rotation.y, b.rotation.z, b.position.x, b.position.y]; } }
    // geen poot door de grond (Jeroen, 30-12-2026: "niet de grond clippen"): wat eronder zou komen, vouwt verder op. Telt alleen in het platte vlak van de poot, dus voor rennen en starten
    vrij() {
      const B = this.B, r = B.root, bz = r.rotation.z + B.borst.rotation.z, hz = r.rotation.z + B.bekken.rotation.z, hel = this.kiep.rotation.x, hs = Math.sin(hel), hc = Math.cos(hel);
      for (const s of 'LR') for (const voor of [true, false]) {
        const L = voor ? LV : LA, R = voor ? RV : RA, n = voor ? ['boven', 'onder', 'pols', 'teen'] : ['dij', 'scheen', 'hak', 'teena'], b = n.map(q => B[q + s].rotation), z = (s === 'L' ? -1 : 1) * (voor ? ZV : ZA), vloer = g => (g + z * hs) / hc, q = B['schouder' + s];
        const u = voor ? bz : hz, o = voor ? bz + q.rotation.z : hz, p = voor ? q.position : { x: J.hip.x - J.lende.x, y: J.hip.y - J.lende.y }, v = voor ? { x: J.schouder.x - J.schoft.x, y: J.schouder.y - J.schoft.y } : { x: 0, y: 0 };
        const x = p.x * Math.cos(u) - p.y * Math.sin(u) + v.x * Math.cos(o) - v.y * Math.sin(o), y = r.position.y + p.x * Math.sin(u) + p.y * Math.cos(u) + v.x * Math.sin(o) + v.y * Math.cos(o);
        let a1 = R[0] + o + b[0].z, a2 = a1 - R[0] + b[1].z + R[1], a3 = a2 - R[1] + b[2].z + R[2]; const teen = a3 - R[2] + b[3].z, g2 = vloer(voor ? .03 : .034), g3 = vloer(voor ? J.voorvoet.y : J.achtervoet.y);
        let px = x + L[0] * Math.cos(a1) + L[1] * Math.cos(a2), py = y + L[0] * Math.sin(a1) + L[1] * Math.sin(a2); const laag = py < g2;
        if (laag) { const dx = px - x, dy = g2 - y, d = clamp(Math.hypot(dx, dy), Math.abs(L[0] - L[1]) + .004, L[0] + L[1] - .0025), t = Math.atan2(dy, dx), h = Math.acos(clamp((L[0] * L[0] + d * d - L[1] * L[1]) / (2 * L[0] * d), -1, 1)); a1 = t + h * (voor ? -1 : 1); a2 = Math.atan2(Math.sin(t) * d - Math.sin(a1) * L[0], Math.cos(t) * d - Math.cos(a1) * L[0]); py = y + Math.sin(t) * d; }
        const diep = py + L[2] * Math.sin(a3) < g3 - 5e-4; if (diep) { const w = Math.asin(clamp((g3 - py) / L[2], -1, 1)); a3 = Math.cos(a3) >= 0 ? w : Math.PI - w; }
        if (laag || diep) { b[0].z = wrap(a1 - R[0] - o); b[1].z = wrap(a2 - R[1] - a1 + R[0]); b[2].z = wrap(a3 - R[2] - a2 + R[1]); }
        // tenen: niet verder omlaag of omhoog wijzen dan er ruimte is
        const h = Math.max(0, py + L[2] * Math.sin(a3) - g3) * hc + .003, t = wrap(teen); b[3].z = clamp(t, -Math.asin(clamp(h / .052, 0, 1)), Math.asin(clamp(h / .034, 0, 1))) - wrap(a3 - R[2]);
      }
    }
    meng(u, vloer) { if (!this.oud) return; if (u <= 0) { this.oud = null; return; } for (const n in this.oud) { const b = this.B[n], o = this.oud[n], r = b.rotation; r.set(lerp(r.x, o[0], u), lerp(r.y, o[1], u), lerp(r.z, o[2], u)); if (n === 'root' || n === 'schouderL' || n === 'schouderR') { b.position.x = lerp(b.position.x, o[3], u); b.position.y = lerp(b.position.y, o[4], u); } } if (vloer) this.vrij(); }
    stand(dt, wind = 1) { // rustig staan: ademen, rondkijken, staart
      pak(this.ras); if (this.oorU) this.orenPlat(0);
      this.t += dt; this.waai(dt, .1); this.sp.set(0, 0, 0, 0); const t = this.t, B = this.B; for (const n of BONES) B[n].rotation.set(0, 0, 0); for (const s of 'LR') { const b = B['schouder' + s].position; b.x = J.schoft.x - J.lende.x; b.y = J.schoft.y - J.lende.y; b.z = s === 'L' ? -ZV : ZV; } B.root.position.y = J.lende.y; B.root.position.x = J.lende.x;
      const ad = Math.sin(t * 2.1) * .006; B.borst.rotation.z = ad; for (const s of 'LR') { B['schouder' + s].rotation.z = -ad; }
      const k = Math.sin(t * .37) * .5 + Math.sin(t * .83 + 1) * .35, kn = Math.sin(t * .29 + 2) * .5; B.nek.rotation.y = -k * .3 * wind; B.kop.rotation.y = -k * .5 * wind; B.nek.rotation.z = .1 + kn * .07; B.kop.rotation.z = -.29 - kn * .06; B.kop.rotation.x = Math.sin(t * .5) * .06;
      if ((!this.pup || this.ras in PUPS)) { B.bekken.rotation.z = .07; for (const [s, d] of [['L', -.008], ['R', -.05]]) this.poot(s, false, J.achtervoet.x - J.hip.x - .05 + d + .02, J.achtervoet.y - J.hip.y + .003, RA[2] + .06, .07, 1); for (const [s, d] of [['L', .006], ['R', -.012]]) this.poot(s, true, J.voorvoet.x - J.schouder.x - .012 + d, J.voorvoet.y - J.schouder.y, RV[2], 0, 1); }
      const kw = Math.sin(t * 7) * clamp(Math.sin(t * .31) * 2, 0, 1) * .16; B.st1.rotation.x = kw; B.st2.rotation.x = kw * .7; B.st1.rotation.z = .02; B.st3.rotation.z = -.28; B.st4.rotation.z = -.55; this.kiep.rotation.x = 0;
      if (this.pup) { B.nek.rotation.z += -.1 * this.pup; }
      if (this.bekZ) this.bek(0);
    }
    // drinken uit een emmer: k is hoe ver de kop omlaag is, 0..1. Onderin slobbert hij
    drinkt(dt, k) { this.stand(dt, 1 - k); const B = this.B, l = k > .92 ? Math.sin(this.t * 21) : 0; B.nek.rotation.y *= 1 - k; B.kop.rotation.y *= 1 - k; B.kop.rotation.x *= 1 - k; B.nek.rotation.z += (DRINK[0] - B.nek.rotation.z) * k; B.kop.rotation.z += (DRINK[1] - B.kop.rotation.z) * k + l * .03; B.borst.rotation.z -= .05 * k; if (k > .92) this.bek(.12 + .1 * l); }
    // bek open: 0 is dicht, 1 is voluit blaffen. Met een korf om kan de bek maar een stukje open
    bek(u) { const v = clamp(u, 0, 1) * (isAi(this.ras) ? (this.o.korf ? .2 : .34) : this.o.korf ? .3 : .52); this.bekU.value = v; this.B.kaak.rotation.z = -v; const z = v > .06; if (z !== this.bekZ) { this.bekZ = z; this.bekDelen.forEach(m => { m.visible = z; }); } }
    // de oren plat naar achteren: 0 is gewoon, 1 is helemaal plat. Ze draaien om hun aanzet op de schedel
    orenPlat(u) { this.oorU = u; pak(this.ras); const m = this.oren, q = m.geometry; if (!q.boundingBox) q.computeBoundingBox(); const b = q.boundingBox, x = b.max.x - .006, y = lerp(b.min.y, b.max.y, .62), a = .34 * u, c = Math.cos(a), s = Math.sin(a), z = 1 - .16 * u; m.rotation.z = a; m.scale.z = z; m.position.set(x * (1 - c) + y * s - J.kop.x, y * (1 - c) - x * s - J.kop.y, 0); }
    // punten op de echte vacht, die met elke beweging van de hond meegaan. rij: lijst [x] voor de bovenlijn, of [x, y, z] voor het punt dat daar het dichtst bij ligt
    vachtPunten(rij) { const a = this.huid.geometry.attributes.position; return rij.map(q => { let j = 0, m = -1e9; for (let i = 0; i < a.count; i++) { const x = a.getX(i) - q[0], y = a.getY(i), z = a.getZ(i); const w = q.length > 1 ? -Math.hypot(x, y - q[1], z - q[2]) : Math.abs(x) < .008 && Math.abs(z) < .012 ? y : -1e8; if (w > m) { m = w; j = i; } } return j; }); }
    vachtPunt(i, v = new THREE.Vector3()) { return this.huid.localToWorld(this.huid.getVertexPosition(i, v)); }
    // een punt van de kop of hals (in rustmaten) in de wereld
    mond(x, y) { pak(this.ras); const M = RAS[this.ras], u = trekVorm(M, x, y, 0), nek = x < .25, j = nek ? J.nek : J.kop; return this.B[nek ? 'nek' : 'kop'].localToWorld(new THREE.Vector3((nek ? u[0] : x + M.hals[0]) - j.x, (nek ? u[1] : y + M.hals[1] + M.poot) - j.y, 0)); }
    // stap (G = STAP) en draf (G = DRAF) van de nieuwe hond: de voet staat stil op de grond zolang hij draagt, het schouderblad zwaait en schuift mee, en de poot vouwt pas als hij los is
    gang(G, dt, v, helling = 0) {
      const draf = G === DRAF, B = this.B, T = 6.28318531, S = this.S, u = v / Math.sqrt(S), D = G.D; let fr = v < .05 ? 0 : G.fr(u); if (v * D / Math.max(fr, .1) / 2 / S > G.wijd) fr = v * D / 2 / S / G.wijd;
      const naam = draf ? 'fase' : 'stapF', f0 = this[naam] = ((this[naam] || 0) + dt * fr) % 1, kr = clamp(v / (draf ? 2.4 : .7), 0, 1), W = fr ? v * D / fr / 2 / S : 0, c = Math.cos, s1 = Math.sin, dd = T * 2 * (f0 - .5 * D), last = {};
      B.root.position.y = J.lende.y - G.laag * kr + (draf ? -.021 * c(dd) : G.dein * c(dd)) * kr; const rz = B.root.rotation.z = (draf ? .012 * s1(T * 2 * (f0 - .1)) : .01 * s1(dd + .8)) * kr, bk = B.bekken.rotation.z = draf ? .06 : .05; B.borst.rotation.z = -.01;
      const sch = draf ? c(T * f0) : c(T * (f0 - .08)); B.bekken.rotation.y = (draf ? 1 : -1) * G.zwaai * sch * kr; B.borst.rotation.y = -B.bekken.rotation.y * .85; if (!draf) { B.root.rotation.x = .025 * s1(T * (f0 - .1)) * kr; B.bekken.rotation.x = .03 * s1(T * (f0 - .1)) * kr; }
      const ry = B.root.position.y, bz = rz - .01, hz = rz + bk, om = (p, o, a) => { const x = p.x - o.x, y = p.y - o.y; return [x * c(a) - y * s1(a), x * s1(a) + y * c(a)]; }, h0 = om(J.hip, J.lende, hz), hx = J.lende.x + h0[0], hy = ry + h0[1]; ZIK = true;
      for (const [s, voor, o] of G.na) {
        const f = (f0 + o) % 1, st = f < D, q = st ? f / D : (f - D) / (1 - D), m = -2 * W / D * (1 - D), q2 = q * q, q3 = q2 * q, x = st ? W - 2 * W * q : -W * (2 * q3 - 3 * q2 + 1) + m * (q3 - 2 * q2 + q) + W * (3 * q2 - 2 * q3) + m * (q3 - q2), til = st ? 0 : Math.pow(s1(Math.PI * Math.pow(q, .8)), 1.15) * kr, t = baan(voor ? G.v : G.a, f), R = voor ? RV[2] : RA[2], pa = lerp(R, t[0] * RAD, kr), tn = st ? wrap(R - pa) : -.3 * til; last[(voor ? 'v' : 'a') + s] = st ? s1(Math.PI * q) * kr : 0;
        if (voor) { const sc = t[1] * RAD * kr, gx = .014 * t[1] / 20 * kr, b0 = B['schouder' + s], a1 = om({ x: J.schoft.x + gx, y: J.schoft.y }, J.lende, bz), a2 = om(J.schouder, J.schoft, bz + sc); b0.rotation.z = sc; b0.position.x = J.schoft.x - J.lende.x + gx; this.poot(s, true, J.voorvoet.x + .012 + x - J.lende.x - a1[0] - a2[0], J.voorvoet.y + G.hv * til - ry - a1[1] - a2[1], pa, bz + sc, 1, tn); }
        else this.poot(s, false, J.hip.x - (draf ? .015 : .03) + x - hx, J.achtervoet.y + G.ha * til - hy, pa, hz, 1, tn);
      }
      ZIK = false; this.kiep.rotation.x = helling; this.vrij(); this.sp.set(last.vL, last.vR, last.aL, last.aR); return f0;
    }
    loop(dt, v) { // stappen: elke poot apart, romp stil en kop licht knikkend
      if (isAi(this.ras) && (!this.pup || this.ras in PUPS)) { this.stand(dt, .1); this.waai(dt, .3); const f = this.gang(STAP, dt, v), B = this.B; B.nek.rotation.z += Math.sin((f - .06) * 12.566) * .035 - .1; B.kop.rotation.z += .05 - Math.sin((f - .06) * 12.566) * .02; B.st1.rotation.x += Math.sin(f * 6.283) * .09; B.st2.rotation.x += Math.sin(f * 6.283 - .5) * .08; return; }
      this.stand(dt, .1); this.waai(dt, .3); this.stapF = ((this.stapF || 0) + dt * v / .62) % 1; const B = this.B, L = .15, z = B.root.position; z.y -= .008; for (const [s, voor, o] of [['L', 1, 0], ['R', 1, .5], ['L', 0, .75], ['R', 0, .25]]) { const f = (this.stapF + o) % 1, st = f < .62, u = st ? f / .62 : (f - .62) / .38, x = st ? L - 2 * L * u : -L + 2 * L * (u * u * (3 - 2 * u)), h = st ? 0 : Math.sin(u * Math.PI) * .055, j = voor ? J.schouder : J.hip, p = voor ? J.voorvoet : J.achtervoet; this.poot(s, !!voor, p.x - j.x + x * .8, p.y - j.y + .008 + h, (voor ? RV : RA)[2] - x * 1.1 - h * 7, 0, 1); }
      B.nek.rotation.z += Math.sin(this.stapF * 12.566) * .04 - .06;
    }
    // draf: de poten gaan kruislings, linksvoor met rechtsachter en rechtsvoor met linksachter, met een korte zweef tussen elke wissel. De rug blijft vlak en de kop rustig (wens van Jeroen: naast de fiets draaft een hond)
    draf(dt, v, helling = 0) {
      if (isAi(this.ras) && (!this.pup || this.ras in PUPS)) { this.stand(dt, 0); this.waai(dt, .35); const kr = clamp(v / 2.4, 0, 1), T = 6.28318531, f = this.gang(DRAF, dt, v, helling), B = this.B, bz = B.root.rotation.z - .01, hz = bz + .07, w = Math.sin(T * 2 * (f - .2)) * kr, sch = Math.cos(T * f) * kr;
        B.nek.rotation.z = -.16 - bz * .8 + .025 * w; B.kop.rotation.z = -.1 - .03 * w; B.nek.rotation.y = this.kijk * .4; B.kop.rotation.y = this.kijk * .5; B.kop.rotation.x = 0; this.orenPlat(.4 * kr); B.st1.rotation.z = -.2 - hz * .5; B.st1.rotation.x = .1 * sch; B.st2.rotation.x = .1 * sch; return; }
      this.stand(dt, 0); const B = this.B, T = 6.28318531, S = this.S, D = .37, fr = Math.max(1.1, 1.62 + .25 * v / Math.sqrt(S)), f0 = this.fase = (this.fase + dt * (v < .3 ? 0 : fr)) % 1, kr = clamp(v / 2.4, 0, 1), W = Math.min(.31, v * D / fr / 2 / S), op = .021 * Math.cos(T * 2 * (f0 - .5 * D - .25)) * kr, rz = .012 * Math.sin(T * 2 * (f0 - .1)) * kr, bk = .06, sch = Math.cos(T * f0); this.waai(dt, .35);
      const ry = J.lende.y - .012 * kr + op; B.root.position.y = ry; B.root.rotation.z = rz; B.bekken.rotation.z = bk; B.borst.rotation.z = -.01; B.bekken.rotation.y = .035 * sch * kr; B.borst.rotation.y = -.03 * sch * kr; const bz = rz - .01, hz = rz + bk;
      const om = (p, o, a) => { const c = p.x - o.x, y = p.y - o.y; return [c * Math.cos(a) - y * Math.sin(a), c * Math.sin(a) + y * Math.cos(a)]; }, a3 = om(J.hip, J.lende, hz), hx = J.lende.x + a3[0], hy = ry + a3[1], last = {};
      for (const [s, voor, o] of [['L', 1, 0], ['R', 0, .02], ['R', 1, .5], ['L', 0, .52]]) {
        const f = (f0 + o) % 1, st = f < D, u = st ? f / D : (f - D) / (1 - D), m = -2 * W / D * (1 - D), u2 = u * u, u3 = u2 * u, x = st ? W - 2 * W * u : -W * (2 * u3 - 3 * u2 + 1) + m * (u3 - 2 * u2 + u) + W * (3 * u2 - 2 * u3) + m * (u3 - u2), til = st ? 0 : Math.sin(Math.PI * Math.pow(u, .82)) * kr, plooi = st ? 0 : Math.sin(Math.PI * Math.pow(u, .7)) * kr; last[(voor ? 'v' : 'a') + s] = st ? Math.sin(Math.PI * u) * kr : 0;
        if (voor) { const sc = clamp(x, -.3, .3) * .55, a1 = om(J.schoft, J.lende, bz), a2 = om(J.schouder, J.schoft, bz + sc); B['schouder' + s].rotation.z = sc; this.poot(s, true, J.voorvoet.x + .015 + x * .96 - J.lende.x - a1[0] - a2[0], J.voorvoet.y + .105 * til - ry - a1[1] - a2[1], RV[2] - x * 1.25 - 1.35 * plooi, bz + sc, 1, .25 * plooi); }
        else this.poot(s, false, J.hip.x - .015 + x * .96 - hx, J.achtervoet.y + .085 * til - hy, RA[2] - x * 1.05 - .62 * plooi, hz, 1, .2 * plooi);
      }
      B.nek.rotation.z = -.16 - bz * .8 + .025 * Math.sin(T * 2 * (f0 - .2)) * kr; B.kop.rotation.z = -.1 - .03 * Math.sin(T * 2 * (f0 - .2)) * kr; B.nek.rotation.y = this.kijk * .4; B.kop.rotation.y = this.kijk * .5; B.kop.rotation.x = 0; this.orenPlat(.4 * kr); B.st1.rotation.z = -.2 - hz * .5; B.st1.rotation.x = .1 * sch * kr; B.st2.rotation.x = .1 * sch * kr; this.kiep.rotation.x = helling; this.sp.set(last.vL || 0, last.vR || 0, last.aL || 0, last.aR || 0);
    }
    // de starthouding (naar Jeroens eigen beelden): voorpoten ver naar voren, borst laag, achterhand hoog en geladen, rug bol, hals gestrekt, staart laag.
    // u = spanning 0..1, roep = 0..1 tijdens een blaf of jank, hoog = 1 bij een jank. Elke hond doet het anders: diep, minder diep of bijna liggend
    // veer = 0..1: vlak voor de klep laadt hij zich op als een veer (Jeroen, 27-12-2026: "gespannen als veren in de starthok zitten, zoals op de plaatjes"): lijf laag en naar achteren op de gebogen achterpoten, hals plat naar de klep, en hij trilt harder
    gespannen(dt, u = 1, roep = 0, hoog = 0) {
      this.stand(dt, 0); const t = this.t + this.zenuw, B = this.B, z = this.zenuw, diep = this.diep ?? .5 + .5 * Math.sin(z * 3.7), veer = (this.veer || 0) * u, lig = this.ligt ??= 0;
      const tr = (Math.sin(t * 47) * .0022 + Math.sin(t * 31 + 1) * .0018) * (1 + .8 * veer), wieg = Math.sin(t * 3.1) * .5 + Math.sin(t * 5.3 + 2) * .5, kop = hap(roep, hoog), stoot = kop * (1 - hoog);
      const rz = lerp(-.1 - diep * .07, .02, lig) * u + stoot * .03, bo = (-.11 - diep * .05) * u, bk = lerp(.25, .3, lig) * u + .05 * veer, dx = (-.035 + wieg * .014 * (1 - .6 * veer) + stoot * .02) * u - .035 * veer, dy = lerp(-.05 - diep * .03, -.182, lig) * u - .006 * veer + (wieg * .006 + tr) * u;
      B.root.position.x = J.lende.x + dx; B.root.position.y = J.lende.y + dy; B.root.rotation.z = rz; B.root.rotation.x = tr * 2.5 * u; B.bekken.rotation.z = bk; B.borst.rotation.z = bo; const bz = rz + bo, hz = rz + bk, sc = .2 * u;
      const om = (p, o, a) => { const x = p.x - o.x, y = p.y - o.y; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }, sf = om(J.schoft, J.lende, bz), s2 = om(J.schouder, J.schoft, bz + sc), hp = om(J.hip, J.lende, hz), sx = J.lende.x + dx + sf[0] + s2[0], sy = J.lende.y + dy + sf[1] + s2[1], hx = J.lende.x + dx + hp[0], hy = J.lende.y + dy + hp[1];
      // de middenvoet staat schuin (th), de tenen blijven plat op de grond
      const tv = lerp(.62 + diep * .1, 1.15, lig) * u, ta = lerp(.1, 1.3, lig) * u + .3 * veer, plat = (g, p, th) => g.y - (g.x - p.x) * Math.sin(th) - (g.y - p.y) * Math.cos(th);
      for (const s of 'LR') { const o = s === 'L' ? 0 : Math.PI, trap = Math.pow(Math.max(0, Math.sin(t * 9.5 + o)), 3) * clamp(Math.sin(t * 1.7 + z) * 2, 0, 1) * u * (1 - lig), w = (s === 'L' ? .5 : -.5) * (.035 + .03 * Math.sin(z * 5)); B['schouder' + s].rotation.z = sc;
        this.poot(s, true, J.voorvoet.x + (.2 + .03 * diep) * u + w - sx + trap * .02, plat(J.teen, J.voorvoet, tv) + trap * .04 - sy, RV[2] + tv - trap * .5, bz + sc, 1, -tv);
        this.poot(s, false, J.achtervoet.x + (.075 + .075 * lig) * u - w * 1.2 - hx, plat(J.teena, J.achtervoet, ta) - hy, RA[2] + ta, hz, 1, -ta); }
      const op = lerp(0, -.14, diep) - .1 * veer, nz = (op - .3 * (1 - kop)) * u + kop * (.24 + hoog * .3); B.nek.rotation.z = nz - bz * .8; B.kop.rotation.z = (-.12 - op * .75) * u + kop * (.1 + hoog * .3) - bz * .2; B.nek.rotation.y = Math.sin(t * 1.9) * .07; B.kop.rotation.y = Math.sin(t * 2.3 + 1) * .1; B.kop.rotation.x = Math.sin(t * 6) * .03;
      B.st1.rotation.z = -hz + lerp(.12, -.1, lig * u) - .22 * veer; B.st2.rotation.z = lerp(.1, -.54, lig) * u; B.st3.rotation.z = lerp(.1, -.58, lig) * u; B.st4.rotation.z = lerp(.15, -.67, lig) * u; /* bijna liggend: de staart ligt op de grond */ B.st1.rotation.x = Math.sin(t * 12) * .1 * u; this.sp.set(.7 * u, .7 * u, .95 * u, .95 * u); this.bek(kop * (hoog ? .75 : 1.1));
    }
    // liggen en rusten: de borst op de grond, de voorpoten naar voren en de kop omhoog. nr: elke hond kijkt een andere kant op
    rust(dt, nr = 0) {
      this.stand(dt, 0); const t = this.t * .8 + this.zenuw + nr * 2.1, B = this.B, ad = Math.sin(t * 1.7) * .004, rz = .02, bo = -.1, bk = .3, dx = -.035, dy = -.205; if (this.oorU) this.orenPlat(0);
      B.root.position.x = J.lende.x + dx; B.root.position.y = J.lende.y + dy + ad; B.root.rotation.z = rz; B.bekken.rotation.z = bk; B.borst.rotation.z = bo; const bz = rz + bo, hz = rz + bk, sc = .2;
      const om = (p, o, a) => { const x = p.x - o.x, y = p.y - o.y; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }, sf = om(J.schoft, J.lende, bz), s2 = om(J.schouder, J.schoft, bz + sc), hp = om(J.hip, J.lende, hz), sx = J.lende.x + dx + sf[0] + s2[0], sy = J.lende.y + dy + ad + sf[1] + s2[1], hx = J.lende.x + dx + hp[0], hy = J.lende.y + dy + ad + hp[1], tv = 1.15, ta = 1.3, plat = (g, p, th) => g.y - (g.x - p.x) * Math.sin(th) - (g.y - p.y) * Math.cos(th);
      for (const s of 'LR') { const w = s === 'L' ? .02 : -.02; B['schouder' + s].rotation.z = sc; this.poot(s, true, J.voorvoet.x + .19 + w - sx, plat(J.teen, J.voorvoet, tv) - sy, RV[2] + tv, bz + sc, 1, -tv); this.poot(s, false, J.achtervoet.x + .15 - w - hx, plat(J.teena, J.achtervoet, ta) - hy, RA[2] + ta, hz, 1, -ta); }
      const k = Math.sin(t * .23) + .6 * Math.sin(t * .41 + 2), moe = clamp(Math.sin(t * .17 + nr) * 1.6, 0, 1); B.nek.rotation.z = .16 - moe * .2 - bz * .8; B.kop.rotation.z = -.3 - moe * .08 - bz * .2; B.nek.rotation.y = k * .22; B.kop.rotation.y = k * .3; B.kop.rotation.x = .05 * Math.sin(t * .37);
      B.st1.rotation.z = -hz - .1; B.st2.rotation.z = -.54; B.st3.rotation.z = -.58; B.st4.rotation.z = -.67; B.st1.rotation.x = Math.max(0, Math.sin(t * .31)) * Math.sin(t * 7) * .12;
    }
    get zenuw() { return this._z ??= Math.random() * 20; }
    // modder 0..1 en natte vacht 0..1
    natVuil(v, n) { vuilVan(this.bw).value.set(clamp(v || 0, 0, 1), clamp(n || 0, 0, 1)); }
    // uitschudden: de rol begint bij de kop en loopt door naar de staart, de poten blijven staan. u loopt van 0 naar 1
    schud(dt, u) {
      this.stand(dt, 0); const B = this.B, f = u * 6.283 * 5.5, k = o => { const x = clamp((u - o * .16) / (1 - .16), 0, 1); return Math.sin(f - o * 2.6) * Math.min(1, x * 5, (1 - x) * 4) * (x > 0 && x < 1 ? 1 : 0); }, kop = k(0), borst = k(.45), bek = k(.8), st = k(1);
      B.kop.rotation.x = kop * .75; B.nek.rotation.x = kop * .3 - borst * .15; B.nek.rotation.z -= .22 * Math.sin(Math.PI * u); B.kop.rotation.z += .1; B.kop.rotation.y = B.nek.rotation.y = 0;
      B.borst.rotation.x = borst * .24; B.bekken.rotation.x = bek * .22; for (const s of 'LR') { B['schouder' + s].rotation.x = -borst * .24; B['dij' + s].rotation.x = -bek * .22; } B.st1.rotation.x = st * .8; B.st2.rotation.x = st * .5; B.st1.rotation.z += .25; this.orenPlat(.5 + .5 * Math.abs(kop)); this.sp.set(.4, .4, .4, .4);
    }
    trek(dt) { // trekken aan de sok: schrap staan, naar achteren hangen en met de kop schudden
      if (isAi(this.ras) && (!this.pup || this.ras in PUPS)) { // de nieuwe hond zakt door zijn achterhand, zet de voorpoten gestrekt voor zich en verzet telkens een poot
        this.stand(dt, 0); const t = this.t, B = this.B, k = Math.sin(t * 9) * (.5 + .5 * Math.sin(t * 1.3)), a = Math.abs(k), rz = B.root.rotation.z = .05 + k * .01, bk = B.bekken.rotation.z = .2, bb = B.borst.rotation.z = -.09, x0 = B.root.position.x = J.lende.x - .075 + k * .01, y0 = B.root.position.y = J.lende.y - .058 - a * .007, c = Math.cos, s1 = Math.sin, om = (p, o, h) => { const x = p.x - o.x, y = p.y - o.y; return [x * c(h) - y * s1(h), x * s1(h) + y * c(h)]; };
        B.root.rotation.y = s1(t * 9 + .5) * .025; B.bekken.rotation.y = -s1(t * 9 - .4) * .05; B.borst.rotation.y = s1(t * 9) * .04; const hz = rz + bk, bz = rz + bb, H = om(J.hip, J.lende, hz), sc = .24, S0 = om({ x: J.schoft.x + .012, y: J.schoft.y }, J.lende, bz), S1 = om(J.schouder, J.schoft, bz + sc), los = {}; ZIK = true;
        ['vL', 'aR', 'vR', 'aL'].forEach((n, i) => { const p = t * .8 + i * .27, m = Math.floor(p), q = p - m, w = clamp(q / .11, 0, 1), plek = m => s1(m * 12.99 + i * 4.1) * .03, x = lerp(plek(m - 1), plek(m), w * w * (3 - 2 * w)), op = q < .11 ? s1(Math.PI * w) * .035 : 0, s = n[1]; los[n] = op ? .3 : 1;
          if (n[0] === 'v') { const pa = -66 * RAD - op * 9; B['schouder' + s].rotation.z = sc; B['schouder' + s].position.x = J.schoft.x - J.lende.x + .012; this.poot(s, true, J.voorvoet.x + .085 + x - x0 - S0[0] - S1[0], J.voorvoet.y + op - y0 - S0[1] - S1[1], pa, bz + sc, 1, RV[2] - pa); }
          else { const pa = -70 * RAD - op * 5; this.poot(s, false, J.hip.x + .045 + x - x0 - H[0], J.achtervoet.y + op - y0 - H[1], pa, hz, 1, RA[2] - pa); } });
        ZIK = false; this.vrij(); B.nek.rotation.z = -.6 - bz + k * .03; B.nek.rotation.y = s1(t * 10) * .06; B.kop.rotation.z = .6; B.kop.rotation.y = s1(t * 10 + .6) * .14; B.kop.rotation.x = s1(t * 10 + 1.2) * .18; this.orenPlat(.45); B.st1.rotation.z = -.62; B.st2.rotation.z = -.2; B.st1.rotation.x = s1(t * 8) * .25; B.st2.rotation.x = s1(t * 8 - .5) * .2; this.sp.set(los.vL * (.75 + k * .2), los.vR * (.75 - k * .2), los.aL * (.9 - k * .1), los.aR * (.9 + k * .1)); return;
      }
      this.stand(dt, 0); const t = this.t, B = this.B, k = Math.sin(t * 9) * (.5 + .5 * Math.sin(t * 1.3)), rz = -.03 + k * .008, dx = -.055 + k * .008, dy = -.04 - Math.abs(k) * .006; B.root.position.x = J.lende.x + dx; B.root.position.y = J.lende.y + dy; B.root.rotation.z = rz; B.bekken.rotation.z = .16; B.borst.rotation.z = -.05;
      const hz = rz + .16, bz = rz - .05; for (const s of 'LR') { const w = s === 'L' ? .03 : -.02; B['schouder' + s].rotation.z = .1; const sx = B['schouder' + s]; this.poot(s, true, J.voorvoet.x - J.schouder.x + .075 + w, J.voorvoet.y - J.schouder.y + .052, RV[2] + .2, bz + .1, 1); this.poot(s, false, J.achtervoet.x - J.hip.x + .07 - w, J.achtervoet.y - J.hip.y + .052, RA[2] + .1, hz, 1); void sx; }
      B.nek.rotation.z = -.62 + k * .03; B.nek.rotation.y = Math.sin(t * 10) * .05; B.kop.rotation.z = .66; B.kop.rotation.y = Math.sin(t * 10 + .6) * .13; B.kop.rotation.x = Math.sin(t * 10 + 1.2) * .16; B.st1.rotation.z = -.55; B.st2.rotation.z = -.2; B.st1.rotation.x = Math.sin(t * 8) * .25; B.st2.rotation.x = Math.sin(t * 8 - .5) * .2; this.sp.set(.7 + k * .3, .7 - k * .3, .8 - k * .2, .8 + k * .2);
    }
    // kan de eigen materialen weggooien; de vormen worden gedeeld
    weg() { this.groep.parent && this.groep.parent.remove(this.groep); this.groep.traverse(m => { m.material && m.material.dispose && m.material.dispose(); m.skeleton && m.skeleton.dispose(); m.geometry && m.geometry.type === 'TorusGeometry' && m.geometry.dispose(); }); } // de andere vormen delen alle honden
  }
  /* Een hond die alleen maar staat te kijken, voor de eigenaren langs de baan: een grove hond in een vaste houding, zonder botten, zodat er tientallen tegelijk
     getekend kunnen worden. aP = de plek op de hond in de rustvorm (voor de tekening van de vacht), aO = 1 bij de oren. nr kiest de houding */
  const KIJK = {}; // het lijf en de oren zijn voor elke houding gelijk: één keer maken per maat
function* lijfjeStap(maat) { const M = RAS.whippet, pr = delen('whippet'), s = huidStap(maat, 0); let huid; for (;;) { if (KIJK[maat]) return; const o = PR, a = AI; PR = pr; AI = false; const r = s.next(); PR = o; AI = a; if (r.done) { huid = r.value; break; } yield; } KIJK[maat] = { huid: inVorm(huid, M), oren: opKop(voegSamen([oor(1), oor(-1)]), M), oog: new THREE.BufferGeometry() }; } // in stukjes, voor het voorbereiden in het menu
  const lijfje = maat => { const s = lijfjeStap(maat); while (!s.next().done); return KIJK[maat]; };
  function beeldje(nr, maat) {
    const ras = 'whippet', oud = G[ras]; G[ras] = lijfje(maat);
    const h = new Hond({ ras, grof: 1, vacht: { basis: '#b58a5a', donker: '#1f1613', gestroomd: 0, wit: 0, masker: 0, zaad: 1, neus: '#0d0b0b', naam: '' } }); if (oud) G[ras] = oud; else delete G[ras];
    h._z = 3; h.t = [1.2, 5.4, 9.8][nr % 3]; h.stand(0); if (nr === 2) { h.B.nek.rotation.z = -.62; h.B.kop.rotation.z = -.2; } h.groep.updateMatrixWorld(true);
    const P = [], N = [], A = [], O = [], I = [], v = new THREE.Vector3(), voeg = (m, o) => { const p = m.geometry.attributes.position, ix = m.geometry.index, b = P.length / 3; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); A.push(v.x, v.y, v.z); O.push(o); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); P.push(v.x, v.y, v.z); } for (let i = 0; i < ix.count; i++) I.push(b + ix.getX(i)); };
    voeg(h.huid, 0); voeg(h.oren, 1); h.weg(); const g = new THREE.BufferGeometry(); for (const [n, l, k] of [['position', P, 3], ['aP', A, 3], ['aO', O, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  // zo veel sprongen per seconde maakt een hond die v meter per seconde loopt. Ook js/aanmoedig.js klapt op deze maat
  function tempo(v, ras) { return v / ((1.05 + .27 * v) / (ras === 'aig' || ras === 'greyhound' ? 1.16 : 1.26)); }
  return { tempo, scharnier, beeldje, lijfjeStap, vormStap, hap, maskeer, opnieuw() { duwWeg(); for (const m in KIJK) { KIJK[m].huid.dispose(); KIJK[m].oren.dispose(); delete KIJK[m]; } for (const r in G) { Object.values(G[r]).forEach(g => g && g.dispose()); delete G[r]; } for (const i in dekTex) { dekTex[i].dispose(); delete dekTex[i]; } const h = HAARTEX.value; if (h.image?.src) { h.anisotropy = Math.min(8, Kwaliteit.d.an); h.needsUpdate = true; } }, Hond, vormen, dekTextuur, BONES };
})();
