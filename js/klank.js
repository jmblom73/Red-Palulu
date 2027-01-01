/* Klank: losse geluiden die Jeroen in Gemini maakte (29-12-2026): de gong van de omroep, juichen en applaus, eten, happen naar de bal en een leeuwerik. Sinds 31-12-2026 ook zijn Volvo: starten en wegrijden, het portier en de achterklep (achterklepdicht is nagemaakt uit het portier).
   Gewone mp3-bestanden in audio/, zodat ze ook van schijf klinken. Een soort met meer opnamen wisselt af. */
const Klank = (() => {
  const LIJST = { dingdong: 3, juich: 1, klap: 1, eet: 4, balhap: 3, leeuwerik: 1, volvorit: 1, portier: 1, portierdicht: 1, achterklep: 1, achterklepdicht: 1, lik: 1, schud: 3, publieklach: 1, blad: 3 }, vorig = {}, bank = {};
  return { sterkte: () => 0, LIJST,
    speel(soort, v = 1) {
      const n = LIJST[soort], s = this.sterkte() * v; if (!n || s <= 0) return null; let i = 1 + Math.floor(Math.random() * n); if (n > 1 && i === vorig[soort]) i = i % n + 1; vorig[soort] = i;
      const k = `${soort}-${i}`, a = bank[k] = bank[k] || new Audio(`audio/${k}.mp3`); a.volume = Math.min(1, s); a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); return a;
    },
    /* een paar geluiden achter elkaar: [soort, na hoeveel seconden, sterkte]. zacht(x, d) brengt alles in d seconden naar x keer de sterkte; 0 is stoppen, ook van wat nog moest komen */
    reeks(l) {
      let f = 1, klok = 0; const loopt = [], K = l.map(([soort, na, v]) => { for (let i = 1; i <= LIJST[soort]; i++) { const k = `${soort}-${i}`; if (!bank[k] && this.sterkte() > 0) { bank[k] = new Audio(`audio/${k}.mp3`); bank[k].preload = 'auto'; } } return setTimeout(() => { const a = this.speel(soort, v * f); if (a) loopt.push([a, v]); }, na * 1000); });
      return { zacht: (x, d = .5) => { clearInterval(klok); if (!x) K.forEach(clearTimeout); const van = f, t0 = performance.now(); klok = setInterval(() => { const u = Math.min(1, (performance.now() - t0) / 1000 / d); f = van + (x - van) * u; for (const [a, v] of loopt) a.volume = Math.min(1, this.sterkte() * v * f); if (u === 1) { clearInterval(klok); if (!x) for (const [a] of loopt) a.pause(); } }, 40); } };
    } };
})();
