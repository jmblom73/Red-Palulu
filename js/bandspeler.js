/* De videoband afspelen (werklijst van Jeroen, 1-1-2027, punt 11): een oude televisie met een videorecorder eronder. Eerst de titel, dan je drie mooiste rennen van het jaar, ieder ongeveer tien seconden, en de aftiteling.
   De rennen komen uit js/jaarband.js en zijn echt gelopen in het spel van de speler; het spel tekent ze opnieuw, in een vak op het scherm (Toneel.venster).
   Alles wat je op het scherm ziet, komt van dezelfde band (Jeroen, 1-1-2027: "de hele video moet een vhs kwaliteit hebben, niet alleen de gedeeltes met rennen"). De pagina zet de letters op hun plek, onzichtbaar en te lezen voor een schermlezer. Hier gaan ze op een doek, en Toneel.blad stuurt dat door hetzelfde videobeeld als de ren.
   Patrick van de club filmt met de camera van oom Piet, en op diens banden. Ergens onderweg zie je dus nog een stukje van wat er eerst op stond. Oom Piet, tante Corrie en hun bruiloft zijn verzonnen.
   Dit bestand wordt pas opgehaald als je een band opent (haalMee in js/scherm.js) */
const Bandspeler = (() => {
  const $ = i => document.getElementById(i), el = s => $('uitslag').querySelector(s), NR = ['', 'eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'], MUZIEK = ['voor-de-start', 'club', 'menu', 'fanfare', 'thuis'];
  /* per jaar: wat er nog van de oude opname te zien is (b: het beeld, k: de titel, x: de regel eronder, s: een stijl), en de laatste regel van de aftiteling. Samen vormen die tien jaar lang één verhaal */
  const JAAR = {
    1987: { b: 'eig-nazit', k: 'BRUILOFT PIET & CORRIE', x: '14 mei 1983, deel 1', slot: 'Op deze band stond de bruiloft van oom Piet. Nu niet meer.' },
    1988: { k: '', x: 'Hier zat het dopje er nog op.', slot: 'Oom Piet vroeg met kerst naar zijn bruiloft. Toen hebben we de honden maar laten zien.' },
    1989: { b: 'weide', s: 'scheef', k: '', x: 'Camera vergeten uit te zetten. Dit duurt nog veertig minuten.', slot: 'Tante Corrie heeft dit jaar ook gekeken. Zij vond de honden beter.' },
    1990: { b: 'kantine', k: 'BRUILOFT PIET & CORRIE', x: 'Deel 2, de polonaise', slot: 'Er bleek nog een tweede band van de bruiloft te zijn. Nu niet meer.' },
    1991: { s: 'balken', k: 'TEST', x: 'Oom Piet, is hij aan? Oom Piet?', slot: 'Oom Piet gaf ons dit jaar zelf een lege band. Er stond op: alsjeblieft.' },
    1992: { b: 'kachel', k: '', x: 'Hier viel Patrick in slaap. De honden lagen er al.', slot: 'Patrick kreeg een statief voor zijn verjaardag. Het zit nog in de doos.' },
    1993: { b: 'kantine', s: 'om', k: 'CAMERA: OOM PIET', x: 'Zo zit het knopje boven, zegt hij.', slot: 'Oom Piet filmde één dag mee. Sindsdien hangt er een briefje aan de camera: deze kant boven.' },
    1994: { b: 'haas', k: 'OP VERZOEK VAN OME COR', x: 'Zeventien minuten haas.', slot: 'Ome Cor heeft een kopie gevraagd. De honden mochten eraf.' },
    1995: { b: 'parkeerplaats', k: '', x: 'Patrick zoekt zijn auto. Hij was met de bus.', slot: 'Oom Piet en tante Corrie waren twaalf en een half jaar getrouwd. Patrick mocht niet filmen.' },
    1996: { b: 'eig-nazit', k: 'BRUILOFT PIET & CORRIE', x: 'Kopie, van oom Piet. Afblijven.', slot: 'Achter de video lag al die jaren een kopie van de bruiloft. Oom Piet wist dat. Hij vond het zo wel rustig.' }
  };
  let G = null, Q = null, beurt = 0, over = null, muz = null, wiebel = 0, hard = 1, doel = 1;
  const J = () => JAAR[1987 + (Q.j - 1987) % 10] /* na 1996 begint de stapel banden opnieuw */, esc = s => G.esc(s);

  /* ---------- geluid: een nummer uit het spel, dat op de oude band een beetje zweeft, en het geruis tussen twee opnamen ---------- */
  function muziekAan() {
    muziekUit(); const s = G.muziek(); if (!s) return; const a = muz = new Audio(`audio/muziek-${MUZIEK[Q.j % MUZIEK.length]}.mp3`); a.loop = true; a.preservesPitch = a.webkitPreservesPitch = a.mozPreservesPitch = false; a.volume = 0; hard = 0; doel = 1; let t = 0;
    wiebel = setInterval(() => { if (document.hidden) { if (!a.paused) a.pause(); return; } if (a.paused && doel) a.play()?.catch(() => {}); t += .12; hard += Math.max(-.05, Math.min(.05, doel - hard)); a.volume = Math.min(1, Math.max(0, hard * hard * G.muziek())); a.playbackRate = .984 + .009 * Math.sin(t * 1.1) + .004 * Math.sin(t * 3.7); if (!doel && hard < .01) muziekUit(); }, 120); a.play()?.catch(() => {});
  }
  function muziekUit() { clearInterval(wiebel); if (muz) { muz.pause(); muz.removeAttribute('src'); } muz = null; }
  const SIS = (() => { let u = ''; return () => { if (!u) { const n = 7000, b = new Uint8Array(44 + n), d = new DataView(b.buffer), z = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); z(0, 'RIFF'); d.setUint32(4, 36 + n, true); z(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 16000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); z(36, 'data'); d.setUint32(40, n, true); for (let i = 0; i < n; i++) b[44 + i] = 128 + (Math.random() - .5) * 150 * Math.min(1, i / 300) * (1 - i / n); let s = ''; for (const c of b) s += String.fromCharCode(c); u = 'data:audio/wav;base64,' + btoa(s); } return u; }; })();
  const sis = () => { const v = G.geluid() * .14; if (v > 0) { const a = new Audio(SIS()); a.volume = Math.min(1, v); a.play()?.catch(() => {}); } };

  /* ---------- het toestel ---------- */
  const TAND = [0, 1, 2, 3, 4, 5].map(i => `<rect x="-1.3" y="-8" width="2.600" height="5" transform="rotate(${i * 60})"/>`).join('');
  function bouw() {
    const u = $('uitslag'); u.hidden = false; u.className = 'jb'; u.scrollTop = 0;
    u.innerHTML = `<div class="jb-toestel geenwrd" role="group" aria-label="De videoband van ${Q.j}"><div class="jb-tv"><div class="jb-scherm" id="jbscherm"><div class="jb-kaart"></div><p class="jb-hoek" aria-hidden="true">PLAY <i>▶</i></p><div class="jb-onder" role="status"></div><p class="jb-stempel" aria-hidden="true"></p><i class="jb-uit" aria-hidden="true"></i><i class="jb-glas" aria-hidden="true"></i></div><div class="jb-plint" aria-hidden="true"><b>KENNELUX</b><i></i><i></i><em></em></div></div>
      <div class="jb-video"><div class="jb-gleuf" aria-hidden="true">${Jaarband.rug(Q.j)}</div><div class="jb-rij"><span class="jb-klok" aria-hidden="true">0:00</span><button id="jb-door" data-doe="jb" data-w="door"><i aria-hidden="true">▶▶</i> Doorspoelen</button><button id="jb-stop" data-doe="jb" data-w="stop" data-terug><i aria-hidden="true">■</i> Stop</button></div></div></div>`;
    document.documentElement.classList.add('jb-aan'); maat(); $('jb-door').focus({ preventScroll: true });
  }
  // het 3D-beeld komt precies achter het gat van de televisie
  function maat() { const s = $('jbscherm'); if (!s) return; const r = s.getBoundingClientRect(); s.style.setProperty('--b', `${r.width / 100}px`); Toneel.venster({ x: r.left, y: r.top, w: r.width, h: r.height }); }
  const opMaat = () => { if ($('jbscherm')) requestAnimationFrame(maat); };

  /* ---------- het beeld op de band: een plaat (het blauw van de recorder, een titel, de oude opname) of de ren, met letters erover ---------- */
  const BR = 768, HO = 576, doek = () => Object.assign(document.createElement('canvas'), { width: BR, height: HO }), KLEUR = ['#04133f#0e5fb5#43d6d1', '#0b3b1e#2f8a3e#e7d44a', '#3b0f6e#c21d6b#ff8a2b', '#14145a#5b36c9#f06fc0', '#4a0c0c#c4361a#ffc53a'].map(s => s.match(/#\w+/g)), TESTBEELD = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
  let B = null, rol = 0; // B: wat er nu op de band staat, zie leg() van Band in js/film.js. rol: sinds wanneer de aftiteling loopt
  const nieuwB = () => ({ plaat: doek(), tekst: doek(), np: 0, nt: 0, dicht: 1, letters: 0, v: [0, 1, 0, 1], m: [1, 0, 0, 0, 1, 0, 0, 0, 1], donker: 0, slijt: 0, hand: 0, zoom: 1 });
  const FOTO = {}, foto = n => FOTO[n] ||= new Promise(ja => { const i = new Image(); i.onload = () => ja(i); i.onerror = () => ja(null); i.src = `img/gemini/${n}.webp`; });
  // de achtergrond van een kaart
  async function plaat(soort, n) {
    const is = s => soort.split(' ').includes(s), b = B, c = b.plaat, g = c.getContext('2d'), vul = k => { g.fillStyle = k; g.fillRect(0, 0, BR, HO); }; vul(is('blauw') ? '#1726c4' : is('ren') ? '#0c0c12' : '#09090c');
    if (is('titel')) { // een kleurverloop met een raster, zoals uit een titelmachine
      const k = KLEUR[Q.j % 5], v = g.createLinearGradient(246, -90, 522, 666); k.forEach((x, i) => v.addColorStop([0, .55, 1][i], x)); vul(v); g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i <= BR; i += 48) { g.fillRect(i - 1.5, 0, 3, HO); g.fillRect(0, i - 1.5, BR, 3); }
    } else if (is('balken')) { TESTBEELD.forEach((k, i) => { g.fillStyle = k; g.fillRect(Math.floor(i * BR / 7), 0, Math.ceil(BR / 7), HO * .76); }); }
    b.np++; if (!n) return; const im = await foto(n); if (!im || b !== B || B.soort !== soort) return;
    // de oude opname: de kleuren zijn verlopen, en wie filmde hield de camera soms scheef of op zijn kop
    const s = Math.max(BR / im.width, HO / im.height) * (is('scheef') ? 1.34 : 1.02); g.save(); g.translate(BR / 2, HO / 2); if (is('scheef')) g.rotate(-.23); if (is('om')) g.rotate(Math.PI); g.filter = 'saturate(1.5) contrast(.84) brightness(1.08) sepia(.16) hue-rotate(-7deg)'; g.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); g.restore(); b.np++;
  }
  /* de letters: waar en hoe groot ze op de pagina staan, zo komen ze op het doek, regel voor regel. rol: de aftiteling, die hoger is dan het scherm */
  function letters(l, hoog) {
    const s = $('jbscherm').getBoundingClientRect(), k = BR / s.width, top = hoog ? hoog.getBoundingClientRect().top : s.top, H = hoog ? Math.ceil(hoog.getBoundingClientRect().height * k) + 12 : HO, d = B.tekst; if (d.height !== H) d.height = H; const g = d.getContext('2d'), r = document.createRange(); let van = 1e9, tot = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BR, H); g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    for (const e of l) { const w = document.createTreeWalker(e, 4); for (let n; (n = w.nextNode());) {
      const regels = []; for (const m of n.data.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const q = r.getClientRects()[0]; if (!q || !q.width) continue; const z = regels.at(-1); if (z && Math.abs(z.y - q.top) < 2) { z.t += ' ' + m[0]; z.b = q.right - z.x; } else regels.push({ t: m[0], x: q.left, y: q.top, h: q.height, b: q.width }); } if (!regels.length) continue;
      const st = getComputedStyle(n.parentElement), fs = parseFloat(st.fontSize), font = p => `${st.fontStyle} ${st.fontWeight} ${p}px ${st.fontFamily}`, lijn = parseFloat(st.webkitTextStrokeWidth) || 0, schim = [...st.textShadow.matchAll(/(rgba?\([^)]+\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)].reverse(); let dekt = 1; for (let p = n.parentElement; p && p !== e; p = p.parentElement) dekt *= +getComputedStyle(p).opacity; g.font = font(fs); const M = g.measureText('Hg'), A = M.fontBoundingBoxAscent || fs * .8, D = M.fontBoundingBoxDescent || fs * .2;
      for (const q of regels) {
        const z = q.h / (A + D) * k, x = (q.x - s.left) * k, y = (q.y - top) * k + A * z + (hoog ? 6 : 0), t = st.textTransform === 'uppercase' ? q.t.toUpperCase() : q.t; van = Math.min(van, y - A * z - 8); tot = Math.max(tot, y + D * z + 8);
        if (t === '▶') { g.fillStyle = st.color; g.beginPath(); g.moveTo(x, y - fs * z * .62); g.lineTo(x + fs * z * .62, y - fs * z * .29); g.lineTo(x, y + fs * z * .04); g.fill(); continue; } // zelf getekend: sommige telefoons maken er een blauw plaatje van
        g.font = font(fs * z); g.globalAlpha = dekt; for (const c of schim) { g.fillStyle = g.strokeStyle = c[1]; g.filter = +c[4] ? `blur(${c[4] * z / 2}px)` : 'none'; if (lijn) { g.lineWidth = lijn * z; g.strokeText(t, x + c[2] * z, y + c[3] * z); } g.fillText(t, x + c[2] * z, y + c[3] * z); } g.filter = 'none';
        if (lijn) { g.lineWidth = lijn * z; g.strokeStyle = st.webkitTextStrokeColor; g.strokeText(t, x, y); } g.fillStyle = st.color; g.fillText(t, x, y);
      } } }
    B.nt++; B.letters = tot ? 1 : 0; B.v = hoog ? [1 - HO / H, HO / H, 0, 1] : [0, 1, 1 - tot / HO, 1 - van / HO]; B.hoog = H;
  }
  const overRen = () => letters([el('.jb-hoek'), el('.jb-stempel'), el('.jb-onder')].filter(Boolean));
  // wie filmt, filmt uit de hand. Een titel staat stil. De aftiteling loopt in zeventien tellen over het beeld
  function beweeg(t) {
    const s = t / 1000, h = G.rust() ? 0 : B.hand, n = (a, b) => Math.sin(s * a + b) * .6 + Math.sin(s * a * 2.3 + b * 3) * .4, z = B.hand ? .955 * (G.rust() ? 1 : B.zoom) : 1, a = h * n(.8, 4) * .0039, c = Math.cos(a) * z, q = Math.sin(a) * z;
    B.m = [c, -q * .75, .5 - c * .5 + q * .375 + h * n(1.1, 0) * .0055, q / .75, c, .5 - q / 1.5 - c * .5 + h * n(1.5, 2) * .006, 0, 0, 1]; if (B.trek) B.zoom = Math.max(.86, 1 - (t - B.trek) / 26000);
    if (rol) { const u = (t - rol) / 17000; B.v[0] = 1 - (-HO + u * (HO + B.hoog) + HO) / B.hoog; B.op = u >= 1; }
  }
  function lus(t) { if (!$('jbscherm') || !B) return; beweeg(t); requestAnimationFrame(lus); }
  // tussen twee opnamen: sneeuw, een beeld dat rolt, en gesis
  function ruis(ms = 420) { sis(); Toneel.las(ms); }
  const beeld = () => new Promise(r => { const t = performance.now(), k = () => !B || B.gezien === B.np + B.nt && !B.naad || performance.now() - t > 1500 ? r() : requestAnimationFrame(k); k(); }); // tot het nieuwe beeld er echt staat, zonder sneeuw

  /* ---------- wat er in beeld staat ---------- */
  // q: { foto: de oude opname, donker: de ren blijft erachter te zien, hand, slijt }
  function kaart(soort, html, q = {}) {
    const k = el('.jb-kaart'); k.className = `jb-kaart ${soort}`; k.innerHTML = html; k.hidden = false; for (const x of ['.jb-onder', '.jb-stempel', '.jb-hoek']) el(x).hidden = true; rol = 0;
    Object.assign(B, { soort, dicht: q.donker ? 0 : 1, donker: q.donker || 0, hand: q.hand || (q.donker ? 1 : 0), slijt: q.slijt || 0, zoom: 1, trek: q.foto && !G.rust() ? performance.now() : 0 }); if (B.dicht) plaat(soort, q.foto); letters([k], el('.rol')); if (el('.rol')) rol = performance.now();
  }
  function kaartWeg() { el('.jb-kaart').hidden = true; Object.assign(B, { soort: '', dicht: 0, donker: 0, hand: 1, slijt: 0, zoom: 1, trek: 0 }); rol = 0; overRen(); }
  const onder = x => { const o = el('.jb-onder'); if (!o) return; o.innerHTML = x; o.hidden = !x; overRen(); }, hoek = aan => { const o = el('.jb-hoek'); if (!o || o.hidden === !aan) return; o.hidden = !aan; overRen(); };
  const stempel = t => { el('.jb-stempel').hidden = false; el('.jb-stempel').textContent = new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/\./g, '').toUpperCase(); };
  const wat = q => `${esc(q.naam || 'Ren')}${q.kl && q.kl !== 'V' && !/klasse/i.test(q.naam) ? `, klasse ${esc(q.kl)}` : ''}`;
  // hoe het afliep, met één reden waarom deze ren op de band staat
  function afloop(q) {
    const w = Object.fromEntries((q.w || []).map(x => [x[0], x.slice(1)])), m = w.krap?.[0], r = [], l = m == null ? '' : m < .12 ? 'een neus' : m < .35 ? 'een kop' : 'een halve lengte', jouw = q.hond === "Hattrick's Insulotje" ? ' in jouw spel' : '';
    if (w.titel && q.plek === 1) r.push(esc(w.titel[0])); if (w.record) r.push('Een nieuw baanrecord'); if (w.zege) r.push(`De eerste zege${jouw}`); if (l && q.plek) r.push(q.plek === 1 ? `Met ${l} verschil` : `Op ${l} na ${NR[q.plek - 1]}`); if (w.van) r.push(`Halverwege nog ${NR[w.van[0]] || 'achteraan'}`); if (w.eerste && !w.zege) r.push(`De eerste ren${jouw}`); if (q.her) r.push('Deze bewaarde je zelf');
    return `<b>${esc(q.hond)}</b><span>${q.plek ? `${NR[q.plek][0].toUpperCase()}${NR[q.plek].slice(1)}${q.tijd ? ` in ${G.kom(q.tijd)} seconden` : ''}` : q.val ? 'Gevallen, en weer opgestaan' : q.her ? '' : 'Buiten de uitslag gehouden'}</span>${r.length ? `<em>${r.slice(0, 2).join('. ')}.</em>` : ''}`;
  }
  /* ---------- de film ---------- */
  // wachten, en doorspoelen kan altijd: over() maakt het wachten af
  const slaap = ms => new Promise(r => { let k = 0; const af = () => { clearTimeout(k); if (over === af) over = null; r(); }; k = setTimeout(af, ms); over = af; }), tel = () => new Promise(r => setTimeout(r, 30));
  let spoel = 0; const tot = async (f, tk) => { spoel = 0; over = () => { spoel = 1; }; while (tk === beurt && !spoel && !f()) await tel(); over = null; return spoel; };
  async function film() {
    const tk = ++beurt, weg = () => tk !== beurt, l = Q.l; el('.jb-video').classList.remove('klaar'); muziekAan(); doel = 1; G.hard(.8);
    kaart('blauw', `<b>VIDEO</b><small>${esc(Jaarband.etiket(Q.j)[1])}</small>`); Toneel.Geluid.sluiter?.(true); if (J().b) foto(J().b); await beeld(); el('.jb-uit')?.remove(); let volgend = haal(l[0]); await slaap(1500); if (weg()) return;
    ruis(600); kaart(`titel t${Q.j % 5}`, `<small>Kennel ${esc(G.S.kennel)}</small><b class="jaartal">${Q.j}</b><span>${l.length > 1 ? 'De mooiste rennen van het jaar' : 'De mooiste ren van het jaar'}</span><i>Camera: Patrick${Q.j === 1993 ? ' en oom Piet' : ''}</i>`); await slaap(3100); if (weg()) return;
    for (let n = 0; n < l.length; n++) {
      if (n === Math.max(1, l.length - 1)) { await flard(); if (weg()) return; }
      const K = await volgend; if (weg()) return; volgend = haal(l[n + 1]); if (K) await ren(l[n], K, n, tk); if (weg()) return;
    }
    if (l.length === 1) { await flard(); if (weg()) return; } await slot(tk);
  }
  const haal = async q => { if (!q) return null; try { return await Jaarband.haal(q); } catch (e) { console.warn(e); return null; } };
  // de oude opname is vaker afgespeeld en half gewist: die is meer versleten dan de rest
  async function flard() { const j = J(); ruis(700); kaart(`flard ${j.s || ''}${j.b ? '' : ' leeg'}`, `<div>${j.k ? `<b>${esc(j.k)}</b>` : ''}<span>${esc(j.x)}</span></div>`, { foto: j.b, hand: j.b ? 1.7 : 0, slijt: .8 }); doel = .25; await slaap(3400); doel = 1; }
  async function ren(q, K0, n, tk) {
    const weg = () => tk !== beurt; ruis(); kaart('ren', `<small>${n + 1}</small><b>${esc(q.bn)}</b><span>${Spel.datum(q.dag)}</span><span>${wat(q)}, ${+q.afstand} meter</span><i>${esc(q.hond)}</i>`); doel = .8;
    await new Promise(r => Later.dan(r)); await beeld(); if (weg()) return; const t0 = performance.now(), b = K0.band, F = Spel.BAND.indexOf('f'), eind = b.d.at(-1).map(r => r[F]).filter(f => f > 0), f = b.d.at(-1)[q.mij]?.[F] || Math.min(...eind), K = K0.herhaal();
    Jaarband.dag = q.dag; Toneel.laadt = true; Toneel.zetCam('regie'); Toneel.startKoers(K, q.mij, { vlug: true, tempo: 1, weg() {}, beeld() {}, klaar() {} }); maat();
    while (!weg() && !Toneel.gereed && performance.now() - t0 < 10000) await tel(); if (weg()) return; await slaap(Math.max(60, 2500 - (performance.now() - t0))); if (weg()) return;
    // eerst een stukje start, dan een sprong naar het laatste stuk: samen ongeveer tien seconden
    Toneel.laadt = false; K.wacht = Math.min(K.wacht, .9); ruis(); stempel(q.dag); el('.jb-hoek').hidden = false; kaartWeg(); setTimeout(() => { if (!weg()) hoek(false); }, 2700); doel = .55;
    if (!await tot(() => K.t >= 1.7, tk)) { // Patrick staat langs de reling en zoomt in op je hond. Vlak voor de finish staat hij bij de streep
      if (weg()) return; ruis(360); Toneel.zetCam('kant'); Toneel.kijker(true); Toneel.zoek(Math.max(1.7, f - 5)); await tel(); await tel(); await tot(() => K.t >= f - 1.35, tk); Toneel.kijker(false); Toneel.zetCam('regie'); if (weg()) return; if (!spoel) await tot(() => K.t >= f + .04, tk); if (weg()) return; }
    if (K.t < f) { ruis(300); Toneel.zoek(f + .05); await tel(); await tel(); if (weg()) return; } onder(afloop(q)); doel = 1; await tot(() => K.t >= f + 2.9 || K.op === 0, tk); if (!weg()) hoek(false);
  }
  // de aftiteling loopt over het laatste beeld
  function cijfers() {
    const l = G.S.honden.map(h => ({ h, u: (h.uitslagen || []).filter(u => new Date(u.t).getUTCFullYear() === Q.j) })).filter(q => q.u.length).map(q => ({ h: q.h, n: q.u.length, w: q.u.filter(u => u.p === 1 && !u.val).length })).sort((a, b) => b.w - a.w || b.n - a.n), ti = (G.S.bekers || []).filter(b => b.ti && b.p === 1 && new Date(b.t).getUTCFullYear() === Q.j).length;
    return { l, n: l.reduce((a, q) => a + q.n, 0), w: l.reduce((a, q) => a + q.w, 0), ti };
  }
  async function slot(tk) {
    const c = cijfers(), m = (n, e, x) => `${n} ${n === 1 ? e : x}`, een = c.l[0], rest = c.l.slice(1, 7).map(q => esc(q.h.naam)), R = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`; doel = 1;
    const kop = `<b class="jr">${Q.j}</b>${c.n ? `<p class="getal">${[m(c.n, 'ren', 'rennen'), c.w ? `${c.w} gewonnen` : 'niets gewonnen, wel gelachen', c.ti ? m(c.ti, 'titel', 'titels') : ''].filter(Boolean).join('<br>')}</p>` : ''}`, honden = `${een ? R('In de hoofdrol', esc(een.h.naam)) : ''}${rest.length ? R('Verder met', rest.join('<br>')) : ''}`, mensen = R('Haas', 'ome Cor') + R('Zandbak', 'Wim') + R('Koffie', 'tante Riet') + R('Camera', Q.j === 1993 ? 'Patrick en oom Piet' : 'Patrick') + R('Videoband', 'oom Piet, met dank'), eind = `<p class="gijn">${esc(J().slot)}</p><p>Graag terugspoelen.</p><small>De uitslagen komen uit jouw spel.</small>`, N = { donker: .74 };
    // met rustig beeld loopt er niets: dan staan er vier bladzijden na elkaar
    if (G.rust()) for (const x of [kop, honden && `<dl>${honden}</dl>`, `<dl>${mensen}</dl>`, eind].filter(Boolean)) { kaart('slot kalm', `<div>${x}</div>`, N); await slaap(4200); if (tk !== beurt) return; }
    else { kaart('slot', `<div class="rol">${kop}<dl>${honden}${mensen}</dl>${eind}</div>`, N); await tot(() => B.op, tk); } if (tk !== beurt) return; einde();
  }
  function einde() {
    ruis(600); kaart('blauw einde', `<b>EINDE</b><small>${Q.j !== 1996 ? `Tot ${Q.j + 1}` : 'Tien jaar, tien banden'}</small>`); doel = 0; const d = $('jb-door'), s = $('jb-stop'); d.innerHTML = '<i aria-hidden="true">◀◀</i> Nog een keer'; d.dataset.w = 'weer'; s.innerHTML = 'Klaar'; el('.jb-video').classList.add('klaar'); s.focus({ preventScroll: true }); Toneel.Geluid.sluiter?.(true);
  }
  function dicht() {
    beurt++; over?.(); over = null; muziekUit(); removeEventListener('resize', opMaat); Jaarband.dag = 0; Toneel.laadt = false; Toneel.kijker(false); Toneel.stop(); Toneel.venster(null); Toneel.blad = B = null; document.documentElement.classList.remove('jb-aan'); const u = $('uitslag'); u.hidden = true; u.className = ''; u.innerHTML = ''; G.terug(Q.j); Q = null;
  }
  return {
    JAAR,
    // g: { S, esc, kom, rust(), muziek(): hoe hard de muziek mag, geluid(), hard(v): het geluid van de ren, band(aan): de strepen van de videoband, terug(jaar) }
    open(q, g) { G = g; Q = q; G.band(1); Toneel.blad = B = nieuwB(); bouw(); document.fonts?.ready.then(() => { if (B) B.soort ? letters([el('.jb-kaart')], el('.rol')) : overRen(); }); addEventListener('resize', opMaat); requestAnimationFrame(lus); return film(); },
    doe(w) { if (!Q) return; if (w === 'stop') return dicht(); if (w === 'weer') { const d = $('jb-door'), s = $('jb-stop'); d.innerHTML = '<i aria-hidden="true">▶▶</i> Doorspoelen'; d.dataset.w = 'door'; s.innerHTML = '<i aria-hidden="true">■</i> Stop'; d.focus({ preventScroll: true }); return film(); } over?.(); },
    get stand() { return Q && { j: Q.j, kaart: el('.jb-kaart')?.hidden ? '' : el('.jb-kaart')?.className, beurt }; }
  };
})();
