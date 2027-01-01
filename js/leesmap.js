/* De oude nummers van De Lange Neus (vraag van Jeroen, 1-1-2027: "kan je ook eerder verschenen nummers van de krantjes (De lange neus) inkijken?").
   Het spel bewaarde alleen het nieuwste nummer, in S.blad. Nu gaat een nummer in de map zodra er een nieuw nummer komt. Wat eerder al vervangen was, is weg en wordt niet opnieuw verzonnen.
   De map staat alleen in deze browser, net als de foto's: in de kennel zelf zou hij die bijna twee keer zo groot maken (ongeveer 16 nummers per jaar, 1,5 kB per stuk). In een kennelbestand gaat hij mee (js/herhaling.js).
   S.kid = een eigen kenmerk van deze kennel. Hoort de map bij een andere kennel, dan blijft hij dicht en begint er bij het volgende nummer een nieuwe.
   Leesmap.eigen       geeft de kennel van de speler (js/scherm.js vult dat in). Andere kennels komen er niet in: een rondleiding, een vrije ren of een meting.
   Leesmap.leg(S, B)   nummer B in de map. js/leven.js doet dat vlak voor er een nieuw nummer komt.
   Leesmap.van(S)      alle nummers op volgorde, het nieuwste als laatste. Meestal zijn dat dezelfde objecten als in de map: wie er iets in verandert, roept daarna Leesmap.bewaar() aan. */
globalThis.Leesmap = (() => {
  const SLEUTEL = 'red-palulu-krant-1', leeg = () => ({ k: '', l: [] });
  const foto = b => ['val', 'pf', 'sf'].every(s => !b[s] || /^[a-z0-9-]+$/.test(b[s].f)), goed = b => b && Number.isInteger(b.nr) && Number.isFinite(b.t) && Array.isArray(b.k) && b.k.length > 0 && b.k.every(q => q && typeof q.k === 'string' && typeof q.x === 'string') && (!b.r || Array.isArray(b.r) && b.r.every(q => q && typeof q.s === 'string')) && foto(b);
  let M = null;
  const schoon = m => m && typeof m.k === 'string' && Array.isArray(m.l) ? { k: m.k, l: m.l.filter(goed).sort((a, b) => a.nr - b.nr) } : leeg();
  const lees = () => { if (!M) try { M = schoon(JSON.parse(localStorage.getItem(SLEUTEL) || 'null')); } catch (e) { M = leeg(); } return M; };
  const mijn = S => S.kid && lees().k === S.kid ? M.l : [];
  return {
    eigen: () => null,
    // is de opslag vol, dan gaat de oudste foto weg: daar passen dertig nummers in
    bewaar() { const t = JSON.stringify(lees()); for (;;) try { localStorage.setItem(SLEUTEL, t); return; } catch (e) { if (typeof Fotos === 'undefined' || !Fotos.ruim()) return; } },
    leg(S, B) { if (!B || S !== this.eigen() || S.oefen || S.vrij) return; S.kid ||= Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36); if (lees().k !== S.kid) M = { k: S.kid, l: [] }; const q = JSON.parse(JSON.stringify(B)); delete q.nw; M.l = [...M.l.filter(b => b.nr < B.nr), q]; this.bewaar(); },
    van: S => S.blad ? [...mijn(S).filter(b => b.nr < S.blad.nr), S.blad] : [],
    pak: S => mijn(S).length ? { k: M.k, l: M.l } : undefined,
    // uit een kennelbestand. Zit er geen map in, dan blijft deze alleen staan als hij bij dezelfde kennel hoort
    terug(m, S) { const q = schoon(m); if (q.l.length) { M = q; this.bewaar(); } else if (!mijn(S).length) this.wis(); },
    wis() { M = leeg(); try { localStorage.removeItem(SLEUTEL); } catch (e) { /* dan niet */ } }
  };
})();
