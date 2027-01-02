/* Later: het zware deel van het spel komt pas binnen als het beginscherm er staat.
   Werklijst van Jeroen (1-1-2027), punt 6, Sneller beginnen op de telefoon: "De hondengeluiden hoeven niet vooraf binnen te komen. Dan staat het beginscherm er de eerste keer eerder."
   Niet alleen de geluiden: ook de 3D-vormen van honden en mensen, een paar texturen en de omroeper. Samen 8,4 van de 9,6 MB aan scripts. Het beginscherm is een foto en heeft ze niet nodig.
   Later.begin()   begint met ophalen, drie bestanden tegelijk, eerst de vormen en dan de klank. js/scherm.js doet dat zodra de foto van het beginscherm er is.
   Later.dan(f)    f loopt zodra de vormen binnen zijn, en meteen als dat al zo is. Later.vormen: is het zover? Elk 3D-beeld wacht hierop.
   Later.einde(f)  f loopt zodra ook de geluiden binnen zijn. Later.af: is het zover?
   Later.laatst(f) f loopt zodra alles binnen is, ook de drie mensen die als laatste komen (MENS). Tot dan hebben zij hun oude lijf, dus niemand wacht erop.
   Zolang een filmpje de lijn nodig heeft (Introfilm.honger), wacht het volgende bestand.
   Later.deel      hoe ver de vormen zijn, van 0 tot 1. Later.mis: hoe vaak het net achter elkaar mislukte.
   Lukt een bestand niet, dan probeert het spel het opnieuw. Zonder de geluiden kan het spel na drie keer verder, zonder de vormen niet.
   De bestanden staan hierdoor niet in index.html. Het zijn losse script-regels en geen fetch: zo werkt het ook van schijf. */
const Later = (() => {
  const VORM = [['mensecht-2', .94], ['mensecht-3', .86], ['mensecht-1', .83], ['mensecht-7', .74], ['aivorm2', .65], ['aivorm', .45], ['grond', .36], ['gezicht', .13]], KLANK = [['blafecht', 3.1], ['omroepecht', .36]], MENS = [['mensecht-0', .88], ['mensecht-4', .75], ['mensecht-5', .67]]; // bestand, MB over de lijn
  const V = ((document.currentScript || {}).src || '').match(/\?.*$/)?.[0] || '', som = VORM.reduce((a, x) => a + x[1], 0), rij = [], slot = [], staart = []; let vormen = false, af = false, bezig = false, mis = 0, al = 0, alles = false;
  const haal = f => new Promise((ja, nee) => { const e = document.createElement('script'); e.src = `js/${f}.js${(self.VERSIE || {})[`js/${f}.js`] || V}`; e.onload = ja; e.onerror = () => { e.remove(); nee(Error(f)); }; document.head.append(e); });
  const los = l => { for (const f of l.splice(0)) try { f(); } catch (e) { console.error(e); } };
  const even = ms => new Promise(w => setTimeout(w, ms)), lijnVrij = async () => { while (typeof Introfilm !== 'undefined' && Introfilm.honger) await even(300); }; // een film die nog binnenkomt gaat voor
  const ophalen = async (l, nodig) => { const r = [...l]; await Promise.all([1, 2, 3].map(async () => { for (let x; await lijnVrij(), (x = r.shift());) for (let n = 0; ;) try { await haal(x[0]); mis = 0; if (nodig) al += x[1]; break; } catch (e) { console.warn('Ophalen lukte niet:', x[0]); mis++; if (++n > 2 && !nodig) break; await even(Math.min(8000, 500 * 2 ** n)); } })); };
  async function begin() { if (bezig) return; bezig = true; await even(200); /* het beginscherm eerst op het scherm, en de introfilm open als dit de eerste keer is */ await ophalen(VORM, true); vormen = true; los(rij); await ophalen(KLANK); af = true; los(slot); await ophalen(MENS); alles = true; los(staart); }
  return { begin, dan(f) { if (vormen) f(); else rij.push(f); }, einde(f) { if (af) f(); else slot.push(f); }, laatst(f) { if (alles) f(); else staart.push(f); }, get vormen() { return vormen; }, get af() { return af; }, get deel() { return al / som; }, get mis() { return mis; } };
})();
