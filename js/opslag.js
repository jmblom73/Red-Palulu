/* Opslag: bewaart het spel in deze browser en, als dat kan, bij je eigen account zodat het ook op een ander apparaat verdergaat. */
const Opslag = (() => {
  const SLEUTEL = 'insulotje-kennel-1'; let doc = null, gelezen = false, bezig = false, wacht = null, timer = 0, gewist = 0, mislukt = null, beurt = 0;
  const lokaal = () => { try { return JSON.parse(localStorage.getItem(SLEUTEL) || 'null'); } catch (e) { return null; } };
  let plek = (q => [1, 2].includes(q) ? q : 0)((lokaal() || {}).plek); // op welke van de drie plekken deze kennel staat (js/kennels.js)
  const blad = n => n ? `kennel-${n + 1}` : 'kennel', met = p => plek ? { ...p, plek } : p;
  const klein = p => JSON.stringify(p, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
  const geldig = p => p && p.spel && p.spel.v === 1 && Array.isArray(p.spel.honden) ? p : null;
  // speelt iemand intussen in een ander venster in een andere kennel, dan bewaart dit venster niets meer: anders komt de ene kennel over de andere heen
  let elders = 0; try { addEventListener('storage', e => { if (e.key !== SLEUTEL || !e.newValue || elders) return; let q; try { q = JSON.parse(e.newValue).plek || 0; } catch (x) { return; } if (q === plek) return; elders = 1; const d = document.createElement('div'); d.className = 'kwissel'; d.innerHTML = '<p role="alert"><b>In een ander venster is nu een andere kennel open.</b><button>Hier met die kennel verder</button></p>'; d.onclick = x => { x.stopPropagation(); if (x.target.tagName === 'BUTTON') location.reload(); }; document.body.append(d); d.querySelector('button').focus(); }); } catch (e) { /* de losse handleiding zonder venster */ }
  async function schrijf() { if (!doc || !gelezen || bezig || !wacht) return; bezig = true; const p = wacht; wacht = null; try { await doc.set({ op: p.op, leeg: p.leeg ? 1 : 0, json: klein(p.spel) }); if (p.leeg) gewist = 1; } catch (e) { console.warn('Bewaren bij account lukte niet', e); if (p.leeg && !wacht) mislukt = p; } bezig = false; if (wacht) await schrijf(); }
  return {
    lees: () => geldig(lokaal()),
    bewaar(S) { if (elders) return; const p = met({ op: Date.now(), spel: S }); const t = klein(p); for (;;) { try { localStorage.setItem(SLEUTEL, t); break; } catch (e) { if (!Fotos.ruim()) break; } } /* opslag vol: de kennel gaat voor, dus dan verdwijnt de oudste foto */ wacht = p; clearTimeout(timer); timer = setTimeout(schrijf, 1500); },
    // alles weg. Er blijft alleen een briefje 'leeg sinds' achter, zodat een oude kennel niet terugkomt vanaf het account of een ander apparaat
    // geeft 'alles' als het account ook leeg is, 'later' als dat nog moet gebeuren en 'hier' als er geen account bij het spel zit
    async wis() { const p = met({ op: Date.now(), leeg: 1, spel: null }); clearTimeout(timer); try { localStorage.setItem(SLEUTEL, JSON.stringify(p)); } catch (e) {} if (!window.claude || !claude.use) return 'hier'; wacht = p; gewist = 0; const tot = Date.now() + 6000; schrijf(); while (!gewist && Date.now() < tot) await new Promise(r => setTimeout(r, 80)); if (mislukt && !wacht) { wacht = mislukt; mislukt = null; } return gewist ? 'alles' : 'later'; },
    get plek() { return plek; },
    // een andere plek. rust wacht tot de kennel van nu bij het account staat, hooguit vier tellen; neem zet de andere neer zoals hij was, met zijn eigen tijd
    async rust() { clearTimeout(timer); if (doc && gelezen) { const tot = Date.now() + 4000; schrijf(); while ((bezig || wacht) && Date.now() < tot) await new Promise(r => setTimeout(r, 40)); } beurt++; wacht = null; doc = null; gelezen = false; },
    neem(p, n) { plek = n; const t = klein(met(p ? { op: p.op, spel: p.spel } : { op: 0, spel: null })); for (;;) { try { localStorage.setItem(SLEUTEL, t); break; } catch (e) { if (!Fotos.ruim()) throw e; } } },
    // de twee andere plekken bij het account: [{ n, p }] of [{ n, op, leeg: 1 }]
    async anderen() { const uit = []; try { if (!window.claude || !claude.use) return uit; const [d, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = d && user && await user.id(); if (!id) return uit; for (const n of [0, 1, 2]) { if (n === plek) continue; const s = await d.doc(`data/users/${id}/${blad(n)}`).get(); if (!s.exists) continue; const q = s.data(); uit.push(q.leeg ? { n, op: q.op, leeg: 1 } : { n, p: geldig({ op: q.op, spel: JSON.parse(q.json) }) }); } } catch (e) { console.warn('Andere kennels bij het account niet te lezen', e); } return uit; },
    async anderLeeg(n) { try { if (!window.claude || !claude.use) return; const [d, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = d && user && await user.id(); if (id) await d.doc(`data/users/${id}/${blad(n)}`).set({ op: Date.now(), leeg: 1, json: 'null' }); } catch (e) { console.warn('Plek leegmaken bij het account lukte niet', e); } },
    async account(nieuwer) { // roept nieuwer(p) aan als het account een later spel heeft, en nieuwer(null) als de kennel op een ander apparaat gewist is
      const mijn = ++beurt; try { if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id || mijn !== beurt) return; doc = db.doc(`data/users/${id}/${blad(plek)}`); const s = await doc.get(); if (mijn !== beurt) return; /* intussen gewisseld van kennel */ if (s.exists) { const d = s.data(), p = geldig({ op: d.op, spel: JSON.parse(d.json) }), l = lokaal(); if (p && (!l || p.op > l.op)) nieuwer(p); else if (d.leeg && l && !l.leeg && d.op > l.op) { try { localStorage.setItem(SLEUTEL, JSON.stringify(met({ op: d.op, leeg: 1, spel: null }))); } catch (e) {} nieuwer(null); } else if (l && l.leeg && d.op < l.op && !wacht) wacht = l; } if (!(s.metadata && s.metadata.fromCache)) { gelezen = true; schrijf(); } } catch (e) { console.warn('Account niet bereikbaar', e); }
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
    terug(id, u) { const l = lijst(); if (l.includes(id) || l.length >= MAX) return; try { localStorage.setItem(sleutel(id), u); zetLijst([...l, id]); } catch (e) { los[id] = u; /* geen plek: dan blijft hij in het geheugen, zodat hij bij het wisselen van kennel toch meegaat */ } }, // een foto uit een kennelbestand
    get ids() { return [...lijst(), ...Object.keys(los)]; },
    haal(id) { if (!id) return ''; try { return los[id] || localStorage.getItem(sleutel(id)) || ''; } catch (e) { return los[id] || ''; } },
    ruim() { const l = lijst(); if (!l.length) return false; weg(l.shift()); zetLijst(l); return true; }, // de oudste foto weg; geeft false als er geen meer is
    wis() { for (const id of lijst()) weg(id); zetLijst([]); los = {}; }
  };
})();
