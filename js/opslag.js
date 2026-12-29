/* Opslag: bewaart het spel in deze browser en, als dat kan, bij je eigen account zodat het ook op een ander apparaat verdergaat. */
const Opslag = (() => {
  const SLEUTEL = 'insulotje-kennel-1'; let doc = null, gelezen = false, bezig = false, wacht = null, timer = 0, gewist = 0, mislukt = null;
  const lokaal = () => { try { return JSON.parse(localStorage.getItem(SLEUTEL) || 'null'); } catch (e) { return null; } };
  const klein = p => JSON.stringify(p, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
  const geldig = p => p && p.spel && p.spel.v === 1 && Array.isArray(p.spel.honden) ? p : null;
  async function schrijf() { if (!doc || !gelezen || bezig || !wacht) return; bezig = true; const p = wacht; wacht = null; try { await doc.set({ op: p.op, leeg: p.leeg ? 1 : 0, json: klein(p.spel) }); if (p.leeg) gewist = 1; } catch (e) { console.warn('Bewaren bij account lukte niet', e); if (p.leeg && !wacht) mislukt = p; } bezig = false; if (wacht) await schrijf(); }
  return {
    lees: () => geldig(lokaal()),
    bewaar(S) { const p = { op: Date.now(), spel: S }; const t = klein(p); for (;;) { try { localStorage.setItem(SLEUTEL, t); break; } catch (e) { if (!Fotos.ruim()) break; } } /* opslag vol: de kennel gaat voor, dus dan verdwijnt de oudste foto */ wacht = p; clearTimeout(timer); timer = setTimeout(schrijf, 1500); },
    // alles weg. Er blijft alleen een briefje 'leeg sinds' achter, zodat een oude kennel niet terugkomt vanaf het account of een ander apparaat
    // geeft 'alles' als het account ook leeg is, 'later' als dat nog moet gebeuren en 'hier' als er geen account bij het spel zit
    async wis() { const p = { op: Date.now(), leeg: 1, spel: null }; clearTimeout(timer); try { localStorage.setItem(SLEUTEL, JSON.stringify(p)); } catch (e) {} if (!window.claude || !claude.use) return 'hier'; wacht = p; gewist = 0; const tot = Date.now() + 6000; schrijf(); while (!gewist && Date.now() < tot) await new Promise(r => setTimeout(r, 80)); if (mislukt && !wacht) { wacht = mislukt; mislukt = null; } return gewist ? 'alles' : 'later'; },
    async account(nieuwer) { // roept nieuwer(p) aan als het account een later spel heeft, en nieuwer(null) als de kennel op een ander apparaat gewist is
      try { if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; doc = db.doc('data/users/' + id + '/kennel'); const s = await doc.get(); if (s.exists) { const d = s.data(), p = geldig({ op: d.op, spel: JSON.parse(d.json) }), l = lokaal(); if (p && (!l || p.op > l.op)) nieuwer(p); else if (d.leeg && l && !l.leeg && d.op > l.op) { try { localStorage.setItem(SLEUTEL, JSON.stringify({ op: d.op, leeg: 1, spel: null })); } catch (e) {} nieuwer(null); } else if (l && l.leeg && d.op < l.op && !wacht) wacht = l; } if (!(s.metadata && s.metadata.fromCache)) { gelezen = true; schrijf(); } } catch (e) { console.warn('Account niet bereikbaar', e); }
    }
  };
})();

/* Fotos: het album van kiekjes uit het spel. Ze staan alleen in deze browser, want voor het account zijn ze te groot. Is er geen plek meer, dan gaat de oudste foto weg. */
const Fotos = (() => {
  const LIJST = 'red-palulu-fotos-1', MAX = 60, sleutel = id => `red-palulu-foto-${id}`; let los = {};
  const lijst = () => { try { return JSON.parse(localStorage.getItem(LIJST) || '[]'); } catch (e) { return []; } }, zetLijst = l => { try { localStorage.setItem(LIJST, JSON.stringify(l)); } catch (e) {} };
  const weg = id => { delete los[id]; try { localStorage.removeItem(sleutel(id)); } catch (e) {} };
  return {
    zet(u) { if (!u) return ''; const id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); let l = lijst(); while (l.length >= MAX) weg(l.shift()); for (;;) { try { localStorage.setItem(sleutel(id), u); break; } catch (e) { if (!l.length) { los[id] = u; break; } weg(l.shift()); } } zetLijst([...l, id]); return id; },
    terug(id, u) { const l = lijst(); if (l.includes(id) || l.length >= MAX) return; try { localStorage.setItem(sleutel(id), u); zetLijst([...l, id]); } catch (e) { /* geen plek: dan zonder deze foto */ } }, // een foto uit een kennelbestand
    haal(id) { if (!id) return ''; try { return los[id] || localStorage.getItem(sleutel(id)) || ''; } catch (e) { return los[id] || ''; } },
    ruim() { const l = lijst(); if (!l.length) return false; weg(l.shift()); zetLijst(l); return true; }, // de oudste foto weg; geeft false als er geen meer is
    wis() { for (const id of lijst()) weg(id); zetLijst([]); los = {}; }
  };
})();
