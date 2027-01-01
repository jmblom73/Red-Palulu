/* Training3D: vormen voor de trainingen. De Drunense Duinen, een fiets met berijder, een hand met een sok, en mensen. Het spelen zelf staat in hondspel.js. */
const Training3D = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, zacht = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let z0 = 5; const r = (a = 1, b) => { z0 = (z0 * 16807) % 2147483647; const u = z0 / 2147483647; return b == null ? u * a : a + u * (b - a); };
  const mat = (kleur, o = {}) => new THREE.MeshStandardMaterial({ color: kleur, roughness: .7, ...o });
  const buis = (a, b, d, m, d2 = d) => { const l = a.distanceTo(b), q = new THREE.Mesh(new THREE.CylinderGeometry(d2, d, l, 14), m); q.position.copy(a).lerp(b, .5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); q.castShadow = true; return q; };
  const legBuis = (q, a, b) => { q.scale.y = a.distanceTo(b); q.position.copy(a).lerp(b, .5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); };

  /* ---------- Drunense Duinen: midden in het open, glooiende stuifzand (wens van Jeroen, 25-12-2026), met een hoge zandheuvel, hei, losse dennen en bos in de verte ---------- */
  /* De zandheuvel: 25 m hoog en 20 graden steil (Jeroen, 26-12-2026: "dan mag de heuvel ook ietsje minder steil en hoog (20 graden, 25 meter hoog)"). Zo'n helling is ongeveer 70 m lang. top = hoe rond de kop is, voet = hoe ver van de top jullie staan als de bal omhoog gaat, breed = tot waar hij kaal is */
  const HEUVEL = { x: 104, z: -6, hoog: 25, graden: 20, top: 8, voet: 32, breed: 70 }, TAN = Math.tan(HEUVEL.graden * Math.PI / 180);
  const heuvelH = (x, z) => { const u = (HEUVEL.hoog / TAN + HEUVEL.top - Math.sqrt((x - HEUVEL.x) ** 2 + (z - HEUVEL.z) ** 2 + HEUVEL.top ** 2)) / 7; return TAN * 7 * (u > 30 ? u : Math.log(1 + Math.exp(u))); };
  /* Het zand (naar het Gemini-beeld van Jeroen, 26-12-2026). ribbel: windribbels van een halve meter met een flauwe loefzijde en een steile lijzijde; x = hoogte 0..1.
     stap: schoenafdrukken, hier en daar, x = diepte (-1 in de afdruk, iets boven 0 op de opgeduwde rand) */
  const ZAND = `vec2 ribbel(vec2 g,float w){float f=fract(g.x*2.3+g.y*.7+w*.62),u=f<.68?f/.68:(1.-f)/.32;u=u*u*(3.-2.*u);return vec2(u,f);}
    vec4 stap(vec2 g){vec2 c=floor(g/1.15),f=g-(c+.5)*1.15;float a=hs(c+3.),b=hs(c*1.7+11.);if(a>.34*smoothstep(.38,.6,fm(c*.21+4.)+.14))return vec4(0.);f-=(vec2(b,hs(c+29.))-.5)*.42;float h=b*2.4-1.2;f=mat2(cos(h),sin(h),-sin(h),cos(h))*f;
      float zool=length((f-vec2(.055,0.))/vec2(.105,.052)),hak=length((f+vec2(.09,0.))/vec2(.058,.043)),d=min(zool,hak);d+=(ns(g*31.)-.5)*.35;return vec4(-smoothstep(1.15,.45,d)+.3*smoothstep(1.9,1.3,d)*smoothstep(.85,1.3,d),d,0.,0.);}
    float hoogte(vec2 g,float w,float ri){return ribbel(g,w).x*.042*ri+stap(g).x*.032*step(.2,ri);}\n`;
  const DEN = [[-31, -27], [6, 27], [-44, 13], [12, -33], [26, 38], [-12, 42]]; // de plekken zijn verzonnen
  const duinH = (x, z) => {
    const d = Math.hypot(x - 4, z), H = heuvelH(x, z), glad = 1 - .92 * Math.min(1, H / 5), v = zacht(36, 84, d) * glad; let y = Math.sin(x * .11 + z * .05) * .55 + Math.sin(x * .06 - z * .13 + 1) * .6 + Math.sin(x * .21 + z * .17 + 2) * .16;
    if (v > 0) { const a = Math.sin(x * .071 + z * .05) * .5 + .5, b = Math.sin(x * .143 - z * .11 + 2) * .5 + .5, c = Math.sin(x * .047 - z * .061 + 1.3) * .5 + .5; y += v * (a * 2.9 + b * 1.3 + c * c * 3.4 + .8); } return y * glad + H; };
  function maakDuin(scene) {
    z0 = 99; const G = new THREE.Group(), li = { ...Baan3D.LICHT.laat, h: .42, a: 1.05, waas: 1 }; scene.add(G);
    const g = new THREE.PlaneGeometry(400, 400, 360, 360).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = c => c * (.55 + .45 * Math.abs(c) / 200), x = k(p.getX(i)), z = k(p.getZ(i)); p.setXYZ(i, x, duinH(x, z), z); } g.computeVertexNormals(); // in het midden is het net fijner
    const m = new THREE.MeshStandardMaterial({ roughness: 1, color: '#fff' });
    m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 wP;varying vec3 wN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;'); s.uniforms.uDuin = Grond.duin;
      s.fragmentShader = 'varying vec3 wP;varying vec3 wN;\n' + 'uniform sampler2D uDuin;\n' + Baan3D.RUIS + ZAND + s.fragmentShader.replace('#include <map_fragment>', `vec2 g=wP.xz;float v=length(wP-cameraPosition),n1=fm(g*.11),n2=fm(g*.9),steil=1.-normalize(wN).y;vec3 zd=mix(vec3(.50,.40,.275),vec3(.69,.575,.41),n1);zd*=.84+.28*n2;float ko=hs(floor(g*210.)),ko2=hs(floor(g*74.)+5.);zd*=1.+((ko-.5)*.34+(ko2-.5)*.16)*smoothstep(12.,2.,v); zd*=mix(vec3(1.),texture2D(uDuin,g*.62).rgb/vec3(.645,.527,.429),.8*smoothstep(26.,5.,v)); // Jeroens duinzand, van dichtbij\n
        float wpR=fm(g*.42+7.)*9.+n2*1.5+ns(g*2.7)*.5,rs=smoothstep(.3,.62,fm(g*.13+21.))*.75+.25;vec2 rb=ribbel(g,wpR);zd*=mix(1.,.66+.46*rb.x,rs*.9*smoothstep(75.,20.,v)); // in de dalen van de ribbels ligt schaduw en donkerder zand
        vec4 vt=stap(g);zd*=1.-.5*smoothstep(0.,-1.,vt.x)*smoothstep(34.,12.,v);
        // op de kop licht, los stuifzand; in de laagte wat donkerder en grauwer
        zd*=.93+.05*clamp(wP.y,-1.4,2.);zd=mix(zd,zd*1.14,smoothstep(.02,.09,steil)*.35);
        // hei, mos en dood gras in plukken; de zandheuvel zelf is kaal
        float d=length(g-vec2(4.,0.)),kaal=smoothstep(66.,46.,length(g-vec2(${HEUVEL.x}.,${HEUVEL.z}.))),pl=fm(g*.085+3.)+smoothstep(30.,78.,d)*.24-kaal*.65,hei=smoothstep(.55,.63,pl+(n2-.5)*.13);
        vec3 hk=mix(vec3(.16,.145,.075),vec3(.29,.185,.19),fm(g*1.7));hk*=.6+.8*ns(g*7.);vec3 mos=mix(vec3(.25,.25,.10),vec3(.47,.41,.21),fm(g*2.6));zd=mix(zd,mos,smoothstep(.47,.57,pl+(n2-.5)*.16)*.75);zd=mix(zd,hk,hei);
        // losse sporen van honden en wandelaars, kriskras en nergens een pad
        float sp=smoothstep(.7,.86,ns(g*3.1))*smoothstep(.5,.7,fm(g*.17+30.))*(1.-hei);zd*=1.-.2*sp*smoothstep(16.,4.,v);diffuseColor.rgb=zd;`)
        .replace('#include <normal_fragment_maps>', `{const float E=.012;float v2=length(vViewPosition),ri=(1.-hei)*rs*smoothstep(90.,25.,v2);
        float h0=hoogte(g,wpR,ri),hx=hoogte(g+vec2(E,0.),wpR,ri),hz=hoogte(g+vec2(0.,E),wpR,ri);vec3 nw=normalize(wN);nw=normalize(nw-vec3(hx-h0,0.,hz-h0)/E*(1.-hei*.4)-vec3(ns(g*7.+31.)-.5,0.,ns(g*7.+77.)-.5)*(.16+hei*.9)*smoothstep(28.,5.,v2)-vec3(ns(g*23.)-.5,0.,ns(g*23.+40.)-.5)*.3*smoothstep(14.,3.,v2));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`); };
    const gr = new THREE.Mesh(g, m); gr.receiveShadow = true; gr.castShadow = true; G.add(gr);
    // bos rondom, een enkele den of berk in het zand
    const bl = [], b1 = (x, z, h, s) => bl.push([x, z, h, s, duinH(x, z) - .05]); for (let i = 0; i < 330; i++) { const a = r(6.283), d = 82 + Math.pow(r(), .8) * 78; b1(4 + Math.cos(a) * d, Math.sin(a) * d, r(8, 16), i % 5 < 4 ? (r(), 3) : r() < .3 ? 2 : 1); } for (let i = 0; i < 26; i++) { const a = r(6.283), d = r(56, 80); b1(4 + Math.cos(a) * d, Math.sin(a) * d, r(3.5, 7.5), r() < .6 ? 2 : 1); } for (const [x, z] of DEN) { b1(x, z, r(4.5, 7), 3); if (r() < .6) b1(x + r(1.2, 2.2), z + r(-1.5, 1.5), r(3, 4.5), 3); } { const n = [0, 40, 110, 220][Kwaliteit.d.om]; for (let i = 0; i < n; i++) { const a = r(6.283), laag = i % 3 === 0, d = laag ? r(48, 76) : r(60, 110), x = 4 + Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - HEUVEL.x, z - HEUVEL.z) > HEUVEL.breed && bl.every(q => Math.hypot(q[0] - x, q[1] - z) > (laag ? 1.5 : 2.6))) b1(x, z, laag ? r(1.2, 3) : r(7, 15), r() < .35 ? 1 : 2); } } G.add(Natuur3D.bomen(bl.filter(q => Math.hypot(q[0] - HEUVEL.x, q[1] - HEUVEL.z) > HEUVEL.breed - 12))); /* de heuvel zelf is kaal */ G.add(Baan3D.bosrand(178, 14));
    // helmgras en hei: hoge plukken op de duinen, nooit midden op de zandheuvel
    const po = [], he = [], n = Math.round(Kwaliteit.d.erf * .4); for (let i = 0; i < n * 5 && po.length < n; i++) { const a = r(6.283), e = Math.sqrt(r()) * 66, x = 4 + Math.cos(a) * e, z = Math.sin(a) * e, d = Math.sin(x * .31 + z * .4) + Math.sin(x * .13 - z * .27) + Math.sin(x * .71 + z * .53) * .5; if (d < .75 + r(.8) || Math.hypot(x - HEUVEL.x, z - HEUVEL.z) < 52 + r(16)) continue; (r() < .2 ? he : po).push([x, z, duinH(x, z) - .02]); } G.add(Baan3D.pollen(po, .26, '#ffd98c'), Baan3D.pollen(he, .2, '#a9788c'));
    G.userData.licht = li; return G;
  }

  /* ---------- fiets met berijder ---------- */
  function fiets(baas = {}) {
    const G = new THREE.Group(), zw = mat('#17191b', { roughness: .35, metalness: .2 }), ch = mat('#d9dcdd', { metalness: .95, roughness: .22 }), ru = mat('#141414', { roughness: .9 }), le = mat('#5a371f', { roughness: .55 }), jas = mat('#d9a514', { roughness: .8 }), br = mat('#34496a', { roughness: .95 }), sc = mat('#e7e3d8'), hu = mat('#c98f6c', { roughness: .6 }), ha = mat('#4a3020', { roughness: .95 });
    const wiel = x => { const w = new THREE.Group(); const b = new THREE.Mesh(new THREE.TorusGeometry(.335, .019, 12, 60), ru); b.castShadow = true; const v = new THREE.Mesh(new THREE.TorusGeometry(.314, .011, 8, 60), ch); v.scale.z = 1.6; w.add(b, v); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, c = a + (i % 4 < 2 ? .5 : -.5), k = i % 2 ? .03 : -.03; w.add(buis(V3(Math.cos(c) * .028, Math.sin(c) * .028, k), V3(Math.cos(a) * .31, Math.sin(a) * .31, 0), .0012, ch)); } w.add(new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .09, 14).rotateX(Math.PI / 2), ch)); w.position.set(x, .355, 0); G.add(w); return w; };
    const wa = wiel(-.55), wv = wiel(.56), T = V3(-.08, .29, 0), zd = V3(-.24, .84, 0), kop = V3(.36, .86, 0), kop2 = V3(.4, .72, 0), as = V3(.56, .355, 0), aa = V3(-.55, .355, 0);
    G.add(buis(T, zd, .016, zw), buis(T, kop2, .018, zw), buis(V3(-.19, .66, 0), kop2, .016, zw), buis(kop2, V3(.35, .95, 0), .017, zw)); for (const s of [-1, 1]) G.add(buis(aa.clone().setZ(.05 * s), T.clone().setZ(.03 * s), .009, zw), buis(aa.clone().setZ(.05 * s), V3(-.2, .74, .015 * s), .008, zw), buis(as.clone().setZ(.05 * s), kop2.clone().setZ(.035 * s), .0105, zw), buis(as.clone().setZ(.05 * s), as.clone().setZ(.05 * s), .001, zw));
    for (const [x, a, l] of [[-.55, .35, 2.5], [.56, .1, 2.2]]) { const sp = new THREE.Mesh(new THREE.TorusGeometry(.375, .024, 8, 40, l), zw); sp.position.set(x, .355, 0); sp.rotation.z = a; sp.scale.z = 1.5; sp.castShadow = true; G.add(sp); }
    const zad = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 12), le); zad.scale.set(1.1, .38, .78); zad.position.set(-.27, .92, 0); G.add(zad, buis(zd, V3(-.27, .9, 0), .013, ch)); const kast = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .46, 6, 16), zw); kast.rotation.z = Math.PI / 2 - .12; kast.scale.z = .35; kast.position.set(-.31, .32, .055); G.add(kast);
    for (const s of [-1, 1]) G.add(buis(V3(.35, .98, 0), V3(.3, 1.04, .22 * s), .011, ch), buis(V3(.3, 1.04, .22 * s), V3(.13, 1.02, .27 * s), .011, ch), buis(V3(.19, 1.03, .255 * s), V3(.09, 1.01, .275 * s), .017, le)); const la = new THREE.Mesh(new THREE.SphereGeometry(.055, 18, 12), ch); la.position.set(.47, .87, 0); G.add(la);
    // berijder, de speler zelf (persoon 3): heup, romp, armen en hoofd staan stil, de benen trappen
    const wie = Mens3D.maak(3, { fijn: 1, ...baas }), W = wie.userData, MM = wie.scale.y, inW = (x, y, z) => V3((x + .235) / MM, (y - .985) / MM + .93, z / MM); wie.position.set(-.235, .985 - .93 * MM, 0); G.add(wie); // zit op het zadel, benen trappen, rechterhand houdt ook de lijn
    const pedalen = [-1, 1].map(s => { const c = buis(V3(), V3(0, 1, 0), .009, ch), t = new THREE.Mesh(new THREE.BoxGeometry(.1, .022, .085), ru); c.geometry.dispose(); c.geometry = new THREE.CylinderGeometry(.009, .009, 1, 10); t.castShadow = true; G.add(c, t); return { s, c, t }; });
    const lijn = new THREE.Mesh(new THREE.BufferGeometry(), mat('#8a2a24', { roughness: .8 })); lijn.frustumCulled = false; G.userData = { stap(s) {
      wa.rotation.z = wv.rotation.z = -s / .355; const w = -s / .355 / 2.3, enkel = [], teen = []; for (const q of pedalen) { const h = w + (q.s > 0 ? 0 : Math.PI), pz = .115 * q.s, pe = V3(T.x + Math.cos(h) * .17, T.y + Math.sin(h) * .17, pz); enkel.push(inW(pe.x - .06, pe.y + .1, pz)); teen.push(-.12 + Math.sin(h) * .14); q.t.position.copy(pe); legBuis(q.c, V3(T.x, T.y, pz * .6), pe.clone().setZ(pz * .6)); }
      W.zet({ heup: V3(0, .93, 0), buk: .2 + .012 * Math.sin(w * 2), rol: .022 * Math.sin(w), draai: .02 * Math.cos(w), enkel, teen, knie: [V3(1, .3, -.05), V3(1, .3, .05)], hand: [inW(.055, 1.055, -.262), inW(.055, 1.055, .262)], vuist: [.92, .92], duim: [V3(-.2, .15, 1), V3(-.2, .15, -1)], pols: [V3(1, -.35, 0), V3(1, -.35, 0)], elleboog: [V3(-.5, -.8, -.6), V3(-.5, -.8, .6)], knik: -.05, scheef: 0 }); }, lijn, hand: V3(.12, 1.03, .27) }; return G;
  }
  // de man of vrouw in het zandbakje, die de haas omhoog houdt zodat de honden er niet bij kunnen
  function vanger() {
    const G = Mens3D.maak(9, { trui: '#a8332b', broek: '#2f4f7d', pet: '#d9b426', laars: '#262a22', vrouw: 0 }), U = G.userData;
    // u: 0 = bukt naar de haas, 1 = arm hoog. Geeft de plaats van de haas terug (in de ruimte van de persoon).
    U.hef = u => { const t = typeof Natuur3D === 'undefined' ? 0 : Natuur3D.klok.uT.value, h = V3(lerp(.46, .38, u) + .012 * u * Math.sin(t * 2.3), lerp(.86, 2.0, u), .2 + .03 * u * Math.sin(t * 1.6)) /* zo hoog als hij kan en iets voor zich uit: de honden springen hoog (Jeroen, 30-12-2026) */; U.zet({ hand: [V3(lerp(.2, .3, u) + .03 * u * Math.sin(t * 3.1), lerp(.8, .98, u) + .025 * u * Math.sin(t * 2.2 + 1), -.26), h], vuist: [0, 1], vinger: [u > .4 ? 'open' : null, null], pols: [V3(.8, lerp(-.6, .25, u), -.1), null], duim: [V3(.1, .35, 1), V3(lerp(1, -.2, u), lerp(.3, 1, u), 0)], elleboog: [null, V3(lerp(-.7, .5, u), -.3, 1)], buk: lerp(.55, -.06, u), enkel: [V3(.1, .085, -.16), V3(-.08, .085, .17)], kijk: V3(3, .5, 0) }); U.hand(1).updateWorldMatrix(true, false); const w = U.hand(1).localToWorld(V3(.075, .0, .025)); return w.sub(G.position); }; G.rotation.y = Math.PI; U.hef(0); return G;
  }
  // een eigenaar die loopt, bukt en zijn hond aan de halsband het starthok in brengt
  function persoon(i = 0, o) {
    return Mens3D.maak(i, o);
  }
  const TAU = Math.PI * 2;
  // een grijze wollen sok: boord bij de hand, hiel onderweg en de teen in de bek
  function sokMat() {
    const maak = (f, kleur) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (kleur) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const kl = maak(g => { g.fillStyle = '#a39b8c'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#e6e0d2'; g.fillRect(0, 0, 150, 256); g.fillStyle = '#9d2a2a'; g.fillRect(800, 0, 34, 256); g.fillRect(858, 0, 34, 256); for (let i = 0; i < 26000; i++) { const u = Math.random(); g.fillStyle = u < .4 ? 'rgba(70,64,55,.3)' : u < .8 ? 'rgba(240,235,222,.3)' : 'rgba(140,100,70,.25)'; g.fillRect(Math.random() * 1024, Math.random() * 256, 2 + Math.random() * 7, 1.3); } }, 1);
    const re = maak(g => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 256); g.lineWidth = 3.4; g.lineCap = 'round'; for (let x = 0; x < 880; x += 7) for (let y = 0; y < 256; y += 10.667) { g.strokeStyle = `rgb(${190 + Math.random() * 60 | 0},0,0)`.replace(/,0,0/, m => `,${200},${200}`); g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 6, y + 5.3); g.lineTo(x, y + 9.6); g.stroke(); } for (let y = 0; y < 256; y += 16) { const q = g.createLinearGradient(0, y, 0, y + 16); q.addColorStop(0, '#111'); q.addColorStop(.5, '#fff'); q.addColorStop(1, '#111'); g.fillStyle = q; g.fillRect(880, y, 144, 16); } });
    return new THREE.MeshPhysicalMaterial({ map: kl, bumpMap: re, bumpScale: 1.6, roughness: 1, sheen: .7, sheenRoughness: .8, sheenColor: new THREE.Color('#d8d2c4'), side: THREE.DoubleSide });
  }
  function sokNet(g, pad, trek) { // g: geometrie die elk beeldje opnieuw gevuld wordt; trek 0..1 maakt de sok langer en smaller
    const N = 60, M = 20, F = pad.computeFrenetFrames(N, false), P = new Float32Array((N + 1) * (M + 1) * 3), U = new Float32Array((N + 1) * (M + 1) * 2), c = V3(), op = V3(0, 1, 0), z = V3(); if (!g.index) { const I = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I); }
    for (let i = 0; i <= N; i++) { const u = i / N, t = F.tangents[i]; pad.getPointAt(u, c); z.crossVectors(t, op); if (z.lengthSq() < .02) z.set(0, 0, 1); z.normalize(); const b = V3().crossVectors(z, t), teen = Math.sqrt(clamp(u / .07, 0, 1)), hiel = Math.exp(-Math.pow((u - .5) / .09, 2)), knijp = 1 - .45 * Math.exp(-Math.pow((u - .8) / .06, 2)) - .3 * Math.exp(-Math.pow((u - .2) / .06, 2)), br = (.031 - .010 * trek * Math.sin(u * Math.PI)) * teen * knijp * (1 + hiel * .22), di = (.0125 + .004 * trek) * teen * (1 + hiel * .5) * (1 + .12 * Math.sin(u * 34));
      for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, k = i * (M + 1) + j, pl = 1 + .1 * Math.sin(a * 3 + u * 16) * (.4 + trek); const x = Math.cos(a) * di * pl, y = Math.sin(a) * br * pl - hiel * .012; P[k * 3] = c.x + z.x * x + b.x * y; P[k * 3 + 1] = c.y + z.y * x + b.y * y; P[k * 3 + 2] = c.z + z.z * x + b.z * y; U[k * 2] = u; U[k * 2 + 1] = j / M; } }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
  }

  // het hoogste punt van de zandheuvel: door de glooiing eromheen ligt dat niet precies in het midden
  const TOP = (() => { let t = [HEUVEL.x, HEUVEL.z]; for (let a = -4; a <= 4; a += .2) for (let b = -4; b <= 4; b += .2) if (duinH(HEUVEL.x + a, HEUVEL.z + b) > duinH(...t)) t = [HEUVEL.x + a, HEUVEL.z + b]; return { x: t[0], z: t[1] }; })();
  return { vanger, persoon, maakDuin, duinH, TOP, HEUVEL, DEN, fiets, sokMat, sokNet };
})();
