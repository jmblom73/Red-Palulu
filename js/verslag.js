/* Het verslag onder "Hoe liep het?" (Jeroen, 30-12-2026: "de samenvatting, "hoe liep het" moet beter. Soms loopt het verhaal niet chronologisch.").
   Vroeger stonden de zinnen in een vaste volgorde. Nu komt alles van de band van de ren: wat er gebeurde, wanneer, en welke plek de hond toen had. De band wordt van start tot finish verteld, per stuk van de baan.
   Verslag.maak(K, d, o) geeft { delen: [{ n: 'Start', z: 'zinnen', p: plek }], vocht, ademRest } terug. K = een gelopen koers met band, d = de hond in K.d. o.esc maakt namen veilig voor de pagina. Er verandert niets aan de ren */
const Verslag = (() => {
  const RANG = ['', 'eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde', 'zevende', 'achtste'];
  const hoofd = s => s.replace(/^((?:<[^>]+>)*)(.)/, (a, t, c) => t + c.toUpperCase());
  const HEEL = 6; // zoveel gebeurtenissen passen er hooguit in één verslag

  // de stukken van de baan, van het starthok tot de finish
  function stukken(K) {
    const l = []; for (let s = K.s0; s < K.sFin; s += .25) { const b = s > K.s0 + 25 && K.bocht(s), v = l[l.length - 1]; if (v && v.b === b) v.tot = s + .25; else l.push({ b, van: s, tot: s + .25 }); }
    for (let i = l.length - 1; i > 0; i--) if (l[i].tot - l[i].van < 12) { l[i - 1].tot = l[i].tot; l.splice(i, 1); }
    for (let i = l.length - 1; i > 0; i--) if (l[i].b === l[i - 1].b) { l[i - 1].tot = l[i].tot; l.splice(i, 1); }
    l[l.length - 1].tot = K.sFin; const B = l.filter(x => x.b), R = l.slice(1, -1).filter(x => !x.b);
    l.forEach((x, i) => { x.n = !i ? 'Start' : i === l.length - 1 ? 'Laatste rechte stuk' : x.b ? B.length < 2 ? 'De bocht' : x === B[0] ? 'Eerste bocht' : x === B[B.length - 1] ? 'Laatste bocht' : 'Tweede bocht' : x === R[R.length - 1] ? 'Overkant' : 'Langs de finish'; }); return l;
  }

  function maak(K, d, o = {}) {
    const E = o.esc || (x => x), b = K.band, i = d.i, N = b.t.length - 1, X = {}; Spel.BAND.forEach((k, m) => { X[k] = m; });
    const at = (j, q, k) => b.d[j][q][X[k]] || 0, teef = d.h.sekse === 'teef', ze = teef ? 'ze' : 'hij', haar = teef ? 'haar' : 'hem', kortN = s => { const k = s.replace(/ (?:van|vd|v\/d|uit|aan|in|op|met|den|der)(?: .*)?$/, ''); return k.length > 2 && K.d.filter(q => q.naam.startsWith(k)).length < 2 ? k : s; }, naam = E(o.naam || d.naam), naamK = E(o.naam || kortN(d.naam)), al = {}, nm = q => { const k = al[q]; al[q] = 1; return E(k ? kortN(K.d[q].naam) : K.d[q].naam); }, nmI = q => `\u0001${q}\u0002`, nmV = s => { const q = K.d.findIndex(x => x.naam === s); return q < 0 ? E(s) : `\u0001${q}\u0002`; };
    const J = t => { let a = 0, z = N; while (a < z) { const m = (a + z) >> 1; if (b.t[m] < t) a = m + 1; else z = m; } return a; };
    let eind = N; for (let j = 0; j <= N; j++) if (at(j, i, 'f') || at(j, i, 'val')) { eind = j; break; }
    const gevallen = !d.f && !!d.val, T1 = b.t[eind], bijS = s => { for (let j = 0; j <= eind; j++) if (b.d[j][i][X.s] >= s) return j; return eind; };
    // wie loopt er op dit moment voor onze hond, en de hoeveelste is hij dus
    const voor = (j, q) => { if (q === i || at(j, q, 'val')) return false; const f = at(j, q, 'f'), g = at(j, i, 'f'); return f ? !g || f < g : !g && at(j, q, 's') > at(j, i, 's'); };
    const kop = j => K.d.map((x, q) => q).filter(q => voor(j, q)), plek = j => kop(j).length + 1, lopers = j => K.d.filter((x, q) => !at(j, q, 'val')).length;
    let genoemd = 0, beurt = Math.round((d.f || T1) * 100) + i; const kies = (...l) => l[beurt++ % l.length];
    // {N} = de hond aan het begin van een zin, {n} = de hond midden in een zin: de eerste keer met de naam, daarna ze of hij
    const vul = z => hoofd(z.replace(/\u0001(\d)\u0002/g, (a, q) => nm(+q)).replace(/\{([Nnh])\}/g, (a, k) => k === 'h' ? haar : (w => k === 'N' ? hoofd(w) : w)(genoemd++ ? ze : naam))), lijst = l => l.length > 2 ? `${['', '', '', 'drie', 'vier', 'vijf'][l.length] || l.length} honden` : l.map(nmI).join(' en ');
    const maat = m => m < .12 ? 'een neus' : m < .35 ? 'een kop' : m < .75 ? 'een halve lengte' : m < 1.4 ? 'een lengte' : m < 1.75 ? 'anderhalve meter' : `${Math.round(m)} meter`, rang = (p, j) => p > 3 && p === lopers(j) ? 'laatste' : RANG[p], naar = (p, j) => p > 3 && p === lopers(j) ? 'de laatste plaats' : `de ${RANG[p]} plaats`;

    /* ---------- wat gebeurde er, en wanneer? g = hoe belangrijk, s = goed (1), slecht (-1) of allebei niet (0) ---------- */
    const ev = [], bij = (t, g, s, z, x) => { if (t <= T1 + .001) ev.push({ t, g, s, z, ...x }); }, rest = t => Math.max(1, Math.round(K.sFin - at(J(t), i, 's'))), eens = {}, stap = (d.stappen || []).filter(q => q.t != null), inStap = t => stap.some(q => t >= q.t - .05 && t < q.t + 2.6);
    const buur = j => K.d.map((x, q) => q).filter(q => q !== i && !at(j, q, 'val')).sort((a, c) => Math.abs(at(j, a, 's') - at(j, i, 's')) - Math.abs(at(j, c, 's') - at(j, i, 's')))[0];
    const MIJ = { // de zinnen bij wat de hond zelf overkwam
      superbocht: [4, 1, '{N} sneed strak en plat door de bocht'], wijdebocht: [4, -1, '{N} ging er veel te hard in en waaierde wijd naar buiten'], vleugels: [4, 1, '{N} kreeg vleugels: de poten raakten de grond nauwelijks'], eindboost: [4, 1, '{N} vond ineens nog een versnelling'],
      pijpleeg: [4, -1, 'De pijp was leeg, {n} moest het op karakter doen'], misstap: [4, -1, '{N} stapte in een kuiltje en was even uit balans'], afgeleid: [4, -1, '{N} rook frikandellen en lette even niet op'], kramp: [4, -1, '{N} kreeg kramp in de dijen'],
      talent: [6, 1, 'Toen kwam eruit wat er al die tijd in zat'], turbo: [3, 1, 'Nu pas kwam {n} goed op toeren'], glij: [4, -1, '{N} gleed weg in de natte bocht en verloor vaart'], omplas: [1, 1, '{N} liep slim om een plas heen'], schrik: [4, -1, '{N} schrok van de val naast {h} en moest inhouden'],
      waaier: [1, 0, '{N} kwam ruim de bocht uit, al met een oog op de zandbak'], val: [9, 0, '{N} verstapte zich en ging onderuit. Daarmee was de ren voorbij'], glijval: [9, 0, '{N} gleed weg in de natte bocht en ging onderuit. Daarmee was de ren voorbij'],
      scheur: [9, -1, 'Daar scheurde een spier. {N} hinkte door naar de finish'], verrek: [9, -1, 'Daar verrekte {n} een spier. Hinkend ging het verder'], teen: [9, -1, '{N} verstapte zich en liep door op een dikke teen']
    };
    for (const l of K.log) {
      const w = l.wie ? nmV(l.wie) : '';
      if (l.i === i) {
        if (l.denk === 'stoot' || l.denk === 'tik' && l.duw !== 1) { const v = eens.stoot; if (l.duw && v && v.w === w && l.t - v.t < 4) { v.z = `${w} duwde {h} twee keer uit de pas`; v.t2 = l.t; } else if (l.duw && !inStap(l.t)) { bij(l.t, 4, -1, kies(`{N} kreeg een flinke duw van ${w} en raakte uit de pas`, `${w} duwde {h} uit de pas`), { w }); if (ev[ev.length - 1]?.w === w) eens.stoot = ev[ev.length - 1]; } }
        else if (l.denk === 'tik' && !inStap(l.t)) { if (!eens.tik) bij(l.t, 1, 0, `Een duwtje van ${w} deed {h} niets`); eens.tik = 1; }
        else if (l.denk === 'gestoord' && !eens.gestoord) { eens.gestoord = 1; bij(l.t, 6, -1, `${w} had meer oog voor {h} dan voor de haas en liep {h} in de weg`); }
        else if (l.denk === 'storen' && !eens.storen) { eens.storen = 1; bij(l.t, 8, -1, `{N} liet de haas voor wat hij was en ging ${w} lastigvallen`); }
        else if (l.denk === 'strijd') { const q = buur(J(l.t)); bij(l.t, 3, 1, q == null ? '{N} beet zich vast in de strijd' : `{N} vocht zij aan zij met ${nmI(q)}`); }
        else if (MIJ[l.denk] && !eens[l.denk]) { eens[l.denk] = 1; const [g, s, z] = MIJ[l.denk]; bij(l.t, g, s, z); }
      } else if (l.denk === 'stoot' && l.duw && l.wie === d.naam && !inStap(l.t)) { if (!eens.hield) bij(l.t, 2, 0, `${nmI(l.i)} botste tegen {h} op, maar {n} bleef stevig overeind`); eens.hield = 1; }
      else if (l.denk === 'val' || l.denk === 'glijval') bij(l.t, 5, 0, `${nmI(l.i)} kwam ten val`, { uit: 1 });
    }
    for (const q of stap) { const w = q.wie != null ? nm(q.wie) : '', g = q.groot ? 'een grote stap' : 'een stapje', k = q.k < 0 ? 'links' : 'rechts'; bij(q.t, q.groot || q.raak ? 5 : 3, q.raak < 0 ? -1 : q.nut || q.raak > 0 ? 1 : 0, `Jij stuurde {h} ${g} naar ${k}${q.raak ? q.raak > 0 ? `, en ${w} moest wijken` : `, maar ${w} was sterker en gaf geen krimp` : q.nut ? ' en daar was ruimte' : ', maar ook daar was geen vrije baan'}`, { duur: 3 }); }
    { // uit de band zelf: uit de bocht vliegen, klem zitten, de boost en de adem
      // paste de knop vandaag bij deze hond en deze baan? (punt 27, zie pastBij in js/spel.js)
      const pk = (() => { try { return d.samen || K.nat == null || !d.k ? [] : Spel.pastBij(d.h, K.dag, K.afstand, K.nat, d.k).map(q => q.k); } catch (e) { return []; } })(), pas = q => !pk.length ? '' : pk.includes(q) ? ', de knop die vandaag past' : `, al paste ${{ cruise: 'cruise', versnel: 'de Versnelling', boost: 'de Eindboost' }[pk[0]]} vandaag beter`;
      let bst = null, op = 0, cru = 0, ver = 0; const boosts = [], klem = [], vast = {}; for (let j = 1; j <= eind; j++) {
        { const w = at(j, i, 'verOp') || 0; if (w && !ver) bij(b.t[j], 5, 1, `Met nog ${rest(b.t[j])} meter te gaan zette je de Versnelling aan${pas('versnel')}`); if (w > 1 && ver < 2 && rest(b.t[j]) > 5) { bij(b.t[j], 5, w === 3 ? 0 : -1, w === 3 ? `Met nog ${rest(b.t[j])} meter te gaan stopte de Versnelling, want je hond werd gehinderd` : `Met nog ${rest(b.t[j])} meter te gaan stopte de Versnelling, want de adem was op`); if (w === 2) op = 1; } ver = Math.max(ver, w); }
        if (!cru && at(j, i, 'cruiseOp')) { cru = 1; bij(b.t[j], 5, 0, `Met nog ${rest(b.t[j])} meter te gaan zette je de cruise aan${pas('cruise')}: iets minder hard, maar met adem tot het einde`); }
        if (cru === 1 && at(j, i, 'cruiseOp') === 2) { cru = 2; bij(b.t[j], 5, 0, `Met nog ${rest(b.t[j])} meter te gaan stopte de cruise, want je hond werd gehinderd`); }
        if (at(j, i, 'uitgevlogen') > at(j - 1, i, 'uitgevlogen')) { const v = eens.wijd; if (v && b.t[j] - v.t < 4) { v.z = '{N} vloog twee keer uit de krappe binnenbocht'; v.t2 = b.t[j]; } else { bij(b.t[j], v ? 3 : 4, -1, v ? '{N} vloog opnieuw uit de krappe binnenbocht' : '{N} vloog uit de krappe binnenbocht'); eens.wijd = ev[ev.length - 1]; } }
        if (at(j, i, 'ingesloten') > at(j - 1, i, 'ingesloten')) { const q = K.d.map((x, y) => y).filter(y => y !== i && !at(j, y, 'val') && at(j, y, 's') > at(j, i, 's')).sort((a, c) => Math.hypot(at(j, a, 's') - at(j, i, 's'), 2 * (at(j, a, 'lat') - at(j, i, 'lat'))) - Math.hypot(at(j, c, 's') - at(j, i, 's'), 2 * (at(j, c, 'lat') - at(j, i, 'lat'))))[0]; if (q != null) { let v = vast[q]; if (!v || b.t[j] - v.z > 3) klem.push(v = vast[q] = { a: b.t[j], n: 0, w: q }); v.z = b.t[j]; v.n += b.t[j] - b.t[j - 1]; } }
        if (at(j, i, 'boostAan')) { if (!bst || b.t[j] - bst.z > 1.5) boosts.push(bst = { a: b.t[j] }); bst.z = b.t[j]; }
        if (!op && b.d[j][i][X.e] < .12) { op = 1; if (rest(b.t[j]) > 12 && !eens.pijpleeg && !at(j, i, 'boostAan') && at(j, i, 'verOp') !== 1) bij(b.t[j], 3, -1, `Met nog ${rest(b.t[j])} meter te gaan was de adem op`); }
      }
      for (const q of klem.filter(x => x.n > .6).sort((a, c) => c.n - a.n).slice(0, 2)) bij(q.a, q.n > 2.5 ? 4 : q.n > 1.2 ? 3 : 2, -1, `{N} zat ${q.n > 1.75 ? `${Math.round(q.n)} seconden` : q.n > 1.4 ? 'anderhalve seconde' : 'even'} klem achter ${nmI(q.w)}`, { duur: q.z - q.a + 1.2, klem: q.w });
      for (const q of boosts.slice(0, 1)) bij(q.a, 5, 1, d.boostX < .006 ? `Met nog ${rest(q.a)} meter te gaan zette je de Eindboost in, maar er was bijna geen adem meer over` : `Met nog ${rest(q.a)} meter te gaan zette je de Eindboost in, tot de laatste adem${pas('boost')}`, { boost: 1 });
    }
    ev.sort((a, c) => a.t - c.t); const st = stukken(K); { const deel = e => { const s = at(J(e.t), i, 's'); return st.findIndex((q, n) => s < q.tot || n === st.length - 1); }, vol = {}, r = [...ev].sort((a, c) => c.g - a.g || a.t - c.t), goed = new Set(r.filter(e => (e.g > 2 || r.filter(x => x.g > 2).length < (e.g > 1 ? 5 : 3)) && (vol.n = (vol.n || 0) + 1) <= HEEL && (vol[deel(e)] = (vol[deel(e)] || 0) + 1) <= (e.g > 5 ? 9 : 2))); for (let n = ev.length - 1; n >= 0; n--) if (!goed.has(ev[n])) ev.splice(n, 1); }

    /* ---------- van gebeurtenissen naar zinnen ---------- */
    let gezegd = 0; // de plek die het laatst genoemd is
    const wissel = (j0, j1) => { const a = kop(j0), c = kop(j1); return { in: a.filter(q => !c.includes(q) && !at(j1, q, 'val')), weg: a.filter(q => at(j1, q, 'val')), uit: c.filter(q => !a.includes(q)), p0: a.length + 1, p1: c.length + 1 }; };
    const om = (j0, j1, q) => { for (let j = j0; j <= j1; j++) if (!voor(j, q)) { const x = at(j, i, 'lat') - at(j, q, 'lat'); return !K.bocht(at(j, i, 's')) || Math.abs(x) < .25 ? '' : x > 0 ? ' buitenom' : ' binnendoor'; } return ''; };
    const loop = (j0, j1) => { // wat er met de plek gebeurde tussen twee momenten, zonder dat er iets bijzonders was
      const w = wissel(j0, j1), { p0, p1 } = w; if (!w.in.length && !w.uit.length) return ''; gezegd = p1; const naschok = open && p1 > p0 && b.t[j0] - open < 3; open = null; if (naschok) return `Daardoor zakte {n} van de ${RANG[p0]} naar ${naar(p1, j1)}`; const A = lijst(w.in), U = lijst(w.uit);
      if (!w.uit.length) return p1 === 1 ? kies(`{N} nam de kop over van ${nmI(w.in[w.in.length - 1])}`, `{N} ging ${A}${w.in.length < 2 ? om(j0, j1, w.in[0]) : ''} voorbij en had de kop`) : kies(`{N} haalde ${A}${w.in.length < 2 ? om(j0, j1, w.in[0]) : ''} in en lag nu ${rang(p1, j1)}`, `{N} schoof op naar ${naar(p1, j1)}, langs ${A}`);
      if (!w.in.length) return p0 === 1 && w.uit.length < 2 ? `${U} kwam {h} voorbij en nam de kop over` : kies(`{N} moest ${U} voorbij laten en zakte naar ${naar(p1, j1)}`, w.uit.length < 2 ? `${U} kwam {h} voorbij: nu ${rang(p1, j1)}` : `{N} werd ingehaald door ${U}: nu ${rang(p1, j1)}`);
      return p1 === 1 ? `{N} ging ${A} voorbij en had de kop` : `{N} haalde ${A} in, maar moest ${U} laten gaan: ${p0 === p1 ? 'nog altijd' : 'nu'} ${rang(p1, j1)}`;
    };
    const gevolg = (e, j0, j1, laatste) => { // wat een gebeurtenis met de plek deed
      const w = wissel(j0, j1), { p0, p1 } = w, omlaag = p1 > p0, omhoog = p1 < p0, was = gezegd, voorbij = e.klem != null && !kop(j1).includes(e.klem); if (e.g > 8 && !e.s) return ''; if (omlaag || omhoog) gezegd = p1;
      if (e.uit) return omhoog && w.weg.length ? p1 === 1 ? 'Zo kwam {n} op kop' : `Daardoor schoof {n} op naar ${naar(p1, j1)}` : loop(j0, j1);
      if (omlaag) return e.s > 0 ? `Toch zakte {n} naar ${naar(p1, j1)}` : e.s < 0 ? p0 === 1 ? `Dat kostte de kop: ${lijst(w.uit)} ${w.uit.length > 1 ? 'gingen' : 'ging'} {h} voorbij` : `Daardoor zakte {n} van de ${RANG[p0]} naar ${naar(p1, j1)}` : loop(j0, j1);
      if (omhoog) return voorbij ? `Toen kwam {n} er toch langs: nu ${p1 === 1 ? 'op kop' : rang(p1, j1)}` : e.s > 0 ? p1 === 1 ? `Zo nam {n} de kop over van ${nmI(w.in[w.in.length - 1] ?? w.weg[0])}` : `Zo ging {n} ${lijst(w.in)} voorbij, naar ${naar(p1, j1)}` : e.s < 0 ? p1 === 1 ? 'Toch pakte {n} de kop' : `Toch won {n} een plaats op ${lijst(w.in)}` : loop(j0, j1);
      if (laatste || was === p1 && !e.boost) return ''; gezegd = p1; const j = j1, ach = p1 > 1 ? Math.min(...kop(j).filter(q => !at(j, q, 'f')).map(q => at(j, q, 's') - at(j, i, 's'))) : 0;
      return e.s < 0 ? p1 === 1 ? 'Toch hield {n} de kop' : p1 === lopers(j) ? '' : `Toch bleef {n} ${rang(p1, j)}` : e.boost ? p1 === 1 ? 'Zo bleef {n} op kop' : Number.isFinite(ach) && ach < 1.5 ? `Dat bracht {h} tot vlak achter ${nmI(kop(j).filter(q => !at(j, q, 'f')).sort((a, c) => at(j, a, 's') - at(j, c, 's'))[0])}` : K.sFin - at(j1, i, 's') < 45 ? 'Een plaats leverde dat niet meer op' : 'Een plaats leverde dat nog niet op' : '';
    };
    const stil = (j, eerst) => { // een stuk waarin niets veranderde
      const p = plek(j), l = K.d.map((x, q) => q).filter(q => q !== i && !at(j, q, 'val') && !at(j, q, 'f')), s = at(j, i, 's'), v = l.filter(q => at(j, q, 's') > s).sort((a, c) => at(j, a, 's') - at(j, c, 's'))[0], a = l.filter(q => at(j, q, 's') <= s).sort((x, c) => at(j, c, 's') - at(j, x, 's'))[0]; gezegd = p;
      if (p === 1) return a == null ? '{N} liep alleen op kop' : (m => m < .35 ? `{N} hield de kop, met ${nmI(a)} vlak naast zich` : kies(`{N} hield de kop, met ${maat(m)} voorsprong op ${nmI(a)}`, `{N} bleef op kop, ${maat(m)} voor ${nmI(a)}`))(s - at(j, a, 's'));
      if (v == null) return `{N} bleef ${rang(p, j)}`; const m = at(j, v, 's') - s; return m < .35 ? `{N} liep naast ${nmI(v)}, om ${naar(p - 1, 0)}` : kies(`{N} bleef ${rang(p, j)}, op ${maat(m)} van ${nmI(v)}`, `Nog altijd ${rang(p, j)}, ${maat(m)} achter ${nmI(v)}`);
    };

    const delen = []; let cur = 0, open = null; /* open = een tegenslag die nog geen plaats gekost had */
    for (let n = 0; n < st.length; n++) {
      const q = st[n], ja = bijS(q.van), jz = n === st.length - 1 ? eind : Math.min(eind, bijS(q.tot)), z = [], mijn = ev.filter(e => { const j = J(e.t); return j >= (n ? ja : 0) && (j < jz || n === st.length - 1 || gevallen && jz === eind); }); if (n && ja >= eind) break;
      const zeg = x => { if (x) z.push(vul(x)); }; let kwijt = null; const doe = (j0, j1) => { // even voorbijgelopen en meteen weer terug: dat is één zin
        const w = wissel(j0, j1), x = loop(j0, j1); if (!x) return; if (kwijt && z.length === kwijt.m && !w.uit.length && w.in.length === kwijt.q.length && w.in.every(q => kwijt.q.includes(q))) { z.pop(); for (const q of w.in) al[q] = 0; zeg(`${lijst(w.in)} ${w.in.length > 1 ? 'kwamen' : 'kwam'} even voorbij, maar {n} pakte ${w.p1 === 1 ? 'de kop' : naar(w.p1, j1)} meteen terug`); kwijt = null; return; }
        zeg(x); kwijt = w.uit.length && !w.in.length ? { m: z.length, q: w.uit } : null; };
      if (!n) { // de klep: hoe kwam de hond weg, en waar lag hij na dertig meter
        const j = Math.min(eind, bijS(Math.min(K.s0 + 30, q.tot))), p = plek(j), klep = Spel.KLEP.van(K.ras), M = d.momOp && /start$|tevroeg/.test(d.mom) ? d.mom : '', los = M === 'slechtestart' || M === 'tevroeg', s = M ? M === 'superstart' ? 1 : -1 : d.reactie > klep + .27 ? -1 : d.reactie < klep + .1 ? 1 : 0;
        const weg = M === 'superstart' ? '{N} schoot als een kogel de kist uit' : M === 'slechtestart' ? 'De klep was al open toen {n} nog stond te kijken' : M === 'tevroeg' ? '{N} wilde te vroeg weg en sprong tegen de dichte klep' : s < 0 ? '{N} kwam traag uit de kist' : s > 0 ? '{N} was bliksemsnel weg uit de kist' : kies('{N} kwam goed weg', '{N} ging netjes mee uit de kist'); gezegd = p; cur = j;
        const waar = p === 1 ? s < 0 ? ', maar lag na dertig meter toch op kop' : ' en lag na dertig meter op kop' : s > 0 && p > 3 || s < 0 && p < 3 ? `, maar lag na dertig meter ${s < 0 ? 'toch ' : ''}${rang(p, j)}` : ` en lag na dertig meter ${rang(p, j)}`; zeg(los ? weg : `${weg}${waar}`); if (los) zeg(`${p < 3 ? 'Toch' : 'Na dertig meter'} lag {n} ${p < 3 ? 'na dertig meter ' : ''}${p === 1 ? 'op kop' : rang(p, j)}`);
      } else cur = Math.max(cur, ja);
      mijn.forEach((e, m) => { const j0 = Math.max(0, J(e.t - .08)), vlg = mijn[m + 1], nogU = ev.find(x => x.t > e.t), tot = Math.min((e.t2 || e.t) + (e.duur || 2.5), vlg ? vlg.t - .05 : 1e9, Math.max(b.t[jz], e.t + 1), nogU ? nogU.t - .05 : 1e9, T1), j1 = Math.max(j0, Math.min(eind, J(tot))); if (j0 > cur) { doe(cur, j0); cur = j0; } zeg(e.z); if (e.t < 1.9 && !n && j1 <= cur) return; const g = gevolg(e, Math.max(cur, j0), Math.max(cur, j1), e.t > T1 - .4); zeg(g); open = !g && e.s < 0 && e.g > 3 ? b.t[j1] : null; cur = Math.max(cur, j1); });
      if (cur < jz) { doe(cur, jz); cur = jz; } if (!z.length) { const j = n === st.length - 1 ? Math.max(ja, bijS(K.sFin - 12)) : jz; zeg(stil(plek(j) === plek(jz) ? j : jz)); }
      delen.push({ n: q.n, z: z.map(x => x + '.').join(' '), p: gevallen && jz >= eind ? 0 : plek(Math.max(jz, Math.min(cur, eind))) }); if (jz >= eind) break;
    }
    if (d.f) { // over de streep. De plek op de streep en de plek in de uitslag kunnen verschillen: wie stoorde, telt niet mee
      const l = K.klaar, m = l.indexOf(d) + 1, u = K.uitslag(), p = u.indexOf(d) + 1, fout = l.slice(0, m - 1).filter(x => x.storen), w = u[0], z = [], ver = (a, c) => Math.max(0, c.f - a.f) * (c.v0f || 15), W = K.d.indexOf(w);
      if (d.storen) z.push(`{N} kwam als ${RANG[m]} over de streep, maar wie stoort ligt uit de wedstrijd`);
      else {
        const na = u.slice(p).find(x => x.f && !x.storen); if (p === 1) z.push(na ? `{N} won met ${maat(ver(d, na))} voor ${nmI(K.d.indexOf(na))}` : '{N} won, als enige zonder pech'); else { const g = ver(w, d); z.push(g < .75 ? `{N} werd ${RANG[p]}: ${p === 2 ? `${nmI(W)} was maar ${maat(g)} eerder` : `maar ${maat(g)} achter winnaar ${nmI(W)}`}` : `{N} kwam als ${p > 3 && p === K.d.length ? 'laatste' : RANG[p]} binnen, ${maat(g)} achter winnaar ${nmI(W)}`); } if (fout.length) z.push(`${fout.map(x => nmI(K.d.indexOf(x))).join(' en ')} ${fout.length > 1 ? 'waren' : 'was'} nog eerder over de streep, maar ${fout.length > 1 ? 'stoorden en tellen' : 'stoorde en telt'} niet mee`); }
      delen.push({ n: 'Finish', z: z.map((x, y) => vul(y ? x : x.replace('{N}', naamK)) + '.').join(' '), p: d.storen ? 0 : p });
    }
    return { delen };
  }
  /* ---------- waar bleef de tijd? Punt 5 van de werklijst. Jeroen koos dat in het rapport (1-1-2027): "Na een ren lees je waar je hond tijd verloor. Daar komt één knop bij, en die zet de training klaar die daarbij helpt."
     Per stuk van de baan: hoeveel seconden de hond daar verloor (plus) of won (min) op de winnaar. Won hij zelf, dan op nummer twee. Bij elkaar zijn de stukken precies het verschil in de uitslag.
     k = waardoor het kwam: start, bocht, recht, adem (de adem was op), gedrang (zat klem) of duw. HELP: welke eigenschap daarbij hoort, en welke training ---------- */
  const HELP = { start: ['start', 'bal'], recht: ['top', 'bal'], bocht: ['bocht', 'bocht'], adem: ['duur', 'fiets'], gedrang: ['inzicht', 'samen'], duw: ['sterk', 'sok'] };
  function tijd(K, d) {
    if (!d.f || d.storen || d.hink || !K.band) return null; const u = K.uitslag().filter(x => x.f && !x.storen), wint = u[0] === d, r = wint ? u[1] : u[0]; if (!r || r === d) return null;
    const b = K.band, X = {}; Spel.BAND.forEach((k, m) => { X[k] = m; }); const hs = x => Math.round(x * 100), ij = (x, s) => { const l = b.d; for (let j = 1; j < l.length; j++) if (l[j][x.i][X.s] >= s) return j; return l.length - 1; };
    const op = (x, s) => { const j = ij(x, s), z = b.d[j][x.i][X.s], a = b.d[j - 1][x.i][X.s]; return z > a ? b.t[j - 1] + (b.t[j] - b.t[j - 1]) * Math.min(1, (s - a) / (z - a)) : b.t[j]; }; // het moment waarop een hond bij s meter was
    const st = stukken(K); let was = 0; const som = {}, aantal = {}, l = st.map((q, n) => {
      const nu = n === st.length - 1 ? hs(d.f) - hs(r.f) : hs(op(d, q.tot) - op(r, q.tot)), t = nu - was, ja = n ? ij(d, q.van) : 0, jz = Math.max(ja, n === st.length - 1 ? ij(d, K.sFin) : ij(d, q.tot)), v = (j, k) => b.d[j][d.i][X[k]] || 0; was = nu;
      let e = 1; for (let j = ja; j <= jz; j++) e = Math.min(e, v(j, 'e')); const klem = v(jz, 'ingesloten') - v(ja, 'ingesloten'), duw = K.log.some(x => x.i === d.i && x.denk === 'stoot' && x.duw && x.t >= b.t[ja] && x.t <= b.t[jz]);
      const k = klem > Math.max(1, .25 * (b.t[jz] - b.t[ja])) ? 'gedrang' : duw ? 'duw' : !n ? 'start' : e < .12 ? 'adem' : q.b && n < st.length - 1 ? 'bocht' : 'recht'; if (t > 0) { som[k] = (som[k] || 0) + t; aantal[k] = (aantal[k] || 0) + 1; } return { n: q.n, t: t / 100, k };
    });
    return { bij: r, wint, l, top: Object.keys(som).sort((a, c) => som[c] - som[a]).map(k => ({ k, s: som[k] / 100, n: aantal[k], e: HELP[k][0], w: HELP[k][1], st: l.filter(q => q.k === k && q.t > 0) })) };
  }
  /* de slotzin na een gewonnen ren waar verder niets bijzonders aan was. Vroeger stond daar ook na een finale "Precies wat je van deze hond mocht verwachten.", en zo voelt winnen niet.
     o: ronde (3 = finale), voor = seconden voor op de tweede, n = een vast getal per ren, zodat dezelfde ren altijd dezelfde zin houdt */
  const FIN = ['Hier train je het hele jaar voor. Straks een bos bloemen, en vanavond iets extra\'s in de bak.', 'Een finale winnen went nooit. Straks sta je op de foto, met een hond die alleen naar huis wil.', 'De finale gewonnen. Bel vanavond iedereen op, ook wie er niets van weet.', 'Eerste in de finale. De omroeper moest het twee keer zeggen, zo hard werd er geklapt.'],
    NEUS = ['Eerste, op een neuslengte. Zo krap mag het ook.', 'Het scheelde bijna niets, en het viel jouw kant op.', 'Pas op de finishfoto zag je wie er won. Jij dus.'], RUIM = ['Ruim voor de rest. Aan de reling werd er al geklapt voordat de tweede binnen was.', 'Met zoveel voorsprong kon je rustig gaan staan kijken.', 'Zo ver voor de rest, daar praten ze in de kantine nog over.'], GEWOON = ['Netjes gewonnen. Daar kwam je voor.', 'Eerste over de streep, en dat voelt elke keer weer goed.', 'Gewonnen. Je hond snapt er niets van en wil vooral de haas terug.'];
  function winst(o) { const l = o.ronde === 3 ? FIN : o.voor < .08 ? NEUS : o.voor > .55 ? RUIM : GEWOON; return l[Math.abs(Math.round(o.n || 0)) % l.length]; }
  return { maak, stukken, winst, tijd, HELP };
})();
if (typeof module !== 'undefined') module.exports = Verslag;
