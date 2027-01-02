/* Het introfilmpje. Wens van Jeroen, 1-1-2027: "Voor mensen die het spel voor de eerste keer openen een spannend introfilmpje met actiebeelden van de race, en met artwork en bronnen (banen, krantartikelen etc.) die zijn gebruikt om het spel te maken."
   Het speelt vanzelf zolang er nog geen kennel is en je het niet eerder zag, en als het beginscherm een minuut stilstaat. Overslaan kan altijd. Terugkijken kan met de knop Film op het beginscherm.
   In img/introfilm zit de film zonder letters. De zinnen staan er als gewone tekst bij, zodat je ze ook op een telefoon kunt lezen. Hoe de film gemaakt is staat in introfilm/LEESMIJ.md, buiten het spel.
   Het uitlegfilmpje speelt hier ook. Wens van Jeroen, dezelfde dag: "Maak ook een kort gameplay filmpje met o.a. actiebeelden van het rennen om uit te leggen hoe je het spel speelt". Daar loopt onder het beeld een strook mee met de zin, vijf hoofdstukken en een pauzeknop. De zinnen noemen de knoppen van het apparaat waarop je kijkt. Gemaakt met uitlegfilm/LEESMIJ.md. */
const Introfilm = (() => {
  const SLEUTEL = 'red-palulu-introfilm', STIL = 60; // seconden niets doen op het beginscherm
  // van en tot in beelden van 1/24 seconde, de zin, en het soort: jaar = groot, baan = naam van de renbaan
  const ZINNEN = [[18, 55, '1987', 'jaar'], [84, 139, 'Het begon met één hond.'], [146, 199, 'Ruim 25 rennen uit oude kranten.'], [208, 258, 'Twee keer per sprong los van de grond.'], [264, 312, 'Dertien banen, van boven nagemeten.'], [322, 350, 'Zes dekjes.'], [380, 412, 'Eén haas.'], [418, 439, '350 meter.'], [504, 538, 'Geldrop', 'baan'], [562, 579, 'Rotterdam', 'baan'], [583, 604, 'Breda', 'baan'], [622, 649, 'Son en Breugel', 'baan'], [685, 738, 'Meer dan 60 kilometer per uur.'], [984, 1038, 'Oude Pekela, zondag 21 mei 1989', 'baan'], [1050, 1090, 'En die middag wint ze de wedstrijd.'], [1102, 1158, 'Lotje weet het nog.'], [1278, 1341, 'Nu jij.']];
  // het uitlegfilmpje: beelden van 1/30 seconde. De zin voor pc, telefoon en tv; staat er maar één, dan geldt die overal
  const K = t => `<kbd>${t}</kbd>`, pijl = d => `<kbd><svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M2 2v8l8-4z" transform="rotate(${d} 6 6)"/></svg></kbd>`;
  const UITLEG = [
    [4, 67, 'Beelden uit het spel, geen echte uitslagen.'],
    [83, 220, 'Thuis kies je een training voor je hond.'],
    [228, 308, `Je doet zelf mee. ${K('Spatie')} is springen.`, 'Je doet zelf mee. Tik op Spring voor de tak.', `Je doet zelf mee. ${K('OK')} is springen.`],
    [318, 398, 'Meer honden? Op het weekbord regel je alles tegelijk.'],
    [413, 474, 'Op zaterdag oefen je met de club.'],
    [482, 562, `Nu rijd jij de haas. Houd ${K('Spatie')} vast voor gas.`, 'Nu rijd jij de haas. Houd de ronde knop vast voor gas.', `Nu rijd jij de haas. Houd ${K('OK')} vast voor gas.`],
    [578, 656, 'Elke renbaan heeft zijn eigen omgeving.'],
    [662, 746, 'Op de wedstrijddag krijg je een opdracht.'],
    [752, 821, 'Laat je hond eerst warm lopen.'],
    [827, 951, 'Dan wordt er geloot, en gaan de honden het hok in.'],
    [968, 1121, 'Je hond rent zelf. Jij helpt op het goede moment.'],
    [1127, 1226, `Kies hoe je kijkt met ${K('C')}.`, 'Kies hoe je kijkt: onder de drie puntjes.', `Kies hoe je kijkt met ${pijl(90)}.`],
    [1232, 1331, `Hond in de weg? Stap opzij met ${K('A')} of ${K('D')}.`, `Hond in de weg? Stap opzij met ${pijl(180)} of ${pijl(0)}.`],
    [1337, 1406, 'Drie knoppen. Je kiest er één per wedstrijddag.'],
    [1412, 1481, `Cruise, met ${K('Spatie')}: adem sparen voor het slot.`, 'Tik op Cruise: adem sparen voor het slot.', `Cruise, met ${K('OK')}: adem sparen voor het slot.`],
    [1487, 1586, `Of Versnelling: harder, tot de adem op is. Houd ${K('Spatie')} even vast.`, 'Of tik op Versnelling: harder, tot de adem op is.', `Of Versnelling, met ${pijl(-90)} en ${K('OK')}: harder, tot de adem op is.`],
    [1592, 1747, `Of wacht op de Eindboost, met ${K('Spatie')}. Die duurt tot de finish.`, 'Of wacht op de Eindboost. Die duurt tot de finish.', `Of wacht op de Eindboost, met ${K('OK')}. Die duurt tot de finish.`],
    [1757, 1841, 'De eerste twee gaan door naar de halve finale.'],
    [1847, 1941, 'Win je de finale, dan is de beker voor jou.'],
    [1958, 2081, 'Genoeg gespaard? Kies een dekreu en plan een nest.'],
    [2087, 2156, 'En fok je eigen kampioen.'],
    [2168, 9999, 'Meer weten? Alles staat in de handleiding.'] // deze blijft staan als de film uit is
  ];
  const DELEN = [[67, 'Thuis', 'groen'], [397, 'Clubzaterdag', 'blauw'], [562, 'Renbaan', 'rood'], [952, 'De ren', 'rood'], [1942, 'Fokken', 'groen']];
  const FILMS = { intro: { map: 'img/introfilm/', fps: 24, naam: 'Introfilm', zinnen: ZINNEN }, uitleg: { map: 'img/uitlegfilm/', fps: 30, naam: 'Zo speel je Red Palulu', zinnen: UITLEG, delen: DELEN } };
  const opTv = () => 'tv' in document.documentElement.dataset, soort = () => opTv() ? 2 : matchMedia('(pointer:fine)').matches ? 0 : 1;
  let F = FILMS.intro, staand = false, vak = null, film = null, zin = null, knop = null, klaar = null, nr = -1, lus = 0, stil = false, laatst = performance.now(), klok = 0, oudFocus = null, hulp = {}, vol = null;
  const isVol = () => { const f = vol; vol = null; f?.(); }; // de film is binnen (of dicht): nu mag het spel de rest ophalen
  const gezien = () => { try { return !!localStorage.getItem(SLEUTEL); } catch (e) { return true; } }, merk = () => { try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* dan de volgende keer nog eens */ } };
  /* Een telefoon die ligt (Jeroen, 1-1-2027: "kan je de intro video ook voor mobiel op de liggende stand resizen"): het beeld vult het scherm (css/introfilm.css), de adresbalk gaat weg als de browser dat toestaat,
     en speelt het apparaat AV1 met een eigen videochip af, dan krijgt het de scherpste film. Zonder zo'n chip kost dat te veel accu en blijft het de lichte */
  let chip = false; try { navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.08M.10"', width: 1920, height: 1080, bitrate: 3e6, framerate: 30 } }).then(q => { chip = q.supported && q.smooth && q.powerEfficient; }, () => {}); } catch (e) { /* dan de lichte film */ }
  const rechtop = () => innerHeight > innerWidth * 1.1, ligt = () => matchMedia('(max-height:520px) and (orientation:landscape) and (pointer:coarse)').matches;
  let volZelf = false; const heel = aan => { const d = document; if (aan) { if (volZelf || opTv() || d.fullscreenElement || !d.fullscreenEnabled || !ligt() || !navigator.userActivation?.isActive) return; volZelf = true; d.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { volZelf = false; }); } else if (volZelf) { volZelf = false; if (d.fullscreenElement) d.exitFullscreen().catch(() => {}); } };
  // welke film: rechtop op een telefoon een eigen uitsnede, op een groot scherm de scherpste die het apparaat aankan, anders de lichte
  function bronnen() {
    const lang = Math.max(innerWidth, innerHeight), tv = opTv(), zuinig = navigator.connection?.saveData || !tv && lang < 1000 /* een telefoon die ligt */ && !chip, px = tv ? 1920 : lang * (devicePixelRatio || 1), licht = ['film-klein.mp4', 'video/mp4'];
    const AV1 = 'video/mp4; codecs="av01.0.08M.10, mp4a.40.2"';
    if (staand) return F === FILMS.uitleg ? [['film-staand.mp4', AV1], ['film-staand-klein.mp4', 'video/mp4']] : [['film-staand.mp4', AV1], licht];
    return !zuinig && px > 1400 ? [['film-groot.mp4', AV1], licht] : [licht];
  }
  /* haal de film op die bij dit scherm past. Draai je de telefoon onder het kijken, dan gaat de andere uitsnede verder op hetzelfde moment: alle films lopen gelijk */
  const posterVan = () => `${F.map}poster${F.delen && staand ? '-staand' : ''}.webp`;
  function haalOp(t) {
    film.querySelectorAll('source').forEach(s => s.remove()); for (const [n, soort] of bronnen()) { const s = document.createElement('source'); s.src = F.map + n; s.type = soort; film.append(s); } film.lastElementChild.addEventListener('error', () => sluit(-1));
    if (t === undefined) return; const f = film; f.addEventListener('loadedmetadata', () => { f.currentTime = Math.min(t, f.duration || t); }, { once: true }); f.load();
  }
  function draai() { if (!vak || opTv() || rechtop() === staand) return; const t = film.currentTime, liep = !film.paused; staand = !staand; vak.classList.toggle('staand', staand); film.poster = posterVan(); haalOp(t); if (liep) { vak.classList.add('haalt'); speel(!film.muted, 1); } }
  addEventListener('resize', draai);
  function teken() {
    lus = 0; if (!vak) return; const f = film.currentTime * F.fps, n = F.zinnen.findIndex(z => f >= z[0] && f < z[1]);
    if (n !== nr) { nr = n; const z = F.zinnen[n]; if (!z) zin.classList.remove('aan'); else if (F.delen) { zin.innerHTML = z[2 + soort()] || z[2]; zin.className = 'zin aan'; } else { zin.textContent = z[2]; zin.className = 'zin aan ' + (z[3] || ''); } }
    if (F.delen) balk(f);
    lus = requestAnimationFrame(teken);
  }
  /* de strook onder het uitlegfilmpje: welk hoofdstuk loopt er, en hoe ver is het */
  const deelNu = f => F.delen.findLastIndex(d => f >= d[0]);
  function balk(f) { const n = deelNu(f); vak.querySelectorAll('.delen button').forEach((b, i) => { const a = F.delen[i][0], z = F.delen[i + 1]?.[0] ?? F.tot; b.style.setProperty('--deel', Math.min(1, Math.max(0, (f - a) / (z - a))).toFixed(3)); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  function naar(i) { if (!vak || !F.delen) return; i = Math.min(F.delen.length - 1, Math.max(0, i)); vak.classList.remove('uit'); film.currentTime = F.delen[i][0] / F.fps + .01; if (film.paused) speel(true, 1); else if (!lus) teken(); }
  function pauze() { if (!vak) return; if (vak.classList.contains('uit')) return naar(0); if (!knop.hidden || film.paused) speel(true, 1); else film.pause(); }
  const speel = (geluid, opnieuw) => { film.muted = !geluid || !hulp.geluid; film.volume = Math.min(1, Math.max(0, hulp.volume ?? 1)); const p = film.play(); if (p && p.catch) p.then(() => { knop.hidden = true; vak?.classList.add('loopt'); if (!lus) teken(); }, () => { if (!vak) return; /* de browser wil eerst een tik: stil afspelen als niemand kijkt, anders een knop */ if (stil && geluid) speel(false); else if (stil) sluit(0); else { knop.hidden = false; vak.classList.remove('haalt'); if (!opnieuw) knop.focus({ preventScroll: true }); } }); };
  function sluit(uit) {
    if (!vak) return; const v = vak, f = film, k = klaar, o_ = hulp; vak = film = klaar = null; heel(false); cancelAnimationFrame(lus); lus = 0; nr = -1; laatst = performance.now(); if (uit !== -1 && F === FILMS.intro) merk(); isVol(); o_.einde?.();
    const weg = () => { f.pause(); f.removeAttribute('src'); f.replaceChildren(); f.load(); v.remove(); }; v.classList.add('weg'); if (matchMedia('(prefers-reduced-motion:reduce)').matches) weg(); else { const g = f.volume, t0 = performance.now(), zak = setInterval(() => { const d = Math.min(1, (performance.now() - t0) / 450); f.volume = g * (1 - d); if (d === 1) { clearInterval(zak); weg(); } }, 40); }
    if (oudFocus?.isConnected) oudFocus.focus({ preventScroll: true }); oudFocus = null; k?.(uit);
  }
  // alle toetsen zijn nu van de film. Tab blijft werken, zodat je de knoppen kunt bereiken
  function toets(e) { if (!vak || e.key === 'Tab') return; e.stopImmediatePropagation(); if (e.repeat) return e.preventDefault(); if (F.delen) return stuur(e); if ((e.key === 'Enter' || e.key === ' ') && !stil && !knop.hidden && document.activeElement === knop) return; e.preventDefault(); if (stil || /^(Escape|Enter| |Backspace|BrowserBack|GoBack|XF86Back)$/.test(e.key)) sluit(0); }
  /* het uitlegfilmpje: spatie of OK is pauze, links en rechts is vorig en volgend hoofdstuk, Esc of Terug sluit. Staat er een knop onder de cursor, dan drukt Enter of spatie die knop in */
  function stuur(e) { const opKnop = vak.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON'; if (/^(Enter| )$/.test(e.key) && opKnop && !opTv()) return; e.preventDefault(); if (/^(Escape|Backspace|BrowserBack|GoBack|XF86Back)$/.test(e.key)) sluit(0); else if (/^(Enter| |k|K)$/.test(e.key)) { if (opTv() && vak.classList.contains('uit')) sluit(1); else pauze(); } else if (/^Arrow(Left|Right)$/.test(e.key)) sprong(e.key === 'ArrowRight' ? 1 : -1); }
  // een hoofdstuk verder of terug. Terug gaat eerst naar het begin van het hoofdstuk dat loopt
  function sprong(d) { if (!vak || !F.delen) return; const f = film.currentTime * F.fps, n = Math.max(0, deelNu(f)); naar(d > 0 ? n + 1 : f - F.delen[n][0] > 45 ? n : n - 1); }
  /* o.stil: het beginscherm stond stil. Dan stopt de film bij de eerste beweging. o.geluid en o.volume komen van Instellingen. o.vol wordt één keer aangeroepen zodra de film helemaal kan spelen, zodat het ophalen van de andere beelden hem niet laat haperen */
  function toon(o = {}) {
    if (vak) return Promise.resolve(0); F = FILMS[o.film] || FILMS.intro; staand = rechtop(); hulp = o; vol = o.vol || null; stil = !!o.stil; oudFocus = document.activeElement; vak = document.createElement('div'); vak.id = 'introfilm'; vak.setAttribute('role', 'dialog'); vak.setAttribute('aria-modal', 'true'); vak.setAttribute('aria-label', F.naam); vak.className = `haalt${F.delen ? ' uitleg' : ''}${staand ? ' staand' : ''}`; hulp.begin?.();
    const beeld = `<div class="doek"><video playsinline preload="auto" poster="${posterVan()}" disablepictureinpicture></video>`, haal = '<p class="haal" aria-hidden="true">Film laden</p></div>';
    if (F.delen) vak.innerHTML = `${beeld}${haal}<button class="speel" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4v16l13-8z"/></svg>Start de film</button><div class="strook"><div class="delen" role="group" aria-label="Hoofdstukken">${F.delen.map((d, i) => `<button data-deel="${i}" class="${d[2]}">${d[1]}</button>`).join('')}</div><p class="zin"></p><div class="doe"><button class="pauze" aria-label="Pauze"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/><path class="s" fill="currentColor" d="M7 4v16l13-8z"/><path class="o" fill="none" stroke="currentColor" stroke-width="2.6" d="M5 12a7 7 0 1 0 2.2-5.1M7.6 2.6v4.6h4.6"/></svg></button><button class="over">Sluiten${soort() ? '' : ' <kbd>Esc</kbd>'}</button></div></div>`;
    else vak.innerHTML = `${beeld}<p class="zin"></p>${haal}<button class="speel" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4v16l13-8z"/></svg>Start de film</button><button class="over">${stil ? 'Terug' : 'Overslaan'}</button>`;
    [film, zin, knop] = ['video', '.zin', '.speel'].map(s => vak.querySelector(s)); haalOp(); film.addEventListener('error', () => sluit(-1)); for (const s of ['waiting', 'stalled', 'playing', 'canplay']) film.addEventListener(s, () => vak?.classList.toggle('haalt', s === 'waiting' || s === 'stalled' && film.readyState < 3)); film.addEventListener('ended', () => { if (!F.delen) return sluit(1); vak?.classList.add('uit'); vak?.querySelector('.over').replaceChildren('Klaar'); }); film.addEventListener('canplaythrough', isVol, { once: true });
    knop.onclick = () => speel(true, 1); vak.querySelector('.over').onclick = () => sluit(0); if (stil) { const x0 = {}; vak.addEventListener('pointerdown', e => { e.preventDefault(); sluit(0); }); vak.addEventListener('pointermove', e => { if (x0.x == null) { x0.x = e.clientX; x0.y = e.clientY; } else if (Math.hypot(e.clientX - x0.x, e.clientY - x0.y) > 14) sluit(0); }); }
    if (F.delen) { F.tot = 1905; const p = vak.querySelector('.pauze'), b = () => { if (vak) { vak.classList.toggle('staat', film.paused); p.setAttribute('aria-label', vak.classList.contains('uit') ? 'Nog een keer' : film.paused ? 'Verder' : 'Pauze'); } }; for (const s of ['play', 'pause', 'ended']) film.addEventListener(s, b); film.addEventListener('loadedmetadata', () => { F.tot = film.duration * F.fps; }); film.addEventListener('seeked', () => { if (film.paused && !lus) { nr = -2; teken(); } }); film.onclick = p.onclick = pauze; vak.querySelectorAll('[data-deel]').forEach(k => { k.onclick = () => naar(+k.dataset.deel); }); }
    document.body.append(vak); if (!stil) heel(true); speel(true); return new Promise(k => { klaar = k; });
  }
  addEventListener('keydown', toets, true); // meteen bij het laden, zodat de film voorgaat op Instellingen en het spel
  // staat het beginscherm een minuut stil, dan begint de film vanzelf. Eén keer, tot iemand weer iets doet
  const leeft = () => { laatst = performance.now(); };
  function wacht(mag, o) { if (klok) return; for (const s of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(s, leeft, { passive: true, capture: true }); document.addEventListener('visibilitychange', leeft); klok = setInterval(() => { if (vak || document.hidden || performance.now() - laatst < STIL * 1000 || matchMedia('(prefers-reduced-motion:reduce)').matches || !mag()) return; laatst = Infinity; toon({ ...o(), stil: 1 }).then(() => { laatst = performance.now() + 4 * 60000; }); }, 1000); }
  const druk = () => { if (vak) F.delen ? vak.classList.contains('uit') ? sluit(1) : pauze() : knop.hidden ? sluit(0) : speel(true, 1); };
  // vanzelf beginnen mag niet bij databesparing, traag internet of 'minder beweging' op het apparaat. De knop Film werkt dan nog wel
  const mag = () => { const c = navigator.connection; return !gezien() && !c?.saveData && !/2g|3g/.test(c?.effectiveType || '') && !matchMedia('(prefers-reduced-motion:reduce)').matches; };
  return { toon, wacht, sluit, druk, sprong, get mag() { return mag(); }, get gezien() { return gezien(); }, get aan() { return !!vak; },
    // heeft de film de lijn nog nodig? Dan wacht de rest van het spel met binnenkomen (js/later.js), anders hapert hij op een trage telefoon. Genoeg is 15 seconden vooruit, of de browser die zelf stopt met ophalen
    get honger() { const f = film; if (!vak || !f || f.ended || f.error || f.networkState === 1) return false; const t = f.currentTime, b = f.buffered; let e = 0; for (let i = 0; i < b.length; i++) if (b.start(i) <= t + .3) e = Math.max(e, b.end(i)); return e < Math.min((f.duration || 60) - .5, t + 15); }, _test: { ZINNEN, UITLEG, DELEN, get film() { return film; }, get chip() { return chip; }, set chip(v) { chip = v; }, set laatst(v) { laatst = v; } } };
})();
