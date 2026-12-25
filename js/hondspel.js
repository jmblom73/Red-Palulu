/* Hondspel: fietsen, tennisbal en sok door de ogen van je hond. Jij stuurt; hoe beter je speelt, hoe meer de training oplevert.
   invoer: { x: -1..1 (links/rechts), gas, rem, hap } ; hap is waar in het ene beeldje waarin je hapt of springt. */
const Hondspel = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), naar = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const UITLEG = {
    fiets: { titel: 'Fietsen door de duinen', doel: 'Blijf naast de fiets, met een losse lijn. De fietser wisselt van tempo.', gas: 'harder lopen', rem: 'inhouden', x: 'naar links en rechts', hap: 'over een tak springen' },
    bal: { titel: 'Tennisbal in de Drunense Duinen', doel: 'Wacht tot de bal echt los is, en sprint dan weg. Vijf worpen.', gas: 'sprinten', x: 'sturen', hap: 'naar de bal happen' },
    sok: { titel: 'Trekken aan een sok', doel: 'Trek als het rustig is. Komt er een ruk, stop dan met trekken en hang naar de andere kant.', gas: 'trekken', x: 'opzij hangen', hap: 'de sok grijpen' }
  };

  // het oog van de hond: iets boven de kop, half vast en half mee met de beweging, zodat je je eigen snuit ziet
  function ogen(d) {
    const p = V3(), l = V3(); let eerst = true, rol = 0;
    return (dt, yaw, kijkY, hoog = 0, neig = 0, mee = .35) => {
      const g = d.groep, s = d.S || 1, c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y); g.updateMatrixWorld(true);
      const vast = V3(g.position.x + c * .30 * s, g.position.y + .735 * s, g.position.z - n * .30 * s), kop = d.mond(.30, .72), doel = vast.lerp(kop, mee); doel.y += hoog;
      const k = V3(doel.x + Math.cos(yaw) * 4, doel.y + kijkY, doel.z - Math.sin(yaw) * 4);
      if (eerst) { p.copy(doel); l.copy(k); eerst = false; } else { const dx = doel.x - p.x, dz = doel.z - p.z; if (Math.hypot(dx, dz) > 6) { p.copy(doel); l.copy(k); } p.x = doel.x; p.z = doel.z; p.y = naar(p.y, doel.y, 16, dt); l.x = k.x; l.z = k.z; l.y = naar(l.y, k.y, 9, dt); }
      rol = naar(rol, neig, 6, dt); return { p: p.clone(), l: l.clone(), f: 64, vast: 1, rol, c: V3(g.position.x + c * 2.5, 0, g.position.z - n * 2.5) };
    };
  }
  const los = (G, m) => { G.add(m); return m; };
  function konijn() { const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#7d6a50', roughness: 1 }), w = new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 1 }), b = (x, y, z, a, c, e, q = m, rz = 0) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), q); s.position.set(x, y, z); s.scale.set(a, c, e); s.rotation.z = rz; s.castShadow = true; G.add(s); }; b(0, .11, 0, .14, .1, .085); b(-.07, .12, 0, .09, .1, .09); b(.15, .19, 0, .065, .055, .045); for (const s of [-1, 1]) { b(.115, .275, .022 * s, .017, .07, .012, m, .35); b(-.08, .03, .06 * s, .07, .025, .025); b(.09, .03, .04 * s, .04, .02, .018); } b(-.16, .13, 0, .035, .035, .035, w); return G; }

  /* ---------- fietsen: uithouding ---------- */
  function fiets(S, d, stof, H) {
    const G = new THREE.Group(), g = d.groep, f = Training3D.fiets(), oog = ogen(d), DUUR = 36, PAD = -2.6, bz = PAD - .35; S.add(G); G.add(f, f.userData.lijn);
    const takM = new THREE.MeshStandardMaterial({ color: '#6b5138', roughness: 1 }), takken = [-62, -28, 6, 40, 72].map((x, i) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, 1.9, 10).rotateX(Math.PI / 2), takM); t.position.set(x + rnd(-6, 6), .05, bz + 1.35); t.rotation.y = rnd(-.2, .2); t.castShadow = true; G.add(t); return { x: t.position.x, m: t, ok: 0 }; });
    const kon = los(G, konijn()); kon.visible = false; let t = 0, bx = -100, bv = 5.2, doelV = 5.2, wissel = 3, x = bx - .9, z = bz + 1.0, vz = 0, v = 5, y = 0, vy = 0, goed = 0, tel = 0, sprong = 0, geteld = 0, kt = 0, volgKon = rnd(7, 10), botsT = 0, zegT = 0; 
    const zeg = (s, n = 1.1) => { H.zeg = s; zegT = n; };
    return { soort: 'fiets', G, baas: () => [V3(bx + 3.3, 1.15, bz + 1.75), V3(lerp(bx, x, .6), .62, lerp(bz, z, .6)), 50], duur: DUUR, H, stap(dt, inv) {
      t += dt; zegT -= dt; wissel -= dt; if (wissel <= 0) { const oud = doelV; doelV = [4.4, 5.4, 6.6, 7.8][Math.random() * 4 | 0]; if (Math.abs(oud - doelV) < .6) doelV = oud > 6 ? 4.6 : 7.4; wissel = rnd(3.4, 5.6); zeg(doelV > oud ? 'De fietser trapt door!' : 'De fietser houdt in.', 1.3); }
      bv += clamp(doelV - bv, -1.7 * dt, 1.7 * dt); bx += bv * dt; const adem = 1; v += (inv.gas ? 5.2 * adem : inv.rem ? -6.5 : inv.houd ? 0 : -2.1) * dt; /* houd: op de tv blijft het tempo gelijk als je niets indrukt */ v = clamp(v, 1.2, 10.5);
      // konijn: de hond wil erheen, jij houdt hem recht
      let lok = 0; volgKon -= dt; if (volgKon <= 0 && !kt && t < DUUR - 5) { kt = 2.6; kon.position.set(x + 13, 0, z + 2.2); zeg('Konijn! Blijf bij de fiets.', 2); H.geluid = 'piep'; } if (kt) { kt = Math.max(0, kt - dt); kon.visible = true; kon.rotation.y = -.75; kon.position.x += 6.6 * dt; kon.position.z += 3.4 * dt; kon.position.y = Training3D.duinH(kon.position.x, kon.position.z) + Math.abs(Math.sin(t * 11)) * .16; lok = 1.15 * Math.sin(Math.min(1, (2.6 - kt) * 2) * Math.PI / 2); if (!kt) { kon.visible = false; volgKon = rnd(7, 11); } }
      vz = naar(vz, inv.x * 2.5 + lok + Math.sin(t * 1.3) * .16, 7, dt); z = clamp(z + vz * dt, bz + .34, bz + 4.4); x += v * dt;
      let rel = x - bx; const zij = z - bz; if (rel < -2.6) { x = bx - 2.6; rel = -2.6; v = Math.max(v, bv); } if (rel > 1.9) { x = bx + 1.9; rel = 1.9; v = Math.min(v, bv); }
      if (zij < .5 && rel > -2 && rel < 1.2) { z += dt * 1.6; if (botsT <= 0) { botsT = 1.2; v *= .8; zeg('Au, het wiel!'); } } botsT -= dt;
      // springen over takken
      if (inv.hap && y <= 0) { vy = 2.75; H.geluid = 'sprong'; } if (vy || y > 0) { vy -= 9.8 * dt; y = Math.max(0, y + vy * dt); if (y <= 0) vy = 0; } let dicht = 0; for (const q of takken) { const a = q.x - x; if (a > 0 && a < 8.5) dicht = a; if (!q.ok && a < .1) { q.ok = 1; geteld++; if (y > .1 || zij > 2.4) sprong++; else { v *= .55; zeg('Au, een tak!'); H.geluid = 'stoot'; } } }
      const in_ = rel > -1.75 && rel < -.05 && zij > .55 && zij < 1.65; tel += dt; if (in_) goed += dt;
      const h = Training3D.duinH(x, z); g.position.set(x - .3, y + h, z); g.rotation.y = naar(g.rotation.y, -Math.atan2(vz, Math.max(v, 3)) * .9, 8, dt); d.kijk = lerp(d.kijk, kt ? -.5 : 0, .06); const f0 = d.fase; d.galop(dt, v, -vz * .05); H.stof(d, f0, v); f.position.set(bx, 0, bz); f.rotation.x = Math.sin(t * 2.6) * .012; f.userData.stap(bx); g.updateMatrixWorld(true);
      const a = f.userData.hand.clone().add(f.position), b = d.mond(.215, .525), strak = clamp((a.distanceTo(b) - 1.1) / 1.2, 0, 1), mi = a.clone().lerp(b, .5); mi.y -= .34 * (1 - strak); const L = f.userData.lijn; L.geometry.dispose(); L.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mi, b), 18, .006, 6); L.material.color.set(in_ ? '#3f9a4d' : '#c4222c');
      H.score = tel ? goed / tel * .85 + .15 * (geteld ? sprong / geteld : 1) : 0; H.deel = t / DUUR; H.goed = in_; H.radar = { rel, zij }; if (zegT <= 0) H.zeg = dicht && y <= 0 ? 'Tak! Spring!' : in_ ? 'Goed zo, losse lijn.' : rel <= -1.75 ? 'Sneller, je hangt achter.' : rel >= -.05 ? 'Rustiger, je trekt.' : zij >= 1.65 ? 'Dichter bij de fiets.' : 'Pas op voor het wiel.';
      H.auto = { x: clamp((bz + 1.05 - z) * 1.4 - lok * .4, -1, 1), gas: rel < -.95 + (bv - v) * .2, rem: rel > -.3, hap: dicht > 0 && dicht < 1.1 }; if (t >= DUUR) H.klaar = 1; const c = oog(dt, g.rotation.y * .6 + .2, -.55, 0, vz * .02); return c; } };
  }

  /* ---------- tennisbal: startsnelheid ---------- */
  function bal(S, d, stof, H) {
    const G = new THREE.Group(), g = d.groep, oog = ogen(d), N = 5, b = los(G, new THREE.Mesh(new THREE.SphereGeometry(.042, 32, 22), new THREE.MeshStandardMaterial({ color: '#d8ea3c', emissive: '#4a5200', roughness: 1 }))), wie = los(G, Training3D.persoon(4, { fijn: 1 })), pijl = los(G, new THREE.Mesh(new THREE.ConeGeometry(.5, .8, 3).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#f5e62a', fog: false }))); b.castShadow = true; S.add(G);
    let nr = 0, st = 'wacht', t = 0, los_ = 0, x, z, r, v, bv = V3(), rt = 0, hapT = 0, schijn = 0, vals = 0, punten = [], sprongen = true, tot = 0;
    const HAND = V3(-14.0, 1.98, -.98); function worp() { st = 'wacht'; t = 0; los_ = rnd(1.5, 3.4); schijn = Math.random() < .5 ? rnd(.6, los_ - .7) : 0; x = -16; z = 0; r = 0; v = 0; vals = 0; hapT = 0; rt = 0; sprongen = true; b.position.copy(HAND); H.zeg = 'Wacht op de bal...'; } worp(); wie.position.set(-14.15, 0, -1.35); wie.rotation.y = 0;
    return { soort: 'bal', G, baas: () => { const ver = clamp((x + 14) / 6, 0, 1); return [V3(-14.9 - ver * .3, 1.95, -2.3), V3(lerp(-13, lerp(x, b.position.x, .35), ver), lerp(.9, .5, ver), lerp(-.2, lerp(z, b.position.z, .35), ver)), lerp(58, clamp(260 / Math.max(6, x + 15), 9, 30), ver)]; }, H, stap(dt, inv) {
      t += dt; tot += dt; hapT -= dt; const mx = x + Math.cos(r) * .42, mz = z - Math.sin(r) * .42;
      if (st === 'wacht') { const u = schijn && t > schijn && t < schijn + .35 ? Math.sin((t - schijn) / .35 * Math.PI) : 0; b.position.set(HAND.x + u * .5 - .25 * Math.max(0, 1 - (los_ - t) * 3), HAND.y + u * .1, HAND.z); if (u > .5) H.zeg = 'Nog niet...'; if (Math.random() < dt * .55) H.geluid = Math.random() < .5 ? 'piep' : 'blaf'; if (inv.gas) { if (!vals) { vals = 1; H.zeg = 'Valse start! Eerst loslaten.'; H.geluid = 'stoot'; } los_ = Math.max(los_, t + .9); }
        if (t >= los_) { st = 'los'; t = 0; bv.set(rnd(9.5, 12.5), rnd(2.2, 4), rnd(-1.6, 2.3)); H.zeg = 'NU!'; H.geluid = 'worp'; } }
      else if (st === 'los') {
        bv.y -= 9.8 * dt; b.position.addScaledVector(bv, dt); const bh = Training3D.duinH(b.position.x, b.position.z) + .036; if (b.position.y < bh) { b.position.y = bh; if (Math.abs(bv.y) > .7) { bv.y = -bv.y * .62; bv.x *= .86; bv.z = bv.z * .86 + rnd(-.5, .5); } else { bv.y = 0; bv.x *= 1 - .75 * dt; bv.z *= 1 - .75 * dt; } } b.rotation.z -= bv.x * dt / .06;
        if (!rt && inv.gas) { rt = Math.max(.01, t); } const doel = inv.gas ? 15 : 0; v += clamp(doel - v, -9 * dt, (9.4 - v * .52) * dt); if (hapT > .25) v *= 1 - .8 * dt; r -= inv.x * (2.5 - v * .07) * dt * (v > .5 ? 1 : 0); x += Math.cos(r) * v * dt; z -= Math.sin(r) * v * dt; z = clamp(z, -5.5, 12);
        const af = Math.hypot(b.position.x - mx, b.position.z - mz), laag = b.position.y - Training3D.duinH(x, z) < .8; if (inv.hap && hapT <= 0) { hapT = .5; H.geluid = 'hap'; } const raak = laag && t > .4 && ((hapT > .2 && af < 1.15) ? 1 : af < .38 ? .5 : 0);
        H.zeg = !rt ? 'NU! Rennen!' : af < 3.2 && laag ? 'Hap!' : v < 5 ? 'Volle vaart!' : 'Achter de bal aan.'; if (raak || t > 8) { const re = vals ? 0 : clamp(1 - (rt - .22) / .75, 0, 1), sn = raak ? clamp(1 - (t - 2) / 3.4, 0, 1) : 0, p = raak ? .4 * re + .45 * sn + .15 * raak : .2 * re; punten.push(p); st = 'na'; t = 0; H.zeg = raak ? `Hebbes! Reactie ${rt.toFixed(2).replace('.', ',')} s.` : 'De bal is weg.'; H.geluid = raak ? 'hebbes' : 'stoot'; b.userData.r = raak; } }
      else { v = Math.max(0, v - 9 * dt); x += Math.cos(r) * v * dt; z -= Math.sin(r) * v * dt; if (t > 1.5) { nr++; if (nr >= N) H.klaar = 1; else worp(); } }
      const h = Training3D.duinH(x, z); g.position.set(x - Math.cos(r) * .3, h, z + Math.sin(r) * .3); g.rotation.y = r; d.kijk = 0; const f0 = d.fase; if (v < .4) d.stand(dt, .1); else { d.galop(dt, v, -inv.x * .1 * Math.min(1, v / 6)); H.stof(d, f0, v); }
      if (st === 'na' && b.userData.r) { g.updateMatrixWorld(true); b.position.copy(d.mond(.475, .585)); }
      { const ver = Math.hypot(b.position.x - x, b.position.z - z); pijl.visible = st === 'los' && ver > 4; pijl.scale.setScalar(ver * .045); b.scale.setScalar(Math.max(1, st === 'los' ? ver * .2 : 1)); pijl.position.copy(b.position); pijl.position.y += ver * .05 + Math.abs(Math.sin(tot * 6)) * ver * .012; }
      wie.userData.stap(0, 0, st === 'wacht' ? 0 : .25, st === 'wacht' ? 0 : 1); if (wie.userData.gooi) wie.userData.gooi(st === 'wacht' ? 1 : 0, wie.worldToLocal(b.position.clone().add(V3(0, -.06, 0))));
      H.score = punten.length ? punten.reduce((a, q) => a + q, 0) / punten.length : 0; H.deel = Math.min(1, (nr + (st === 'na' ? 1 : 0)) / N); H.nr = `Worp ${Math.min(N, nr + 1)} van ${N}`; H.goed = st !== 'wacht'; H.los = st === 'los';
      const hk = Math.atan2(-(b.position.z - z), b.position.x - x); let dr = hk - r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); const afb = Math.hypot(b.position.x - mx, b.position.z - mz); H.auto = { x: clamp(-dr * 2.6, -1, 1), gas: st === 'los' && t > .28 && !(afb < 2 && Math.abs(dr) > .6), hap: afb < 1 };
      const kd = st === 'wacht' ? clamp(dr, -.5, .5) * .55 : clamp(dr, -.4, .4) * .35, c = oog(dt, r + kd, st === 'wacht' ? .25 : -.5, hapT > .2 ? -.12 : 0, inv.x * .05 * Math.min(1, v / 6)); c.sprong = sprongen; sprongen = false; return c; } };
  }

  /* ---------- sok: haasvastheid en felheid ---------- */
  function sok(S, d, stof, H) {
    const G = new THREE.Group(), g = d.groep, oog = ogen(d), DUUR = 34, wie = Training3D.persoon(3, { fijn: 1 }), sk = new THREE.Mesh(new THREE.BufferGeometry(), Training3D.sokMat()); sk.castShadow = true; sk.frustumCulled = false; { const l = [], n = Math.round(Kwaliteit.d.erf * .14); for (let i = 0; i < n; i++) { const r = .25 + Math.pow(Math.random(), .8) * 3.2, q = (Math.random() - .5) * 2.4; l.push([r * Math.cos(q), r * Math.sin(q)]); } G.add(Baan3D.pollen(l, .042)); } G.add(wie, sk); S.add(G); g.position.set(-.16, 0, 0); g.rotation.y = 0; wie.rotation.y = Math.PI;
    let t = 0, vast = 0, greep = 0, meters = 0, ruk = 0, kant = 0, wacht = 2.2, sein = 0, hz = 0, hx = .34, hy = .5, xs = 0, vastT = 0, gromT = .3, zegT = 0, trekT = 0, slip = 0, wx = 1.6, wz = 0, rl = 0, lean = .4, span = 0; const zeg = (s, n = .9) => { H.zeg = s; zegT = n; };
    return { soort: 'sok', G, baas: () => [V3(wx + .45, 1.38, wz + .62), V3(g.position.x + .55, .5, g.position.z), 46], H, duur: DUUR, stap(dt, inv) {
      t += dt; zegT -= dt; xs = naar(xs, inv.x, 9, dt); let tz = 0, tx = .47, ty = .5, goedKant = true;
      if (vast) { vastT += dt; { const fel = inv.gas || ruk > 0; gromT -= dt * (fel ? 3.5 : 1); if (gromT <= 0) { gromT = .5 + Math.random() * 1.1; H.geluid = fel ? 'grom' : 'gromz'; } } /* Geluid wacht tot de vorige grom bijna op is */ if (ruk > 0) { ruk -= dt; goedKant = -kant * xs > .22; tz = kant * .34; tx = .56; if (goedKant) { meters += dt * .75; greep -= .04 * dt; } else greep -= .5 * dt; if (inv.gas) greep -= .38 * dt; if (ruk <= 0) { wacht = rnd(1.3, 2.9); if (goedKant && !inv.gas) zeg('Netjes gehouden!'); } }
        else if (sein > 0) { sein -= dt; tz = -kant * .08; if (sein <= 0) { ruk = rnd(.9, 1.5); H.geluid = 'ruk'; } }
        else { wacht -= dt; if (inv.gas) { trekT += dt; meters += dt; tx = .38; greep -= .1 * dt; } else greep += .2 * dt; if (wacht <= 0) { kant = Math.random() < .5 ? -1 : 1; sein = .55; } }
        greep = clamp(greep, 0, 1); if (greep <= 0) { vast = 0; slip++; ruk = sein = 0; zeg('De sok glipt weg!', 1.2); H.geluid = 'stoot'; } }
      else { const u = Math.sin(t * 2.6); tx = .52 + u * .2; tz = Math.sin(t * 1.7) * .16; ty = .6 + Math.sin(t * 3.1) * .05; H.kan = hx < .5; if (inv.hap) { if (hx < .56) { vast = 1; greep = .8; wacht = rnd(1, 2); ruk = sein = 0; zeg('Beet!'); H.geluid = 'hap'; } else { zeg('Mis! Wacht tot de sok dichtbij is.'); H.geluid = 'mis'; } } }
      hx = naar(hx, tx, 9, dt); hz = naar(hz, tz, ruk > 0 ? 14 : 7, dt); hy = naar(hy, ty, 8, dt); if (vast) d.trek(dt * (inv.gas ? 1.25 : ruk > 0 ? 1 : .35)); else d.stand(dt, .1); g.rotation.y = naar(g.rotation.y, -xs * .3 - (vast ? hz * .35 : 0), 8, dt); g.updateMatrixWorld(true);
      const bm = d.mond(.43, .594), ruis = vast ? Math.sin(t * 24) * .012 * (inv.gas || ruk > 0 ? 1 : .2) : 0, a = vast ? V3(bm.x + hx + ruis, hy, bm.z + hz) : V3(.42 + hx, hy + .06, hz), b = vast ? bm : a.clone().add(V3(-.13 - .05 * Math.sin(t * 5), -.2, Math.sin(t * 4) * .06));
      // de baas zit op één knie, houdt de sok vast en kijkt je aan
      wx = naar(wx, a.x + .70 + (ruk > 0 ? .05 : 0) - (inv.gas && vast ? .04 : 0), 5, dt); wz = naar(wz, a.z * .55, 6, dt); rl = naar(rl, (ruk > 0 ? kant : sein > 0 ? kant * .7 : 0) * .2, 7, dt); lean = naar(lean, sein > 0 ? .5 : ruk > 0 ? .22 : inv.gas && vast ? .52 : .4, 6, dt); wie.position.set(wx, 0, wz); wie.updateMatrixWorld(true);
      const W = p => wie.worldToLocal(p), pols = a.clone().add(V3(.045, .055, 0)), blik = W(V3(g.position.x + .42, .62, g.position.z));
      wie.userData.zet({ heup: V3(-.02, .5 + Math.sin(t * 2.1) * .004, 0), buk: lean, rol: rl, hand: [V3(.33, .6, -.17), W(pols)], vuist: [0, 1], duim: [V3(.2, .3, 1), V3(.75, .65, 0)], elleboog: [V3(-.6, -.2, -1), V3(-.4, -.35, 1)], enkel: [V3(.24, .085, -.17), V3(-.4, .11, .13)], teen: [0, -1.05], knie: [V3(1, .5, -.1), V3(1, -.6, .1)], kijk: blik });
      wie.updateMatrixWorld(true); const gr = wie.userData.hand(1).localToWorld(V3(.077, .0, -.024)), boven = wie.userData.hand(1).localToWorld(V3(.077, .055, -.026)), onder = wie.userData.hand(1).localToWorld(V3(.08, -.075, -.02));
      const naarB = b.clone().sub(boven), m1 = b.clone().addScaledVector(naarB, -.3), m2 = b.clone().addScaledVector(naarB, -.68); const door = vast ? .012 * (1 - (inv.gas || ruk > 0 ? 1 : 0)) + .004 : .03; m1.y -= door; m2.y -= door; if (vast) m2.y += Math.sin(t * 22) * .003;
      const pad = new THREE.CatmullRomCurve3([b.clone().add(vast ? V3(-.03, -.012, .055) : V3(-.03, -.07, 0)), b.clone().add(vast ? V3(-.005, .002, .022) : V3(-.008, -.025, 0)), m1, m2, boven, gr, onder]); span = naar(span, !vast ? 0 : inv.gas || ruk > 0 ? 1 : .4, 8, dt); Training3D.sokNet(sk.geometry, pad, span);
      H.score = clamp(meters / Math.max(1, t) / .62, 0, 1) * .7 + .3 * clamp(vastT / Math.max(1, t) * 1.06, 0, 1); H.deel = t / DUUR; H.goed = !!vast && (ruk <= 0 || goedKant); H.greep = greep; H.pijl = vast && (ruk > 0 || sein > 0) ? -kant : 0;
      if (zegT <= 0) H.zeg = !vast ? (H.kan ? 'Hap!' : 'Wacht tot de sok dichtbij is...') : ruk > 0 || sein > 0 ? (inv.gas ? 'Ruk! Stop met trekken!' : goedKant && ruk > 0 ? 'Zo ja, vasthouden!' : kant > 0 ? 'Ruk! Hang naar links!' : 'Ruk! Hang naar rechts!') : greep < .35 ? 'Even je kaken ontspannen.' : inv.gas ? 'Grrr!' : 'Trek!'; H.auto = { x: ruk > 0 || sein > 0 ? -kant * .8 : 0, gas: !!vast && ruk <= 0 && sein <= 0 && greep > .35, hap: !vast && hx < .5 };
      if (t >= DUUR) H.klaar = 1; const c = oog(dt, g.rotation.y * .7 + (vast ? -hz * .15 : 0), .5, vast ? .05 : 0, xs * .09 + ruis, vast ? .5 : .3); c.f = 72; return c; } };
  }
  const MAAK = { fiets, bal, sok };
  // camera's bij de trainingen (wens van Jeroen): plaats en kijkpunt gezien vanaf de hond, als [vooruit, hoogte, opzij]
  const CAMS = [['ogen', 'Door hondenogen'], ['achter', 'Achter je hond'], ['zij', 'Van opzij'], ['baas', { fiets: 'Voor de fiets uit', bal: 'Bij de werper', sok: 'Tegenover je hond' }], ['boven', 'Van boven']];
  const PLEK = { achter: [[-2.5, 1.25, .3], [1.9, .3, 0], 52], zij: [[.35, .72, 2.9], [.25, .36, 0], 44], boven: [[-2.2, 4.6, .2], [1.5, 0, 0], 50] }, KORT = { achter: [[-1.55, 1.12, .75], [.9, .42, 0], 50], zij: [[.75, .72, 2.35], [.62, .5, 0], 46], boven: [[-.5, 2.9, .5], [.55, .2, 0], 46] };
  let cam = 'ogen';
  function kijkMee(sp, d, c, st, dt) {
    if (cam === 'ogen') { st.soort = cam; return c; } const nieuw = st.soort !== cam || c.sprong; st.soort = cam; const g = d.groep, rot = g.rotation.y; let dr = rot - (st.yaw ?? rot); dr = Math.atan2(Math.sin(dr), Math.cos(dr)); st.yaw = nieuw ? rot : st.yaw + dr * (1 - Math.exp(-3.2 * dt)); let p, l, f;
    if (cam === 'baas') { [p, l, f] = sp.baas(); if (nieuw || !st.l) st.l = l.clone(); else st.l.lerp(l, 1 - Math.exp(-7 * dt)); l = st.l.clone(); }
    else { const [a, b, q] = (sp.soort === 'sok' ? KORT : PLEK)[cam], co = Math.cos(st.yaw), si = Math.sin(st.yaw), gr = sp.soort === 'sok' ? 0 : Training3D.duinH(g.position.x, g.position.z), y = st.y = nieuw ? gr : naar(st.y, gr, 5, dt), om = v => V3(g.position.x + co * v[0] + si * v[2], y + v[1], g.position.z - si * v[0] + co * v[2]); p = om(a); l = om(b); f = q; if (sp.soort !== 'sok') p.y = Math.max(p.y, Training3D.duinH(p.x, p.z) + .3); }
    return { p, l, f, vast: 1, rol: 0, c: c.c, sprong: nieuw, scherp: p.distanceTo(l) };
  }
  // zonder speler loopt de hond op eigen kracht: dat is het voorbeeld in de kennel
  function maak(soort, S, d, stof, invoer) {
    const H = { score: 0, deel: 0, zeg: '', klaar: 0, geluid: '', auto: {}, stof(q, f0, v) { if (!stof) return; for (const w of [.06, .5]) if ((f0 < w && q.fase >= w) || (f0 > q.fase && (f0 < w || q.fase >= w))) { H.geluid = H.geluid || 'poot'; const g = q.groep; for (let i = 0; i < 4; i++) stof.erbij(g.position.x - .5 - Math.random() * .3, g.position.y + .03, g.position.z + (Math.random() - .5) * .3, -v * .16, (Math.random() - .5) * .5, .6); } } }; const scherp = q => { q.G.traverse(m => { if (m.material && !m.material.userData.sch) { m.material.userData.sch = 1; Hond3D.maskeer(m.material); } }); return q; }; const st = {}; let sp = scherp(MAAK[soort](S, d, stof, H)); // alles waar je mee speelt blijft scherp in de film
    return { soort, get G() { return sp.G; }, H, stap(dt) { const v = invoer ? invoer() : { x: 0, ...H.auto }; H.spiegel = cam === 'baas' && soort !== 'bal'; if (invoer && H.spiegel) v.x = -v.x; const c = sp.stap(dt, v); if (!invoer && H.klaar) { H.klaar = 0; ruim(sp.G, S); sp = scherp(MAAK[soort](S, d, stof, H)); c.sprong = true; } return kijkMee(sp, d, c, st, dt); } };
  }
  const ruim = (G, S) => { S.remove(G); G.traverse(m => { m.geometry && m.geometry.dispose(); if (m.material) { m.material.map && m.material.map.dispose(); m.material.dispose(); } }); };
  return { maak, UITLEG, CAMS, camNaam: (k, w) => { const n = CAMS.find(c => c[0] === k)[1]; return n[w] || n; }, get cam() { return cam; }, zetCam(k) { cam = CAMS.some(c => c[0] === k) ? k : 'ogen'; } };
})();
