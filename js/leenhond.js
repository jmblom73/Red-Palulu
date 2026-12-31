/* De leenhond van de club. Jeroen koos op 31-12-2026 "Opdracht van de dag en een leenhond": "En je leent in de eerste maand een jonge hond van de club."
   Naast Lotje, die in klasse B bijna altijd wint, loopt er zo een hond met jou mee die nog van alles moet leren. Na drie wedstrijden kies je: kopen of terug.
   Verzonnen door Claude: het verhaal, de kennelnaam, hoe goed de hond is en de termijn. De prijs is het laagste bedrag dat Jeroen voor een jonge hond noemde (ƒ 350).
   S.leen = { h } zolang de vraag openstaat, en 1 als hij beantwoord is. De hond zelf draagt h.leen = { tot: laatste wedstrijddag, b: waar, uit: al uitstel gehad }. */
const Leenhond = (() => {
  const LEEN = { niveau: 67, maand: 17, dagen: 3, prijs: 350 }; Object.assign(Spel.REG, { LEEN });
  const BAAS = 'De Losse Klos', KAL = Spel.KAL, thuis = S => S.avond === S.t; // 's avonds telt de wedstrijd van vandaag niet meer mee
  const komend = S => KAL.slice(S.i + (thuis(S) ? 1 : 0), Spel.slot(S) + 1).filter(e => e.baan), laatste = (S, n) => komend(S).slice(0, n).pop();
  const van = S => S.honden.find(h => h.leen);
  // de vraag of de hond mag komen: alleen in een nieuwe kennel met Lotje, na haar eerste wedstrijd
  function aanbod(S, wacht) {
    if (S.leen === 1 || S.oefen || S.vrij || S.einde) return null; if (S.leen) { if (S.i < LEEN.dagen) return S.leen; S.leen = 1; return null; } /* te lang geen antwoord gegeven */ if (wacht || (S.begin || 'lotje') !== 'lotje' || S.i > 1 || S.honden.length !== 1 || !S.honden[0].echt || !S.honden[0].uitslagen.length) return null;
    const e = laatste(S, LEEN.dagen); if (!e) return null; S.leen = { h: Spel.maakLeen(S, LEEN.niveau, LEEN.maand) }; return S.leen;
  }
  function neem(S) { const L = S.leen, e = laatste(S, LEEN.dagen); if (!L || !L.h || !e) return null; const h = L.h; S.leen = 1; h.leen = { t: S.t, tot: e.t, b: e.baan }; S.honden.push(h); return h; }
  const nee = S => { const h = S.leen?.h; S.leen = 1; return h; };
  // de termijn is om: kiezen. Tot die keuze gaat de tijd niet verder
  const beslis = S => { const h = van(S); return h && (S.t > h.leen.tot || S.t === h.leen.tot && thuis(S)) ? h : null; };
  const tekort = S => Math.max(0, LEEN.prijs - S.kas), magUitstel = S => { const h = van(S); return !!h && !h.leen.uit && tekort(S) > 0 && !!laatste(S, 1); };
  function uitstel(S) { const h = van(S); if (!magUitstel(S)) return null; const e = laatste(S, 1); Object.assign(h.leen, { uit: 1, tot: e.t, b: e.baan }); return h; }
  function koop(S) { const h = van(S); if (!h || tekort(S)) return null; S.kas -= LEEN.prijs; h.gekocht = { t: S.t, van: BAAS, prijs: LEEN.prijs }; delete h.leen; return h; }
  function terug(S) { const h = van(S); if (!h) return null; Spel.naarAnder(S, h, BAAS); return h; }
  return { LEEN, BAAS, van, aanbod, neem, nee, beslis, tekort, magUitstel, uitstel, koop, terug, laatste };
})();
