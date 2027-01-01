/* Het introfilmpje. Wens van Jeroen, 1-1-2027: "Voor mensen die het spel voor de eerste keer openen een spannend introfilmpje met actiebeelden van de race, en met artwork en bronnen (banen, krantartikelen etc.) die zijn gebruikt om het spel te maken."
   Het speelt vanzelf zolang er nog geen kennel is en je het niet eerder zag, en als het beginscherm een minuut stilstaat. Overslaan kan altijd. Terugkijken kan met de knop Film op het beginscherm.
   In img/introfilm zit de film zonder letters. De zinnen staan er als gewone tekst bij, zodat je ze ook op een telefoon kunt lezen. Hoe de film gemaakt is staat in introfilm/LEESMIJ.md, buiten het spel. */
const Introfilm = (() => {
  const SLEUTEL = 'red-palulu-introfilm', MAP = 'img/introfilm/', STIL = 60; // seconden niets doen op het beginscherm
  // van en tot in beelden van 1/24 seconde, de zin, en het soort: jaar = groot, baan = naam van de renbaan
  const ZINNEN = [[18, 55, '1987', 'jaar'], [84, 139, 'Het begon met één hond.'], [146, 199, 'Ruim 25 rennen uit oude kranten.'], [208, 258, 'Twee keer per sprong los van de grond.'], [264, 312, 'Dertien banen, van boven nagemeten.'], [322, 350, 'Zes dekjes.'], [380, 412, 'Eén haas.'], [418, 439, '350 meter.'], [504, 538, 'Geldrop', 'baan'], [562, 579, 'Rotterdam', 'baan'], [583, 604, 'Breda', 'baan'], [622, 649, 'Son en Breugel', 'baan'], [685, 738, 'Meer dan 60 kilometer per uur.'], [984, 1038, 'Oude Pekela, zondag 21 mei 1989', 'baan'], [1050, 1090, 'En die middag wint ze de wedstrijd.'], [1102, 1158, 'Lotje weet het nog.'], [1278, 1341, 'Nu jij.']];
  let vak = null, film = null, zin = null, knop = null, klaar = null, nr = -1, lus = 0, stil = false, laatst = performance.now(), klok = 0, oudFocus = null, hulp = {}, vol = null;
  const isVol = () => { const f = vol; vol = null; f?.(); }; // de film is binnen (of dicht): nu mag het spel de rest ophalen
  const gezien = () => { try { return !!localStorage.getItem(SLEUTEL); } catch (e) { return true; } }, merk = () => { try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* dan de volgende keer nog eens */ } };
  // welke film: rechtop op een telefoon een eigen uitsnede, op een groot scherm de scherpste die het apparaat aankan, anders de lichte
  function bronnen() {
    const lang = Math.max(innerWidth, innerHeight), tv = 'tv' in document.documentElement.dataset, zuinig = navigator.connection?.saveData || !tv && lang < 1000 /* een telefoon die ligt */, px = tv ? 1920 : lang * (devicePixelRatio || 1), licht = ['film-klein.mp4', 'video/mp4'];
    const AV1 = 'video/mp4; codecs="av01.0.08M.10, mp4a.40.2"';
    if (innerHeight > innerWidth * 1.1) return [['film-staand.mp4', AV1], licht];
    return !zuinig && px > 1400 ? [['film-groot.mp4', AV1], licht] : [licht];
  }
  function teken() {
    lus = 0; if (!vak) return; const f = film.currentTime * 24, n = ZINNEN.findIndex(z => f >= z[0] && f < z[1]);
    if (n !== nr) { nr = n; if (n >= 0) { zin.textContent = ZINNEN[n][2]; zin.className = 'zin aan ' + (ZINNEN[n][3] || ''); } else zin.classList.remove('aan'); }
    lus = requestAnimationFrame(teken);
  }
  const speel = (geluid, opnieuw) => { film.muted = !geluid || !hulp.geluid; film.volume = Math.min(1, Math.max(0, hulp.volume ?? 1)); const p = film.play(); if (p && p.catch) p.then(() => { knop.hidden = true; vak?.classList.add('loopt'); if (!lus) teken(); }, () => { if (!vak) return; /* de browser wil eerst een tik: stil afspelen als niemand kijkt, anders een knop */ if (stil && geluid) speel(false); else if (stil) sluit(0); else { knop.hidden = false; vak.classList.remove('haalt'); if (!opnieuw) knop.focus({ preventScroll: true }); } }); };
  function sluit(uit) {
    if (!vak) return; const v = vak, f = film, k = klaar, o_ = hulp; vak = film = klaar = null; cancelAnimationFrame(lus); lus = 0; nr = -1; laatst = performance.now(); if (uit !== -1) merk(); isVol(); o_.einde?.();
    const weg = () => { f.pause(); f.removeAttribute('src'); f.replaceChildren(); f.load(); v.remove(); }; v.classList.add('weg'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) weg(); else { const g = f.volume, t0 = performance.now(), zak = setInterval(() => { const d = Math.min(1, (performance.now() - t0) / 450); f.volume = g * (1 - d); if (d === 1) { clearInterval(zak); weg(); } }, 40); }
    if (oudFocus?.isConnected) oudFocus.focus({ preventScroll: true }); oudFocus = null; k?.(uit);
  }
  // alle toetsen zijn nu van de film. Tab blijft werken, zodat je de knoppen kunt bereiken
  function toets(e) { if (!vak || e.key === 'Tab') return; e.stopImmediatePropagation(); if (e.repeat) return e.preventDefault(); if ((e.key === 'Enter' || e.key === ' ') && !stil && !knop.hidden && document.activeElement === knop) return; e.preventDefault(); if (stil || /^(Escape|Enter| |Backspace|BrowserBack|GoBack|XF86Back)$/.test(e.key)) sluit(0); }
  /* o.stil: het beginscherm stond stil. Dan stopt de film bij de eerste beweging. o.geluid en o.volume komen van Instellingen. o.vol wordt één keer aangeroepen zodra de film helemaal kan spelen, zodat het ophalen van de andere beelden hem niet laat haperen */
  function toon(o = {}) {
    if (vak) return Promise.resolve(0); hulp = o; vol = o.vol || null; stil = !!o.stil; oudFocus = document.activeElement; vak = document.createElement('div'); vak.id = 'introfilm'; vak.setAttribute('role', 'dialog'); vak.setAttribute('aria-modal', 'true'); vak.setAttribute('aria-label', 'Introfilm'); vak.className = 'haalt'; hulp.begin?.();
    vak.innerHTML = `<div class="doek"><video playsinline preload="auto" poster="${MAP}poster.webp" disablepictureinpicture></video><p class="zin"></p><p class="haal" aria-hidden="true">Film laden</p></div><button class="speel" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4v16l13-8z"/></svg>Start de film</button><button class="over">${stil ? 'Terug' : 'Overslaan'}</button>`;
    [film, zin, knop] = ['video', '.zin', '.speel'].map(s => vak.querySelector(s)); for (const [n, soort] of bronnen()) { const s = document.createElement('source'); s.src = MAP + n; s.type = soort; film.append(s); } film.lastElementChild.addEventListener('error', () => sluit(-1)); film.addEventListener('error', () => sluit(-1)); for (const s of ['waiting', 'stalled', 'playing', 'canplay']) film.addEventListener(s, () => vak?.classList.toggle('haalt', s === 'waiting' || s === 'stalled' && film.readyState < 3)); film.addEventListener('ended', () => sluit(1)); film.addEventListener('canplaythrough', isVol, { once: true });
    knop.onclick = () => speel(true, 1); vak.querySelector('.over').onclick = () => sluit(0); if (stil) { const x0 = {}; vak.addEventListener('pointerdown', e => { e.preventDefault(); sluit(0); }); vak.addEventListener('pointermove', e => { if (x0.x == null) { x0.x = e.clientX; x0.y = e.clientY; } else if (Math.hypot(e.clientX - x0.x, e.clientY - x0.y) > 14) sluit(0); }); }
    document.body.append(vak); speel(true); return new Promise(k => { klaar = k; });
  }
  addEventListener('keydown', toets, true); // meteen bij het laden, zodat de film voorgaat op Instellingen en het spel
  // staat het beginscherm een minuut stil, dan begint de film vanzelf. Eén keer, tot iemand weer iets doet
  const leeft = () => { laatst = performance.now(); };
  function wacht(mag, o) { if (klok) return; for (const s of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(s, leeft, { passive: true, capture: true }); document.addEventListener('visibilitychange', leeft); klok = setInterval(() => { if (vak || document.hidden || performance.now() - laatst < STIL * 1000 || matchMedia('(prefers-reduced-motion:reduce)').matches || !mag()) return; laatst = Infinity; toon({ ...o(), stil: 1 }).then(() => { laatst = performance.now() + 4 * 60000; }); }, 1000); }
  const druk = () => { if (vak) knop.hidden ? sluit(0) : speel(true, 1); };
  // vanzelf beginnen mag niet bij databesparing, traag internet of 'minder beweging' op het apparaat. De knop Film werkt dan nog wel
  const mag = () => { const c = navigator.connection; return !gezien() && !c?.saveData && !/2g|3g/.test(c?.effectiveType || '') && !matchMedia('(prefers-reduced-motion:reduce)').matches; };
  return { toon, wacht, sluit, druk, get mag() { return mag(); }, get gezien() { return gezien(); }, get aan() { return !!vak; }, _test: { ZINNEN, get film() { return film; }, set laatst(v) { laatst = v; } } };
})();
