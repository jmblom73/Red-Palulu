/* Kennels opslaan en terugvinden (wens van Jeroen, 30-12-2026: "laat me het opgeslagen bestand makkelijk vinden als ik kennel openen druk. Ook wil ik zelf een bestandsnaam kunnen kiezen als ik een kennel opsla").
   Van elke kennel die je opslaat blijft ook een kopie in het spel zelf (IndexedDB), met de naam die je koos. Bij Kennel openen staan die bovenaan, dus op dit apparaat hoef je geen bestand te zoeken.
   Mag het, zoals in Chrome en Edge op een pc buiten claude.ai, dan kiest de speler naam en map in het venster van de computer zelf. Dat venster gaat door `id` bij openen weer open in dezelfde map. Overal elders vraagt het spel de naam en gaat het bestand naar Downloads. */
const Kennelbestand = (() => {
  const MAX = 10, SOORT = [{ description: 'Kennel van Red Palulu', accept: { 'application/json': ['.json'] } }], VENSTER = { id: 'red-palulu-kennel', startIn: 'downloads', types: SOORT };
  let db = null, l = []; const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-kennels', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kop', { keyPath: 'id' }); r.result.createObjectStore('tekst'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
  const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction(['kop', 'tekst'], soort), r = f(T.objectStore('kop'), T.objectStore('tekst')); T.oncomplete = () => ja(r && 'result' in r ? r.result : r); T.onerror = T.onabort = () => nee(T.error); }); };
  const laad = async () => { try { l = (await doe('readonly', k => k.getAll())).sort((a, b) => b.op - a.op); } catch (e) { l = []; } return l; };
  const mobiel = navigator.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  // tekens die een computer niet in een bestandsnaam wil, gaan eruit; .json zet het spel er zelf achter
  const schoon = (n, max = 60) => { let t = String(n || '').normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/(\.json)+\s*$/i, '').replace(/\s+/g, ' ').trim().slice(0, max).replace(/^[. ]+|[. ]+$/g, ''); if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(t)) t = 'Kennel ' + t; return t; };
  const zelfde = (a, b) => a.localeCompare(b, 'nl', { sensitivity: 'accent' }) === 0;
  // wat er te openen valt: de bestanden in de map Opgeslagen kennels, aangevuld met wat alleen in het spel zelf staat
  let ml = []; const alles = () => [...ml, ...l.filter(q => !ml.some(m => zelfde(m.naam, q.naam))), ...Reserve.l.map(q => ({ ...q, reserve: 1 }))].sort((a, b) => b.op - a.op);
  return {
    MAX, laad, schoon, mobiel, get alles() { return alles(); },
    async laadMap() { ml = []; if (await Spelmap.mag()) ml = (await Spelmap.lijst(Spelmap.KENNELS)).map((q, i) => { const naam = q.bestand.replace(/\.json$/i, ''), k = q.begin.match(/^\{"redpalulu":1,"kort":("(?:[^"\\]|\\.)*")/); let kort = ''; try { kort = k ? JSON.parse(k[1]) : ''; } catch (e) { /* dan alleen de naam */ } return { id: 'map' + i, naam, bestand: q.bestand, op: q.op, kort: kort || l.find(x => zelfde(x.naam, naam))?.kort || '' }; }).filter((q, i, a) => i < 60); return ml; }, get l() { return l; },
    // kan de speler in het venster van de computer zelf een naam en een map kiezen?
    get venster() { return !window.claude?.use && !mobiel && self === top && typeof self.showSaveFilePicker === 'function'; },
    heeft: n => alles().some(q => zelfde(q.naam, n)),
    voorstel: (kennel, dag) => schoon(`${/red palulu/i.test(kennel) ? '' : 'Red Palulu - '}${kennel} - ${dag}`),
    // een kopie in het spel; dezelfde naam vervangt de vorige, en er blijven er tien
    async bewaar(naam, tekst, kort) { const id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), weg = l.filter(q => zelfde(q.naam, naam)).map(q => q.id), rest = l.filter(q => !weg.includes(q.id)); weg.push(...rest.slice(MAX - 1).map(q => q.id)); try { await doe('readwrite', (k, t) => { for (const w of weg) { k.delete(w); t.delete(w); } k.put({ ...kort, id, naam, op: Date.now() }); t.put(tekst, id); }); } catch (e) { console.warn(e); await laad(); return false; } await laad(); return true; },
    haal: id => { const m = ml.find(q => q.id === id); return Reserve.l.some(q => q.id === id) ? Reserve.haal(id) : m ? Spelmap.haal(Spelmap.KENNELS, m.bestand) : doe('readonly', (k, t) => t.get(id)); },
    // uit de map weggooien haalt ook de kopie in het spel weg, anders staat hij er meteen weer
    async weg(id) { if (Reserve.l.some(q => q.id === id)) return Reserve.weg(id); const m = ml.find(q => q.id === id); if (m) { await Spelmap.weg(Spelmap.KENNELS, m.bestand); ml = ml.filter(q => q !== m); id = l.find(q => zelfde(q.naam, m.naam))?.id; if (!id) return; } await doe('readwrite', (k, t) => { k.delete(id); t.delete(id); }); return laad(); },
    // opslaan via het venster van de computer: { naam }, { stop: 1 } als de speler annuleert, of null als het venster hier niet mag
    async viaVenster(voorstel, maak) { let h; try { h = await showSaveFilePicker({ ...VENSTER, ...(Spelmap.naam ? { startIn: Spelmap.greep } : {}), suggestedName: voorstel + '.json' }); } catch (e) { return e?.name === 'AbortError' ? { stop: 1 } : null; } const w = await h.createWritable(); try { const t = await maak(); await w.write(t); await w.close(); return { naam: schoon(h.name) || voorstel, bestand: h.name, tekst: t }; } catch (e) { try { await w.abort(); } catch (f) { /* al dicht */ } throw e; } },
    // een bestand kiezen: het venster begint in de map van de vorige keer en toont alleen kennelbestanden
    // soort = { id, naam, map }: een ander bestand dan een kennel, zoals een renbaan of cijfers (js/laden.js)
    async kies(klaar, soort) {
      if (this.venster && self.showOpenFilePicker) try { const [h] = await showOpenFilePicker({ ...VENSTER, ...(soort ? { id: 'red-palulu-' + soort.id, types: [{ ...SOORT[0], description: soort.naam }] } : {}), ...(Spelmap.naam ? { startIn: soort ? await Spelmap.deel(soort.map) : Spelmap.greep } : {}) }); return klaar(await h.getFile()); } catch (e) { if (e?.name === 'AbortError') return; }
      const i = document.createElement('input'); i.type = 'file'; if (!mobiel) i.accept = '.json,application/json'; /* op een telefoon maakt zo'n filter bestanden soms juist onkiesbaar */ i.onchange = () => { if (i.files[0]) klaar(i.files[0]); }; this.vak = i; i.click();
    }
  };
})();
