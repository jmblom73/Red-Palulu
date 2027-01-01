/* Een oude rivaal komt terug (rapport ronde 2, punt 26): "Een verzonnen tegenstander uit je eerste jaar staat in 1994 met een zoon van zijn hond aan het hek. Hij is niets vergeten."
   Het eerste seizoen onthoudt het spel tegen wie jouw honden het vaakst liepen, en de krapste ren. Dat is dus echt gebeurd in jouw kennel. De baas, zijn zakboekje, de jonge hond en alles wat ze zeggen is verzonnen door Claude.
   Honden die echt bestaan hebben of daarbij horen (h.echt, h.vast, h.ster) doen nooit mee, net als bij js/hek.js.
   Daarna: wie het eerst op drie wedstrijddagen voor de ander eindigt. Het gebruikt de revanche van js/hek.js: S.hek.ui met oud: 1 staat zolang open. Dit is de rekenkant; het praatje staat op het scherm van het hek.
   S.oud = { j: het jaar dat onthouden wordt, b: { hond: wie hij is, hoe vaak k en de krapste ren m }, r: wie het werd { n, s, kl: kleurgenen, zaad, w: de baas, m, k: [jij, hij] }, f: 1 het praatje komt nog, 2 ze lopen tegen elkaar, 3 gewonnen, 4 verloren, 5 niet gewild,
     z: nummer van de jonge hond, zs: zijn sekse, st: [jij, hij], l: [de drie tot vijf rennen], t: laatste dag die telde, zin: de tussenstand, dek: 1 als hij nog een keer gratis mag dekken } */
globalThis.OudeRivaal = (() => {
  const JAAR = 1994, OUDRIVAAL = { later: 2 /* en minstens zoveel jaar na het eerste seizoen */, zeges: 3, minder: 3 /* punten minder dan je eigen hond */, maanden: 26, roem: 5 }; Object.assign(Spel.REG, { OUDRIVAAL });
  const NAAM = 'Nog Een Keer', V = OUDRIVAAL, jaar = t => new Date(t).getUTCFullYear(), heel = d => d.f && !d.val && !d.storen, kort = n => Hek.kort(n), EK = Spel.EK;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), roep = h => h.echt ? 'Lotje' : kort(h.naam), TEL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'], tel = n => TEL[n] || n;
  const mag = r => !r.echt && !r.vast && !r.ster && !r.land && !r.terug && !r.hekbaas && !r.oudr, alle = S => Object.values(S.riv || {}).flat(), zoon = S => S.oud?.z && alle(S).find(h => h.id === S.oud.z) || null;
  const wieVan = h => ({ n: h.naam, s: h.sekse, kl: Object.fromEntries(['K', 'D', 'S', 'tint'].map(k => [k, h.gen[k]])), zaad: h.zaad, w: Hek.wie(h) }), HOND = s => s === 'teef' ? 'dochter' : 'zoon';

  /* ---------- het eerste seizoen: onthouden. Na elke ren, ook als je hem oversloeg ---------- */
  function na(S, T, K, ev) {
    if (S.vrij || S.oefen || S.cor === S.t) return; const o = S.oud = S.oud || { j: jaar(S.t), ...(eerder(S) || {}) }; if (o.r || o.f || o.j !== jaar(S.t)) return; const b = o.b = o.b || {};
    for (const d of K.d) { if (!S.honden.includes(d.h) || d.h.leen || !heel(d)) continue; for (const e of K.d) { if (S.honden.includes(e.h) || !mag(e.h) || !heel(e) || e.f === d.f) continue; const q = b[e.h.id] = b[e.h.id] || { ...wieVan(e.h), c: 0, k: [0, 0] }, v = Math.abs(e.f - d.f); q.c++; q.k[d.f < e.f ? 0 : 1]++; if (!q.m || v < q.m.v) q.m = { t: S.t, b: ev.baan, r: T.r, h: roep(d.h), v: +v.toFixed(2), ok: +(d.f < e.f), ...(K.nat > .3 ? { nat: 1 } : {}) }; } }
    const l = Object.entries(b); if (l.length > 40) for (const [id] of l.sort((a, c) => c[1].c - a[1].c || a[1].m.v - c[1].m.v).slice(30)) delete b[id];
  }
  // een kennel die al jaren liep voordat dit in het spel zat: daar staat alleen nog hoe vaak ze tegen elkaar liepen (h.tegen, js/leven.js)
  function eerder(S) {
    const h = [...S.honden].sort((a, b) => a.geb - b.geb).find(x => x.uitslagen?.length && jaar(x.uitslagen[0].t) < jaar(S.t) && x.tegen); if (!h) return null; const l = Object.entries(h.tegen).filter(([id, q]) => !Spel.VASTIDS.includes(id) && id !== 'mads' && !q[4] && !q[6] && q[0] + q[1] >= 3).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1])[0]; if (!l) return null;
    const [id, q] = l, nu = alle(S).find(x => x.id === id); if (nu && !mag(nu)) return null; return { j: jaar(h.uitslagen[0].t), r: nu ? { ...wieVan(nu), h: roep(h), k: [q[0], q[1]] } : { n: q[3], s: h.sekse, w: Hek.wie({ id }), h: roep(h), k: [q[0], q[1]] } };
  }

  /* ---------- het praatje ---------- */
  const klaar = S => !!S.oud?.r && !S.oud.f && jaar(S.t) >= Math.max(JAAR, S.oud.j + V.later);
  // welke van jouw honden loopt tegen hem: de sterkste die kan, en is hij er al, dan van dezelfde sekse
  const mijn = (S, sekse) => S.honden.filter(h => !h.echt && !h.leen && !h.pensioen && h.klasse && 'ABC'.includes(h.klasse) && Spel.maanden(h, S.t) >= 15 && (!sekse || h.sekse === sekse)).sort((a, b) => !!(a.blessure > 0) - !!(b.blessure > 0) || Spel.totaal(b.k) - Spel.totaal(a.k))[0];
  function komt(S, h) {
    if (S.vrij || S.oefen || !klaar(S) || S.hek?.nu || S.hek?.t === S.t || S.hek?.ui || !h || h.leen || h.echt) return null; const e = mijn(S); if (!e) return null; const q = S.hek = S.hek || { n: 0 }; q.ken = q.ken || {}; const o = S.oud, z = zoon(S) || maak(S, e); o.f = 1; q.t = S.t; q.n++;
    return q.nu = { s: 'oud', t: S.t, h: e.id, r: z.id, rn: z.naam, w: o.r.w, k: 1 };
  }
  // de jonge hond: de kleur van zijn vader of moeder, en ongeveer zo goed als jouw beste hond
  function maak(S, e) {
    const o = S.oud, r = o.r, z = Spel.rivaal(e.sekse, e.klasse, S.t, new Set()); z.naam = NAAM; z.geb = S.t - V.maanden * 30.44 * Spel.DAG; z.oudr = z.gezien = 1; z.hekbaas = r.w; delete z.land; delete z.type; delete z.aard; if (z.gen.Z) z.gen.Z = ['z', 'z'];
    if (r.kl) { const g = Spel.kruis({ ...z.gen, ...r.kl }, { ...z.gen, ...r.kl }); for (const k of ['K', 'D', 'S', 'tint']) z.gen[k] = g[k]; z.zaad = r.zaad; } const d = Spel.totaal(e.k) - V.minder - Spel.totaal(z.k); for (const k of EK) { z.k[k] = Spel.clamp(z.k[k] + d, 12, 97); z.gen[k] = z.gen[k].map(x => Math.max(x, z.k[k])); }
    z.elo = e.elo; const l = S.riv[z.sekse + z.klasse] = S.riv[z.sekse + z.klasse] || [], i = l.findIndex(x => mag(x) && !x.gezien && !x.aarts); if (i >= 0) l.splice(i, 1); l.push(z); o.z = z.id; o.zs = z.sekse; return z;
  }
  const dagen = t => Spel.datum(t), RONDE = ['De serie', 'De herkansing', 'De halve finale', 'De finale'];
  const vul = (x, o, n) => { const w = o.r.w; return x.replaceAll('{b}', w.n).replaceAll('{B}', w.v ? 'Ze' : 'Hij').replaceAll('{haar}', w.v ? 'haar' : 'zijn').replaceAll('{r}', esc(kort(o.r.n))).replaceAll('{n}', esc(n || '')).replaceAll('{z}', NAAM).replaceAll('{ouder}', o.r.s === 'teef' ? 'moeder' : 'vader').replaceAll('{hij}', o.zs === 'teef' ? 'ze' : 'hij').replaceAll('{Hij}', o.zs === 'teef' ? 'Ze' : 'Hij').replaceAll('{zoon}', HOND(o.zs)); };
  const honderd = v => { const n = Math.round(v * 100); return n < 1 ? 'Gelijk tot op de honderdste, zeiden ze.' : n === 1 ? 'Eén honderdste.' : n < 100 ? `${n < 13 ? tel(n)[0].toUpperCase() + tel(n).slice(1) : n} honderdsten.` : 'Het was niet eens krap.'; };
  function tekst(S, q) {
    const o = S.oud, h = S.honden.find(y => y.id === q.h); if (!o?.r || q.t !== S.t) return null; const r = o.r, m = r.m, n = h ? esc(roep(h)) : '', jr = jaar(S.t) - (m ? jaar(m.t) : o.j), v = x => vul(x, o, n);
    if (q.s === 'oud') return { kop: v('{b} staat bij het hek, met een jonge hond'), sub: v('Die ken je nog. Of niet.'), boek: boek(S, 1), zin: [
      m ? v(`"${Spel.BANEN[m.b].n}, ${dagen(m.t)}," zegt {b}. "${RONDE[m.r] || 'De ren'}. ${esc(m.h)} tegen {r}. ${m.ok ? `${esc(m.h)} was eerder binnen` : '{r} was eerder binnen'}. ${honderd(m.v)}${m.nat ? ' Het regende.' : ''}"`) : v(`"{r} en ${esc(r.h)}," zegt {b}. "${tel(r.k[0] + r.k[1])[0].toUpperCase() + tel(r.k[0] + r.k[1]).slice(1)} keer samen gelopen. ${r.k[0] ? `${tel(r.k[0])[0].toUpperCase() + tel(r.k[0]).slice(1)} keer jij` : 'Nooit jij'}, ${r.k[1] ? `${tel(r.k[1])} keer ik` : 'nooit ik'}."`),
      v(`Dat is ${m && (S.t - m.t) / 315576e5 < jr - .1 ? 'bijna ' : ''}${tel(jr)} jaar geleden. "Ik denk er nooit meer aan," zegt {b}, en stopt een zakboekje terug in {haar} jas.`), v('Naast {b} staat een {zoon} van {r}. "Hoe heet {hij}?" "{z}." "Ik vroeg hoe {hij} heet." "{z}."')],
      uitleg: v(`Wie het eerst op ${tel(V.zeges)} wedstrijddagen voor de ander eindigt, heeft gewonnen. Het gaat steeds om je sterkste ${o.zs}, nu ${n}. Verliezen kost niets.`), ja: 'Nog een keer dan', nee: 'Laat het rusten' };
    if (q.s === 'oudwin') return { kop: v(`${tel(V.zeges)[0].toUpperCase() + tel(V.zeges).slice(1)} keer eerder binnen dan {z}`), sub: v('{b} slaat het zakboekje dicht.'), boek: boek(S), zin: [v(`"Hier heb ik ${tel(jr)} jaar op gewacht," zegt {b}. "En?" "Ik had net zo goed thuis kunnen blijven."`), v('Dan krijg je het zakboekje. "Ik weet het toch wel uit mijn hoofd."')],
      uitleg: `<b>Het zakboekje</b> ligt in je Prijzenkast, en je kennel krijgt ${V.roem} aanzien erbij.${o.dek ? v(' {z} mag ook één keer gratis dekken bij een van jouw teven, zie Fokken.') : ''}`, ja: 'Ik zal er goed op passen' };
    return { kop: v(`{z} was ${tel(V.zeges)} keer eerder binnen`), sub: v('{b} schrijft het op. Met pen, dit keer.'), boek: boek(S), zin: [v(m ? m.ok ? '"Nu staan we gelijk," zegt {b}.' : '"Alweer," zegt {b}. "Ik had het kunnen weten, het stond er al in."' : '"Dat is genoeg," zegt {b}.'), v('{B} scheurt een leeg blaadje uit het zakboekje en geeft het aan jou. "Voor als jij ook eens iets wilt onthouden."')],
      uitleg: '<b>Een leeg blaadje.</b> Het ligt in je Prijzenkast. Verder kost het niets.', ja: 'Dank je, denk ik' };
  }
  // de keuze van de speler. Geeft een zin terug voor bij het nieuws
  function antwoord(S, q, ja) {
    const o = S.oud; if (!o) return ''; const n = roep(S.honden.find(y => y.id === q.h) || { naam: '' }); if (q.s !== 'oud') return q.s === 'oudwin' ? vul('{b} loopt naar de auto. Na tien meter draait {B} zich om en kijkt nog één keer naar {n}.', o, n).replace(/draait (Ze|Hij)/, (x, y) => `draait ${y.toLowerCase()}`) : '';
    if (!ja) { o.f = 5; return vul('"Goed," zegt {b}. "Dan schrijf ik dat op." {z} loopt dit seizoen gewoon mee.', o, n); }
    o.f = 2; o.st = [0, 0]; o.l = []; zet(S); return vul('Afgesproken met {b}. De volgende wedstrijd lopen {n} en {z} in dezelfde ren.', o, n);
  }

  /* ---------- drie keer voor ---------- */
  // de revanche staat open voor je sterkste hond van dat moment, en de jonge hond gaat mee naar diens klasse
  function zet(S) {
    const o = S.oud; if (o?.f !== 2) return; const z = zoon(S), h = z && mijn(S, o.zs), q = S.hek = S.hek || { n: 0, ken: {} }; if (!h) { if (q.ui?.oud) delete q.ui; return; }
    if (z.klasse !== h.klasse) { const l = S.riv[z.sekse + z.klasse]; S.riv[z.sekse + z.klasse] = l.filter(x => x !== z); z.klasse = h.klasse; (S.riv[z.sekse + z.klasse] = S.riv[z.sekse + z.klasse] || []).push(z); } z.blessure = 0;
    q.ui = { h: h.id, r: z.id, rn: z.naam, w: o.r.w, t: S.t, over: 9, z: o.st[0] + o.st[1], oud: 1 };
  }
  const WEL = ['{b} zegt dat het aan de wind lag.', '{b} telt het nog een keer na.', '"Dat schrijf ik klein op," zegt {b}.', '{b} moet ineens {haar} potlood slijpen.'], NIET = ['"Dat heeft {hij} van {r}," zegt {b}.', '{b} zegt niets. {B} fluit wel.', '{b} maakt een foto van het uitslagenbord. Met flits.', '{b} zet er een streep onder. En nog een.'];
  // één keer per wedstrijddag. Geeft true als het hele verhaal daarmee klaar is
  function duel(S, u, a, b, ok, T, ev) {
    const o = S.oud; if (!o || o.f !== 2 || o.t === S.t) return; o.t = S.t; o.st[ok ? 0 : 1]++; o.l.push({ t: S.t, b: ev?.baan, h: roep(a.h), v: +Math.abs(a.f - b.f).toFixed(2), ok: +ok }); const nr = o.st[ok ? 0 : 1] - 1, x = ok ? WEL : NIET;
    o.zin = `Tussenstand met ${o.r.w.n}: jij ${o.st[0]}, ${NAAM} ${o.st[1]}. ${vul(x[nr % x.length], o, roep(a.h))}`; if (Math.max(...o.st) < V.zeges) return;
    const q = S.hek; delete q.ui; delete o.zin; o.f = ok ? 3 : 4; if (ok) { S.roem = (S.roem || 0) + V.roem; if (o.zs === 'reu') o.dek = 1; } q.t = S.t; q.nu = { s: ok ? 'oudwin' : 'oudniet', t: S.t, h: a.h.id, r: u.r, rn: u.rn, w: u.w, k: 2 };
  }

  /* ---------- naar de volgende dag ---------- */
  function dag(S) {
    const o = S.oud, n = []; if (!o || S.vrij || S.oefen) return n; if (o.zin) delete o.zin;
    if (!o.r && !o.f && jaar(S.t) > o.j) { // het eerste seizoen is om: wie wordt het?
      const l = Object.values(o.b || {}).filter(q => q.c >= 2 || q.m.v < .3).sort((a, b) => b.c - b.m.v * 2 - a.c + a.m.v * 2)[0]; if (l) { const { c, ...r } = l; o.r = r; delete o.b; n.push(vul('{b}, de baas van {r}, staat bij het hek in een zakboekje te schrijven. "Wat schrijf je op?" vraag jij. "Niets," zegt {b}. "Voor later."', o)); } else { o.j = jaar(S.t); o.b = {}; }
    }
    if (o.f === 1) o.f = 0; /* het praatje is niet op het scherm geweest: dan de volgende keer */ if (o.f === 2) zet(S); return n;
  }

  /* ---------- een bladzijde uit het zakboekje. een = 1: alleen het eerste jaar ---------- */
  const dk = t => { const d = new Date(t); return `${d.getUTCDate()}-${d.getUTCMonth() + 1}-'${String(d.getUTCFullYear()).slice(2)}`; };
  function boek(S, een) {
    const o = S.oud, r = o?.r; if (!r) return ''; const naam = esc(kort(r.n)), rij = (a, b, x = '') => `<li><small>${a}</small><span>${b}</span><i>${x}</i></li>`, m = r.m, tijd = v => v.toFixed(2).replace('.', ','), plek = q => `${dk(q.t)}${q.b ? ' ' + ({ son: 'Son', pekela: 'Pekela' }[q.b] || Spel.BANEN[q.b].n) : ''}`, los = (k, x) => `<li class="${k}"><span>${x}</span></li>`;
    // datum en baan, wie er het eerst binnen was, en het verschil
    return `<div class="zakboek"><ul>${m ? rij(plek(m), m.ok ? esc(m.h) : naam, tijd(m.v)) : rij(esc(r.h), r.k[0]) + rij(naam, r.k[1])}${een ? los('kras', 'niet meer aan denken') : (o.l || []).map(q => rij(plek(q), q.ok ? esc(q.h) : NAAM, tijd(q.v))).join('') + (o.f === 3 ? los('dik', 'genoeg') : o.f === 4 ? los('dik', 'zie je wel') : '')}</ul></div>`;
  }
  // in de Prijzenkast
  const blok = S => { const o = S.oud; if (!(o?.f >= 2 && o.f <= 4)) return ''; const w = o.r.w; return `<section><h3>${o.f === 3 ? 'Het zakboekje' : o.f === 4 ? 'Een leeg blaadje' : 'Het zakboekje van ' + w.n}</h3>${o.f === 4 ? '<div class="zakboek leeg"><ul><li></li></ul></div>' : boek(S)}<p>${o.f === 2 ? `Het staat ${o.st[0]} tegen ${o.st[1]}. Wie het eerst op ${tel(V.zeges)} dagen voor is, heeft gewonnen.` : o.f === 3 ? `Van ${w.n}, die nooit iets vergeet. Jij won met ${o.st[0]} tegen ${o.st[1]} van ${NAAM}, ${o.zs === 'teef' ? 'een dochter' : 'een zoon'} van ${esc(kort(o.r.n))}.` : `Van ${w.n}. Om iets op te schrijven wat je nooit wilt vergeten. ${NAAM} won met ${o.st[1]} tegen ${o.st[0]}.`}</p></section>`; };
  return { NAAM, na, komt, tekst, antwoord, duel, dag, zet, blok, boek, klaar, zoon, get V() { return V; } };
})();
