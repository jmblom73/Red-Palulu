/* Een praatje aan het hek (werklijst van Jeroen, 31-12-2026, punt 11): "Na een verloren ren komt de eigenaar van de winnaar naar je toe. Die geeft een tip, daagt je uit voor de volgende keer, of vraagt om een pup van jouw hond."
   De eigenaren, hun voornamen, wat ze zeggen, de aandenkens en de getallen zijn verzonnen door Claude. De baas van een hond die echt bestaan heeft, en van de familie die het spel daarbij verzon (h.echt en h.vast), komt nooit langs: dan komt de baas van de hond daarachter.
   Dit is de rekenkant: verandert S en geeft tekst terug. De schermen staan in js/scherm.js, de foto in js/toneel.js (hekfoto).
   S.hek = { t: laatste dag met een praatje, n: hoeveel, ken: { hond: hoe vaak }, nu: het praatje dat nog op het scherm moet, ui: de open uitdaging, l: de aandenkens, pup: wie er een pup wil } */
globalThis.Hek = (() => {
  const HEK = { kans: .75 /* dat er iemand komt na een verloren dag */, later: .4 /* en na de eerste praatjes */, wen: 6 /* zoveel */, tip: .25 /* zoveel beter leert je hond met de tip, tot de volgende wedstrijd */, dagen: 4 /* zoveel wedstrijddagen blijft een uitdaging staan */, roem: 2, pup: 1.5 /* maal de gewone prijs van een pup */, lijst: 3 /* zoveel mensen wachten er hooguit op een pup */, krap: .12, ruim: .5 /* seconden */ }; Object.assign(Spel.REG, { HEK });
  const { TRAINING, EK, maanden, plafond } = Spel, kies = l => l[Math.floor(Math.random() * l.length)];
  const toeval = s => { let z = 2166136261; for (const c of s) z = Math.imul(z ^ c.charCodeAt(0), 16777619); z ^= z >>> 15; z = Math.imul(z, 2246822507); z ^= z >>> 13; return (z >>> 0) / 4294967296; };
  const boek = S => { const q = S.hek = S.hek || { n: 0 }; q.ken = q.ken || {}; return q; };

  /* ---------- wie: elke hond heeft altijd dezelfde baas. i = welke 3D-persoon, zie Mens3D.wie ---------- */
  const VROUW = [1, 4, 7, 10, 13], MAN = [0, 2, 5, 6, 8, 9, 11], AARD = ['trots', 'warm', 'droog', 'stil'];
  const NAMEN = { // vrouwen en mannen per land. Geen van deze namen is ook een hondennaam in het spel, anders loopt het door elkaar
    N: ['Ans,Truus,Bep,Corrie,Joke,Nel,Toos,Marijke,Hennie,Jopie,Annie,Lenie,Ria,Thea,Diny', 'Henk,Gerrit,Jan,Joop,Ton,Bert,Harrie,Rinus,Leo,Sjef,Huub,Dirk,Bram,Jos,Siem,Aad'], B: ['Rita,Annick,Martine,Linda,Christiane', 'Luc,Eddy,Roger,Rudi,Walter'],
    D: ['Ingrid,Renate,Monika,Christa', 'Heinz,Klaus,Manfred,Horst'], F: ['Monique,Chantal,Sylvie,Brigitte', 'Michel,Alain,Bernard,Yves'], CH: ['Margrit,Silvia,Elsbeth', 'Hansruedi,Kurt,Rolf'], GB: ['Maureen,Sheila,Pauline', 'Barry,Keith,Derek'], A: ['Gerti,Traudl,Hermine', 'Sepp,Franz,Herbert']
  }, UIT = { B: 'België', D: 'Duitsland', F: 'Frankrijk', CH: 'Zwitserland', GB: 'Engeland', A: 'Oostenrijk' };
  function wie(r) {
    if (r.hekbaas) return r.hekbaas; const v = toeval('baas' + r.id) < .42, l = (NAMEN[r.land] || NAMEN.N)[v ? 0 : 1].split(','), m = v ? VROUW : MAN;
    return { n: l[Math.floor(toeval('naam' + r.id) * l.length)], v: +v, i: m[Math.floor(toeval('wie' + r.id) * m.length)], a: AARD[Math.floor(toeval('aard' + r.id) * 4)], ...(r.land && r.land !== 'B' ? { ver: 1 } : {}) /* spreekt geen Nederlands */, ...(r.land ? { land: r.land } : {}) };
  }
  const roep = h => h.echt ? 'Lotje' : kort(h.naam), kort = n => n.replace(/ (van|uit|von|vom|of|du|de la|de) .*$/, '');

  /* ---------- wat ze zeggen. {n} jouw hond, {r} de andere hond, {b} de baas, {B} Hij of Ze, {hij} {Hij} {hem} bij jouw hond ---------- */
  const HOI = { // eerst iets over de ren: krap verloren, ruim verloren of gewoon
    trots: { krap: ['Dat was krap. Maar krap gewonnen is ook gewonnen!', 'Zag je dat? {r} wist precies waar de streep lag.'], ruim: ['Zag je {r} gaan? Die was vandaag niet te houden.', 'Ik zou zeggen: kijk nog eens naar {r}. Zo hoort het.'], gewoon: ['Ik zei het vanmorgen al tegen iedereen: {r} heeft er zin in.', 'Dat is nou {r}. Ik geef het je maar vast mee.'] },
    warm: { krap: ['Wat een ren! Ik wist tot de streep niet wie er voor lag.', '{n} gaf {r} goed partij. Dat vind ik nou mooi om te zien.'], ruim: ['Trek het je niet aan, hoor. {n} heeft een prachtige galop.', 'Zulke dagen heb je. {n} liep wel met plezier, dat zag ik meteen.'], gewoon: ['Wat een mooie hond heb je daar. {r} had vandaag gewoon de betere dag.', 'Hé, goed gelopen. Mag ik {n} even aaien?'] },
    droog: { krap: ['Nog één meter en ik had nu niets te zeggen gehad.', 'Mijn koffie zit op mijn jas. Dat komt door jouw hond.'], ruim: ['Ik had mijn koffie nog niet op en {r} was alweer binnen.', '{r} moest nodig naar huis, denk ik.'], gewoon: ['Ik snap ook niet waar {r} het van heeft. Van mij in elk geval niet.', '{r} kreeg vanmorgen een boterham met kaas. Misschien is dat het.'] },
    stil: { krap: ['{b} blaast eens goed uit. "Dat was krap."'], ruim: ['{b} geeft {n} een aai over de rug. "Komt goed."'], gewoon: ['{b} kijkt een tijdje naar {n} en knikt. "Goede hond."', '{b} staat er al even voordat je het merkt. "Mooie ren."'] }
  }, TIP = {
    fiets: ['Mag ik iets zeggen? Fietsen. Elke avond een rondje. Dan houdt {n} het tot de streep vol.', 'Fiets jij wel eens met {n}? In het laatste stuk kan {hij} nog wel wat adem gebruiken.'],
    bal: ['Gooi thuis eens een bal in het mulle zand. Daar wordt {n} sneller van bij de start.', 'Het zit in de eerste sprongen. Die oefen je met een bal, de heuvel op.'],
    sok: ['Laat {n} eens trekken aan een oude sok. Het lijkt spelen, maar {hij} wordt er sterk en fel van.', 'Neem een oude sok en trek. Zo leert {n} dat je een haas nooit laat gaan.'],
    bocht: ['Ga eens bochten lopen. Daar kan {n} nog de meeste meters pakken.', 'Op het rechte stuk zijn ze allemaal snel. De bocht, daar win je een ren. Oefen dat eens met {n}.'],
    samen: ['Laat {n} eens lopen met een groepje. {Hij} kan nog leren zien waar het gat valt.', 'Een hond leert rennen van andere honden. Zet {n} eens bij een groepje.']
  }, GEBAAR = { // wie geen Nederlands spreekt, doet het voor
    fiets: '{b} trapt met twee handen op een fiets die er niet is, en wijst naar {n}.', bal: '{b} gooit een bal die er niet is, rent er zelf achteraan en wijst naar {n}.', sok: '{b} trekt met twee handen aan een sok die er niet is, gromt erbij en wijst naar {n}.', bocht: '{b} tekent met een schoen een bocht in het zand en wijst naar {n}.', samen: '{b} laat twee handen naast elkaar rennen, als honden, en wijst naar {n}.'
  }, UITDAAG = { trots: 'Volgende keer wint {r} weer. Of denk jij van niet?', warm: 'Zullen we er iets leuks van maken? De volgende keer dat ze samen lopen, kijken we wie er voor is.', droog: 'Nog een keer dan? Ik heb toch niets beters te doen.', stil: '{B} wijst naar {r}, en dan naar {n}. "Volgende keer weer?"' };
  const PUP = { trots: 'Ik zeg het niet snel. Maar als {n} ooit {pups}, dan wil ik er een van.', warm: 'Als {n} ooit {pups}, denk je dan aan mij? Ik zou er heel graag een willen.', droog: 'Als {n} ooit {pups}, hoor ik het graag. Mijn bank is toch al van de honden.', stil: '{B} schrijft een telefoonnummer op een oud programmaboekje. "Voor als {n} ooit {pups}."' };
  const WIN = { trots: 'Goed dan. Vandaag was {n} beter. Vandáág.', warm: 'Wat heb ik genoten! Dit is voor jou, en de volgende koffie betaal ik.', droog: 'Ik had mijn mond moeten houden. Hier, pak aan.', stil: '{b} geeft je een hand, en iets in een papieren zakje.' };
  const VERLIES = { trots: 'Zie je wel? Maar jij durfde tenminste. Dat doet niet iedereen.', warm: 'Mooi gestreden, hoor. Kom, ik haal koffie voor ons.', droog: 'Ik zeg niets. Ik kijk alleen een beetje tevreden.', stil: '{b} steekt een duim op naar {n}. "Tot de volgende."' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); // een speler kiest zelf hoe zijn hond heet
  const vul = (x, h, r, w) => { const t = h.sekse === 'teef'; return x.replaceAll('{n}', esc(roep(h))).replaceAll('{r}', r).replaceAll('{b}', w.n).replaceAll('{B}', w.v ? 'Ze' : 'Hij').replaceAll('{pups}', t ? 'pups krijgt' : 'vader wordt').replaceAll('{hij}', t ? 'ze' : 'hij').replaceAll('{Hij}', t ? 'Ze' : 'Hij').replaceAll('{hem}', t ? 'haar' : 'hem'); };
  const zegt = (x, w) => w.a === 'stil' ? x : `"${x}"`;

  /* ---------- de aandenkens: wat je krijgt als je een uitdaging wint ---------- */
  const DING = {
    fluit: ['Een koperen fluitje', 'Er zit nog zand in.'], speld: ['Een speldje met een windhond', 'De hond erop kijkt een beetje streng.'], vaan: ['Een vaantje van een oude clubdag', 'Het hing twintig jaar in de kantine.'], klok: ['Een oude stopwatch', 'Hij loopt te snel. Dat maakt elke hond langzamer.'],
    sleutel: ['Een sleutelhanger met een kluif', 'De honden hebben hem ook al gevonden.'], kan: ['Een thermoskan met een deuk', 'De koffie blijft warm, de deuk blijft ook.'], borstel: ['Een zachte borstel', 'Voor een vacht waar bijna niets aan te borstelen valt.'], haas: ['Een stuk van een oude haas', 'Bewaar het hoog. Heel hoog.'],
    pet: ['Een pet van achter uit de auto', 'Er zitten hondenharen in. Van zes honden.'], boekje: ['Een programmaboekje met een koffiekring', 'Iemand schreef er alle winnaars in, met potlood.'], band: ['Een cassettebandje met de omroeper', 'Kant A: de series. Kant B: de wind.'], riem: ['Een leren riem', 'Zacht van al die jaren.']
  }, DINGEN = Object.keys(DING);
  const T = (d, x = '') => `<path d="${d}"${x}/>`, f = k => ` fill="${k}"`;
  const PLAAT = {
    fluit: T('M5 21h35a15 15 0 1 1-15 15v-4H5z', f('#d8a540')) + `<circle cx="40" cy="36" r="6.500"${f('#8b641d')}/>` + T('M18 21v5h6v-5', f('#8b641d')) + T('M47 23l5-8') + '<circle cx="54" cy="11" r="4.500" fill="none"/>',
    speld: `<circle cx="32" cy="32" r="25"${f('#1d3f73')}/><circle cx="32" cy="32" r="20.500"${f('#f1ead6')}/>` + T('M14 31l6-4 3-3 3 2 11 1c5 0 8 2 10 5l4 4-2 1-4-3-2 1 5 5-2 1.500-7-5c-3 1-6 1-9 0l-7 5-7-1 .3-1.800 6 .3 4-5c-2-1-3-3-4-4z', f('#a9713a') + ' stroke-width="1.200"'),
    vaan: T('M12 9h40', ' stroke-width="4"') + T('M16 10h32l-16 45z', f('#a92a2c')) + T('M22 16h20l-10 28z', f('#f1ead6') + ' stroke-width="1.200"') + T('M32 20l1.800 3.800 4.200.5-3.100 2.900.8 4.100-3.700-2-3.700 2 .8-4.100-3.100-2.900 4.200-.5z', f('#d8a540') + ' stroke-width="1"') + T('M32 9V3M12 9l20-6 20 6', ' fill="none" stroke-width="1.400"'),
    klok: T('M28 5h8v7h-8zM48 15l4 4', f('#9aa0a4')) + `<circle cx="32" cy="36" r="23"${f('#b9bfc2')}/><circle cx="32" cy="36" r="18"${f('#fbf7ea')}/>` + T('M32 21v3M32 48v3M17 36h3M44 36h3', ' stroke-width="1.600"') + T('M32 36L41 27', ' stroke="#b3202a" stroke-width="2.600"') + T('M32 36v-9') + '<circle cx="32" cy="36" r="1.800"/>',
    sleutel: '<circle cx="19" cy="17" r="11" fill="none" stroke-width="4"/><circle cx="19" cy="17" r="11" fill="none" stroke="#c9ced0" stroke-width="1.500"/>' + T('M27 25l5 5') + T('M31 37a5 5 0 1 1 6-7l12 11a5 5 0 1 1 2 8 5 5 0 1 1-8 0z', f('#efe3c4')),
    kan: T('M20 14h24v-6a3 3 0 0 0-3-3H23a3 3 0 0 0-3 3z', f('#d9d4c4')) + T('M18 14h28v41a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z', f('#a92a2c')) + T('M18 24h28M18 34h28M18 44h28', ' stroke="#e7cf8c" stroke-width="1.800"') + T('M26 14v45M37 14v45', ' stroke="#1d3f73" stroke-width="1.800"') + T('M46 28c-5 2-5 9 0 11', f('#7d1c1f')) + T('M18 14h28v41a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z', ' fill="none"'),
    borstel: T('M10 34h38M14 34v13M19 34v14M24 34v14M29 34v14M34 34v14M39 34v14M44 34v13', ' stroke="#d9c79a" stroke-width="3"') + T('M8 26c0-8 9-12 21-12s21 4 21 12v3c0 4-3 6-7 6H15c-4 0-7-2-7-6z', f('#a9713a')) + T('M14 24c3-4 9-5 15-5', ' fill="none" stroke="#d9a868" stroke-width="2.200"') + T('M12 19c6 6 28 6 34 0', ' fill="none" stroke="#6d4420" stroke-width="2.200"'),
    haas: T('M3 44c5 0 8-4 11-10', ' fill="none" stroke-width="2.600"') + T('M14 32c3-10 10-15 17-16l-2-5c6 0 10 3 13 6l1-5c5 3 8 7 9 12l5-2c1 6 0 11-2 15l4 2c-3 6-8 9-14 10l1 5c-6 1-11 0-15-3l-3 4c-5-2-9-6-11-10l-4 1c-1-5-1-10 1-14z', f('#d3c3a0')) + T('M21 32c3-5 7-7 11-8M24 40c4-5 9-8 15-9M33 45c4-4 9-6 14-6M38 23c4 1 7 3 9 6', ' fill="none" stroke="#927e58" stroke-width="1.800"') + '<circle cx="14" cy="34" r="2.600" fill="#8d9498" stroke-width="1.400"/>',
    pet: T('M12 38c-1-15 8-25 21-25s20 10 19 24c-12-5-27-5-40 1z', f('#2f5d3a')) + T('M12 38c13-6 28-6 40-1 6 3 9 7 8 11-13-6-33-8-50-4-2-2 0-5 2-6z', f('#244a2e')) + T('M33 13v21M23 16c-3 6-4 12-4 19M43 16c3 6 4 12 4 18', ' fill="none" stroke-width="1.200"') + `<circle cx="33" cy="12.500" r="2"${f('#d8a540')}/>`,
    boekje: T('M14 6h32l5 4v48H14z', f('#c9a92c')) + T('M12 6h34v50H12z', f('#ecca4d')) + T('M18 14h22M18 20h22M18 25h13', ' stroke-width="1.800"') + '<circle cx="33" cy="42" r="9" fill="none" stroke="#8a5a2c" stroke-width="2.600" opacity=".75"/><circle cx="33" cy="42" r="6.800" fill="none" stroke="#8a5a2c" stroke-width=".8" opacity=".6"/>',
    band: T('M5 14h54v37H5z', f('#3a3d42')) + T('M10 18h44v20H10z', f('#f1ead6')) + T('M10 18h44v5H10z', f('#c9532f') + ' stroke-width="1"') + T('M20 27h24v7H20z', f('#5a5148') + ' stroke-width="1.200"') + `<circle cx="25" cy="30.500" r="3"${f('#fbf7ea')} stroke-width="1.200"/><circle cx="39" cy="30.500" r="3"${f('#fbf7ea')} stroke-width="1.200"/>` + T('M17 51l3-8h24l3 8', f('#55595f') + ' stroke-width="1.200"'),
    riem: '<circle cx="28" cy="33" r="21" fill="none" stroke-width="9"/><circle cx="28" cy="33" r="21" fill="none" stroke="#a9713a" stroke-width="5.600"/><circle cx="28" cy="33" r="12.500" fill="none" stroke-width="8"/><circle cx="28" cy="33" r="12.500" fill="none" stroke="#bd8347" stroke-width="4.800"/>' + T('M47 24l7-9', ' stroke-width="8"') + T('M47 24l7-9', ' stroke="#a9713a" stroke-width="4.800"') + T('M51 12a5.500 5.500 0 1 1 8 5l-3 3', ' fill="none" stroke="#8d9498" stroke-width="3.200"')
  };
  const plaat = k => `<svg class="ding" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#2f2418" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${PLAAT[k]}</g></svg>`;

  /* ---------- de tip: de training waar deze hond nu het meeste van leert ---------- */
  function beste(S, h) {
    const m = maanden(h, S.t), p = plafond(h.gen); if (h.blessure > 0 || h.drachtig || h.pensioen || m < 5 || h.moe > 55) return null;
    const l = Object.keys(TIP).filter(t => m >= TRAINING[t].w).map(t => [t, Object.entries(TRAINING[t].e).reduce((a, [e, x]) => a + x * Math.max(0, p[e] - h.k[e]), 0)]).sort((a, b) => b[1] - a[1])[0]; return l && l[1] > 2 ? l[0] : null;
  }
  // zoveel beter leert de hond met de tip. Alleen bij de training waar de tip over ging
  const les = h => h.raad && h.raad.tr === h.training ? 1 + HEK.tip : 1;

  /* ---------- na een verloren ren: komt er iemand, en waarover? Het praatje blijft in S.hek.nu staan tot het op het scherm is geweest ---------- */
  function komt(S, toer, K, h, x = {}) {
    if (S.vrij || S.oefen || toer.kl === 'V') return null; const q = boek(S), d = K.d.find(y => y.h === h), heel = y => y.f && !y.val && !y.storen; if (q.nu || q.t === S.t || !d || !heel(d)) return null;
    const orde = K.uitslag().filter(heel), mij = orde.indexOf(d), win = orde[0]; if (mij <= 0 || S.honden.includes(win.h)) return null;
    const a = orde.slice(0, mij).find(y => !S.honden.includes(y.h) && !y.h.echt && !y.h.vast && !y.h.ster); if (!a) return null; const r = a.h, w = wie(r);
    if (q.n && Math.random() >= (q.n < HEK.wen ? HEK.kans : HEK.later)) return null; const tr = beste(S, h), mag = [];
    if (tr && !h.raad) mag.push(['tip', 5]); if (q.n || !tr) { if (!q.ui && !r.land && r.klasse === h.klasse && h.klasse === toer.kl && !h.leen) mag.push(['ui', 5]); if (x.fokken && !h.leen && maanden(h, S.t) < 90 && h.uitslagen.filter(u => u.p === 1).length >= 3 && (q.pup || []).length < HEK.lijst && !(q.pup || []).some(y => y.h === h.id)) mag.push(['pup', 3]); }
    if (!mag.length) return null; const g = mag.map(([s, n]) => n * (q.was === s ? .4 : 1)); let u = Math.random() * g.reduce((b, c) => b + c, 0), j = 0; while (j < g.length - 1 && (u -= g[j]) > 0) j++; const s = mag[j][0], v = d.f - a.f;
    q.t = S.t; q.n++; q.was = s; q.ken[r.id] = (q.ken[r.id] || 0) + 1; const l = Object.keys(q.ken); if (l.length > 60) delete q.ken[l[0]];
    q.nu = { s, t: S.t, h: h.id, r: r.id, rn: r.naam, w, k: q.ken[r.id], won: +(a === win), hoi: w.ver ? '' : kies(HOI[w.a][v < HEK.krap ? 'krap' : v > HEK.ruim ? 'ruim' : 'gewoon']), ...(s === 'tip' ? { tr, x: w.ver ? GEBAAR[tr] : kies(TIP[tr]) } : {}) }; return q.nu;
  }
  // wat er op het scherm staat, klaar als html
  function tekst(S, q) {
    if (q.s.startsWith('oud')) return globalThis.OudeRivaal?.tekst(S, q) || null; // een oude rivaal, js/oudrivaal.js
    const h = S.honden.find(y => y.id === q.h); if (!h || q.t !== S.t) return null; const w = q.w, r = esc(kort(q.rn)), n = esc(roep(h)), g = x => 'ƒ ' + x, v = x => vul(x, h, r, w), D = q.d && DING[q.d];
    const t = { kop: `${w.n}, de baas van ${r}`, sub: q.k > 1 ? `Daar is ${w.n} weer.` : w.ver ? `Komt uit ${UIT[w.land]}, en praat met handen en voeten.` : w.land ? `Komt uit ${UIT[w.land]}.` : '', zin: [q.hoi ? zegt(v(q.hoi), w) : ''], uitleg: '' };
    if (q.s === 'tip') { t.zin.push(w.ver ? v(q.x) : `"${v(q.x)}"`); t.uitleg = `Doe je het, dan leert ${n} tot de volgende wedstrijd ${Math.round(HEK.tip * 100)}% meer van <b>${TRAINING[q.tr].n}</b>.`; t.ja = h.training === q.tr ? 'Dat doen we al' : 'Goede tip, dat doen we'; t.nee = 'Ik train op mijn manier'; }
    if (q.s === 'ui') { t.zin.push(zegt(v(UITDAAG[w.a]), w)); t.uitleg = `De volgende keer dat ${n} en ${r} samen in één ren lopen, telt het. Is ${n} eerder binnen, dan krijg je een aandenken van ${w.n}. Verlies je, dan kost het niets.`; t.ja = 'Afgesproken'; t.nee = 'Vandaag niet'; }
    if (q.s === 'pup') { t.zin.push(w.ver ? `${w.n} wijst naar ${n}, houdt een hand vlak boven de grond en kijkt je vragend aan.` : zegt(v(PUP[w.a]), w)); t.uitleg = `${w.n} betaalt ${g(Math.round(Spel.PUP.prijs * HEK.pup))} voor een pup, in plaats van ${g(Spel.PUP.prijs)}. Later kom je die pup weer tegen op de baan.`; t.ja = 'Ik schrijf je op'; t.nee = 'Liever niet'; }
    if (q.s === 'win') { t.kop = `${n} was eerder binnen dan ${r}`; t.sub = `En daar komt ${w.n} al aan.`; t.zin.push(zegt(v(WIN[w.a]), w)); t.ding = q.d; t.uitleg = `<b>${D[0]}.</b> ${D[1]} Het ligt in je Prijzenkast, en je kennel krijgt ${HEK.roem} aanzien erbij.`; t.ja = 'Dank je wel'; }
    if (q.s === 'verlies') { t.kop = `${r} was eerder binnen dan ${n}`; t.sub = `${w.n} komt naar het hek.`; t.zin.push(zegt(v(VERLIES[w.a]), w)); t.uitleg = 'De revanche is voorbij. Er komt vast nog eens iemand langs.'; t.ja = 'Tot de volgende keer'; }
    t.zin = t.zin.filter(Boolean); return t;
  }
  // de keuze van de speler. Geeft een zin terug voor bij het nieuws
  function antwoord(S, ja) {
    const b = boek(S), q = b.nu; delete b.nu; if (q?.s.startsWith('oud')) return globalThis.OudeRivaal?.antwoord(S, q, ja) || ''; const h = q && S.honden.find(y => y.id === q.h); if (!h || !ja) return ''; const n = roep(h), r = kort(q.rn), w = q.w;
    if (q.s === 'tip') { h.training = q.tr; h.raad = { tr: q.tr, van: w.n }; return `De tip van ${w.n}: ${n} doet nu ${TRAINING[q.tr].n}, en leert daar tot de volgende wedstrijd ${Math.round(HEK.tip * 100)}% meer van.`; }
    if (q.s === 'ui') { b.ui = { h: h.id, r: q.r, rn: q.rn, w, t: S.t, over: HEK.dagen, z: Math.floor(Math.random() * 3) }; return `Afgesproken met ${w.n}: de volgende keer dat ${n} en ${r} samen lopen, telt het.`; }
    if (q.s === 'pup') { (b.pup = b.pup || []).push({ h: h.id, w, t: S.t }); return `${w.n} staat op je lijst. Bij het volgende nest van ${n} is er alvast één pup verkocht.`; } return '';
  }

  /* ---------- de uitdaging ---------- */
  const open = S => S.cor === S.t ? null /* ome Cor is mee en jij niet: de revanche wacht op jou */ : S.hek?.ui || null, uiZin = S => { const u = open(S), h = u && S.honden.find(y => y.id === u.h); return h ? { h, n: roep(h), r: kort(u.rn), w: u.w } : null; };
  // een nieuwe wedstrijd: de andere hond doet ook mee, als hij kan
  function veld(S, key, eigen, l) {
    const u = open(S); if (!u || !eigen.some(h => h.id === u.h) || l.some(h => h.id === u.r)) return; const kl = key.slice(-1), r = ['reu', 'teef'].flatMap(s => S.riv[s + kl] || []).find(h => h.id === u.r); if (!r || !key.startsWith('mix') && r.sekse !== key.slice(0, -1) || !Spel.startklaar(S, [r]).length) return;
    const i = l.findLastIndex(h => h.sekse === r.sekse && !h.vast && !h.terug && !h.aarts); if (i >= 0) l[i] = r;
  }
  // en hij loopt in dezelfde serie
  function serie(S, toer) { const u = open(S), a = u && toer.h.find(x => x.l.includes(u.h)), b = u && toer.h.find(x => x.l.includes(u.r)); if (!a || !b || a === b) return; const i = a.l.findIndex(id => !toer.mijn.includes(id)), j = b.l.indexOf(u.r); if (i >= 0) [a.l[i], b.l[j]] = [b.l[j], a.l[i]]; }
  // als opdracht bij de ren waarin ze samen lopen, zie js/opdracht.js
  const opd = (S, ren) => { const u = open(S); return u && !ren.uit && ren.l.includes(u.h) && ren.l.includes(u.r) && !(u.oud && S.oud?.t === S.t /* één keer per dag */) ? { k: 'duel', ...(u.oud ? { oud: 1 } : {}), h: u.h, r: u.r, n: kort(u.rn), w: u.w.n, z: u.z || 0 } : null; };
  // na elke ren, ook als je hem oversloeg: was de uitdaging hier? Valt of stoort er een, dan telt het niet en blijft hij staan
  function na(S, K, T, ev) {
    const u = open(S); if (!u) return; const a = K.d.find(d => d.h.id === u.h), b = K.d.find(d => d.h.id === u.r), heel = d => d.f && !d.val && !d.storen; if (!a || !b || !heel(a) || !heel(b) || a.f === b.f) return; if (u.oud) return globalThis.OudeRivaal?.duel(S, u, a, b, a.f < b.f, T, ev); const q = boek(S), ok = a.f < b.f; delete q.ui; q.t = S.t; q.ken[u.r] = (q.ken[u.r] || 0) + 1;
    q.nu = { s: ok ? 'win' : 'verlies', t: S.t, h: u.h, r: u.r, rn: u.rn, w: u.w, k: q.ken[u.r] }; if (!ok) return; const l = q.l = q.l || [], tel = k => l.filter(y => y.k === k).length, min = Math.min(...DINGEN.map(tel)), k = kies(DINGEN.filter(y => tel(y) === min));
    q.nu.d = k; l.push({ k, n: u.w.n, r: kort(u.rn), h: roep(a.h), t: S.t }); S.roem = (S.roem || 0) + HEK.roem;
  }

  /* ---------- wie een pup wil ---------- */
  const wacht = (S, pups) => (S.hek?.pup || []).filter(q => pups[0]?.pid?.includes(q.h));
  const keur = (pups, n) => pups.filter(p => Spel.kopie(p) < 2).sort((a, b) => EK.reduce((s, e) => s + b.oog[e] - a.oog[e], 0)).slice(0, n); // ze kiezen de pup die er het best uitziet
  const extra = (S, pups, weg) => Math.min(wacht(S, pups).length, keur(weg, 9).length) * Math.round(Spel.PUP.prijs * (HEK.pup - 1));
  // de pups in `weg` worden verkocht. Geeft terug wat er boven op de gewone prijs komt. Een gekozen pup krijgt hekbaas: wie hem kocht
  function neemt(S, weg) {
    const l = weg.length ? wacht(S, weg) : [], k = keur(weg, l.length); l.slice(0, k.length).forEach((q, i) => { k[i].hekbaas = q.w; }); if (k.length) S.hek.pup = S.hek.pup.filter(q => !l.slice(0, k.length).includes(q)); return k.length * Math.round(Spel.PUP.prijs * (HEK.pup - 1));
  }

  /* ---------- naar de volgende dag ---------- */
  function dag(S) {
    const q = S.hek; if (!q) return []; delete q.nu; const n = []; if (q.pup) q.pup = q.pup.filter(p => { const h = S.honden.find(y => y.id === p.h); return h && (h.sekse === 'reu' || maanden(h, S.t) <= 100); });
    if (q.ui && !q.ui.oud) { const u = q.ui, h = S.honden.find(y => y.id === u.h); if (S.cor == null) u.over--; if (!h || h.pensioen) delete q.ui; else if (u.over <= 0) { delete q.ui; n.push(`${u.w.n} en ${kort(u.rn)} kom je voorlopig niet tegen. De revanche gaat niet door.`); } } return n;
  }
  return { HEK, DING, DINGEN, plaat, wie, roep, kort, les, beste, komt, tekst, antwoord, open, uiZin, veld, serie, opd, na, wacht, extra, neemt, dag };
})();
