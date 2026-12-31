/* Het jeugdloopje op de clubzaterdag (werklijst van Jeroen, 31-12-2026, punt 20): "Vanaf tien maanden mag je eigen pup alleen achter de haas, 200 meter en zonder uitslag. Je ziet je eerste eigen hond dan vijf maanden eerder op de baan."
   Eén pup, geen starthok, geen dek en geen muilkorf. Jij houdt hem vast aan de halsband en laat los als de haas ver genoeg weg is. Er is geen tijd en geen uitslag, wel iets wat Wim opvalt: waar de pup aanleg voor heeft.
   De maten staan in Spel.OEFENING.jeugd en Spel.ZATERDAG, het beeld staat in js/toneel.js (op.hand). Wim, zijn zinnen en de voorvallen zijn verzonnen. */
self.Jeugdloop = (() => {
  const EK = Spel.EK, EIG = Spel.EIG;
  // {hij}, {Hij}, {hem} en {zijn} worden ze en haar bij een teefje, {n} is de naam. Scherm.js zet de naam er veilig in
  const zeg = (h, t, naam = h.naam) => { const v = h.sekse === 'teef', W = { hij: v ? 'ze' : 'hij', Hij: v ? 'Ze' : 'Hij', hem: v ? 'haar' : 'hem', zijn: v ? 'haar' : 'zijn', n: naam }; return t.replace(/\{(\w+)\}/g, (m, w) => W[w] ?? m); };
  const ZIET = {
    start: '"Zag je dat?" zegt Wim. "Jij had je handen nog niet open, of {hij} was al weg."',
    top: '"Wat een gang," zegt Wim. "Op het rechte stuk komt daar straks niet zomaar iemand voorbij."',
    duur: '"Die wordt niet moe," zegt Wim. "Bij de finish liep {hij} nog net zo hard als in het begin."',
    bocht: '"Kijk dat spoor," zegt Wim, en hij wijst met zijn hark. "Strak langs de reling. Dat leer je een hond niet zomaar."',
    inzicht: '"Slimme pup," zegt Wim. "{Hij} kijkt vooruit. Die ziet straks waar er ruimte is."',
    hart: '"{Hij} keek niet op of om," zegt Wim. "Er was niks anders dan die haas."',
    fel: '"Wat een felle," zegt Wim. "Hoor je dat piepen? {Hij} wil meteen weer."',
    sterk: '"Stevige poten," zegt Wim. "Die duwen ze straks niet zomaar opzij."'
  };
  const NOG = {
    start: 'het vertrekken', top: 'het harde rennen', duur: 'het volhouden', bocht: 'de bochten', inzicht: 'het vooruitkijken', hart: 'het volgen van de haas', fel: 'de felheid', sterk: 'de kracht'
  };
  const VOORVAL = [
    'Bij de zandbak wilde {n} de haas niet meer teruggeven. Er moest een stukje worst aan te pas komen.',
    'Na de finish ging {hij} er nog een keer vandoor, zonder haas. Twee rondjes, en toen kwam {hij} vanzelf terug.',
    '{Hij} had een plukje haas in {zijn} bek en heeft het de hele weg naar huis vastgehouden.',
    'In de auto sliep {hij} al voor de eerste bocht.',
    'Een kind aan de reling vroeg of {hij} straks wereldkampioen wordt. Je zei: "Wie weet."',
    'De hele weg terug naar de auto keek {hij} om, of de haas er nog lag.'
  ];
  const volg = (h, t) => { const p = Spel.doel(h, t); return EK.slice().sort((a, b) => p[b] - p[a]); };
  // de eerste keer ziet Wim de beste aanleg, de tweede keer de volgende, en de derde keer waar nog aan gewerkt moet worden. Daarna wisselt het
  function wim(h, t, nr) { const l = volg(h, t), k = nr % 3; return k === 2 ? zeg(h, `"{Hij} loopt met plezier," zegt Wim. "Alleen ${NOG[l.at(-1)]}, daar moet je nog wat geduld mee hebben."`) : zeg(h, ZIET[l[k]]); }
  // f = hoeveel seconden naast het goede moment (min is te vroeg), van zelf = de pup trok zich los
  const moment = (h, f, zelf, naam) => zeg(h, zelf ? '{n} trok zich los voordat jij losliet. Zoveel zin had {hij}.' : Math.abs(f) < .12 ? 'Je liet precies op tijd los. {n} zag de haas gaan en ging er recht achteraan.' : f < 0 ? 'Je liet iets te vroeg los. {n} zat de haas al bij de eerste sprongen op de hielen.' : 'Je liet iets te laat los. De haas was al een eind weg, maar {n} liep er meteen achteraan.', naam);
  const score = (f, zelf) => zelf ? .35 : Spel.clamp(1.1 - Math.abs(f) / .8, .4, 1);
  const voorval = (h, naam) => Math.random() < .5 ? zeg(h, VOORVAL[Math.floor(Math.random() * VOORVAL.length)], naam) : '';
  /* ongeveer 200 meter: zo dicht mogelijk bij ZATERDAG.jeugdVer, maar met een start op een recht stuk. In een bocht ligt de haas ver naar buiten en dat is niks voor een eerste keer. Den Haag, Son, Breda en Venlo worden daardoor ongeveer 170 meter */
  function koers(h, b, t, veld = {}) { const o = { veilig: true, hok: [2], ...veld }, wil = Spel.ZATERDAG.jeugdVer, K = new Spel.Koers([h], b, wil, t, o), recht = a => !K.bocht(K.sFin - a) && !K.bocht(K.sFin - a + 14); for (let d = 0; d < 70; d++) for (const a of [wil + d, wil - d]) if (a > 100 && recht(a)) return a === wil ? K : new Spel.Koers([h], b, a, t, o); return K; }
  return { koers, ZIET, NOG, VOORVAL, EIG, zeg, volg, wim, moment, score, voorval };
})();
