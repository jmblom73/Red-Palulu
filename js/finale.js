/* Finale: wat een finale spannender maakt (Jeroen koos het op 30-12-2026).
   1. Voorstellen: voor een grote finale staan de zes honden met hun baas in een rij op de baan, en komen ze één voor één in beeld met dek, naam en stand.
   2. Krappe finish: liggen de eerste twee vlak bij elkaar, dan zie je de laatste meters daarna traag terug, gefilmd vanaf de finishlijn.
   Alleen beeld: aan de ren, de tijden en de uitslag verandert niets. js/toneel.js speelt de scènes af, js/scherm.js zet de tekst erbij. */
const Finale = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = Spel.clamp, glad = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, OP = () => V3(0, 1, 0);
  const DUUR = 2.7 /* seconden per hond */, REIS = .8 /* zo lang glijdt de camera naar de volgende */, RIJ = 2.1 /* meter tussen twee honden */, LAT = 3.3;
  // in een finale is een halve lengte krap, in een andere ren een kop: zo blijft het iets bijzonders. Gemeten op 950 rennen: ongeveer 1 op de 3 finales en 1 op de 7 andere rennen
  const KRAP = { finale: .75, ren: .35 };
  // het verschil in meters tussen de eerste twee die tellen; 99 als er geen twee zijn
  function marge(K) { const o = K.klaar.filter(d => d.f && !d.val && !d.storen).sort((a, b) => a.f - b.f); return o.length < 2 ? 99 : (o[1].f - o[0].f) * o[1].v0f; }
  const verschil = v => v < .12 ? 'een neus' : v < .35 ? 'een kop' : v < .75 ? 'een halve lengte' : v < 1.35 ? 'één lengte' : '';
  /* x: { S, K, honden, baasjes, P, smal(), rustig } */
  function voorstel(x) {
    const { K, honden, baasjes, P } = x, n = honden.length, s0 = K.sFin - 2.5 - (n - 1) * RIJ, lijnen = honden.map(() => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: '#5a2f1d', roughness: .7 }))); x.S.add(l); return l; });
    const cam = { p: V3(), l: V3(), f: 34 }; let t = 0, weg = false;
    // dek 1 staat het verst van de finish; de camera staat op de binnenbaan en ziet het publiek erachter
    const plek = i => s0 + i * RIJ, kijkt = i => ({ p: P(plek(i) + 1.3, LAT - 2.2, .8), l: P(plek(i) - .22, LAT + .1, x.breed?.() ? .16 : .36) }); // op een liggende telefoon staat de kaart hoger in beeld: dan mikt de camera lager
    const Z = {
      get i() { return Math.min(n - 1, Math.floor(t / DUUR)); }, get u() { return t / DUUR - Z.i; }, cam, soort: 'voor', get af() { return weg; },
      stap(dt) {
        t += dt; if (t >= n * DUUR) { Z.stop(); return; } const i = Z.i, v = t - i * DUUR, c = kijkt(i), q = i && !x.rustig ? glad(v / REIS) : 1, a = i ? kijkt(i - 1) : c, sl = x.rustig ? 0 : (v / DUUR - .5) * .3;
        cam.p.copy(a.p).lerp(c.p, q); cam.l.copy(a.l).lerp(c.l, q); if (sl) { const w = P(plek(i) + 1, LAT).sub(P(plek(i), LAT)); cam.p.addScaledVector(w, -sl * q); } if (q < 1) cam.p.y += .16 * Math.sin(Math.PI * q); cam.f = (x.breed?.() ? 41 : 36) * Math.min(1.3, x.smal() ** .6);
        honden.forEach((h, j) => {
          const a0 = P(plek(j), LAT), a1 = P(plek(j) + .1, LAT), r = Math.atan2(a0.z - a1.z, a1.x - a0.x), in_ = P(plek(j), LAT - 1).sub(a0), g = h.groep, b = baasjes[j]; g.visible = true; g.position.copy(a0); g.rotation.set(0, r, 0); h.kiep.rotation.set(0, 0, 0); h.kiep.position.set(0, 0, 0); h.kijk = lerp(h.kijk || 0, j === i ? -.55 : 0, Math.min(1, dt * 3)); h.stand(dt, .15);
          if (!b) return; b.visible = true; b.position.copy(P(plek(j) - .12, LAT + .72)); b.rotation.set(0, Math.atan2(-in_.z, in_.x) - .35, 0); b.userData.stap(0, 0, .04, .6); g.updateMatrixWorld(true); b.updateMatrixWorld(true); const l = lijnen[j], m = h.mond(.2, .515), e = b.userData.vuist(); l.scale.y = m.distanceTo(e); l.position.copy(m).lerp(e, .5); l.quaternion.setFromUnitVectors(OP(), e.sub(m).normalize());
        });
      },
      stop() { if (weg) return; weg = true; for (const l of lijnen) { x.S.remove(l); l.geometry.dispose(); l.material.dispose(); } for (const b of baasjes) if (b) b.fase = b.amp = b.buk = 0; for (const h of honden) h.kijk = 0; }
    }; return Z;
  }
  /* de herhaling: K is de echte ren, die zolang stilstaat. R is een koers die de band ervan afspeelt */
  function traag(x) {
    const { K, P } = x, R = K.herhaal(), o = K.klaar.filter(d => d.f && !d.val && !d.storen).sort((a, b) => a.f - b.f), [a, b] = o, laatst = K.t - .02, tot = Math.min(laatst, b.f + .34), cam = { p: V3(), l: V3(), f: 20 }; let weg = false;
    Object.assign(R, { wacht: 0, wacht0: K.wacht0, klep: 1, op: 1, mij: K.mij, volg: K.volg, bak: K.bak, naloop: 0, uitloop: 0, omr: null, zand: 1 }); R.zoek(Math.max(.1, a.f - 1.15));
    const lat = (a.latF ?? a.lat) * .5 + (b.latF ?? b.lat) * .5;
    return { K, R, a, b, cam, soort: 'naar', get af() { return weg; }, get binnen() { return R.t >= b.f; }, get tempo() { return x.rustig ? .3 : R.t < a.f - .22 ? .42 : R.t < b.f + .05 ? .1 : .32; },
      stap(dt) { R.stap(dt); const q = R.d[a.i], z = R.d[b.i], voor = Math.max(q.s, z.s), u = glad(1 - (K.sFin - voor) / 12), m = clamp((q.s + z.s) / 2 + .45 * u, K.sFin - 26, K.sFin - .55); cam.p.copy(P(K.sFin, -8.5, 2.3)); cam.l.copy(P(m, lat, .36)); cam.f = clamp(Math.atan(lerp(3.2, 1.6, u) * x.smal() ** .8 / x.beeld() / cam.p.distanceTo(cam.l)) * 114.6, 6, 50); if (R.t >= tot) weg = true; },
      stop() { weg = true; } };
  }
  return { KRAP, DUUR, marge, verschil, voorstel, traag };
})();
