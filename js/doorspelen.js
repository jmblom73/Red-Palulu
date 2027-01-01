/* Doorspelen na het feest (werklijst van Jeroen, 1-1-2027, punt 22): "Geen kalender meer, wel je honden, de clubzaterdag en elke ren die je zelf uitkiest."
   S.na = { l: [[dag, baan, lange afstand, soort]], ok: dag die je zelf koos, bz: soort bijzondere zaterdag, n: welke nieuwjaarsregel } staat in de kennel, zolang je na 1996 doorspeelt.
   De laatste van l is altijd de volgende ren. Die mag je thuis nog veranderen. Spel.kalVan(S) zet l achter de vaste kalender, zodat de rest van het spel gewoon met KAL[S.i] werkt.
   Alles wat na 1996 gebeurt is verzonnen. Dat in 2002 de euro kwam, is echt. */
globalThis.Doorspelen = (() => {
  const { BANEN, KAL, DAG } = Spel, NA = { van: 70 /* vanaf dag 70 (11 maart) is de baan open */, tot: 314 /* tot dag 314 (10 november) */, rust: 14, stappen: [0, 14, 28, 56] /* dagen na de eerste zondag die kan */, bewaar: 400 };
  const SOORT = { nat: 0, int: 1, nk: 2, ek: 3 }, jaar = t => new Date(t).getUTCFullYear(), dagVanJaar = t => Math.floor((t - Date.UTC(jaar(t), 0, 1)) / DAG) + 1, zondag = t => t + (7 - new Date(t).getUTCDay()) % 7 * DAG;
  const lente = j => zondag(Date.UTC(j, 0, NA.van, 12)), open = t => { const d = dagVanJaar(t); return d >= NA.van && d <= NA.tot; };
  const aan = S => !!S && !!S.na && !S.oefen && !S.vrij, kan = S => !!S && !!S.einde && !S.na && !S.oefen && !S.vrij;
  const plan = S => aan(S) ? S.na.l.at(-1) : null; // de ren die nog komt: [dag, baan, lang, soort]

  /* ---------- wanneer: de eerste zondag over twee weken, en daarna nog drie. 's Winters ligt de baan onder het zeil ---------- */
  function dagen(S) {
    const t0 = S.t, eerst = (() => { const t = zondag(t0 + NA.rust * DAG - 3 * DAG); if (S.na.l.length <= 1) return lente(jaar(t0) + 1); /* het feest was in december: dan begint het in het voorjaar */ return open(t) ? t : lente(dagVanJaar(t) > NA.tot ? jaar(t) + 1 : jaar(t)); })();
    const l = NA.stappen.map(d => eerst + d * DAG).filter(open), v = lente(jaar(eerst) + 1); return [...new Set([...l, v])];
  }
  const zat = S => S.zat === Spel.zaterdag(S)?.t; // de clubzaterdag voor deze ren is al geweest
  // waarom de datum niet meer kan schuiven
  const vast = S => zat(S) ? 'De clubzaterdag is al geweest, dus de datum ligt vast.' : S.bokaal?.nu ? 'De datum ligt vast, want op de zaterdag ervoor is jouw eigen wedstrijd.' : '';

  /* ---------- wat: een gewone ren, een internationale, of één keer per jaar een kampioenschap ---------- */
  const NEDERLAND = id => !['beringen', 'versoix'].includes(id);
  // l: de rennen die al gelopen zijn. Een titel kan één keer per jaar
  function gehad(S, q) { const T = Spel.entry(q).titel; return KAL.slice(0, KAL.length - 1).some(e => e.titel === T && jaar(e.t) === jaar(q[0])); }
  function magNiet(S, soort, q = plan(S)) {
    if (soort < 2) return ''; if (soort === 2 && !NEDERLAND(q[1])) return 'Alleen op een Nederlandse baan'; if (soort === 3 && q[2]) return 'Alleen op de korte afstand'; return gehad(S, [q[0], q[1], q[2], soort]) ? `Is in ${jaar(q[0])} al geweest` : '';
  }
  // verander de volgende ren: o = { baan, lang, soort, t }. Wat niet meer kan, wordt een gewone ren
  function zet(S, o) {
    const q = plan(S); if (!q) return null; const was = q[0]; if (o.baan && BANEN[o.baan]) q[1] = o.baan; if (o.lang != null) q[2] = o.lang ? 1 : 0; if (o.t && !vast(S) && dagen(S).includes(o.t)) q[0] = o.t; if (o.soort != null) q[3] = o.soort;
    if (o.soort === 3) q[2] = 0; if (magNiet(S, q[3], q)) q[3] = q[3] === 3 ? 1 : 0; Spel.wisDag(was); Spel.wisDag(q[0]); Spel.kalVan(S, 1); return q;
  }
  const kies = S => { S.na.ok = plan(S)[0]; }, gekozen = S => !aan(S) || S.na.ok === plan(S)[0];

  /* ---------- vlaggen: op welke banen won je ooit een finale? ---------- */
  function vlaggen(S) { const v = {}; for (const b of S?.bekers || []) if (b.p === 1 && BANEN[b.b]) { const q = v[b.b] ||= { n: 0, ti: 0 }; q.n++; if (b.ti) q.ti++; } return v; }
  // een baan waar je nog niet won, en waar je het langst niet was
  function voorstel(S) { const v = vlaggen(S), laatst = {}; KAL.forEach(e => { if (e.baan && e.t <= S.t) laatst[e.baan] = e.t; }); return Object.keys(BANEN).filter(b => b !== 'versoix').sort((a, b) => (!!v[a] - !!v[b]) || (laatst[a] || 0) - (laatst[b] || 0))[0]; }

  /* ---------- beginnen, en na elke ren de volgende klaarzetten ---------- */
  function volgende(S) { const q = [0, voorstel(S), 0, 0]; S.na.l.push(q); q[0] = dagen(S)[0]; delete S.na.bz; Spel.kalVan(S, 1); return q; }
  function begin(S) {
    if (!kan(S)) return false; const d = S.jd?.d; if (d) { if (!d.ok) S.jd.l.push({ j: d.j, k: d.k, x: Jaardoel.zin(S)?.n || '', a: d.a || 0, n: d.n }); delete S.jd.d; } if (S.jd) delete S.jd.kies;
    delete S.einde; S.na = { l: [], van: S.t, n: 0 }; S.hervat = S.avond = S.t; S.toer = {}; S.gelopen = {}; S.zat = null; volgende(S); S.nieuws = ['Het feest is voorbij, en maandag moeten de honden gewoon weer uit. Er is geen kalender meer. Jij kiest waar je heen gaat.']; return true;
  }

  // de kennel zoals hij op het feest was: zo kun je later terug naar het slotfeest, zonder de honden en uitslagen van daarna. Een kopie, dus hierin veranderen heeft geen zin
  function toen(S) {
    if (!aan(S)) return S; const T = S.na.van, q = Object.create(S), v = l => (l || []).filter(x => !(x.t > T));
    Object.assign(q, { na: null, einde: 1, t: T, honden: S.honden.filter(h => h.geb <= T).map(h => ({ ...h, uitslagen: v(h.uitslagen) })), bekers: v(S.bekers), album: v(S.album) }); Object.defineProperty(q, 'slotf', { get: () => S.slotf, set: x => { S.slotf = x; } }); return q;
  }

  /* ---------- een regel bij elk nieuw jaar ---------- */
  const JAREN = {
    1997: 'De kalender van 1997 is binnen. Hij is leeg. "Dat hoort zo," zegt Wim.',
    1998: 'De club heeft een computer. Tante Riet heeft er een kleedje op gelegd, en een plant.',
    1999: 'Iedereen praat over de millenniumbug. Wim heeft voor de zekerheid een tweede potlood gekocht.',
    2000: 'Het is 2000, en alles doet het nog. De klok in de kantine staat stil, maar dat was al zo.',
    2001: 'Ome Cor heeft een mobiele telefoon. Hij laat hem thuis, anders raakt hij hem kwijt.',
    2002: 'Heel Nederland betaalt met euro\'s. Wim heeft net nieuwe prijzen op het bord geschilderd. Hier blijft het dus guldens.',
    2003: 'De computer van de club is stuk. De plant doet het goed.',
    2004: 'Er hangt een camera bij de finish. Hij ziet alles. Sjaan ziet het eerder.',
    2005: 'De uitslagen staan nu op internet. In de kantine hangt een briefje met het adres. Niemand kan het lezen, het is van Wim.'
  };
  const LATER = ['Een nieuw jaar. De worst is een kwartje duurder en ome Cor heeft het er al de hele dag over.', 'Een nieuw jaar. Wim heeft de reling geverfd. Je ziet het aan de jassen.', 'Een nieuw jaar. Tante Riet stopt ermee, zegt ze. Dat zei ze vorig jaar ook.', 'Een nieuw jaar. De koffie in de kantine is hetzelfde gebleven. Het is dezelfde.'];
  function dag(S) { const nu = KAL[S.i], was = KAL[S.i - 1], j = jaar(nu.t); return aan(S) && was && jaar(was.t) < j ? [JAREN[j] || LATER[j % LATER.length]] : []; }

  return { NA, SOORT, aan, kan, plan, dagen, vast, magNiet, zet, kies, gekozen, vlaggen, voorstel, toen, volgende, begin, dag, JAREN, LATER };
})();
