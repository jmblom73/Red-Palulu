/* De avondren onder de lampen (werklijst van Jeroen, 31-12-2026, punt 21): lichtmasten langs de baan, een donkere lucht met sterren en een maan.
   Eén groot licht van boven doet het werk (Daglicht.van met w.lamp), en een kleed over het gras verdeelt het licht: licht onder de masten, donker ertussen en ernaast. Zo kost de avond niet meer rekenkracht dan een ren overdag.
   Of er bij renbanen in Nederland ooit 's avonds onder lampen is gelopen, is niet nagezocht: deze avond en de masten zijn verzonnen. */
const Nacht3D = (() => {
  const HOOG = 8.6, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let gloed = null, G = null, kleed = null;
  const doek = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); f(q); g.fillStyle = q; g.fillRect(0, 0, n, n); return new THREE.CanvasTexture(c); };
  /* de plekken voor de masten: langs de buitenkant, om de 36 meter, maar niet in iemands beeld of door een heg, en nooit waar honden lopen. Jeroen, 1-1-2027: "de lampen moeten meer richting de heg geplaatst worden, ze lijken nu midden op de baan te staan".
     Op zeven banen stond er een mast op de aanloop vanaf het starthok. Daarom telt nu de hele weg van elk hok tot voorbij de finish mee, met twee meter ruimte ernaast */
  function plekken(b, vrij) {
    const W = Spel.BREED, ronde = 2 * b.L + 2 * Math.PI * b.R, s1 = b.L + Math.PI * b.R /* vanaf hier is het rondje dicht; daarvoor ligt bij sommige banen de uitloper met het starthok */, n = Math.round(ronde / 36), l = [], weg = [];
    for (const af of [Spel.kort(b), Spel.lang(b)]) { const f = Spel.sFin(b, af); for (let s = f - af - 6; s < f + 30; s += 1.5) { const p = Baan3D.plek(b, s, W / 2); weg.push(p.x, p.z); } }
    const loopt = p => { for (let i = 0; i < weg.length; i += 2) if (Math.hypot(weg[i] - p.x, weg[i + 1] - p.z) < W / 2 + 2) return true; return false; };
    for (let i = 0; i < n; i++) for (const [ds, lat] of [[0, 9.6], [4, 9.6], [-4, 9.6], [0, 11.5], [6, 11.5], [-6, 11.5], [10, 9.6], [-10, 9.6], [0, 13.5], [8, 13.5], [-8, 13.5], [0, 16], [8, 16], [-8, 16], [0, 19]]) { const s = s1 + (i + .5) * ronde / n + ds, p = Baan3D.plek(b, s, W + lat - 7); if (vrij && !vrij(p.x, p.z, .5) || loopt(p)) continue; l.push({ s, lat: W + lat - 7, ...p }); break; }
    return l;
  }
  function maak(plek3, b) {
    weg(); const vrij = plek3.userData.vrij, l = plekken(b, vrij), n = l.length; G = new THREE.Group(); G.name = 'nacht';
    gloed ||= doek(128, q => { q.addColorStop(0, 'rgba(255,252,236,1)'); q.addColorStop(.12, 'rgba(255,246,214,.75)'); q.addColorStop(.35, 'rgba(255,232,180,.2)'); q.addColorStop(1, 'rgba(255,226,170,0)'); });
    const staal = new THREE.MeshStandardMaterial({ color: '#7d8486', roughness: .6, metalness: .4 }), kap = new THREE.MeshStandardMaterial({ color: '#33383b', roughness: .7 }), lamp = new THREE.MeshBasicMaterial({ color: '#fffbe9', fog: false });
    const paal = new THREE.InstancedMesh(new THREE.CylinderGeometry(.055, .1, HOOG, 8).translate(0, HOOG / 2, 0), staal, n), balk = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, .08, .08).translate(0, HOOG, 0), staal, n), kast = new THREE.InstancedMesh(new THREE.BoxGeometry(.46, .3, .24), kap, n * 3), glas = new THREE.InstancedMesh(new THREE.PlaneGeometry(.4, .24), lamp, n * 3);
    const O = new THREE.Object3D(), M = new THREE.Matrix4();
    const sm = new THREE.SpriteMaterial({ map: gloed, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .8 });
    l.forEach((p, i) => { const q = Baan3D.plek(b, p.s, 3), a = Math.atan2(q.x - p.x, q.z - p.z); O.rotation.set(0, a, 0); O.position.set(p.x, 0, p.z); O.scale.set(1, 1, 1); O.updateMatrix(); paal.setMatrixAt(i, O.matrix); balk.setMatrixAt(i, O.matrix); const basis = O.matrix.clone();
      [-.72, 0, .72].forEach((x, j) => { M.makeRotationX(.72).setPosition(x, HOOG + .02, .12); kast.setMatrixAt(i * 3 + j, basis.clone().multiply(M)); M.makeRotationX(.72).setPosition(x, HOOG - .07, .23); glas.setMatrixAt(i * 3 + j, basis.clone().multiply(M)); });
      const s = new THREE.Sprite(sm); s.position.set(p.x + Math.sin(a) * .35, HOOG - .05, p.z + Math.cos(a) * .35); s.scale.set(5.5, 3.6, 1); s.renderOrder = 3; G.add(s); });
    for (const m of [paal, balk, kast, glas]) { m.frustumCulled = false; G.add(m); } G.userData.l = l;
    // sterren, ver weg
    const p = [], r = i => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); }; for (let i = 0; i < 420; i++) { const h = .06 + r(i) * 1.4, a = r(i + 999) * 6.283; p.push(Math.cos(a) * Math.cos(h) * 800, Math.sin(h) * 800, Math.sin(a) * Math.cos(h) * 800); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfd8ee', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .75, depthWrite: false })); st.frustumCulled = false; st.renderOrder = -.5; G.add(st);
    plek3.add(G); return G;
  }
  /* Het licht op het gras: onder elke mast een lichte plek, ertussen donkerder en naast de baan bijna zwart. Zo is het ook van boven te zien dat het avond is.
     Het is één doorzichtige laag plat op de grond, dus honden, mensen en de reling houden hun eigen licht. f = hoeveel licht er overblijft (0 tot 2) */
  const KLEED = { stap: 2.5, rand: 24, nacht: .055, tussen: .36, plek: 1.5, lang: 12.5, breed: 7 };
  function donker(K) {
    if (!G) return; kleedWeg(); if (Kwaliteit.d.zuinig) return; /* op een tv kost een doorzichtige laag te veel: daar is het gewone licht zwakker (TVLAMP in js/daglicht.js) */ const b = K.baan, R = b.R + 2.8, H = b.L / 2, k = KLEED, los = []; // los: het stuk vanaf het starthok dat niet op het rondje ligt
    const rond = (x, z) => Math.abs((Math.abs(x) <= H ? Math.abs(z) : Math.hypot(Math.abs(x) - H, z)) - R);
    for (let s = K.s0 - 4; s < K.sFin + 30; s += 3) { const p = Baan3D.plek(b, s, 2.8); if (rond(p.x, p.z) > 1.5) los.push(p); }
    const L = G.userData.l.map(m => { const p = Baan3D.plek(b, m.s, 2.8); return [p.x, p.z, Math.cos(p.h), -Math.sin(p.h)]; }), lijn = (a, e) => { const l = [-700]; for (let q = a; q < e; q += k.stap) l.push(q); l.push(e, 700); return l; }, lx = los.map(p => p.x), lz = los.map(p => p.z);
    const X = lijn(Math.min(-H - R, ...lx) - k.rand, Math.max(H + R, ...lx) + k.rand), Z = lijn(Math.min(-R, ...lz) - k.rand, Math.max(R, ...lz) + k.rand), pos = [], f = [], ix = [], n = X.length;
    Z.forEach((z, j) => X.forEach((x, i) => {
      let d = rond(x, z); for (const p of los) d = Math.min(d, Math.hypot(p.x - x, p.z - z));
      let P = 0; for (const [a, c, u, v] of L) { const g = ((x - a) * u + (z - c) * v) / k.lang, h = ((z - c) * u - (x - a) * v) / k.breed, q = g * g + h * h; if (q < 9) P += Math.exp(-q); }
      const u = Math.min(1, Math.max(0, (d - 2.5) / 14)), baan = 1 - u * u * (3 - 2 * u), v = k.nacht + baan * (k.tussen - k.nacht) + Math.min(1, P) * (k.plek - k.tussen), w = Math.min(1, v); pos.push(x, .034, z); f.push(v * (.86 + .18 * w), v * (.94 + .06 * w), v * (1.3 - .36 * w));
      if (i < n - 1 && j < Z.length - 1) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('f', new THREE.Float32BufferAttribute(f, 3)); g.setIndex(ix);
    // 2 x bron x wat er staat: zo kan de laag donkerder en lichter maken. Zonder nabewerking staat er al schermkleur, dan telt het licht met een macht
    kleed = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'attribute vec3 f;varying vec3 vF;void main(){vF=f;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vF;void main(){float m=linearToOutputTexel(vec4(.5)).r>.6?.4545:1.;gl_FragColor=vec4(pow(max(vF,vec3(0.)),vec3(m))*.5,1.);}', transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    kleed.frustumCulled = false; kleed.renderOrder = .9; G.add(kleed);
  }
  function kleedWeg() { if (!kleed) return; kleed.removeFromParent(); kleed.geometry.dispose(); kleed.material.dispose(); kleed = null; }
  function weg() { if (!G) return; kleedWeg(); G.removeFromParent(); G.traverse(m => { m.geometry && !m.isSprite && m.geometry.dispose(); m.material?.dispose(); m.isInstancedMesh && m.dispose(); }); G = null; }
  return { maak, weg, donker, plekken, HOOG, get l() { return G?.userData.l; } };
})();
