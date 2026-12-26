/* Muziek van het beginscherm tot aan de starthokken (wens van Jeroen, 26-12-2026). Het nummer maakte Jeroen in Gemini.
   Zacht onder de hondengeluiden, weg zodra de honden naar de starthokken gaan, en na de ren verder waar hij gebleven was.
   Het bestand is een lus op de maat: de uitklank van het einde ligt al onder het begin. */
const Muziek = (() => {
  const BRON = 'audio/muziek-menu.mp3', IN = 2.6, UIT = 2.2; // seconden om op te komen en weg te sterven
  let a = null, ac = null, knop = null, aan = true, sterkte = 0, nu = 0, wil = false, magNiet = false, klok = 0;
  const $ = id => document.getElementById(id);
  function maak() {
    a = new Audio(BRON); a.loop = true; a.preload = 'auto'; a.volume = .5;
    // op een iPhone luistert het geluid niet naar volume. Dan gaat het via een eigen geluidskanaal
    if (a.volume !== .5 && location.protocol !== 'file:') try { ac = new (self.AudioContext || self.webkitAudioContext)(); knop = ac.createGain(); ac.createMediaElementSource(a).connect(knop).connect(ac.destination); } catch (e) { ac = knop = null; }
    zet(0);
  }
  const zet = v => { nu = v; const x = Math.min(1, v * v * sterkte); if (knop) knop.gain.value = x; else if (a) a.volume = x; };
  // in de menu's en in het filmpje bij aankomst wel, in de ren, de trainingen, het uitlopen en de prijsuitreiking niet. Bij het laden en bij de uitslag blijft het zoals het was
  function plek() {
    const h = $('hud'), l = $('laad'), u = $('uitslag'); if (!h || !u) return false; if (!h.hidden) return h.classList.contains('aankomst'); if (l && !l.hidden || !u.hidden) return wil; return true;
  }
  function start() { if (!a) maak(); if (ac && ac.state !== 'running') ac.resume(); const p = a.play(); if (p && p.catch) p.then(() => { magNiet = false; }, () => { magNiet = true; }); }
  function stap() {
    wil = plek(); const speelt = aan && sterkte > 0 && wil && !document.hidden, doel = speelt ? 1 : 0;
    if (document.hidden) { if (a && !a.paused) a.pause(); return; }
    if (speelt && (!a || a.paused) && !magNiet) { if (a) zet(0); start(); }
    if (!a || a.paused) return; const d = .05; zet(doel > nu ? Math.min(1, nu + d / IN) : Math.max(0, nu - d / UIT)); if (!doel && nu <= 0) a.pause();
  }
  // een browser laat muziek pas toe na de eerste klik of toets
  let gewekt = false; const wek = () => { if (magNiet || !gewekt) { gewekt = true; magNiet = false; stap(); } };
  for (const n of ['pointerup', 'keydown', 'click']) addEventListener(n, wek, true);
  document.addEventListener('visibilitychange', stap);
  return {
    // v: 0..1 van de regelaar voor muziek, m: 0..1 van het volume van het hele spel
    stel(m, v, hoofd) { aan = m; sterkte = Math.pow(v, 1.5) * hoofd; if (a) zet(nu); if (!klok) klok = setInterval(stap, 50); },
    get _test() { return { a, nu, wil, magNiet, sterkte }; }
  };
})();
