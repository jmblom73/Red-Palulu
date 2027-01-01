/* Kort seizoen (werklijst van Jeroen, 31-12-2026, punt 14: "Alleen de zes grootste dagen van elk jaar. Tien seizoenen duren dan ongeveer 11 uur."), naast het lange seizoen.
   De kalender blijft dezelfde. Op de zes grote dagen ga je zelf, naar de andere wedstrijden gaat ome Cor met je honden. Daardoor kloppen geld, punten, training en uitslagen net zo als in een lang seizoen, en mag je op elk moment wisselen.
   Ome Cor is zuinig: een hond die nog moe is blijft thuis, en ook wie binnen een week zelf een grote dag heeft. Onderweg gebeuren er geen ongelukken en wordt er geen verborgen talent ontdekt (S.cor, zie speelDoor in js/spel.js): dat hoort bij de dagen waar je zelf bij bent.
   S.kort = 1: kort seizoen. S.halte = de dag waarop het spel stopte. S.korto = 1: er viel een kampioenschap weg omdat niemand mocht starten, dus de volgende gewone wedstrijd komt ervoor in de plaats.
   S.reis = { tot: de dag van aankomst, geld, l: [uitslagen], mis: [gemiste grote dagen] }: wat er onderweg gebeurde, voor het blokje op Thuis */
self.Kort = (() => {
  const DAGEN = 6, MOE = 20, RUIM = 8, KAL = Spel.KAL, DAG = Spel.DAG, WEEK = 7 * DAG, jaar = t => new Date(t).getUTCFullYear();
  // hoe groot is een dag? Een kampioenschap gaat voor, dan internationaal, dan een dag die echt zo in de krant stond
  const TITEL = [[/Wereld/, 40], [/Europees/, 34], [/langebaan/, 24], [/Nederlands/, 30]], punten = e => (e.titel ? (TITEL.find(q => q[0].test(e.titel)) || [0, 20])[1] : 0) + (e.int ? 4 : 0) + (e.echt ? 2 : 0) + (e.naam ? 2 : 0);
  let set = null;
  function dagen() {
    if (set) return set; set = new Set(); const per = {}; KAL.forEach((e, i) => { if (e.baan) (per[jaar(e.t)] ||= []).push(i); });
    for (const j in per) {
      const l = per[j], p = new Set(+j === jaar(KAL[0].t) ? l.slice(0, 4) : l.slice(0, 1)); if (l.includes(KAL.length - 1)) p.add(KAL.length - 1); // het eerste jaar begint met de eerste vier dagen: dan leer je het spel, en dan logeert de leenhond
      for (const i of l.filter(i => KAL[i].titel).sort((a, b) => punten(KAL[b]) - punten(KAL[a]))) if (p.size < DAGEN) p.add(i);
      // de rest: grote dagen, en liefst niet vlak naast een dag die er al is
      while (p.size < Math.min(DAGEN, l.length)) p.add(l.filter(i => !p.has(i)).map(i => [i, punten(KAL[i]) + Math.min(8, ...[...p].map(q => Math.abs(KAL[q].t - KAL[i].t) / WEEK))]).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]);
      for (const i of p) set.add(i);
    }
    return set;
  }
  const groot = i => dagen().has(i), aan = S => !!S && !!S.kort && !S.na /* na het feest kies je zelf */ && !S.oefen && !S.vrij;
  // mag deze hond dan starten? Een blessure is tegen die tijd misschien over
  const mag = (S, h, e) => { const d = Math.max(0, (e.t - S.t) / DAG); return !Spel.magStarten(h.blessure > 0 && d ? { ...h, blessure: Math.max(0, h.blessure - d) } : h, e, e.t); };
  // ga je hier zelf heen? st.over telt een kampioenschap dat wegviel
  function halt(S, i, st) {
    const e = KAL[i]; if (i >= Spel.slot(S)) return true; if (!e.baan) return !!KAL[i - 1]?.baan; // van de twee winterdagen alleen de eerste
    if (groot(i)) { if (!e.titel || S.honden.some(h => mag(S, h, e))) return true; st.over = 1; return false; } if (st.over && !e.titel) { st.over = 0; return true; } return false;
  }
  const begin = S => { const st = { over: S.korto || 0 }; if (!zelf(S)) halt(S, S.i, st); return st; };
  const zelf = S => !aan(S) || !KAL[S.i].baan || [S.halte, S.sfeer, S.avond].includes(S.t) || halt(S, S.i, {});
  // de volgende dag waarop het spel stopt, en de volgende wedstrijd waar je zelf heen gaat
  const zoek = (S, ok) => { const st = begin(S); for (let i = S.i + 1; i <= Spel.slot(S); i++) if (halt(S, i, st) && ok(i)) return KAL[i]; return null; };
  const halte = S => zoek(S, () => true), volgende = (S, na) => !na && KAL[S.i].baan && S.avond !== S.t && zelf(S) ? KAL[S.i] : zoek(S, i => !!KAL[i].baan);

  // de wedstrijden waar je dit jaar nog zelf heen gaat, vandaag meegerekend, zoals het er nu naar uitziet (voor de bijzondere dagen)
  const komend = (S, j) => { const st = begin(S), l = KAL[S.i].baan && zelf(S) ? [S.i] : []; for (let i = S.i + 1; i <= Spel.slot(S) && jaar(KAL[i].t) <= j; i++) if (halt(S, i, st) && KAL[i].baan) l.push(i); return l; };

  // wie gaat er vandaag met ome Cor mee?
  function wie(S) {
    const e = KAL[S.i], n = halte(S), dicht = n?.baan && (n.t - S.t) / DAG < RUIM; if (!e.baan || S.avond === S.t) return [];
    return S.honden.filter(h => !h.pensioen && h.mee !== 0 && h.moe <= MOE && !(h.leen && S.t > h.leen.tot) && !Spel.magStarten(h, e, S.t) && !(dicht && mag(S, h, n)));
  }
  function cor(S, l = wie(S)) {
    const e = KAL[S.i], gr = {}, uit = []; if (!l.length) return uit; S.cor = S.t; for (const h of l) (gr[Spel.groep(h, e)] ||= []).push(h);
    for (const k in gr) { if (S.toer?.[k]) continue; const T = Spel.speelDoor(S, Spel.begin(S, e, k, gr[k]), e, 1); for (const h of gr[k]) { const p = T.punt?.[h.id], q = p && T.eind[p.plaats - 1]; uit.push({ t: S.t, b: e.baan, h: h.id, n: h.echt ? 'Lotje' : h.naam, p: p?.plaats, r: p?.dis ? 'dis' : q ? q.r : -1, op: p?.promotie, neer: p?.degradatie }); } }
    S.avond = S.t; return uit;
  }
  /* de tijd vooruit, tot de volgende dag waarop je zelf iets doet. Elke stap geeft terug waar ome Cor is, eerst zonder en dan met de uitslag, zodat het scherm tussendoor kan bijwerken */
  function* reis(S) {
    const st = begin(S), kas = S.kas, R = { l: [], mis: [], geld: 0 }, los = [], eigen = () => S.nieuws.slice(0, S.nieuws.eigen ?? S.nieuws.length).filter(x => !/ loops[ .]/.test(x)); // een loopse teef: alleen wat op de dag van aankomst nog geldt
    const dag = function* () { const e = KAL[S.i], l = wie(S), k0 = S.kas; S.cor = S.t; if (groot(S.i) && e.titel) R.mis.push({ t: S.t, b: e.baan, ti: e.titel }); if (!l.length) return; const wat = { e, wie: l }; yield wat; const u = cor(S, l); R.l.push(...u); R.geld += S.kas - k0; yield { ...wat, uit: u }; };
    if (!zelf(S)) yield* dag();
    for (let n = 0; n < 40; n++) { Spel.vooruit(S); delete S.cor; if (S.einde || S.nestIn || halt(S, S.i, st)) break; los.push(...eigen()); if (KAL[S.i].baan) yield* dag(); }
    if (S.einde) return; if (st.over) S.korto = 1; else delete S.korto; if (!S.nestIn) S.halte = S.t; if (R.l.length || R.mis.length) S.reis = { tot: S.t, ...R }; else delete S.reis;
    S.nieuws = [...los.filter((x, i) => los.indexOf(x) === i && !S.nieuws.includes(x)), ...S.nieuws]; for (const h of S.honden) { const q = !h.pensioen && Spel.loops(h, S.t); if (q && q.fase === 'loops' && !S.nieuws.some(x => x.startsWith(h.naam + ' is loops'))) S.nieuws.push(`${h.naam} is loops en mag tot ${Spel.datum(q.tot)} niet racen.`); }
  }
  const verder = S => { for (const _ of reis(S)); return S.nieuws; };
  // de uitslag van één hond op één dag, in een paar woorden
  const RIJ = ['uit in de serie', 'uit in de herkansing', 'in de halve finale'], uitslag = q => `${q.n} ${q.r === 'dis' ? 'gediskwalificeerd' : q.r === 3 ? `${q.p}e` : RIJ[q.r] || 'niet gefinisht'}`;
  return { DAGEN, dagen, groot, aan, halte, zelf, volgende, komend, wie, cor, reis, verder, uitslag };
})();
