/* Leven: wat er naast de baan gebeurt. Puppytijd, leermeester, rivalen met een verhaal, het clubblad en het plakboek
   (ideeën 1, 3, 6 en 7, gekozen door Jeroen op 26-12-2026). Alle regels, teksten en maten hier zijn verzonnen.
   Rekenkant: verandert S en geeft tekst terug. De schermen staan in scherm.js. */
globalThis.Leven = (() => {
  const { EK, EIG, DAG, BANEN, clamp, rnd, kies, maanden, plafond, datum, superVan, PERKS } = Spel, G = Spel.RONDE;
  // {n} naam, {hij} {Hij} {hem} {zijn}: past bij een teef of een reu
  const vul = (x, h) => { const t = h.sekse === 'teef'; return x.replaceAll('{n}', h.naam).replaceAll('{hij}', t ? 'ze' : 'hij').replaceAll('{Hij}', t ? 'Ze' : 'Hij').replaceAll('{hem}', t ? 'haar' : 'hem').replaceAll('{zijn}', t ? 'haar' : 'zijn'); };
  const jaarVan = t => new Date(t).getUTCFullYear(), hoofd = x => x[0].toUpperCase() + x.slice(1), keer = n => ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'][n] || String(n);

  /* ---------- 1. puppytijd: vijf keer kiezen wat een pup meemaakt. Dat geeft een beetje aanleg en vormt het karakter ----------
     e = aanleg erbij, soc = minder kans op storen, kar = karakter waar het naartoe gaat, perk = twee keer dezelfde kant op geeft die blijvende eigenschap */
  const JEUGD = [
    { m: 2, t: 'De wijde wereld', x: '{n} ziet alles voor het eerst. Waar neem je {hem} mee naartoe?', k: [
      { n: 'Naar de renbaan', x: 'Publiek, geblaf en een lier die gilt.', kar: 'Slimmerik', perk: 'koel', e: { inzicht: 3 }, u: '{n} zat met grote ogen achter de reling. Bij de derde ren viel {hij} in slaap, midden in de herrie.' },
      { n: 'Naar de grote honden', x: 'Leren wat mag en wat niet.', kar: 'Goedzak', perk: 'haasgek', e: { sterk: 2 }, soc: .25, u: '{n} beet in een oor en lag meteen op {zijn} rug. Dat doet {hij} nooit meer.' },
      { n: 'Nergens heen', x: 'Slapen in de zon, daar word je groot van.', kar: 'Dromer', perk: 'ijzer', e: { duur: 3 }, u: '{n} sliep drie weken. Tussendoor at {hij} voor twee.' }] },
    { m: 4, t: 'Kattenkwaad', x: 'Alle melktanden vallen uit en alles moet kapot. Hoe raakt {n} die energie kwijt?', k: [
      { n: 'Voetballen op straat', x: 'Met de kinderen uit de buurt.', kar: 'Druktemaker', perk: 'raket', e: { top: 2 }, u: '{n} was sneller bij de bal dan de keeper. Daarna was de bal lek.' },
      { n: 'Een oud konijnenvel', x: 'Aan een touwtje over het gras.', kar: 'Lefgozer', perk: 'haasgek', e: { hart: 3 }, u: '{n} liet het vel niet meer los. Het ligt nu in de mand.' },
      { n: 'Het bos in', x: 'Tussen de bomen door, zo hard als het gaat.', kar: 'Stille kracht', perk: 'rails', e: { bocht: 3 }, u: '{n} raakte geen boom. Jij wel.' }] },
    { m: 6, t: 'Durf', x: '{n} groeit als kool. Tijd voor iets spannends.', k: [
      { n: 'Zwemmen in de plas', x: 'Eerst een poot, dan de rest.', kar: 'Stille kracht', perk: 'ijzer', e: { sterk: 3 }, u: '{n} keek je eerst heel lang aan. Toen sprong {hij}, en wilde {hij} er niet meer uit.' },
      { n: 'Over de markt', x: 'Duizend mensen en een viskraam.', kar: 'Goedzak', perk: 'koel', e: { inzicht: 2 }, soc: .15, u: '{n} liep netjes mee. De haring van de buurvrouw is nog steeds spoorloos.' },
      { n: 'De kat van de buren', x: 'Dat wordt rennen. De vraag is wie.', kar: 'Lefgozer', perk: 'kanon', e: { start: 3 }, u: '{n} was in één tel van nul naar voluit. De kat won, op een haar na.' }] },
    { m: 8, t: 'Harde leerschool', x: '{n} is nu alleen nog maar poten. Wat krijgt {hij} mee?', k: [
      { n: 'Meedraven naast de fiets', x: 'Een klein stukje, heel rustig.', kar: 'Stille kracht', perk: 'diesel', e: { duur: 3 }, u: '{n} draafde mee tot de brug en keek toen om: waar bleef je?' },
      { n: 'Slapen in de schuur', x: 'Met regen op het dak en onweer in de verte.', kar: 'Dromer', perk: 'koel', e: { hart: 2 }, regen: .15, u: 'Bij de eerste donderslag tilde {n} één oor op. Bij de tweede niet meer.' },
      { n: 'Een gat in de heg', x: 'Vanachter de heg zie je alles aankomen.', kar: 'Slimmerik', perk: 'kijker', e: { inzicht: 3 }, u: '{n} vond het gat, en daarna nog twee. De heg is nu meer gat dan heg.' }] },
    { m: 10, t: 'Bijna een renhond', x: 'Nog even en {n} mag voor het eerst de baan op. Wat oefen je?', k: [
      { n: 'In en uit het starthok', x: 'Eerst met de klep open.', kar: 'Druktemaker', perk: 'kanon', e: { start: 3 }, u: 'De eerste keer bleef {n} zitten. De tiende keer was {hij} al weg voor jij klaar was.' },
      { n: 'Een rondje achter de lier', x: 'Niet te hard, wel mooi de bocht door.', kar: 'Lefgozer', perk: 'rails', e: { bocht: 2, top: 1 }, u: '{n} nam de bocht zo krap dat de haasbediener floot.' },
      { n: 'Kijken naar een oude rot', x: 'Leren van wie het al kan.', kar: 'Slimmerik', perk: 'kijker', e: { inzicht: 2, hart: 1 }, soc: .1, u: '{n} keek een hele middag toe en deed het daarna na. Tot en met het gapen.' }] }
  ], JEUGDTOT = 12.4;
  // welke keuze ligt er nu? Loopt de winter langer, dan komen ze na elkaar aan de beurt
  function jeugd(S, h) { if (h.echt || h.vast || h.pensioen) return null; begin(S, h); if (!h.jeugd) return null; const m = maanden(h, S.t); if (m >= JEUGDTOT) return null; const i = h.jeugd.length; return i < JEUGD.length && m >= JEUGD[i].m ? { ...JEUGD[i], i } : null; }
  function kiesJeugd(S, h, w) {
    const J = jeugd(S, h), k = J && J.k[w]; if (!k) return ''; h.jeugd.push(w); const p0 = plafond(h.gen);
    for (const e in k.e) { if (p0[e] < 92) h.gen[e] = h.gen[e].map(x => clamp(x + k.e[e], 5, 93)); h.k[e] += k.e[e] * .7; } if (k.soc) h.sociaal = clamp((h.sociaal || 0) + k.soc, 0, 1); if (k.regen) h.regen = clamp((h.regen ?? .5) + k.regen, 0, 1);
    h.jeugdT = { i: J.i, w, t: S.t }; return vul(k.u, h);
  }
  // met een jaar is de puppytijd voorbij: het karakter ligt vast
  function volwassen(S, h) {
    const l = (h.jeugd || []).map((w, i) => JEUGD[i].k[w]).filter(Boolean); delete h.jeugd; if (!l.length) return ''; const tel = v => Object.entries(l.reduce((a, k) => (a[k[v]] = (a[k[v]] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0], [kar, n] = tel('kar'), [perk, pn] = tel('perk'); if (n > 1 || Math.random() < .5) h.karakter = kar; h.opgroei = l.map(k => k.n);
    const P = PERKS[perk], krijgt = !h.perks.includes(perk) && (pn > 1 ? Math.random() < .85 : Math.random() < .12); if (krijgt) h.perks = [...h.perks.filter(k => !(PERKS[k].uit && PERKS[k].uit === P.uit) && !(perk === 'koel' && k === 'zenuw') && !(perk === 'ijzer' && k === 'glas')), perk];
    return `De puppytijd van ${h.naam} zit erop. ${h.sekse === 'teef' ? 'Ze' : 'Hij'} is ${h.karakter === 'Stille kracht' ? 'een stille kracht' : `een ${h.karakter.toLowerCase()}`} geworden${krijgt ? `, met een blijvend cadeau: ${P.n}` : ''}.`;
  }

  /* ---------- 3. leermeester: een oude hond met veel koersinzicht leert een jonge hond het vak ---------- */
  const LES = { vanaf: 42, inzicht: 66, jong: [5, 30], plek: 2, perks: ['kijker', 'koel', 'haasgek'], max: 6 };
  const LESTEKST = ['{n} liep de hele week achter {m} aan. Zelfs naar de waterbak.', '{m} liet zien hoe je om een ander heen gaat. {n} deed het na, eerst nog om een boom.', '{n} wilde haasten. {m} niet. {m} was er toch eerder.', '{m} sliep. {n} keek hoe dat moet. Ook dat hoort erbij.', '{n} kijkt nu twee honden vooruit in plaats van één.'];
  const kanLesgeven = (S, h) => maanden(h, S.t) >= LES.vanaf && Spel.kracht(h, S.t).inzicht >= LES.inzicht && !h.drachtig, magLeren = (S, h) => !h.echt && !h.pensioen && maanden(h, S.t) >= LES.jong[0] && maanden(h, S.t) < LES.jong[1];
  const leraren = S => S.honden.filter(h => kanLesgeven(S, h)), leerlingen = (S, m) => S.honden.filter(h => h.leraar === m.id);
  function inDeLeer(S, h, id) { if (h.leraar === id) { delete h.leraar; return; } const m = S.honden.find(x => x.id === id); if (m && m !== h && kanLesgeven(S, m) && magLeren(S, h) && leerlingen(S, m).length < LES.plek) h.leraar = id; }
  function lesdag(S, dg) {
    const n = [], f = Math.min(3, dg / 14); for (const h of S.honden) { if (!h.leraar) continue; const m = S.honden.find(x => x.id === h.leraar); if (!m || !kanLesgeven(S, m)) { delete h.leraar; continue; }
      if (!magLeren(S, h)) { delete h.leraar; if (!h.pensioen) n.push(`${h.naam} is uitgeleerd bij ${m.naam}${h.lessen > 3 ? ' en kijkt nu zelf vooruit' : ''}.`); continue; }
      const q = Spel.kracht(m, S.t).inzicht / 80; h.lessen = (h.lessen || 0) + 1; h.leerde = h.leerde || 0; if (h.leerde < LES.max && plafond(h.gen).inzicht < plafond(m.gen).inzicht) { const x = Math.min(LES.max - h.leerde, .9 * f); h.leerde += x; h.gen.inzicht = h.gen.inzicht.map(v => clamp(v + x, 5, 93)); }
      const w = Math.max(0, plafond(h.gen).inzicht - h.k.inzicht) * .13 * q * f; h.k.inzicht += w; h.k.hart += Math.max(0, plafond(h.gen).hart - h.k.hart) * .04 * f; h.sociaal = clamp((h.sociaal || 0) + .06 * f, 0, 1); if (!m.pensioen) m.moe = clamp(m.moe + 3 * f, 0, 100);
      const kan = LES.perks.filter(k => m.perks.includes(k) && !h.perks.includes(k)); if (kan.length && maanden(h, S.t) >= 12 && Math.random() < .05 * f) { const k = kies(kan); h.perks = [...h.perks.filter(x => !(PERKS[x].uit && PERKS[x].uit === PERKS[k].uit)), k]; n.push(`${h.naam} heeft iets overgenomen van ${m.naam}: ${PERKS[k].n}. Dat blijft.`); }
      else if (Math.random() < .3) n.push(vul(kies(LESTEKST), h).replaceAll('{m}', m.naam)); }
    return n;
  }

  /* ---------- 6. rivalen: wie wint er van wie? h.tegen = { id: [gewonnen, verloren, reeks, naam] } ---------- */
  const VAST = { rivale: { n: 'Tineke' }, esmee: { n: 'Esmée van de Eloisepolder' }, mads: { n: 'Mads el Kabal' }, insulotje: { n: "Hattrick's Insulotje" } /* alleen in een kennel zonder Lotje */, ...Object.fromEntries(Object.entries(Spel.JONG).map(([id, J]) => [id, { n: J.naam }])) }, TEGENMAX = 14;
  const speciaal = r => !!(VAST[r.id] || r.terug || r.aarts || r.oudr);
  function duel(S, h, r, voor) { const T = h.tegen = h.tegen || {}, q = T[r.id] = T[r.id] || [0, 0, 0, r.naam]; q[3] = r.naam; q[voor ? 0 : 1]++; q[2] = voor ? Math.max(1, q[2] + 1) : Math.min(-1, q[2] - 1); const n = q[0] + q[1];
    if (!speciaal(r) && n >= 6 && Math.abs(q[0] - q[1]) <= 2 && !Object.keys(T).some(id => T[id][4])) { r.aarts = 1; q[4] = 1; q[5] = S.t; } if (r.terug) q[6] = 1; if (r.oudr) q[4] = 1; return q; }
  function snoei(h) { const T = h.tegen, l = Object.entries(T || {}); if (l.length > TEGENMAX) h.tegen = Object.fromEntries(l.sort((a, b) => (!!VAST[b[0]] || b[1][4] || b[1][6] ? 99 : b[1][0] + b[1][1]) - (!!VAST[a[0]] || a[1][4] || a[1][6] ? 99 : a[1][0] + a[1][1])).slice(0, TEGENMAX)); }
  const isRivaal = (h, id) => !!(h.tegen?.[id] && (VAST[id] || h.tegen[id][4] || h.tegen[id][6]));
  const rivalen = h => Object.entries(h.tegen || {}).filter(([id]) => isRivaal(h, id)).map(([id, q]) => ({ id, naam: q[3], w: q[0], v: q[1], reeks: q[2], aarts: q[4], terug: q[6] })).sort((a, b) => b.w + b.v - a.w - a.v);
  const standTekst = (h, r) => r.w === r.v ? `Het staat gelijk: ${r.w} tegen ${r.v}.` : r.w > r.v ? `${h.naam} staat voor met ${r.w} tegen ${r.v}.` : `${r.naam} staat voor met ${r.v} tegen ${r.w}.`;
  // het verhaal achter een rivaal, past bij de stand. Het gaat alleen over dit spel
  function verhaal(h, r) {
    const n = r.w + r.v, t = r.id === 'rivale' ? n < 3 ? 'Groot, sterk en hard. Alleen de start is haar zwakke plek.' : r.reeks >= 3 ? 'Tineke snuift als ze je ziet. Dat doet ze anders nooit.' : r.reeks <= -3 ? 'Tineke loopt al met de kin omhoog naar het starthok.' : 'Tineke en je hond kennen elkaar. Ze kijken expres de andere kant op.'
      : r.id === 'esmee' ? n < 3 ? 'Klein, licht en als eerste weg. Wie haar wil hebben, moet haar inhalen.' : r.reeks >= 3 ? 'Esmée kijkt tegenwoordig over haar schouder. Dat kost haar een meter.' : r.reeks <= -3 ? 'Van Esmée ken je vooral de achterkant.' : 'Esmée weet precies waar de binnenbocht is. Je hond inmiddels ook.'
      : r.id === 'mads' ? n < 3 ? 'Een Belg, gitzwart en razendsnel. Hij bemoeit zich graag met zijn buurman.' : r.reeks >= 3 ? 'Mads gromt niet meer. Mads denkt na.' : r.reeks <= -3 ? 'Mads heeft de gewoonte om net voor de finish opzij te kijken. Naar jou.' : 'Als Mads el Kabal in het veld staat, gaat iedereen een stap dichter bij de reling staan.'
      : r.id === 'insulotje' ? n < 3 ? 'Thuis heet ze gewoon Lotje. Op de baan is ze weg voor je haar naam hebt gezegd.' : r.reeks >= 3 ? 'Lotje verliest niet vaak drie keer achter elkaar. Ze kijkt alsof ze het heeft geteld.' : r.reeks <= -3 ? 'Lotje staat al in de zandbak als jouw hond nog bezig is met de laatste bocht.' : 'Lotje waait uit in de laatste bocht. Daar ligt je kans, als je er dan nog bij bent.'
      : r.id === 'evi' ? n < 3 ? 'De dochter van Esmée. Ook als eerste weg, en ze houdt het langer vol dan haar moeder.' : r.reeks >= 3 ? 'Evi start nog steeds als eerste. Alleen komt ze niet meer als eerste aan.' : r.reeks <= -3 ? 'Evi heeft de achterkant van haar moeder. Je hond kent hem goed.' : 'Evi en je hond nemen dezelfde binnenbocht. Dat past net niet.'
      : r.id === 'tinka' ? n < 3 ? 'De dochter van Tineke. Net zo groot en sterk, maar met een plan.' : r.reeks >= 3 ? 'Tinka loopt je hond al een paar keer achterna. Snuiven doet ze ook, dat zit in de familie.' : r.reeks <= -3 ? 'Tinka laat je eerst denken dat je gewonnen hebt.' : 'Tinka begint rustig. Je hond weet inmiddels dat dat niets betekent.'
      : r.id === 'mikkel' ? n < 3 ? 'De zoon van Mads, en net als hij een Belg. Weg als een pijl, en bemoeizuchtig op zijn tijd.' : r.reeks >= 3 ? 'Mikkel gromt als zijn vader. Het helpt niet.' : r.reeks <= -3 ? 'Mikkel kijkt bij de finish opzij, precies zoals Mads dat deed.' : 'Tussen Mikkel en je hond gaat het om de eerste bocht. Wie daar voor ligt, blijft vaak voor.'
        : r.terug ? 'Uit je eigen nest. Je herkent de manier van slapen, en helaas ook de manier van winnen.' : n < 10 ? 'Steeds weer in dezelfde ren, steeds weer om een neuslengte.' : 'Niemand weet hoe het begon. Nu gaat het om de eer.';
    return `${t} ${standTekst(h, r)}`;
  }

  /* ---------- na elke ren van een eigen hond: duels, mijlpalen en kopjes voor het clubblad ---------- */
  const kop = (S, g, k, x) => { const l = S.kop = (S.kop || []).filter(q => q.t === S.t); if (!l.some(q => q.k === k)) l.push({ t: S.t, g, k, x }); };
  function ren(S, T, r, K, ev, orde, uit) {
    const plek = new Map(orde.map((d, i) => [d.h.id, i])), klaar = d => d.f && !d.val && !d.storen;
    for (const d of K.d) { const h = d.h, mijl = []; if (!S.honden.includes(h)) continue; const pl = plek.get(h.id);
      for (const q of K.d) if (q !== d && !S.honden.includes(q.h) && (klaar(d) || klaar(q)) && !d.ramp) { const D = duel(S, h, q.h, pl < plek.get(q.h.id)), k = speciaal(q.h) || D[4];
        if (!k) continue; const R = { id: q.h.id, naam: q.h.naam, w: D[0], v: D[1], reeks: D[2], terug: q.h.terug }; (uit[h.id].duels = uit[h.id].duels || []).push(R); const s = standTekst(h, R), n = D[0] + D[1];
        if (D[5] === S.t && n === D[0] + D[1] && D[4] === 1) { D[4] = 2; kop(S, 58, `Een nieuwe rivaal voor ${h.naam}`, `${n} keer liepen ${h.naam} en ${q.h.naam} nu tegen elkaar, en elke keer scheelt het niets. ${s}`); }
        else if (D[0] === 1 && D[2] === 1 && (VAST[q.h.id] || q.h.terug)) kop(S, 78, `${h.naam} klopt ${q.h.naam}`, D[1] ? `Na ${keer(D[1])} ${D[1] === 1 ? 'nederlaag' : 'nederlagen'} is het gelukt. ${q.h.naam} wilde daarna niet op de foto.` : `Meteen de eerste keer raak. In de kantine was het even stil.`), mijl[1] = mijl[1] || ['rivaal', `${h.naam} klopt ${q.h.naam} voor het eerst`];
        else if (D[2] === 4 || D[2] === 7) kop(S, 64, `${hoofd(keer(D[2]))} keer op rij voor ${h.naam}`, `${q.h.naam} zag vandaag weer alleen de achterkant. ${s}`);
        else if (D[2] === -4 || D[2] === -7) kop(S, 52, `${q.h.naam} blijft ${h.naam} de baas`, `Al ${keer(-D[2])} keer achter elkaar. ${s}`);
        else if (T.r === 3 && plek.get(q.h.id) < 2 && pl < 2) kop(S, 70, pl ? `${q.h.naam} wint de finale van ${h.naam}` : `${h.naam} pakt de finale voor ${q.h.naam}`, `Een finale zoals hij hoort: tot de laatste meter samen. ${s}`);
        else if (D[2] === 1 && D[0] + D[1] > 4) kop(S, 44, `${h.naam} slaat terug`, `${q.h.naam} had de laatste keer gewonnen, nu was het andersom. ${s}`); }
      snoei(h); const res = uit[h.id];
      if (res.talent) kop(S, 88, `Wat zat er in ${h.naam}?`, `Niemand wist het, en ineens was het er: een supertalent voor ${EIG[h.talent.e].toLowerCase()}. De buurman zegt dat hij het altijd al dacht.`);
      if (d.val) kop(S, 60, `${h.naam} gaat onderuit`, `Een schrik langs de baan. Rust en een warme deken, zegt de dierenarts.`); if (d.storen) kop(S, 50, `${h.naam} had meer oog voor de buren`, `Storen mag niet, ook niet als het gezellig bedoeld is.`);
      if (res.record) mijl[0] = ['record', `Baanrecord: ${h.naam}, ${d.f.toFixed(2).replace('.', ',')} s in ${BANEN[ev.baan].n}`]; if (res.record) kop(S, 82, `Baanrecord voor ${h.naam}`, `${d.f.toFixed(2).replace('.', ',')} seconden in ${BANEN[ev.baan].n}. De tijdwaarnemer keek twee keer.`);
      const nw = h.uitslagen.filter(u => u.p === 1 && !u.dis && !u.val).length; if (nw === 1 && res.plaats === 1 && !res.val && !res.dis && !h.echt) { mijl[2] = ['eerste', `De eerste zege van ${h.naam}, ${BANEN[ev.baan].n}`]; kop(S, 66, `Eerste zege voor ${h.naam}`, `${G[T.r]} in ${BANEN[ev.baan].n}. ${vul('{Hij}', h)} begreep zelf niet waarom iedereen zo blij was.`); }
      const m = mijl.find(Boolean); if (m) res.plak = plak(S, m[0], m[1], '', h);
    }
  }

  /* ---------- het clubblad: na elke wedstrijddag een voorpagina. De naam van het blad is verzonnen ---------- */
  const BLAD = 'De Lange Neus', LOS = [
    ['Gevonden: één muilkorf', 'Maat 46, met tandafdruk. Af te halen bij de kantine.'], ['De soep was op', 'Om kwart voor twaalf al. Volgende keer twee pannen, belooft de kookploeg.'], ['Wie heeft de hark?', 'De zandbak ligt er slordig bij. De hark is sinds de vorige wedstrijd weg.'], ['Gezocht: helpende handen', 'Voor de vlaggen, de koffie en de haas. Vooral voor de koffie.'], ['Tip van de week', 'Een warme hond is een snelle hond. Loop dus altijd rustig in.'], ['Ingezonden', 'Mijn hond kijkt liever naar de vogels. Is er ook een wedstrijd voor vogels kijken?'], ['Te koop: hondenmand', 'Zo goed als nieuw. De hond ligt toch op de bank.'], ['De haas is gewassen', 'Hij is nu wit. Dat was hij vroeger ook.'], ['Parkeren graag achter het publiek', 'En niet op het middenterrein, ook niet heel even.'], ['Gevonden voorwerp', 'Een linkerhandschoen, geel. De rechter lag er vorig jaar.'], ['De omroeper is hees', 'Hij vraagt om stilte. Hard roepen lukt niet meer.']];
  // een foto bij een val (Jeroen, 27-12-2026: zijn eigen Gemini-beelden). De tekst noemt geen naam, dek of uitslag, want de foto is niet van die ren zelf
  const VALTEKST = [
    ['Over de kop', 'Net vastgelegd door onze fotograaf. Opgestaan, uitgeschud en de rest nagekeken.', 'Onderuit, terwijl de rest doorloopt.'],
    ['Gras happen', 'Eén pas verkeerd en je ligt. Volgens de baas zat er nog een halve graszode in de muilkorf.', 'Zo snel kan het gaan.'],
    ['Zoek de hond', 'Eerst zag je vooral graspollen. Even later stond er weer een hond.', 'De graspollen vlogen in het rond.'],
    ['Een buiteling', 'Het publiek hield de adem in. Er volgde applaus toen de hond weer stond.', 'Daar ging het even mis.'],
    ['Wie ruimt dat op?', 'De baanploeg zoekt vrijwilligers om de graszoden terug te leggen. Eigen schepje meenemen.', 'Er ligt weer werk voor de baanploeg.'],
    ['Pech onderweg', 'De ene hond ging onderuit, de andere moest eromheen. De haas merkte er niets van.', 'Uitwijken was de enige mogelijkheid.']];
  // na een ren waarin een eigen hond meeliep altijd, na een andere ren hooguit een keer per vier nummers
  function valFoto(S, T, eigen, ev) {
    if (BANEN[ev.baan].grond === 'zand') return null; // de foto's zijn op gras
    const r = T.flatMap(t => [...(t.oud || []).flatMap(o => o.h), ...(t.h || [])]).filter(q => q.uit && q.uit.some(u => u.val)), mijn = r.some(q => q.uit.some(u => eigen.has(u.id))), D = S.greyDag, grey = !!D && [...(D.ronden || []).flat(), D.uit || []].some(l => l.some(u => !u.f)), nr = (S.bladnr || 0) + 1;
    if (!mijn && (!r.length && !grey || S.valnr && nr - S.valnr < 4)) return null; const ras = mijn || r.length && !(grey && Math.random() < .5) ? 'whippet' : 'greyhound';
    S.valnr = nr; const i = S.valt = ((S.valt ?? Math.floor(Math.random() * VALTEKST.length)) + 1) % VALTEKST.length, [k, x, o] = VALTEKST[i]; return { k, x, o, f: `val-${ras}` };
  }
  // een sfeerfoto als er geen valfoto is: Jeroens Gemini-beelden van 29-12-2026. Ook hier geen naam of uitslag, want de foto is niet van die dag zelf
  const SFEER = [['eig-aanmoedigen', 'Hees, maar tevreden', 'Aanmoedigen is ook een sport. De honden kijken er niet van op.', 'Langs de reling gaat het er fel aan toe.'], ['foto-broodje', 'Op heterdaad', 'De eigenaar van het broodje heeft zich nog niet gemeld. De dader kijkt onschuldig.', 'Eén tel niet opgelet.'], ['eig-nazit', 'De nazit', 'De rennen duren een halve minuut, het napraten een hele avond.', 'In de kantine wint iedereen.'], ['mens-kantine', 'Een blokje kaas', 'Wie lief op zijn achterpoten staat, krijgt wat. De rest van de rij wacht op koffie.', 'Aan de bar in de kantine.'], ['kantine-honden', 'Onder de tafel', 'Boven tafel gaat het over de haas, eronder is het al bedtijd.', 'De beste plek van de kantine.'], ['eig-loting', 'Welk hok wordt het?', 'Hand in de zak, en hopen op een plekje langs de reling.', 'De loting blijft spannend.'], ['foto-nacht', 'Weer naar huis', 'Voorin wordt de dag nog eens nagepraat. Achterin is het al lang stil.', 'De laatste kilometers.'], ['eig-vangen', 'Vangen maar', 'Na de finish begint het echte werk: de juiste hond aan de juiste lijn.', 'Alle handen zijn nodig.'], ['foto-brommer', 'Daar komt de haas', 'Zonder brommer geen haas, en zonder haas geen ren.', 'Tegen de richting in terug naar het hok.']];
  function sfeerFoto(S, ev, oudT) {
    if (S.onweer && S.onweer.t === oudT) return { f: 'foto-onweer', k: 'Schuilen voor de bui', x: 'De honden lagen er droog bij. Dat kon niet iedereen zeggen.', o: 'Wachten tot het overwaait.' };
    if (Spel.weer(S, ev, 0).nat > .35) return (S.bladnr || 0) % 2 ? { f: 'laatste-bocht', k: 'Modder tot achter de oren', x: 'De honden vonden het prachtig. De wasmachine thuis dacht daar anders over.', o: 'Natte poten, droge paraplu\'s.' } : { f: 'foto-regen', k: 'Zes honden, één paraplu', x: 'Wie droog wilde blijven, moest dicht bij elkaar staan.', o: 'Nat, maar goed gemutst.' };
    if (BANEN[ev.baan].grond === 'zand') return { f: 'ren-zes', k: 'Zand in de schoenen', x: 'Van een zandbaan neem je altijd een stukje mee naar huis. Meestal ligt het daarna op de achterbank.', o: 'Zes dekken op een droge zandbaan.' };
    const nr = S.bladnr || 0; if (nr % 2) return null; const [f, k, x, o] = SFEER[(nr / 2 + (S.sfnr ??= Math.floor(Math.random() * SFEER.length))) % SFEER.length]; return { f, k, x, o };
  }
  // persfoto's in zwart-wit (Jeroens Gemini-beelden van 31-12-2026), hooguit één per nummer en dezelfde pas na vier nummers weer (de finishfoto na acht, en alleen bij een finale in A of met een eigen hond die op hooguit 0,02 s beslist is). Geen naam van een hond en geen uitslag, want de foto is niet van die dag zelf. De drie van de baanploeg zijn verzonnen: Wim, Tante Riet en Patrick uit het clubleven
  const PERS = { finish: { f: 'pers-finish', k: 'Op een neuslengte', x: 'De een zag de voorste hond, de ander zag de achterste. De man met de stopwatch zag vooral dat hij te laat drukte.', o: 'Uit ons archief: zo dicht kan het bij elkaar liggen.' }, winnaar: { f: 'pers-winnaar', k: 'Bloemen voor de baas', x: 'De bloemen zijn voor de baas en de beker is voor de kast. De winnaar zelf had liever een plakje worst.', o: 'Uit ons archief: winnen doe je samen.' }, ploeg: { f: 'pers-baanploeg', k: 'Zonder hen geen ren', x: 'Wim harkt, Tante Riet kookt en Patrick let op de haas. Die is er al eens vandoor gegaan. Lachen doen ze na afloop.', o: 'De voltallige baanploeg. Op de voorgrond de bewaking.' } };
  function persFoto(S, ev, T, los, sf) {
    const nr = S.bladnr, w = S.pers = S.pers || {}, mag = (k, n = 4) => !w[k] || nr - w[k] >= n, gras = BANEN[ev.baan].grond !== 'zand', fin = T.filter(t => t.eind && t.eind.length > 1);
    const k = gras && mag('finish', 8) && fin.some(({ kl, mijn, eind: [a, b] }) => (kl === 'A' || mijn?.length) && b.f - a.f <= .02) ? 'finish' : sf ? '' : mag('ploeg', los.some(q => /hark|soep/i.test(q[0])) ? 4 : 8) ? 'ploeg' : gras && fin.length && mag('winnaar') ? 'winnaar' : '';
    if (!k) return null; w[k] = nr; return PERS[k];
  }
  function blad(S, ev, oudT, winst) {
    globalThis.Leesmap?.leg(S, S.blad); // het vorige nummer gaat in de map met oude nummers
    const l = (S.kop || []).filter(q => q.t === oudT); delete S.kop; if (!ev.baan) { if (S.oefen || !globalThis.Krant) return null; const w = Krant.winter(S, ev, oudT); S.bladnr = (S.bladnr || 0) + 1; return S.blad = { nr: S.bladnr, ...w }; } const b = BANEN[ev.baan].n, T = Object.values(S.toer || {}), eigen = new Set(S.honden.map(h => h.id));
    for (const t of T) { if (!t.eind || !t.eind.length || t.kijk && t.kl !== 'A') continue; const w = Spel.vind(S, t, t.eind[0].id); if (!w) continue; const ik = eigen.has(w.id), ti = ev.titel;
      if (ik && !(S.album || []).some(q => q.t === oudT && q.s === 'zege' && q.h === w.id)) plak(S, 'zege', zege(w, ev), '', w, oudT);
      if (ik) l.push({ g: ti ? 120 : t.kl === 'A' ? 92 : 76, k: ti ? `${w.naam} is kampioen!` : kies([`${w.naam} wint in ${b}`, `${b} is voor ${w.naam}`, `${w.naam} de snelste in ${b}`]), x: ti ? `${ti}, en de beker gaat naar kennel ${S.kennel}. De bloemen zijn half opgegeten.` : `De finale in ${t.kl === 'V' ? 'de vrije klasse' : `klasse ${t.kl}`} was voor ${w.naam} van kennel ${S.kennel}. ${kies(['De baas huilde een beetje. Het was de wind, zei de baas.', 'De beker was groter dan de hond. Dat vond de hond niet erg.', 'In de kantine werd het verhaal om vier uur voor de derde keer verteld. Het werd steeds spannender.', 'Aan de reling zeiden ze: "Dat zagen we aankomen." Niemand had iets gezegd.', 'De felicitaties waren voor de baas, de worst was voor de winnaar.'])}` }); else if (t.kl === 'A') l.push({ g: 38, k: `${w.naam} wint in ${b}`, x: `De finale in klasse A ging naar ${w.naam}. ${kies(['De rest kreeg applaus en een kluif.', 'Er was niets tegen te doen.', 'Al was het in de laatste meters nog spannend.', 'De tegenstanders zoeken nog naar een verklaring.', 'Na afloop lag de winnaar als eerste te slapen. Ook daarin de snelste.', 'De eigenaar was sprakeloos, tot opluchting van de rest van de kantine.'])}` });
      for (const id in t.punt || {}) { const h = S.honden.find(x => x.id === id), p = t.punt[id]; if (h && p.promotie) l.push({ g: 72, k: `${h.naam} naar klasse ${p.promotie}`, x: `Genoeg punten bij elkaar gelopen. ${vul('{Hij}', h)} mag het nu tegen de groten opnemen.` }); if (h && p.degradatie) l.push({ g: 34, k: `${h.naam} stap terug naar ${p.degradatie}`, x: 'Even op adem komen. De baan blijft liggen.' }); } }
    if (S.breuk && S.breuk.t === oudT) l.push({ g: 56, k: S.breuk.soort === 'klos' ? `Haas haakt achter een klos in ${b}` : `Touw breekt tijdens een ren in ${b}`, x: `Het hele veld stond om de haas heen en niemand wilde weg. De ren is overgelopen voor wie wilde${S.breuk.n ? `, en ${S.breuk.n > 1 ? S.breuk.n + ' honden bleven' : 'één hond bleef'} aan de kant` : ''}.` });
    if (S.onweer && S.onweer.t === oudT) l.push({ g: 57, k: `Onweer legt rennen in ${b} stil`, x: 'Iedereen schuilde, de haas bleef op de baan staan. Daarna is alles netjes overgelopen.' });
    l.sort((p, q) => q.g - p.g); const top = l.slice(0, 3), hoeveel = top.length > 2 ? 1 : 2, los = globalThis.Krant ? Krant.los(S, LOS, hoeveel) : [...LOS].sort(() => Math.random() - .5).slice(0, hoeveel), r = S.oefen ? null : globalThis.Krant?.rubrieken(S, ev, oudT);
    const jh = !S.oefen && (S.i >= Spel.slot(S) || S.na && jaarVan(Spel.KAL[S.i + 1].t) > jaarVan(ev.t)) ? globalThis.Krant?.jaarhond(S, oudT) : null; /* na de laatste wedstrijd komt er geen kerstnummer meer */ const val = valFoto(S, T, eigen, ev); S.bladnr = (S.bladnr || 0) + 1; const sf = val ? null : sfeerFoto(S, ev, oudT), pf = val || S.oefen ? null : persFoto(S, ev, T, los, sf); return S.blad = { nr: S.bladnr, t: oudT, b: ev.baan, ...(val ? { val } : pf ? { pf } : sf ? { sf } : {}), ...(jh ? { jh: jh.jh } : {}), k: [...(jh ? [{ k: jh.k, x: jh.x }] : []), ...top.map(({ k, x }) => ({ k, x })), ...los.map(([k, x]) => ({ k, x, los: 1 }))], ...(r ? { r } : {}), nw: 1 };
  }

  /* ---------- 7. het plakboek: foto's en mijlpalen. S.album = [{ t, s: soort, x: bijschrift, f: foto, h: hond }]; de foto's zelf staan in Fotos ---------- */
  const ALBUM = 90; const zege = (h, ev) => ev.titel ? `${h.naam}, ${ev.titel}` : `${h.naam} wint de finale in ${BANEN[ev.baan].n}`; function plak(S, s, x, f, h, t = S.t) { const l = S.album = S.album || [], q = { t, s, x, ...(f ? { f } : {}), ...(h ? { h: h.id } : {}) }; l.push(q); if (l.length > ALBUM) l.splice(Math.max(0, l.findIndex(q => !q.f)), 1); return q; }
  const jaren = S => { const a = jaarVan(Spel.KAL[0].t), b = jaarVan(S.t); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
  function seizoen(S, j) {
    const h = S.honden.map(h => { const u = h.uitslagen.filter(u => jaarVan(u.t) === j), w = u.filter(u => u.p === 1 && !u.dis && !u.val); return { h, n: u.length, w: w.length, f: w.filter(u => u.r === 3).length, snel: Object.values(u.filter(u => !u.val && !u.dis && u.s && u.a < 400).reduce((a, u) => (!a.x || u.s < a.x.s ? { x: u } : a), {}))[0] }; }).filter(q => q.n).sort((a, b) => b.f - a.f || b.w - a.w || b.n - a.n), bek = S.bekers.filter(b => jaarVan(b.t) === j);
    return { h, n: h.reduce((a, q) => a + q.n, 0), w: h.reduce((a, q) => a + q.w, 0), bekers: bek, titels: bek.filter(b => b.ti && (b.p || 1) === 1), album: (S.album || []).filter(q => jaarVan(q.t) === j) };
  }

  /* ---------- 4. lievelingsbaan: het volgt uit de uitslagen, dus het geldt ook voor honden die er al waren ----------
     winst telt 1, een gewonnen finale 2,5, een val -3; oudere rennen tellen elk jaar minder */
  const BAAN = { graag: 6, bang: -2, v: .02, angst: -.035 };
  function banenVan(h) {
    const s = {}, l = h.uitslagen || [], nu = l.length ? l[l.length - 1].t : 0;
    for (const u of l) if (u.b && BANEN[u.b]) { const q = s[u.b] = s[u.b] || { b: u.b, s: 0, n: 0, w: 0, val: 0 }, goed = u.p === 1 && !u.dis && !u.val; q.n++; if (goed) q.w++; if (u.val) q.val++; q.s += (u.val ? -3 : u.dis ? -1 : goed ? (u.r === 3 ? 2.5 : 1) : u.r === 3 && u.p < 4 ? .6 : -.12) * Math.pow(.75, (nu - u.t) / (365 * DAG)); }
    return Object.values(s).sort((a, b) => b.s - a.s);
  }
  function banen(h) { if (!(h.uitslagen || []).length) return {}; const l = banenVan(h), a = l[0], z = l[l.length - 1]; return { graag: a && a.s >= BAAN.graag ? a : null, bang: z && z.s <= BAAN.bang && z.val ? z : null }; }
  const baanStand = (h, id) => { const q = banen(h); return q.graag?.b === id ? 1 : q.bang?.b === id ? -1 : 0; };
  const BAANTEKST = { graag: ['{Hij} gaat al piepen als jullie de afslag nemen.', '{Hij} kent er elke graspol bij naam.', 'Op de parkeerplaats trekt {hij} je bijna uit de auto.'], bang: ['Bij de poort gaat de staart omlaag.', '{Hij} kijkt steeds naar de plek waar het misging.'] };

  /* ---------- 5. sleur: steeds dezelfde training werkt steeds minder. h.sleur = [training, hoeveel keer twee weken achter elkaar] ---------- */
  const SLEUR = [1, 1, .85, .7, .55, .45], FRIS = 1.12, NIETSAAI = ['mix', 'rust'];
  const zinIn = (h, tr = h.training) => { if (NIETSAAI.includes(tr)) return 1; const q = h.sleur || ['', 0]; if (q[0] !== tr) return q[1] >= 2 && !NIETSAAI.includes(q[0]) ? FRIS : 1; return SLEUR[Math.min(SLEUR.length - 1, Math.floor(q[1]))]; };
  // na het trainen: weer een keer hetzelfde, of iets anders. Speel je zelf mee, dan verveelt het half zo snel
  function sleur(h, f, zelf) { if (h.training === 'rust') { if (h.sleur) h.sleur[1] = Math.max(0, h.sleur[1] - 1); return; } const q = h.sleur && h.sleur[0] === h.training ? h.sleur : h.sleur = [h.training, 0]; q[1] = Math.min(6, q[1] + Math.min(1.5, f) * (zelf ? .5 : 1)); }

  /* ---------- 2. vriendjes en ruzie. h.band = { id van de ander: -100..100 }, bij allebei hetzelfde getal ---------- */
  const BAND = { vriend: 45, ruzie: -40, v: .012, les: 1.15 };
  Object.assign(Spel.REG, { LES, BAAN, SLEUR, BAND }); // voor de cijfereditor (js/cijferlijst.js)
  // wie past bij wie? Het hoort bij het karakter
  const PAST = { Dromer: ['Goedzak', 'Stille kracht'], Lefgozer: ['Druktemaker', 'Slimmerik'], Slimmerik: ['Lefgozer', 'Stille kracht'], Goedzak: ['Dromer', 'Druktemaker', 'Goedzak'], Druktemaker: ['Goedzak', 'Lefgozer'], 'Stille kracht': ['Slimmerik', 'Dromer', 'Stille kracht'] }, BOTST = [['Lefgozer', 'Lefgozer'], ['Druktemaker', 'Dromer'], ['Druktemaker', 'Stille kracht'], ['Slimmerik', 'Druktemaker'], ['Druktemaker', 'Druktemaker']];
  const familie = (a, b) => (a.pid || []).includes(b.id) || (b.pid || []).includes(a.id) || a.moeder === b.naam || b.moeder === a.naam ? 'moeder' : (a.pid || []).length && a.pid.every(x => (b.pid || []).includes(x)) && Math.abs(a.geb - b.geb) < DAG * 3 ? 'nest' : '';
  const klik = (S, a, b) => { let x = PAST[a.karakter]?.includes(b.karakter) || PAST[b.karakter]?.includes(a.karakter) ? 40 : BOTST.some(([p, q]) => a.karakter === p && b.karakter === q || a.karakter === q && b.karakter === p) ? -48 : 0; x += { moeder: 25, nest: 30, '': 0 }[familie(a, b)]; if (a.sekse === 'reu' && b.sekse === 'reu' && maanden(a, S.t) > 15 && maanden(b, S.t) > 15) x -= 22; if (a.leraar === b.id || b.leraar === a.id) x += 20; if (a.training === 'samen' && b.training === 'samen') x += 15; return x + 14 * Math.sin(((a.zaad || 0) + (b.zaad || 0)) * 9.1); };
  const zet = (a, b, w) => { w = Math.round(clamp(w, -100, 100)); (a.band = a.band || {})[b.id] = w; (b.band = b.band || {})[a.id] = w; return w; }, band = (a, b) => a.band?.[b.id] ?? 0, stand = w => w >= 70 ? 'Onafscheidelijk' : w >= BAND.vriend ? 'Vrienden' : w > 12 ? 'Kunnen het goed vinden' : w > -12 ? 'Gewoon huisgenoten' : w > BAND.ruzie ? 'Lopen met een boog om elkaar heen' : 'Ruzie';
  const huis = (S, h) => S.honden.filter(x => x !== h).map(x => ({ h: x, w: band(h, x), apart: !!h.apart?.includes(x.id) })).sort((a, b) => Math.abs(b.w) - Math.abs(a.w)), vriend = (S, h) => S.honden.filter(x => x !== h && band(h, x) >= BAND.vriend).sort((a, b) => band(h, b) - band(h, a))[0];
  const VT = ['{a} en {b} slapen nu samen in één mand. De andere mand staat leeg.', '{a} heeft een kluif naar {b} gebracht. Helemaal zelf bedacht.', '{a} en {b} zijn niet meer uit elkaar te halen. Dat proberen we ook maar niet.', '{a} en {b} hebben samen een kuil gegraven. Er past inmiddels een caravan in.'], RT = ['{a} en {b} kregen ruzie om een kluif. De kluif is nu van niemand.', '{a} en {b} hebben elkaar achter de schuur de waarheid gezegd.', '{a} lag in de mand van {b}. Dat was geen goed idee.'], MT = '{h} ligt bij de deur te wachten op {v}. Dat duurt nog wel even, denk je, en je geeft een extra kluif.';
  const namen = (x, a, b) => x.replaceAll('{a}', a.naam).replaceAll('{b}', b.naam);
  function huisdag(S, dg) {
    const n = [], f = Math.min(3, dg / 14), l = S.honden, er = new Set(l.map(h => h.id)); let vecht = 0;
    for (const h of l) { // is een vriend de kennel uit, dan mist de ander hem
      for (const id in h.band || {}) if (!er.has(id)) { if (h.band[id] >= BAND.vriend) { h.vorm = clamp(h.vorm - 8, 20, 100); n.push(vul(MT, h).replaceAll('{h}', h.naam).replaceAll('{v}', h.bandnaam?.[id] || 'een oude vriend')); } delete h.band[id]; if (h.bandnaam) delete h.bandnaam[id]; }
      if (h.apart) { h.apart = h.apart.filter(id => er.has(id)); if (!h.apart.length) delete h.apart; } }
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (maanden(a, S.t) < 2 || maanden(b, S.t) < 2) continue; const apart = a.apart?.includes(b.id), oud = a.band?.[b.id] ?? { moeder: 30, nest: 35, '': 0 }[familie(a, b)], doel = apart ? Math.min(0, oud) * .5 : klik(S, a, b); let w = zet(a, b, oud + (doel - oud) * .16 * f + rnd(-9, 9) * f);
      if (w < 15 && a.bandnaam?.[b.id]) { delete a.bandnaam[b.id]; delete b.bandnaam?.[a.id]; }
      if (w >= BAND.vriend && !a.bandnaam?.[b.id]) { n.push(namen(kies(VT), a, b)); (a.bandnaam = a.bandnaam || {})[b.id] = b.naam; (b.bandnaam = b.bandnaam || {})[a.id] = a.naam; if (!(S.album || []).some(q => q.s === 'vriend-' + a.id + b.id)) plak(S, 'vriend-' + a.id + b.id, `${a.naam} en ${b.naam}, dikke vrienden`, '', a); }
      else if (w >= BAND.vriend) for (const h of [a, b]) if (!h.pensioen) h.vorm = clamp(h.vorm + 1.5 * f, 0, 100);
      if (w <= BAND.ruzie && !apart && !vecht && Math.random() < .07 * f) { vecht = 1; const wie = kies([a, b].filter(h => !h.pensioen && !h.drachtig)), au = wie && Math.random() < .4; n.push(namen(kies(RT), a, b) + (au ? ` ${wie.naam} heeft een schram en mag tien dagen niet rennen.` : ' Niemand raakte gewond.') + ' Zet ze apart, of ga samen met ze op stap.'); if (au && !(wie.blessure > 0)) wie.blessure = 10; for (const h of [a, b]) if (!h.pensioen) h.vorm = clamp(h.vorm - 4, 20, 100); } }
    return n;
  }
  // apart zetten houdt de vrede, maar vrienden worden ze zo niet. Samen op stap helpt echt, kost allebei wat energie en kan één keer tussen twee wedstrijden
  function zetApart(S, h, id) { const x = S.honden.find(q => q.id === id); if (!x || x === h) return; const uit = h.apart?.includes(id); for (const [a, b] of [[h, x], [x, h]]) { a.apart = (a.apart || []).filter(q => q !== b.id); if (!uit) a.apart.push(b.id); if (!a.apart.length) delete a.apart; } }
  const magOpStap = (S, h, x) => h.stap !== S.t && x.stap !== S.t && !(h.blessure > 0) && !(x.blessure > 0) && maanden(h, S.t) >= 4 && maanden(x, S.t) >= 4;
  const STAP = ['{a} en {b} liepen eerst allebei aan een andere kant van het pad. Bij het hek liepen ze naast elkaar.', '{a} vond een stok, {b} vond dezelfde stok. Ze droegen hem samen naar huis.', 'Een haas in de verte. {a} keek naar {b}, {b} keek naar {a}, en toen moest jij heel hard vasthouden.', '{a} en {b} rolden om de beurt door iets wat al langer dood was. Dat schept een band.'], STAPMIS = '{a} en {b} gromden tot aan de brug. Daarna gingen ze allebei zwijgend mee naar huis. Toch een beetje winst.';
  function opStap(S, h, id) { const x = S.honden.find(q => q.id === id); if (!x || x === h || !magOpStap(S, h, x)) return ''; const w = band(h, x), goed = Math.random() > (w <= BAND.ruzie ? .3 : .08); zet(h, x, w + (goed ? rnd(14, 24) : 5)); for (const q of [h, x]) { q.stap = S.t; if (!q.pensioen) q.moe = clamp(q.moe + 5, 0, 100); } const u = namen(goed ? kies(STAP) : STAPMIS, h, x); h.stapT = { t: S.t, x: u }; return u; }
  // wat dit alles in een ren doet: een lievelingsbaan of een nare herinnering, en een vriend in hetzelfde veld
  const extraV = (h, baan, veld) => (h.uitslagen?.length ? { 1: BAAN.v, 0: 0, '-1': BAAN.angst }[baanStand(h, baan)] : 0) + (h.band && veld.some(x => x !== h && h.band[x.id] >= BAND.vriend) ? BAND.v : 0);
  const extraLes = (S, h) => h.training === 'samen' && h.band && S.honden.some(x => x !== h && x.training === 'samen' && h.band[x.id] >= BAND.vriend) ? BAND.les : 1;

  /* ---------- 10. clubleven: op veel wedstrijddagen vraagt iemand van de club om hulp. Alle mensen zijn verzonnen (Jeroen: "verzin zelf wat voor nu").
     S.club = { g: waardering, nu: { t, id, h, p, keus }, was: [laatste ids], pat: hoe ver Patrick is, patT, n: keren geholpen }
     a = helpen, b = bij je hond blijven. g = waardering, e = wat het met je hond doet, pup = voor de pup */
  const VOLK = { cor: ['Ome Cor', 'bedient de haasmotor'], riet: ['Tante Riet', 'staat in de kantine'], wim: ['Wim', 'harkt de zandbak'], sjaan: ['Sjaan', 'doet de inschrijvingen'], pat: ['Patrick', 'spaart voor een eigen whippet'] };
  // elke stap levert iets op (voorstel van Claude, Jeroen zei op 26-12-2026 "ja"); het vierde veld is het voordeel
  const NIVEAU = [[0, 'Nieuw gezicht', 'Iedereen is vriendelijk, maar niemand weet nog hoe je heet.', ''], [20, 'Bekend gezicht', 'Je honden worden bij naam begroet. Jij soms ook. Elke dekking is voortaan 10% goedkoper.', '10% korting op elke dekking'], [50, 'Vaste vrijwilliger', 'Sjaan roept je om als de loting begint. Je komt nog maar half zo vaak te laat terug van het inlopen.', 'Je komt half zo vaak te laat terug van het inlopen'], [110, 'Steunpilaar', 'Je kreeg de zilveren hark. Hij hangt in de eregalerij en is niet om mee te harken. En ome Cor vertelt je voor de ren wie er in topvorm is.', 'Ome Cor vertelt voor de ren welke tegenstander in topvorm is, en je krijgt de zilveren hark'], [190, 'Erelid', 'De hoogste eer. Je hebt een eigen stoel in de kantine, en niemand anders durft erop te zitten. Eén keer per seizoen dekt een gewone reu gratis.', 'Eén keer per seizoen een gratis dekking door een gewone reu, en je eigen stoel in de kantine']];
  const CLUB = { kans: .6, vorm: 2, moe: -3 };
  const VRAAG = [
    { id: 'zand', wie: 'wim', t: 'Kuilen in de zandbak', x: 'Wim staat er met twee harken en kijkt naar jou.', a: ['Meeharken', 5, 'Na een half uur ligt de zandbak erbij als een strand. De eerste hond die erin springt, graaft een kuil.'], b: ['Een rondje langs de bomen', { vorm: 1 }, '{n} snuffelt aan elke boom. Bij de laatste is {hij} helemaal rustig.'] },
    { id: 'jury', wie: 'sjaan', doe: 'jury', t: 'De jury zoekt goede ogen', x: 'Het jurylid met de bril is er niet. De bril wel, die ligt al op tafel. Sjaan heeft drie finishfoto\'s en zoekt iemand die kan kijken.', a: ['Achter de jurytafel', 9, ''], b: ['De benen strekken met {n}', { moe: 1 }, '{n} loopt een rondje om de kantine en ligt daarna weer waar {hij} lag.'] },
    { id: 'bal', wie: 'riet', t: 'Veertig broodjes bal', x: 'Tante Riet heeft veertig bestellingen en twee handen.', a: ['Broodjes smeren', 5, 'Je ruikt de rest van de dag naar jus. {n} vindt je nog nooit zo aardig.'], b: ['De spieren losmaken', { moe: 1 }, '{n} valt halverwege de massage in slaap.'] },
    { id: 'bougie', wie: 'cor', t: 'De haasmotor sputtert', x: 'Ome Cor ligt onder de motor en vraagt of iemand de zaklamp kan vasthouden.', a: ['De zaklamp vasthouden', 6, 'Het was de bougie. "Het is altijd de bougie," zegt ome Cor.'], b: ['{n} uit de herrie halen', { vorm: 1 }, 'Achter de kantine is het stil. {n} gaapt en rekt zich uit.'] },
    { id: 'boekjes', wie: 'sjaan', t: 'Het kopieerapparaat staat stil', x: 'Er missen nog zestig programmaboekjes, en het publiek staat al bij de poort.', a: ['Vouwen en nieten', 5, 'Op bladzijde drie staat nu twee keer dezelfde ren. Het valt niemand op.'], b: ['Een plek in de schaduw zoeken', { moe: 1 }, '{n} ligt op {zijn} rug in het gras en wil nergens meer heen.'] },
    { id: 'reling', wie: 'wim', t: 'De reling is los', x: 'In de tweede bocht wiebelt een stuk reling. Wim heeft spijkers. De hamer is hij kwijt.', a: ['Een hamer halen en meehelpen', 7, 'De reling staat weer. Een beetje scheef, maar dat stond hij al.'], b: ['Met {n} de bocht bekijken', { vorm: 1 }, '{n} bekijkt de bocht heel precies. Of eigenlijk het konijnenhol ernaast.'] },
    { id: 'omroep', wie: 'sjaan', t: 'De omroeper is hees', x: 'Er komt alleen nog wat gepiep uit de luidsprekers.', a: ['De microfoon overnemen', 6, 'Je riep één keer de verkeerde winnaar om. Die hond kreeg toch een koekje.'], b: ['Bij {n} blijven', { vorm: 1 }, '{n} vindt gepiep uit een luidspreker heel interessant en luistert met een scheve kop.'] },
    { id: 'los', wie: 'sjaan', t: 'Een losse whippet', x: 'Er loopt een hond zonder baas over de parkeerplaats. Niemand krijgt hem te pakken.', a: ['Gaan zoeken', 7, 'Hij lag in de auto van de jury, boven op de jassen.'], b: ['{n} goed vasthouden', { vorm: 1 }, '{n} wil dolgraag meezoeken. Dat gaat mooi niet door.'] },
    { id: 'tent', wie: 'riet', nat: 1, t: 'Water in de partytent', x: 'Boven de inschrijftafel hangt een badkuip vol regen. Tante Riet houdt een bezem klaar.', a: ['Helpen met de bezem', 7, 'Je schoenen zijn verloren. De inschrijflijst is gered.'], b: ['Droge dekens halen', { moe: 1 }, 'Onder drie dekens zie je alleen nog de neus van {n}.'] },
    { id: 'gezin', wie: 'sjaan', t: 'Nieuwe gezichten', x: 'Een gezin met een jonge whippet staat al een kwartier bij de verkeerde poort.', a: ['Een rondleiding geven', 6, 'Ze weten nu alles. Ook wat je beter niet aan de jury kunt vragen.'], b: ['Eerst {n} verzorgen', { vorm: 1 }, '{n} krijgt een borstelbeurt en loopt erbij als op een bruiloft.'] },
    { id: 'foto', wie: 'sjaan', t: 'Een foto voor het clubblad', x: 'Sjaan heeft een nieuw rolletje in haar toestel en wil {n} op de voorpagina.', a: ['Poseren', 5, '{n} keek precies de verkeerde kant op. Volgens Sjaan is het de mooiste foto van het jaar.'], b: ['{n} laten slapen', { moe: 1 }, '{n} snurkt. Sjaan maakt toch een foto.'] },
    { id: 'auto', wie: 'wim', titel: 1, t: 'De parkeerplaats loopt vol', x: 'Bij een titelren komt iedereen. Wim staat in een geel hesje dat drie maten te klein is.', a: ['Auto\'s wijzen', 8, 'Iedereen staat recht. Behalve de voorzitter.'], b: ['Rust houden met {n}', { vorm: 1 }, '{n} slaapt door drie toeterende auto\'s heen. Zenuwen als kabels.'] },
    { id: 'beurt', wie: 'riet', pup: 1, t: 'Een spreekbeurt over whippets', x: 'De kleindochter van tante Riet houdt een spreekbeurt en zoekt een pup die mee wil. {p} misschien?', a: ['{p} een dagje uitlenen', 8, '{p} kreeg een tien. De spreekbeurt een acht.', { soc: .2 }], b: ['{p} bij je houden', { inzicht: 1 }, 'Samen op een kleedje bij de baan. {p} volgt elke ren met {zijn} hele kop.'] },
    { id: 'tehuis', wie: 'riet', pup: 1, t: 'Bezoek voor oma', x: 'De moeder van tante Riet woont in een verzorgingshuis en mist haar hond. Of {p} een middag mag komen.', a: ['{p} uitlenen', 8, '{p} sliep op elf schoten. Ze vragen of {hij} volgende week weer kan.', { soc: .2 }], b: ['{p} mee naar de baan', { inzicht: 1 }, '{p} ziet voor het eerst een haas in de zandbak verdwijnen en blijft er een kwartier naar kijken.'] }
  ];
  // Patrick komt vier keer langs, steeds een paar wedstrijden later
  const PAT = [
    { t: 'Een jongen aan de reling', x: 'Hij is een jaar of vijftien en staat er al de hele ochtend. Hij heet Patrick en spaart voor een eigen whippet.', a: ['Hem alles vertellen', 6, 'Hij schreef alles op, in een schrift met een hond op de kaft. Drie bladzijden, aan twee kanten.'], b: ['Naar {n} toe', { vorm: 1 }, 'Als je omkijkt, staat Patrick nog steeds bij de reling. Hij zwaait naar {n}.'] },
    { t: 'Patrick heeft een hond', x: 'Een magere slungel die Bliksem heet en nog nooit hard heeft gelopen. Of je wilt voordoen hoe je hem in het starthok zet.', a: ['Voordoen', 7, 'Bliksem liep drie keer achteruit het hok weer uit. De vierde keer bleef hij staan. Patrick ook, van trots.'], b: ['{n} laten zien hoe het moet', { vorm: 1 }, '{n} doet het voor en krijgt een koekje. Bliksem had dat koekje ook gezien.'] },
    { t: 'De eerste ren van Bliksem', x: 'Patrick is wit om zijn neus. Zijn handen trillen zo erg dat de muilkorf niet dicht wil.', a: ['Naast hem gaan staan', 8, 'Bliksem werd vijfde van de zes. Patrick praatte er de hele middag over, alsof het goud was.'], b: ['Hem succes wensen', { vorm: 1 }, 'Bliksem werd vijfde van de zes. Je hoort het gejuich van Patrick tot achter de kantine.'] },
    { t: 'Patrick doet iets terug', x: 'Hij loopt vandaag graag met jouw honden, zegt hij. Bliksem mag mee.', a: ['Graag!', 4, 'Al je honden komen fris terug. Patrick niet, die moet even zitten.', { alle: 2 }], b: ['Samen een broodje eten', { vorm: 1 }, 'Jullie zitten op het trapje van de kantine. Bliksem eet het broodje van Patrick, {n} dat van jou.'] }
  ];
  const OPA = []; // het verhaal van opa Arie staat in prikbord.js
  const clubVan = S => S.club = S.club || { g: 0, was: [], pat: 0, n: 0 }, niveau = S => { const g = S.club?.g || 0, i = NIVEAU.findLastIndex(q => g >= q[0]); return { i, g, n: NIVEAU[i][1], x: NIVEAU[i][2], van: NIVEAU[i][0], tot: NIVEAU[i + 1]?.[0], volg: NIVEAU[i + 1]?.[1] }; }, optijd = S => niveau(S).i > 1,
    // wat een dekking jou kost: als bekend gezicht 10% korting, en als erelid een keer per seizoen gratis bij een gewone reu (niet bij een topreu en niet bij je eigen reu, want daar betaal je alleen het nest)
    dekking = (S, r) => { const vol = Spel.dekgeld(r), i = niveau(S).i, jaar = new Date(S.t).getUTCFullYear(), eigen = S.honden.some(h => h.id === r.id); if (S.oud?.dek && S.oud.z === r.id) return { geld: 0, vol, oud: S.oud.r.w.n }; /* beloofd aan het hek, js/oudrivaal.js */ return i > 3 && !eigen && vol < Spel.DEKGELD.topvan && S.club.gratis !== jaar ? { geld: 0, vol, gratis: jaar } : i > 0 ? { geld: Math.round(vol * .9 / 5) * 5, vol } : { geld: vol, vol }; }, gedekt = (S, r) => { const D = dekking(S, r); if (D.gratis) S.club.gratis = D.gratis; if (D.oud) delete S.oud.dek; return D; },
    // de tip van ome Cor, als steunpilaar: wie van de tegenstanders heeft vandaag een topdag? Het klopt altijd
    corTip = (S, v) => niveau(S).i < 3 || S.oefen ? null : v.filter(h => !S.honden.includes(h) && Spel.dagvorm(h, S.t) > 1.2).map(h => h.naam);
  // wat speelt er vandaag? Het ligt vast zodra je het programma opent
  function clubdag(S, e, nat) {
    const C = clubVan(S); if (S.oefen || !e.baan || !S.honden.some(h => h.uitslagen?.length)) return null;
    if (!C.nu || C.nu.t !== S.t) { C.nu = { t: S.t }; const h = kies(S.honden.filter(h => !h.pensioen && maanden(h, S.t) > 12 && !(h.blessure > 0))), p = S.honden.filter(h => !h.echt && maanden(h, S.t) >= 3 && maanden(h, S.t) < 12)[0];
      if (!h || Math.random() > CLUB.kans) return null; C.nu.h = h.id;
      if (C.pat < PAT.length && S.t - (C.patT || 0) > 35 * DAG && Math.random() < .45) C.nu.id = 'pat' + C.pat;
      else if ((C.opa || 0) < OPA.length && S.t - (C.opaT || 0) > 45 * DAG && Math.random() < .25) C.nu.id = 'opa' + (C.opa || 0);
      else if (magJury(S) && S.t - (C.juryT || 0) > JURY.weer * DAG && Math.random() < JURY.kans) C.nu.id = 'jury'; else { const l = VRAAG.filter(q => q.id !== 'jury' && !C.was.includes(q.id) && (!q.nat || nat) && (!q.pup || p) && (!q.titel || e.titel)); if (!l.length) return null; const eerst = l.filter(q => q.nat || q.pup || q.titel); C.nu.id = kies(eerst.length && Math.random() < .5 ? eerst : l).id; if (VRAAG.find(q => q.id === C.nu.id).pup) C.nu.p = p.id; } }
    const N = C.nu, rij = /^(pat|opa)\d/.exec(N.id || ''), i = rij ? +N.id.slice(3) : -1, q = i >= 0 ? rij[1] === 'opa' ? { ...OPA[i], wie: 'arie' } : { ...PAT[i], wie: 'pat' } : VRAAG.find(x => x.id === N.id), h = q && S.honden.find(x => x.id === N.h); if (!q || !h) return null; const p = S.honden.find(x => x.id === N.p); if (q.pup && !p) return null;
    const tk = x => vul(x, p || h).replaceAll('{p}', p?.naam || ''); return { q, h, p, tk, keus: N.keus, wie: VOLK[q.wie], punten: N.p2, u: N.keus ? N.uit || tk(q[N.keus][2]) : '', stijgt: N.stijgt };
  }
  const plus = (S, g) => { const C = clubVan(S), oud = niveau(S).i; C.g += g; const N = niveau(S); if (N.i === oud) return ''; kop(S, 60 + N.i * 6, `${hoofd(N.n)}: kennel ${S.kennel}`, N.x); plak(S, 'club', `${N.n} van de club`); return N.n; };
  // de keuze: a = helpen, b = bij je hond blijven
  function helpen(S, D, w) {
    const C = clubVan(S), N = C.nu, { q, h, p } = D; if (N.keus || !q[w]) return; N.keus = w; if (q.doe === 'jury') C.juryT = S.t; const e = w === 'a' ? q.a[3] || {} : q.b[1], wie = q.pup ? p : h;
    if (e.vorm) wie.vorm = clamp(wie.vorm + CLUB.vorm, 0, 100); if (e.moe) wie.moe = clamp(wie.moe + CLUB.moe, 0, 100); if (e.soc) wie.sociaal = clamp((wie.sociaal || 0) + e.soc, 0, 1); if (e.inzicht) wie.k.inzicht += e.inzicht; if (e.alle) for (const x of S.honden) if (!x.pensioen) x.vorm = clamp(x.vorm + e.alle, 0, 100);
    if (q.wie === 'pat') { C.pat++; C.patT = S.t; if (C.pat === PAT.length) plak(S, 'club', 'Patrick en Bliksem, vrienden van de kennel'); } else if (/^opa/.test(N.id)) { C.opa = (C.opa || 0) + 1; C.opaT = S.t; if (C.opa === OPA.length) plak(S, 'club', 'Opa Arie en Dame, samen naar huis'); } else C.was = [...C.was, N.id].slice(-16);
    if (w === 'a') { C.n++; N.stijgt = plus(S, q.a[1]); }
  }
  /* ---------- 9. zelf de haas rijden: een keer per wedstrijddag, in een ren waar geen hond van jou in loopt. S.dienst = { t, n: pogingen vandaag, klaar, best, tot, waar } ---------- */
  const DIENST = { pogingen: 2 };
  const magHaas = S => { const D = S.dienst; return !D || D.t !== S.t || !D.klaar && D.n < DIENST.pogingen; };
  function haasBegin(S) { const D = S.dienst = S.dienst || { best: 0, tot: 0 }; if (D.t !== S.t) { D.t = S.t; D.n = 0; D.klaar = 0; } D.n++; }
  function haasKlaar(S, kw, baan) { const D = S.dienst, g = 3 + Math.round(kw / 12.5), record = kw > D.best; D.klaar = 1; D.tot++; if (record) { D.best = kw; D.waar = baan; D.bt = S.t; } if (kw >= 80 && !(S.album || []).some(q => q.s === 'haas')) plak(S, 'haas', `Zelf de haas gereden in ${BANEN[baan].n}: ${kw}% op de goede afstand`); return { g, record, stijgt: plus(S, g) }; }

  /* ---------- 10. aan de jurytafel (werklijst van Jeroen, 1-1-2027, punt 3): "Heb je clubdienst, dan krijg je drie finishfoto's en zeg jij wie er won." Eén keer per wedstrijddag, zie js/jury.js. S.jury = { t: laatste dag, n: foto's bekeken, g: goed, d: keren, drie: hoe vaak alle drie, best } ---------- */
  const JURY = { foto: 2 /* waardering per goede foto */, drie: 3 /* en erbij als ze alle drie goed zijn */, weer: 45 /* zoveel dagen later vraagt de club het op zijn vroegst weer */, kans: .5 }; Object.assign(Spel.REG, { JURY });
  const magJury = S => !S.oefen && S.jury?.t !== S.t && S.honden.some(h => h.uitslagen?.length);
  function juryBegin(S) { const J = S.jury = S.jury || { n: 0, g: 0, d: 0, drie: 0, best: 0 }; J.t = S.t; J.d++; clubVan(S).juryT = S.t; }
  function juryKlaar(S, goed, uit, n = 3) { // n: hoeveel foto's je zelf deed. Nam Sjaan het over, dan komt er niets over in het clubblad
    const J = S.jury, N = S.club?.nu, punten = goed * JURY.foto + (goed === 3 ? JURY.drie : 0); J.n += n; J.g += goed; J.best = Math.max(J.best, goed); if (goed === 3) J.drie++; const stijgt = punten ? plus(S, punten) : '';
    if (goed === 3) kop(S, 42, 'Jury ziet alles', `Aan de jurytafel in ${BANEN[S.jury.b]?.n || 'de kantine'} zat kennel ${S.kennel}. Drie foto's, drie keer goed. De bril van het echte jurylid is teruggebracht.`); else if (goed < 2 && n === 3) kop(S, 42, 'Jury ziet sterretjes', `Kennel ${S.kennel} zat aan de jurytafel. ${goed ? 'Eén van de drie foto\'s was goed' : 'Drie foto\'s, drie keer mis'}. De club zoekt een lamp met meer licht.`);
    if (N && N.t === S.t && N.id === 'jury' && !N.keus) { N.keus = 'a'; N.uit = uit; N.p2 = punten; N.stijgt = stijgt; clubVan(S).was = [...clubVan(S).was, 'jury'].slice(-16); } return { g: punten, stijgt };
  }

  /* ---------- tussen twee kalenderdagen ---------- */
  function dag(S, dg, oudT, n) { // S.t is al de nieuwe dag
    if (S.blad?.jh?.wint && S.blad.t === oudT) n.unshift(`${S.blad.jh.l[0][0]} is de hond van het jaar! Het staat op de voorpagina van ${BLAD}.`);
    for (const h of S.honden) { begin(S, h); if (h.jeugd && maanden(h, S.t) >= JEUGDTOT) { const x = volwassen(S, h); if (x) n.push(x); } else if (jeugd(S, h)) n.push(vul('{n} is toe aan iets nieuws. Kies op de hondenkaart wat {hij} meemaakt.', h)); }
    n.push(...lesdag(S, dg), ...huisdag(S, dg));
  }
  // een pup die blijft, krijgt een puppytijd. Wie ouder in de kennel komt, slaat de eerste keuzes over
  const begin = (S, h) => { const m = maanden(h, S.t); if (!h.echt && !h.jeugd && !h.opgroei && m < JEUGDTOT - 1) h.jeugd = JEUGD.filter(q => m > q.m + 2.5).map(() => -1); };
  return { JEUGD, jeugd, kiesJeugd, volwassen, begin, LES, kanLesgeven, magLeren, leraren, leerlingen, inDeLeer, rivalen, isRivaal, verhaal, standTekst, ren, blad, BLAD, LOS, OPA, plak, zege, jaren, seizoen, dag, vul, jaarVan, BAAN, banen, banenVan, baanStand, BAANTEKST, SLEUR, zinIn, sleur, BAND, band, stand, huis, vriend, zetApart, magOpStap, opStap, extraV, extraLes, huisdag, VOLK, NIVEAU, VRAAG, PAT, niveau, optijd, dekking, gedekt, nieuws: kop /* een kop voor het volgende nummer: (S, gewicht, kop, tekst) */, corTip, clubdag, helpen, magHaas, haasBegin, haasKlaar, magJury, juryBegin, juryKlaar, JURY, clubPlus: plus };
})();
