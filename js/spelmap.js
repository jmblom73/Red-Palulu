/* De map van het spel (wens van Jeroen, 30-12-2026: "zet savegames in een map 'Opgeslagen kennels' dichtbij of in de spelmap", en zoiets ook voor de herhalingen).
   Een browser mag niet zelf een map op de computer uitkiezen. De speler wijst daarom één keer de map van het spel aan, en het spel maakt daarin twee mappen: Opgeslagen kennels en Opgeslagen herhalingen.
   De browser onthoudt welke map het was (IndexedDB) en vraagt later soms nog of het mag. Dit kan alleen in Chrome en Edge op een pc: niet binnen claude.ai, op een telefoon of op de televisie. Daar blijft het bij Downloads en de lijst in het spel. */
const Spelmap = (() => {
  const KENNELS = 'Opgeslagen kennels', HERS = 'Opgeslagen herhalingen'; let h = null, bezig = null;
  const bak = (soort, f) => new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-map', 1); r.onupgradeneeded = () => r.result.createObjectStore('map'); r.onerror = () => nee(r.error); r.onsuccess = () => { const D = r.result, T = D.transaction('map', soort), q = f(T.objectStore('map')); T.oncomplete = () => { D.close(); ja(q.result); }; T.onerror = T.onabort = () => { D.close(); nee(T.error); }; }; });
  const map = soort => h.getDirectoryHandle(soort, { create: true });
  return {
    KENNELS, HERS,
    get kan() { return !window.claude?.use && self === top && !Kennelbestand.mobiel && typeof self.showDirectoryPicker === 'function'; },
    get naam() { return h && this.kan ? h.name : ''; }, get greep() { return h; },
    laad: () => bezig ||= bak('readonly', s => s.get('hier')).then(x => { h = x || null; }, () => {}),
    // de speler wijst de map aan: '' als het gelukt is, 'stop' bij annuleren, en anders wat er mis is
    async kies() {
      let d; try { d = await showDirectoryPicker({ id: 'red-palulu-map', mode: 'readwrite', startIn: h || 'desktop' }); } catch (e) { if (e?.name === 'AbortError') return 'stop'; console.warn(e); return 'Deze browser laat hier geen map kiezen.'; }
      if (/^opgeslagen (kennels|herhalingen)$/i.test(d.name)) return `Dat is de map ${d.name} zelf. Kies de map waar die in staat, dus de map van je spel.`;
      try { await d.getDirectoryHandle(KENNELS, { create: true }); await d.getDirectoryHandle(HERS, { create: true }); } catch (e) { console.warn(e); return 'In die map mag het spel niets opslaan. Kies een andere.'; }
      h = d; try { await bak('readwrite', s => s.put(d, 'hier')); } catch (e) { console.warn(e); /* dan geldt hij tot je het spel sluit */ } return '';
    },
    // mag het spel erbij? met vraag = true stelt de browser zo nodig de vraag; dat kan alleen meteen na een klik
    async mag(vraag) { if (!this.naam) return false; const o = { mode: 'readwrite' }; try { return await h.queryPermission(o) === 'granted' || !!vraag && await h.requestPermission(o) === 'granted'; } catch (e) { console.warn(e); return false; } },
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
