/* Klank: losse geluiden die Jeroen in Gemini maakte (29-12-2026): de gong van de omroep, juichen en applaus, eten, happen naar de bal en een leeuwerik.
   Gewone mp3-bestanden in audio/, zodat ze ook van schijf klinken. Een soort met meer opnamen wisselt af. */
const Klank = (() => {
  const LIJST = { dingdong: 3, juich: 1, klap: 1, eet: 4, balhap: 3, leeuwerik: 1 }, vorig = {}, bank = {};
  return { sterkte: () => 0, LIJST,
    speel(soort, v = 1) {
      const n = LIJST[soort], s = this.sterkte() * v; if (!n || s <= 0) return null; let i = 1 + Math.floor(Math.random() * n); if (n > 1 && i === vorig[soort]) i = i % n + 1; vorig[soort] = i;
      const k = `${soort}-${i}`, a = bank[k] = bank[k] || new Audio(`audio/${k}.mp3`); a.volume = Math.min(1, s); a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); return a;
    } };
})();
