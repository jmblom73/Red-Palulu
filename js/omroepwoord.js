/* Omroepwoord: wat de omroeper in beeld zegt over de baan, het weer en de stand van de dag (punt 9 van Jeroens lijst, 1-1-2027).
   voor = één zin terwijl de honden in het hok gaan, vul = af en toe een zin tijdens de ren, na = de snelste tijd van de dag.
   Alles komt uit het spel van dat moment: de baan, het weer erboven en de tijden van vandaag. Niets over echte uitslagen, en niets wat we van een echte baan niet weten.
   Een zin is [kenmerk, tekst]. Wat hij pas nog zei, komt niet meteen terug. */
const Omroepwoord = (() => {
  const kom = (x, n = 2) => x.toFixed(n).replace('.', ','), TEL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'], tel = n => TEL[n] || n;
  let gehad = [], beurt = 0, weerWas = '';
  const pak = l => { const v = l.filter(x => !gehad.includes(x[0])); if (!v.length) return ''; const [k, z] = v[Math.floor(Math.random() * v.length)]; gehad = [...gehad, k].slice(-16); return z; };

  // de rennen van vandaag die al gelopen zijn
  function vandaag(S) { const was = new Set(), l = []; for (const T of Object.values(S?.toer || {})) for (const o of [...(T.oud || []), { h: T.h }]) for (const r of o.h || []) if (r.uit?.length && !was.has(r)) { was.add(r); l.push({ T, u: r.uit }); } return l; }
  const goed = u => u.f > 0 && !u.val && !u.dis, heet = (S, T, id) => Spel.vind(S, T, id)?.naam, snelst = (S, l) => l.flatMap(q => q.u.filter(goed).map(u => ({ f: u.f, n: heet(S, q.T, u.id) }))).filter(u => u.n).sort((a, b) => a.f - b.f)[0];
  const gewoon = S => !!S && !S.vrij && !S.oefen;

  function stand(K, S) {
    if (!gewoon(S)) return []; const l = vandaag(S), uit = []; if (!l.length) return [['eerste', 'De eerste ren van vandaag. De koffie is nog te heet om te drinken.']];
    const T = Object.values(S.toer).find(T => T.r > 1 && T.h?.some(r => !r.uit && K.d.every(d => r.l.includes(d.h.id)))), er = T?.oud?.at(-1)?.h; // de halve finale of de finale: wie was er net het snelst?
    if (er?.length) { const in_ = new Set(K.d.map(d => d.h.id)), b = er.flatMap(r => r.uit || []).filter(u => goed(u) && in_.has(u.id)).sort((a, b) => a.f - b.f)[0], n = b && heet(S, T, b.id); if (n) uit.push(['net' + n, `${T.r === 3 ? 'In de halve finales' : 'In de vorige ronde'} was ${n} het snelst, met ${kom(b.f)}.`]); }
    const s = snelst(S, l); if (s && l.length > 1) uit.push(['snel' + s.f, `De snelste tijd van vandaag staat op ${kom(s.f)}, van ${s.n}.`]);
    const won = l.filter(q => goed(q.u[0]) && S.honden.some(h => h.id === q.u[0].id)); if (won.length > 1) uit.push(['won' + won.length, `Kennel ${S.kennel} won vandaag al ${tel(won.length)} rennen. De rest staat te overleggen.`]); else if (won.length) uit.push(['won1', `Kennel ${S.kennel} won vandaag al een ren, met ${heet(S, won[0].T, won[0].u[0].id)}.`]);
    if (l.length > 4 && l.every(q => q.u.every(u => !u.val && !u.hink && !u.teen))) uit.push(['heel', `Al ${tel(l.length)} rennen, en elke hond liep zelf terug naar de auto. Even afkloppen.`]);
    return uit;
  }

  const SEIZOEN = m => m === 2 || m === 3 ? ['fris', 'Droog, maar fris. De dekens gaan pas af bij het hok.'] : m === 4 ? ['mei', 'Een droge dag in mei. Daar zijn windhonden voor gemaakt.'] : m > 4 && m < 8 ? ['zomer', 'Een droge zomerdag. Bij het clubhuis staat water voor de honden.'] : m === 8 ? ['sept', 'Droog, en niet te warm. Hier kan een snelle tijd vallen.'] : ['koud', 'Koud, maar droog. De dekens gaan pas af bij het hok.'];
  function weer(K) {
    const w = K.weer || {}, b = K.baan.n, m = new Date(K.dag).getUTCMonth();
    if (w.onweer) return [['onweer', 'Het rommelt in de verte. Hopen dat het daar blijft.'], ['donker', `Het wordt donker boven ${b}. De vlaggen gaan al naar binnen.`]];
    if (w.soort === 'stort') return [['stort', 'Het komt met bakken uit de hemel. Alleen de haas klaagt niet.'], ['zwem', 'Wat een water! Dek vier zou liever zwemvliezen hebben.']];
    if (w.soort === 'regen') return [['regen', `Het regent in ${b}. De baan wordt zwaar, dus pas op in de bocht.`], ['paraplu', 'Regen. Mag de paraplu in de laatste bocht omlaag? De jury ziet niets.']];
    if (w.soort === 'miezer') return [['miezer', 'Het miezert. Een whippet noemt dat een stortbui.'], ['drup', `Een paar druppels in ${b}. De bazen hebben nu ook een dekje aan.`]];
    if (w.nat > .1) return [['nat', 'Het is droog, maar de baan is nog nat. Pas op in de bocht.'], ['plas', 'De bui is weg. De plassen zijn gebleven.']];
    return [SEIZOEN(m), ...(K.finaleRen ? [['laag', 'De zon staat al laag. Nog één keer stil, en dan de finale.']] : [])];
  }

  const recht = K => { let r = 0; for (let x = K.sFin; x > K.s0 && !K.bocht(x); x--) r++; return r; }, maat = K => K.baan.kort || K.baan;
  function baan(K, S) {
    const b = maat(K), n = K.baan.n, m = Math.round(K.afstand), zand = b.grond === 'zand', r = recht(K), q = S?.records?.[K.baan.id + K.afstand];
    return [['welkom' + n, `Welkom in ${n}. Vandaag ${m} meter over ${zand ? 'zand' : 'gras'}.`], ...(zand ? [['zand', 'We rennen hier op zand. Wie achteraan loopt, krijgt het in de ogen.']] : []),
      ...(b.R < 38 ? [['krap', `Krappe bochten, hier in ${n}. Wie binnendoor durft, spaart meters.`]] : b.R > 46 ? [['ruim', `Ruime bochten, hier in ${n}. Daar kan een grote hond zijn benen kwijt.`]] : []),
      ...(r > 49 ? [['lang' + n, `Na de laatste bocht is het nog ${r} meter. Daar kan alles nog veranderen.`]] : r < 25 ? [['kort' + n, 'Na de laatste bocht is de finish er meteen. Vooraan zitten dus.']] : []),
      ...(m > 449 ? [['ver', `${m} meter vandaag. Halverwege begint de ren pas echt.`]] : []), ...(q?.t ? [['rec' + q.t, `Het baanrecord in dit spel: ${kom(q.t)}, van ${q.n}.`]] : [])];
  }

  // vóór de start. De eerste ren van de dag: de baan. Verandert het weer, dan gaat dat voor. In de finale de stand. Verder om de beurt
  function voor(K, S) {
    if (!K?.baan || K.bron || K.oud || K.bijz || K.samen || S?.oefen || K.ras === 'greyhound') return ''; const F = { baan, weer, stand }, w = K.weer?.onweer ? 'onweer' : K.weer?.soort || 'droog', anders = w !== weerWas && w !== 'droog' || weerWas !== '' && w !== weerWas; weerWas = w;
    const l = ['stand', 'weer', 'baan'], i = beurt++ % 3, rij = [...l.slice(i), ...l.slice(0, i)], eerst = anders ? 'weer' : K.finaleRen ? 'stand' : gewoon(S) && !vandaag(S).length ? 'baan' : ''; if (eerst) rij.unshift(eerst);
    for (const k of rij) { const z = pak(F[k](K, S)); if (z) return z; } return '';
  }

  // tijdens de ren. st = de honden op volgorde, K.om onthoudt de achterstand van net, zodat hij ziet wie eraan komt
  function vul(K, st, S) {
    const l = [], [a, b, c, d] = st, z = st.at(-1), b0 = maat(K), rest = K.sFin - a.s, w = K.weer || {}, om = K.om, gat = new Map(st.map(x => [x.i, a.s - x.s])); K.om = { t: K.t, kop: a.i, gat }; if (K.halsband) return '';
    if (om && om.kop === a.i && K.t - om.t > 3) for (const x of st.slice(1, 5)) if (om.gat.get(x.i) - gat.get(x.i) > 1.3 && gat.get(x.i) > .8) { l.push(['komt' + x.i, `Daar komt ${x.naam}! Nog ${gat.get(x.i) < 1.5 ? 'één meter' : tel(Math.round(gat.get(x.i))) + ' meter'}.`]); break; }
    if (K.bocht(a.s)) { l.push(['plat', b0.R < 38 ? `Krappe bocht! ${a.naam} gaat er plat doorheen.` : `${a.naam} ligt plat in de bocht.`]); const u = st.slice(1, 5).find(x => x.lat - a.lat > 1.9); if (u) l.push(['buiten', `${u.naam} gaat buitenom. Dat kost meters.`]); }
    if (d && c.s - d.s < .5 && b.s - c.s > .8) l.push(['derde', `${c.naam} en ${d.naam} vechten om plek drie.`]);
    if (a.s - b.s > 5) l.push(['gevlogen', `${a.naam} is gevlogen. De rest rent om plek twee.`]);
    if (K.t > 6 && st.length > 4 && a.s - z.s < 5.5) l.push(['samen', `Het hele veld zit binnen ${tel(Math.ceil(a.s - z.s))} meter. Zo zien we het graag!`]);
    if (a.s - z.s > 7) l.push(['uitzicht', `${z.naam} ligt laatste, maar heeft wel het mooiste uitzicht.`]);
    if (b0.grond === 'zand' && z.s - a.s > -14) l.push(['ogen', `Het zand vliegt ${z.naam} om de oren.`]);
    if (w.valt > 0) l.push(['door', 'Het regent door, maar niemand kijkt omhoog.']); if (w.nat > .3) l.push(['zwaar', `Een zware baan vandaag. Kijk eens wat ${a.naam} daarvan vindt: niets.`]);
    if (gewoon(S) && rest > 80 && rest < 190) { const v = vandaag(S), s = v.length > 2 && snelst(S, v); if (s) l.push(['jaagt', `De tijd om te kloppen vandaag: ${kom(s.f)}.`]); }
    return pak(l);
  }

  // na de finish: was dit de snelste tijd van vandaag?
  function na(K, S) { const w = K.klaar[0]; if (!gewoon(S) || !w || w.storen || w.val || K.bron || K.bijz || K.halsband) return ''; const l = vandaag(S), s = l.length > 1 && snelst(S, l), f = +w.f.toFixed(2); return s && f < s.f ? `${kom(f)} voor ${w.naam}. De snelste tijd van vandaag!` : ''; }
  return { voor, vul, na, vandaag, lijsten: { baan, weer, stand }, wis() { gehad = []; beurt = 0; weerWas = ''; } };
})();
