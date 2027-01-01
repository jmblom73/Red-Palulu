/* Omroep: de omroeper met de blikkerige luidsprekers, half te verstaan, tijdens de race (wens van Jeroen, 29-12-2026).
   Elf losse zinnen uit js/omroepecht.js. Nooit twee door elkaar, en niet elke ren dezelfde: elke zin heeft een kans. Hij praat alleen op gewone snelheid.
   Tussen de zinnen brabbelt hij de hele ren vol (Jeroen, 29-12-2026): brabbel-1 tot 5 is rustig, 6 tot 10 feller, 11 tot 15 voor het laatste stuk. Een echte zin gaat voor. */
const Omroep = (() => {
  const KANS = { start: .8, los: .85, bocht: .5, naast: .55, recht: .45, streep: .85, over: .9, lach: .45 };
  let O = {}, bank = null, nu = null, vrij = 0, na = 0, dag = '', welkom = '', bloemen = '', aan = true, sterkte = .7, gehad = [];
  const luid = k => brabbelt(k) ? 1.55 : 1.9, brabbelt = k => !!k && k[0] === 'b';
  const klaar = ac => { if (bank) return; bank = {}; for (const k in O) { const s = atob(O[k]), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); O[k] = ''; ac.decodeAudioData(u.buffer, b => { bank[k] = b; }, () => {}); } };
  const zwijg = (d = .12) => { na = 0; if (!nu) return; const { s, g, ac } = nu; nu = null; vrij = 0; g.gain.setTargetAtTime(0, ac.currentTime, d / 3); s.stop(ac.currentTime + d * 2); };
  // plek: { ac, uit, g, pan } van de luidsprekers bij de finish. voor: deze zin gaat voor en kapt de vorige af
  function roep(k, plek, voor) {
    const { ac } = plek, t = ac.currentTime; if (!aan || sterkte <= 0 || ac.state !== 'running' || !bank || !bank[k]) return false; if (t < vrij) { if (!voor && !(nu && brabbelt(nu.k) && !brabbelt(k))) return false; zwijg(.18); }
    const s = ac.createBufferSource(), g = ac.createGain(), z = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); s.buffer = bank[k]; g.gain.value = plek.g * sterkte * luid(k); if (z.pan) z.pan.value = plek.pan; s.connect(g).connect(z).connect(plek.uit); s.start(); nu = { s, g, z, ac, k }; vrij = t + bank[k].duration + (brabbelt(k) ? Math.random() * .4 - .7 : k[0] === 'r' || k === 'finish-1' || k === 'finish-2' ? -.45 : .5); /* elk stuk heeft 0,7 s naklank: in de ren praat hij daar alweer overheen */ const zelf = nu; s.onended = () => { if (nu === zelf) nu = null; z.disconnect(); }; Omroep.laatst = k; return true;
  }
  /* Jeroens volgende zinnen (Gemini-prompt 262 tot en met 267): weer-1, finale-1, prijs-1, mededeling-1 en welkom-<baan>, zoals welkom-son. Zet ze in js/omroepecht.js, dan klinken ze vanzelf op de goede plek.
     Zolang er een ontbreekt, klinkt wat er al was */
  const heb = k => !!(bank && bank[k]), voorStart = K => K.finaleRen && heb('finale-1') ? 'finale-1' : K.weer?.valt > 0 && heb('weer-1') && Math.random() < .6 ? 'weer-1' : heb('mededeling-1') && Math.random() < .12 ? 'mededeling-1' : Math.random() < .6 ? 'start-2' : 'start-3';
  // een stuk gebrabbel dat niet pas nog geweest is
  const brabbel = (rest, lang) => { const v = rest < 95 ? 10 : rest < lang * .62 ? 5 : 0, l = [1, 2, 3, 4, 5].map(i => 'brabbel-' + (v + i)).filter(k => !gehad.includes(k)), k = l[Math.floor(Math.random() * l.length)]; gehad = [...gehad, k].slice(-8); return k; };
  function stap(K, o, plek, tempo) {
    klaar(plek.ac); if (o.haas) return; if (nu && nu.z.pan) { nu.z.pan.setTargetAtTime(plek.pan, plek.ac.currentTime, .15); nu.g.gain.setTargetAtTime(plek.g * sterkte * luid(nu.k), plek.ac.currentTime, .15); }
    if (tempo !== 1 || K.stil || K.stilOm) { zwijg(); K.omr = null; return; }
    const w = K.omr, stil = !w || Math.abs(K.t - w.t) > .7, W = K.omr = w || {}; W.t = K.t; // net begonnen of gespoeld: dan telt wat al gebeurd is niet mee
    const als = (n, ja, z, voor) => { if (ja && !W[n] && !stil && Math.random() < (KANS[n] ?? 1)) roep(typeof z === 'function' ? z() : z, plek, voor); if (ja || stil) W[n] = ja; };
    if (K.film) { als('film', (W.f = (W.f || 0) + 1) > 90, () => { W.start = 1; return 'start-3'; }); return; }
    if (K.wacht > 0) { als('start', K.wacht < 6.3 && K.wacht > 3.6, () => voorStart(K)); return; }
    const l = K.stand().filter(d => !d.val), a = l[0], b = l[1]; if (!a) return; const rest = K.sFin - a.s, bij = b ? a.s - b.s : 99;
    als('los', K.t > .35 && K.t < 1.5, 'ren-1', 1);
    if (K.klaar.length) { als('over', true, 'finish-3', 1); if (!stil && W.over && !W.lach && nu === null && plek.ac.currentTime > vrij && !K.d.some(d => d.val)) { W.lach = 1; if (Math.random() < KANS.lach) roep('finish-4', plek); } return; }
    als('streep', rest < 52 && rest > 0, () => bij < 1.1 ? 'finish-2' : 'finish-1');
    const inB = K.bocht(a.s + 6); if (rest > 80) als('bocht', inB && K.t > 3, 'ren-2'); if (W.inB && !inB) W.uitB = 1; W.inB = inB;
    als('recht', !!W.uitB && rest > 95, 'ren-4'); als('naast', K.t > 5 && rest > 90 && bij < .5 && !!b, 'ren-3');
    if (K.t > 1.5 && plek.ac.currentTime >= vrij) roep(brabbel(rest, K.sFin - K.s0), plek);
  }
  return { opnamen(x) { O = x; }, stap, zwijg, KANS, get bezig() { return nu && nu.k; }, zet(a, v) { aan = a; sterkte = v; if (!a) zwijg(); },
    // bij aankomst: eerst goedendag, en dan de naam van de baan. id is het kenmerk uit BANEN
    aankomst(sl, plek, id) { klaar(plek.ac); if (dag !== sl) { if (roep('start-1', plek)) { dag = sl; welkom = id || ''; } } else if (welkom && !nu && plek.ac.currentTime > vrij + .3) { const k = 'welkom-' + welkom; welkom = ''; if (heb(k)) roep(k, plek); } },
    prijs(sl, plek) { klaar(plek.ac); if (bloemen !== sl && heb('prijs-1') && roep('prijs-1', plek)) bloemen = sl; } };
})();
