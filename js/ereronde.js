/* Ereronde: na een gewonnen finale loop je met je hond langs het publiek (punt 4 van de werklijst). Jeroen koos dat in het rapport (1-1-2027):
   "Een rondje langs het publiek met de bloemen om, en een foto voor je plakboek. Winnen moet voelen als winnen."
   Het filmpje heeft dezelfde vorm als Sfeer in js/sfeer.js en loopt via Toneel.aankomst met { maak: Ereronde.maak }.
   Vier shots: de krans, langs het publiek, van voren, en achter jullie aan naar de finish. zwaai() laat de baas en het publiek zwaaien. */
const Ereronde = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, vlak = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2;
  const DUUR = [4.6, 8, 6.4, 6.6], NAAM = ['krans', 'langs', 'voor', 'na'], LOOP = 1.3, STAP = .62, OP = V3(0, 1, 0), ZWAAI = 2.6;
  const toev = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- de bloemenkrans: twee rijen bloemen op punten van de huid, aan het begin van de hals. Zo buigt hij met de hond mee ---------- */
  const PLEK = { x: .185, y: .47, nx: .62, ny: .78 }, ROOD = '#d8232e', WIT = '#fbf6e6', GEEL = '#f6c51d', ORANJE = '#ee7b2a', ROZE = '#ef8fa6', // de kleuren steken af bij het dek, en twee buren zijn nooit gelijk
    TINT = [[WIT, GEEL, WIT, ORANJE, GEEL, ROZE], [ROOD, WIT, GEEL, WIT, ROOD, ORANJE], [ROOD, GEEL, ROOD, ORANJE, ROZE, GEEL], [WIT, ROOD, GEEL, WIT, ORANJE, ROOD], [ROOD, WIT, ROOD, ROZE, WIT, ORANJE], [ROOD, GEEL, ORANJE, ROOD, GEEL, ROZE]]; // dek 1 tot en met 6
  function bloem() { // één bloem van acht bladen in twee lagen; kijkt naar +z
    const P = [], N = [], I = [], K = [], blad = (a, r, b, z0, z1) => { const c = Math.cos(a), s = Math.sin(a), q = P.length / 3, punt = (u, v, z) => { P.push(c * u - s * v, s * u + c * v, z); const n = V3(c * .35 * (z1 > z0 ? -1 : 1), s * .35 * (z1 > z0 ? -1 : 1), 1).normalize(), d = (.34 + .66 * Math.min(1, u / r)) * (z1 > .3 ? 1 : .78); N.push(n.x, n.y, n.z); K.push(d, d * d, d * d); }; punt(.12, 0, z0); punt(r * .6, b, lerp(z0, z1, .55)); punt(r, b * .45, z1); punt(r, -b * .45, z1); punt(r * .6, -b, lerp(z0, z1, .55)); I.push(q, q + 1, q + 4, q + 1, q + 2, q + 4, q + 2, q + 3, q + 4); };
    for (let i = 0; i < 8; i++) blad(i / 8 * TAU, 1, .36, .0, .18); for (let i = 0; i < 7; i++) blad((i + .5) / 7 * TAU, .68, .27, .16, .5);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
  }
  function krans(d, groep, dek) {
    const A = d.huid.geometry.attributes.position, { x, y, nx, ny } = PLEK, K = []; for (let i = 0; i < A.count; i++) { const a = A.getX(i) - x, b = A.getY(i) - y, s = a * nx + b * ny, u = b * nx - a * ny, z = A.getZ(i), r = Math.hypot(u, z); if (Math.abs(s) < .035 && r < .13) K.push([i, s, Math.atan2(z, u), r]); }
    if (K.length < 12) return null; const L = [], per = 19; for (let i = 0; i < per * 2; i++) { const rij = i % 2, w = (i / (per * 2)) * TAU - Math.PI, s = rij ? .014 : -.014; let b = null, m = 9; for (const q of K) { let h = Math.abs(q[2] - w); if (h > Math.PI) h = TAU - h; const f = h * q[3] + Math.abs(q[1] - s) * .8; if (f < m) { m = f; b = q; } } if (b) L.push({ v: b[0], rij, w, i }); }
    const n = L.length, mat = (c, o = {}) => Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: c, roughness: .75, side: THREE.DoubleSide, ...o })), maak = (g, m, k) => { const q = new THREE.InstancedMesh(g, m, k); q.castShadow = true; q.frustumCulled = false; groep.add(q); return q; };
    const B = maak(bloem(), mat('#ffffff', { vertexColors: true }), n), H = maak(new THREE.SphereGeometry(.24, 8, 6).scale(1, 1, .6), mat('#8a5a12'), n), G = maak(new THREE.SphereGeometry(1, 7, 5).scale(.4, 1, .12).translate(0, .8, 0), mat('#4b7f3a'), n * 2), C = new THREE.Color(), KL = TINT[dek] || TINT[0]; L.forEach((q, i) => { const k = (i >> 1) + q.rij * 3; B.setColorAt(i, C.set(KL[k % KL.length]).multiplyScalar(.86 + .14 * toev(i, 1))); for (const j of [0, 1]) G.setColorAt(i * 2 + j, C.setScalar(.7 + .5 * toev(i, 7 + j))); });
    const M = new THREE.Matrix4(), X = V3(), Y = V3(), Z = V3(), p = L.map(() => V3()), mid = V3(), as = V3(), u = V3(), S = V3(), s0 = V3(), Q = new THREE.Quaternion(), zet = (m, i, pos, z, draai, maat) => { Z.copy(z).normalize(); X.crossVectors(Math.abs(Z.y) > .9 ? s0.set(1, 0, 0) : OP, Z).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); Q.setFromRotationMatrix(M).multiply(Q2.setFromAxisAngle(AZ, draai)); M.compose(pos, Q, S.set(maat, maat, maat)); m.setMatrixAt(i, M); }, Q2 = new THREE.Quaternion(), AZ = V3(0, 0, 1);
    return {
      B, H, G, stap() {
        mid.set(0, 0, 0); L.forEach((q, i) => { d.vachtPunt(q.v, p[i]); mid.add(p[i]); }); mid.multiplyScalar(1 / n); const a = V3(), b = V3(); L.forEach((q, i) => (q.rij ? a : b).add(p[i])); as.copy(a).sub(b).normalize(); // as: van het dek naar de kop
        L.forEach((q, i) => { u.copy(p[i]).sub(mid); u.addScaledVector(as, -u.dot(as)).normalize(); const diep = Math.max(0, -u.y), m = .0235 + .005 * toev(i, 2), pos = p[i].addScaledVector(u, .010 + .012 * diep).addScaledVector(as, (q.rij ? .006 : -.006)); pos.y -= .006 * diep; const z = u.clone().addScaledVector(as, (q.rij ? .55 : -.35) + .5 * (toev(i, 3) - .5)); z.y += .18; zet(B, i, pos, z, toev(i, 4) * TAU, m); zet(H, i, pos.clone().addScaledVector(Z, m * .3), z, 0, m); for (const j of [0, 1]) zet(G, i * 2 + j, pos.clone().addScaledVector(u, -.004).addScaledVector(as, (q.rij ? 1 : -1) * .008), u.clone().addScaledVector(as, q.rij ? .9 : -.9), (toev(i, 5 + j) + j) * Math.PI, .017 + .006 * toev(i, 9 + j)); });
        for (const m of [B, H, G]) m.instanceMatrix.needsUpdate = true;
      }
    };
  }

  /* ---------- snippers: het publiek scheurt zijn programmaboekje in stukjes ---------- */
  function snippers(groep, max) {
    const g = new THREE.PlaneGeometry(.062, .044), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, side: THREE.DoubleSide }), max), C = new THREE.Color(), KL = ['#fbf7e8', '#f7e7a6', '#f2c01e', '#fbf7e8', '#d3202b'], L = Array.from({ length: max }, () => ({ p: V3(0, -5, 0), v: V3(), w: 0, a: 0, op: 0 })); let nr = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), een = V3(1, 1, 1); for (let i = 0; i < max; i++) m.setColorAt(i, C.set(KL[i % KL.length])); m.frustumCulled = false; groep.add(m);
    return {
      m, gooi(p, v) { const q = L[nr++ % max]; q.p.copy(p); q.v.copy(v); q.w = 3 + Math.random() * 7; q.a = Math.random() * 6; q.op = 1; },
      stap(dt) { L.forEach((q, i) => { if (q.op === 1) { q.a += q.w * dt; q.v.y -= 5.2 * dt; const r = Math.exp(-2.1 * dt); q.v.multiplyScalar(r); q.v.x += Math.sin(q.a * .8 + i) * .9 * dt; q.v.z += Math.cos(q.a * .7 + i) * .9 * dt; if (q.v.y < -.95) q.v.y = -.95; q.p.addScaledVector(q.v, dt); if (q.p.y < .012) { q.p.y = .012; q.op = 2; } } if (q.op < 3) { E.set(q.op === 2 ? -Math.PI / 2 : q.a, q.a * .6, q.op === 2 ? i : q.a * .3); M.compose(q.p, Q.setFromEuler(E), een); m.setMatrixAt(i, M); if (q.op === 2) q.op = 3; } }); m.instanceMatrix.needsUpdate = true; }
    };
  }

  /* x: zoals bij Sfeer. lijst[0]: { h: de winnaar, dek: nummer van zijn dek } */
  function maak(x) {
    const { S, b, G, stil, regen = 0, nat = 0, cam } = x, W = Spel.BREED, { L, R } = b, sf = L + Math.PI * R + L * (b.f || .85), groep = new THREE.Group(), q = x.lijst[0], licht = Kwaliteit.k === 'licht'; S.add(groep);
    const plek = (s, lat, y = 0) => { const p = Baan3D.plek(b, s, lat); return V3(p.x, y, p.z); }, S0 = sf - 15, LAT = W - 1.3;
    const d = x.hond(q.h, { dek: q.dek, halsband: q.h.echt ? '#c4222c' : undefined }), p = x.persoon(3, { fijn: 1, ...(x.eigen?.jas ? { jas: x.eigen.jas } : {}) }), jury = x.persoon(8, { fijn: 1 }), lijn = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: x.eigen?.lijn || '#5a2f1d', roughness: .7 }))); lijn.castShadow = true; if (nat) d.natVuil(.16, .5 * nat); S.add(d.groep); groep.add(p, jury, lijn);
    const kr = krans(d, groep, q.dek), pap = snippers(groep, licht ? 180 : 520); if (G.userData.kist) G.userData.kist.visible = false; for (const h of G.userData.hokken || []) { let dicht = false; for (let s = sf - 32; s < sf + 16; s++) if (h.position.distanceTo(plek(s, LAT)) < 5.5) dicht = true; if (dicht) h.visible = false; }
    const T = DUUR.reduce((a, t) => a + t, 0), F = { groep, honden: [d], t: 0, duur: T, shot: '', nr: -1, sprong: false, op: 1, zacht: 1, c: V3(), l: V3(), f: 40, schaduw: [V3(), 12], feest: .05, zwaaien: 0 }, wijd = (f, k = 1.7) => cam.aspect < 1.3 ? 114.6 * Math.atan(Math.tan(f / 114.6) * Math.min(k, 1.3 / cam.aspect)) : f; const laag = cam.aspect > 1.9 ? .14 : 0; /* een liggende telefoon: de knoppen staan voor de onderkant van het beeld */ let fase = 0, w = 0, tz = 9, bewogen = 0, uit = 0, blaf = 2, gooit = 0;
    const pad = t => { const s = S0 + (stil ? 6 : Math.max(0, t - DUUR[0]) * LOOP), a = Baan3D.plek(b, s, LAT); return { s, p: V3(a.x, 0, a.z), h: a.h }; };
    const richt = h => ({ f: V3(Math.cos(h), 0, -Math.sin(h)), n: V3(-Math.sin(h), 0, -Math.cos(h)) }); // f: vooruit, n: naar het middenterrein
    const knoop = () => { d.groep.updateMatrixWorld(true); p.updateMatrixWorld(true); const a = d.mond(.2, .515), e = p.userData.vuist(); lijn.scale.y = a.distanceTo(e); lijn.position.copy(a).lerp(e, .5); lijn.quaternion.setFromUnitVectors(OP, e.sub(a).normalize()); };
    const arm = (t, k) => { const zw = Math.sin(t * 7.2), h = V3(.2, 1.79 + .03 * Math.sin(t * 2.3), .37 + .085 * zw); return [null, { p: p.localToWorld(h), w: k, v: k > .35 ? 'open' : null, el: V3(.25, -.25, 1), po: V3(.12, 1, .1 + .45 * zw), du: V3(0, .1, -1) }]; };
    const SHOT = {
      // de krans zit om, de baas staat erbij en iemand van de jury klapt
      krans(t, D, a, o) { const k = stil ? .7 : vlak(t / (D * .8)), g = d.groep.position; F.c.copy(g).addScaledVector(o.f, lerp(1.5, 2.9, k)).addScaledVector(o.n, lerp(.62, 1.25, k)); F.c.y = lerp(.58, 1.2, k); F.l.copy(g).addScaledVector(o.f, lerp(.2, -.1, k)).addScaledVector(o.n, lerp(0, -.3, k)); F.l.y = lerp(.52, .98, k); F.f = wijd(lerp(34, 40, k), 1.5); F.zacht = .5; },
      // meelopen over het gras, met het publiek erachter
      langs(t, D, a, o) { const k = stil ? .5 : vlak(t / D); F.c.copy(a.p).addScaledVector(o.n, lerp(4.7, 3.9, k)).addScaledVector(o.f, lerp(2.3, 1, k)); F.c.y = lerp(1.5, 1.15, k); F.l.copy(a.p).addScaledVector(o.n, .25).addScaledVector(o.f, lerp(.5, .3, k)); F.l.y = lerp(.95, .86, k); F.f = wijd(38, 1.5); F.zacht = .6; },
      // van voren: de mensen langs de reling en jullie, steeds dichterbij
      voor(t, D, a, o) { const k = stil ? .5 : t / D; F.c.copy(a.p).addScaledVector(o.f, lerp(5.8, 3.9, k)).addScaledVector(o.n, lerp(1.2, 1, k)); F.c.y = lerp(.8, .95, k); F.l.copy(a.p).addScaledVector(o.n, .15); F.l.y = lerp(1.1, .9, k); F.f = wijd(36, 1.4); F.zacht = .4; },
      // de camera blijft achter en gaat omhoog: jullie lopen weg langs de mensen
      na(t, D, a, o) { const k = stil ? .5 : vlak(t / D), m = pad(T - D); F.c.copy(m.p).addScaledVector(o.f, lerp(-2.9, -1.6, k)).addScaledVector(o.n, lerp(1.2, 2.1, k)); F.c.y = lerp(1.1, 3.3, k); F.l.copy(a.p).addScaledVector(o.f, lerp(1.2, 1.8, k)).addScaledVector(o.n, lerp(0, -.3, k)); F.l.y = lerp(1.0, .7, k); F.f = wijd(42, 1.45); F.zacht = .35; }
    };
    // de mensen langs de reling gooien snippers: een handvol bij elke zwaai, en een paar uit zichzelf
    const gooi = (n, s) => { for (let i = 0; i < n; i++) { const c = plek(s + (Math.random() - .45) * 9, W + 1.5 + Math.random() * 1.4, 1.8 + Math.random() * .5), o = richt(Baan3D.plek(b, s, W).h); pap.gooi(c, o.n.clone().multiplyScalar(2.4 + Math.random() * 6.4).add(V3((Math.random() - .5) * 2, 3 + Math.random() * 3, (Math.random() - .5) * 2))); } };
    F.zwaai = () => { tz = 0; uit = 0; F.zwaaien++; gooit = regen ? 30 : licht ? 70 : 190; F.feest = .17; Natuur3D.klok.uE.value = 1; return F.zwaaien; };
    F.stap = dt => {
      if (F.op) F.t += dt; let t = Math.min(F.t, T - 1e-3), i = 0; while (i < 3 && t >= DUUR[i]) t -= DUUR[i++]; const n = NAAM[i], nieuw = i !== F.nr; if (nieuw) { F.nr = i; F.shot = n; F.sprong = true; } else if (n === 'voor' && t > 5.2 && F.shot === 'voor') F.shot = 'kiek'; // het mooiste moment, vlak na de finishboog: dan maakt iemand langs de reling een foto
      const a = pad(F.t), o = richt(a.h), rijdt = n === 'krans' || stil ? 0 : vlak(n === 'langs' ? t / .9 : 1), v = LOOP * rijdt; tz += dt; const wil = tz < ZWAAI || n === 'krans' && t > 2.3 && t < 4.3 ? 1 : 0; w = clamp(w + (wil ? 1 : -1) * dt / .38, 0, 1); const k = vlak(w);
      fase += dt * v / 1.29; p.position.copy(a.p); p.rotation.y = n === 'krans' ? a.h + .32 : a.h; p.updateMatrixWorld(true); p.userData.stap(fase, .75 * v / 1.2, .02, .3, 1, k > 0 ? arm(F.t, k) : null, k > 0 ? { kijk: V3(3, 1.5, lerp(-.3, 1.9, k)) } : null);
      const g = d.groep; d.kijk = 0; if (v > .02) d.loop(dt, v); else d.stand(dt, .5); g.position.copy(a.p).addScaledVector(o.f, .5).addScaledVector(o.n, STAP + Math.sin(fase * 1.3) * .05); g.rotation.y = n === 'krans' ? a.h + .2 : a.h; d.B.st1.rotation.x = Math.sin(F.t * 10.5) * .42; knoop();
      jury.visible = n === 'krans' || n === 'langs' && t < 3; jury.position.copy(plek(S0 - 1.15, LAT - .5)); jury.rotation.y = a.h - .5; if (jury.visible) jury.userData.zet({ ...jury.userData.klap(F.t), buk: .03, kijk: V3(2.5, 1.2, -.2) });
      F.blik = [g.position]; F.klapt = clamp(.45 + F.feest * 3.4, 0, 1); // iedereen kijkt naar de winnaar en klapt, het hardst als hij zwaait
      F.feest = Math.max(n === 'na' ? .06 : .075, F.feest - dt * .035); Natuur3D.klok.uE.value = clamp(.55 + F.feest * 2.6, 0, 1);
      if (dt > 1e-4) { if (gooit > 0) { const m = Math.min(gooit, Math.max(1, Math.round(dt * 210))); gooit -= m; gooi(m, a.s + 2); } bewogen += dt; if (!regen && bewogen > .3) { bewogen = 0; gooi(1, a.s + 3); } if ((blaf -= dt) < 0) { blaf = 3.5 + Math.random() * 3; x.zegt(d, 'woef', .5); } }
      if (kr) kr.stap(); pap.stap(Math.min(dt, .05)); F.schaduw = [a.p.clone().addScaledVector(o.f, 1.5), n === 'na' ? 15 : 9]; SHOT[n](t, DUUR[i], a, o); F.l.y -= laag; F.f += laag * 30; return F;
    };
    F.klaar = () => F.t >= T; return F;
  }
  return { maak, NAAM, DUUR };
})();
