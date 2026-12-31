/* Elke plek een eigen geluid (werklijst van Jeroen, 31-12-2026, punt 5): "Thuis vogels en een zachte radio, op de club blaffende honden, op de renbaan een fanfare. Je hoort dan meteen waar je bent."
   Dit is wat je buiten hoort in de menu's; de muziek zit in muziek.js. Thuis: merel, koolmees, mussen en een Turkse tortel, uitgerekend en per maand anders. Club: honden die op hun beurt wachten.
   Renbaan: het pratende publiek van Jeroen (Gemini), met nu en dan een hond. Alles zacht, zodat het onder de muziek blijft. */
const PlekKlank = (() => {
  const G = () => Toneel.Geluid.kern(), r = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.floor(Math.random() * l.length)];
  const bus = {}, na = {}, STERK = { thuis: .85, club: .62, baan: .5 }; let plek = '', maand = 4, lus = null;
  const zij = (ac, x) => { if (!ac.createStereoPanner) return ac.createGain(); const z = ac.createStereoPanner(); z.pan.value = x; return z; };
  // elke plek zijn eigen kanaal, dat rustig opkomt en wegsterft
  function kanaal(k, w) { if (!bus[w]) { const g = k.ac.createGain(); g.gain.value = 0; g.connect(k.uit); bus[w] = { g, v: 0 }; } return bus[w]; }
  /* ---------- vogels ---------- */
  // één toon: p = [[deel van de duur, toonhoogte], ...], op tijd t, met een zachte boventoon b
  function toon(ac, naar, t, d, p, v, b = 0) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .3)); g.gain.setValueAtTime(v, t + d * .62); g.gain.exponentialRampToValueAtTime(.0004, t + d); g.connect(naar);
    for (const [m, s] of b ? [[1, 1], [2, b]] : [[1, 1]]) { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.setValueAtTime(p[0][1] * m, t); for (const [u, f] of p.slice(1)) o.frequency.exponentialRampToValueAtTime(f * m, t + d * u); q.gain.value = s; o.connect(q).connect(g); o.start(t); o.stop(t + d + .02); }
  }
  // een plek in de tuin: links of rechts, en hoe verder weg hoe zachter en doffer
  function tak(k, x, ver) { const f = k.ac.createBiquadFilter(), g = k.ac.createGain(); f.type = 'lowpass'; f.frequency.value = 9000 - 5200 * ver; g.gain.value = 1 - .7 * ver; f.connect(g).connect(zij(k.ac, x)).connect(bus.thuis.g); return f; }
  const VOGEL = {
    // merel: een paar rustige, fluitende tonen en een rommelig hoog eindje. Zingt van maart tot in juli
    merel: { m: [2, 6], stil: [5, 11], zing(k) { const w = tak(k, r(-.8, .8), r(.1, .8)); let t = k.ac.currentTime + .05; for (let i = 0, n = 4 + Math.random() * 3; i < n; i++) { const f = r(1650, 2700), d = r(.13, .3); toon(k.ac, w, t, d, [[0, f], [.45, f * r(.86, 1.2)], [1, f * r(.8, 1.1)]], .16); t += d + r(.02, .11); } for (let i = 0; i < 4; i++) { const f = r(3800, 6200); toon(k.ac, w, t, .05, [[0, f], [1, f * r(.7, 1.3)]], .035); t += r(.05, .08); } } },
    // koolmees: tie-tuh, tie-tuh, tie-tuh. Van januari tot in juni
    koolmees: { m: [0, 5], stil: [8, 19], zing(k) { const w = tak(k, r(-.9, .9), r(.3, .9)), h = r(5200, 6000), l = h * r(.7, .78); let t = k.ac.currentTime + .05; for (let i = 0, n = 3 + Math.random() * 4; i < n; i++) { toon(k.ac, w, t, .11, [[0, h], [1, h * .985]], .075); toon(k.ac, w, t + .145, .13, [[0, l], [1, l * .98]], .085); t += .36; } } },
    // mussen onder de dakpannen, het hele jaar
    mus: { m: [0, 11], stil: [2.2, 7], zing(k) { const w = tak(k, r(-.7, .7), r(.15, .6)); let t = k.ac.currentTime + .05; for (let i = 0, n = 1 + Math.random() * 5; i < n; i++) { const f = r(3300, 4300); toon(k.ac, w, t, r(.07, .11), [[0, f * 1.35], [.3, f], [.7, f * 1.22], [1, f * .95]], r(.03, .06), .3); t += r(.18, .42); } } },
    // Turkse tortel op de televisieantenne: koe-koeoe-koe
    tortel: { m: [1, 9], stil: [14, 34], zing(k) { const w = tak(k, r(-.9, .9), r(.4, .9)), f = r(500, 560); let t = k.ac.currentTime + .05; for (let i = 0, n = 2 + Math.random() * 3; i < n; i++) { toon(k.ac, w, t, .22, [[0, f * .94], [1, f * .97]], .1, .06); toon(k.ac, w, t + .3, .52, [[0, f], [.3, f * 1.1], [1, f * 1.03]], .15, .06); toon(k.ac, w, t + .92, .24, [[0, f * .98], [1, f * .92]], .09, .06); t += 1.62; } } }
  };
  const zingt = (v, m) => v.m[0] <= v.m[1] ? m >= v.m[0] && m <= v.m[1] : m >= v.m[0] || m <= v.m[1];
  /* ---------- honden en publiek ---------- */
  function blaf(k, w, s, v, x, f, toonh, t) { const n = Blaf.SOORTEN[s]; if (!n) return 0; const q = k.ac.createBufferSource(), l = k.ac.createBiquadFilter(), g = k.ac.createGain(); q.buffer = k.stuk(s, Math.floor(Math.random() * n)); q.playbackRate.value = toonh * r(.97, 1.03); l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; q.connect(l).connect(g).connect(zij(k.ac, x)).connect(bus[w].g); q.start(t); return q.buffer.duration / toonh; }
  // één hond met een eigen stem en een eigen plek blaft een paar keer; soms doet een ander mee
  function honden(k, w, v) { for (let j = 0, m = Math.random() < .3 ? 2 : 1; j < m; j++) { const x = r(-.95, .95), f = r(1500, 5200), h = r(.88, 1.14); let t = k.ac.currentTime + .05 + j * r(.3, .9); for (let i = 0, n = 1 + Math.random() * 4; i < n; i++) t += Math.max(.2, blaf(k, w, Math.random() < .8 ? 'blaf' : 'woef', v * r(.6, 1), x, f, h, t)) + r(.05, .35); } }
  function praat(k, w, v) { if (lus || !Blaf.SOORTEN.publieklus) return; lus = k.ac.createGain(); lus.gain.value = v; lus.connect(bus[w].g); for (const x of [-.7, .7]) { const s = k.ac.createBufferSource(); s.buffer = k.stuk('publieklus', 0); s.loop = true; s.connect(zij(k.ac, x)).connect(lus); s.start(0, x > 0 ? 3.7 : 0); } }
  const PLEK = {
    thuis(k, nu) { for (const n in VOGEL) { const v = VOGEL[n]; na[n] ??= nu + r(.4, n === 'mus' ? 3 : 9); if (nu < na[n]) continue; if (zingt(v, maand)) v.zing(k); na[n] = nu + r(...v.stil); } },
    club(k, nu) { na.club ??= nu + r(.3, 1.4); if (nu < na.club) return; if (k.honden) honden(k, 'club', .34); na.club = nu + r(1.8, 6.5); },
    baan(k, nu) { if (!lus) praat(k, 'baan', .5); na.baan ??= nu + r(2, 6); if (nu < na.baan) return; if (k.honden) honden(k, 'baan', .2); na.baan = nu + r(7, 18); }
  };
  // vier keer per seconde vanuit het menu. w: thuis, club, baan of niets. m: de maand in het spel
  function stap(w, m) {
    const k = G(); if (!k.ac || !k.aan || k.ac.state !== 'running') return; maand = m; if (w !== plek) { for (const n in na) delete na[n]; plek = w; }
    for (const n in PLEK) { if (n !== w && !bus[n]) continue; const b = kanaal(k, n), v = n === w ? STERK[n] : 0; if (b.v !== v) { b.v = v; b.g.gain.setTargetAtTime(v, k.ac.currentTime, v ? .8 : .35); } }
    if (PLEK[w]) PLEK[w](k, k.ac.currentTime);
  }
  return { stap, get plek() { return plek; }, _test: { VOGEL, bus, na, PLEK } };
})();
