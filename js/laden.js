/* Laden: de knoppen Renbaan laden en Cijfers laden bij Instellingen (wens van Jeroen, 31-12-2026: "dat in het instellingen menu er knoppen bijkomen om renbanen en cijfers te laden").
   De lijst laat zien wat er is opgeslagen: de versies uit het spel, wat er in de map op de pc staat (js/spelmap.js), en altijd de baan uit het spel of de gewone cijfers. Laden geldt meteen in het spel, anders dan in de editors, want daar kun je eerst nog kijken.
   Wat je had raak je nooit kwijt: staat het nog nergens, dan bewaart het spel het eerst zelf als versie.
   js/scherm.js zet html(soort) in het vak, en geeft de knoppen door. nieuw(soort) is wat er moet gebeuren als een baan of de cijfers anders zijn. */
const Laden = (() => {
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), dag = op => new Date(op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const W = {
    banen: { M: Banenmap, B: BanenWerk, ids: () => [...new Set([...BanenWerk.eigen, ...BanenWerk.metVersies(), ...Banenmap.l.map(q => q.baan)])].sort((a, b) => Spel.BANEN[a].n.localeCompare(Spel.BANEN[b].n, 'nl')), nu: BanenWerk.bewaard, gewoon: b => BanenWerk.VAST(b), versies: b => BanenWerk.versies(b), std: b => BanenWerk.std(b), bewaar: (b, w) => BanenWerk.bewaar(b, w), zetVersie: (b, n, w) => BanenWerk.zetVersie(b, n, w), neem: (b, k, q) => BanenWerk.neemVersie(b, k, q), zetStd: (b, k) => BanenWerk.zetStd(b, k),
      VRAAG: 'Welke renbaan wil je laden?', SPEL: 'Baan uit het spel', HIER: 'hier ren je nu op', KNOP: 'Renbaan laden', LEEG: 'Je hebt nog geen renbanen opgeslagen. Dat doe je bij Renbanen aanpassen, met Opslaan of met een versie.', BESTAND: 'Renbanen van Red Palulu', wat: 'renbanen' },
    cijfers: { M: Cijfermap, B: CijferWerk, ids: () => [undefined], nu: () => CijferWerk.bewaard, gewoon: () => CijferWerk.VAST, versies: () => CijferWerk.versies(), std: () => CijferWerk.std(), bewaar: (b, w) => CijferWerk.bewaar(w), zetVersie: (b, n, w) => CijferWerk.zetVersie(n, w), neem: (b, k, q) => CijferWerk.neemVersie(k, q), zetStd: (b, k) => CijferWerk.zetStd(k),
      VRAAG: 'Welke cijfers wil je laden?', SPEL: 'Standaardcijfers', STD: 'favoriet', HIER: 'hier speel je nu mee', KNOP: 'Cijfers laden', LEEG: 'Je hebt nog geen cijfers opgeslagen. Dat doe je bij Cijfers aanpassen, met Opslaan of met een versie.', BESTAND: 'Cijfers van Red Palulu', wat: 'cijfers' }
  };
  let open = '', meld = '', bezig = false, l = [];
  // alles wat je kunt laden, per baan bij elkaar. Eén regel per baan staat aan: dat is hoe hij nu in het spel is
  function lijst(s) {
    const o = W[s], z = o.B.zelfde, r = [];
    for (const b of o.ids()) {
      const nu = z(o.nu(b)), st = o.std(b), vs = o.versies(b), ex = o.M.extra(b), al = [{ naam: o.SPEL, w: o.gewoon(b), std: st === 'spel' && vs.length }, ...vs.map(v => ({ naam: v.naam, w: v.w, op: v.op, std: v.id === st })), ...ex.map(v => ({ naam: v.naam, w: v.w, op: v.op, map: 1 }))];
      let hier = al.slice(1).find(v => z(v.w) === nu) || al.find(v => z(v.w) === nu); if (!hier) al.splice(1, 0, hier = { naam: LAATST, w: o.nu(b) });
      if (b && al.length === 1) continue; for (const v of al) r.push({ ...v, baan: b, hier: v === hier, zelfde: z(v.w) === nu });
    }
    return r;
  }
  const naamVan = q => (q.baan ? `${Spel.BANEN[q.baan].n}: ` : '') + q.naam;
  function html(s) {
    const o = W[s], m = meld && open === s ? `<p id="laadmeld" role="status"><b>${esc(meld)}</b></p>` : ''; if (open !== s) return ''; l = lijst(s); const iets = l.some(q => q.naam !== o.SPEL);
    return `<p><b>${o.VRAAG}</b></p>${iets ? `<ul class="herlijst" id="laadlijst">${l.map((q, i) => `<li><div><b>${esc(naamVan(q))}</b><small>${[q.hier ? o.HIER : '', q.std ? o.STD || 'standaard' : '', q.map ? 'uit de map' : '', q.op ? dag(q.op) : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())}</small></div><div class="rij"><button id="la-${i}" data-doe="laaduit" data-w="${i}" aria-label="${esc(naamVan(q))} laden"${q.zelfde ? ' disabled' : ''}>Laden</button></div></li>`).join('')}</ul>` : `<p>${o.LEEG}</p>`}<p class="klein">Laden geldt meteen in het spel. Wat je had, blijft bewaard als versie. ${o.M.stand === 'open' ? `Alles wat je opslaat staat ook in de map <b>${o.M.MAP}</b>, in ${esc(Spelmap.naam)}. Zet je daar ${o.wat} van een ander apparaat in, dan ${s === 'banen' ? 'staan ze' : 'staan die'} er hier ook bij.` : `Kom je van een ander apparaat? Kies dan zelf het bestand. Het eindigt op .json.${Spelmap.kan && !Spelmap.naam ? ` Wil je je ${o.wat} in een vaste map? ${Spelmap.UITLEG}` : ''}`}</p><div class="rij"><button id="i-laadterug" data-doe="laadterug">Terug</button>${Spelmap.kan && o.M.stand !== 'open' ? `<button id="i-laadmap" data-doe="laadmap">${Spelmap.naam ? 'Map opnieuw proberen' : 'Map van het spel kiezen'}</button>` : ''}<button id="i-laadkies" data-doe="laadkies">Bestand kiezen</button></div>${m}`;
  }
  // w gaat gelden in het spel. Geeft '' of wat er mis is, en in o.bij wat er is bewaard
  async function zet(s, b, w, uit) {
    const o = W[s], z = o.B.zelfde, nu = z(o.nu(b)); if (z(w) === nu) return '';
    if (nu !== z({}) && nu !== z(o.gewoon(b)) && !o.versies(b).some(v => z(v.w) === nu) && !o.M.l.some(q => q.baan === b && q.versie && z(q.w) === nu)) {
      const n = `Bewaard op ${dag(Date.now())}`, r = await o.zetVersie(b, n, o.nu(b)); if (r.hoe === 'veel') return `Wat je nu hebt past niet meer bij je versies, want er passen er ${o.B.MAX} in. Haal er eerst een weg bij ${s === 'banen' ? 'Renbanen' : 'Cijfers'} aanpassen.`; if (r.hoe === 'vol') return 'Laden lukte niet: de opslag van je browser is vol.'; uit.push(n);
    }
    return await o.bewaar(b, w) === 'vol' ? 'Laden lukte niet: de opslag van je browser is vol.' : '';
  }
  const slot = (s, uit) => uit.length ? ` Wat je had, staat bij je versies als ${uit[0]}.` : '', klaar = async s => { nieuw(s); if (Spelmap.naam) { const m = await W[s].M.bij(); if (m) meld += ' ' + m; } };
  let nieuw = () => {};
  async function een(f) { if (bezig) return; bezig = true; try { await f(); } catch (e) { console.warn(e); meld = 'Laden is niet gelukt.'; } bezig = false; }
  const doe = {
    async in(s) { open = s; meld = ''; await Spelmap.laad(); if (Spelmap.naam) meld = await W[s].M.bij(true); },
    uit: i => een(async () => { const s = open, q = l[i]; if (!q) return; const uit = [], m = await zet(s, q.baan, q.w, uit); meld = m || (q.baan ? `Op ${Spel.BANEN[q.baan].n} ren je nu met: ${q.naam}.` : `Je speelt nu met: ${q.naam}.`) + slot(s, uit); if (!m) await klaar(s); }),
    async map() { const o = W[open]; if (Spelmap.naam && !(meld = await o.M.bij(true))) return ''; const m = await Spelmap.kies(); if (m === 'stop') return 'stop'; meld = m || await o.M.bij(); return m ? '' : 'nieuw'; },
    // een bestand: wat erin staat gaat gelden, en versies komen erbij. Staat er alleen één versie in, dan gaat die gelden
    bestand: (t, s) => een(async () => {
      const o = W[s], r = o.M.uitTekst(t); open = s; if (!r?.length) { meld = `In dit bestand staan geen ${o.wat} van Red Palulu.`; return; }
      const los = r.filter(q => !q.versie), vs = r.filter(q => q.versie), uit = [], z = o.B.zelfde; let erbij = 0, mis = 0, fout = '';
      for (const q of vs) { let k = o.versies(q.baan).find(v => v.naam === q.naam && z(v.w) === z(q.w))?.id; if (!k) { const er = o.versies(q.baan).some(v => v.id === q.id); if (q.id && !er && o.neem(q.baan, q.id, q)) k = q.id; else k = (await o.zetVersie(q.baan, q.naam, q.w)).id; if (k) erbij++; else mis++; } if (k && q.std && o.std(q.baan) === 'spel') await o.zetStd(q.baan, k); }
      const gaat = los.length ? los : vs.length === 1 ? vs : []; for (const q of gaat) fout ||= await zet(s, q.baan, q.w, uit);
      const wat = gaat.length ? s === 'banen' ? `${gaat.map(q => Spel.BANEN[q.baan].n).join(', ').replace(/, ([^,]*)$/, ' en $1')} ${gaat.length === 1 ? 'is' : 'zijn'} geladen. Het spel gebruikt ${gaat.length === 1 ? 'deze baan' : 'deze banen'} nu.` : `${gaat[0].naam || (Object.keys(gaat[0].w).length ? 'De cijfers uit het bestand' : 'De gewone cijfers')} ${gaat[0].naam ? 'is' : 'zijn'} geladen. Het spel rekent er nu mee.` : '';
      meld = fout || [wat, (los.length || vs.length > 1) && erbij ? `${erbij === 1 ? 'Eén versie is' : `${erbij} versies zijn`} toegevoegd aan de lijst.` : !gaat.length ? 'Deze versies had je al.' : '', mis ? `${mis === 1 ? 'Eén versie paste' : `${mis} versies pasten`} er niet meer bij.` : ''].filter(Boolean).join(' ') + slot(s, uit); await klaar(s);
    })
  };
  return {
    html, doe, KNOP: s => W[s].KNOP, BESTAND: s => W[s].BESTAND, get open() { return open; }, dicht() { open = meld = ''; }, zet: f => { nieuw = f; }, zeg(t) { meld = t; },
    // van welke soort is dit bestand? '' als het iets anders is
    soort: t => Object.keys(W).find(s => new RegExp(`^\\s*\\{\\s*"soort"\\s*:\\s*"red-palulu-${s}"`).test(t)) || ''
  };
})();
