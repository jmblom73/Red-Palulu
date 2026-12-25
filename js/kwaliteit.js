/* Kwaliteit: hoeveel detail het beeld krijgt. Ultra is voor een pc met een losse grafische kaart. */
const Kwaliteit = (() => {
  const S = {
    // voor de grafische chip van een televisie: begint rond 720 lijnen en wordt scherper als de tv dat aankan (start, meet() in toneel.js)
    tv: { n: 'Tv', hond: .0075, fijn: .0045, mens: 1.55, publiek: 100, rijen: 3, gras: 4500, breed: 12, erf: 4200, blad: 95, dichtbij: 70, schaduw: 1024, dpr: [.7, 1.667], start: 1.12, stof: 100, film: 0 },
    licht: { n: 'Licht', hond: .007, fijn: .0042, mens: 1.45, publiek: 130, rijen: 3, gras: 6000, breed: 13, erf: 5000, blad: 110, dichtbij: 80, schaduw: 1024, dpr: [.5, 1.25], stof: 120, film: 0 },
    hoog: { n: 'Hoog', hond: .0058, fijn: .003, mens: 1, publiek: 190, rijen: 3, gras: 15000, breed: 13, erf: 9000, blad: 190, dichtbij: 95, schaduw: 2048, dpr: [.5, 1.75], stof: 170, film: 0 },
    ultra: { n: 'Ultra', hond: .0047, fijn: .0024, schil: 8, schilnet: .0075, mens: .8, publiek: 430, rijen: 6, gras: 85000, breed: 24, erf: 42000, blad: 420, dichtbij: 150, schaduw: 4096, dpr: [1.25, 2], stof: 420, film: 1 },
    max: { n: 'Maximaal', hond: .0042, fijn: .0019, schil: 16, schilnet: .0062, mens: .68, publiek: 640, rijen: 7, gras: 170000, breed: 34, erf: 95000, blad: 560, dichtbij: 210, schaduw: 8192, dpr: [1.5, 2.5], stof: 800, film: 1 }
  }, SL = self.Tv?.aan ? 'red-palulu-beeld-tv' : 'red-palulu-beeld-2'; const eigen = self.Tv?.aan ? 'tv' : matchMedia('(pointer:coarse)').matches ? 'licht' : 'max'; let k = eigen; try { const w = localStorage.getItem(SL); if (S[w]) k = w; } catch (e) {}
  return { standaard: () => eigen, vergeet() { try { localStorage.removeItem(SL); } catch (e) {} }, masker: { value: 0 }, get k() { return k; }, get d() { return S[k]; }, zet(w, bewaar = true) { k = w; if (bewaar) try { localStorage.setItem(SL, w); } catch (e) {} }, volgende: () => ({ max: 'ultra', ultra: 'hoog', hoog: 'licht', licht: 'max', tv: 'licht' })[k] };
})();
