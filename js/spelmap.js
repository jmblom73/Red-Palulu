/* De map van het spel (wens van Jeroen, 30-12-2026: "zet savegames in een map 'Opgeslagen kennels' dichtbij of in de spelmap", en zoiets ook voor de herhalingen).
   Een browser mag niet zelf een map op de computer uitkiezen. De speler wijst daarom één keer de map van het spel aan, en het spel maakt daarin vier mappen: Opgeslagen kennels, Opgeslagen herhalingen, Opgeslagen banen en Opgeslagen cijfers (die laatste twee op verzoek van Jeroen, 31-12-2026).
   De browser onthoudt welke map het was (IndexedDB) en vraagt later soms nog of het mag. Dit kan alleen in Chrome en Edge op een pc: niet binnen claude.ai, op een telefoon of op de televisie. Daar blijft het bij Downloads en de lijst in het spel. */
const Spelmap = (() => {
  const KENNELS = 'Opgeslagen kennels', HERS = 'Opgeslagen herhalingen', BANEN = 'Opgeslagen banen', CIJFERS = 'Opgeslagen cijfers'; let h = null, bezig = null, gezien = null;
  const bak = (soort, f) => new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-map', 1); r.onupgradeneeded = () => r.result.createObjectStore('map'); r.onerror = () => nee(r.error); r.onsuccess = () => { const D = r.result, T = D.transaction('map', soort), q = f(T.objectStore('map')); T.oncomplete = () => { D.close(); ja(q.result); }; T.onerror = T.onabort = () => { D.close(); nee(T.error); }; }; });
  const map = soort => h.getDirectoryHandle(soort, { create: true });
  return {
    KENNELS, HERS, BANEN, CIJFERS, UITLEG: `Wijs dan één keer de map van je spel aan, op je pc is dat waarschijnlijk <b>Red Palulu</b>. Het spel maakt daarin zelf de mappen <b>${KENNELS}</b>, <b>${HERS}</b>, <b>${BANEN}</b> en <b>${CIJFERS}</b>.`,
    get kan() { return !window.claude?.use && self === top && !Kennelbestand.mobiel && typeof self.showDirectoryPicker === 'function'; },
    get naam() { return h && this.kan ? h.name : ''; }, get greep() { return h; }, /* een van de mappen daarin, of anders de map zelf */ deel: soort => map(soort).catch(() => h),
    laad: () => bezig ||= bak('readonly', s => s.get('hier')).then(x => { h = x || null; }, () => {}),
    // de speler wijst de map aan: '' als het gelukt is, 'stop' bij annuleren, en anders wat er mis is
    async kies() {
      let d; try { d = await showDirectoryPicker({ id: 'red-palulu-map', mode: 'readwrite', startIn: h || 'desktop' }); } catch (e) { if (e?.name === 'AbortError') return 'stop'; console.warn(e); return 'Deze browser laat hier geen map kiezen.'; }
      if (/^opgeslagen (kennels|herhalingen|banen|cijfers)$/i.test(d.name)) return `Dat is de map ${d.name} zelf. Kies de map waar die in staat, dus de map van je spel.`;
      try { for (const m of [KENNELS, HERS, BANEN, CIJFERS]) await d.getDirectoryHandle(m, { create: true }); } catch (e) { console.warn(e); return 'In die map mag het spel niets opslaan. Kies een andere.'; }
      h = d; try { await bak('readwrite', s => s.put(d, 'hier')); } catch (e) { console.warn(e); /* dan geldt hij tot je het spel sluit */ } gezien = d; for (const m of [Banenmap, Cijfermap]) m.vul(true).catch(console.warn); return '';
    },
    // mag het spel erbij? met vraag = true stelt de browser zo nodig de vraag; dat kan alleen meteen na een klik
    async mag(vraag) { if (!this.naam) return false; const o = { mode: 'readwrite' }; let ja = false; try { ja = await h.queryPermission(o) === 'granted' || !!vraag && await h.requestPermission(o) === 'granted'; } catch (e) { console.warn(e); }
      /* de eerste keer dat het mag: banen en cijfers die er nog niet in staan meteen meenemen */ if (ja && gezien !== h) { gezien = h; for (const m of [Banenmap, Cijfermap]) m.vul().catch(console.warn); } return ja; },
    async vergeet() { h = null; try { await bak('readwrite', s => s.delete('hier')); } catch (e) { /* dan niet */ } },
    // is de map weg of verplaatst, dan moet de speler hem opnieuw aanwijzen
    async fout(e) { console.warn(e); if (e?.name !== 'NotFoundError') return 'Opslaan in de map is niet gelukt.'; await this.vergeet(); return 'De map van je spel is niet gevonden. Is hij verplaatst? Kies hem dan opnieuw.'; },
    async bestaat(soort, naam) { try { await (await map(soort)).getFileHandle(naam + '.json'); return true; } catch (e) { if (e?.name === 'NotFoundError' && await h.getDirectoryHandle(soort).then(() => 1, () => 0)) return false; throw e; } },
    async zet(soort, naam, tekst) { const f = await (await map(soort)).getFileHandle(naam + '.json', { create: true }), w = await f.createWritable(); try { await w.write(tekst); await w.close(); } catch (e) { try { await w.abort(); } catch (g) { /* al dicht */ } throw e; } return naam + '.json'; },
    // alle bestanden in de map, met alleen het begin van de tekst: daar staat wat het is
    async lijst(soort) { const l = []; for await (const f of (await map(soort)).values()) if (f.kind === 'file' && /\.json$/i.test(f.name)) l.push(f.getFile().then(async g => ({ bestand: f.name, op: g.lastModified, begin: await g.slice(0, 4000).text() })).catch(() => null)); return (await Promise.all(l)).filter(Boolean).sort((a, b) => b.op - a.op); },
    async haal(soort, bestand) { return (await (await (await map(soort)).getFileHandle(bestand)).getFile()).text(); },
    async weg(soort, bestand) { await (await map(soort)).removeEntry(bestand); }
  };
})();

/* Opgeslagen banen en cijfers in die map (wens van Jeroen, 31-12-2026: "Ik wil dat opgeslagen banen ook in de map Saves terechtkomen, net als herhalingen en kennelvoortgang", en even later hetzelfde voor de cijfers).
   Eén bestand met hoe iets het laatst is opgeslagen (bij de banen één per baan), en van elke versie een eigen bestand. Het zijn gewone bestanden van de editor: met Bestand openen of Bestand kiezen gaan ze ook op een ander apparaat open.
   Voorin staat bij `kop` wat het is. Ligt er een ander bestand van de editor in de map, dan staat wat daarin zit er ook bij.
   Een stuk is { baan, id, naam, op, w }: baan alleen bij de banen, id en naam alleen bij een versie. */
const Stukkenmap = o => {
  const IS = new RegExp(`^\\s*\\{\\s*"soort"\\s*:\\s*"${o.soort}"`), ID = /^[a-z0-9]{4,24}$/; let M = {}, l = [], stand = '', beurt = Promise.resolve();
  // M onthoudt wat er al in de map is gezet. Wat de speler daar zelf weghaalt, komt zo niet vanzelf terug
  try { const q = JSON.parse(localStorage.getItem(o.sl) || '{}'); for (const k in q) if (Number.isFinite(q[k])) M[k] = q[k]; } catch (e) { M = {}; }
  const onthoud = () => { try { localStorage.setItem(o.sl, JSON.stringify(M)); } catch (e) { /* dan niet */ } }, sleutel = q => `${q.baan || ''}:${q.id || 'nu'}`;
  const inTekst = q => JSON.stringify(o.in(q, { ...(q.baan ? { baan: q.baan } : {}), ...(q.id ? { id: q.id, naam: q.naam } : {}), op: q.op }, { std: 'spel', l: [{ id: q.id, naam: q.naam, op: q.op, w: q.w }] }));
  // wat er in een bestand staat, nagekeken. null = het is geen bestand van deze soort
  const uitTekst = (t, op = Date.now()) => {
    let q; try { q = JSON.parse(t); } catch (e) { return null; } if (q?.soort !== o.soort) return null; const tijd = x => Number.isFinite(x) ? x : op;
    const vers = (x, baan) => Array.isArray(x?.l) ? x.l.slice(0, 60).flatMap(y => { const naam = o.werk.naamVan(y?.naam); return naam && y.w && typeof y.w === 'object' ? [{ ...(baan ? { baan } : {}), id: ID.test(y.id) ? y.id : '', naam, w: o.werk.schoon(y.w) || {}, op: tijd(y.op), std: y.id === x.std }] : []; }) : [];
    const r = o.uit(q, vers).map(x => ({ ...x, w: o.werk.schoon(x.w) || {}, op: x.op ?? tijd(q.kop?.op), versie: !!x.naam })); for (const x of r) x.los = !!q.kop && r.length === 1; return r;
  };
  const lees = async () => { l = (await Promise.all((await Spelmap.lijst(o.map)).filter(f => IS.test(f.begin)).slice(0, 400).map(async f => { try { return (uitTekst(await Spelmap.haal(o.map, f.bestand), f.op) || []).map(x => ({ ...x, bestand: f.bestand })); } catch (e) { return []; } }))).flat(); return l; };
  const van = q => l.find(x => x.los && x.baan === q.baan && (q.id ? x.id === q.id : !x.versie));
  async function schrijf(q, al) {
    let naam = al?.bestand.replace(/\.json$/i, ''); if (!naam) { const basis = Kennelbestand.schoon(o.naam(q), 110); naam = basis; for (let n = 2; await Spelmap.bestaat(o.map, naam); n++) naam = `${basis} (${n})`; }
    const bestand = await Spelmap.zet(o.map, naam, inTekst(q)); l = l.filter(x => x !== al); l.push({ ...q, versie: !!q.id, bestand, los: true }); M[sleutel(q)] = q.op; onthoud();
  }
  // alles wat nieuwer is dan wat er in de map staat, daar neerzetten. Met alles ook wat er eerder al eens stond, voor een nieuwe map
  async function werk(alles) {
    if (!Spelmap.naam) return 0; await lees(); let n = 0;
    for (const q of o.werk.voorMap()) {
      const al = van(q), k = sleutel(q); if (al && al.op >= q.op) { if (q.id && al.op > q.op) o.neem(q.id, al); if (!(M[k] >= al.op)) { M[k] = al.op; onthoud(); } continue; }
      if (!al && (!alles && M[k] >= q.op || !q.id && !Object.keys(q.w).length)) continue; await schrijf(q, al); n++;
    }
    return n;
  }
  const omstebeurt = f => { const p = beurt.then(f, f); beurt = p.catch(() => {}); return p; };
  return {
    MAP: o.map, uitTekst, get l() { return l; }, get stand() { return stand; },
    vul: alles => omstebeurt(() => werk(alles)),
    // kijken en bijwerken. vraag = true mag de browser om toestemming laten vragen, en kan alleen meteen na een klik. Geeft '' of wat er mis is
    async bij(vraag) { if (!Spelmap.naam) { l = []; stand = ''; return ''; } if (!await Spelmap.mag(vraag)) { l = []; stand = 'dicht'; return vraag ? 'De browser geeft geen toestemming voor de map van je spel.' : ''; } try { await this.vul(); stand = 'open'; return ''; } catch (e) { l = []; stand = ''; return Spelmap.fout(e); } },
    // het bestand van een versie weggooien; zit er meer in het bestand, dan blijft het staan
    weg: (baan, id) => omstebeurt(async () => { const q = van({ baan, id }); if (!q) return false; await Spelmap.weg(o.map, q.bestand); l = l.filter(x => x !== q); return true; }),
    heeft: (baan, id) => !!van({ baan, id }),
    // wat in de map staat en nog niet in het spel, nieuwste eerst. Het id begint met map: en kan dus nooit gelijk zijn aan dat van een versie; het echte staat in vid
    extra(baan) { const er = o.werk.versies(baan), z = o.werk.zelfde, nu = z(o.nu(baan)); return l.filter(q => q.baan === baan && (q.versie ? !er.some(v => v.id === q.id || v.naam === q.naam && z(v.w) === z(q.w)) : z(q.w) !== nu)).sort((a, c) => c.op - a.op).map((q, i) => ({ ...q, vid: q.id, id: 'map:' + i, naam: q.versie ? q.naam : LAATST, map: 1 })); }
  };
}, LAATST = 'Laatst opgeslagen';
const Banenmap = Stukkenmap({
  sl: 'red-palulu-banen-map-1', soort: 'red-palulu-banen', map: Spelmap.BANEN, werk: BanenWerk, nu: BanenWerk.bewaard, neem: (id, q) => BanenWerk.neemVersie(q.baan, id, q), naam: q => Spel.BANEN[q.baan].n + (q.id ? ` - ${q.naam}` : ''),
  in: (q, kop, vs) => ({ soort: 'red-palulu-banen', v: 1, kop, banen: q.id ? {} : { [q.baan]: q.w }, ...(q.id ? { versies: { [q.baan]: vs } } : {}) }),
  uit: (q, vers) => { const obj = x => x && typeof x === 'object' ? x : {}, ken = x => Object.keys(obj(x)).filter(k => Object.hasOwn(Spel.BANEN, k)); return [...ken(q.banen).map(baan => ({ baan, w: q.banen[baan] })), ...ken(q.versies).flatMap(baan => vers(q.versies[baan], baan))]; }
});
const Cijfermap = Stukkenmap({
  sl: 'red-palulu-cijfers-map-1', soort: 'red-palulu-cijfers', map: Spelmap.CIJFERS, werk: CijferWerk, nu: () => CijferWerk.bewaard, neem: (id, q) => CijferWerk.neemVersie(id, q), naam: q => q.id ? q.naam : LAATST,
  // de namen staan erbij voor wie het bestand zelf opent; het spel leest ze niet
  in: (q, kop, vs) => ({ soort: 'red-palulu-cijfers', versie: 1, kop, cijfers: q.id ? {} : q.w, namen: Object.fromEntries(Object.keys(q.w).map(p => { const i = CijferLijst.op[p]; return [p, i.h ? `${CijferLijst.NAAM[i.h]}, ${i.n.toLowerCase()}` : i.n]; })), ...(q.id ? { versies: vs } : {}) }),
  uit: (q, vers) => { const l = vers(q.versies), c = q.cijfers && typeof q.cijfers === 'object' ? q.cijfers : {}; return [...(Object.keys(c).length || !l.length ? [{ w: c }] : []), ...l]; }
});
