/* Het menu groeit met je mee, en je volgende doel staat boven aan Thuis (werklijst van Jeroen, 31-12-2026, punt 1 en 2).
   Punt 1: "Je begint met één hond en één knop. Fokken, dekreuen en honden kopen komen erbij zodra je kas dat toelaat."
   Punt 2: "Eén vaste regel bovenaan, zoals: nog ƒ 40 voor een nest. Zo weet je waarvoor je speelt."
   S.deel = { deel: dag waarop het erbij kwam } zolang er nog iets komt. Geen S.deel (elke kennel van voor deze versie, en elk ander begin) = alles is er al. S.deelNw = wat de speler nog niet bekeken heeft. */
const Groei = (() => {
  const gulden = n => `ƒ\u00a0${String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, '.')}`, liep = S => S.honden.some(h => h.uitslagen.length), thuis = S => S.avond === S.t, eigen = S => S.honden.filter(h => !h.pensioen && !h.leen);
  const kort = t => Spel.datum(t).replace(/ \d{4}$/, ''), weken = d => { const w = Math.max(1, Math.round(d / 7)); return d < 11 ? `${Math.max(1, Math.round(d))} ${Math.round(d) === 1 ? 'dag' : 'dagen'}` : `${w} weken`; };
  // wat het goedkoopste nest kost bij een reu die je nu mag vragen
  const nestGeld = S => Math.min(...[...Spel.REUEN, ...Spel.baanReuen(S), ...eigen(S).filter(h => h.sekse === 'reu' && Spel.maanden(h, S.t) >= 15)].filter(r => (r.roem || 0) <= S.roem).map(r => Leven.dekking(S, r).geld));
  // in deze volgorde. x = de zin bij het nieuws, naar = het blad dat opengaat
  const DEEL = {
    training: { als: liep, n: 'Training', x: () => 'De eerste wedstrijd zit erop. Vanaf nu kies je wat je hond traint.' },
    kast: { als: liep, n: 'Prijzenkast', naar: 'kast', x: () => 'Daar staan je bekers, je rozetten en de records.' },
    krant: { als: S => S.i > 0 },
    kantine: { als: S => S.i > 0, n: 'Kantine', naar: 'kantine', x: () => 'Daar hangt het prikbord en ligt het clubblad.' },
    ren: { als: S => S.i > 1 || S.i > 0 && thuis(S), n: 'Agenda', naar: 'ren', x: () => 'Daar staan alle wedstrijden van het jaar en de ranglijst.' },
    voeding: { als: S => S.i > 1 || S.i > 0 && thuis(S), n: 'Voeding', x: () => 'Vanaf nu kies je ook wat je hond eet. Dat staat onder de trainingen.' },
    foto: { als: S => S.i > 0 && !thuis(S), n: 'Fotorolletje', x: () => `Je hebt een camera bij je. Druk in de ren op de kleine camera. In de winter zie je wat erop staat.` },
    fokken: { als: S => S.kas >= nestGeld(S) || S.honden.some(h => h.drachtig) || !!S.nestIn, n: 'Fokken', naar: 'fokken', x: S => `Er zit ${gulden(S.kas)} in kas. Dat is genoeg voor een nest.` },
    kopen: { als: S => S.kas >= Spel.KOOP.van && !(S.schuld > 0), n: 'Hond kopen', naar: 'kopen', x: S => `Er zit ${gulden(S.kas)} in kas. Dat is genoeg voor een jonge hond.` }
  }, LIJST = Object.keys(DEEL);
  const mee = () => typeof Instel === 'undefined' || Instel.get('groei') !== 'alles';
  const begin = S => { S.deel = {}; S.deelNw = []; }, alles = S => { delete S.deel; delete S.deelNw; };
  const open = (S, k) => !S || !S.deel || !mee() || !!S.deel[k];
  // kijkt of er iets bij komt. Klaar als alles er is en bekeken is
  function kijk(S) {
    // na drie seizoenen mag je opnieuw beginnen met je beste pup (punt 4 van zijn werklijst): één keer een bericht, de knop staat in de Prijzenkast
    if (!S.rondeMeld && !S.einde && !S.oefen && !S.vrij && Spel.rondeMag(S) && Spel.stam(S).length) { S.rondeMeld = 1; (S.nieuws = S.nieuws || []).push(`${Spel.seizoenen(S) === Spel.REG.OPNIEUW.na ? 'Het derde seizoen zit erop. ' : ''}Je kunt nu opnieuw beginnen in 1987, met Lotje en je beste eigen pup. Dat kan in de Prijzenkast, wanneer jij wilt. Deze kennel blijft dan bewaard.`); }
    if (!S.deel) return; for (const k of LIJST) if (!S.deel[k] && DEEL[k].als(S)) { S.deel[k] = S.t; if (DEEL[k].n) S.deelNw = [...(S.deelNw || []), k]; }
    for (const k of ['training', 'voeding', 'foto']) if (S.deelNw?.includes(k) && S.deel[k] !== S.t) gezien(S, k); // staan op de kaart van je hond, dus na een dag zijn ze gezien
    if (LIJST.every(k => S.deel[k]) && !(S.deelNw || []).length) alles(S);
  }
  const gezien = (S, k) => { if (S.deelNw?.includes(k)) S.deelNw = S.deelNw.filter(q => q !== k); }, isNieuw = (S, k) => !!S.deelNw?.includes(k) && mee();
  // wat er vandaag bij kwam en nog niet bekeken is
  const nieuws = S => mee() ? (S.deelNw || []).filter(k => S.deel?.[k] === S.t && k !== 'kantine').map(k => ({ k, n: DEEL[k].n, x: DEEL[k].x(S), naar: DEEL[k].naar })) : [];

  /* ---------- het volgende doel: één zin, met hoe ver je bent (d van 0 tot 1) en naar welk blad hij gaat ---------- */
  function doel(S) {
    if (S.einde || S.vrij || S.oefen || Leenhond.beslis(S)) return null; const e = Spel.KAL[S.i], h = eigen(S), l = Leenhond.van(S), baan = q => Spel.BANEN[q.baan].n;
    if (!liep(S)) { const q = e.baan && !thuis(S) ? e : Spel.komend(S).find(x => x.baan && x.t > S.t); return q ? { x: q === e ? `Je eerste wedstrijd is vandaag, in ${baan(q)}` : `Je eerste wedstrijd: ${baan(q)}, ${kort(q.t)}` } : null; }
    { const u = Hek.uiZin(S); if (u) return { x: `Met ${u.n} eerder binnen zijn dan ${u.r} van ${u.w.n}, de volgende keer dat ze samen lopen` }; }
    if (S.schuld > 0) return { x: `Nog ${gulden(S.schuld)} schuld bij de bank`, d: 1 - S.schuld / Spel.SCHULD.bedrag, naar: 'kast' };
    if (l) { const t = Leenhond.tekort(S), w = `${Spel.BANEN[l.leen.b].n}, ${kort(l.leen.tot)}`; return { x: t ? `Nog ${gulden(t)} om ${l.naam} te houden, tot ${kort(l.leen.tot)}` : `Genoeg geld om ${l.naam} te houden. Kiezen na ${w}`, d: S.kas / Leenhond.LEEN.prijs }; }
    const dr = h.filter(x => x.drachtig).sort((a, b) => a.drachtig.t - b.drachtig.t)[0]; if (dr) { const d = (dr.drachtig.t - S.t) / Spel.DAG; return { x: `Nog ${weken(d)} tot de pups van ${dr.echt ? 'Lotje' : dr.naam} er zijn`, d: 1 - d / 63 }; }
    const jong = h.filter(x => Spel.maanden(x, S.t) < 15).sort((a, b) => a.geb - b.geb)[0]; if (jong) { const m = Spel.maanden(jong, S.t), w = Spel.OEFENING.jeugd.w, eerst = m < w, tot = eerst ? w : 15, n = Math.max(1, Math.ceil(tot - m)); return !eerst && !jong.jeugdnr && !jong.gekocht ? { x: `${jong.naam} mag achter de haas, op de clubzaterdag`, d: m / 15 } : { x: `Nog ${n} ${n === 1 ? 'maand' : 'maanden'} tot ${jong.naam} ${eerst ? 'achter de haas mag' : 'mag rennen'}`, d: m / tot }; }
    const teef = h.some(x => x.sekse === 'teef' && !Spel.kanDekken(x, S.t)), nest = teef ? nestGeld(S) : 0; if (teef && S.kas < nest) return { x: `Nog ${gulden(nest - S.kas)} voor een nest`, d: S.kas / nest, naar: open(S, 'fokken') ? 'fokken' : '' };
    if (teef && !S.honden.some(x => x.nesten || x.pid?.length)) return { x: 'Genoeg geld voor een eerste nest', d: 1, naar: 'fokken' };
    const op = h.filter(x => ['B', 'C'].includes(x.klasse)).map(x => [x, Spel.stand(x)[0]]).sort((a, b) => b[1] - a[1])[0]; if (op) { const n = Math.max(1, Spel.PROMO - op[1]), wie = op[0].echt ? 'Lotje' : op[0].naam; return { x: `Nog ${n} punten, dan gaat ${wie} naar klasse ${{ C: 'B', B: 'A' }[op[0].klasse]}`, d: op[1] / Spel.PROMO }; }
    const t = Spel.komend(S).find(x => x.titel && x.baan && (x.t > S.t || x.t === S.t && !thuis(S))); return t ? { x: `Op naar het ${t.titel.replace(/ \(.*\)/, '')}: ${baan(t)}, ${kort(t.t)}`, naar: open(S, 'ren') ? 'ren' : '' } : null;
  }
  return { DEEL, LIJST, begin, alles, open, kijk, gezien, isNieuw, nieuws, doel, nestGeld };
})();
