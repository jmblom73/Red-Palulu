/* CijferWerk: de eigen cijfers uit de cijfereditor (js/cijfereditor.js), wens van Jeroen, 29-12-2026: "een editor waarmee ik zelf (theoretisch) alle statistieken in het spel kan aanpassen".
   Een stand is { pad: getal }, met het getal zoals het spel ermee rekent (js/spel.js, zetCijfers). Alleen wat anders is dan gewoon wordt bewaard.
   VAST: cijfers die voor iedereen in het spel zitten. Een eigen stand in deze browser of bij het account gaat voor. */
const CijferWerk = (() => {
  const VAST = {/*VAST*/}, SL = 'red-palulu-cijfers-1'; let eigen = null, col = null;
  // alles van buiten (bestand, account) wordt nagekeken: alleen bekende namen, en getallen binnen de grenzen
  function schoon(w) { const u = {}; if (!w || typeof w !== 'object' || Array.isArray(w)) return u; for (const p of Object.keys(w)) { const i = Object.hasOwn(CijferLijst.op, p) && CijferLijst.op[p]; if (!i || !Number.isFinite(w[p])) continue; const x = CijferLijst.spel(i, Math.min(i.max, Math.max(i.min, CijferLijst.kaart(i, w[p])))); if (Math.abs(x - i.st) > Math.max(1e-9, Math.abs(i.st) * 1e-6)) u[p] = x; } return u; }
  const lees = () => { try { const q = JSON.parse(localStorage.getItem(SL) || 'null'); return q && Number.isFinite(q.op) ? { op: q.op, w: schoon(q.w) } : null; } catch (e) { return null; } };
  const schrijf = () => { try { localStorage.setItem(SL, JSON.stringify(eigen)); return true; } catch (e) { return false; } };
  const nu = () => eigen ? eigen.w : VAST, pas = () => Spel.zetCijfers(nu());
  eigen = lees(); try { pas(); } catch (e) { console.warn('Eigen cijfers niet gebruikt', e); eigen = null; Spel.zetCijfers({}); }
  const naar = async () => { if (!col || !eigen) return col ? 'account' : 'hier'; try { await col.doc('mijn').set({ op: eigen.op, json: JSON.stringify(eigen.w) }); return 'account'; } catch (e) { console.warn('Cijfers bewaren bij account lukte niet', e); return 'hier'; } };
  return {
    schoon, get nu() { return nu(); }, get aantal() { return Object.keys(nu()).length; }, pas,
    // geeft 'account', 'hier' of 'vol'
    async bewaar(w) { eigen = { op: Date.now(), w: schoon(w) }; pas(); if (!schrijf()) return 'vol'; return naar(); },
    // roept klaar() aan als er op een ander apparaat later iets is veranderd
    async account(klaar) {
      try { if (!self.claude || !claude.use) return; const db = await claude.use('db'); if (!db) return; col = db.collection('cijfers'); const d = await col.doc('mijn').get(), q = d.exists ? d.data() : null; if (q && Number.isFinite(q.op) && (!eigen || q.op > eigen.op)) { eigen = { op: q.op, w: schoon(JSON.parse(q.json)) }; pas(); schrijf(); klaar?.(); } else if (eigen && (!q || q.op < eigen.op)) await naar(); } catch (e) { console.warn('Cijfers bij account niet bereikbaar', e); }
    }
  };
})();
