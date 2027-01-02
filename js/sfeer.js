/* Sfeer: het filmpje bij aankomst op de renbaan (wens van Jeroen, 25-12-2026). Eerst het herkenningspunt van deze baan (js/herken.js, 2-1-2027), dan vijf shots: de baan van bovenaf, bezoekers en eigenaren
   met hun honden achter het publiek, het publiek langs de reling, de honden die de baan mogen bekijken, en tot slot je eigen hond. */
const Sfeer = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, vlak = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const DUUR = [3, 6, 5.2, 3.8, 5.4, 5], NAAM = ['plek', 'boven', 'plein', 'publiek', 'parade', 'hond'], LOOP = 1.15, OP = V3(0, 1, 0);
  const BAND = ['#c4222c', '#2f5f8f', '#d8a92a', '#2f6b46', '#7a4a78', '#1f1f1f'];
  const STAP = .64, hoofd = V3(0, 1.62, 0); // STAP: zo ver loopt de hond naast zijn baas

  /* x: { S, b, G: de baan, hond(h, o), persoon(i, o), aai(w, r, a), zegt(d, s, v), lijst: [{ h, mij }], stil } */
  function maak(x) {
    const { S, b, G, lijst, stil, regen = 0, nat = 0 } = x, W = Spel.BREED, { L, R } = b, B = Math.PI * R, sf = L + B + L * (b.f || .85), fx = G.userData.fx, groep = new THREE.Group(), licht = Kwaliteit.k === 'licht', honden = [], paren = []; S.add(groep);
    const P = (s, lat, y = 0) => { const p = Baan3D.plek(b, s, lat); return V3(p.x, y, p.z); };
    const lijnMat = Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: '#5a2f1d', roughness: .7 })), eigenLijn = x.eigen?.lijn ? Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: x.eigen.lijn, roughness: .7 })) : lijnMat, nieuweLijn = mij => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), mij ? eigenLijn : lijnMat); m.castShadow = true; groep.add(m); return m; };
    const paar = (q, i, o = {}) => { const d = x.hond(q.h, { halsband: q.mij && q.h.echt ? '#c4222c' : BAND[i % 6] }), p = x.persoon(q.mij ? 3 : [0, 4, 7, 1, 11, 8, 5][i % 7], q.mij || o.fijn ? { fijn: 1, ...(q.mij && x.eigen?.jas ? { jas: x.eigen.jas } : {}) } : undefined); if (nat) d.natVuil(.08 + (q.h.zaad || i) % 5 * .03, .5 * nat); S.add(d.groep); groep.add(p); honden.push(d); const r = { d, p, q, i, lijn: nieuweLijn(q.mij), fase: i * .37 }; paren.push(r); return r; };
    const zien = (r, v) => { r.d.groep.visible = r.p.visible = r.lijn.visible = v; };
    const knoop = r => { r.d.groep.updateMatrixWorld(true); r.p.updateMatrixWorld(true); const a = r.d.mond(.2, .515), e = r.p.userData.vuist(); r.lijn.scale.y = a.distanceTo(e); r.lijn.position.copy(a).lerp(e, .5); r.lijn.quaternion.setFromUnitVectors(OP, e.sub(a).normalize()); };
    // lopen: de hond een pas voor zijn baas uit, aan zijn linkerkant
    const loopt = (r, dt, pt, h, v) => { const f = V3(Math.cos(h), 0, -Math.sin(h)), n = V3(-Math.sin(h), 0, -Math.cos(h)); r.fase += dt * v / 1.29; r.p.position.copy(pt); r.p.rotation.y = h; r.p.userData.stap(r.fase, .75 * v / 1.2, .02, .3, 1); r.d.kijk = 0; r.d.loop(dt, v); r.d.groep.position.copy(pt).addScaledVector(f, .5).addScaledVector(n, STAP + Math.sin(r.fase * 1.3 + r.i) * .06); r.d.groep.rotation.y = h; knoop(r); };
    const staat = (r, dt, kijk = 0, onrust = .4) => { r.d.kijk = 0; r.d.stand(dt, onrust); r.d.B.nek.rotation.y += kijk * .5; r.d.B.kop.rotation.y += kijk * .5; };
    // een baas die staat te praten: hij kijkt de ander aan en zijn vrije hand praat mee
    const praat = (p, t, naar, i, lijn) => { p.updateMatrixWorld(true); const s0 = Math.min(1, 1.7 * Math.max(0, Math.sin(t * .8 + i * Math.PI))), spreekt = s0 * s0 * (3 - 2 * s0), pr = p.userData.praat(t, i, spreekt); p.userData.zet({ heup: V3(.012 * Math.sin(t * .7 + i), .93, .02 * Math.sin(t * .5 + i * 2)), buk: .015, hand: [lijn ? V3(.2, .96, -.2) : regen ? V3(.17, 1.2, -.12) : V3(.07 + .012 * Math.sin(t * .9), .925, -.262), pr.hand], duim: [null, pr.duim], pols: [null, pr.pols], vinger: [null, pr.vinger], g: [1, spreekt], knak: pr.knak, vuist: [lijn || regen ? 1 : 0, 0], kijk: p.worldToLocal(naar.clone()).add(V3(0, .02 * Math.sin(t * 1.9 + i), 0)) }); };

    // wie er zijn: je eigen hond voorop, en een paar honden die je vandaag tegenkomt
    const eigen = lijst.filter(q => q.mij).slice(0, 2), rest = lijst.filter(q => !q.mij), parade = [...eigen, ...rest.splice(0, (licht ? 3 : 5) - eigen.length)].map((q, i) => paar(q, i)), plein = rest.splice(0, licht ? 1 : 3).map((q, i) => paar(q, i + 3, { fijn: 1 })), ander = plein.length ? [2, 10, 6].slice(0, licht ? 1 : 3).map(i => { const p = x.persoon(i, { fijn: 1 }); groep.add(p); if (regen) { const q = Regen3D.losseParaplu(i); q.position.set(.2, 1.97, -.12); q.rotation.set(.06, i, .05); p.add(q); } return p; }) : [];
    const kist = G.userData.kist; if (kist) kist.visible = false; const bij = (h, s0, s1) => { for (let s = s0; s < s1; s += 1) if (h.position.distanceTo(P(s, 3.4)) < 5) return true; return false; }; for (const h of G.userData.hokken || []) h.visible = !bij(h, sf - 24, sf + 10);
    const pl = G.userData.plein, a = pl ? pl.a : 0, u = V3(Math.cos(a), 0, -Math.sin(a)), w = V3(Math.sin(a), 0, Math.cos(a)), hier = (i, j, y = 0) => V3(pl.x, y, pl.z).addScaledVector(u, i).addScaledVector(w, j); // u: naar rechts in beeld, w: naar de camera toe
    const zicht = globalThis.Herken?.kijk(b), rij = NAAM.map((n, i) => [n, DUUR[i] * (n === 'plek' ? zicht?.length || 0 : 1)]).filter(q => q[1]).filter(([n]) => n !== 'plein' || pl && plein.length).filter(([n]) => n !== 'parade' || parade.length > 1).filter(([n]) => n !== 'hond' || parade.length), totaal = rij.reduce((q, r) => q + r[1], 0), hx = L / 2 + R + W + 6, hz = R + W + 6;
    const F = { groep, honden, t: 0, duur: totaal, shot: '', nr: -1, sprong: false, op: 1, zacht: 1, c: V3(), l: V3(), f: 40, schaduw: [V3(), 20] };
    const wijd = (f, k = 1.7) => cam.aspect < 1.3 ? 114.6 * Math.atan(Math.tan(f / 114.6) * Math.min(k, 1.3 / cam.aspect)) : f, cam = x.cam; let blaf = 1.5;

    const SHOT = {
      // het herkenningspunt: een, twee of drie stille beelden na elkaar, met een camera die heel langzaam opzij schuift
      plek(t, T, nieuw) { const d = T / zicht.length, i = Math.min(zicht.length - 1, Math.floor(t / d)), [c, l, f] = zicht[i], u = stil ? 0 : t / d - i - .5, dx = l[0] - c[0], dz = l[2] - c[2], n = Math.hypot(dx, dz); if (nieuw || F.beeld !== i) { F.beeld = i; F.sprong = true; } F.c.set(c[0] - dz / n * u * 3, c[1] + u * .5, c[2] + dx / n * u * 3); F.l.set(...l); F.f = wijd(f); F.zacht = .12; if (nieuw) F.schaduw = [V3(0, 0, 0), hx + 14, 190]; },
      // van hoog boven de baan in één beweging naar de finish. Op een staand scherm ligt de baan in de lengte
      boven(t, T, nieuw) {
        const k = stil ? .02 : .05 * t / T + .95 * vlak((t / T - .24) / .76), staand = cam.aspect < 1, f = lerp(staand ? 52 : 46, wijd(44), k), tf = Math.tan((staand ? 52 : 46) / 114.6), D = Math.max((staand ? hz : hx) / (tf * cam.aspect), (staand ? hx : hz) * .9 / tf) * 1.06, eind = P(sf - 13, -14); eind.y = 7.5;
        const van = staand ? V3(-D * .55, D * .84, D * .1) : V3(-D * .12, D * .84, -D * .55), m = lerp(0, 1, k); F.c.set(lerp(van.x, eind.x, m), Math.exp(lerp(Math.log(van.y), Math.log(eind.y), m)), lerp(van.z, eind.z, Math.pow(m, 1.25))); const doel = P(sf + 2, W + 2, 1.4); F.l.set(lerp(staand ? -4 : 0, doel.x, Math.pow(m, .8)), lerp(0, doel.y, m), lerp(staand ? 0 : -7, doel.z, Math.pow(m, .8))); F.f = f; F.zacht = .12;
        if (nieuw) F.schaduw = [V3(0, 0, 0), hx + 14, 190];
      },
      // achter het publiek: iemand aait zijn hond, twee mensen praten bij, en er komt nog iemand aan met zijn hond
      plein(t, T, nieuw, dt) {
        const [q1, q2, q3] = plein, T0 = F.t; for (const r of plein) zien(r, true); ander.forEach(p => { p.visible = true; });
        { const p = q1.p; p.position.copy(hier(-2.35, -.1)); p.rotation.y = a - .12; const m = ander[0]; m.position.copy(hier(-1.15, -.42)); m.rotation.y = a + Math.PI + .3; q1.d.groep.position.copy(hier(-1.95, .62)); q1.d.groep.rotation.y = a - .5; staat(q1, dt, .5 * Math.sin(T0 * .8)); praat(p, T0, m.position.clone().add(hoofd), 0, 1); praat(m, T0, p.position.clone().add(hoofd), 1); knoop(q1); }
        if (q2) { const g = q2.d.groep; g.position.copy(hier(1.75, .55)); g.rotation.y = a + Math.PI; q2.d.kijk = 0; q2.d.stand(dt, .15); q2.p.rotation.y = a + Math.PI; if (!q2.film) { q2.p.position.copy(hier(1.85, -.3)); q2.p.userData.stap(0, 0, .02, .3, 1); q2.film = { d: q2.d, p: q2.p, lijnP: q2.d.vachtPunten([[.075], [.04], [.005], [-.03], [-.065], [-.1], [-.135], [-.17]]) }; q2.p.updateMatrixWorld(true); } q2.film.dt = dt; x.aai(q2.film, 3.6 + t, 1); knoop(q2); const m = ander[1]; m.position.copy(hier(.45, -.85)); m.rotation.y = a - .75; praat(m, T0 * .8, hier(1.7, -.1, 1.0), 1); }
        if (q3) { const s = stil ? 0 : t * LOOP; loopt(q3, dt, hier(3.9 - s, -1.75), a + Math.PI, stil ? .0001 : LOOP); const m = ander[2]; m.position.copy(hier(3.5, .1)); m.rotation.y = a + Math.PI - .5; praat(m, T0, hier(1.7, -.1, 1.0), 0); }
        const k = stil ? .5 : t / T, een = plein.length < 2, staand = cam.aspect < 1; /* op een staand scherm schuift het beeld langs de mensen */ F.c.copy(hier(een ? lerp(-2.3, -1.1, k) : staand ? lerp(-1.9, 1.9, vlak(k)) : lerp(-.95, .95, k), pl.ver, 1.32)); F.l.copy(hier(een ? -1.7 : staand ? lerp(-1.75, 1.7, vlak(k)) : lerp(-.15, .1, k), 0, .86)); F.f = staand ? 44 : wijd(37, 1.6); F.zacht = .5; if (nieuw) F.schaduw = [hier(0, 0), 13];
      },
      // langs het publiek aan de reling
      publiek(t, T, nieuw) { const k = stil ? .5 : t / T, s = sf + lerp(-9, -4.5, k); F.c.copy(P(s, W - 2.9, 1.5)); F.l.copy(P(s + 5.2, W + 3, 1.25)); F.f = wijd(36, 1.5); F.zacht = .7; if (nieuw) F.schaduw = [P(sf - 4, W + 1), 17]; },
      // de honden mogen de baan bekijken: ze stappen achter elkaar over het rechte stuk
      parade(t, T, nieuw, dt) {
        const s0 = sf - 17.5 + (stil ? 2.5 : t * LOOP); parade.forEach((r, i) => { zien(r, true); const s = s0 - i * 2.5, lat = i % 2 ? 3.6 : 2.3, p = Baan3D.plek(b, s, lat); loopt(r, dt, V3(p.x, 0, p.z), p.h, stil ? .0001 : LOOP); if (i % 2) { r.d.B.nek.rotation.y += .3; r.d.B.kop.rotation.y += .3; } });
        F.c.copy(P(s0 + 3.5, .55, .92)); F.l.copy(P(s0 - 2.6, 2.75, .78)); F.f = wijd(40, 1.45); F.zacht = .6; F.schaduw = [P(s0 - 3, 3), 13];
      },
      // je eigen hond kijkt over de baan uit, en de camera stijgt achter hem op
      hond(t, T, nieuw, dt) {
        const r = parade[0], s = sf - 12, p = Baan3D.plek(b, s, 1.9), h = p.h, f = V3(Math.cos(h), 0, -Math.sin(h)), n = V3(-Math.sin(h), 0, -Math.cos(h)), g = r.d.groep, d0 = V3(p.x, 0, p.z); zien(r, true); g.position.copy(d0); g.rotation.y = h; staat(r, dt, -.9 * vlak((t - .7) / .8) * (1 - vlak((t - 2.6) / .8)), .5); r.p.position.copy(d0).addScaledVector(n, -.62).addScaledVector(f, -.12); r.p.rotation.y = h; r.p.userData.zet({ hand: [V3(.2, .94 + .008 * Math.sin(t * 1.4), -.2), V3(.06 + .012 * Math.sin(t * .8), .925, .262)], vuist: [1, 0], buk: .02, heup: V3(.01 * Math.sin(t), .93, .015 * Math.sin(t * .7)), kijk: V3(6, 1.5 - .25 * vlak((t - 1) / 1) * (1 - vlak((t - 3) / 1)), -.6) }); knoop(r);
        parade.slice(1).forEach((q, i) => { zien(q, true); const z = Baan3D.plek(b, s + 5.5 + i * 3.1 + (stil ? 0 : t * LOOP), i % 2 ? 4.9 : 3.4); loopt(q, dt, V3(z.x, 0, z.z), z.h, stil ? .0001 : LOOP); });
        const k = stil ? .55 : vlak(t / T); F.c.copy(d0).addScaledVector(f, lerp(-1.9, -5.6, k)).addScaledVector(n, lerp(.75, 1.1, k)); F.c.y = lerp(.52, 3.1, k); F.l.copy(d0).addScaledVector(f, lerp(1.2, 7, k)).addScaledVector(n, lerp(-.1, -1, k)); F.l.y = lerp(.66, 1.0, k); F.f = wijd(42, 1.45); F.zacht = .45; if (nieuw) F.schaduw = [P(s + 3, 3), 16];
      }
    };
    F.stap = dt => {
      if (F.op) F.t += dt; let t = Math.min(F.t, totaal - 1e-3), i = 0; while (i < rij.length - 1 && t >= rij[i][1]) t -= rij[i++][1]; const [n, T] = rij[i], nieuw = i !== F.nr; if (nieuw) { F.nr = i; F.shot = n; F.sprong = true; for (const r of paren) zien(r, false); ander.forEach(p => { p.visible = false; }); }
      SHOT[n](t, T, nieuw, dt); if (dt > 1e-4 && (blaf -= dt) < 0) { blaf = 1.6 + Math.random() * 2.6; const l = paren.filter(r => r.d.groep.visible); if (l.length) x.zegt(l[Math.floor(Math.random() * l.length)].d, 'woef', n === 'boven' ? .2 : .5); } return F;
    };
    F.klaar = () => F.t >= totaal; return F;
  }
  return { maak, NAAM };
})();
