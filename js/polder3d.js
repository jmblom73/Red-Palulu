/* Polder3D: het buitengebied waar je met de hond langs de fiets loopt (wens van Jeroen, 25-12-2026: plattelandsweggetjes in plaats van de duinen).
   De weg loopt langs x. De fietser rijdt op het asfalt, de hond loopt in de berm, daarnaast ligt een sloot. De plek is verzonnen. */
const Polder3D = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, zacht = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let zaad = 17; const r = (a = 1, b) => { zaad = (zaad * 16807) % 2147483647; const u = zaad / 2147483647; return b == null ? u * a : a + u * (b - a); }, kies = l => l[Math.floor(r(l.length))];
  const WEG = [-5.35, -2.45], SLOOT = [[.85, 4.1], [-9.7, -7.5]], WATER = -.55, VELD = 46; // de weg, de twee sloten naast de weg, en de breedte van een akker
  // hoogte van de grond: vlak, met een bolle weg en twee sloten
  const h = (x, z) => { let y = z > WEG[0] && z < WEG[1] ? .045 * (1 - Math.pow((z - (WEG[0] + WEG[1]) / 2) / 1.45, 2)) : 0; for (const [a, b] of SLOOT) if (z > a && z < b) y = -1.05 * Math.min(zacht(a, a + 1.15, z), zacht(b, b - 1.15, z)); return y; };

  function grond() {
    const zs = [-260, -190, -130, -90, -60, -40, -26, -16, -11]; for (let z = -9.9; z < 4.4; z += .16) zs.push(z); zs.push(5.5, 8, 13, 22, 36, 60, 95, 140, 200, 260);
    const nx = 150, P = [], I = [], m = zs.length; for (let i = 0; i <= nx; i++) { const x = -300 + i * 4.2; zs.forEach((z, j) => { P.push(x, h(x, z), z); if (i && j) { const q = i * m + j; I.push(q - m - 1, q - m, q - 1, q - m, q, q - 1); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const mt = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .35 }); mt.onBeforeCompile = s => {
      s.vertexShader = 'varying vec3 wP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;');
      s.fragmentShader = 'varying vec3 wP;\n' + Baan3D.RUIS + s.fragmentShader.replace('#include <map_fragment>', `vec2 g=wP.xz;float v=length(wP-cameraPosition),fijn=smoothstep(16.,3.,v),n1=fm(g*.06),n2=fm(g*.8),kr=hs(floor(g*vec2(46.,46.)));
        // berm: hoog gras met dorre plukken en klaver
        vec3 c=mix(vec3(.13,.205,.045),vec3(.285,.35,.105),n2);c=mix(c,vec3(.40,.36,.16),smoothstep(.55,.8,fm(g*.33+9.))*.42);c*=.86+.24*fm(g*vec2(5.,11.));c*=1.+(kr-.5)*.4*fijn;
        // akkers achter de sloten: om de ${VELD} meter een ander gewas
        float kant=step(4.4,g.y)-step(g.y,-9.9),vx=(g.x+${VELD * 6}.+kant*11.)/${VELD}.,vk=floor(vx),rnd=hs(vec2(vk,kant*3.+7.)),akker=abs(kant);
        vec3 wei=mix(vec3(.20,.30,.055),vec3(.34,.44,.12),fm(g*.21))*(.9+.2*n2);wei*=.97+.06*smoothstep(-.3,.3,sin(g.y*1.4));
        vec3 hooi=mix(vec3(.44,.43,.17),vec3(.58,.54,.25),fm(g*vec2(.12,.9)));hooi*=.9+.16*sin(g.y*2.1);
        vec3 klei=mix(vec3(.17,.115,.07),vec3(.29,.205,.13),fm(g*vec2(.4,2.)));klei*=.72+.42*smoothstep(-.6,.8,sin(g.y*7.));
        vec3 kool=mix(vec3(.16,.13,.08),vec3(.16,.30,.10),smoothstep(-.25,.5,sin(g.y*5.2)+.5*sin(g.x*6.)+(n2-.5)));
        vec3 vd=rnd<.44?wei:rnd<.62?hooi:rnd<.8?klei:kool;float rand=smoothstep(.0,.012,fract(vx))*smoothstep(1.,.988,fract(vx));vd=mix(vec3(.10,.14,.045),vd,rand);c=mix(c,vd,akker*smoothstep(0.,1.6,max(g.y-4.4,-9.9-g.y)+n2*1.2));
        // slootkant: donkere, natte klei onderaan
        c=mix(c,vec3(.085,.07,.045)*(.7+.6*n2),smoothstep(-.28,-.62,wP.y));c=mix(c,c*vec3(.72,.85,.6),smoothstep(0.,-.25,wP.y));
        // het weggetje: oud asfalt met gelapte plekken, brokkelige randen en zand langs de kant
        float af=min(g.y-(${WEG[0].toFixed(2)}),(${WEG[1].toFixed(2)})-g.y)+(fm(g*1.9)-.5)*.34+(n2-.5)*.1,asf=smoothstep(-.02,.05,af),st=hs(floor(g*150.));
        vec3 as=mix(vec3(.105,.105,.107),vec3(.185,.18,.172),fm(g*vec2(.35,1.3)));as*=.82+.42*st*fijn+.18*(1.-fijn);float lap=smoothstep(.62,.635,ns(g*vec2(.21,.8)+40.));as=mix(as,vec3(.062,.063,.068)*(.8+.5*st),lap*.8);as*=1.+.16*exp(-pow((abs(g.y+3.9)-.72)/.26,2.));
        float sch=smoothstep(.035,.0,abs(ns(g*vec2(1.1,1.7)+3.)-.5)*.6)*smoothstep(.4,.62,fm(g*.23+20.));as*=1.-.55*sch*fijn;
        float zk=smoothstep(.42,.02,abs(af-.02));c=mix(c,mix(vec3(.30,.235,.15),vec3(.45,.37,.25),n2),zk*(1.-asf)*.75);c=mix(c,mix(as,vec3(.36,.30,.21),smoothstep(.28,.02,af)*.5*n2),asf);diffuseColor.rgb=c;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,.78,asf);')
        .replace('#include <normal_fragment_maps>', `{float v2=length(vViewPosition);float hh=mix(fm(wP.xz*6.)*.05+fm(wP.xz*19.)*.018,hs(floor(wP.xz*150.))*.0022+fm(wP.xz*3.)*.006,asf)*smoothstep(20.,3.,v2);vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);vec3 R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2));}`); };
    const q = new THREE.Mesh(g, mt); q.receiveShadow = true; return q;
  }
  function water() {
    const mt = new THREE.MeshStandardMaterial({ color: '#26332a', roughness: .07, envMapIntensity: 1.25 }); mt.onBeforeCompile = s => { s.uniforms.uT = Natuur3D.klok.uT; s.vertexShader = 'varying vec3 wP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;');
      s.fragmentShader = 'varying vec3 wP;uniform float uT;\n' + Baan3D.RUIS + s.fragmentShader.replace('#include <map_fragment>', 'float kroos=smoothstep(.54,.6,fm(wP.xz*vec2(.35,1.5)+4.))*smoothstep(.35,.6,fm(wP.xz*6.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.16,.27,.04),vec3(.30,.42,.09),hs(floor(wP.xz*70.))),kroos);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.9,kroos);')
        .replace('#include <normal_fragment_maps>', '{float a=fm(wP.xz*vec2(2.2,3.)+uT*.18),b=fm(wP.xz*vec2(2.2,3.)-uT*.15+9.);vec3 nw=normalize(vec3((a-.5)*.09,1.,(b-.5)*.09));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}'); };
    const P = [], I = []; for (const [a, b] of SLOOT) { const o = P.length / 3, z0 = a + .35, z1 = b - .35; P.push(-300, WATER, z0, 330, WATER, z0, 330, WATER, z1, -300, WATER, z1); I.push(o, o + 2, o + 1, o, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mt); m.receiveShadow = true; return m;
  }
  // een zwartbonte koe, grazend of met de kop omhoog. Elke koe heeft eigen vlekken
  function koe(G, x, z, ry, graast, n) {
    const P = [], N = [], K = [], I = [], wit = new THREE.Color('#e9e4d8'), zw = new THREE.Color(n % 5 === 3 ? '#6b2f1c' : '#1c1a19'), roze = new THREE.Color('#d9a594'), M = new THREE.Matrix4(), v = V3(), nm = new THREE.Matrix3(), vlek = p => Math.sin(p.x * 4.1 + n * 1.7) + Math.sin(p.y * 5.3 + n * 2.9 + p.z * 2.) + Math.sin(p.z * 4.7 + p.x * 2.3 + n * .8) > -.15;
    const bij = (g, pos, rot, sc, kl) => { M.compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), sc); nm.getNormalMatrix(M); const o = P.length / 3, a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); const c = kl || (vlek(v) ? zw : wit); P.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } for (const i of g.index.array) I.push(i + o); };
    const bol = new THREE.SphereGeometry(1, 26, 18), S1 = V3(1, 1, 1); { const a = bol.attributes.position; }
    const romp = new THREE.CapsuleGeometry(.41, .86, 10, 26); bij(romp, V3(0, 1.0, 0), [0, 0, Math.PI / 2], V3(1, 1, .82)); bij(bol, V3(-.55, 1.08, 0), [0, 0, 0], V3(.36, .36, .31)); bij(bol, V3(.52, 1.05, 0), [0, 0, 0], V3(.34, .4, .29)); bij(bol, V3(-.05, .84, 0), [0, 0, 0], V3(.62, .33, .33)); bij(bol, V3(-.42, .66, 0), [0, 0, 0], V3(.17, .13, .14), roze);
    const kop = graast ? V3(1.12, .32, 0) : V3(1.16, 1.32, .02), nek = V3(.68, 1.16, 0), d = kop.clone().sub(nek), l = d.length(), hoek = Math.atan2(d.y, d.x); bij(new THREE.CylinderGeometry(.13, .24, l, 18), nek.clone().add(kop).multiplyScalar(.5), [0, 0, hoek - Math.PI / 2], V3(1, 1, .72)); const kh = graast ? -1.15 : -.5; bij(bol, kop.clone().add(V3(Math.cos(kh) * .1, Math.sin(kh) * .1, 0)), [0, 0, kh], V3(.27, .135, .12)); bij(bol, kop.clone().add(V3(Math.cos(kh) * .31, Math.sin(kh) * .31, 0)), [0, 0, kh], V3(.085, .09, .09), roze); for (const s of [-1, 1]) bij(bol, kop.clone().add(V3(-.06, .1, .17 * s)), [s * .5, 0, .1], V3(.05, .035, .12));
    for (const [px, pz] of [[.56, .19], [.48, -.19], [-.6, .19], [-.7, -.18]]) { bij(new THREE.CylinderGeometry(.095, .055, .46, 12), V3(px, .66, pz), [0, 0, 0], S1); bij(new THREE.CylinderGeometry(.052, .05, .46, 12), V3(px + .01, .23, pz), [0, 0, 0], S1, wit); bij(new THREE.CylinderGeometry(.055, .068, .08, 12), V3(px + .02, .04, pz), [0, 0, 0], S1, new THREE.Color('#2b2520')); } bij(new THREE.CylinderGeometry(.018, .03, .8, 8), V3(-.92, .86, 0), [0, 0, -.1], S1); bij(bol, V3(-.95, .44, 0), [0, 0, 0], V3(.04, .11, .04), wit);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .5 })); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; G.add(m);
  }
  // boerderij: woonhuis met schuur eraan, een losse stal en een hooiberg
  function hoeve(B, x, z, ry, kl) {
    const M = new THREE.Matrix4().compose(V3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(1, 1, 1)), op = (a, b, c) => M.clone().multiply(new THREE.Matrix4().makeTranslation(a, b, c)), doos = (w, hh, d, a, b, c, k) => B.doos(w, hh, d, a, b, c, k, 0, 0, M), dak = (w, d, rh, a, b, c, k) => B.zet(Baan3D.zadel(w, d, rh), k, op(a, b, c));
    doos(13, 3, 8.4, 0, 1.5, 0, kl[0]); doos(13.1, .5, 8.5, 0, .25, 0, '#3b3633'); dak(13.8, 9.4, 4.3, 0, 3, 0, kl[1]); for (const a of [-5.4, 5.4]) doos(.7, 1.6, .9, a, 7.2, 0, kl[0]);
    doos(19, 2.7, 11, 16, 1.35, 0, kl[0]); dak(19.8, 12.4, 5.2, 16, 2.7, 0, kl[2]);
    for (const s of [-1, 1]) { for (const a of [-4.6, -2.2, 2.2, 4.6]) { doos(1.3, 1.6, .1, a, 1.75, 4.22 * s, '#f2efe4'); doos(1.08, 1.36, .12, a, 1.75, 4.23 * s, '#28333a'); doos(1.3, .07, .14, a, 1.75, 4.24 * s, '#f2efe4'); for (const q of [-1, 1]) doos(.5, 1.6, .06, a + q * .93, 1.75, 4.24 * s, '#2d5a3c'); } doos(1.2, 2.3, .12, 0, 1.15, 4.23 * s, '#2d5a3c'); for (const a of [10, 13, 19, 22]) doos(1.1, .6, .1, a, 1.9, 5.53 * s, '#e9e5d8'); doos(3.2, 2.6, .12, 16, 1.3, 5.54 * s, '#2d5a3c'); }
    doos(24, 3.2, 12, 12, 1.6, -19, '#6d6a62'); dak(25, 13.4, 3.4, 12, 3.2, -19, '#8b8a84'); for (const a of [4, 9, 14, 19]) doos(3, 2.6, .1, a, 1.3, -12.95, '#4b5b4e');
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) B.cil(.12, .14, 6.4, -14 + a, 3.2, -12 + b, '#6b5138', 8, M); B.cil(3.4, 3.4, 3.4, -14, 1.7, -12, '#b59a5a', 20, M); B.zet(new THREE.ConeGeometry(4.9, 2.2, 4).rotateY(Math.PI / 4), '#7a5b45', op(-14, 6.6, -12));
  }
  function kerk(B, x, z) { B.doos(6, 24, 6, x, 12, z, '#7b5141'); B.zet(new THREE.ConeGeometry(4.2, 17, 8), '#4d565c', new THREE.Matrix4().makeTranslation(x, 32.5, z)); B.doos(24, 9, 10, x + 15, 4.5, z, '#815545'); B.zet(Baan3D.zadel(25, 11.5, 8), '#4d5257', new THREE.Matrix4().makeTranslation(x + 15, 9, z)); for (const s of [-1, 1]) B.doos(1.4, 3, .2, x + s * 1.2, 19, z + 3.05, '#33302d'); for (let i = 0; i < 16; i++) { const a = x - 70 + i * 10 + r(-3, 3), b = z + r(-14, 14); if (Math.abs(a - x - 8) < 18) continue; B.doos(9, 4, 7, a, 2, b, kies(['#8d5a48', '#a08a74', '#d9d2c2'])); B.zet(Baan3D.zadel(9.8, 8, 3.6), kies(['#9b4630', '#5b514b', '#a8553a']), new THREE.Matrix4().makeTranslation(a, 4, b)); } }

  function maak(scene) {
    zaad = 421; const G = new THREE.Group(), fijn = Kwaliteit.d.erf; scene.add(G); G.add(grond(), water());
    // knotwilgen langs de sloot aan de overkant van de weg: een dikke, korte stam met een pruik van takken
    const B = new Baan3D.Bak(), wilg = [], rij = []; for (let x = -118; x < 176; x += r(9, 12.5)) wilg.push([x, -6.95 + r(-.12, .12), r(3.1, 3.9), 1]); const W = Natuur3D.bomen(wilg, 999); W.position.y = 1.12; G.add(W);
    for (const [x, z] of wilg) { const a = r(-.05, .05); B.cil(.27, .36, 1.95, x, .95, z, '#5d5242', 14, undefined, a, r(-.05, .05)); for (let i = 0; i < 9; i++) { const q = i * 2.4 + r(.6), d = i ? r(.2, .34) : 0; B.zet(new THREE.SphereGeometry(1, 10, 8), kies(['#54493a', '#4c4234', '#5f5443']), new THREE.Matrix4().compose(V3(x + Math.cos(q) * d, 1.9 + r(-.1, .16), z + Math.sin(q) * d), new THREE.Quaternion(), V3(r(.17, .27), r(.15, .24), r(.17, .27)))); } }
    // populieren langs de kavels, een houtwal en bos aan de horizon
    for (const x of [-92, -18, 74, 150]) for (let z = -34; z > -128; z -= r(6, 8)) rij.push([x + r(-.6, .6), z, r(15, 20), 0]); for (const x of [-60, 32, 118]) for (let z = 44; z < 150; z += r(6.5, 9)) rij.push([x + r(-.6, .6), z, r(14, 19), 0]); for (let i = 0; i < 120; i++) { const a = r(6.283), d = r(150, 215); rij.push([20 + Math.cos(a) * d * 1.25, Math.sin(a) * d, r(9, 15), 1]); } for (const [x, z] of [[22, -44], [52, -46], [36, -78], [-46, 42], [-14, 46], [116, 52], [12, -40], [-60, 60]]) for (let i = 0; i < 3; i++) rij.push([x + r(-3, 3), z + r(-3, 3), r(8, 12), 1]); { const z0 = zaad, meer = []; zaad = 3307; for (let i = 0; i < [0, 40, 120, 240][Kwaliteit.d.om]; i++) { const w = i % 6, c = [[-78, -62], [58, -70], [140, -52], [-86, 74], [54, 62], [150, 92]][w], a = r(6.283), d = Math.sqrt(r()) * 17; meer.push([c[0] + Math.cos(a) * d * 1.6, c[1] + Math.sin(a) * d, i % 4 ? r(8, 15) : r(1.5, 3), r() < .6 ? 1 : 2]); } zaad = z0; rij.push(...meer); } G.add(Natuur3D.bomen(rij, 0)); { const b = Baan3D.bosrand(255, 9); b.position.x = 20; G.add(b); }
    hoeve(B, 28, -58, .12, ['#8d4a38', '#a5492f', '#6a5347']); hoeve(B, -42, 58, 3.3, ['#9a5a43', '#5c5049', '#a3482f']); hoeve(B, 122, 66, 2.9, ['#cfc6b3', '#a5492f', '#5c5049']); kerk(B, 96, -205); kerk(B, -150, 190);
    // weipalen met draad langs de sloot aan de kant van de hond, en witte paaltjes langs de weg
    for (let x = -120; x < 180; x += 3.4) { B.cil(.045, .05, 1.25, x, .58, 4.95 + r(-.03, .03), '#77695a', 7, undefined, r(-.05, .05), r(-.06, .06)); for (const y of [.5, .8, 1.08]) B.doos(3.4, .009, .009, x + 1.7, y, 4.95, '#8d8a84'); } for (let x = -114; x < 180; x += 24) { B.doos(.1, .92, .07, x, .44, -5.72, '#f1efe6'); B.doos(.105, .16, .075, x, .72, -5.72, '#1d1c1b'); B.doos(.05, .1, .08, x, .72, -5.72, '#b8321f'); }
    // een landhek en een melkbus bij de weg
    for (const x of [-70, 16, 98]) { for (const y of [.35, .62, .9, 1.16]) B.doos(3.6, .08, .035, x, y, -10.6, '#8c8475'); for (const a of [-1.8, 0, 1.8]) B.doos(.1, 1.35, .1, x + a, .66, -10.6, '#77695a'); }
    G.add(B.mesh());
    // koeien in de wei achter de sloot
    zaad = 911; const plek = []; for (let i = 0; i < 400 && plek.length < Math.min(30, 12 + fijn / 1500); i++) { const x = r(-112, 176), z = r() < .62 ? 6.6 + Math.pow(r(), 1.5) * 26 : -14 - r(18); if (plek.every(p => Math.hypot(p[0] - x, p[1] - z) > 3.6)) plek.push([x, z]); } plek.forEach(([x, z], i) => koe(G, x, z, r(6.283), r() < .68, i));
    // riet en hoog gras langs het water, pollen in de berm
    zaad = 77; const ri = [], po = [], wa = []; for (let i = 0, n = Math.round(Math.min(4200, fijn * .07)); i < n; i++) { const x = r(-112, 176); if (Math.sin(x * .19) + Math.sin(x * .43 + 2) * .7 < -.25) continue; const k = r(); const z = k < .4 ? r(1.35, 1.85) : k < .8 ? r(3.1, 3.75) : r(-9.3, -8.8); ri.push([x, z, h(x, z) - .02]); } G.add(Baan3D.pollen(ri, .82, '#e8dc9c'));
    for (let i = 0, n = Math.round(Math.min(30000, fijn * .42)); i < n; i++) { const x = r(-108, 172), k = r(), z = k < .62 ? -2.32 + Math.pow(r(), .8) * 3.3 : k < .8 ? r(-7.4, -5.5) : r(4.1, 8); po.push([x, z, h(x, z) - .02]); } G.add(Baan3D.pollen(po, .15, '#dfe6ae'));
    // fluitenkruid: witte schermen in de berm aan de slootkant en langs de wilgen
    const T = document.createElement('canvas'); T.width = T.height = 128; { const g = T.getContext('2d'); for (let i = 0; i < 5; i++) { const x = 26 + i * 19, y = 16 + Math.abs(i - 2) * 15 + r(14), b = 64 + (x - 64) * .3; g.strokeStyle = '#6d8240'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(b, 128); g.quadraticCurveTo(b + (x - b) * .2, 70, x, y + 5); g.stroke(); for (let j = 0; j < 26; j++) { const a = r(6.283), q = Math.sqrt(r()) * 8.5; g.fillStyle = r() < .8 ? '#f7f6ea' : '#d8ddb8'; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q * .5, 1.25, 0, 7); g.fill(); } } for (let i = 0; i < 16; i++) { const x = 64 + r(-26, 26), y = r(74, 122); g.fillStyle = '#5b7434'; g.beginPath(); g.ellipse(x, y, r(5, 9), 2.4, r(-.8, .8), 0, 7); g.fill(); } }
    for (let i = 0, n = Math.round(Math.min(700, fijn * .013)); i < n; i++) { const x = r(-108, 172); if (Math.sin(x * .11 + 1) + Math.sin(x * .37) * .6 < 0) continue; const z = r() < .55 ? r(1.05, 1.6) : r(-7.5, -6); wa.push([x, z, h(x, z) - .03]); } const fl = Baan3D.pollen(wa, .62, '#ffffff'), tx = new THREE.CanvasTexture(T); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; fl.material.map = tx; G.add(fl);
    G.userData.licht = { ...Baan3D.LICHT.zon, h: .56, a: 1.12, wolk: .62, kracht: 3.3, mist: '#cfdde4' }; return G;
  }
  return { maak, h, WEG };
})();
