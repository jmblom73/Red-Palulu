/* Samen: twee mensen op één scherm, elk met een eigen hond, in de vrije modus (keuze van Jeroen, 30-12-2026: nummer 4 uit het lijstje).
   Iedere speler heeft een hoek met drie knoppen: links, boost en rechts. Kort drukken is een stapje, vasthouden is de grote stap. Eén druk op boost is de hele boost.
   Pc: speler 1 links op het toetsenbord, speler 2 met de pijltjes. Telefoon: ieder een kant van het scherm. Controllers: de laatste is voor speler 2, zijn er twee dan heeft ieder er een.
   Tv: speler 1 heeft de afstandsbediening, speler 2 de telefoon met de SmartThings-app (idee van Jeroen, 30-12-2026). De tv krijgt van allebei dezelfde toetsen en weet niet wie er drukt, dus ieder heeft eigen knoppen: links is boost voor speler 1, rechts is boost voor speler 2, omhoog en omlaag zijn hun stappen. Vasthouden hoeft nergens: één druk is de hele boost, en de tweede stap is vanzelf de grote. Pakt een van de twee een controller of toetsenbord, dan is de hele afstandsbediening voor de ander.
   scherm.js roept bouw, stap en dicht aan, en tv.js roept afstand aan. K.samen = welke twee honden (plek in het veld), alleen in de ren zelf en niet in de herhaling. */
const Samen = (() => {
  const $ = i => document.getElementById(i), KLEUR = ['#f5c918', '#58c7f3'], LANG = 380; let K = null, o = null, sp = [], eigen = [false, false], pads = [], omdat = '';
  const pijl = k => `<svg viewBox="0 0 24 24" aria-hidden="true"${k < 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M5 3l9 9-9 9z"/><path class="twee" d="M13 3l9 9-9 9z"/></svg>`;
  const vrij = () => !!K && !!$('samen') && !$('hud').hidden && $('instel').hidden && $('handboek').hidden && !$('pauze') && !Toneel.pauze;
  function bouw(k, h, opt) {
    dicht(); K = k; o = opt; eigen = [false, false]; const tv = !!self.Tv?.aan;
    h.classList.add('samen'); h.insertAdjacentHTML('beforeend', `<div id="samen">${K.samen.map((i, p) => `<section class="sp" data-p="${p}" style="--sk:${KLEUR[p]}"><header>${o.dek(i)}<b>${o.esc(o.namen[p])}</b><span>${o.esc(K.d[i].naam)}</span><em></em></header><div class="kn"><button class="kant" data-k="-1">${pijl(-1)}<kbd></kbd></button><div class="keuze"><button class="bo">${o.knopic('boost')}<b>Eindboost</b><kbd></kbd></button><button class="ver" data-k="v">${o.knopic('versnel')}<b>Versnelling</b><kbd></kbd></button><span class="adem"><i></i></span></div><button class="kant" data-k="1"><kbd></kbd>${pijl(1)}</button></div></section>`).join('')}</div>${K.samen.map((i, p) => `<div class="wijs2" data-p="${p}" style="--sk:${KLEUR[p]}" aria-hidden="true"><i></i><b class="${i === 5 ? 'zes' : ''}" style="${o.dekStijl(i)}">${i + 1}</b><span>${o.esc(o.namen[p])}</span></div>`).join('')}`);
    sp = K.samen.map((i, p) => { const e = h.querySelector(`.sp[data-p="${p}"]`); return { i, p, e, pl: e.querySelector('em'), bo: e.querySelector('.bo'), ver: e.querySelector('.ver'), l: e.querySelector('[data-k="-1"]'), r: e.querySelector('[data-k="1"]'), kz: e.querySelector('.keuze'), adem: e.querySelector('.adem i'), w: h.querySelector(`.wijs2[data-p="${p}"]`) }; });
    if (tv) h.insertAdjacentHTML('beforeend', '<div id="samentip"></div>'); omdat = ''; pads = []; toetsNamen();
  }
  const e_ = (s, f) => $('samen').querySelectorAll(s).forEach(f);
  // welke toets op welke knop staat hangt af van wat er is: toetsenbord, controller of afstandsbediening
  function toetsNamen() {
    const tv = !!self.Tv?.aan, muis = o.muis, d = [0, 1].map(p => padVan(p) != null ? ['✚', 'A', '✚', 'B'] : tv ? (eigen[p] ? ['A', 'W', 'D', 'S'] : eigen[1 - p] ? ['◀', 'OK', '▶', '▲'] : p ? ['', '▶', '▼', '2× ▶'] : ['▲', '◀', '', '2× ◀']) : muis ? p ? ['←', '↑', '→', '↓'] : ['A', 'W', 'D', 'S'] : ['', '', '', '']), x = d.join('|'); if (x === omdat) return; omdat = x;
    const deel = tv && !eigen[0] && !eigen[1]; sp.forEach((s, p) => { [s.l, s.bo, s.r, s.ver].forEach((b, n) => { const k = b.querySelector('kbd'); k.innerHTML = o.pijl(d[p][n]); k.hidden = !d[p][n]; }); s.toets = !!d[p][1];  s.e.classList.toggle('deel', deel); }); const tip = $('samentip'); if (tip) tip.innerHTML = eigen[0] && eigen[1] || deel ? '<span><kbd>OK</kbd> camera en meer</span>' : `<span><kbd>${o.pijl('▼')}</kbd> camera en meer</span>`;
  }
  function dicht() { K = null; sp = []; $('samen')?.remove(); document.querySelectorAll('.wijs2').forEach(x => x.remove()); $('hud')?.classList.remove('samen'); }

  /* ---------- wat een speler doet ---------- */
  // één druk is de hele boost (of cruise), loslaten doet niets
  function boost(p, aan) { const s = sp[p]; if (!s || !aan || !vrij() || K.wacht > 0) return; K.boost(s.i); knop(s); }
  function versnel(p, aan) { const s = sp[p]; if (!s || !aan || !vrij() || K.wacht > 0) return; K.versnel(s.i); knop(s); }
  // samen op één afstandsbediening is er geen toets over: twee keer snel drukken is de Versnelling
  function boost2(p, aan) { const s = sp[p]; if (aan && s && vrij() && K.omVersnel(s.i)) return knop(s); boost(p, aan); }
  function stapje(p, k, groot) { const s = sp[p]; if (!s || !vrij() || K.wacht > 0) return false; const d = K.d[s.i], g = groot && !d.opzijOp || !!d.lichtOp && !groot ? 1 : 0, ok = K.opzij(s.i, k, g); knop(s); return ok; } // is het stapje op, dan doet een korte druk de grote stap
  // één knop voor de stap, zoals op de afstandsbediening: de hond gaat naar de kant met de meeste ruimte
  function ruimte(p) { const s = sp[p]; if (!s) return; const d = K.d[s.i], g = d.lichtOp ? 1 : 0, w = (g ? Spel.OPZIJ : Spel.LICHT).breed, u = k => K.magOpzij(s.i, k, g) ? K.vrij(d, d.lat + k * w)[0] : -1, l = u(-1), r = u(1); if (l < 0 && r < 0) return; stapje(p, l >= r ? -1 : 1, g); }
  // links en rechts met een korte en een lange druk
  const druk = {}; function kant(id, p, k, aan) {
    const q = druk[id]; if (aan) { if (q || !vrij()) return; druk[id] = { p, k, t: setTimeout(() => { const z = druk[id]; if (z) { z.lang = 1; stapje(p, k, 1); } }, LANG) }; } else if (q) { clearTimeout(q.t); delete druk[id]; if (!q.lang) stapje(p, k, 0); }
  }
  const allesLos = () => { neer.clear(); for (const id in druk) { clearTimeout(druk[id].t); delete druk[id]; } pads.forEach(q => { q.was = {}; }); };

  /* ---------- toetsenbord ---------- */
  const TOETS = { KeyS: [0, 'v'], ArrowDown: [1, 'v'], KeyA: [0, -1], KeyD: [0, 1], KeyW: [0, 0], Space: [0, 0], KeyQ: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowUp: [1, 0], Enter: [1, 0], NumpadEnter: [1, 0] }, neer = new Set();
  for (const s of ['keydown', 'keyup']) addEventListener(s, e => {
    const q = TOETS[e.code]; if (!q || !K || !$('samen') || $('ritweg') || e.vanTv) return; if (s === 'keydown' && (!vrij() || e.ctrlKey || e.altKey || e.metaKey)) return; const aan = s === 'keydown', letter = e.code.startsWith('Key'); if (self.Tv?.aan) { if (!letter) return; if (aan && !eigen[0]) { eigen[0] = true; toetsNamen(); } } // op tv zijn de pijltjes de afstandsbediening
    if (aan) neer.add(e.code); else if (!neer.delete(e.code)) return; // een toets die elders is ingedrukt, hoort daar
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (q[1] === 'v') versnel(q[0], aan); else if (q[1]) kant(e.code, q[0], q[1], aan); else boost(q[0], aan);
  }, true);

  /* ---------- vingers en muis: elke vinger telt apart, dus samen drukken kan ---------- */
  const vinger = new Map(); addEventListener('pointerdown', e => { const b = e.target.closest?.('#samen button'); if (!b || e.button) return; e.preventDefault(); const p = +b.closest('.sp').dataset.p, k = b.dataset.k === 'v' ? 'v' : +b.dataset.k || 0, id = 'v' + e.pointerId; vinger.set(id, { p, k, b }); b.classList.add('in'); if (k === 'v') versnel(p, true); else if (k) kant(id, p, k, true); else boost(p, true); });
  for (const s of ['pointerup', 'pointercancel']) addEventListener(s, e => { const id = 'v' + e.pointerId, q = vinger.get(id); if (!q) return; vinger.delete(id); q.b.classList.remove('in'); if (q.k === 'v') return; if (q.k) kant(id, q.p, q.k, false); else boost(q.p, false); });
  addEventListener('contextmenu', e => { if (e.target.closest?.('#samen')) e.preventDefault(); }); addEventListener('blur', allesLos);

  /* ---------- controllers ---------- */
  const lijst = () => { try { return [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected && g.buttons.length > 1); } catch (e) { return []; } };
  const padVan = p => pads.length > 1 ? pads[p]?.nr : p === 1 && pads.length ? pads[0].nr : null;
  function speelPads() {
    const l = lijst().slice(0, 2); if (l.map(g => g.index).join() !== pads.map(q => q.nr).join()) { allesLos(); pads = l.map(g => ({ nr: g.index, was: {} })); eigen = [eigen[0] && l.length < 2 || l.length > 1, l.length > 0]; toetsNamen(); }
    l.forEach((g, n) => { const p = l.length > 1 ? n : 1, was = pads[n].was, ax = g.axes[0] || 0, op = b => !!g.buttons[b]?.pressed, nu = { l: op(14) || op(4) || ax < -.6, r: op(15) || op(5) || ax > .6, b: op(0) || op(2) || op(7), v: op(1) || op(3) }; for (const k in nu) if (nu[k] !== !!was[k]) { const id = `p${g.index}${k}`; if (k === 'b') boost(p, nu[k]); else if (k === 'v') versnel(p, nu[k]); else kant(id, p, k === 'l' ? -1 : 1, nu[k]); } pads[n].was = nu; });
  }

  /* ---------- de afstandsbediening: geeft true als de toets gebruikt is ---------- */
  function afstand(k, aan) {
    if (!K || !$('samen')) return false; const p = eigen[0] === eigen[1] ? -1 : eigen[0] ? 1 : 0; if (eigen[0] && eigen[1]) return false;
    if (p >= 0) { if (k === 'links' || k === 'rechts') kant('tv' + k, p, k === 'links' ? -1 : 1, aan); else if (k === 'ok') boost(p, aan); else if (k === 'op') versnel(p, aan); else return false; return true; }
    if (k === 'links' || k === 'rechts') boost2(k === 'links' ? 0 : 1, aan); else if (k === 'op' || k === 'neer') { if (aan) ruimte(k === 'op' ? 0 : 1); } else return false; return true;
  }

  /* ---------- elk beeld ---------- */
  function knop(s) {
    const d = K?.d[s.i]; if (!d) return; const klaar = d.f || d.val, bez = !!d.boostAan; s.adem.style.width = Math.max(0, d.e * 100) + '%'; const st = K.knop(d), va = d.verOp === 1, cr = st === 'cruise' || st === 'aan' && !va, naam = va ? 'Versnelling!' : d.verOp ? 'Versnelling' : st === 'aan' ? 'Cruise aan' : cr || d.cruiseOp ? 'Cruise' : 'Eindboost'; s.bo.classList.toggle('bezig', (bez || !!d.straks) && !klaar); s.bo.classList.toggle('cruise', cr); s.bo.classList.toggle('ver', va && !klaar); { const duo = !!d.kanVer && st === 'cruise' && !klaar; s.kz.classList.toggle('duo', duo); s.ver.hidden = !duo; } s.ver.disabled = !K.magVersnel(s.i); s.bo.classList.toggle('aan', st === 'aan' && !va && !klaar); s.bo.querySelector('kbd').hidden = !s.toets || !/cruise|boost/.test(st) || !!d.boostOp || !!klaar; s.bo.classList.toggle('wissel', st === 'boost' && !d.boostOp); s.bo.classList.toggle('op', !bez && (st === 'weg' || !!klaar)); s.bo.disabled = s.bo.classList.contains('op'); if (s.naam !== naam) { s.naam = naam; s.bo.querySelector('b').textContent = naam; s.bo.querySelector('svg').outerHTML = o.knopic(/^Cruise/.test(naam) ? 'cruise' : /^Versnelling/.test(naam) ? 'versnel' : 'boost'); s.bo.setAttribute('aria-label', `${naam} voor ${o.namen[s.p]}`); }
    for (const [b, k] of [[s.l, -1], [s.r, 1]]) { const over = !d.lichtOp ? 'klein' : !d.opzijOp ? 'groot' : 'op'; if (b.dataset.over !== over) { b.dataset.over = over; b.setAttribute('aria-label', `${k < 0 ? 'Links' : 'Rechts'} voor ${o.namen[s.p]}: ${over === 'op' ? 'al gebruikt' : over === 'groot' ? 'grote stap' : 'stapje, vasthouden is de grote stap'}`); } b.classList.toggle('twee', !d.opzijOp); b.classList.toggle('nu', over !== 'op' && !klaar && K.wacht <= 0 && K.vrij(d, d.lat)[0] < Spel.OPZIJ.dicht && K.magOpzij(s.i, k, over === 'groot') && K.vrij(d, d.lat + k * (over === 'groot' ? Spel.OPZIJ : Spel.LICHT).breed)[0] > Spel.OPZIJ.dicht); }
  }
  let kn = -9; function stap(plek) {
    if (!K || !$('samen')) return; speelPads(); const nu = performance.now(); if (nu - kn > 90) { kn = nu; const st = K.wacht > 0 ? null : K.stand(); sp.forEach(s => { knop(s); const d = K.d[s.i], x = !st ? '' : d.val ? 'gevallen' : `${st.indexOf(d) + 1}e`; if (s.pl.textContent !== x) s.pl.textContent = x; }); }
    sp.forEach(s => o.omslag(K, K.d[s.i], s.bo, '', () => knop(s))); const z = sp.map(s => plaats(plek(s.i, true))); if (z[0] && z[1]) { const dx = Math.abs(z[0].x - z[1].x), dy = Math.abs(z[0].y - z[1].y), nodig = 2 * z[0].r + 6; if (dx < nodig && dy < nodig) { const b = z[0].y <= z[1].y ? 0 : 1; z[b].y = Math.max(z[b].r + 12, z[1 - b].y - nodig); } } // de wijzers schuiven boven elkaar als de honden vlak bij elkaar lopen
    sp.forEach((s, p) => { const q = z[p], e = s.w; e.style.display = q ? '' : 'none'; if (!q) return; e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; e.style.setProperty('--a', q.a.toFixed(1) + 'deg'); });
  }
  function plaats(p) { if (!p) return null; const r = self.Tv?.aan ? 25 : 19, m = r + 12, y0 = p[1] - r * 1.42 - 5, x = Spel.clamp(p[0], m, innerWidth - m), y = Spel.clamp(y0, m, innerHeight - m), rand = x !== p[0] || Math.abs(y - y0) > r; return { x, y, r, a: rand ? Math.atan2(p[1] - y, p[0] - x) * 57.296 - 45 : 45 }; }
  return { bouw, stap, dicht, afstand, allesLos, KLEUR, get aan() { return !!K && !!$('samen'); }, _: { druk, get sp() { return sp; }, get eigen() { return eigen; } } };
})();
