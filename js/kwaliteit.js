/* Kwaliteit: hoeveel detail het beeld krijgt. Het spel kiest zelf een stand die past bij de videokaart; de speler kan een andere kiezen.
   Maximaal is afgestemd op een pc met een losse videokaart. Hoe scherp het beeld precies wordt, meet toneel.js tijdens het spelen (meet). */
const Kwaliteit = (() => {
  // dpr: grofste en fijnste beeld per schermpunt; start: waar een stand begint. traag: hoeveel een beeld te laat mag zijn voordat het beeld minder scherp wordt
  const S = {
    // voor de grafische chip van een televisie. Een smart-tv haalde op 31-12-2026 maar 4 beelden per seconde: minder scherp hielp niet, want elk beeld telde 2,4 miljoen driehoekjes in 540 losse stappen.
    // zuinig: geen schaduwen uit de zon maar vlekken onder de voeten, grovere vormen, en alleen tekenen wat in beeld is. Lukt het dan nog niet, dan volgt TRAP
    tv: { n: 'Tv', hond: .011, fijn: .006, mens: 1.9, publiek: 60, rijen: 3, gras: 2500, breed: 10, erf: 2500, blad: 60, dichtbij: 45, schaduw: 1024, zonder: 1, dpr: [.5, 1.667], start: .7, stof: 60, film: 0, traag: 1.33, zuinig: 1 },
    licht: { n: 'Licht', hond: .007, fijn: .0042, mens: 1.45, publiek: 130, rijen: 3, gras: 6000, breed: 13, erf: 5000, blad: 110, dichtbij: 80, schaduw: 1024, dpr: [.6, 1.25], stof: 120, film: 0, traag: 1.33 },
    // voor een nieuwe telefoon of tablet: scherper dan Licht en met meer gras, zonder de zware nabewerking
    mobiel: { n: 'Telefoon', hond: .0064, fijn: .0036, mens: 1.25, publiek: 160, rijen: 3, gras: 10000, breed: 13, erf: 7500, blad: 150, dichtbij: 90, schaduw: 2048, dpr: [.9, 2.5], start: Math.min(Math.max(1, self.devicePixelRatio || 1), 1.75), stof: 140, film: 0, traag: 1.2 },
    hoog: { n: 'Hoog', hond: .0058, fijn: .003, mens: 1, publiek: 190, rijen: 3, gras: 15000, breed: 13, erf: 9000, blad: 190, dichtbij: 95, schaduw: 2048, dpr: [.7, 1.75], stof: 170, film: 0, traag: 1.2 },
    ultra: { n: 'Ultra', hond: .0047, fijn: .0024, schil: 8, schilnet: .0075, mens: .8, publiek: 430, rijen: 6, gras: 85000, breed: 24, erf: 42000, blad: 420, dichtbij: 150, schaduw: 4096, dpr: [1.25, 2], stof: 420, film: 1 },
    max: { n: 'Maximaal', hond: .0042, fijn: .0019, schil: 16, schilnet: .0062, mens: .68, publiek: 640, rijen: 7, gras: 170000, breed: 34, erf: 95000, blad: 560, dichtbij: 210, schaduw: 8192, dpr: [1.5, 2.5], stof: 800, film: 1 }
  }, TRAP = [{}, { hond: .016, fijn: .009, mens: 2.6, publiek: 16, gras: 600, erf: 600, blad: 24, dichtbij: 15, stof: 24, dpr: [.4, 1], start: .55, zuinig: 2 }, { hond: .02, fijn: .012, mens: 3, publiek: 0, gras: 200, erf: 200, blad: 12, dichtbij: 8, stof: 12, dpr: [.35, .8], start: .45, zuinig: 3 }], tv = !!self.Tv?.aan, SL = tv ? 'red-palulu-beeld-tv' : 'red-palulu-beeld-2', grof = matchMedia('(pointer:coarse)').matches;

  // op een tv is Licht de lichtste stand (TRAP 2). Eerst was dat de Licht voor een oude pc, en die is zwaarder dan Vanzelf: Jeroen koos hem op 1-1-2027 juist om het lichter te maken
  if (tv) S.licht = { ...S.tv, n: 'Licht' };
  const zacht = t => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(t); // geen videokaart: de processor tekent
  // de naam van de videokaart, zonder alles eromheen
  const lees = g => { const e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); };
  const naam = t => { if (zacht(t)) return 'geen, de processor tekent'; t = t.replace(/\((?:TM|R|C)\)/gi, ' ').replace(/\s+/g, ' ').trim(); const m = t.match(/ANGLE \([^,]*, ?(.+?) ?(?:\(0x[0-9a-f]+\)|Direct3D|OpenGL|Vulkan|\/PCIe|,|\)$)/i); return (m ? m[1] : t).replace(/^(NVIDIA|AMD|Intel) \1/i, '$1').replace(/\/PCIe.*$/, '').replace(/^ANGLE Metal Renderer: /, '').trim() || 'onbekend'; };
  function klas(t, vinger) {
    t = t.replace(/\((?:TM|R|C)\)/gi, ' ').replace(/\s+/g, ' '); let m; if (zacht(t)) return 'licht';
    if (vinger) { if (m = t.match(/Adreno (\d{3})/)) return +m[1] >= 730 ? 'mobiel' : 'licht'; if (m = t.match(/Mali-G(\d+)/)) return +m[1] >= 710 || m[1] === '78' ? 'mobiel' : 'licht'; if (m = t.match(/Xclipse (\d+)/)) return +m[1] >= 920 ? 'mobiel' : 'licht'; return /Immortalis|Apple|DXT-|Adreno X/.test(t) ? 'mobiel' : 'licht'; }
    if (/or similar/i.test(t)) return /Intel/i.test(t) ? 'hoog' : 'max'; // Firefox noemt alleen een oude kaart uit dezelfde familie; te zwaar gekozen herstelt zichzelf
    const lap = /Laptop|Mobile|Max-Q/i.test(t); if (/RTX (?:A|PRO|\d{4} Ada)|Quadro RTX|TITAN/i.test(t)) return 'max';
    if (m = t.match(/RTX (\d)0(\d)0/)) { const s = +m[1], q = +m[2] * 10; return (lap ? q >= 70 : q >= 70 || q >= 60 && s >= 3) ? 'max' : 'ultra'; }
    if (m = t.match(/GTX (\d{3,4})/)) return +m[1] >= 1060 && +m[1] !== 1650 || +m[1] >= 970 && +m[1] < 1000 ? 'ultra' : 'hoog'; if (/NVIDIA|GeForce/i.test(t)) return 'hoog';
    if (m = t.match(/Radeon (?:Pro )?RX (\d{3,4})/i)) { const n = +m[1]; return n >= 9000 || n >= 6600 && n % 1000 >= 600 ? 'max' : n >= 5500 || n >= 470 && n < 1000 && n !== 550 && n !== 560 ? 'ultra' : 'hoog'; }
    if (/Radeon RX Vega (?:56|64)|Radeon VII/i.test(t)) return 'ultra'; if (/Radeon (?:[78]\d{2}M|89\dM)/i.test(t)) return 'hoog'; if (/Radeon Graphics/i.test(t)) return 'licht'; if (/Radeon|AMD/i.test(t)) return 'hoog'; // Radeon Graphics is het kleine deel van een processor
    if (m = t.match(/Arc [^,]*?([AB])(\d)\d{2}/)) return m[1] === 'B' && +m[2] >= 5 && !lap ? 'max' : +m[2] >= 5 ? 'ultra' : 'hoog'; if (/Iris|Arc/i.test(t)) return 'hoog'; if (/Intel/i.test(t)) return 'licht';
    if (/Apple M\d+ (?:Pro|Max|Ultra)/.test(t)) return 'max'; if (/Apple/.test(t)) return 'ultra'; if (/Adreno/.test(t)) return 'hoog'; if (/Mali|PowerVR|Xclipse/.test(t)) return 'licht'; return 'ultra';
  }
  let eigen = ''; function standaard() {
    if (eigen) return eigen; if (tv) return eigen = 'tv'; let t = ''; try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { powerPreference: 'high-performance' }) || c.getContext('webgl'); if (g) { t = lees(g); g.getExtension('WEBGL_lose_context')?.loseContext(); } } catch (e) {} return eigen = klas(t, grof);
  }
  const bewaard = () => { try { const w = localStorage.getItem(SL); return S[w] ? w : ''; } catch (e) { return ''; } };
  // Ultra was ooit de hoogste stand. Wie die toen koos op een pc die Maximaal aankan, krijgt voortaan vanzelf de beste stand; daarna telt elke keuze weer
  try { if (bewaard() === 'ultra' && !localStorage.getItem(SL + '-v') && standaard() === 'max') localStorage.removeItem(SL); localStorage.setItem(SL + '-v', '1'); } catch (e) {}
  // rijk: Maximaal met nog meer gras en blad, als de kaart na het scherpste beeld nog tijd over heeft
  const RK = 'red-palulu-rijk'; let k = bewaard() || standaard(), rijk = false, d, merk = '', trap = 0; const TK = 'red-palulu-tv-trap'; try { trap = tv ? Math.min(TRAP.length - 1, +localStorage.getItem(TK) || 0) : 0; } catch (e) {} try { rijk = !!localStorage.getItem(RK); } catch (e) {}
  /* losse keuzes van de speler (wensen van Jeroen, 26-12-2026). Elk onderdeel loopt mee met Detail (Vanzelf) of krijgt een eigen stand. [stand, naam, wat er verandert, alleen voor een pc]
     om: hoeveel extra mensen, tenten, struiken en bomen er rond de baan staan. tx: hoe fijn de geschilderde texturen zijn, an: hoe scherp ze schuin van opzij blijven */
  const DEEL = {
    omgeving: ['Omgeving', [['rustig', 'Rustig', { om: 0 }], ['gewoon', 'Gewoon', { om: 1, blad: 190, dichtbij: 95 }], ['druk', 'Druk', { om: 2, blad: 420, dichtbij: 150 }], ['heel', 'Heel druk', { om: 3, blad: 560, dichtbij: 210 }, 1]]],
    gras: ['Gras', [['weinig', 'Weinig', { gras: 4500, breed: 12, erf: 4200 }], ['gewoon', 'Gewoon', { gras: 15000, breed: 13, erf: 9000 }], ['veel', 'Veel', { gras: 85000, breed: 24, erf: 42000 }], ['heel', 'Heel veel', { gras: 170000, breed: 34, erf: 95000 }, 1]]],
    publiek: ['Publiek en eigenaren met honden', [['weinig', 'Weinig', { publiek: 100, rijen: 3 }], ['gewoon', 'Gewoon', { publiek: 190, rijen: 3 }], ['veel', 'Veel', { publiek: 430, rijen: 6 }], ['heel', 'Heel veel', { publiek: 800, rijen: 7 }, 1]]],
    schaduw: ['Schaduw', [['uit', 'Uit', { schaduw: 1024, zonder: 1 }], ['zacht', 'Zacht', { schaduw: 1024 }], ['gewoon', 'Gewoon', { schaduw: 2048 }], ['scherp', 'Scherp', { schaduw: 4096 }], ['heel', 'Heel scherp', { schaduw: 8192 }, 1]]],
    texturen: ['Texturen', [['laag', 'Laag', { tx: .5, an: 1 }], ['middel', 'Middel', { tx: 1, an: 8 }], ['hoog', 'Hoog', { tx: 2, an: 16 }]]],
    vacht: ['Vachtdetail', [['uit', 'Glad', { schil: 0 }], ['fijn', 'Fijn', { schil: 8, schilnet: .0075 }], ['heel', 'Heel fijn', { schil: 16, schilnet: .0062 }], ['extra', 'Elk haartje', { schil: 26, schilnet: .0055 }, 1]]]
  }, EIGEN = { // wat Vanzelf is bij elke stand van Detail
    tv: ['rustig', 'weinig', 'weinig', 'uit', 'laag', 'uit'], licht: ['rustig', 'weinig', 'weinig', 'zacht', 'middel', 'uit'], mobiel: ['rustig', 'gewoon', 'gewoon', 'gewoon', 'middel', 'uit'], hoog: ['gewoon', 'gewoon', 'gewoon', 'gewoon', 'middel', 'uit'],
    ultra: ['druk', 'veel', 'veel', 'scherp', 'hoog', 'fijn'], max: ['heel', 'heel', 'heel', 'heel', 'hoog', 'heel']
  };
  const standen = q => DEEL[q][1].filter(s => !s[3] || !grof && !tv), vanzelf = q => DEEL[q][1].find(s => s[0] === EIGEN[k][Object.keys(DEEL).indexOf(q)]), gekozen = q => standen(q).find(s => s[0] === Instel.get(q));
  const pas = () => {
    const T = k === 'tv' ? TRAP[trap] : tv && k === 'licht' ? TRAP[2] : {}; d = { ...S[k], ...vanzelf('omgeving')[2], blad: S[k].blad, dichtbij: S[k].dichtbij, ...vanzelf('texturen')[2], ...T }; if (rijk && k === 'max') Object.assign(d, { gras: 290000, breed: 42, erf: 150000, blad: 760, dichtbij: 260, publiek: 800 });
    merk = k === 'tv' && trap ? ' t' + trap : ''; for (const q in DEEL) { const s = gekozen(q); if (s) { if (q === 'schaduw') d.zonder = 0; if (d.zuinig && q !== 'schaduw' && s === standen(q)[0]) { for (const e in s[2]) d[e] = Math.min(d[e] ?? s[2][e], s[2][e]); } /* op een tv maakt de laagste keuze het nooit zwaarder dan Vanzelf */ else Object.assign(d, s[2]); merk += ' ' + q[0] + s[0]; } }
  }; if (tv) EIGEN.licht = EIGEN.tv; pas();
  return { standaard, naam, lees, klas, zacht, get auto() { return !bewaard(); }, vergeet() { try { localStorage.removeItem(SL); localStorage.removeItem(RK); localStorage.removeItem(TK); } catch (e) {} rijk = false; trap = 0; pas(); }, masker: { value: 0 }, DEEL, standen, vanzelf, gekozen, pas, /* de losse keuzes in een paar letters, om te zien of er iets veranderd is */ get merk() { return merk; }, get k() { return k; }, get d() { return d; }, get n() { return S[k].n; }, naamVan: q => S[q].n,
    zet(w, bewaar = true) { const auto = w === 'auto'; if (bewaar) { trap = 0; try { localStorage.removeItem(TK); } catch (e) {} } k = auto ? standaard() : w; if (bewaar) try { auto ? localStorage.removeItem(SL) : localStorage.setItem(SL, w); } catch (e) {} pas(); },
    // op een tv: nog een stap lichter dan Tv. Het spel onthoudt dat, anders begint elke avond met een haperende ren. Zelf een stand kiezen wist het weer
    get trap() { return k === 'tv' ? trap : 0; }, get zuinigst() { return tv && k === 'licht'; }, lager() { if (k !== 'tv' || trap >= TRAP.length - 1) return false; trap++; try { localStorage.setItem(TK, trap); } catch (e) {} pas(); return true; },
    get rijk() { return rijk && k === 'max'; }, set rijk(v) { rijk = !!v; try { v ? localStorage.setItem(RK, '1') : localStorage.removeItem(RK); } catch (e) {} pas(); } };
})();
