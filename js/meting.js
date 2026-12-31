/* Meting: proefrennen verdelen over een paar workers, de uitkomsten optellen, er maten met een foutmarge van maken, en andersom zoeken welk getal bij een gewenste uitkomst hoort (js/cijfereditor.js).
   Dezelfde proef gebruikt altijd dezelfde zaden, dus de stand van nu en het gewone spel lopen zo veel mogelijk dezelfde rennen. */
const Meting = (() => {
  const N = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 2) - 1)), PER = { rennen: 10, loopbaan: 1, opgroeien: 30, nesten: 25, weer: 5 }; let werkers = [], kapot = 0, rij = [], hier = null, tikt = 0, url = '';
  const tel = (a, b) => { for (const k in b) { const v = b[k]; if (typeof v === 'number') a[k] = (a[k] || 0) + v; else if (Array.isArray(v)) { const q = a[k] ||= []; v.forEach((x, i) => { q[i] = (q[i] || 0) + x; }); } else if (v && typeof v === 'object') tel(a[k] ||= {}, v); } return a; };
  const bron = () => `const SpelBron = ${SpelBron.toString()};\nconst MeetBron = ${MeetBron.toString()};\nlet meet; onmessage = e => { const m = e.data; try { meet ||= (q => { q.zetStandaard(${JSON.stringify(CijferLijst.BASIS)}); return MeetBron(q); })(SpelBron({})); const r = meet(m, x => postMessage({ id: m.id, stap: x })); postMessage({ id: m.id, r }); } catch (x) { postMessage({ id: m.id, fout: String(x && x.stack || x).slice(0, 400) }); } };`;
  function klaarMet(w, d) { const t = w.t; if (d.stap) { if (t && !t.p.weg) t.p.stap?.(d.stap); return; } w.t = null; if (t && !t.p.weg) { if (d.fout) t.p.fout(new Error(d.fout)); else t.p.deel(t, d.r); } geef(); }
  function maakWerkers() {
    if (werkers.length || kapot) return; try { url ||= URL.createObjectURL(new Blob([bron()], { type: 'text/javascript' })); for (let i = 0; i < N; i++) { const w = { w: new Worker(url), t: null }; w.w.onmessage = e => klaarMet(w, e.data); w.w.onerror = e => { e.preventDefault?.(); naarHier(); }; werkers.push(w); } } catch (e) { naarHier(); }
  }
  // geen workers? Dan hier, een paar rennen per keer, zodat de knoppen blijven werken
  function naarHier() { if (kapot) return; kapot = 1; const open = werkers.map(w => w.t).filter(Boolean); werkers.forEach(w => w.w.terminate()); werkers = []; rij.unshift(...open); geef(); }
  function geef() {
    rij = rij.filter(t => !t.p.weg); if (kapot) { if (!tikt && rij.length) { tikt = 1; setTimeout(() => { tikt = 0; const t = rij.shift(); if (t && !t.p.weg) { try { hier ||= (q => { q.zetStandaard(CijferLijst.BASIS); return MeetBron(q); })(SpelBron({})); t.p.deel(t, hier(t.m, x => t.p.stap?.(x))); } catch (e) { t.p.fout(e); } } geef(); }, 12); } return; }
    maakWerkers(); for (const w of werkers) if (!w.t && rij.length) { w.t = rij.shift(); w.w.postMessage({ ...w.t.m, id: w.t.id }); }
  }
  let nr = 0; const kluis = new Map(), sleutel = v => JSON.stringify([v.taak, v.o, Object.entries(v.w).sort((a, b) => a[0] < b[0] ? -1 : 1), v.banen || 0, v.zaad || 1]);
  /* v = { taak, o, w, zaad, banen }, n = hoeveel in totaal. Wat al gemeten is, telt mee. voort(R, n) komt na elk stukje. Geeft { klaar: Promise, stop } */
  function meet(v, n, voort) {
    const k = sleutel(v), st = kluis.get(k) || { R: {}, n: 0, af: new Set() }; kluis.delete(k); kluis.set(k, st); if (kluis.size > 300) kluis.delete(kluis.keys().next().value);
    const per = kapot ? Math.max(1, Math.round(PER[v.taak] / 4)) : PER[v.taak], blok = PER[v.taak], stukken = Math.ceil(n / blok); let doe, af, open = 0; const p = { weg: 0 }, klaar = new Promise((a, b) => { doe = a; af = b; });
    p.stap = x => { if (v.taak === 'loopbaan') { tel(st.R, x); voort?.(st.R, st.n); } }; p.fout = e => { p.weg = 1; af(e); };
    p.deel = (t, r) => { if (!st.af.has(t.i)) { st.af.add(t.i); if (v.taak !== 'loopbaan') tel(st.R, r); st.n += blok; } if (!--open) doe(st.R); voort?.(st.R, st.n); };
    for (let i = 0; i < stukken; i++) if (!st.af.has(i)) { open++; rij.push({ id: ++nr, i, p, m: { taak: v.taak, o: v.o, w: v.w, banen: v.banen, n: blok, zaad: (v.zaad || 1) * 1e6 + i * 977 + 1 } }); }
    // een halve loopbaan mag niet blijven staan: dan begint hij de volgende keer opnieuw
    const stop = () => { if (p.weg || !open) return; p.weg = 1; if (v.taak === 'loopbaan') { kluis.delete(k); for (const w of werkers) if (w.t && w.t.p === p) { w.w.terminate(); werkers = werkers.filter(x => x !== w); } if (!werkers.length) werkers = []; } af(new Error('gestopt')); };
    klaar.catch(() => {}); if (!open) { voort?.(st.R, st.n); doe(st.R); } else geef(); return { klaar, stop };
  }

  /* ---------- maten: { id, n, v, se, e, d (cijfers achter de komma), goed (1 = meer is beter, -1 = minder is beter) } ---------- */
  const deel = (k, n) => { const p = n ? k / n : 0, q = (k + 1) / (n + 2); return [100 * p, 100 * Math.sqrt(q * (1 - q) / Math.max(1, n))]; }, gem = (s, s2, n) => { const m = n ? s / n : 0; return [m, n > 1 ? Math.sqrt(Math.max(0, s2 / n - m * m) / (n - 1)) : 9]; };
  const m = (id, n, [v, se], e, d = 1, goed = 0, u) => ({ id, n, v, se, e, d, goed, u, deel: e === '%' });
  function maten(taak, R, o = {}) {
    if (!R) return []; if (taak === 'rennen' && R.n) return [m('win', 'Wint', deel(R.win, R.n), '%', 0, 1), m('drie', 'Bij de eerste drie', deel(R.drie, R.n), '%', 0, 1), m('tijd', 'Tijd', gem(R.tijd, R.tijd2, R.m), 's', 2, -1), m('gat', 'Achter de winnaar', gem(R.gat, R.gat2, R.m), 's', 2, -1), m('top', 'Topsnelheid', gem(R.top, R.top2, R.m), 'km/u', 1, 1), m('kop30', 'Eerste na 30 meter', deel(R.kop30, R.n), '%', 0, 1), m('mis', 'Slechte of te vroege start', deel(R.mis, R.n), '%', 0, -1), m('bles', 'Geblesseerd', deel(R.bles, R.n), '%', 1, -1), m('stoor', 'Stoort een ander', deel(R.stoor, R.n), '%', 1, -1), m('abl', 'Geblesseerd, alle honden', deel(R.abl, R.allen), '%', 1, -1), m('aval', 'Valt, alle honden', deel(R.aval, R.allen), '%', 1, -1), m('astoor', 'Stoort, alle honden', deel(R.astoor, R.allen), '%', 1, -1)];
    if (taak === 'opgroeien' && R.n) return [m('g15', 'Gemiddeld cijfer met 15 maanden', gem(R.g15, R.g15q, R.n), '', 1, 1), m('g24', 'Gemiddeld cijfer met 2 jaar', gem(R.g24, R.g24q, R.n), '', 1, 1), m('g36', 'Gemiddeld cijfer met 3 jaar', gem(R.g36, R.g36q, R.n), '', 1, 1), m('rust', 'Moet rusten', deel(R.rust, R.stap), '%', 0, -1), m('bl', 'Overtraind, per hond', [R.bl / R.n, Math.sqrt(R.bl + 1) / R.n], 'keer', 2, -1)];
    if (taak === 'nesten' && R.n) return [m('best', 'Aanleg van de beste pup', gem(R.best, R.best2, R.n), '', 1, 1), m('beter', 'Pup met betere aanleg dan Lotje', deel(R.beter, R.p), '%', 1, 1), m('met', 'Nest met superaanleg', deel(R.met, R.n), '%', 0, 1), m('super', 'Pup met superaanleg', deel(R.super, R.p), '%', 1, 1), m('geheim', 'Pup met verborgen talent', deel(R.geheim, R.p), '%', 1, 1), m('laat', 'Laatbloeier', deel(R.laat, R.p), '%', 1), m('uit', 'Uitgesproken pup', deel(R.uit, R.p), '%', 1), m('type', 'Pup met één uitblinker', deel(R.type, R.p), '%', 1), m('groot', 'Te groot voor de klasse', deel(R.groot, R.p), '%', 1, -1)];
    if (taak === 'weer' && R.d) return [m('nat', 'Wedstrijddag met regen', deel(R.nat, R.d), '%', 0, 0), m('natr', 'Ren in de regen', deel(R.natr, R.ronde), '%', 0, 0), m('stort', 'Dag met een flinke bui', deel(R.stort, R.d), '%', 0, 0), m('onweer', 'Dag met onweer', deel(R.onweer, R.d), '%', 1, 0)];
    if (taak === 'loopbaan' && R.j) { const J = Object.values(R.j), s = k => J.reduce((a, j) => a + (j[k] || 0), 0); return [m('win', 'Wint een ren', deel(s('w'), s('r')), '%', 0, 1), m('dag', 'Wint de finale', deel(s('wd'), s('d')), '%', 0, 1), m('geld', 'Prijzengeld per wedstrijddag', [s('geld') / Math.max(1, s('d')), 45 / Math.sqrt(Math.max(1, s('d')))], 'gulden', 0, 1), m('bl', 'Blessures per jaar', [s('bl') / Math.max(1, s('d') / 14), Math.sqrt(s('bl') + 1) / Math.max(1, s('d') / 14)], 'keer', 1, -1)]; } return [];
  }
  const maat = (taak, R, id) => maten(taak, R).find(x => x.id === id);
  // is het verschil groter dan toeval? Alleen dan kleurt de editor het
  const anders = (a, b) => { const se = Math.hypot(a.se, b.se); return Math.abs(b.v - a.v) > 1.96 * se ? Math.sign(b.v - a.v) : 0; };

  /* ---------- andersom: welk getal hoort bij deze uitkomst? ----------
     z = { taak, id, doel, nu, van, tot, stap, proef: x => de hele proef met dat getal }. Meet eerst grof over het hele bereik, dan fijn rond de beste plek, en loopt het gevonden getal daarna na met andere rennen */
  function zoek(z, voort) {
    const F = z.snel ? .6 : 1, B = { rennen: [140, 300, 700], opgroeien: [150, 300, 600], nesten: [200, 500, 1200], weer: [20, 40, 80] }[z.taak].map(x => Math.round(x * F)); let weg = 0, nu = null, gedaan = 0; const totaal = 5 * B[0] + 3 * B[1] + B[2], P = new Map();
    const punt = async (x, n, zaad) => { if (weg) throw new Error('gestopt'); const v = { ...z.proef(x), zaad }; let had = 0; nu = meet(v, n, (R, k) => { const nk = Math.min(n, k); gedaan += Math.max(0, nk - had); had = Math.max(had, nk); voort?.({ deel: Math.min(.99, gedaan / totaal), punten: [...P.values()] }); }); const R = await nu.klaar; if (weg) throw new Error('gestopt'); const q = maat(z.taak, R, z.id), n1 = R.n || R.d || n; return { x, v: q.v, se: Math.max(q.se, 1e-6), n: n1, R, q }; };
    const af = x => Math.min(z.tot, Math.max(z.van, +(Math.round(x / z.stap) * z.stap).toPrecision(9)));
    const klaar = (async () => {
      const procent = z.procent, T = y => procent ? Math.log((y + .4) / (100.4 - y)) : y, dT = y => procent ? 100.8 / ((y + .4) * (100.4 - y)) : 1, D = T(z.doel);
      const zet = async (l, n, zaad) => { for (const x of [...new Set(l.map(af))]) { if (P.has(x) && P.get(x).n >= n) continue; P.set(x, await punt(x, n, zaad)); voort?.({ deel: Math.min(.99, gedaan / totaal), punten: [...P.values()] }); } };
      await zet([0, .25, .5, .75, 1].map(f => z.van + f * (z.tot - z.van)), B[0], 1); let l = [...P.values()].sort((a, b) => a.x - b.x);
      const kruis = () => { l = [...P.values()].sort((a, b) => a.x - b.x); const c = []; for (let i = 1; i < l.length; i++) { const a = T(l[i - 1].v) - D, b = T(l[i].v) - D; if (a === 0) c.push([l[i - 1].x, l[i - 1].x, l[i - 1].x]); if (a * b < 0) c.push([l[i - 1].x + (l[i].x - l[i - 1].x) * a / (a - b), l[i - 1].x, l[i].x]); if (i === l.length - 1 && b === 0) c.push([l[i].x, l[i].x, l[i].x]); } return c.sort((a, b) => Math.abs(a[0] - z.nu) - Math.abs(b[0] - z.nu))[0]; };
      let c = kruis(), uiterst = 0; if (!c) { const q = [...l].sort((a, b) => Math.abs(T(a.v) - D) - Math.abs(T(b.v) - D))[0]; if (Math.abs(q.v - z.doel) > 2.2 * q.se) return { haalbaar: 0, x: q.x, best: q, punten: l, vlak: Math.max(...l.map(p => p.v)) - Math.min(...l.map(p => p.v)) < 3 * l[0].se }; c = [q.x, q.x, q.x]; uiterst = 1; }
      const br = (z.tot - z.van) / 10; await zet([c[0] - br, c[0], c[0] + br], B[1], 1); l = [...P.values()];
      // een rechte lijn door de punten in de buurt; punten dichterbij en met meer rennen tellen zwaarder
      const lijn = x0 => { let s = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (const p of l) { const g = 1 / ((p.se * dT(p.v)) ** 2 + 1e-4) * Math.exp(-(((p.x - x0) / (br * 1.3)) ** 2)), y = T(p.v); s += g; sx += g * p.x; sy += g * y; xx += g * p.x * p.x; xy += g * p.x * y; } const b = (s * xy - sx * sy) / (s * xx - sx * sx || 1e-9), a = (sy - b * sx) / s; return [a, b]; };
      let x = c[0]; for (let i = 0; i < 6; i++) { const [a, b] = lijn(x); if (!b || !Number.isFinite(b)) break; const y = (D - a) / b; if (!Number.isFinite(y)) break; x = Math.min(c[0] + br * 1.5, Math.max(c[0] - br * 1.5, y)); x = Math.min(z.tot, Math.max(z.van, x)); } x = af(x);
      const na = await punt(x, B[2], 2); return { haalbaar: 1, x, best: na, punten: [...P.values()].sort((a, b) => a.x - b.x), uiterst, raak: Math.abs(na.v - z.doel) <= 1.96 * na.se + 10 ** -na.q.d };
    })(); klaar.catch(() => {}); return { klaar, stop: () => { weg = 1; nu?.stop(); } };
  }
  return { meet, maten, maat, anders, zoek, get werkers() { return kapot ? 0 : N; }, get traag() { return kapot; }, dicht() { if (rij.length || werkers.some(w => w.t)) { rij = []; werkers.forEach(w => w.w.terminate()); werkers = []; } } };
})();
