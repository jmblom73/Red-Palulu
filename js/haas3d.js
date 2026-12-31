/* Haas3D: hoe de haas over de baan loopt, zoals Jeroen het vertelde (26-12-2026).
   Op alle banen behalve Amsterdam trekt de draaier in het draaiershuis achter de zandbak een draad in. Die draad loopt over het rechte stuk door het midden
   en in de bocht langs de buitenkant van de renstrook, om klossen heen: liggende katrollen op een pin in de grond, open aan de buitenkant.
   Voor elke ren legt iemand op een brommertje de draad uit, tegen de looprichting in: zandbak, finish, bochten, en dan de haas voor het starthok.
   In Amsterdam zit de haas met een arm aan de binnenste reling, en schiet hij bij de zandbak los.
   Berekend, niet verteld: vier klossen per bocht en hun plek per baan. Verzonnen: hoe het draaiershuis, de brommer en de rijder eruitzien. */
const Haas3D = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, zacht = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, plek = (b, s, l) => Baan3D.plek(b, s, l);
  const MIDDEN = 3.5, RUIM = 1, KRAP = .5 /* bij eigen klossen */, WIEL = .055, HOOG = .062, ARM = 1.9; // de draad op het rechte stuk, zo ver blijft hij minstens van de reling, straal van een klos, hoogte van de groef, en hoe ver de arm in Amsterdam naar buiten steekt

  const maat = Spel.klos; // vier klossen per bocht, op een plek waar geen hond komt: zie KLOSPLEK in spel.js
  /* eigen klossen uit de baaneditor: [deel, u, l]. deel 0 = de bocht na de finish, 1 = het rechte stuk aan de overkant, 2 = de bocht voor de finish, 3 = het finishrechte stuk; u = hoe ver erin (0 tot 1), l = meters buiten de reling. Zo schuiven ze mee als de baan een andere vorm krijgt */
  const eigen = b => { const k = !b.arm && typeof BanenWerk !== 'undefined' && BanenWerk.van(b.id).klossen; return Array.isArray(k) ? k : null; };
  const naarRing = (b, x, z) => { const H = b.L / 2, h = Math.abs(x) - H, l = Math.hypot(Math.max(0, h), z) - b.R; return h <= 0 ? z > 0 ? [3, (x + H) / b.L, l] : [1, (H - x) / b.L, l] : x > 0 ? [0, Math.atan2(h, z) / Math.PI, l] : [2, Math.atan2(h, -z) / Math.PI, l]; };
  const vanRing = (b, [d, u, l]) => { const H = b.L / 2, r = b.R + l, a = u * Math.PI; return d === 3 ? [u * b.L - H, r] : d === 1 ? [H - u * b.L, -r] : d === 0 ? [H + Math.sin(a) * r, Math.cos(a) * r] : [-H - Math.sin(a) * r, -Math.cos(a) * r]; };
  // de weg van de draad, van het hok naar het draaiershuis. eind = begin van de bocht na de finish; huis = waar de draad naar binnen gaat
  function weg(b, s0, eind, huis) {
    const { L, R } = b, H = L + Math.PI * R, m = maat(R), m0 = Spel.m0(b), C = [], klossen = [], plekken = Spel.KLOSPLEK[b.id] || [0, 1].map(() => [0, 1, 2, 3].map(i => [(m.a + 2 * m.h * i) * 180 / Math.PI, m.o]));
    const basis = s => { if (!huis || s <= eind) { const p = plek(b, s, 0); return { x: p.x, z: p.z, nx: Math.sin(p.h), nz: Math.cos(p.h), h: p.h }; } return { x: L / 2 + s - eind, z: R, nx: 0, nz: 1, h: 0 }; };
    /* is de baan in de baaneditor veranderd, dan schuift een klos op tot hij niet meer in de aanloop van een starthok ligt */ const mijn = eigen(b), loop = []; if (mijn || b.eigen || b.kort?.eigen) for (const q of new Set([b.kort || b, Spel.langs(b.kort || b)])) { const lang = q !== (b.kort || b), a = Spel.sFin(q, lang ? Spel.lang(q) : 350) - (lang ? Spel.lang(q) : Spel.kort(q)); for (let s = a - 3; s < Math.min(Spel.m0(q), a + 45); s += 1.5) { const p = plek(q, s, 3.5); loop.push([p.x, p.z]); } }
    const schoon = (s, l) => { if (!loop.length) return s; for (const d of [0, 2, -2, 4, -4, 6, -6, 9, -9, 12, -12, 16, -16]) { const p = basis(s + d), x = p.x + p.nx * l, z = p.z + p.nz * l; if (loop.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.4)) return s + d; } return null; };
    const hoek = (s, l, klos) => { const p = basis(s), q = { s, x: p.x + p.nx * l, z: p.z + p.nz * l }; if (klos) { klossen.push({ s, l: l - WIEL, x: p.x + p.nx * (l - WIEL), z: p.z + p.nz * (l - WIEL), h: p.h }); } return q; };
    if (mijn) {
      C.push(hoek(s0, MIDDEN)); for (let j = Math.floor((s0 - L) / H) - 1; L + j * H < eind; j++) for (const [d, u, l] of mijn) { if (d > 1 === !!(j % 2)) continue; const s = L + j * H + (d % 2 ? Math.PI * R + u * L : u * Math.PI * R); if (s > Math.max(s0 + 3, m0 + .5) && s < eind - .5) C.push(hoek(s, l + WIEL, 1)); }
      C.sort((p, q) => p.s - q.s);
    } else { C.push(hoek(s0, MIDDEN)); for (let j = Math.floor((s0 - L) / H) - 1; L + j * H < eind; j++) for (const [gr, l] of plekken[j % 2 ? 0 : 1]) { const s = schoon(L + j * H + gr * Math.PI / 180 * R, l + WIEL); if (s != null && s > Math.max(s0 + 3, m0 + .5) && s < eind) C.push(hoek(s, l + WIEL, 1)); } }
    C.push(huis ? { s: eind + huis.x - L / 2, x: huis.x, z: huis.z } : hoek(eind, MIDDEN));
    const lat = s => { let i = 0; while (i < C.length - 2 && C[i + 1].s <= s) i++; const A = C[i], B = C[i + 1], dx = B.x - A.x, dz = B.z - A.z, o = basis(s), d = o.nx * dz - o.nz * dx; return s < C[0].s || Math.abs(d) < 1e-6 ? MIDDEN : ((A.x - o.x) * dz - (A.z - o.z) * dx) / d; };
    /* te weinig eigen klossen: dan zou de draad over de reling lopen. Op zo'n plek komt er vanzelf een klos bij (hulp), op de gewone plek als die daar is. De editor laat hem gestippeld zien */
    let klaar = -1e9; if (mijn) for (let n = 0; n < 60; n++) {
      const van = Math.max(m0, s0), mis = s => { const l = lat(s); return !(l > KRAP && l < 14); }; let a = Math.max(van, klaar); while (a < eind && !mis(a)) a += .5; if (a >= eind) break; let z = a, erg = a, laag = 99; for (; z < eind && mis(z); z += .5) { const l = lat(z), e = l < 14 ? l : -99; if (e < laag) { laag = e; erg = z; } } const mid = laag < -20 ? (a + z) / 2 : erg, l = []; for (let j = Math.floor((s0 - L) / H) - 1; L + j * H < eind; j++) for (const [gr, o] of plekken[j % 2 ? 0 : 1]) l.push([L + j * H + gr * Math.PI / 180 * R, o]);
      /* niet op het finishrechte stuk, niet in de aanloop van een starthok, en niet vlak naast een andere klos */
      const anders = b.eigen || b.kort?.eigen, vrij = (s, l, tussen, gewoon) => { const t = s - L, j = Math.floor(t / H), p = basis(s), x = p.x + p.nx * l, z = p.z + p.nz * l; return s > van + 1 && s < eind - 1 && (j % 2 || t - j * H < Math.PI * R - 2) && C.every(q => Math.abs(q.s - s) > tussen) && (gewoon && !anders || loop.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.4)); };
      let best = l.filter(q => q[0] > a - 3 && q[0] < z + 3 && vrij(...q, 5, 1)).sort((p, q) => Math.abs(p[0] - mid) - Math.abs(q[0] - mid))[0]; for (const tussen of [8, 3, 1.2]) for (let d = 0; !best && d < 40; d += .5) for (const s of [mid + d, mid - d]) for (const o of tussen < 3 ? [7, 6.4] : [m.o, 6.4, 7, 8.2]) if (!best && vrij(s, o, tussen)) { best = [s, o]; if (tussen < 3) klaar = z; } if (!best) { klaar = z; continue; }
      const i = C.findIndex(q => q.s > best[0]); C.splice(i < 0 ? C.length - 1 : i, 0, hoek(best[0], best[1] + WIEL, 1)); klossen[klossen.length - 1].hulp = 1;
    }
    klossen.sort((p, q) => p.s - q.s);
    // ligt de start in de bocht, dan zou de draad van de haas naar de eerste klos over de reling kunnen lopen: daar komt er een klos bij
    if (!mijn) for (let s = m0; s < C[1].s && s0 < m0; s += 1) if (lat(s) < RUIM) { C.splice(1, 0, hoek(m0 + m.a * R, m.o + WIEL, 1)); break; }
    return { b, s0, eind, huis, mijn: !!mijn, C, klossen, m, basis, lat, punt(s, erbij = 0) { const o = basis(s), l = lat(s) + erbij; return { x: o.x + o.nx * l, z: o.z + o.nz * l, lat: l, h: o.h }; },
      // de richting waarin de haas glijdt: om een klos heen draait hij in ruim een meter
      kijk(s) { const p = this.punt(s - .5), q = this.punt(s + .8); return Math.atan2(-(q.z - p.z), q.x - p.x); } };
  }

  /* ---------- de klossen ---------- */
  function klossen(l) { // l = lijst van plekken; draad om de buitenkant, de beugel dicht aan de binnenkant
    const G = new THREE.Group(), n = l.length, M = new THREE.Matrix4(), staal = new THREE.MeshStandardMaterial({ color: '#c3c7c9', metalness: .75, roughness: .38 }), nylon = new THREE.MeshStandardMaterial({ color: '#eeebe0', roughness: .5 });
    const kap = new THREE.LatheGeometry([[.001, .034], [.03, .031], [.055, .022], [.074, .006], [.078, -.004], [.07, -.006], [.001, .02]].map(q => new THREE.Vector2(...q)), 20).translate(0, .098, 0), wiel = new THREE.LatheGeometry([[.001, -.022], [WIEL + .012, -.022], [WIEL + .012, -.014], [WIEL - .012, 0], [WIEL + .012, .014], [WIEL + .012, .022], [.001, .022]].map(q => new THREE.Vector2(...q)), 20).translate(0, HOOG, 0), pin = new THREE.CylinderGeometry(.011, .011, .2, 8).translate(0, .02, 0), voet = new THREE.CylinderGeometry(.085, .1, .02, 16).translate(0, .008, 0), beugel = new THREE.CylinderGeometry(.08, .08, .085, 12, 1, true, Math.PI * .68, Math.PI * .64).translate(0, .052, 0);
    const sm = staal.clone(); sm.side = THREE.DoubleSide; for (const [g, m] of [[kap, sm], [wiel, nylon], [pin, staal], [voet, staal], [beugel, sm]]) { const q = new THREE.InstancedMesh(g, m, n); l.forEach((k, i) => { M.makeRotationY(k.h).setPosition(k.x, 0, k.z); q.setMatrixAt(i, M); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; G.add(q); }
    return G;
  }

  /* ---------- de draad: van een punt achter de haas (of de brommer) tot in het draaiershuis ---------- */
  function draad(w) {
    const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f1eee2', roughness: .8 }), g = new THREE.BoxGeometry(1, .009, .013), deel = w.C.slice(1).map(() => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; G.add(q); return q; }), y = i => i === w.C.length - 1 && w.huis ? w.huis.y : i ? HOOG : .02;
    // s = tot waar de draad al is ingetrokken; p = waar het losse einde zit
    G.userData.stap = (s, p) => deel.forEach((q, i) => { const A = w.C[i], B = w.C[i + 1]; if (!(q.visible = B.s > s + .02)) return; let ax = A.x, ay = y(i), az = A.z; if (A.s <= s) { ax = p.x; ay = p.y; az = p.z; } const dx = B.x - ax, dy = y(i + 1) - ay, dz = B.z - az, l = Math.hypot(dx, dy, dz); q.scale.x = l; q.position.set(ax + dx / 2, ay + dy / 2, az + dz / 2); q.rotation.set(0, Math.atan2(-dz, dx), Math.asin(dy / l), 'YXZ'); });
    return G;
  }

  /* ---------- het draaiershuis: een houten hok met een open luik naar de baan. De draaier zit achter de trommel ---------- */
  function huis() {
    const G = new THREE.Group(), k = new Baan3D.Bak(), hout = '#6d4a2f', donker = '#4b3422', groen = '#2f5a41';
    // x = 0 is de voorkant, de baan ligt aan de kant van -x
    const plank = (w, h, d, x, y, z, i) => k.doos(w, h, d, x, y, z, i % 2 ? hout : '#745034');
    for (let i = 0; i < 8; i++) plank(.03, .105, 2.4, .02, .055 + i * .105, 0, i); /* borstwering */ for (const z of [-1, 1]) for (let i = 0; i < 19; i++) plank(1.9, .105, .03, .97, .055 + i * .11 * 1.0, 1.2 * z, i); for (let i = 0; i < 19; i++) plank(.03, .105, 2.4, 1.92, .055 + i * .11, 0, i);
    for (const x of [.03, 1.9]) for (const z of [-1.2, 1.2]) k.doos(.08, 2.16, .08, x, 1.08, z, donker); k.doos(.06, .14, 2.44, .02, 2.1, 0, groen); k.doos(.06, .06, 2.44, .02, .88, 0, groen); k.doos(1.9, .04, 2.4, .97, .02, 0, '#5c4a38'); k.doos(.05, .1, .34, .018, .7, -.26, '#0f0d0b'); /* gleuf voor de draad */
    k.doos(2.5, .05, 2.8, .92, 2.24, 0, '#4a4d4c', 0, -.07); k.doos(.03, .1, 2.8, -.32, 2.18, 0, donker); // plat dak met teervilt
    k.doos(.9, .03, 2.3, -.42, 1.98, 0, groen, 0, -.3); // het luik staat open naar boven
    k.doos(.7, .36, .1, .62, .2, -.62, '#2c2f33'); k.doos(.7, .36, .1, .62, .2, .1, '#2c2f33'); k.doos(.42, .34, .36, .66, .28, -.92, '#8a4a35'); // het onderstel en de motor
    k.doos(.4, .05, .42, 1.42, .5, -.2, '#7a5b3c'); for (const [x, z] of [[1.25, -.38], [1.6, -.38], [1.25, -.02], [1.6, -.02]]) k.doos(.04, .5, .04, x, .25, z, '#5c432c');
    const m = k.mesh({ side: THREE.DoubleSide, roughness: .88 }); G.add(m);
    const tr = new Baan3D.Bak(); tr.cil(.13, .13, .5, 0, 0, 0, '#e9e5d6', 20, undefined, Math.PI / 2); for (const z of [-.27, .27]) tr.cil(.25, .25, .025, 0, 0, z, '#3b3a38', 24, undefined, Math.PI / 2); for (let i = 0; i < 4; i++) tr.doos(.06, .4, .03, 0, 0, .285, '#8f938f', 0, i * Math.PI / 4); const trom = tr.mesh({ roughness: .5 }); trom.position.set(.62, .55, -.26); G.add(trom);
    const p = Training3D.persoon(5, { vrouw: 0 }), MM = p.scale.y; p.position.set(1.42, .56 - .93 * MM, -.2); p.rotation.y = Math.PI; G.add(p); const P = (x, y, z) => V3((1.42 - x) / MM, (y - .56) / MM + .93, (z + .2) / -MM);
    G.userData = { mond: V3(.62, .68, -.26), draai: 0, stap(v, dt) { this.draai += v * dt / .14 * .35; trom.rotation.z = this.draai; if (this.v0 === v && this.klaar) return; this.v0 = v; this.klaar = 1; const g = clamp(v / 12, 0, 1); p.userData.zet({ heup: V3(0, .93, 0), buk: .16 + g * .12, enkel: [P(1.02, .11, .02), P(1.02, .11, -.42)], teen: [0, 0], knie: [V3(1, .5, 0), V3(1, .5, 0)], hand: [P(1.12, .72, -.02), P(1.0 - g * .1, .8, -.5)], vuist: [.4, 1], kijk: V3(8, 1.2, 0) }); } };
    G.userData.stap(0, 0); return G;
  }

  /* ---------- het brommertje, in de stijl van een Zündapp of Kreidler uit die tijd, zonder merknaam ---------- */
  // voor een tv: alle losse delen van een groep met hetzelfde materiaal worden één vorm. De spaken alleen al waren 56 losse stappen per beeld
  function bundel(G) {
    const per = new Map(); for (const q of [...G.children]) if (q.isMesh && !q.isSkinnedMesh) (per.get(q.material) || per.set(q.material, []).get(q.material)).push(q);
    for (const [m, l] of per) { if (l.length < 2) continue; const P = [], N = [], I = []; for (const q of l) { q.updateMatrix(); const g = q.geometry.clone().applyMatrix4(q.matrix), a = g.attributes, o = P.length / 3; for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); } if (g.index) for (const i of g.index.array) I.push(o + i); else for (let i = 0; i < a.position.count; i++) I.push(o + i); G.remove(q); q.geometry.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const q = new THREE.Mesh(g, m); q.castShadow = true; G.add(q); }
  }
  function brommer() {
    const G = new THREE.Group(); G.rotation.order = 'YXZ'; const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o }), lak = mat('#a3201f', { roughness: .28, metalness: .25 }), zw = mat('#17191b', { roughness: .45 }), ch = mat('#d9dcdd', { metalness: .95, roughness: .22 }), al = mat('#a9adae', { metalness: .7, roughness: .45 }), ru = mat('#141414', { roughness: .92 }), bz = mat('#1d1c1b', { roughness: .7 }), wit = mat('#ece8dc', { roughness: .5 });
    const in_ = [], leg = (m, g, x = 0, y = 0, z = 0, r = [0, 0, 0], ouder = G) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(...r); q.castShadow = true; ouder.add(q); in_.push(q); return q; };
    const buis = (a, b, r, m, ouder = G) => { const d = b.clone().sub(a), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), m); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); q.castShadow = true; ouder.add(q); return q; };
    const RW = .285, wiel = (x, ouder) => { const w = new THREE.Group(); w.position.set(x, RW, 0); leg(ru, new THREE.TorusGeometry(RW - .034, .034, 10, 44), 0, 0, 0, [0, 0, 0], w); const v = leg(ch, new THREE.TorusGeometry(RW - .066, .013, 8, 40), 0, 0, 0, [0, 0, 0], w); v.scale.z = 2; leg(al, new THREE.CylinderGeometry(.062, .062, .1, 18), 0, 0, 0, [Math.PI / 2, 0, 0], w); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, c = a + (i % 4 < 2 ? .6 : -.6), k = i % 2 ? .035 : -.035; buis(V3(Math.cos(c) * .055, Math.sin(c) * .055, k), V3(Math.cos(a) * .215, Math.sin(a) * .215, 0), .0016, ch, w); } ouder.add(w); return w; };
    const wa = wiel(-.58, G), stuur = new THREE.Group(), balh = V3(.4, .8, 0); stuur.position.copy(balh); G.add(stuur); const vw = new THREE.Group(); vw.position.copy(balh).negate(); stuur.add(vw); const wv = wiel(.6, vw), as = V3(.6, RW, 0);
    const spat = (x, a, l, m, ouder) => { const s = new THREE.Mesh(new THREE.TorusGeometry(RW + .035, .045, 8, 30, l), m); s.position.set(x, RW, 0); s.rotation.z = a; s.scale.z = 1.35; s.castShadow = true; ouder.add(s); }; spat(-.58, .45, 2.5, lak, G); spat(.6, .75, 1.9, ch, vw);
    // het geperste frame, de tank, het buddyseat en de zijkastjes
    const vorm = p => { const s = new THREE.Shape(); s.moveTo(...p[0]); s.splineThru(p.slice(1).map(q => new THREE.Vector2(...q))); return s; }, plaat = (p, d, m, bv = .02) => leg(m, new THREE.ExtrudeGeometry(vorm(p), { depth: d, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -d / 2));
    plaat([[.4, .74], [.2, .6], [-.1, .5], [-.4, .42], [-.6, .5], [-.58, .62], [-.3, .66], [.1, .68], [.36, .82], [.4, .74]], .09, lak); plaat([[.36, .8], [.3, .7], [.05, .67], [-.14, .69], [-.15, .78], [.0, .86], [.2, .89], [.33, .87], [.36, .8]], .15, lak, .04); for (const s of [-1, 1]) { const p = leg(ch, new THREE.SphereGeometry(.1, 20, 12), .1, .77, .102 * s); p.scale.set(1.35, .62, .22); const k = leg(lak, new THREE.SphereGeometry(.1, 18, 12), -.27, .56, .068 * s); k.scale.set(1.25, .85, .5); }
    plaat([[-.12, .72], [-.4, .7], [-.72, .71], [-.76, .76], [-.72, .81], [-.4, .8], [-.14, .79], [-.1, .75], [-.12, .72]], .17, bz, .03); leg(ch, new THREE.BoxGeometry(.62, .012, .235), -.43, .715, 0);
    // het blok met koelribben, de uitlaat en de pedaalsteunen
    leg(al, new THREE.CapsuleGeometry(.095, .16, 6, 16), -.02, .36, 0, [0, 0, Math.PI / 2 - .1]).scale.z = 1.15; for (let i = 0; i < 8; i++) leg(al, new THREE.BoxGeometry(.012, .15, .17), .12 + i * .022, .42 + i * .006, 0, [0, 0, -.15]); leg(zw, new THREE.SphereGeometry(.05, 12, 10), -.06, .52, .03);
    for (const [a, c, r] of [[V3(.26, .4, .06), V3(.24, .24, .1), .017], [V3(.24, .24, .1), V3(-.12, .2, .13), .017], [V3(-.12, .2, .13), V3(-.86, .27, .15), .038]]) buis(a, c, r, ch); leg(ch, new THREE.SphereGeometry(.0385, 12, 10), -.12, .2, .13); for (const s of [-1, 1]) { buis(V3(-.03, .27, .06 * s), V3(-.03, .27, .23 * s), .015, ru); buis(V3(-.58, RW, .075 * s), V3(-.44, .66, .09 * s), .018, ch); leg(zw, new THREE.CylinderGeometry(.03, .03, .16, 12), -.5, .5, .085 * s, [0, 0, -.35]); buis(V3(-.58, RW, .06 * s), V3(-.06, .33, .06 * s), .013, zw); }
    // voorvork, koplamp, stuur, achterlicht
    for (const s of [-1, 1]) { buis(V3(.6, RW, .075 * s), V3(.42, .82, .075 * s), .018, ch, vw); buis(V3(.45, .72, .075 * s), V3(.415, .84, .075 * s), .025, lak, vw); buis(V3(.41, .88, .05 * s), V3(.36, .97, .2 * s), .011, ch, vw); buis(V3(.36, .97, .2 * s), V3(.24, .98, .31 * s), .011, ch, vw); buis(V3(.3, .975, .255 * s), V3(.22, .982, .325 * s), .018, ru, vw); buis(V3(.33, .99, .24 * s), V3(.24, .965, .33 * s), .004, ch, vw); }
    leg(ch, new THREE.CylinderGeometry(.085, .085, .02, 24), .56, .82, 0, [0, 0, Math.PI / 2 - .05], vw); leg(lak, new THREE.SphereGeometry(.083, 20, 12), .5, .82, 0, [0, 0, 0], vw).scale.set(1.2, 1, 1); const lamp = leg(mat('#fff6d8', { emissive: '#ffe9a8', emissiveIntensity: 1.1, roughness: .2 }), new THREE.SphereGeometry(.074, 18, 12), .555, .82, 0, [0, 0, 0], vw); lamp.scale.x = .4;
    leg(mat('#b3211c', { emissive: '#8a1410', emissiveIntensity: .7, roughness: .3 }), new THREE.BoxGeometry(.04, .06, .09), -.93, .58, 0); leg(mat('#f2c420'), new THREE.BoxGeometry(.008, .1, .12), -.955, .48, 0);
    // de rijder, met een pothelm. De haas en het touw zitten om de rechtervoet gewikkeld, laag bij de grond, "zodat het haas goed om de klos kan" (verteld door Jeroen, 26-12-2026)
    const wie = Training3D.persoon(2, { trui: '#38506b', broek: '#3a3f47', vrouw: 0 }), W = wie.userData, MM = wie.scale.y, HX = -.3, HY = .89, inW = (x, y, z) => V3((x - HX) / MM, (y - HY) / MM + .93, z / MM); wie.position.set(HX, HY - .93 * MM, 0); G.add(wie);
    const kop = wie.getObjectByName('kop'); if (kop) { const h = new THREE.Group(), s = leg(wit, new THREE.SphereGeometry(.124, 26, 14, 0, 6.283, 0, 1.62), 0, 0, 0, [0, 0, 0], h); s.scale.set(1.08, 1.02, .94); leg(zw, new THREE.BoxGeometry(.09, .008, .16), .14, .012, 0, [0, 0, -.2], h); kop.add(h); h.position.set(.0, .045, 0); }
    let rol = 0; const licht = V3(), VOET = V3(.02, .2, .37), wikkel = new THREE.Group(); { const m = mat('#f1eee2', { roughness: .85 }); for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(.052 + (i % 2) * .004, .0065, 6, 20), m); q.position.set(-.006 * i, .012 + i * .017, 0); q.rotation.set(Math.PI / 2 + (i % 2 ? .16 : -.12), i % 3 * .09, 0); q.scale.set(1.12, .95, 1); q.castShadow = true; wikkel.add(q); } G.add(wikkel); }
    const OP = V3(.16, .5, .36), voetP = (d, vast) => (vast ? VOET.clone() : V3(-.03, .34, .2)).lerp(OP, zacht(vast ? d / .3 : d)) /* bij het hok tilt hij zijn voet op om het touw los te maken */, aan = d => 1 - zacht((d - .32) / .3), leg3 = d => clamp((d - .58) / .4, 0, 1);
    // bocht = stuuruitslag, d = 0 zittend rijden, 1 = de haas naast de brommer neerleggen; vast = de haas zit nog om de voet
    G.userData = { wie, stap(ds, dt, bocht = 0, d = 0, vast = 0) { rol += ds; wa.rotation.z = wv.rotation.z = -rol / RW; stuur.rotation.y = bocht; G.rotation.x = clamp(-bocht * 1.1, -.25, .25) * (1 - d); const u = zacht(d / (vast ? .4 : 1)), li = inW(.2, 1.0, -.3), vt = voetP(d, vast), k = vast ? leg3(d) : 1, los = vast ? 1 - aan(d) : 0, dr = Math.sin(los * Math.PI), hand = V3(.2, 1.0, .3).lerp(V3(lerp(vt.x - .02, -.05, zacht(k * 2)) + Math.cos(los * 12) * .07 * dr, lerp(vt.y + .1, .46, zacht(k * 2)), lerp(vt.z + .04, .56, zacht(k * 2)) + Math.sin(los * 12) * .07 * dr), u), re = inW(hand.x, hand.y, hand.z); wikkel.position.set(vt.x, vt.y, vt.z); wikkel.visible = !!vast && aan(d) > .04; wikkel.scale.set(1 + (1 - aan(d)) * .5, Math.max(.05, aan(d)), 1 + (1 - aan(d)) * .5);
      W.zet({ heup: V3(0, .93, .1 * u), buk: lerp(.12, .72, u), enkel: [inW(-.06, .34, -.2), inW(vt.x, vt.y, vt.z)], teen: [0, vast ? .18 : 0], knie: [V3(1, .4, -.15), V3(1, .4, .35)], hand: [li, re], vuist: [1, 1], duim: [V3(-.2, .15, 1), V3(-.2, .15, -1)], elleboog: [V3(-.6, -.5, -.6), V3(-.6, -.5, .6)], kijk: V3(4, lerp(1.2, .1, u), u * 1.5) }); },
      // waar de haas hangt, in de wereld
      last(d = 0) { const u = leg3(d), v = voetP(d, 1); const n = zacht(u * 2), val = clamp(u * 2 - 1, 0, 1) ** 2; /* eerst in de hand, dan laat hij hem vallen */ licht.set(lerp(lerp(v.x - .1, -.12, n), -.21, val), lerp(lerp(v.y + .1, .4, n), .09, val), lerp(v.z + .02, .6, n)); G.updateMatrixWorld(true); return G.localToWorld(licht.clone()); } };
    if (Kwaliteit.d.zuinig) for (const q of [wa, wv, vw, wikkel, G]) bundel(q);
    G.userData.stap(0, 0); return G;
  }

  /* ---------- Amsterdam: een sleetje op de binnenste reling met een arm naar de baan, en een koord naar de haas ---------- */
  function arm() {
    const G = new THREE.Group(), k = new Baan3D.Bak(); // het nulpunt ligt op de reling (op .3 m buiten de renstrook), z wijst naar de baan
    k.doos(.5, .07, .1, 0, .36, 0, '#5a5d5c'); for (const x of [-.18, .18]) k.cil(.045, .045, .05, x, .33, .05, '#2a2b2b', 14, undefined, Math.PI / 2); k.cil(.02, .024, ARM + .34, 0, .42, (ARM + .34) / 2 - .05, '#7a5534', 10, undefined, Math.PI / 2); k.doos(.34, .02, .02, -.1, .39, .22, '#7a5534', .75); k.cil(.028, .028, .05, 0, .42, ARM + .28, '#d8b22a', 12, undefined, Math.PI / 2); G.add(k.mesh({ roughness: .75 }));
    const koord = new THREE.Mesh(new THREE.BoxGeometry(1, .008, .008), new THREE.MeshStandardMaterial({ color: '#f1eee2', roughness: .8 })); koord.frustumCulled = false; G.userData = { koord, punt: V3(0, .42, ARM + .28) }; return G;
  }
  /* de haas zit van het begin af aan vast aan de reling, ook als het hok op een aanloop naast de baan staat (Jeroen, 29-12-2026: "in Amsterdam ookmeer moet het haas ook in de bocht voor de start van de race al aan de reling vastzitten"). `opRing` geeft de plek langs de echte reling van de ronde, naast de plek s op de aanloop */
  const opRing = (b, s, l) => { const { L, R } = b, ronde = 2 * L + 2 * Math.PI * R; if (b.naast && s < b.naast.m) return plek({ L, R }, s, l); const m = -(b.hoek || 0) * R; return !b.thuis && s < m ? plek({ L, R }, m - R * Math.atan((m - s) / (R + ARM)) + ronde, l) : plek(b, s, l); };
  const span = (q, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-3; q.scale.x = l; q.position.set(a.x + dx / 2, a.y + dy / 2, a.z + dz / 2); q.rotation.set(0, Math.atan2(-dz, dx), Math.asin(dy / l), 'YXZ'); };

  /* ---------- alles bij elkaar voor een ren ---------- */
  // K = de ren, G3 = de baan. Geeft per beeldje waar de haas ligt
  function maak(K, G3) {
    const b = K.baan, G = new THREE.Group(), eind = K.sFin + b.L * (1 - (b.f || .85)), bak = G3.userData.bak, naarZ = bak.x - b.L / 2;
    if (b.arm) { const a = arm(); G.add(a, a.userData.koord); const LOS = 2.2, hoek = Math.asin(20 / (b.R + ARM)), worp = b.R * hoek; /* hij schiet los ter hoogte van de zandbak: 20 meter de bocht in */ const W = naarZ + .2 - worp, NA = 6, A = W * .62; /* NA: zoveel langer doet hij erover doordat hij in het zand uitglijdt */ return { G, arm: a, lat: () => ARM, eind, naarZ, worp, rust: naarZ + NA, zet(s) {
      const uit = s - eind, sA = uit <= worp ? s + LOS : eind + worp + LOS + 14 * (1 - Math.exp(-(uit - worp) / 14)), p = opRing(b, sA, -.3); a.position.set(p.x, 0, p.z); a.rotation.y = p.h; let q;
      if (uit <= worp) { const h = opRing(b, s, ARM); q = { x: h.x, y: .035 + Math.abs(Math.sin(s * 1.7)) * .07, z: h.z, h: h.h }; }
      else { // los van de arm: in een lage boog de zandbak in, een klein hupje in het zand en dan rustig uitglijden (Jeroen, 29-12-2026)
        const h = plek(b, eind + worp, ARM), d = clamp(uit - worp, 0, W + NA), rem = W + NA - A, v = clamp((d - A) / rem, 0, 1), u = (d < A ? d : A + (W - A) * (1 - (1 - v) ** (rem / (W - A)))) / W, y = d < A ? 4 * .85 * (d / A) * (1 - d / A) : v < .16 ? 4 * .11 * (v / .16) * (1 - v / .16) : 0; q = { x: lerp(h.x, bak.x + .2, u), y: .035 + y, z: lerp(h.z, bak.z - .45, u), h: 0, los: 1, tol: v < .16 ? 1 : 0 }; }
      a.updateMatrixWorld(true); a.userData.koord.visible = !q.los; if (!q.los) { const t = a.localToWorld(a.userData.punt.clone()); q.naar = t; } return q; } }; }
    const hs = G3.userData.draaier, w = weg(b, K.s0, eind, hs.userData.draad), dr = draad(w); G.add(dr);
    return { G, w, dr, huis: hs, eind, naarZ, lat: s => w.lat(s), zet(s) { s = Math.min(s, eind + naarZ + .2); const p = w.punt(s), t = w.punt(s + .75); return { x: p.x, y: .03 + Math.abs(Math.sin(s * 2.3)) * .05, z: p.z, h: w.kijk(s), naar: V3(t.x, HOOG * .6, t.z) }; } };
  }
  // de haas bij een training op de baan: rondjes van s0 tot s1, zonder zandbak
  function rondes(b, s0, s1, haas) {
    const G = new THREE.Group(), w = b.arm ? null : weg(b, s0, s1), dr = w ? draad(w) : null, a = w ? null : arm(); G.add(...(w ? [dr] : [a, a.userData.koord]));
    return { G, lat: s => w ? w.lat(s) : ARM, zet(s, tijd, v) {
      const p = w ? w.punt(s) : opRing(b, s, ARM), t = w ? w.punt(s + .75) : null; haas.position.set(p.x, .03 + Math.abs(Math.sin(s * 2.3)) * .05, p.z); haas.rotation.set(0, w ? w.kijk(s) : p.h, 0); haas.updateMatrixWorld(true); let n;
      if (w) { n = V3(t.x, HOOG * .6, t.z); dr.userData.stap(s + .75, n); } else { const q = opRing(b, s + 2.2, -.3); a.position.set(q.x, 0, q.z); a.rotation.y = q.h; a.updateMatrixWorld(true); n = a.localToWorld(a.userData.punt.clone()); span(a.userData.koord, haas.localToWorld(haas.userData.voor.clone()), n); }
      haas.userData.stap(tijd, 0, v, w ? haas.worldToLocal(n) : null); } };
  }

  /* ---------- de brommer brengt de haas terug (verteld door Jeroen, 26-12-2026) ----------
     Tegen de looprichting in, "want hij moest het haas rond de klossen leggen in omgekeerde richting van de race": ophalen bij de zandbak, de draad buiten om de klossen, de haas voor het starthok, en dan achter het hok uit de weg.
     Drie stukken film: de zandbak, een klos in de laatste bocht en het starthok. `kort`: alleen het laatste stuk */
  const ZAK = 9.6, NAAST = .6, HOK = 7.12, ACHTER = 7.8;
  function rit(K, H, kort) {
    const b = K.baan, w = H.w, G = brommer(), hs = K.haas.s, laatste = w.klossen[w.klossen.length - 2] || w.klossen[0], U = G.userData, zE = w.eind + H.naarZ, P = (s, l, y) => { const p = w.punt(s); return V3(p.x + w.basis(s).nx * (l - p.lat), y, p.z + w.basis(s).nz * (l - p.lat)); };
    // de baan van de brommer: overal net buiten de draad om, met een ruime boog om de klossen
    const lijn = s => { let g = 0, n = 0; for (let i = -4; i <= 4; i++) { const q = s + i * 2; g += Math.max(w.lat(Math.max(q, w.s0)), 3.2) + NAAST; n++; } let u = 0; for (const k of w.klossen) u = Math.max(u, lerp(0, k.l + NAAST, zacht(Math.max(0, 1 - Math.abs(k.s - s) / 14) * 1.6))); return Math.min(w.mijn ? 7.4 : 7.2, Math.max(g / n, u)); };
    let neer = 0; const bijHok = s => { const uit = zacht((hs - s) / (hs - w.s0 - .5)), in_ = zacht((w.s0 - 3 - s) / 4.4); return lerp(lerp(lijn(hs), HOK, uit), 4.6, in_); }, zet = (s, ds, dt, d, terug) => { const l = q => q < hs ? bijHok(q) : lijn(q), r = terug ? 1 : -1, p = P(s, l(s), 0), q = P(s + r * .9, l(s + r * .9), 0), z = P(s + r * 1.8, l(s + r * 1.8), 0), a = Math.atan2(-(q.z - p.z), q.x - p.x), c = Math.atan2(-(z.z - q.z), z.x - q.x); G.position.copy(p); G.rotation.y = a; U.stap(ds, dt, clamp(Math.atan2(Math.sin(c - a), Math.cos(c - a)) * 1.6, -.5, .5), d, terug || neer ? 0 : 1); };
    // de rijder kijkt tegen de looprichting in, dus de klossen, de draad en de plek van de haas liggen rechts: daarom de rechtervoet
    const RIT = [], v = 10.5, t1 = 2 * 13 / v, LEG = 2.6; if (!kort) RIT.push([3, t => { const u = Math.max(0, t - .7); return zE - ZAK - 1.7 * u * u; }, t => ({ p: P(zE - ZAK - 11.6 + t * .25, .4, 1.25), l: V3(G.position.x + lerp(1.8, .3, t / 3), .85, G.position.z - .3), f: 40 })], [3, t => laatste.s + 15 - 11 * t, t => ({ p: P(laatste.s - 4.4, laatste.l - 2.3, .62), l: P(laatste.s + clamp(9 - t * 6, -3.5, 9), laatste.l + .4, .55), f: 50 })]);
    RIT.push([t1 + LEG + 4.5, t => t < t1 ? hs + 13 - v * t + v / t1 / 2 * t * t : t < t1 + LEG ? hs : Math.max(w.s0 - ACHTER, hs - (u => u < 2.2 ? 2.1 * u * u : 10.16 + 9.24 * (u - 2.2) - 2.4 * (u - 2.2) ** 2)(Math.min(t - t1 - LEG, 4.12))), t => { const u = zacht((t - t1 - LEG) / 3.2), n = zacht((t - t1 - LEG - 1.2) / 2.4), nab = zacht((t - t1 + .7) / 1.1), g = G.position; return { p: P(hs - 4.6 + u * 1.4, lerp(.45, .3, u), 1.35), l: V3(g.x, lerp(.78, .55, nab), g.z).lerp(P(w.s0 - 1.6, 3.6, .8), n * .62), f: lerp(lerp(45, 30, nab), 52, u) }; }]);
    let i = 0, t = 0, was = null; const duur = RIT.reduce((a, q) => a + q[0], 0);
    const R = { G, duur, get deel() { return RIT.length - i; }, get klaar() { return i >= RIT.length; }, v: 0, motor: 1, p: G.position,
      // geeft de camera en waar de haas is: q = de haas in de wereld, of null als hij al voor het hok ligt
      stap(dt) { t += dt; while (i < RIT.length && t >= RIT[i][0]) { t -= RIT[i][0]; i++; was = null; } if (i >= RIT.length) { this.parkeer(); return null; } const [, s_, cam] = RIT[i], s = s_(t), ds = was == null ? 0 : was - s; was = s; this.v = dt > 1e-4 ? ds / dt : 0; const hok = i === RIT.length - 1, d = hok ? t < t1 ? 0 : t < t1 + LEG * .76 ? (t - t1) / (LEG * .76) : Math.max(0, 1 - (t - t1 - LEG * .76) / (LEG * .24)) : 0; if (hok && t >= t1 + LEG * .76) neer = 1; zet(s, ds, dt, d); const c = cam(t); c.deel = i; return { cam: c, s, q: neer ? null : U.last(d), los: neer ? 0 : 1, d }; },
      parkeer() { G.visible = true; i = RIT.length; neer = 1; this.v = 0; this.motor = 0; zet(w.s0 - ACHTER, 0, 0, 0); },
      // na de ren weer naar de zandbak, met de looprichting mee en achter de honden aan
      terug(t, dt) { const s0 = zE - ZAK - 46, D = 46, T = 6.4, u = clamp(t / T, 0, 1), s = s0 + D * (1 - (1 - u) ** 1.7), ds = this.was2 == null ? 0 : s - this.was2; this.was2 = s; this.v = dt > 1e-4 ? ds / dt : 0; this.motor = u < 1 ? 1 : .6; G.visible = true; zet(s, ds, dt, 0, 1); },
      // het hok staat op de baan en de honden komen er nog langs, of het staat op het middenterrein: dan is de brommer weggereden. Na de ren komt hij terug
      opzij() { G.visible = false; } };
    return R;
  }
  return { rit, rondes, maat, eigen, naarRing, vanRing, weg, klossen, draad, huis, brommer, arm, span, maak, ARM, MIDDEN };
})();
