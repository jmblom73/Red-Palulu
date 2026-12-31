/* Daglicht: het licht op de renbaan loopt mee met de wedstrijddag en het seizoen (wens van Jeroen, 30-12-2026): de series in vroeg ochtendlicht, de finale in een lage, gouden zon met lange schaduwen.
   De hoogte van de zon is echt berekend voor Nederland, uit de datum en het uur. In het najaar zijn de dagen kort en begint en eindigt de wedstrijd bij daglicht; de kleuren zijn zo gekozen dat honden en dekken goed te zien blijven.
   w.u = het nummer van de ronde (0-15, Spel.blokVan). Zonder nummer is het gewoon midden op de dag, zoals bij de trainingen. w.dag = een vaste datum (vrije modus), anders geldt de datum van de kennel. */
const Daglicht = (() => {
  const BR = 52.1 * Math.PI / 180, LAAGST = .27, clamp = Spel.clamp, glad = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const OCHTEND = { boven: '#5f97d2', onder: '#f4e6d4', zon: '#ffe3b6', kracht: 3.35, hemel: '#cbdcee', grond: '#8b8a60', hs: 1.25, mist: '#e4e4dd' };
  const GOUD = { boven: '#4d78b0', onder: '#fbd29a', zon: '#ffbd74', kracht: 3.95, hemel: '#c9cfe4', grond: '#98794a', hs: 1.2, mist: '#efd2aa' };
  const meng = (li, x, k) => { const r = { ...li }; for (const n in x) r[n] = typeof x[n] === 'number' ? li[n] + (x[n] - li[n]) * k : '#' + new THREE.Color(li[n]).lerp(new THREE.Color(x[n]), k).getHexString(); return r; };
  const dagNr = t => t ? (t - Date.UTC(new Date(t).getUTCFullYear(), 0, 1)) / 864e5 : 180;
  // zonnetijd (12 = de zon op haar hoogst) en de hoogte van de zon in radialen
  function zon(u, t) {
    const d = dagNr(t), decl = .4091 * Math.sin((d - 80) / 365.25 * Math.PI * 2), half = Math.acos(clamp(-Math.tan(BR) * Math.tan(decl), -1, 1)) * 12 / Math.PI, van = 12 - Math.min(5.2, half - 1.7), tot = 12 + Math.min(5.9, half - 1.8);
    const uur = van + (tot - van) * clamp(u, 0, 15) / 15; return { uur, deel: uur < 12 ? (uur - 12) / (12 - van) : (uur - 12) / (tot - 12), h: Math.asin(Math.sin(BR) * Math.sin(decl) + Math.cos(BR) * Math.cos(decl) * Math.cos((uur - 12) * Math.PI / 12)) };
  }
  // hoe laat het dan op de klok is, in minuten. Zomertijd liep in die jaren van eind maart tot eind september
  const klok = (u, t) => { const d = dagNr(t); return Math.round((zon(u, t).uur + .64 + (d > 86 && d < 270 ? 1 : 0)) * 60); };
  // de avondren (js/nacht3d.js): het licht van de masten komt van boven, alles buiten de baan zakt weg in het donker. laag = de maan
  const TVLAMP = { kracht: 1.15, hs: 1.2 }; // op een tv ligt er geen kleed van licht en donker over het gras (js/nacht3d.js), dus dan zelf wat donkerder
  const LAMPEN = { a: 1.9, h: 1.2, zon: '#f6f2ea', kracht: 1.55, hemel: '#9aa9cf', grond: '#4a4a44', hs: 2, boven: '#050917', onder: '#1a2342', mist: '#0a0f1e', wolk: .3, wolkLicht: .09, dichtbij: 38, ver: 230, nacht: 1, waas: 0 };
  function van(li, w, t) {
    if (w?.lamp) return { ...li, ...LAMPEN, ...(typeof Kwaliteit !== 'undefined' && Kwaliteit.d.zuinig ? TVLAMP : {}) }; if (!w || w.u == null) return li; const z = zon(w.u, w.dag || t), vroeg = z.uur < 12, laag = 1 - glad(LAAGST, .7, z.h), d = dagNr(w.dag || t), najaar = glad(235, 290, d), voorjaar = 1 - glad(80, 135, d), wolkig = clamp((li.wolk - .5) * 2, 0, 1);
    const r = meng(li, vroeg ? OCHTEND : GOUD, laag * (1 - .22 * wolkig)), dauw = vroeg ? laag * (.45 + .55 * Math.max(najaar, voorjaar)) : 0;
    // de zon draait mee: 's ochtends van de ene kant, 's middags van voren, 's avonds van de andere kant
    r.a = 1.5 - .78 * z.deel; r.h = Math.max(li.laagst || LAAGST, Math.min(z.h, 1)); r.wolk = li.wolk * (1 - .25 * laag); r.waas = vroeg ? dauw * .7 : laag * .45; r.dichtbij = 75 - 42 * dauw - 15 * laag * !vroeg; r.ver = 720 - 330 * dauw - 90 * laag * !vroeg; r.laag = laag; r.kracht *= 1 + .5 * laag; r.hs *= 1 + .38 * laag; /* een lage zon schijnt schuin op de grond: iets sterker, anders wordt het gras te donker */ return r;
  }
  // op een natte baan blijft het licht van js/regen3d.js. Is de bui voorbij, dan breekt de lage zon er een beetje door; regent het, dan is het 's ochtends vroeg en laat op de dag iets donkerder
  function naRegen(r, li, w) {
    if (!w || w.u == null || !w.nat) return r; const { laag = 0 } = li;
    if (w.valt) return { ...r, hs: r.hs * (1 - .12 * laag), wolkLicht: (r.wolkLicht || 1) * (1 - .12 * laag), dichtbij: undefined, ver: undefined };
    const k = .55 * laag, m = meng(r, { boven: li.boven, onder: li.onder, zon: li.zon, kracht: li.kracht, hemel: li.hemel, mist: li.mist }, k); m.h = r.h + (li.h - r.h) * Math.min(1, laag * 1.2); return m;
  }
  return { van, naRegen, zon, klok };
})();
