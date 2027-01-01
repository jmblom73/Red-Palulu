/* Kant: honden aan de lijn met hun baas langs de baan. Ze blaffen als de haas en de koplopers langskomen.
   Kant.stem() regelt voor elke hond wanneer hij van zich laat horen: blaffen komt in korte reeksen. */
const Kant = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const AANTAL = { licht: 3, hoog: 4, ultra: 6, max: 7 }, BAND = ['#c4222c', '#2f5f8f', '#d8a92a', '#2f6b46', '#7a4a78', '#1f1f1f', '#d9772f'];
  // wie blaft: per seconde een kans op een reeks, daarna 2 tot 5 blaffen kort na elkaar. stil(s): de hond jankt s seconden en blaft er niet doorheen
  function stem() { let n = 0, t = 0, rust = Math.random() * .8; const f = (dt, kans, reeks = 5) => { rust -= dt; if (n > 0) { t -= dt; if (t <= 0) { n--; t = .24 + Math.random() * .3; if (!n) rust = .5 + Math.random() * .9; return true; } return false; } if (rust <= 0 && Math.random() < dt * kans) { n = 1 + Math.floor(Math.random() * reeks); t = 0; } return false; }; f.stil = s => { n = 0; rust = s + .3 + Math.random() * .7; }; return f; }
  // plaatsen in volgorde van belang; het publiek staat al langs het finishrechte stuk
  function plekken(K) {
    const b = K.baan, B = Math.PI * b.R, W = Spel.BREED, bak = K.bak, m = ((K.s0 % K.ronde) + K.ronde) % K.ronde, thuis = b.naast ? b.naast.zij < 0 : (b.thuis && !b.kort) || (K.s0 > 0 && m > b.L && m < b.L + B + b.L && m >= b.L + B - 6), L = b.L, uit = [];
    uit.push({ s: K.s0 + (thuis ? 1.6 : .6), lat: W + 1.75 }); // nooit op het middenterrein (Jeroen, 29-12-2026)
    if (bak) uit.push({ x: bak.x + 3.4, z: bak.z - 4.1, kijk: [bak.x + .55, bak.z] });
    for (const s of [L + B * .52, L * .5, L + B * .86, L * .16, L + B * .2]) uit.push({ s: s < K.s0 + 6 || b.thuis ? s + K.ronde : s, lat: W + 1.75 }); return uit;
  }
  // de renstrook met de uitloper, het starthok en de weg naar de zandbak: daar mag niemand staan
  function vrijeRuimte(K) {
    const b = K.baan, W = Spel.BREED, l = [], seg = (s, a, c, m) => l.push([Baan3D.plek(b, s, a), Baan3D.plek(b, s, c), m]);
    for (let s = K.s0 - 6; s < K.sFin; s += .8) seg(s, 0, W, .9); const v = Math.max(K.s0, 0) + (b.thuis || b.naast ? K.ronde : 0); for (let i = 0; i < K.ronde; i += .8) seg(v + i, 0, W, .9);
    if (K.bak) { const e = Baan3D.plek(b, K.sFin, 0); for (let i = 0; i <= 30; i++) { const x = lerp(e.x, K.bak.x + 1.5, i / 30); l.push([{ x, z: K.bak.z - 2.4 }, { x, z: K.bak.z + 2.4 }, .5]); } }
    return (x, z) => l.every(([a, c, m]) => { const dx = c.x - a.x, dz = c.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a.x - t * dx, z - a.z - t * dz) >= m; });
  }
  function maak(S, K, maakHond, klank) {
    const vrij = vrijeRuimte(K), ruim = (x, z) => vrij(x, z) && !K.inDeWeg?.(x, z, 1) && (!K.vrijePlek || K.vrijePlek(x, z, .8)) && [0, 1, 2, 3].every(i => vrij(x + Math.cos(i * Math.PI / 2) * .72, z + Math.sin(i * Math.PI / 2) * .72)); // ook de baas naast de hond staat vrij
    const b = K.baan, lijst = [], pr = new THREE.Frustum(), pm = new THREE.Matrix4(), bol = new THREE.Sphere(V3(), 1.6), grey = K.ras === 'greyhound';
    plekken(K).slice(0, AANTAL[Kwaliteit.k] || 4).forEach((q, i) => {
      // sla plaatsen over waar de koers niet komt
      if (q.s != null && q.s > K.sFin + 4) return; let x = q.x, z = q.z, yaw;
      // staat iemand in de weg, dan schuift die op, en anders komt er niemand
      let ok = false; for (let n = 0; n < 24 && !ok; n++) { if (q.s != null) { const s = q.s + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 1.6, p = Baan3D.plek(b, s, q.lat); if (ruim(p.x, p.z)) { q.s = s; ok = true; } } else { x = q.x + (n % 6) * .9; z = q.z - Math.floor(n / 6) * 1.1; ok = ruim(x, z); } } if (!ok) return;
      if (q.s != null) { const p = Baan3D.plek(b, q.s, q.lat), r = Baan3D.plek(b, q.s, 3); x = p.x; z = p.z; yaw = Math.atan2(-(r.z - z), r.x - x); } else yaw = Math.atan2(-(q.kijk[1] - z), q.kijk[0] - x);
      const sekse = i % 2 ? 'reu' : 'teef', rit = 1000 + i * 37 + K.d[0].naam.length * 11, gen = Spel.maakGen(50, 12), h = maakHond({ gen, zaad: rit, maat: .94 + Math.random() * .12, bouw: Math.random() * 2 - 1, sekse }, { ras: grey ? 'greyhound' : 'whippet', halsband: BAND[(i + rit) % 7], schaal: (.95 + Math.random() * .1) * (grey ? 1.42 : 1) }), g = h.groep; g.position.set(x, 0, z); g.rotation.y = yaw; S.add(g);
      const baas = Training3D.persoon(((i * 5 + 2 + K.d[0].naam.length) % 12 + 12) % 12 === 3 ? 11 : i * 5 + 2 + K.d[0].naam.length); const zij = i % 2 ? 1 : -1, lx = Math.sin(yaw) * zij * .62 - Math.cos(yaw) * .35, lz = Math.cos(yaw) * zij * .62 + Math.sin(yaw) * .35; baas.position.set(x + lx, 0, z + lz); baas.rotation.y = yaw + zij * .12; S.add(baas);
      const lijn = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: '#5a2f1d', roughness: .7 }))); lijn.castShadow = true; S.add(lijn);
      lijst.push({ h, g, baas, lijn, yaw, x, z, s: q.s, i, blaf: stem(), hap: 0, op: 0, wil: 0, toon: .88 + Math.random() * .3, piep: 0 });
    });
    const zien = (q, v) => { q.g.visible = q.baas.visible = q.lijn.visible = v; };
    return { lijst,
      stap(dt, cam, haas, kop, druk) { // haas en kop: plaatsen in de wereld; druk: 0..1 algemene onrust
        cam.updateMatrixWorld(); pr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        for (const q of lijst) {
          const dh = haas ? Math.hypot(haas.x - q.x, haas.z - q.z) : 999, dk = kop ? Math.hypot(kop.x - q.x, kop.z - q.z) : 999, af = Math.min(dh, dk), doel = clamp(1.25 - af / 40, 0, 1); q.wil = lerp(q.wil, doel, Math.min(1, dt * (doel > q.wil ? 5 : .8)));
          if (q.blaf(dt, .05 + druk * .12 + q.wil * 5)) { const j = q.wil > .55 && Math.random() < .17, g = klank(j ? 'jank' : 'blaf', q.g.position, .75 + .25 * q.wil, q.toon); q.hap = 1; q.huil = j ? 1 : 0; q.hapD = j ? g ? g.duur : .9 : .22; if (j) q.blaf.stil(q.hapD); } else if (q.wil < .5 && !q.hap && Math.random() < dt * (.05 + q.wil * .5)) klank('piep', q.g.position, .5, q.toon);
          bol.center.set(q.x, .8, q.z); const v = pr.intersectsSphere(bol) && cam.position.distanceTo(bol.center) < 95; zien(q, v); if (!v) { q.hap = 0; continue; }
          q.hap = Math.max(0, q.hap - dt / (q.hapD || .22)); q.op = lerp(q.op, q.wil, Math.min(1, dt * 4)); const h = q.h, B = h.B, r = dh < dk ? haas : kop, kant = af < 60 ? clamp(wrap(Math.atan2(-(r.z - q.z), r.x - q.x) - q.yaw), -1.15, 1.15) : 0;
          h.stand(dt, .5 * (1 - q.op)); const k = Hond3D.hap(q.hap, q.huil), sp = q.op * (.5 + .5 * Math.sin(h.t * 7.5 + q.i)); q.g.rotation.y += wrap(q.yaw + kant * .55 - q.g.rotation.y) * Math.min(1, dt * 6); B.nek.rotation.y += kant * .2; B.kop.rotation.y += kant * .22;
          // trekken aan de lijn: voorhand van de grond, poten trappelen; bij elke blaf schiet de kop omhoog
          const til = sp * .34; q.g.rotation.z = til; q.g.position.y = til * .1; for (const s of 'LR') { const w = Math.sin(h.t * 15 + (s === 'L' ? 0 : 2.4)) * .35 * sp; B['boven' + s].rotation.z += sp * .55 + w; B['onder' + s].rotation.z -= sp * .95; } B.nek.rotation.z += -til * .5 + k * (.2 + .22 * (q.huil || 0)) - q.op * .1; B.kop.rotation.z += k * (.24 + .28 * (q.huil || 0)) - til * .35; if (k > .03) h.bek(k * (q.huil ? .8 : 1.1)); B.st1.rotation.x += Math.sin(h.t * 13) * .4 * q.op; B.st1.rotation.z -= q.op * .35;
          q.baas.userData.stap(0, 0, .03 - sp * .09, 1); q.g.updateMatrixWorld(true); q.baas.updateMatrixWorld(true); const a = h.mond(.2, .515), e = q.baas.userData.vuist(); q.lijn.scale.y = a.distanceTo(e); q.lijn.position.copy(a).lerp(e, .5); q.lijn.quaternion.setFromUnitVectors(V3(0, 1, 0), e.sub(a).normalize());
        } },
      weg() { for (const q of lijst) { q.h.weg(); for (const G of [q.baas, q.lijn]) { S.remove(G); G.traverse(m => { m.geometry && m.geometry.dispose(); m.material && m.material.dispose(); m.skeleton && m.skeleton.dispose(); }); } } lijst.length = 0; } };
  }
  return { maak, stem };
})();
