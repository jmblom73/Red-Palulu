/* CijferWerk: de eigen cijfers uit de cijfereditor (js/cijfereditor.js), wens van Jeroen, 29-12-2026: "een editor waarmee ik zelf (theoretisch) alle statistieken in het spel kan aanpassen".
   Een stand is { pad: getal }, met het getal zoals het spel ermee rekent (js/spel.js, zetCijfers). Alleen wat anders is dan gewoon wordt bewaard.
   De standaard staat in js/standaardcijfers.js. Een eigen stand in deze browser of bij het account gaat voor. */
const CijferWerk = (() => {
  const VAST = Object.freeze({}) /* de standaard: niets anders dan js/standaardcijfers.js. Dat bestand leest alleen js/cijferlijst.js, en geen enkele knop schrijft erin (Jeroen, 31-12-2026) */, SL = 'red-palulu-cijfers-1'; let eigen = null, col = null;
  // alles van buiten (bestand, account) wordt nagekeken: alleen bekende namen, en getallen binnen de grenzen
  function schoon(w) { const u = {}; if (!w || typeof w !== 'object' || Array.isArray(w)) return u; for (const p of Object.keys(w)) { const i = Object.hasOwn(CijferLijst.op, p) && CijferLijst.op[p]; if (!i || !Number.isFinite(w[p])) continue; const x = CijferLijst.spel(i, Math.min(i.max, Math.max(i.min, CijferLijst.kaart(i, w[p])))); if (Math.abs(x - i.st) > Math.max(1e-9, Math.abs(i.st) * 1e-6)) u[p] = x; } return u; }
  const lees = () => { try { const q = JSON.parse(localStorage.getItem(SL) || 'null'); return q && Number.isFinite(q.op) ? { op: q.op, w: schoon(q.w) } : null; } catch (e) { return null; } };
  const schrijf = () => { try { localStorage.setItem(SL, JSON.stringify(eigen)); return true; } catch (e) { return false; } };
  let gewoon = false; /* de ren van de week rekent met de cijfers uit het spel, voor iedereen gelijk */ const nu = () => gewoon ? VAST : eigen ? eigen.w : VAST, pas = () => Spel.zetCijfers(nu());
  eigen = lees(); try { pas(); } catch (e) { console.warn('Eigen cijfers niet gebruikt', e); eigen = null; Spel.zetCijfers({}); }
  const naar = async () => { if (!col || !eigen) return col ? 'account' : 'hier'; try { await col.doc('mijn').set({ op: eigen.op, json: JSON.stringify(eigen.w) }); return 'account'; } catch (e) { console.warn('Cijfers bewaren bij account lukte niet', e); return 'hier'; } };
  /* ---------- versies: een hele stand bewaren onder een naam, en één ervan als standaard (wens van Jeroen, 30-12-2026, net als bij de renbanen in js/banenwerk.js) ----------
     Ze staan los van de cijfers waar het spel mee rekent. V = { std, op, l: { id: { op, naam, w } of { op, weg } } }. std is de id van een versie, of 'spel' voor de gewone cijfers.
     Bij het account één document per versie, en 'std' voor de standaard. Iets dat weg is blijft als merk staan, anders zet een ander apparaat het terug. */
  const VL = 'red-palulu-cijfers-versies-1', MAX = 30, VID = /^[a-z0-9]{4,24}$/, V = { std: 'spel', op: 0, l: {} }; let vcol = null, hoor = null;
  const naamVan = n => String(n ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40), stdMag = s => s === 'spel' || VID.test(s);
  const versie = q => q && Number.isFinite(q.op) ? q.weg ? { op: q.op, weg: 1 } : naamVan(q.naam) && q.w && typeof q.w === 'object' ? { op: q.op, naam: naamVan(q.naam), w: schoon(q.w) } : null : null;
  const schrijfV = () => { try { localStorage.setItem(VL, JSON.stringify(V)); return true; } catch (e) { return false; } };
  try { const q = JSON.parse(localStorage.getItem(VL) || 'null'); if (q && typeof q === 'object') { if (Number.isFinite(q.op) && stdMag(q.std)) { V.std = q.std; V.op = q.op; } for (const k in q.l || {}) { const x = VID.test(k) && versie(q.l[k]); if (x) V.l[k] = x; } } } catch (e) { console.warn('Versies niet gelezen', e); }
  const stuur = async (doc, d) => { if (!vcol) return 'hier'; try { await vcol.doc(doc).set(d); return 'account'; } catch (e) { console.warn('Versie bewaren bij account lukte niet', e); return 'hier'; } };
  const stuurV = k => { const x = V.l[k]; return stuur(`v-${k}`, x.weg ? { v: k, op: x.op, weg: 1 } : { v: k, op: x.op, naam: x.naam, json: JSON.stringify(x.w) }); }, stuurStd = () => stuur('std', { op: V.op, std: V.std });
  const versies = () => Object.entries(V.l).filter(x => !x[1].weg).map(([k, x]) => ({ id: k, naam: x.naam, op: x.op, w: x.w })).sort((a, b) => b.op - a.op), std = () => V.l[V.std] && !V.l[V.std].weg ? V.std : 'spel';
  async function versiesBij() {
    const s = await vcol.get(), er = new Set(); let anders = false;
    for (const d of s.docs) {
      const q = d.data(); er.add(d.id); if (!q || !Number.isFinite(q.op)) continue;
      if (d.id === 'std') { if (q.op > V.op && stdMag(q.std)) { V.std = q.std; V.op = q.op; anders = true; } else if (q.op < V.op) await stuurStd(); continue; }
      if (!VID.test(q.v) || d.id !== `v-${q.v}`) continue; const oud = V.l[q.v]; if (oud && q.op < oud.op) { await stuurV(q.v); continue; } if (oud && q.op === oud.op) continue;
      let x = null; try { x = versie(q.weg ? q : { op: q.op, naam: q.naam, w: JSON.parse(q.json) }); } catch (e) { } if (x) { V.l[q.v] = x; anders = true; }
    }
    if (!(s.metadata && s.metadata.fromCache)) { if (V.op && !er.has('std')) await stuurStd(); for (const k in V.l) if (!er.has(`v-${k}`)) await stuurV(k); }
    if (anders) { schrijfV(); hoor?.(); }
  }
  return {
    versies, std, MAX, naamVan, VAST, hoor(f) { hoor = f; }, /* twee standen vergelijken */ zelfde: a => JSON.stringify(Object.entries(schoon(a)).map(([p, x]) => [p, +x.toPrecision(9)]).sort((a, b) => a[0] < b[0] ? -1 : 1)),
    // voor de map op de pc (Cijfermap in js/spelmap.js) en Cijfers laden (js/laden.js): de opgeslagen cijfers en elke versie. neemVersie zet een nieuwere of onbekende versie in het spel
    voorMap: () => [...(eigen ? [{ op: eigen.op, w: eigen.w }] : []), ...versies()],
    neemVersie(k, q) { const oud = V.l[k], x = VID.test(k) && versie(q); if (!x || x.weg || !(oud && !oud.weg) && versies().length >= MAX) return false; V.l[k] = x; if (!schrijfV()) { if (oud) V.l[k] = oud; else delete V.l[k]; return false; } stuurV(k); return true; },
    // geeft { hoe: 'account', 'hier', 'vol' of 'veel', id }. Met k wordt die versie vervangen
    async zetVersie(naam, w, k) { if (!k && versies().length >= MAX) return { hoe: 'veel' }; k ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0'); const oud = V.l[k]; V.l[k] = versie({ op: Date.now(), naam: naamVan(naam) || 'Versie', w: w || {} }); if (!schrijfV()) { if (oud) V.l[k] = oud; else delete V.l[k]; return { hoe: 'vol' }; } return { hoe: await stuurV(k), id: k }; },
    async wegVersie(k) { if (!V.l[k]) return; const was = std() === k; V.l[k] = { op: Date.now(), weg: 1 }; if (was) { V.std = 'spel'; V.op = Date.now(); } schrijfV(); await stuurV(k); if (was) await stuurStd(); },
    async zetStd(k) { const oud = [V.std, V.op]; V.std = k; V.op = Date.now(); if (!schrijfV()) { [V.std, V.op] = oud; return 'vol'; } return stuurStd(); },
    gewoon(aan) { if (gewoon === !!aan) return; gewoon = !!aan; pas(); },
    schoon, get nu() { return nu(); }, get bewaard() { return eigen ? eigen.w : VAST; }, get aantal() { return Object.keys(nu()).length; }, pas,
    // geeft 'account', 'hier' of 'vol'
    async bewaar(w) { eigen = { op: Date.now(), w: schoon(w) }; pas(); if (!schrijf()) return 'vol'; return naar(); },
    // roept klaar() aan als er op een ander apparaat later iets is veranderd
    async account(klaar) {
      try { if (!self.claude || !claude.use) return; const db = await claude.use('db'); if (!db) return; col = db.collection('cijfers'); const d = await col.doc('mijn').get(), q = d.exists ? d.data() : null; if (q && Number.isFinite(q.op) && (!eigen || q.op > eigen.op)) { eigen = { op: q.op, w: schoon(JSON.parse(q.json)) }; pas(); schrijf(); klaar?.(); } else if (eigen && (!q || q.op < eigen.op)) await naar(); vcol = db.collection('cijferversies'); await versiesBij(); } catch (e) { console.warn('Cijfers bij account niet bereikbaar', e); }
    }
  };
})();
