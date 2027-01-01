/* Herhalingen bewaren (wens van Jeroen, 29-12-2026: "Herhaling die je alleen in het spel nakijkt"), en de kennel met foto's en herhalingen in één bestand zetten om mee te nemen naar een ander apparaat.
   Een herhaling is geen film: van elke hond wordt per stap bewaard waar hij was en wat hij deed. Het spel tekent de ren daarna opnieuw, dus elke camera, slow motion en spoelen werken gewoon. Ongeveer 100 kB per ren, in IndexedDB. */
const Herhaling = (() => {
  const MAX = 40, FIJN = 1e4, NIET = new Set(['band', 'bron', 'bronOud', 'bronLog', 'baan', 'd', 'klaar', 'log', 'foto', 'wacht', 'wacht0', 'naloop', 'uitloop', 'op', 'mij', 'volg', 'zand', 'klep', 'j', 'sprong', 'bak', 'oog', 'vast', 'vastU', 'hef', 'erT', 'beetcam', 'beetT', 'haasS', 'haasV']), OOK = new Set(['hb', 'haas', 'weer', 'plassen', 'breuk', 'ont', 'k']);
  const kopie = x => JSON.parse(JSON.stringify(x));
  // alleen losse waarden en de paar vakjes die de ren nodig heeft; geen 3D-dingen en geen verwijzingen naar andere honden
  const kaal = (o, niet) => { const r = {}; for (const k of Object.keys(o)) { const x = o[k], t = typeof x; if (niet && NIET.has(k) || x === undefined || t === 'function') continue; if (x === null || t === 'boolean' || t === 'string' && x.length < 400 || t === 'number' && isFinite(x)) r[k] = x; else if (t === 'object' && OOK.has(k)) r[k] = kopie(x); } return r; };
  const hond = h => { const r = {}; for (const k of Object.keys(h)) { if (['uitslagen', 'leer', 'tegen', 'boek', 'talent'].includes(k)) continue; const t = JSON.stringify(h[k]); if (t && (t.length < 600 || k === 'gen')) r[k] = JSON.parse(t); } return r; };
  // een rij waarden: één waarde als er niets verandert, anders verschillen in hele tienduizendsten, of een lijstje woorden met nummers
  const rij = l => { const a = l[0]; if (l.every(x => x === a)) return a === undefined ? {} : { c: a }; if (l.every(x => typeof x === 'number' && isFinite(x))) { let v = 0; return { n: l.map(x => { const q = Math.round(x * FIJN), r = q - v; v = q; return r; }) }; } const w = [], n = []; for (const x of l) { let i = w.findIndex(q => q.x === x); if (i < 0) i = w.push({ x }) - 1; n.push(i); } return { w, i: n }; };
  const uitRij = (r, n) => { if (r.n) { let v = 0; return r.n.map(x => (v += x) / FIJN); } if (r.w) return r.i.map(i => r.w[i].x); return Array(n).fill(r.c); };
  function pak(K) {
    const b = K.band || K.bron || K.bronOud; if (!b || !b.t.length) return null; const n = b.t.length, stap = Math.max(1, Math.round(n / (b.t[n - 1] * 62))), ix = []; for (let i = 0; i < n; i++) if (i % stap === 0 || i === n - 1) ix.push(i);
    const velden = [...Spel.BAND, 'wie'];
    return { v: 1, k: kaal(K, 1), baan: kopie(K.baan), log: K.log.map(q => ({ ...kaal(q), ...(q.wie && typeof q.wie === 'object' ? { wie: { naam: q.wie.naam, i: q.wie.i } } : {}) })), klaar: K.klaar.map(d => d.i), d: K.d.map(d => ({ ...kaal(d), h: hond(d.h) })), d0: b.d0.map(d => kaal(d)), haas0: { ...b.haas0 }, velden, n: ix.length, t: rij(ix.map(i => b.t[i])), haas: [0, 1, 2].map(m => rij(ix.map(i => b.haas[i * 3 + m]))), b: K.d.map((_, i) => velden.map((_, m) => rij(ix.map(j => b.d[j][i][m])))) };
  }
  function uit(p) {
    const K = Object.create(Spel.Koers.prototype), n = p.n, B = Spel.BAND, basis = Spel.BANEN[p.baan.id], echt = basis && (p.k.afstand > 420 ? Spel.langs(basis) : basis), haas = p.haas.map(r => uitRij(r, n));
    // is de baan sindsdien veranderd, dan loopt de herhaling op de baan zoals hij toen was
    Object.assign(K, kopie(p.k), { baan: echt && JSON.stringify(echt) === JSON.stringify(p.baan) ? echt : kopie(p.baan), log: kopie(p.log) }); K.d = p.d.map(d => kopie(d)); K.klaar = p.klaar.map(i => K.d[i]);
    const kol = p.b.map(l => { const o = {}; l.forEach((r, m) => { o[p.velden[m]] = uitRij(r, n); }); return o; }), t = uitRij(p.t, n), d = [];
    for (let j = 0; j < n; j++) d.push(kol.map((o, i) => { const x = B.map(k => o[k] ? o[k][j] : p.d0[i][k]); x.push(o.wie ? o.wie[j] : -1); return x; }));
    const h = []; for (let j = 0; j < n; j++) h.push(haas[0][j], haas[1][j], haas[2][j]);
    K.band = { t, haas: h, d, haas0: { ...p.haas0 }, d0: p.d0.map((q, i) => ({ ...kopie(q), h: K.d[i].h })) }; return K;
  }
  // inpakken en uitpakken met de zipper van de browser zelf
  const stroom = async (data, S) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(S)).arrayBuffer());
  const zip = async o => { const t = new TextEncoder().encode(JSON.stringify(o)); return self.CompressionStream ? stroom(t, new CompressionStream('gzip')) : t; };
  const pakUit = async u => { u = new Uint8Array(u); return JSON.parse(new TextDecoder().decode(u[0] === 31 && u[1] === 139 ? await stroom(u, new DecompressionStream('gzip')) : u)); };
  // de bewaarplaats: 'kop' is de lijst, 'band' de rennen zelf
  let db = null; const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kop', { keyPath: 'id' }); r.result.createObjectStore('band'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
  const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction(['kop', 'band'], soort); let r = f(T.objectStore('kop'), T.objectStore('band')); T.oncomplete = () => ja(r && 'result' in r ? r.result : r); T.onerror = T.onabort = () => nee(T.error); }); };
  const lijst = async () => (await doe('readonly', k => k.getAll())).sort((a, b) => b.op - a.op);
  const zetWeg = (kop, u) => doe('readwrite', (k, b) => { k.put(kop); b.put(u, kop.id); });
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, vanB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  /* in de map Opgeslagen herhalingen is elke ren een los bestand, met voorin wat het is; zo leest het spel de lijst zonder alles te openen */
  const inTekst = (kop, u) => `{"redpalulu":1,"soort":"herhaling","kop":${JSON.stringify({ ...kop, map: undefined })},"u":"${b64(new Uint8Array(u))}"}`;
  const kopVan = t => { const m = /^\{"redpalulu":1,"soort":"herhaling","kop":(\{.*?\}),"u":"/s.exec(t); try { const k = m && JSON.parse(m[1]); return k && /^[a-z0-9]+$/.test(k.id) && typeof k.bn === 'string' && isFinite(k.dag) ? k : null; } catch (e) { return null; } };
  const mapNaam = k => Kennelbestand.schoon(`${k.bn} ${k.afstand} m - ${k.naam || 'ren'}${k.vrij ? ' (vrije modus)' : ''} - ${Spel.datum(+k.dag)}`, 110);
  const mapLijst = async () => (await Spelmap.lijst(Spelmap.HERS)).map(q => ({ kop: kopVan(q.begin), bestand: q.bestand })).filter(q => q.kop).map(q => ({ ...q.kop, bestand: q.bestand }));
  async function naarMap(kop, u) { const basis = mapNaam(kop); let naam = basis; for (let n = 2; await Spelmap.bestaat(Spelmap.HERS, naam); n++) naam = `${basis} (${n})`; return Spelmap.zet(Spelmap.HERS, naam, inTekst(kop, u)); }
  return {
    MAX, pak, uit, lijst, zip, mapLijst, naarMap,
    // herhalingen die nog niet in de map staan, daar alsnog neerzetten; wat de speler zelf uit de map haalde, komt niet terug
    async vulMap(alles) { const er = new Set((await mapLijst()).map(q => q.id)); let n = 0; for (const kop of await lijst()) { if (er.has(kop.id) || !alles && kop.map) continue; const u = await doe('readonly', (k, b) => b.get(kop.id)); if (!u) continue; await naarMap(kop, u); await doe('readwrite', k => k.put({ ...kop, map: 1 })); n++; } return n; },
    async uitMap(bestand) { const t = await Spelmap.haal(Spelmap.HERS, bestand), p = kopVan(t.slice(0, 4000)) && JSON.parse(t); return p ? uit(await pakUit(vanB64(p.u))) : null; },
    isHerhaling: t => !!kopVan(String(t).slice(0, 4000)),
    // met een map komt de ren in het spel en als bestand in de map; is het spel vol, dan alleen in de map. Geeft { id, map, fout } of 'vol' of ''
    async bewaar(K, kop, map) { const vol = (await lijst()).length >= MAX; if (vol && !map) return 'vol'; const p = pak(K); if (!p) return ''; const u = await zip(p), id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), q = { ...kop, id, op: Date.now(), kb: Math.ceil(u.length / 1024) }; let r = { id }; if (map) try { r.map = await naarMap(q, u); } catch (e) { if (vol) throw e; r.fout = e; } if (!vol) await zetWeg(r.map ? { ...q, map: 1 } : q, u); return r; },
    async haal(id) { const u = await doe('readonly', (k, b) => b.get(id)); return u ? uit(await pakUit(u)) : null; }, uitZip: async u => uit(await pakUit(u)) /* voor js/jaarband.js */,
    weg: id => doe('readwrite', (k, b) => { k.delete(id); b.delete(id); }), wis: () => doe('readwrite', (k, b) => { k.clear(); b.clear(); }),
    // alles in één bestand
    async bestand(p) { let l = []; if (!p.kaal /* een reservekopie in het spel zelf: daar staan de herhalingen al */) try { l = await lijst(); } catch (e) { /* dan zonder herhalingen */ } const h = []; for (const kop of l) { const u = await doe('readonly', (k, b) => b.get(kop.id)); if (u) h.push({ kop, u: b64(new Uint8Array(u)) }); } const f = {}; for (const q of p.spel.album || []) { const x = q.f && Fotos.haal(q.f); if (x) f[q.f] = x; } for (const q of p.spel.honden) { const id = q.talent?.foto, x = id && Fotos.haal(id); if (x) f[id] = x; } return JSON.stringify({ redpalulu: 1, ...(p.kort ? { kort: p.kort } : {}), ...(p.reserve ? { reserve: p.reserve } : {}) /* aan dit kenmerk ziet js/reserve.js dat het bestand van hemzelf is */, op: p.op, spel: p.spel, fotos: f, rol: await Fotorol.pak(p.spel).catch(() => ({})), herhalingen: h, uitdagingen: Uitdaging.pak(), krant: Leesmap.pak(p.spel), banden: p.kaal ? [] : await Jaarband.pak(p.spel) /* je jaren op de videoband */ }); },
    lees(t) { let p; try { p = JSON.parse(t); } catch (e) { return null; } const s = p && p.redpalulu === 1 && p.spel; return s && s.v === 1 && Array.isArray(s.honden) && s.honden.length && s.honden.every(h => h && h.gen && typeof h.naam === 'string') && Array.isArray(s.bekers) && isFinite(s.t) && typeof s.kennel === 'string' ? p : null; },
    async zetTerug(p) { Leesmap.terug(p.krant, p.spel); let n = 0, mis = 0; for (const [id, u] of Object.entries(p.fotos || {})) if (/^data:image\/(jpeg|webp|png);base64,[\w+/=]+$/.test(u) && /^[a-z0-9]+$/.test(id)) Fotos.terug(id, u); await Fotorol.terug(p.rol).catch(() => {}); await Jaarband.terug(p.banden, p.spel); let er; try { er = new Set((await lijst()).map(q => q.id)); } catch (e) { return { n, mis: (p.herhalingen || []).length }; } for (const q of p.herhalingen || []) { if (!q.kop || !/^[a-z0-9]+$/.test(q.kop.id) || er.has(q.kop.id)) continue; if (er.size >= MAX) { mis++; continue; } try { await zetWeg(q.kop, vanB64(q.u)); er.add(q.kop.id); n++; } catch (e) { mis++; } } return { n, mis }; }
  };
})();
