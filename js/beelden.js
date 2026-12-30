/* Foto's op tijd (Jeroen, 30-12-2026, bij een laadscherm met een leeg wit vak: "plaatjes laden niet snel genoeg in").
   Een foto die pas gevraagd wordt als hij nodig is, komt te laat. En tijdens het opbouwen van een renbaan staat de pagina zelf stil: ook een foto die dan binnenkomt, wordt niet meer getekend.
   Daarom haalt het spel de foto's vooraf op, een paar tegelijk en de belangrijkste eerst, en ligt de volgende foto voor het laadscherm altijd helemaal klaar. */
const Beelden = (() => {
  const B = new Map(), lijn = navigator.connection || {}, zuinig = !!lijn.saveData || /2g/.test(lijn.effectiveType || ''), mobiel = zuinig || lijn.type === 'cellular'; let rij = [], bezig = 0, los = 0, straks = null, zoekt = 0;
  const haal = (src, snel) => { let q = B.get(src); if (!q) { const im = new Image(); im.decoding = 'async'; im.fetchPriority = snel ? 'high' : 'low'; q = { im, klaar: false }; q.p = new Promise(ja => { im.onload = () => { q.klaar = true; ja(true); }; im.onerror = () => { B.delete(src); ja(false); }; }); B.set(src, q); im.src = src; } return q.p; };
  const door = () => { if (!los) return; while (bezig < 3 && rij.length) { const s = rij.shift(); if (B.has(s)) continue; bezig++; haal(s).then(() => { bezig--; door(); }); } };
  const g = n => `img/gemini/${n}.webp`, hond = n => `img/honden/hond-${n}.webp`;
  // de volgende foto voor het laadscherm: al binnen en al uitgepakt
  async function klaarzetten() { if (straks || zoekt) return; zoekt = 1; for (let i = 0; i < 3 && !straks; i++) { const im = new Image(); im.decoding = 'sync'; im.alt = ''; im.src = Gemini.pad(Gemini.laad()); try { await im.decode(); straks = im; } catch (e) { /* dan de volgende */ } } zoekt = 0; }
  return {
    haal, klaar: src => !!B.get(src)?.klaar, klaarzetten, get over() { return rij.length + bezig; }, get aantal() { return B.size; },
    neem() { const im = straks; straks = null; return im; },
    // deze foto's zijn als eerste aan de beurt
    voorrang(l) { const n = l.filter(s => s && !B.has(s)); if (n.length) { rij = [...n, ...rij.filter(s => !n.includes(s))]; door(); } },
    // alles wat het spel kan laten zien, van vaak naar zelden. Op mobiel internet alleen wat bijna altijd nodig is, op een zuinige lijn niets vooraf
    // en pas als de pagina zelf klaar is: anders blijft de browser zolang laden aangeven
    begin(eigen = []) { if (document.readyState !== 'complete') return addEventListener('load', () => setTimeout(() => this.begin(eigen), 50), { once: true }); if (los) return this.voorrang(eigen.map(hond)); los = 1; klaarzetten(); if (zuinig) return this.voorrang(eigen.map(hond));
      const eerst = ['kennel-zomer', 'kennel-winter', 'baan-polder', 'baan-gras', 'baan-zand', 'auto-240', 'startlijn', 'les-fiets', 'les-bal', 'les-sok', 'les-bocht', 'les-samen', 'les-mix', 'les-rust', 'voer-brok', 'voer-vlees', 'voer-soep', 'voer-pasta', 'voer-klein', 'prikbord-kurk', 'prikbord-lijst', 'beker-a', 'beker-b', 'beker-c', 'beker-titel', 'filmrolletje'], dan = [...Gemini.LAAD.map(q => q[0]), ...Object.keys(Gemini.MAAT), 'kop-fleur', 'kop-bliksem', 'kop-janssen', 'kop-nachttrein', 'kop-maandag', 'kop-stormwind', 'kop-oudgoud', 'grey-bont', 'grey-gestroomd', 'grey-zwart', 'val-whippet', 'val-greyhound'];
      rij = [...new Set([...eigen.map(hond), ...eerst.map(g), ...(mobiel ? [] : [...dan.map(g), ...Object.keys(HONDBEELD).map(hond)])])]; door(); }
  };
})();
