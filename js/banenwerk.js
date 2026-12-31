/* BanenWerk: wat er met de baaneditor (js/baaneditor.js) aan de renbanen is veranderd (wens van Jeroen, 29-12-2026: "een editor-programmaatje om de banen mee te kunnen aanpassen en te kunnen opslaan").
   VAST: aanpassingen die voor iedereen in het spel zitten. Een eigen aanpassing in deze browser of bij het account gaat voor.
   Een aanpassing: vorm (js/spel.js, zetBaan), reling, publiek, bomen, zonder, klossen, dingen (naam: wat er anders is, of weg) en nieuw (js/omgeving.js, bouw). Alle maten in meters. */
const BanenWerk = (() => {
  const VAST = {/*VAST*/};
  const SL = 'red-palulu-banen-1', LEEG = Object.freeze({}), proef = {}; let eigen = {}, col = null;
  /* ---------- een aanpassing van buiten (bestand, account) wordt helemaal nagekeken: alleen bekende namen, en getallen binnen de perken ---------- */
  const VORM = { L: [15, 130], R: [30, 70], f: [.05, .95], m: [250, 419], lang: [421, 600], hoek: [0, 2.6] }, getal = (x, a, b) => Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : undefined;
  const MAAT = { x: [-250, 250], z: [-250, 250], ry: [-7, 7], w: [1, 80], d: [1, 80], h: [.2, 25], y: [0, 3], rh: [.1, 6], over: [0, 3], ramen: [0, 14], deur: [-1, 14], plint: [0, 3], n: [0, 300], st: [1, 12], b: [0, 2], rx: [.5, 130], rz: [.5, 130], br: [.2, 14], rand: [0, 6], dekt: [0, 1], glad: [0, 1], gaas: [0, 1], berk: [0, 1], m: [0, 40], id: [1, 1e6], _: [0, 2147483647], weg: [0, 1] };
  const SOORT = ['huis', 'jury', 'toren', 'tribune', 'podium', 'caravan', 'auto', 'parkeer', 'parasol', 'doel', 'boom', 'bosvak', 'vlek', 'pad', 'veld', 'haag', 'hek', 'water', 'reling', 'lint', 'publiek', 'baas', 'vlag', 'leeg', 'opening'], KEUS = { muur: /^(steen|hout|#[0-9a-f]{6})$/, dak: /^(zadel|plat|golf|les)$/, grond: /^(beton|asfalt|grind|rood|zand|aarde)$/, kijk: /^(baan|rond)$/ }, KLEUR = /^#[0-9a-f]{6}$/i;
  const punten = (l, min) => Array.isArray(l) && l.length >= min && l.length <= 80 && l.every(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1])) ? l.map(q => [getal(q[0], -250, 250), getal(q[1], -250, 250)]) : undefined;
  function ding(o, s) {
    const u = {}; for (const k in MAAT) if (k !== 'h' || !Array.isArray(o.h)) { const v = getal(o[k], ...MAAT[k]); if (v !== undefined) u[k] = v; } if (Array.isArray(o.h) && o.h.length === 2 && o.h.every(Number.isFinite)) u.h = o.h.map(x => getal(x, 1, 25));
    for (const k in KEUS) if (typeof o[k] === 'string' && KEUS[k].test(o[k])) u[k] = o[k]; for (const k of ['kl', 'dk', 'kozijn', 'dkl']) if (typeof o[k] === 'string' && KLEUR.test(o[k])) u[k] = o[k]; if (s === 'vlag' && o.kl === 'be') u.kl = 'be'; if (typeof o.naam === 'string') u.naam = o.naam.slice(0, 18);
    const p = punten(o.p, s === 'water' || s === 'veld' ? 3 : 2); if (p) u.p = p; return u;
  }
  const LIJN = ['pad', 'veld', 'haag', 'hek', 'water', 'reling', 'lint'];
  // wat elk nieuw ding minstens moet hebben, anders zou de baan niet gebouwd kunnen worden
  const NODIG = { huis: { w: 8, d: 5 }, tribune: { w: 10, kl: '#a5302c' }, parkeer: { n: 6 }, boom: { h: 10 }, bosvak: { rx: 10, rz: 6, n: 20 }, vlek: { rx: 5, rz: 3, grond: 'aarde' }, pad: { br: 2.6, grond: 'grind' }, veld: { grond: 'grind' }, publiek: { n: 12 }, leeg: { rx: 5, rz: 4 }, opening: { rx: 2 }, jury: { w: 5.6, d: 4.4 } };
  function schoon(w) {
    if (!w || typeof w !== 'object' || Array.isArray(w)) return null; const u = {}, v = w.vorm, r = w.reling, p = w.publiek;
    if (v && typeof v === 'object') { const q = {}; for (const k in VORM) { const x = getal(v[k], ...VORM[k]); if (x !== undefined) q[k] = x; } if ('naast' in v) q.naast = Array.isArray(v.naast) && v.naast.length === 2 && v.naast.every(Number.isFinite) ? [getal(v.naast[0], 10, 90), getal(v.naast[1], -.4, .4)] : 0; if ('extra' in v) q.extra = Array.isArray(v.extra) && v.extra.slice(0, 2).every(Number.isFinite) ? [getal(v.extra[0], 5, 90), getal(v.extra[1], 0, 2.6), 1] : 0; if (Object.keys(q).length) u.vorm = q; }
    if (r && typeof r === 'object') { const q = {}; for (const [k, l] of [['bin', ['reling', 'lint', 'geen']], ['bui', ['reling', 'haag', 'lint', 'geen']], ['voor', ['borden', 'haag', 'reling', 'geen']]]) if (l.includes(r[k])) q[k] = r[k]; for (const k of ['binH', 'buiH', 'voorH']) { const x = getal(r[k], .15, 2.5); if (x) q[k] = x; } for (const k of ['binK', 'buiK']) if (typeof r[k] === 'string' && KLEUR.test(r[k])) q[k] = r[k]; if (Object.keys(q).length) u.reling = q; }
    if (p && typeof p === 'object') { const q = {}; for (const k of ['fin', 'rond', 'hond']) { const x = getal(p[k], 0, 2); if (x !== undefined && x !== 1) q[k] = x; } if (Object.keys(q).length) u.publiek = q; }
    { const x = getal(w.bomen, 0, 2); if (x !== undefined && x !== 1) u.bomen = x; } if (Array.isArray(w.zonder)) { const z = ['borden', 'parasols', 'vlaggen'].filter(k => w.zonder.includes(k)); if (z.length) u.zonder = z; }
    if (w.dingen && typeof w.dingen === 'object') { const q = {}; let n = 0; for (const k of Object.keys(w.dingen)) if (/^[a-z]+(\d+|@-?[\d.]+,-?[\d.]+)$/.test(k) && w.dingen[k] && typeof w.dingen[k] === 'object' && n++ < 900) q[k] = ding(w.dingen[k], k.match(/^[a-z]+/)[0]); if (n) u.dingen = q; }
    if (Array.isArray(w.nieuw)) { const l = [], ids = new Set(); for (const o of w.nieuw.slice(0, 600)) { if (!o || !SOORT.includes(o.s)) continue; const q = { ...NODIG[o.s], ...ding(o, o.s), s: o.s }; if (LIJN.includes(o.s) ? !q.p : !Number.isFinite(q.x) || !Number.isFinite(q.z)) continue; q.id = Math.round(q.id || 1); while (ids.has(q.id)) q.id++; ids.add(q.id); l.push(q); } if (l.length) u.nieuw = l; }
    // eigen klossen (wens van Jeroen, 30-12-2026): [deel van de ronde, hoe ver erin van 0 tot 1, meters buiten de reling]. Zonder `klossen` liggen ze waar het spel ze legt (KLOSPLEK in js/spel.js)
    if (Array.isArray(w.klossen)) u.klossen = w.klossen.filter(q => Array.isArray(q) && [0, 1, 2, 3].includes(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2])).slice(0, 40).map(q => [q[0], getal(q[1], 0, 1), getal(q[2], .5, 9)]);
    return Object.keys(u).length ? u : null;
  }
  const lokaal = () => { try { const q = JSON.parse(localStorage.getItem(SL) || '{}'), u = {}; for (const id in q) if (Spel.BANEN[id] && q[id] && Number.isFinite(q[id].op)) u[id] = { op: q[id].op, w: schoon(q[id].w) }; return u; } catch (e) { return {}; } };
  const schrijf = () => { try { localStorage.setItem(SL, JSON.stringify(eigen)); return true; } catch (e) { return false; } };
  let gewoon = false; /* de ren van de week loopt op de banen uit het spel, voor iedereen gelijk */ const van = id => gewoon ? VAST[id] || LEEG : proef[id] || (eigen[id] ? eigen[id].w || LEEG : VAST[id] || LEEG), pas = id => Spel.zetBaan(id, van(id).vorm);
  eigen = lokaal(); for (const id in Spel.BANEN) pas(id);
  const naar = async id => { if (!col || !eigen[id]) return col ? 'account' : 'hier'; try { await col.doc(id).set({ op: eigen[id].op, json: JSON.stringify(eigen[id].w) }); return 'account'; } catch (e) { console.warn('Baan bewaren bij account lukte niet', e); return 'hier'; } };
  /* ---------- versies: een baan bewaren onder een naam, en één ervan als standaard (wens van Jeroen, 30-12-2026: "je moet kunnen saven en een default kunnen laden en een default instellen") ----------
     Ze staan los van de baan die het spel gebruikt. V = { baan: { std, op, l: { id: { op, naam, w } of { op, weg } } } }. std is de id van een versie, of 'spel' voor de baan uit het spel.
     Bij het account één document per versie, en std-<baan> voor de standaard. Iets dat weg is blijft als merk staan, anders zet een ander apparaat het terug. */
  const VL = 'red-palulu-banen-versies-1', MAX = 30, VID = /^[a-z0-9]{4,24}$/; let V = {}, vcol = null, hoor = null;
  const naamVan = n => String(n ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40), vak = id => V[id] ||= { std: 'spel', op: 0, l: {} };
  const versie = q => q && Number.isFinite(q.op) ? q.weg ? { op: q.op, weg: 1 } : naamVan(q.naam) ? { op: q.op, naam: naamVan(q.naam), w: schoon(q.w) || {} } : null : null;
  const schrijfV = () => { try { localStorage.setItem(VL, JSON.stringify(V)); return true; } catch (e) { return false; } };
  try { const q = JSON.parse(localStorage.getItem(VL) || '{}'); for (const id in q) if (Object.hasOwn(Spel.BANEN, id) && q[id]) { const v = vak(id); if (Number.isFinite(q[id].op) && (q[id].std === 'spel' || VID.test(q[id].std))) { v.std = q[id].std; v.op = q[id].op; } for (const k in q[id].l || {}) { const x = VID.test(k) && versie(q[id].l[k]); if (x) v.l[k] = x; } } } catch (e) { V = {}; }
  const stuur = async (doc, d) => { if (!vcol) return 'hier'; try { await vcol.doc(doc).set(d); return 'account'; } catch (e) { console.warn('Versie bewaren bij account lukte niet', e); return 'hier'; } };
  const stuurV = (id, k) => { const x = V[id].l[k]; return stuur(`${id}-${k}`, x.weg ? { baan: id, v: k, op: x.op, weg: 1 } : { baan: id, v: k, op: x.op, naam: x.naam, json: JSON.stringify(x.w) }); }, stuurStd = id => stuur(`std-${id}`, { baan: id, op: V[id].op, std: V[id].std });
  const versies = id => Object.entries(V[id]?.l || {}).filter(x => !x[1].weg).map(([k, x]) => ({ id: k, naam: x.naam, op: x.op, w: x.w })).sort((a, b) => b.op - a.op);
  const std = id => { const s = V[id]?.std; return s && V[id].l[s] && !V[id].l[s].weg ? s : 'spel'; };
  async function versiesBij() {
    const s = await vcol.get(), er = new Set(), vers = !(s.metadata && s.metadata.fromCache); let anders = false;
    for (const d of s.docs) {
      const q = d.data(), id = q.baan; er.add(d.id); if (!Object.hasOwn(Spel.BANEN, id) || !Number.isFinite(q.op)) continue; const v = vak(id);
      if (d.id === `std-${id}`) { if (q.op > v.op && (q.std === 'spel' || VID.test(q.std))) { v.std = q.std; v.op = q.op; anders = true; } else if (q.op < v.op) await stuurStd(id); continue; }
      if (!VID.test(q.v) || d.id !== `${id}-${q.v}`) continue; const oud = v.l[q.v]; if (oud && q.op < oud.op) { await stuurV(id, q.v); continue; } if (oud && q.op === oud.op) continue;
      let x = null; try { x = versie(q.weg ? q : { op: q.op, naam: q.naam, w: JSON.parse(q.json) }); } catch (e) { } if (x) { v.l[q.v] = x; anders = true; }
    }
    if (vers) for (const id in V) { if (V[id].op && !er.has(`std-${id}`)) await stuurStd(id); for (const k in V[id].l) if (!er.has(`${id}-${k}`)) await stuurV(id, k); }
    if (anders) { schrijfV(); hoor?.(); }
  }
  return {
    versies, std, MAX, VAST: id => VAST[id] || LEEG, naamVan, /* twee aanpassingen vergelijken */ zelfde: a => JSON.stringify(schoon(a) || {}), hoor(f) { hoor = f; }, metVersies: () => Object.keys(V).filter(id => versies(id).length),
    // voor de map op de pc (Banenmap in js/spelmap.js) en Renbaan laden (js/laden.js): elke opgeslagen baan en elke versie. neemVersie zet een nieuwere of onbekende versie uit de map in het spel
    voorMap: () => [...Object.keys(eigen).map(id => ({ baan: id, op: eigen[id].op, w: eigen[id].w || {} })), ...Object.keys(V).flatMap(id => versies(id).map(q => ({ baan: id, id: q.id, naam: q.naam, op: q.op, w: q.w })))],
    neemVersie(id, k, q) { const v = vak(id), oud = v.l[k], x = VID.test(k) && versie(q); if (!x || x.weg || !(oud && !oud.weg) && versies(id).length >= MAX) return false; v.l[k] = x; if (!schrijfV()) { if (oud) v.l[k] = oud; else delete v.l[k]; return false; } stuurV(id, k); return true; },
    // geeft { hoe: 'account', 'hier', 'vol' of 'veel', id }. Met k wordt die versie vervangen
    async zetVersie(id, naam, w, k) { const v = vak(id); if (!k && versies(id).length >= MAX) return { hoe: 'veel' }; k ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0'); const oud = v.l[k]; v.l[k] = versie({ op: Date.now(), naam: naamVan(naam) || 'Versie', w }); if (!schrijfV()) { if (oud) v.l[k] = oud; else delete v.l[k]; return { hoe: 'vol' }; } return { hoe: await stuurV(id, k), id: k }; },
    async wegVersie(id, k) { const v = vak(id), was = std(id) === k; if (!v.l[k]) return; v.l[k] = { op: Date.now(), weg: 1 }; if (was) { v.std = 'spel'; v.op = Date.now(); } schrijfV(); await stuurV(id, k); if (was) await stuurStd(id); },
    async zetStd(id, k) { const v = vak(id), oud = { ...v }; v.std = k; v.op = Date.now(); if (!schrijfV()) { v.std = oud.std; v.op = oud.op; return 'vol'; } return stuurStd(id); },
    // zonder eigen aanpassingen, tot het weer uit gaat. Geeft waar als er daardoor een baan anders is
    gewoon(aan) { if (gewoon === !!aan) return false; gewoon = !!aan; for (const id in Spel.BANEN) pas(id); return Object.keys(eigen).some(id => eigen[id].w || VAST[id]); },
    van, /* zoals hij is opgeslagen, los van wat er in de editor staat */ bewaard: id => eigen[id]?.w || VAST[id] || LEEG, schoon, SOORT, LIJN, get eigen() { return Object.keys(eigen).filter(id => eigen[id].w); }, heeft: id => van(id) !== LEEG,
    // proef: laat een aanpassing zien zonder hem te bewaren. Zonder w weer weg
    proef(id, w) { if (w) proef[id] = w; else delete proef[id]; pas(id); },
    // bewaren in deze browser en, als het kan, bij het account. Geeft 'account', 'hier' of 'vol'
    async bewaar(id, w) { eigen[id] = { op: Date.now(), w: schoon(w) }; delete proef[id]; pas(id); if (!schrijf()) return 'vol'; return naar(id); },
    // roept klaar(ids) aan met de banen die op een ander apparaat later zijn aangepast
    async account(klaar) {
      try { if (!self.claude || !claude.use) return; const db = await claude.use('db'); if (!db) return; col = db.collection('renbanen'); const s = await col.get(), nieuw = [], er = new Set(); for (const d of s.docs) { const q = d.data(), id = d.id; er.add(id); if (!Spel.BANEN[id] || !Number.isFinite(q.op)) continue; if (!eigen[id] || q.op > eigen[id].op) { let w = null; try { w = schoon(JSON.parse(q.json)); } catch (e) { continue; } eigen[id] = { op: q.op, w }; if (!proef[id]) { pas(id); nieuw.push(id); } } else if (q.op < eigen[id].op) await naar(id); }
        if (!(s.metadata && s.metadata.fromCache)) for (const id in eigen) if (!er.has(id)) await naar(id); if (nieuw.length) { schrijf(); klaar?.(nieuw); } vcol = db.collection('renbaanversies'); await versiesBij(); } catch (e) { console.warn('Banen bij account niet bereikbaar', e); }
    }
  };
})();
