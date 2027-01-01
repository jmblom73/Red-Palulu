/* Reserve: vanzelf een reservekopie (punt 10 van Jeroens lijst, 1-1-2027: "Na elke wedstrijddag zet het spel een kopie in je map Opgeslagen kennels.").
   Is er een map gekozen, dan zijn het drie bestanden per kennel die elkaar afwisselen: Reservekopie - naam 1, 2 en 3. Het spel schrijft alleen over een bestand heen waar voorin zijn eigen kenmerk in staat (reserve = S.kid), dus nooit over iets wat de speler zelf opsloeg of van een andere kennel.
   Zonder map (telefoon, claude.ai, televisie, Firefox en Safari) komt de kopie in het spel zelf, in de IndexedDB 'red-palulu-reserve'. Die helpt als je per ongeluk een andere kennel opent of opnieuw begint, maar niet als de browser wordt gewist. Daarom vraagt het spel daar na tien wedstrijddagen of je een bestand wilt maken.
   Uitzetten kan bij de instellingen: Instel 'reserve'. */
const Reserve = (() => {
  const SL = 'red-palulu-reserve-1', VAKKEN = 3, ANDER = 3, VAAK = 10, EERST = 2;
  let M = null, l = [], beurt = Promise.resolve(), db = null, mag = true;
  // per kennel: bij = dagen sinds de laatste kopie op de computer, stil = tot zoveel dagen niet vragen, op en w = wanneer en waar de laatste kwam
  const lees = () => { if (!M) { try { M = JSON.parse(localStorage.getItem(SL) || 'null'); } catch (e) { /* dan leeg */ } if (!M || typeof M.k !== 'object' || !M.k) M = { k: {} }; } return M; };
  const schrijf = () => { const rij = Object.entries(lees().k).sort((a, b) => (b[1].z || 0) - (a[1].z || 0)).slice(0, 8); M.k = Object.fromEntries(rij); try { localStorage.setItem(SL, JSON.stringify(M)); } catch (e) { /* dan niet */ } };
  const merk = () => Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), vanS = S => lees().k[S.kid ||= merk()] ||= { bij: 0 }, telt = S => !!S && !S.oefen && !S.vrij, aan = () => Instel.get('reserve') !== false;
  const open = () => db ||= new Promise((ja, nee) => { const r = indexedDB.open('red-palulu-reserve', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kop', { keyPath: 'id' }); r.result.createObjectStore('tekst'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }).catch(e => { db = null; throw e; });
  const doe = async (soort, f) => { const D = await open(); return new Promise((ja, nee) => { const T = D.transaction(['kop', 'tekst'], soort), r = f(T.objectStore('kop'), T.objectStore('tekst')); T.oncomplete = () => ja(r && 'result' in r ? r.result : r); T.onerror = T.onabort = () => nee(T.error); }); };
  const laad = async () => { try { l = (await doe('readonly', k => k.getAll())).sort((a, b) => b.op - a.op); } catch (e) { l = []; } return l; };
  // staat ons eigen kenmerk voorin? Het staat vlak achter de korte beschrijving, zie Herhaling.bestand
  const ons = (begin, kid) => { const m = begin.match(/^\{"redpalulu":1,(?:"kort":"(?:[^"\\]|\\.)*",)?"reserve":"([a-z0-9]+)"/); return !!m && m[1] === kid; };
  async function vak(naam, kid) {
    const alle = await Spelmap.lijst(Spelmap.KENNELS), mijn = alle.filter(f => ons(f.begin, kid)); if (mijn.length >= VAKKEN) return mijn.at(-1).bestand.replace(/\.json$/i, ''); // de oudste van de drie
    const basis = Kennelbestand.schoon(`Reservekopie - ${naam}`, 70); for (let n = 1; ; n++) if (!await Spelmap.bestaat(Spelmap.KENNELS, `${basis} ${n}`)) return `${basis} ${n}`;
  }
  async function inSpel(naam, kid, kort, tekst) {
    await laad(); const id = 'r' + merk(), eigen = l.filter(q => q.kid === kid), ander = l.filter(q => q.kid !== kid), een = ander.filter((q, i) => ander.findIndex(x => x.kid === q.kid) === i), weg = [...eigen.slice(VAKKEN - 1), ...ander.filter(q => !een.includes(q)), ...een.slice(ANDER)];
    await doe('readwrite', (k, t) => { for (const q of weg) { k.delete(q.id); t.delete(q.id); } k.put({ id, kid, naam: Kennelbestand.schoon(`Reservekopie - ${naam}`, 70), kort, op: Date.now() }); t.put(tekst, id); }); await laad();
  }
  /* de kopie zelf. pak(s, o) maakt de tekst van het bestand, kort(s) de korte beschrijving. klik = de speler drukte net op een knop, dan mag de browser iets vragen. Geeft 'map', 'spel' of '' */
  async function maak(S, { pak, kort }, klik) {
    if (!telt(S)) return ''; const s = JSON.parse(JSON.stringify(S)), q = vanS(S); let waar = '';
    try {
      const map = Spelmap.naam && await Spelmap.mag(klik); mag = !Spelmap.naam || !!map;
      if (map) { const tekst = await pak(s, { reserve: s.kid }); await Spelmap.zet(Spelmap.KENNELS, await vak(s.kennel, s.kid), tekst); waar = 'map'; /* dan zijn de kopieën in het spel zelf niet meer nodig */ if (l.some(x => x.kid === s.kid)) { const weg = l.filter(x => x.kid === s.kid).map(x => x.id); await doe('readwrite', (k, t) => { for (const i of weg) { k.delete(i); t.delete(i); } }).catch(() => {}); await laad(); } } else { await inSpel(s.kennel, s.kid, kort(s), await pak(s, { reserve: s.kid, kaal: 1 })); waar = 'spel'; }
    } catch (e) { console.warn('De reservekopie lukte niet', e); if (e?.name === 'NotFoundError' && Spelmap.naam) mag = false; if (waar !== 'map') try { await inSpel(s.kennel, s.kid, kort(s), await pak(s, { reserve: s.kid, kaal: 1 })); waar = 'spel'; } catch (f) { return ''; } }
    Object.assign(q, { op: Date.now(), w: waar, z: Date.now() }); if (waar === 'map') q.bij = q.stil = 0; schrijf(); return waar;
  }
  return {
    laad, get l() { return l; }, haal: id => doe('readonly', (k, t) => t.get(id)), weg: async id => { await doe('readwrite', (k, t) => { k.delete(id); t.delete(id); }); return laad(); },
    wis: async () => { M = { k: {} }; schrijf(); try { await doe('readwrite', (k, t) => { k.clear(); t.clear(); }); } catch (e) { /* dan niet */ } l = []; },
    // een dag verder: één dag erbij, en even later de kopie, als het beeld weer stilstaat
    dag(S, g) { if (!telt(S) || !aan()) return; const q = vanS(S); q.bij = (q.bij || 0) + 1; q.z = Date.now(); schrijf(); beurt = beurt.then(() => new Promise(ja => setTimeout(ja, 900))).then(() => maak(S, g)).then(w => { g.klaar?.(w); }, console.warn); },
    nu(S, g) { return beurt = beurt.then(() => maak(S, g, true), () => maak(S, g, true)); }, get rust() { return beurt; },
    // de speler sloeg zelf een bestand op
    gedaan(S) { if (!telt(S)) return; Object.assign(vanS(S), { bij: 0, stil: 0, op: Date.now(), w: 'zelf', z: Date.now() }); schrijf(); }, later(S) { const q = vanS(S); q.stil = (q.bij || 0) + VAAK; schrijf(); },
    // wat moet de speler nog doen? 'map' kiezen, 'mag' het weer, een 'bestand' maken, of niets
    vraag(S) { if (!telt(S) || !aan()) return ''; const q = vanS(S), n = q.bij || 0; if (n < (q.stil || 0)) return ''; return Spelmap.kan ? !Spelmap.naam ? n >= EERST ? 'map' : '' : mag ? '' : 'mag' : window.claude?.use ? '' : n >= VAAK ? 'bestand' : ''; },
    zetMag(x) { mag = x; }, stand(S) { const q = telt(S) && S.kid && lees().k[S.kid]; return q?.op ? { op: q.op, w: q.w } : null; }, ons
  };
})();
