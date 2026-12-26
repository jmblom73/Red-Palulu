/* Regen3D: regen op de renbaan (wens van Jeroen, 25-12-2026): buien, ondiepe plassen, een paar modderige plekken, een natte baan en publiek met paraplu's.
   Waar de plassen liggen en hoe hard het regent, komt uit Spel.weer en Spel.plassen. */
const Regen3D = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, TAU = Math.PI * 2, uR = { value: 0 }, uT = { value: 0 }, uC = { value: V3() }, uF = { value: V3() };
  // het licht bij regen en op een natte, grijze dag erna
  const LUCHT = { regen: { boven: '#626e79', onder: '#a5aeb2', zon: '#e2e6e8', kracht: .85, hemel: '#cdd5da', grond: '#74715b', hs: 2, h: .95, mist: '#a3adb1', wolk: 1.5, wolkLicht: .6 }, nat: { boven: '#7f909d', onder: '#cdd3d3', zon: '#f3ede2', kracht: 1.6, hemel: '#d8dee2', grond: '#7b775f', hs: 2, h: .85, mist: '#c8cfcf', wolk: 1.25, wolkLicht: .82 } };
  LUCHT.storm = { boven: '#27303a', onder: '#606c73', zon: '#c0cad2', kracht: .3, hemel: '#aab8c4', grond: '#565548', hs: 1.4, h: .95, mist: '#68747b', wolk: 1.7, wolkLicht: .24 };
  // hoe harder het regent, hoe donkerder de lucht: van een grijze dag via een bui naar een onweerslucht
  const meng = (a, b, k) => Object.fromEntries(Object.entries(a).map(([n, v]) => [n, typeof v === 'number' ? v + (b[n] - v) * k : '#' + new THREE.Color(v).lerp(new THREE.Color(b[n]), k).getHexString()]));
  const licht = (li, w) => !w || !w.nat ? li : { ...li, ...(!w.valt ? LUCHT.nat : w.valt < .55 ? meng(LUCHT.nat, LUCHT.regen, clamp(.35 + w.valt * 1.2, 0, 1)) : meng(LUCHT.regen, LUCHT.storm, (w.valt - .55) / .45)) };

  // een plas of een modderplek volgt de bocht. rand loopt van 0 in het midden naar 1 aan de buitenkant
  function vlek(b, p, y) {
    const P = [], N = [], K = [], I = [], ringen = 7, seg = 34; let v = {}; const punt = (r, a) => { const w = 1 + .16 * Math.sin(a * 2 + p.z * 40) + .1 * Math.sin(a * 5 + p.z * 90), s = p.s + Math.cos(a) * r * p.a * w * 1.12, l = clamp(p.lat + Math.sin(a) * r * p.b * w * 1.12, -.05, Spel.BREED + .1); Baan3D.plek(b, s, l, v); P.push(v.x, y, v.z); N.push(0, 1, 0); K.push(r); };
    punt(0, 0); for (let r = 1; r <= ringen; r++) for (let i = 0; i < seg; i++) punt(r / ringen, i / seg * TAU); for (let i = 0; i < seg; i++) I.push(0, 1 + (i + 1) % seg, 1 + i); for (let r = 1; r < ringen; r++) for (let i = 0; i < seg; i++) { const a = 1 + (r - 1) * seg + i, c = 1 + (r - 1) * seg + (i + 1) % seg; I.push(a, c, a + seg, c, c + seg, a + seg); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('rnd0', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g;
  }
  // water: donker, spiegelt de lucht, met rimpels van de wind en kringen van de druppels. Modder: natte klonten met een zachte rand
  const KRING = 'uniform float uT,uR;vec2 kring(vec2 p){vec2 g=vec2(0.);for(int l=0;l<3;l++){float fl=float(l);vec2 q=p*(1.+fl*.37)+fl*3.7,i=floor(q),f=fract(q)-.5;float h=hs(i+fl*17.),t=fract(uT*(1.05+.3*h)+h*7.);vec2 d=f-(vec2(hs(i+3.),hs(i+9.))-.5)*.5;float r=length(d),R=t*.42,w=sin((r-R)*70.)*smoothstep(.075,.0,abs(r-R))*(1.-t);g+=d/max(r,.02)*w;}return g;}\n';
  function mat(modder, zand) {
    const m = new THREE.MeshStandardMaterial({ color: modder ? zand ? '#4d3823' : '#3f2f1d' : zand ? '#4a3d2b' : '#2f3226', roughness: modder ? .34 : .045, envMapIntensity: modder ? .8 : 1.35, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.customProgramCacheKey = () => 'plas' + (modder ? 1 : 0);
    m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uR = uR; s.vertexShader = 'attribute float rnd0;varying float vRd;varying vec3 wP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRd=rnd0;wP=position;');
      s.fragmentShader = 'varying float vRd;varying vec3 wP;\n' + Baan3D.RUIS + KRING + s.fragmentShader.replace('#include <map_fragment>', modder ? `float n1=fm(wP.xz*3.1),n2=fm(wP.xz*13.),n3=ns(wP.xz*46.);float al=smoothstep(1.02,.52,vRd+(n1-.5)*.75+(n2-.5)*.3);diffuseColor.rgb*=.62+.75*n2+.2*n3;diffuseColor.a=al*.95;`
        : `float n1=fm(wP.xz*2.4),n2=fm(wP.xz*11.);float d=vRd+(n1-.5)*.55+(n2-.5)*.2;float al=smoothstep(.97,.8,d);float spriet=smoothstep(.62,.7,ns(wP.xz*vec2(120.,95.)))*smoothstep(.4,.8,d);diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*n2),vec3(.10,.13,.045),spriet*.8);diffuseColor.a=al*mix(.9,.62,smoothstep(.45,.85,d))*(1.-.5*spriet);`)
        .replace('#include <roughnessmap_fragment>', modder ? '#include <roughnessmap_fragment>\nroughnessFactor=mix(.16,.62,smoothstep(.4,.62,n2));' : '#include <roughnessmap_fragment>\nroughnessFactor+=.5*spriet;')
        .replace('#include <normal_fragment_maps>', modder ? `{float hh=(fm(wP.xz*13.)*.022+ns(wP.xz*46.)*.006)*smoothstep(26.,3.,length(vViewPosition));vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);vec3 R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2));}`
          : `{float af=length(vViewPosition),dicht=smoothstep(22.,4.,af);vec2 k=kring(wP.xz*5.5)*uR*dicht;float a=fm(wP.xz*vec2(3.2,4.)+uT*.35),b=fm(wP.xz*vec2(3.2,4.)-uT*.3+9.);vec3 nw=normalize(vec3((a-.5)*.07+k.x*.16,1.,(b-.5)*.07+k.y*.16));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`); };
    return m;
  }

  // de alfa van het beeld blijft zoals hij is: daaraan herkent de nabewerking de honden
  const LAAG = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  // vallende druppels in een doos rond de camera. Elke druppel is een smal streepje dat naar de camera toe gedraaid staat
  const DOOS = V3(22, 13, 22);
  function druppels(n) {
    const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('zd', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ ...LAAG, uniforms: { uT, uR, uC, uF, uK: { value: new THREE.Color('#dfe7ea') } }, vertexShader: `attribute vec4 zd;uniform float uT,uR;uniform vec3 uC,uF;varying float vA;varying vec2 vU;
        void main(){vec3 D=vec3(${DOOS.x}.,${DOOS.y}.,${DOOS.z}.);float v=7.8+zd.w*2.4;vec3 val=normalize(vec3(.9,-v,.35));vec3 p=zd.xyz*D+val*v*uT;vec3 c=uC+uF*7.;p=mod(p-c+D*.5,D)-D*.5+c;
          float af=distance(p,uC),br=.0012+af*.0006,L=.15+.14*zd.w;vec3 zij=normalize(cross(val,p-uC));vec3 q=p+zij*position.x*br-val*position.y*L;
          vA=step(zd.x*.999,uR)*smoothstep(1.2,3.6,af)*smoothstep(13.,9.,af)*(.5+.5*zd.y);vU=vec2(position.x,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);if(q.y<0.)vA=0.;}`,
      fragmentShader: 'uniform vec3 uK;varying float vA;varying vec2 vU;void main(){float a=vA*(1.-vU.x*vU.x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.5,vU.y);if(a<.01)discard;gl_FragColor=vec4(uK,a*.42);}' });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6; return q;
  }
  // opspattende druppels op de grond, vlak bij de camera
  function spetters(n) {
    const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('zd', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ ...LAAG, uniforms: { uT, uR, uC, uF }, vertexShader: `attribute vec4 zd;uniform float uT,uR;uniform vec3 uC,uF;varying float vA,vT;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){float r=uT*(2.6+zd.w)+zd.z*9.,k=floor(r),t=r-k;vec2 D=vec2(15.),c=uC.xz+uF.xz*7.5,o=vec2(h(vec2(zd.x*97.,k)),h(vec2(zd.y*89.,k+3.)))*D;vec2 p=mod(o-c+D*.5,D)-D*.5+c;vec3 w=vec3(p.x,.012,p.y);float af=distance(w,uC),s=(.02+.02*zd.w)*(.7+.5*t);
          vec3 rx=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));w+=rx*position.x*s+vec3(0.,position.y*s*1.5*(1.-t*.4),0.);vA=step(zd.x,uR)*smoothstep(11.,4.,af)*smoothstep(.6,1.4,af)*(1.-t);vT=t;vU=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: 'varying float vA,vT;varying vec2 vU;void main(){float h=4.*vT*(1.-vT);vec2 p=vec2(vU.x*1.,vU.y*1.3);float a=smoothstep(.17,.04,length(p-vec2(.75*vT+.05,.12+h*.8)))+smoothstep(.15,.03,length(p-vec2(-.6*vT-.1,.1+h*.95)))+.8*smoothstep(.13,.03,length(p-vec2(.15-.2*vT,.12+h*1.05)))+.7*smoothstep(.3,.0,length(p*vec2(.8,2.2)))*(1.-vT);if(a*vA<.02)discard;gl_FragColor=vec4(.88,.92,.94,min(1.,a)*vA*.62);}' });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 5; return q;
  }

  // paraplu's: een koepel van acht banen, om en om in twee kleuren, met een steel en een haak
  let vorm = null; function paraplu() {
    if (vorm) return vorm; const deel = om => { const P = [], N = [], I = [], R = .54, H = .27; for (let b = om; b < 8; b += 2) { const o = P.length / 3; for (let r = 0; r <= 5; r++) for (let j = 0; j <= 4; j++) { const a = (b + j / 4) / 8 * TAU, u = r / 5, bol = Math.sin(j / 4 * Math.PI) * .035 * u, q = R * u - bol * .8, y = H * Math.cos(u * 1.35) / 1 - H * Math.cos(1.35) + bol * .6 - .02 * u * u; P.push(Math.cos(a) * q, y, Math.sin(a) * q); const n = V3(Math.cos(a) * u * .75, 1 - u * .45, Math.sin(a) * u * .75).normalize(); N.push(n.x, n.y, n.z); if (r && j) { const k = o + r * 5 + j; I.push(k - 6, k - 5, k - 1, k - 5, k, k - 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
    const steel = new THREE.CylinderGeometry(.009, .009, 1.08, 6).translate(0, -.29, 0); return vorm = [deel(0), deel(1), steel];
  }
  const KLEUR = [['#b3202c', '#f1ece2'], ['#1f4f91', '#f1ece2'], ['#1d2b45', '#1d2b45'], ['#2f6b46', '#e8d9a8'], ['#e0b32a', '#c4222c'], ['#2a2a2c', '#2a2a2c'], ['#7a2f5a', '#d9a7c4'], ['#e87a28', '#f7eecb'], ['#5b6b78', '#5b6b78']];
  // plekken: [x, hoogte van de koepel, z, kantelt x, kantelt z, kleur]
  function paraplus(l) {
    const G = new THREE.Group(), v = paraplu(), n = l.length, o = new THREE.Object3D(), mk = (g, kl) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: kl == null ? .4 : .42, side: THREE.DoubleSide, color: kl == null ? '#6b6a66' : '#fff' }), n); l.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3], p[5] * 1.7, p[4]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (kl != null) m.setColorAt(i, new THREE.Color(KLEUR[p[5] % KLEUR.length][kl])); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); return m; };
    mk(v[0], 0); mk(v[1], 1); mk(v[2]); return G;
  }
  function losseParaplu(nr) { const G = new THREE.Group(), v = paraplu(), k = KLEUR[nr % KLEUR.length]; [0, 1].forEach(i => { const m = new THREE.Mesh(v[i], new THREE.MeshStandardMaterial({ color: k[i], roughness: .42, side: THREE.DoubleSide })); m.castShadow = true; G.add(m); }); const s = new THREE.Mesh(v[2], new THREE.MeshStandardMaterial({ color: '#6b6a66', roughness: .4 })); s.castShadow = true; G.add(s); return G; }

  // een bliksemschicht: een grillige streep met een paar zijtakken, ver achter de baan. uB is hoe fel hij nu is
  const uB = { value: 0 };
  function schicht() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 4 * 80), 3)); g.setIndex(Array.from({ length: 80 }, (_, i) => [0, 1, 2, 1, 3, 2].map(k => i * 4 + k)).flat()); g.setDrawRange(0, 0);
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...LAAG, side: THREE.DoubleSide, uniforms: { uB }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uB;void main(){if(uB<.01)discard;gl_FragColor=vec4(vec3(1.5,1.55,1.75),min(1.,uB*2.));}' })); q.frustumCulled = false; q.renderOrder = 4;
    q.userData.nieuw = (cam, dicht) => { const P = g.attributes.position.array; let n = 0; const lijn = (x, y, eind, br, tak) => { let dx = 0; while (y > eind && n < 80) { const h = 6 + Math.random() * 9, x1 = x + (dx = dx * .35 + (Math.random() - .5) * 13), y1 = Math.max(eind, y - h), b1 = br * .94; P.set([x - br, y, 0, x + br, y, 0, x1 - b1, y1, 0, x1 + b1, y1, 0], n++ * 12); if (tak && Math.random() < .3) lijn(x1, y1, y1 - 18 - Math.random() * 30, br * .5, 0); x = x1; y = y1; br = b1; } }; lijn(0, 190, 4, 1.05, 1); g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = true;
      const f = cam.getWorldDirection(V3()), a = Math.atan2(f.x, f.z) + (Math.random() - .5) * .55 * Math.min(1.6, cam.aspect), d = 420 - 150 * dicht; q.position.set(cam.position.x + Math.sin(a) * d, 0, cam.position.z + Math.cos(a) * d); q.rotation.y = a; };
    return q;
  }

  /* alles bij elkaar: b = de baan (of null in het bos), G = de baan in 3D, w = het weer. Geeft een groep met stap() en weg() */
  function maak(S, G, b, w) {
    const U = G.userData, groep = new THREE.Group(), eigen = [], zand = b && b.grond === 'zand', k = Kwaliteit.k, veel = Kwaliteit.d.film ? 1 : k === 'licht' ? .3 : .6; S.add(groep); uR.value = w.valt;
    if (b) { const ms = [mat(0, zand), mat(1, zand)]; Spel.plassen(b, w).forEach((p, i) => { const m = new THREE.Mesh(vlek(b, p, .0135 + i * .0004), ms[p.modder]); m.receiveShadow = true; m.renderOrder = 1; groep.add(m); }); }
    if (w.valt) { groep.add(druppels(Math.round(15000 * veel)), spetters(Math.round(1500 * veel)));
      if (b && U.publiek) { const l = []; let z = 5; const r = () => (z = z * 16807 % 2147483647) / 2147483647; for (const p of U.publiek) { const u = r(), a = r(), c = r(), d = r(); if (p[3] < .85 || p[6] > .3 || u > .3 + .42 * w.valt) continue; if (l.some(q => Math.hypot(q[0] - p[0], q[2] - p[1]) < .62)) continue; l.push([p[0] + Math.sin(p[2]) * .1, (p[6] || 0) + 1.86 * p[3] + .1 + a * .1, p[1] + Math.cos(p[2]) * .1, (c - .5) * .3, (d - .5) * .3, Math.floor(a * 90)]); } if (l.length) groep.add(paraplus(l)); } }
    const flits = w.onweer ? schicht() : null; if (flits) groep.add(flits);
    // natte grond: donkerder en glad
    for (const [m, donker, glad] of U.natMat || []) { const oud = { c: m.color.clone(), r: m.roughness, e: m.envMapIntensity }; m.color.multiplyScalar(1 - donker * w.nat); m.roughness = 1 - glad * w.nat; m.envMapIntensity = .55; eigen.push(() => { m.color.copy(oud.c); m.roughness = oud.r; m.envMapIntensity = oud.e; }); }
    const f = V3(); return { groep, w, schicht(cam, dicht) { if (flits) flits.userData.nieuw(cam, dicht); }, flits(v) { uB.value = v; }, stap(cam, tijd, rondom) { uT.value = tijd % 3600; uC.value.copy(cam.position); cam.getWorldDirection(f); uF.value.copy(f); if (rondom) uF.value.multiplyScalar(.15); /* een hond kijkt ook opzij: dan regent het om hem heen */ }, weg() { S.remove(groep); eigen.forEach(q => q()); const v = vorm || []; groep.traverse(o => { if (o.geometry && !v.includes(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); }); uR.value = 0; } };
  }
  return { maak, licht, losseParaplu };
})();
