/* De bokaal van je eigen wedstrijd, in 3D (punt 15 en 18 van de werklijst van Jeroen, 1-1-2027): "Je kiest de vorm, het lint en wat erin gegraveerd staat. Hij blijft in je Prijzenkast staan."
   Bokaal3D.maak(o) geeft een groep die op y = 0 staat. o = { vorm, stof, lint, naam, tekst, ed: [{ j, naam }], hond: { gen, zaad, maat, bouw } }.
   Bokaal3D.foto(R, o, w, h) tekent hem los, met een doorzichtige achtergrond, voor de Prijzenkast en de kaartjes.
   De prijzen en de regels staan in js/bokaal.js. Alle vormen zijn verzonnen door Claude */
self.Bokaal3D = (() => {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), klem = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  // c = kleur, r = hoe mat, i = de kleur van de gravure, g = de lichte rand ernaast
  const STOF = { tin: { c: '#a9afb2', r: .4, i: '#23282b', g: '#ffffff' }, koper: { c: '#cf7a48', r: .25, i: '#3a1606', g: '#ffe2cc' }, zilver: { c: '#f1f2f4', r: .16, i: '#2b3036', g: '#ffffff' }, goud: { c: '#f2b840', r: .19, i: '#472800', g: '#fff1c4' }, massief: { c: '#ffbf33', r: .07, i: '#472800', g: '#fff1c4' } };
  const LINT = { rood: ['#c4222c'], blauw: ['#1f57b5'], groen: ['#2c6b3c'], oranje: ['#ef7a1b'], nl: ['#c8202b', '#f6f4ec', '#22499a'], be: ['#1b1b1d', '#f4c918', '#c8202b'] };
  /* de omtrek van elke vorm in meters vanaf de plank: voet (voet en steel) en lijf buiten en binnen. oor = de lijn van het handvat aan de rechterkant */
  const VORM = {
    kelk: { voet: [[0, 0], [.06, 0], [.061, .005], [.052, .011], [.03, .019], [.016, .034], [.011, .052], [.013, .062], [.022, .069], [.022, .077], [.013, .084], [.012, .1]], buik: [[.012, .1], [.034, .105], [.06, .121], [.077, .15], [.084, .19], [.086, .235], [.091, .275], [.1, .303]], in: [[.1, .303], [.098, .306], [.094, .3], [.084, .262], [.079, .2], [.06, .133], [0, .114]], oor: [[.09, .276], [.118, .304], [.152, .296], [.166, .256], [.15, .214], [.12, .19], [.108, .166], [.078, .157]], dik: .0052, plank: .082, r: .083, hoog: .306, gravure: [.3, .97] },
    amfoor: { voet: [[0, 0], [.058, 0], [.059, .005], [.05, .011], [.028, .019], [.015, .034], [.012, .05], [.02, .057], [.02, .063], [.012, .07], [.013, .082]], buik: [[.013, .082], [.038, .09], [.07, .118], [.088, .158], [.09, .198], [.078, .238], [.055, .268], [.043, .29], [.042, .31], [.05, .33], [.064, .342]], in: [[.064, .342], [.062, .345], [.05, .337], [0, .334]], deksel: [[.066, .343], [.065, .35], [.05, .36], [.03, .372], [.014, .38], [.008, .388], [.013, .396], [.017, .406], [.013, .417], [.005, .424], [0, .426]], oor: [[.046, .315], [.07, .344], [.11, .35], [.14, .318], [.14, .27], [.114, .232], [.084, .222]], dik: .005, plank: .08, r: .088, hoog: .426, gravure: [.2, .72] },
    schaal: { voet: [[0, 0], [.066, 0], [.067, .005], [.056, .012], [.032, .022], [.018, .038], [.014, .056], [.024, .063], [.024, .071], [.015, .078]], buik: [[.015, .078], [.06, .082], [.108, .1], [.142, .13], [.16, .168], [.172, .186]], in: [[.172, .186], [.17, .189], [.155, .168], [.134, .132], [.1, .107], [0, .095]], oor: [[.158, .166], [.186, .186], [.212, .172], [.216, .14], [.196, .122], [.18, .136], [.19, .15]], dik: .0055, plank: .09, r: .145, hoog: .19, gravure: [.62, .97] },
    terrine: { pootjes: 1, voet: [[0, .02], [.05, .021], [.075, .027]], buik: [[.075, .027], [.104, .05], [.122, .084], [.126, .118], [.118, .146], [.12, .152]], in: [[.12, .152], [.114, .152], [.108, .14], [0, .1]], deksel: [[.121, .152], [.119, .159], [.1, .172], [.068, .19], [.036, .202], [.016, .207], [.011, .215], [.02, .224], [.024, .235], [.017, .247], [0, .252]], oor: [[.118, .134], [.146, .142], [.166, .128], [.164, .108], [.144, .098], [.124, .106]], dik: .0062, plank: .125, r: .122, hoog: .252, plat: .86, gravure: [.3, .97] },
    beeld: { plank: .17, plat: .5, hoog: .26, r: .17, gravure: [0, 1] }
  };
  const metaal = (s, o = {}) => new THREE.MeshStandardMaterial({ color: s.c, metalness: .96, roughness: s.r, envMapIntensity: 1.25, ...o });
  const glad = (p, n) => new THREE.SplineCurve(p.map(q => new THREE.Vector2(...q))).getSpacedPoints(n), lengte = l => l.slice(1).reduce((a, p, i) => a + p.distanceTo(l[i]), 0);
  const draai = (p, mat, n = 40, seg = 72) => { const g = new THREE.LatheGeometry(glad(p, n), seg, -Math.PI); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const doek = (w, h, f, kleur = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (kleur) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const LETTER = 'Georgia,"Noto Serif","Times New Roman",serif';
  // zo groot mogelijk, maar niet breder dan max
  function past(g, tekst, px, max, stijl = '') { let n = px; do { g.font = `${stijl} ${n}px ${LETTER}`; n -= 2; } while (n > 10 && g.measureText(tekst).width > max); return n + 2; }
  // een lange naam over twee regels, zo gelijk mogelijk verdeeld
  function regels(naam) { const w = naam.split(' '); if (naam.length < 15 || w.length < 2) return [naam]; let b = [naam], m = 1e9; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], v = Math.max(l[0].length, l[1].length); if (v < m) { m = v; b = l; } } return b; }
  /* de gravure: één tekening voor de kleur en dezelfde voor de diepte */
  function teksten(o) { if (o.vorm === 'schaal' || o.vorm === 'beeld') return [[o.naam || '', 1, 'italic'], ['BOKAAL', .56, 'sp'], ...(o.tekst && o.vorm === 'beeld' ? [[o.tekst, .46, 'italic']] : [])]; /* hier is weinig hoogte */ const l = regels(o.naam || ''); return [['DE', .5, 'sp'], ...l.map(x => [x, l.length > 1 ? .92 : 1.08, 'italic']), ['BOKAAL', .62, 'sp'], ...(o.tekst ? [[o.tekst, .4, 'italic']] : [])]; }
  function gravure(o, s, W, H, van, tot, breed) {
    const T = teksten(o), som = T.reduce((a, q) => a + q[1] * 1.28, 0), y0 = H * (1 - tot), y1 = H * (1 - van), px = Math.min((y1 - y0) / som, W * breed / 5.2), teken = (g, kleur, dx = 0) => {
      let y = (y0 + y1) / 2 - som * px / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = kleur;
      for (const [x, m, st] of T) { const h = px * m, r = y + h * .64; if (st === 'sp') { const q = [...x].join('\u2009'), n = past(g, q, h * .8, W * breed, '700'), w = g.measureText(q).width; g.fillText(q, W / 2 + dx, r + dx); g.lineWidth = Math.max(1.5, px * .03); for (const k of [-1, 1]) { const a = W / 2 + k * (w / 2 + px * .32) + dx, e = W / 2 + k * Math.min(W * breed / 2, w / 2 + px * 1.5) + dx; g.beginPath(); g.moveTo(a, r + dx); g.lineTo(e, r + dx); g.stroke(); g.beginPath(); g.arc(a, r + dx, px * .05, 0, TAU); g.fill(); } void n; } else { past(g, x, h, W * breed, 'italic 600'); g.fillText(x, W / 2 + dx, r + dx); } y += h * 1.28; }
    };
    const kleur = doek(W, H, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = .9; teken(g, s.g, px * .03); g.globalAlpha = 1; teken(g, s.i); });
    const diep = doek(W / 2, H / 2, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.scale(.5, .5); g.filter = 'blur(1px)'; teken(g, '#000'); }, false);
    return { map: kleur, bumpMap: diep, bumpScale: 1.6 };
  }
  // een lint langs een lijn: kant(t) geeft de draai om de lijn in radialen
  function reep(p, breed, mat, kant = () => 0, n = 48) {
    const c = new THREE.CatmullRomCurve3(p.map(q => V3(...q))), P = [], U = [], I = [], z = V3(0, 0, 1);
    for (let i = 0; i <= n; i++) { const t = i / n, a = c.getPoint(t), r = c.getTangent(t), zij = z.clone().addScaledVector(r, -z.dot(r)).normalize().applyAxisAngle(r, kant(t)).multiplyScalar(breed / 2); for (const k of [-1, 1]) { P.push(a.x + zij.x * k, a.y + zij.y * k, a.z + zij.z * k); U.push((k + 1) / 2, t); } if (i < n) { const b = i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  function lintMat(k) { const l = LINT[k] || LINT.rood, map = doek(48, 8, (g, w, h) => l.forEach((c, i) => { g.fillStyle = c; g.fillRect(Math.round(w * i / l.length), 0, Math.ceil(w / l.length), h); })); return new THREE.MeshStandardMaterial({ map, roughness: .48, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .6 }); }
  // een strik om het handvat op plek (x, y), met twee slippen die tot `laag` hangen. k = links of rechts
  function strik(G, mat, x, y, z, laag, k, b = .022) {
    const L = y - laag; G.add(reep([[x, y + .004, z - .008], [x + .012 * k, y + .001, z], [x, y - .006, z + .01], [x - .011 * k, y - .001, z], [x, y + .004, z - .008]], b * .7, mat, () => 0, 20));
    for (const [sx, sy, sz, lang, w] of [[1, .024, .014, 1, .5], [-.55, .018, .018, .8, -.7]]) { const m = k * sx; G.add(reep([[x, y - .002, z + .01], [x + .021 * m, y + sy, z + .012 + sz * .4], [x + .036 * m, y + .004, z + .014], [x + .018 * m, y - .012, z + .014], [x, y - .002, z + .011]], b * .9, mat, t => .25 * Math.sin(t * Math.PI) * w, 26)); G.add(reep([[x, y - .002, z + .011], [x + .007 * m, y - .18 * L * lang, z + .02], [x + .016 * m, y - .45 * L * lang, z + .013 + sz * .3], [x + .009 * m, y - .72 * L * lang, z + .024], [x + .02 * m, y - L * lang, z + .016]], b, mat, t => .9 * w * Math.sin(t * 5) * t, 50)); }
    const kn = new THREE.Mesh(new THREE.SphereGeometry(.0078, 14, 10), mat); kn.scale.set(1, .85, .8); kn.position.set(x, y - .001, z + .0125); kn.castShadow = true; G.add(kn);
  }
  /* het houten voetstuk met een plaatje per jaar. Het nieuwste jaar staat vooraan */
  const HOUT = (w, h) => doek(w, h, (g, W, H) => { const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#3a2115'); v.addColorStop(1, '#241209'); g.fillStyle = v; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${i % 2 ? '120,70,40' : '10,4,2'},${.05 + (i * 37 % 10) / 70})`; g.lineWidth = 1 + i % 3; const y = (i * 53 % 101) / 101 * H; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += W / 16) g.lineTo(x, y + Math.sin(x / W * 12 + i) * H * .02); g.stroke(); } });
  const plaat = (s, r1, r2, k = 8) => doek(512, 168, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, s.g); v.addColorStop(.5, '#fff'); v.addColorStop(1, s.g); g.fillStyle = v; g.fillRect(0, 0, w, h); g.strokeStyle = s.i; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(k, k, w - 2 * k, h - 2 * k); g.globalAlpha = 1; g.fillStyle = s.i; g.textAlign = 'center'; g.textBaseline = 'middle'; if (r2) { past(g, r1, 58, w - 60, '700'); g.fillText(r1, w / 2, h * .31); past(g, r2, 60, w - 44, 'italic 600'); g.fillText(r2, w / 2, h * .68); } else { past(g, r1, 76, w - 44, 'italic 600'); g.fillText(r1, w / 2, h * .53); } });
  function voetstuk(o, s, q) {
    const G = new THREE.Group(), ed = [...(o.ed || [])].reverse(), PER = q.plat && o.vorm === 'beeld' ? 4 : 5, lagen = Math.max(1, Math.ceil(ed.length / PER)), laag = .046, hout = new THREE.MeshStandardMaterial({ map: HOUT(512, 128), roughness: .32, metalness: 0, envMapIntensity: .8 }), rand = metaal(s, { roughness: s.r + .06 }), plat = q.plat || 1;
    for (let i = 0; i < lagen; i++) { const r = q.plank + (lagen - 1 - i) * .016, y = i * laag, c = new THREE.Mesh(new THREE.CylinderGeometry(r, r + .004, laag - .004, 64), hout), b = new THREE.Mesh(new THREE.CylinderGeometry(r + .0035, r + .0035, .004, 64), rand); c.position.y = y + laag / 2 - .002; b.position.y = y + laag - .002; c.castShadow = c.receiveShadow = b.castShadow = true; G.add(c, b);
      // de plaatjes zitten om de onderste laag het eerst, de nieuwste vooraan op de bovenste
      const mijn = ed.slice((lagen - 1 - i) * PER, (lagen - i) * PER); mijn.forEach((e, n) => { const a = [0, .78, -.78, 1.56, -1.56][n], h = .0285, w = .58 * (q.plank / .082 > 1.3 ? .62 : 1), g = new THREE.CylinderGeometry(r + .0062, r + .0092, h, 20, 1, true, a - w / 2, w), m = new THREE.Mesh(g, metaal(s, { map: plaat(s, String(e.j), e.naam), roughness: s.r + .12 })); m.position.y = y + laag / 2 - .002; m.castShadow = true; G.add(m); });
    }
    G.scale.z = plat; G.userData.hoog = lagen * laag; return G;
  }
  /* je eigen hond als beeldje: de 3D-hond in een houding, met de huid vastgezet zoals in Hond3D.beeldje */
  const BEELD = new Map();
  function hondBeeld(h) {
    const sl = h ? `${h.id}|${h.maat}|${h.bouw}` : '', al = BEELD.get(sl); if (al) return al; const d = new Hond3D.Hond({ vacht: { basis: '#b58a5a', donker: '#1f1613', gestroomd: 0, wit: 0, masker: 0, zaad: 1, neus: '#0d0b0b', naam: '' }, schaal: 1 });
    d.t = 2.1; for (let i = 0; i < 30; i++) d.stand(1 / 30, .1); d.groep.updateMatrixWorld(true); const P = [], I = [], v = new THREE.Vector3(), voeg = m => { if (!m || !m.geometry) return; const p = m.geometry.attributes.position, ix = m.geometry.index, b = P.length / 3; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); P.push(v.x, v.y, v.z); } if (ix) for (let i = 0; i < ix.count; i++) I.push(b + ix.getX(i)); else for (let i = 0; i < p.count; i++) I.push(b + i); };
    voeg(d.huid); voeg(d.oren); d.weg(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); const B = g.boundingBox; g.translate(-(B.min.x + B.max.x) / 2, -B.min.y, 0); g.userData.hoog = B.max.y - B.min.y; if (BEELD.size > 2) { const [k, x] = BEELD.entries().next().value; x.dispose(); BEELD.delete(k); } BEELD.set(sl, g); return g;
  }
  /* de hele bokaal */
  function maak(o) {
    const q = VORM[o.vorm] || VORM.kelk, s = STOF[o.stof] || STOF.tin, G = new THREE.Group(), vs = voetstuk(o, s, q), B = new THREE.Group(), lint = lintMat(o.lint); G.add(vs, B); B.position.y = vs.userData.hoog; const mat = metaal(s);
    if (o.vorm === 'beeld') {
      const g = hondBeeld(o.hond), sc = .25 / g.userData.hoog, m = new THREE.Mesh(g, metaal(s, { roughness: s.r + .05 })); m.scale.setScalar(sc); m.castShadow = m.receiveShadow = true; B.add(m); const pl = new THREE.Mesh(new THREE.CylinderGeometry(q.plank - .006, q.plank - .003, .008, 64), metaal(s, { roughness: s.r + .1 })); pl.scale.z = q.plat; pl.position.y = .002; B.add(pl); m.position.y = .005;
      // de naam staat op een eigen laag voor het beeld, want op de hond zelf past hij niet
      const L = new THREE.Group(), hL = .062, hout = new THREE.MeshStandardMaterial({ map: HOUT(512, 128), roughness: .32, envMapIntensity: .8 }), c = new THREE.Mesh(new THREE.CylinderGeometry(q.plank + .01, q.plank + .014, hL - .004, 72), hout), b = new THREE.Mesh(new THREE.CylinderGeometry(q.plank + .0135, q.plank + .0135, .004, 72), metaal(s)); c.position.y = hL / 2 - .002; b.position.y = hL - .002; c.castShadow = c.receiveShadow = true; const W = 1024, H = 300, gr = gravure({ ...o }, s, W, H, .02, .98, .9), np = new THREE.Mesh(new THREE.CylinderGeometry(q.plank + .0125, q.plank + .016, hL - .012, 40, 1, true, -.62, 1.24), metaal(s, { ...gr, roughness: s.r + .1 })); np.position.y = hL / 2 - .002; L.add(c, b, np); L.scale.z = q.plat; L.position.y = vs.userData.hoog; G.add(L); B.position.y += hL;
      strik(G, lint, -q.plank * .84, vs.userData.hoog + hL + .002, q.plank * q.plat * .62, .012, -1, .022); G.userData.hoog = B.position.y + .26;
    } else {
      const buik = glad(q.buik, 64), L = lengte(buik), W = 2048, H = 2 * Math.round(W * L / (TAU * q.r) / 2), gr = gravure(o, s, W, H, q.gravure[0], q.gravure[1], .33 * Math.min(1, .1 / q.r + .1)), lijf = draai(q.buik, metaal(s, gr), 64, 96); B.add(draai(q.voet, mat, 48), lijf, draai(q.in, metaal(s, { roughness: s.r + .1, side: THREE.DoubleSide }), 30)); if (q.deksel) B.add(draai(q.deksel, mat, 48));
      const oor = (k, dz = 0) => { const c = new THREE.CatmullRomCurve3(q.oor.map(([x, y]) => V3(x * k, y, dz))), m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, q.dik, 12), mat); m.castShadow = true; for (const e of [0, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(q.dik * 1.5, 14, 10), mat); b.position.copy(c.getPoint(e)); B.add(b); } return m; }; B.add(oor(1), oor(-1));
      if (q.pootjes) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, p = new THREE.Mesh(new THREE.SphereGeometry(.014, 16, 12), mat); p.scale.y = .95; p.position.set(Math.cos(a) * .066, .013, Math.sin(a) * .066); p.castShadow = true; B.add(p); }
      // de soepterrine heeft een opscheplepel, die steekt onder het deksel uit
      if (o.vorm === 'terrine') { const c = new THREE.CatmullRomCurve3([V3(.05, .13, -.03), V3(.096, .163, -.045), V3(.15, .214, -.06), V3(.19, .262, -.07), V3(.206, .268, -.074), V3(.208, .254, -.075)]), l = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .0042, 10), mat); l.castShadow = true; B.add(l); }
      B.scale.z = q.plat || 1; const [ox, oy] = q.oor[Math.round(q.oor.length * .45)]; for (const k of [-1, 1]) strik(G, lint, ox * k * 1, vs.userData.hoog + oy, 0, .004 + (k > 0 ? .012 : 0), k); G.userData.hoog = vs.userData.hoog + q.hoog;
    }
    G.userData.weg = () => weg(G); return G;
  }
  function weg(G) { G.parent?.remove(G); G.traverse(m => { if (m.geometry && ![...BEELD.values()].includes(m.geometry)) m.geometry.dispose(); if (m.material) { for (const k of ['map', 'bumpMap']) m.material[k]?.dispose(); m.material.dispose(); } }); }

  /* ---------- een los plaatje, met een doorzichtige achtergrond ---------- */
  let studio = null;
  function licht(R) {
    if (studio) return studio; const es = new THREE.Scene(), vlak = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#8f887c', side: THREE.BackSide }))); vlak('#fffaf0', 1.9, 11, 8, 0, 3.5, 15); vlak('#3a3128', 1, 2.5, 9, 4.6, 2, 13); vlak('#3a3128', 1, 2.5, 9, -4.6, 2, 13); vlak('#fff6e4', 9, 5, 9, -8, 5, 6); vlak('#eaf1ff', 5, 3, 8, 9, 4, 5); vlak('#ffffff', 4, 12, 4, 0, 11, 0); vlak('#ffdca0', 3, 8, 3, 0, 3, -10); vlak('#5a4a38', 1, 30, 30, 0, -9, 0);
    const P = new THREE.PMREMGenerator(R); studio = P.fromScene(es, .02).texture; P.dispose(); es.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); return studio;
  }
  const film = x => klem((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1), srgb = x => x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055;
  function foto(R, o, w = 220, h = 280, draaiing = .16) {
    const S = new THREE.Scene(), b = maak(o), H = b.userData.hoog, br = o.vorm === 'schaal' ? .46 : o.vorm === 'beeld' ? .42 : o.vorm === 'terrine' ? .44 : .36, cam = new THREE.PerspectiveCamera(22, w / h, .05, 10), ver = Math.max(H * 1.1 / 2 / Math.tan(.192), br * 1.06 / 2 / Math.tan(.192) * h / w) + .1; S.environment = licht(R); S.add(b); b.rotation.y = draaiing; cam.position.set(0, H * .5 + ver * .2, ver); cam.lookAt(0, H * .485, 0);
    const zon = new THREE.DirectionalLight('#fff2da', 1.6); zon.position.set(-1, 2, 1.6); S.add(zon); const D = 2, rt = new THREE.WebGLRenderTarget(w * D, h * D, { type: THREE.FloatType, samples: 4 }), oud = R.getRenderTarget(), ak = R.getClearAlpha(), kl = R.getClearColor(new THREE.Color()).clone(), sch = R.shadowMap.enabled, auto = R.autoClear; let uit = '';
    try {
      R.shadowMap.enabled = false; R.autoClear = true; R.setRenderTarget(rt); R.setClearColor('#000', 0); R.clear(); R.render(S, cam); const px = new Float32Array(w * D * h * D * 4); R.readRenderTargetPixels(rt, 0, 0, w * D, h * D, px);
      const c = document.createElement('canvas'); c.width = w * D; c.height = h * D; const g = c.getContext('2d'), I = g.createImageData(w * D, h * D), W = w * D, N = h * D; for (let y = 0; y < N; y++) for (let x = 0; x < W; x++) { const a = ((N - 1 - y) * W + x) * 4, z = (y * W + x) * 4, al = klem(px[a + 3], 0, 1); for (let k = 0; k < 3; k++) I.data[z + k] = 255 * srgb(film((al > .001 ? px[a + k] / al : 0) * .78)); I.data[z + 3] = 255 * al; } g.putImageData(I, 0, 0);
      // bijsnijden: de bokaal vult het plaatje en staat onderaan
      let x0 = W, x1 = 0, y0 = N, y1 = 0; for (let y = 0; y < N; y += 2) for (let x = 0; x < W; x += 2) if (I.data[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 <= x0 || y1 <= y0) return '';
      const bw = x1 - x0 + 6, bh = y1 - y0 + 6, m = Math.min(w / bw, h / bh), k = document.createElement('canvas'); k.width = w; k.height = h; const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, x0 - 3, y0 - 3, bw, bh, (w - bw * m) / 2, h - bh * m, bw * m, bh * m); uit = k.toDataURL('image/webp', .86);
    } catch (e) { console.warn('Bokaal', e); } finally { R.setRenderTarget(oud); R.setClearColor(kl, ak); R.shadowMap.enabled = sch; R.autoClear = auto; rt.dispose(); weg(b); }
    return uit;
  }
  return { licht, maak, weg, foto, VORM, STOF, LINT, get vormen() { return Object.keys(VORM); } };
})();
