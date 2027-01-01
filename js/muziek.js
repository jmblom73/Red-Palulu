/* Muziek van Jeroen (gemaakt in Gemini): het menunummer van het beginscherm tot aan de starthokken (26-12-2026), een eigen nummer op de wedstrijddag en een kort nummer als jouw hond bij de prijsuitreiking wint (29-12-2026).
   Zacht onder de hondengeluiden, weg zodra de honden naar de starthokken gaan, en na de ren verder waar het gebleven was. Bij een ander nummer sterft het oude eerst weg.
   Elke plek heeft zijn eigen nummer (werklijst punt 5, 31-12-2026): thuis de radio, op de clubzaterdag een accordeon, op de renbaan de fanfare. Staat je eigen hond in de finale, dan klinkt daarvoor het nummer voor de start.
   Alles behalve winst is een lus op de maat: de uitklank van het einde ligt al onder het begin. winst speelt één keer. */
const Muziek = (() => {
  const BRON = { menu: 'audio/muziek-menu.mp3', start: 'audio/muziek-voor-de-start.mp3', winst: 'audio/muziek-winst.mp3', thuis: 'audio/muziek-thuis.mp3', club: 'audio/muziek-club.mp3', fanfare: 'audio/muziek-fanfare.mp3' }, waar = { menu: 0, start: 0, winst: 0, thuis: 0, club: 0, fanfare: 0 }, IN = 2.6, UIT = 2.2; // seconden om op te komen en weg te sterven
  let a = null, ac = null, knop = null, aan = true, sterkte = 0, nu = 0, wil = false, magNiet = false, klok = 0, nr = 'menu', feest = 0, zelf = null;
  const $ = id => document.getElementById(id);
  function maak() {
    nr = gewenst(); a = new Audio(BRON[nr]); a.loop = nr !== 'winst'; a.addEventListener('ended', () => { if (nr === 'winst') { feest = 0; nu = 0; } }); a.preload = 'auto'; a.volume = .5;
    // op een iPhone luistert het geluid niet naar volume. Dan gaat het via een eigen geluidskanaal
    if (a.volume !== .5 && location.protocol !== 'file:') try { ac = new (self.AudioContext || self.webkitAudioContext)(); knop = ac.createGain(); ac.createMediaElementSource(a).connect(knop).connect(ac.destination); } catch (e) { ac = knop = null; }
    zet(0);
  }
  const gewenst = () => { const n = feest ? 'winst' : zelf && zelf.kies ? zelf.kies() : 'menu'; return BRON[n] ? n : 'menu'; };
  function wissel(n) { a.pause(); if (nr !== 'winst') waar[nr] = a.currentTime; nr = n; a.loop = n !== 'winst'; a.src = BRON[n]; if (waar[n]) a.addEventListener('loadedmetadata', () => { a.currentTime = waar[n]; }, { once: true }); }
  const zet = v => { nu = v; const x = Math.min(1, v * v * sterkte); if (knop) knop.gain.value = x; else if (a) a.volume = x; };
  // in de menu's en in het filmpje bij aankomst wel, in de ren, de trainingen, het uitlopen en de prijsuitreiking niet. Bij het laden en bij de uitslag blijft het zoals het was
  function plek() {
    const h = $('hud'), l = $('laad'), u = $('uitslag'); if (!h || !u || $('introfilm') || $('jbscherm') /* de film en de videoband hebben eigen muziek */) return false; if (feest) { if (!h.hidden && h.classList.contains('prijs')) { feest = 2; return true; } if (feest === 2) feest = 0; } if (!h.hidden) return h.classList.contains('aankomst'); if (l && !l.hidden || !u.hidden) return wil; return true;
  }
  function start() { if (!a) maak(); if (ac && ac.state !== 'running') ac.resume(); const p = a.play(); if (p && p.catch) p.then(() => { magNiet = false; }, () => { magNiet = true; }); }
  function stap() {
    wil = plek(); const n = gewenst(), ander = !!a && n !== nr, speelt = aan && sterkte > 0 && wil && !document.hidden; if (ander && (a.paused || nu <= 0)) wissel(n); const doel = speelt && (!a || n === nr) ? 1 : 0;
    if (document.hidden) { if (a && !a.paused) a.pause(); return; }
    if (speelt && (!a || a.paused) && !magNiet) { if (a) zet(0); start(); }
    if (!a || a.paused) return; const d = .05; zet(doel > nu ? Math.min(1, nu + d / IN) : Math.max(0, nu - d / ($('introfilm') || $('jbscherm') ? .4 : UIT))); if (!doel && nu <= 0) a.pause();
  }
  // een browser laat muziek pas toe na de eerste klik of toets
  let gewekt = false; const wek = () => { if (magNiet || !gewekt) { gewekt = true; magNiet = false; stap(); } };
  for (const n of ['pointerup', 'keydown', 'click']) addEventListener(n, wek, true);
  document.addEventListener('visibilitychange', stap);
  return zelf = {
    kies: null, // welk nummer er buiten de ren klinkt: menu, thuis, club, fanfare of start
    winst(w) { feest = w ? 1 : 0; },
    // v: 0..1 van de regelaar voor muziek, m: 0..1 van het volume van het hele spel
    stel(m, v, hoofd) { aan = m; sterkte = Math.pow(v, 1.5) * hoofd; if (a) zet(nu); if (!klok) klok = setInterval(stap, 50); },
    get klinkt() { return !!a && !a.paused && nu > .05 && sterkte > 0; },
    get _test() { return { a, nr, feest, nu, wil, magNiet, sterkte }; }
  };
})();
