/* Parkeer3D: de wedstrijddag bij de auto (wens van Jeroen, 25-12-2026: "beelden van de honden met hun eigenaren bij de auto waar ze mee naar de baan kwamen").
   Je kijkt achter de open klep van je eigen auto. De hond die straks moet rennen staat aangelijnd buiten, de anderen rusten in de bench. Links en rechts staan
   de buren met hun honden. Tot en met 1989 is het de blauwgroene Volvo 240, vanaf 1990 de bordeauxrode 940. Het gezin en de buren zijn verzonnen mensen. */
const Parkeer3D = (() => {
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = Spel.clamp, lerp = (a, b, t) => a + (b - a) * t, vlak = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, OP = V3(0, 1, 0), PI = Math.PI;
  const EIGEN = [['v240', { kleur: '#1c5a62', plaat: 'LO-87-TJ', stof: '#5b5f5c' }], ['v940', { kleur: '#6e0f24', metaal: .3, plaat: 'LO-90-TJ', stof: '#6b625a' }]]; // klinkers staan niet op echte kentekens uit die jaren
  const LINKS = [['hatch', { kleur: '#a5181d', metaal: 0, plaat: 'HAZ.015', be: 1 }], ['combi', { kleur: '#e8e6df', metaal: 0, plaat: 'WI-24-PE' }], ['hatch', { kleur: '#d8b43a', metaal: 0, plaat: 'RE-35-NA' }], ['combi', { kleur: '#3b4f78', plaat: 'KOP.350', be: 1 }]];
  const RECHTS = [['bus', { kleur: '#a8542a', dak: '#e6dcc0', metaal: 0, plaat: 'BO-17-CH' }], ['combi', { kleur: '#7d8488', plaat: 'WHI.475', be: 1 }], ['bus', { kleur: '#33604a', dak: '#e9e4d2', metaal: 0, plaat: 'SO-22-KE' }]];
  const BAND = ['#d8a92a', '#2f6b46', '#7a4a78', '#1f1f1f'];
  // vanaf welk jaar het gezin de bordeauxrode Volvo 940 rijdt. Sinds 30-12-2026 nooit meer (Jeroen: "vergeet de latere 940"). Zet hier 1990 om hem terug te krijgen
  const NIEUWE_AUTO = Infinity;
  /* x: { S, G: de baan, jaar, zaad, hond(h, o), persoon(i, o), zegt(d, s, v), buren: [h, h], stil, regen, nat } */
  function maak(x) {
    const { S, G, stil, regen = 0, nat = 0, schuil = 0 } = x, /* schuil: het onweert, alle honden liggen in de auto en de buren zijn binnen */ pl = G.userData.parkeer; if (!pl) return null; const licht = ['licht', 'tv'].includes(Kwaliteit.k), a = pl.a, u = V3(Math.cos(a), 0, -Math.sin(a)), w = V3(Math.sin(a), 0, Math.cos(a)), hier = (i, j, y = 0) => V3(pl.x, y, pl.z).addScaledVector(u, i).addScaledVector(w, j), groep = new THREE.Group(); S.add(groep);
    const zet = (o, i, j, phi) => { o.position.copy(hier(i, j)); o.rotation.y = a + phi; groep.add(o); o.updateMatrixWorld(true); return o; }, nieuw = x.jaar >= NIEUWE_AUTO ? 1 : 0;
    const auto = zet(Auto3D.maak(EIGEN[nieuw][0], { ...EIGEN[nieuw][1], open: 1, bench: 1 }), -.42, .45, PI / 2 + .6), bz = x.zaad, L = LINKS[bz % LINKS.length], R = RECHTS[(bz >> 1) % RECHTS.length];
    zet(Auto3D.maak(...L), -5.5, .1, PI / 2 + .1); zet(Auto3D.maak(...R), 4.9, -1.1, PI / 2 + .16);
    // spullen: een klapstoel, een koelbox en een thermoskan
    { const q = new Auto3D.Stapel(), M = { buis: new THREE.MeshStandardMaterial({ color: '#c9cdce', metalness: .8, roughness: .3 }), doek: streep('#b4552a', '#efe2c0', 9), blauw: new THREE.MeshStandardMaterial({ color: '#1f4f8c', roughness: .5 }), wit: new THREE.MeshStandardMaterial({ color: '#ece9df', roughness: .5 }), rood: new THREE.MeshStandardMaterial({ color: '#a3231f', roughness: .4 }) };
      const v = V3; for (const z of [-.26, .26]) { q.staaf('buis', v(-.22, .01, z), v(.24, .47, z), .011, 8); q.staaf('buis', v(.24, .01, z), v(-.3, .95, z), .011, 8); q.staaf('buis', v(-.17, .66, z), v(.2, .64, z), .012, 8); q.staaf('buis', v(.2, .64, z), v(.24, .47, z), .011, 8); } for (const [px, y] of [[-.22, .01], [.24, .01], [.24, .45], [-.3, .95]]) q.staaf('buis', v(px, y, -.26), v(px, y, .26), .01, 8);
      q.zet('doek', Auto3D.net(8, 6, (s, t) => [lerp(.24, -.1, s), .45 - .02 * s - .03 * Math.sin(s * PI) * Math.sin(t * PI), lerp(-.25, .25, t)], null, true)); q.zet('doek', Auto3D.net(8, 6, (s, t) => [lerp(-.08, -.3, s) - .025 * Math.sin(s * PI) * Math.sin(t * PI), lerp(.5, .95, s), lerp(-.25, .25, t)], null, true)); const stoel = q.bouw(M); zet(stoel, 2.95, .4, PI + .5 + PI / 2 - .75);
      const k = new Auto3D.Stapel(); k.doos('blauw', .5, .3, .3, 0, .16, 0, 0, 0, .03); k.doos('wit', .52, .06, .32, 0, .335, 0, 0, 0, .025); k.staaf('wit', v(-.2, .4, .0), v(.2, .4, 0), .012, 8); k.staaf('rood', v(.36, 0, .05), v(.36, .24, .05), .045, 16); k.staaf('wit', v(.36, .24, .05), v(.36, .3, .05), .036, 16); zet(k.bouw(M), 2.3, .1, .3); }
    // het gezin, in kleren van toen. Het kind groeit elk jaar een stukje mee
    const mens = (i, o) => { const p = x.persoon(i, { fijn: 1, ...o }); groep.add(p); return p; }, lang = clamp(.68 + (x.jaar - 1987) * .035, .68, .86);
    const vader = mens(6, { trui: '#4d6c93', broek: '#6e6552' }), moeder = mens(1, { trui: '#d9708c', broek: '#8aa3bf', streep: '#f1ead9', vrouw: true }), kind = mens(4, { trui: '#e3b92f', broek: '#5d7fae', streep: '#c2302c', laars: '#ece8de', vrouw: false }); kind.scale.multiplyScalar(lang); kind.userData.kop.scale.setScalar(1 + (1 - lang) * .75);
    vader.position.copy(hier(1.62, .35)); vader.rotation.y = a - PI / 2 - .55; moeder.position.copy(hier(2.93, .38)); moeder.rotation.y = a - PI / 2 - .75; kind.position.copy(hier(-1.62, 1.18)); kind.rotation.y = a + .62;
    const paraplu = (p, nr, y = 1.97) => { if (!regen) return; const q = Regen3D.losseParaplu(nr); q.position.set(.2, y, -.12); q.rotation.set(.06, nr, .05); p.add(q); }; paraplu(moeder, 3, 1.5); if (schuil) { moeder.visible = kind.visible = false; paraplu(vader, 2); vader.position.copy(hier(1.22, 1.0)); vader.rotation.y = a - PI / 2 - .9; }
    const buur = [[-3.05, -.2, 7, { trui: '#7b5aa0', broek: '#3a3f4a' }, 1], [1.15, -3.0, 5, { trui: '#d8d2c2', broek: '#4a5a3a', streep: '#24705f' }, -1]].slice(0, schuil ? 0 : licht ? 1 : 2).map(([i, j, nr, o, k], n) => { const p = mens(nr, o); p.position.copy(hier(i, j)); p.rotation.y = a - PI / 2 + k * .9; paraplu(p, n + 5); return { p, k, i, j, d: null, n }; });
    const lijnMat = Hond3D.maskeer(new THREE.MeshStandardMaterial({ color: '#5a2f1d', roughness: .7 })), nieuweLijn = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 6), lijnMat); m.castShadow = true; groep.add(m); return m; };
    const knoop = (d, p, lijn) => { d.groep.updateMatrixWorld(true); p.updateMatrixWorld(true); const A = d.mond(.2, .515), e = p.userData.vuist(); lijn.scale.y = A.distanceTo(e); lijn.position.copy(A).lerp(e, .5); lijn.quaternion.setFromUnitVectors(OP, e.sub(A).normalize()); };
    const F = { groep, honden: [], t: 0, c: V3(), l: V3(), f: 40, dicht: 0, wilDicht: 0, draai: 0, schaduw: [hier(.2, -.6), 8], sprong: true, nr: '' }, vast = new Map(), lijn = nieuweLijn();
    buur.forEach((b, i) => { const h = x.buren[i]; if (!h) return; b.d = x.hond(h, { halsband: BAND[i] }); b.d.groep.position.copy(hier(b.i + b.k * (b.k > 0 ? .1 : .55), b.j + .74)); b.d.groep.rotation.y = a + (b.k > 0 ? -.5 : PI + .35); if (nat) b.d.natVuil(.1, .5 * nat); S.add(b.d.groep); b.lijn = nieuweLijn(); });
    let buiten = null, binnen = []; const kooi = auto.userData.bench, PLEK = [[.77, -.3, .16], [.75, .1, -.12], [.8, .43, -.3]];
    // wie staat er buiten? De anderen liggen in de bench, met de neus naar de open klep. Een hond wordt één keer gebouwd en daarna alleen verplaatst
    F.kies = (h, rest) => {
      const wie = [h, ...rest.filter(q => q.id !== h.id).slice(0, schuil ? 2 : 3)], nr = wie.map(q => q.id).join(); if (nr === F.nr) return; F.nr = nr; for (const [id, d] of vast) if (!wie.some(q => q.id === id)) { d.weg(); vast.delete(id); }
      const pak = q => { let d = vast.get(q.id); if (!d) { d = x.hond(q, { halsband: q.echt ? '#c4222c' : '#2f5f8f' }, 1); if (nat) d.natVuil(.05, .35 * nat); vast.set(q.id, d); S.add(d.groep); } return d; };
      buiten = schuil ? null : pak(h); lijn.visible = !schuil; if (buiten) buiten.groep.position.copy(hier(.98, 1.62)); if (buiten) buiten.groep.rotation.y = a + PI + .42; binnen = wie.slice(schuil ? 0 : 1).map((q, i, l) => { const d = pak(q), [px, pz, dr] = PLEK[l.length === 1 ? 1 : i]; d.groep.position.copy(auto.localToWorld(V3(px, kooi.y - .012, pz))); d.groep.rotation.y = auto.rotation.y + PI + dr; return d; });
      F.honden = [...(buiten ? [buiten] : []), ...binnen, ...buur.map(b => b.d).filter(Boolean)];
    };
    let blaf = 2.5; const hoofd = p => p.position.clone().add(V3(0, 1.6, 0));
    const praat = (p, t, naar, i, vast) => { p.updateMatrixWorld(true); const s = Math.max(0, Math.sin(t * .8 + i * PI)), z = Math.sin(t * 5.2 + i * 2) * .035 * s; p.userData.zet({ heup: V3(.012 * Math.sin(t * .7 + i), .93, .02 * Math.sin(t * .5 + i * 2)), buk: .015, hand: [V3(.2, .95, -.2), regen && vast !== 2 ? V3(.17, 1.2, -.12) : V3(lerp(.07, .31, s), lerp(.86, 1.1, s) + z, lerp(.24, .16, s))], duim: [null, V3(.2, 1, 0)], vuist: [1, regen && vast !== 2 ? 1 : 0], kijk: p.worldToLocal(naar.clone()).add(V3(0, .02 * Math.sin(t * 1.9 + i), 0)) }); };
    F.stap = (dt, cam, vw, vh) => {
      F.t += dt; const t = stil ? 1 : F.t, D = dt; if (!buiten && !schuil) return F; if (schuil) praat(vader, t * .6, binnen.length ? binnen[0].groep.position.clone().setY(1.05) : hoofd(moeder), 0, 1);
      else { buiten.stand(D, .7); buiten.groep.updateMatrixWorld(true); praat(vader, t, Math.sin(t * .23) > 0 ? hoofd(moeder).setY(1.2) : buiten.groep.position.clone().setY(.55), 0, 2); knoop(buiten, vader, lijn); }
      binnen.forEach((d, i) => d.rust(D, i));
      if (!schuil) { const p = moeder; p.updateMatrixWorld(true); const s = Math.sin(t * .6); p.userData.zet({ heup: V3(-.02, .5, 0), buk: -.12, enkel: [V3(.5, .085, -.13), V3(.44, .085, .12)], teen: [.1, 0], hand: [regen ? V3(.17, .74, -.12) : V3(.2, .67 + .01 * s, -.24), V3(.3, .74 + .05 * Math.max(0, s), .1)], vuist: [1, 1], kijk: p.worldToLocal(Math.sin(t * .31) > -.2 ? buiten.groep.position.clone().setY(.4) : hoofd(vader)) }); }
      if (!schuil) { const p = kind; p.updateMatrixWorld(true); const doel = binnen.length ? auto.localToWorld(V3(.35, kooi.y + .3, -.1)) : buiten.groep.position.clone().setY(.5), s = Math.sin(t * .9); p.userData.zet({ heup: V3(.015 * s, .91, 0), buk: .2, hand: [V3(.4, 1.12 + .015 * s, -.1), V3(.36, 1.05, .16)], vuist: [0, 0], kijk: p.worldToLocal(doel) }); }
      for (const b of buur) { if (b.d) { b.d.stand(D, .6); knoop(b.d, b.p, b.lijn); } praat(b.p, t * .9, hoofd(vader), 1 + b.n, 1); }
      // de camera: ruim met de buren erbij, of dicht bij de gekozen hond. Hij past zich aan het stuk scherm aan dat naast het paneel vrij blijft
      F.dicht = F.sprong ? F.wilDicht : lerp(F.dicht, F.wilDicht, Math.min(1, dt * 2.6)); const k = vlak(F.dicht), hoek = (stil ? 0 : Math.sin(F.t * .11) * .1) + F.draai + lerp(.06, .16, k), afst = lerp(7.8, 4.6, k), m = hier(lerp(.05, .75, k), lerp(.4, 1.2, k)), breed = lerp(6.7, 2.8, k), hoog = lerp(3, 1.5, k), tb = Math.max(breed / (cam.aspect * vw), hoog / vh) / 2 / afst;
      F.f = 2 * Math.atan(tb) * 180 / PI; F.c.copy(m).addScaledVector(u, Math.sin(hoek) * afst).addScaledVector(w, Math.cos(hoek) * afst); F.c.y = lerp(1.62, 1.15, k); F.l.copy(m); F.l.y = lerp(.92, .55, k);
      if (dt > 1e-4 && (blaf -= dt) < 0) { blaf = 5 + Math.random() * 7; const d = F.honden[Math.floor(Math.random() * F.honden.length)]; if (d) x.zegt(d, Math.random() < .5 ? 'woef' : 'piep', binnen.includes(d) ? .25 : .4); } return F;
    };
    return F;
  }
  // gestreept doek voor de klapstoel
  const streep = (a, b, n) => { const m = new THREE.MeshStandardMaterial({ color: a, roughness: .95, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uB = { value: new THREE.Color(b) }; s.vertexShader = 'varying vec3 vP3;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP3=position;'); s.fragmentShader = 'uniform vec3 uB;varying vec3 vP3;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uB,step(.6,fract(vP3.z*${n.toFixed(1)})));`); }; m.customProgramCacheKey = () => 'doek' + n; return m; };
  return { maak };
})();
