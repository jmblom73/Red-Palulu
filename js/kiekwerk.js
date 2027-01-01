/* Kiekwerk: nieuwe foto's van je eigen honden, gemaakt van Jeroens hondenbeelden (Gemini) en zijn kantine. Voor het slotfeest en het boekje (wens van Jeroen, 1-1-2027).
   kiek(h): een hond bij de deur van de kantine, met strik. groep(l): alle honden voor het laken van tante Riet. Dezelfde hond geeft altijd dezelfde foto.
   Dit bestand wordt pas opgehaald als je het nodig hebt (haalMee in js/scherm.js) */
const Kiekwerk = (() => {
  let G = null; const plaat = {}; // G van js/scherm.js: S, beeldVan
  const beeld = src => plaat[src] ||= new Promise(ja => { const i = new Image(); i.onload = () => ja(i); i.onerror = () => { delete plaat[src]; ja(null); }; i.src = src; });
  const doek = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; };
  const kans = (tekst, n = 0) => { let a = 2166136261 ^ n * 7919; for (const t of String(tekst)) a = Math.imul(a ^ t.charCodeAt(0), 16777619); a ^= a >>> 13; a = Math.imul(a, 1540483477); return ((a ^ a >>> 15) >>> 0) / 4294967296; };
  const meng = (k, n, d) => { const p = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), a = p(k), b = p(n); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * d)).join()})`; };
  // welk beeld: dat van zijn kaart. Een zware hond heeft geen eigen beeld, die krijgt hier dat van zijn kleur
  // elke hond kreeg van tante Riet een strik om. Lotje de rode. Eén hond heeft hem opgegeten, en die is op de foto dus zonder
  const LINT = ['#1f4fa3', '#f2c21a', '#2b8a4b', '#e2761b', '#7d3c98', '#ece7da', '#d6336c', '#1b9aa0'], kleur = h => h.echt ? '#c4161f' : LINT[Math.floor(kans(h.id, 11) * LINT.length)];
  const vreter = S => { const l = S.honden.filter(h => !h.echt); return l.length > 2 ? [...l].sort((a, b) => (b.karakter === 'Goedzak') - (a.karakter === 'Goedzak') || (b.karakter === 'Druktemaker') - (a.karakter === 'Druktemaker') || kans(a.id, 12) - kans(b.id, 12))[0].id : ''; }, strikOp = h => h.id === vreter(G.S);
  const naamVan = h => G.beeldVan(h) || G.beeldVan({ ...h, gen: { ...h.gen, Z: null } }) || G.reserve(h);

  /* ---------- de strik ---------- */
  function strik(g, [a, b, c, d], kleur) { // van de keel (a, b) naar de nek (c, d)
    const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L, P = (l, m) => [a + ux * l - uy * m, b + uy * l + ux * m], licht = meng(kleur, '#ffffff', .42), diep = meng(kleur, '#000000', .52), t = L * .105, r = L * .13;
    const pad = f => { g.beginPath(); f(); g.closePath(); }, M = (l, m) => g.moveTo(...P(l, m)), Q = (l, m, l2, m2) => g.quadraticCurveTo(...P(l, m), ...P(l2, m2)), K = (l, m, l2, m2, l3, m3) => g.bezierCurveTo(...P(l, m), ...P(l2, m2), ...P(l3, m3));
    // het lint om de hals
    pad(() => { M(-L * .03, -t); Q(L / 2, -t + r, L * 1.03, -t); Q(L * 1.06, 0, L * 1.03, t); Q(L / 2, t + r, -L * .03, t); Q(-L * .06, 0, -L * .03, -t); }); const v = g.createLinearGradient(a, b, c, d); v.addColorStop(0, diep); v.addColorStop(.3, kleur); v.addColorStop(.5, licht); v.addColorStop(.75, kleur); v.addColorStop(1, diep); g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = L * .08; g.shadowOffsetY = L * .03; g.fillStyle = v; g.fill(); g.restore();
    // de strik hangt opzij van de keel: twee lussen, twee linten, een knoop
    const [x, y] = P(L * .36, r * .8), s = L * .62; g.save(); g.translate(x, y); g.rotate(.2); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = s * .1; g.shadowOffsetX = s * .03; g.shadowOffsetY = s * .06;
    for (const z of [-1, 1]) { // de linten
      const q = g.createLinearGradient(0, 0, z * s * .3, s * 1.1); q.addColorStop(0, diep); q.addColorStop(.35, kleur); q.addColorStop(.62, licht); q.addColorStop(1, kleur); g.fillStyle = q; g.beginPath(); g.moveTo(z * s * .03, 0); g.bezierCurveTo(z * s * .1, s * .4, z * s * .2, s * .6, z * s * .28, s * 1.02); g.lineTo(z * s * .44, s * .86); g.lineTo(z * s * .6, s * .92); g.bezierCurveTo(z * s * .48, s * .55, z * s * .32, s * .3, z * s * .16, -s * .04); g.closePath(); g.fill();
    }
    for (const z of [-1, 1]) { // de lussen
      const q = g.createLinearGradient(0, -s * .34, z * s * .2, s * .36); q.addColorStop(0, licht); q.addColorStop(.3, kleur); q.addColorStop(.72, kleur); q.addColorStop(1, diep); g.fillStyle = q; g.beginPath(); g.moveTo(0, -s * .07); g.bezierCurveTo(z * s * .24, -s * .42, z * s * .74, -s * .44, z * s * .82, -s * .2); g.bezierCurveTo(z * s * .88, 0, z * s * .84, s * .22, z * s * .74, s * .31); g.bezierCurveTo(z * s * .52, s * .36, z * s * .2, s * .2, 0, s * .09); g.closePath(); g.fill();
      g.save(); g.shadowColor = 'transparent'; g.globalAlpha = .55; g.fillStyle = diep; g.beginPath(); g.moveTo(z * s * .12, -s * .02); g.bezierCurveTo(z * s * .36, -s * .1, z * s * .5, -s * .04, z * s * .6, s * .06); g.bezierCurveTo(z * s * .44, s * .03, z * s * .28, s * .05, z * s * .12, s * .04); g.fill(); g.globalAlpha = .35; g.strokeStyle = '#fff'; g.lineWidth = s * .022; g.beginPath(); g.moveTo(z * s * .2, -s * .16); g.quadraticCurveTo(z * s * .5, -s * .3, z * s * .72, -s * .2); g.stroke(); g.restore();
    }
    const q = g.createRadialGradient(-s * .05, -s * .07, s * .02, 0, 0, s * .2); q.addColorStop(0, licht); q.addColorStop(.55, kleur); q.addColorStop(1, diep); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, s * .135, s * .165, 0, 0, 7); g.fill(); g.restore();
  }

  /* ---------- een hond los van zijn achtergrond, zo hoog als je vraagt ---------- */
  async function los(h, hoog, { zonder = 0, om = 0, licht = 0 } = {}) {
    const n = naamVan(h), i = n && await beeld(`img/honden/hond-${n}.webp`); if (!i) return null; const s = hoog / i.naturalHeight, b = i.naturalWidth * s, m = Math.round(hoog * .12), c = doek(b + m * 2, hoog + m * 2), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (om) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(i, m, m, b, hoog); const hals = HONDHALS[n]; if (hals && !zonder) strik(g, hals.map(q => q * s + m), kleur(h)); g.setTransform(1, 0, 0, 1, 0, 0);
    if (licht) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = licht < 0 ? `rgba(24,12,6,${-licht})` : `rgba(255,244,222,${licht})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
    return { c, b, h: hoog, m, hals: hals && hals.map(q => q * s + m), om };
  }
  const voeten = (g, x, y, b, sterk = .6) => { for (const [dx, w, a] of [[-.27, .2, 1], [.3, .24, 1], [.02, .5, .55]]) { g.save(); g.translate(x + dx * b, y - b * .012); g.scale(1, .17); const r = b * w, v = g.createRadialGradient(0, 0, 0, 0, 0, r); v.addColorStop(0, `rgba(20,10,4,${sterk * a})`); v.addColorStop(1, 'rgba(20,10,4,0)'); g.fillStyle = v; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } };
  const zet = (g, L, x, y, schaduw) => { g.save(); if (schaduw) { g.shadowColor = `rgba(22,12,6,${schaduw[2]})`; g.shadowBlur = schaduw[3]; g.shadowOffsetX = schaduw[0]; g.shadowOffsetY = schaduw[1]; } g.drawImage(L.c, x - L.b / 2 - L.m, y - L.h - L.m); g.restore(); };

  /* ---------- bij de deur: Patrick maakt van iedere hond een foto ---------- */
  // welk stuk van de kantine (in beeldpunten van 1600 breed), waar de voeten staan, en hoe groot de hond is
  const HOEK = [{ x: 560, y: 470, b: 890, voet: .93, hoog: .74, mid: .55 }, { x: 745, y: 510, b: 830, voet: .95, hoog: .76, mid: .47 }, { x: 40, y: 430, b: 950, voet: .96, hoog: .7, mid: .6 }, { x: 430, y: 190, b: 1010, voet: 1.16, hoog: .98, mid: .53 }];
  // soort: '' gewoon, 'dicht' (Patrick moet wennen aan de zoom), 'bewogen' of 'duim'
  async function kiek(h, { soort = '', zonder = 0, m = 1, stempel = "'96 12 14" } = {}) {
    const B = 900, H = 600, c = doek(B * m, H * m), g = c.getContext('2d'); g.scale(m, m); g.imageSmoothingQuality = 'high'; const k = soort === 'dicht' ? { x: 690, y: 240, b: 700, voet: 2.15, hoog: 2.05, mid: 1.18 } : HOEK[Math.floor(kans(h.id, 1) * HOEK.length)], a = await beeld('img/feest/kantine-avond.webp'), f = a ? a.naturalWidth / 1600 : 1;
    g.fillStyle = '#2a170c'; g.fillRect(0, 0, B, H); if (a) { g.filter = soort === 'dicht' ? `blur(${5 * m}px)` : `blur(${1.5 * m}px)`; g.drawImage(a, k.x * f, k.y * f, k.b * f, k.b * f * H / B, -8, -6, B + 16, H + 12); g.filter = 'none'; }
    const L = await los(h, H * k.hoog, { zonder }), x = B * (k.mid + (kans(h.id, 2) - .5) * .07), y = H * k.voet; if (L) { if (k.voet < 1) voeten(g, x, y, L.b); zet(g, L, x, y, [16, 7, .5, 20]); }
    // de flits: licht in het midden, donker in de hoeken
    g.globalCompositeOperation = 'soft-light'; const v = g.createRadialGradient(x, y - H * k.hoog * .6, 40, B / 2, H / 2, B * .62); v.addColorStop(0, 'rgba(255,250,236,.62)'); v.addColorStop(.5, 'rgba(255,250,236,.12)'); v.addColorStop(1, 'rgba(10,4,0,.7)'); g.fillStyle = v; g.fillRect(0, 0, B, H); g.globalCompositeOperation = 'source-over';
    return Rolletje.ontwikkel(c, { soort: soort === 'dicht' ? '' : soort, stempel, zaad: kans(h.id, 3) * .8, m });
  }

  /* ---------- de groepsfoto: rijen honden voor het laken. Ze kijken naar links, want daar staat Riet met de worst ---------- */
  function rijen(n) { if (n <= 4) return [n]; if (n <= 9) { const v = Math.floor(n / 2); return [v, n - v]; } if (n <= 16) { const v = Math.max(3, Math.round(n * .29)), q = Math.round((n - v) / 2); return [v, q, n - v - q]; } const v = Math.round(n * .2), q = Math.round(n * .24), w = Math.round(n * .27); return [v, q, w, n - v - q - w]; }
  const MAX = 24;
  // l: de honden, de belangrijkste eerst. Geeft { c, rij: [[namen van links naar rechts], ...] van achter naar voor, om: hond die de andere kant op kijkt }
  async function groep(l, { m = 5 / 3, tekst = [], stempel = "'96 12 14" } = {}) {
    const B = 900, H = 600, c = doek(B * m, H * m), g = c.getContext('2d'); g.scale(m, m); g.imageSmoothingQuality = 'high'; const a = await beeld('img/feest/laken.webp'); g.fillStyle = '#5a3a26'; g.fillRect(0, 0, B, H); if (a) g.drawImage(a, 0, 0, B, H);
    // met verf op het laken
    if (tekst.length) { g.save(); g.globalCompositeOperation = 'multiply'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const nr = Math.min(l.length, MAX) > 9 ? 0 : 1, y = [nr ? 118 : 106, nr ? 198 : 176]; tekst.forEach((t, i) => { let p = i ? 74 : 58; const F = () => { g.font = `400 ${p}px "Alfa Slab One",Rockwell,serif`; }; F(); while (g.measureText(t).width > 690 && p > 20) { p -= 2; F(); } const br = g.measureText(t).width; let x = 450 - br / 2; for (const [j, z] of [...t].entries()) { const w = g.measureText(z).width; g.save(); g.translate(x + w / 2, y[i] + (kans(t, j) - .5) * 5); g.rotate((kans(t, j + 40) - .5) * .07); g.fillStyle = i ? '#b5231b' : '#1f3f74'; g.globalAlpha = .9; g.fillText(z, 0, 0); g.globalAlpha = .28; g.fillText(z, .8, 1.6); g.restore(); x += w; } }); g.restore(); }
    const D = l.slice(0, MAX), R = rijen(D.length), om = D.length > 2 ? D[1 + Math.floor(kans(D.map(h => h.id).join(), 5) * Math.min(D.length - 1, R[0] + (R[1] || 0) - 1))] : null, uit = []; let i = 0;
    const VOET = [566, 506, 450, 400], HOOG = R.length > 1 ? [212, 186, 166, 150] : [D.length < 3 ? 270 : 236]; const plan = R.map((n, r) => { const rij = D.slice(i, i += n); const orde = []; rij.forEach((h, j) => j % 2 ? orde.push(h) : orde.unshift(h)); return { r, rij: orde }; });
    const plank = y => { g.save(); g.shadowColor = 'rgba(25,12,4,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#6d4526'; g.fillRect(64, y + 2, 772, 17); g.restore(); const v = g.createLinearGradient(0, y - 7, 0, y + 19); v.addColorStop(0, '#b98a58'); v.addColorStop(.36, '#a87646'); v.addColorStop(.38, '#7a4f2c'); v.addColorStop(1, '#55341a'); g.fillStyle = v; g.fillRect(64, y - 7, 772, 26); g.fillStyle = '#4d2f18'; for (const x of [112, 330, 556, 768]) g.fillRect(x, y + 19, 20, 560 - y); }; // een bank uit de kantine
    for (const { r, rij } of plan.reverse()) {
      if (r) plank(VOET[r]); const hg = HOOG[r], n = rij.length, br = hg * 1.33, ruimte = Math.min(br * .86, (770 + (R.length - 1 - r) * -18 - br * .8) / Math.max(1, n - 1)), x0 = 450 - ruimte * (n - 1) / 2 + (r % 2 ? 16 : -6);
      for (const [j, h] of rij.entries()) { const maat = Math.max(.92, Math.min(1.09, h.maat || 1)) * (Spel.leeftijd && (G.S.t - h.geb) / 864e5 < 300 ? .84 : 1), L = await los(h, hg * maat, { om: h === om, zonder: strikOp(h), licht: r ? -.05 * r : 0 }); if (!L) continue; const x = x0 + j * ruimte + (kans(h.id, 6) - .5) * 8, y = VOET[r] + (kans(h.id, 7) - .5) * 6; voeten(g, x, y, L.b, r ? .3 : .55); zet(g, L, x, y, [13, 6, r === R.length - 1 ? .42 : .3, 11]); }
      uit.push(rij);
    }
    g.globalCompositeOperation = 'soft-light'; const v = g.createRadialGradient(450, 330, 90, 450, 300, 560); v.addColorStop(0, 'rgba(255,250,238,.34)'); v.addColorStop(.55, 'rgba(255,250,238,.05)'); v.addColorStop(1, 'rgba(8,3,0,.82)'); g.fillStyle = v; g.fillRect(0, 0, B, H); g.globalCompositeOperation = 'source-over';
    return { c: Rolletje.ontwikkel(c, { stempel, zaad: .3, m }), rij: uit, om };
  }
  return { koppel: o => { G = o; }, strikOp, kleur, kiek, groep, los, beeld, doek, kans, meng, MAX, _test: { naamVan, strik, rijen } };
})();
