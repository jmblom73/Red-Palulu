/* De familiestand (rapport ronde 2, punt 21). Belofte aan Jeroen: "Een lijst die het hele jaar doorloopt, met punten per ren. In december is er een winnaar."
   Wat telt mee: elke avond op de bank (js/bank.js) en elke familieren met een link (js/familieren.js) met minstens twee van de familie. De eerste drie honden krijgen 3, 2 en 1 punt, in elke ren. De vaste klanten uit de kantine zijn verzonnen en doen buiten mededinging mee.
   In december reikt de familie de wisselbeker uit, op de dag dat iedereen er is. Daarna is het jaar klaar: wat er dan nog gelopen wordt, telt voor het volgende jaar. Gebeurt het niet, dan sluit het jaar vanzelf op 31 december.
   Elk apparaat houdt zijn eigen lijst bij. Met een link (#stand=...) of een code op het scherm komen de rennen van twee apparaten bij elkaar. Elke ren heeft een nummer en telt dus maar één keer.
   Het is de echte datum van het apparaat, niet die van het spel. Alles staat los van de kennel. De namen komen alleen in de link die iemand zelf doorstuurt, verder nergens.
   Opslag: { r: [{ i: nummer (b = bank, l = link), t: minuten, n: rennen, p: [[naam, punten, gewonnen rennen]], g: [[vaste klant, punten]] }], dicht: { jaar: minuut van de uitreiking }, zelfde: { naam: andere naam van dezelfde persoon }, weg: [nummers], zien: { jaar: 1 } } */
const FamilieStand = (() => {
  const SL = 'red-palulu-familiestand-1', PUNT = [3, 2, 1], MAXREN = 1500, MAXWIE = 36, LINK = 3600, SCAN = 860, MIN = 6e4, { clamp } = Spel;
  let klok = () => Date.now(), D = null;
  const nuM = () => Math.floor(klok() / MIN), jaar = m => new Date(m * MIN).getFullYear(), sl = n => n.toLowerCase(), net = n => Familie.schoon(n);
  const som = (s, n) => { let x = 5381; for (const c of s) x = Math.imul(x, 33) ^ c.charCodeAt(0); return (x >>> 0).toString(36).slice(-n).padStart(n, '0'); }, geheel = (x, a, b) => Number.isFinite(+x) ? clamp(Math.round(+x), a, b) : a, n36 = (x, n) => clamp(Math.round(x), 0, 36 ** n - 1).toString(36).padStart(n, '0');
  const netRen = r => { if (!r || !/^[bl][0-9a-z]{6}$/.test(r.i) || !Number.isFinite(r.t)) return null; const p = (Array.isArray(r.p) ? r.p : []).map(q => [net(q?.[0]), geheel(q?.[1], 0, 35), geheel(q?.[2], 0, 35)]).filter(q => q[0]).slice(0, 6), g = (Array.isArray(r.g) ? r.g : []).map(q => [net(q?.[0]), geheel(q?.[1], 0, 35)]).filter(q => q[0]).slice(0, 6); return p.length ? { i: r.i, t: Math.floor(r.t), n: geheel(r.n, 1, 35), p, g } : null; };
  function lees() {
    if (D) return D; let q = null; try { q = JSON.parse(localStorage.getItem(SL)); } catch (e) { /* dan leeg beginnen */ } q = q && typeof q === 'object' ? q : {}; const al = new Set(), vak = (x, f) => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter(f));
    D = { r: (Array.isArray(q.r) ? q.r : []).map(netRen).filter(r => r && !al.has(r.i) && al.add(r.i)), dicht: vak(q.dicht, ([j, m]) => /^20\d\d$/.test(j) && Number.isFinite(m)), zelfde: vak(q.zelfde, ([a, b]) => a && typeof b === 'string'), weg: (Array.isArray(q.weg) ? q.weg : []).filter(x => typeof x === 'string').slice(-300), zien: vak(q.zien, ([j, x]) => /^20\d\d$/.test(j) && x) }; return D;
  }
  const bewaar = () => { lees().r.sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1)); D.r = D.r.slice(-MAXREN); try { localStorage.setItem(SL, JSON.stringify(D)); return true; } catch (e) { return false; } };
  /* haalt op wat er op dit apparaat gespeeld is. Een ren uit een link telt pas als je hem gezien hebt: anders verklapt de stand de uitslag */
  function bij() {
    lees(); const al = new Set([...D.r.map(r => r.i), ...D.weg]); let n = 0; const erin = r => { r = netRen(r); if (r && r.p.length > 1) { D.r.push(r); al.add(r.i); n++; } };
    for (const a of Familie.lees().avonden) { const i = bankNr(a.t); if (!al.has(i)) erin({ i, t: a.t / MIN, n: a.n, p: a.l.filter(q => !q[3]).map(q => [q[0], q[1], q[2]]), g: a.l.filter(q => q[3]).map(q => [q[0], q[1]]) }); }
    if (typeof FamilieRen !== 'undefined') for (const R of FamilieRen.bak()) { const i = `l${R.id}`; if (!R.t || !R.zien || al.has(i) || new Set(R.l.map(q => sl(net(q.wie)))).size < 2) continue; const p = new Map(); for (const q of R.l) { const k = sl(net(q.wie)); if (!p.has(k)) p.set(k, [q.wie, 0, 0]); } FamilieRen.stand(R).filter(q => q.t).slice(0, 3).forEach((q, j) => { if (!q.q) return; const w = p.get(sl(net(q.q.wie))); w[1] += PUNT[j]; if (!j) w[2]++; }); erin({ i, t: R.van / MIN, n: 1, p: [...p.values()] }); }
    if (n) bewaar(); return n;
  }

  /* ---------- rekenen ---------- */
  // wat na de uitreiking in december gelopen wordt, telt voor het volgende jaar
  const jaarVan = r => { const j = jaar(r.t); return lees().dicht[j] != null && r.t > D.dicht[j] ? j + 1 : j; }, nu = () => { const j = jaar(nuM()); return lees().dicht[j] != null ? j + 1 : j; }, klaar = j => j < jaar(nuM()) || lees().dicht[j] != null;
  const naamVan = n => { let x = n; for (let i = 0; i < 5; i++) { const y = lees().zelfde[sl(x)]; if (!y) break; x = y; } return x; };
  const voor = (a, b) => b.p - a.p || b.w - a.w, gelijk = (a, b) => !voor(a, b);
  function stand(j) {
    const M = new Map(), G = new Map(), rec = lees().r.filter(r => jaarVan(r) === j);
    for (const r of rec) { const er = new Set(); for (const [n, p, w] of r.p) { const x = naamVan(n), k = sl(x), q = M.get(k) || { k, p: 0, w: 0, r: 0, a: 0 }; q.n = x; q.p += p; q.w += w; if (!er.has(k)) { q.r += r.n; q.a++; er.add(k); } M.set(k, q); } for (const [n, p] of r.g) G.set(n, (G.get(n) || 0) + p); }
    const l = [...M.values()].sort((a, b) => voor(a, b) || a.n.localeCompare(b.n, 'nl')); l.forEach((q, i) => { q.plek = i && gelijk(q, l[i - 1]) ? l[i - 1].plek : i + 1; });
    return { j, l, rec, rennen: rec.reduce((s, r) => s + r.n, 0), w: l.filter(q => q.plek === 1), gast: [...G].map(([n, p]) => ({ n, p })).sort((a, b) => b.p - a.p)[0] || null };
  }
  const jaren = () => [...new Set(lees().r.map(jaarVan))].sort((a, b) => b - a);
  // in december mag de beker eruit, en daarna tot iemand hem uitreikt
  const mag = j => { const s = stand(j); return !!s.l.length && !D.zien[j] && (klaar(j) || j === jaar(nuM()) && new Date(nuM() * MIN).getMonth() === 11); }, wacht = () => jaren().filter(mag).at(-1);
  function reikUit(j) { if (!klaar(j)) lees().dicht[j] = nuM(); lees().zien[j] = 1; bewaar(); }
  const kanOpen = j => lees().dicht[j] != null && j === jaar(nuM()); function open(j) { delete lees().dicht[j]; delete D.zien[j]; bewaar(); }
  const plaatjes = () => jaren().filter(j => klaar(j) && lees().zien[j]).reverse().map(j => ({ j, naam: Familie.samen(stand(j).w.map(q => q.n)) }));
  const keer = n => { const k = sl(n); return jaren().filter(j => klaar(j) && lees().zien[j] && stand(j).w.some(q => q.k === k)).length; };
  function koppel(a, b) { b = naamVan(b); if (sl(naamVan(a)) === sl(b)) return false; lees().zelfde[sl(naamVan(a))] = b; bewaar(); return true; }
  function ontkoppel(k) { delete lees().zelfde[k]; bewaar(); }

  /* ---------- een briefje van wie er meedoet. Alles wat er staat klopt met de stand, de toon is verzonnen ---------- */
  const punten = n => `${n} ${n === 1 ? 'punt' : 'punten'}`;
  function briefje(s, dec = new Date(nuM() * MIN).getMonth() === 11) {
    const [a, b] = s.l, z = s.l.at(-1), k = [], pas = s.l.find((x, i) => s.l.slice(i + 1).some(y => y.r > x.r * 2 && x.p > y.p)); if (!a) return ''; if (!b) return '';
    if (s.w.length > 1) return `${Familie.samen(s.w.map(q => q.n))} staan precies gelijk. Ze praten nog met elkaar. Kort.`; const gat = a.p - b.p;
    if (s.gast && s.gast.p > a.p) k.push(`${s.gast.n} staat niet op de lijst en heeft ${punten(s.gast.p)}. Dat is meer dan ${a.n}. Dat heeft iedereen nu gehoord.`);
    if (gat <= 3) k.push(`${b.n} staat ${punten(gat)} achter. ${b.n} heeft de lijst nageteld. Twee keer.`, `${punten(gat).replace(/^./, c => c.toUpperCase())} verschil. ${a.n} vindt dat het nu wel klaar mag zijn.`);
    else if (gat < 10) k.push(`${b.n} heeft nog tijd genoeg, zegt ${b.n}.${dec ? ' Het is december.' : ''}`, `${a.n} staat ${punten(gat)} voor en vraagt of iemand de lijst nog gezien heeft.`);
    else k.push(`${a.n} staat ${punten(gat)} voor. ${a.n} noemt dat nipt.`, `${b.n} gaat het anders aanpakken. Dat was de vorige keer ook zo.`);
    if (pas) k.push(`${pas.n} was er maar ${pas.a === 1 ? 'één keer' : `${pas.a} keer`} bij en staat toch hoger dan sommige anderen. Dat ligt gevoelig.`);
    if (s.l.length > 2 && z.plek === s.l.length) k.push(`${z.n} doet mee voor de gezelligheid. Dat is nu ${punten(z.p)} waard.`);
    return k[parseInt(som(s.rec.map(r => r.i).join(''), 4), 36) % k.length];
  }

  /* ---------- de link en de code. 1.jaar.uitreiking ~ namen ~ dezelfde personen ~ rennen: nummer 7, minuut 4, aantal 1, wie 1, en per persoon 3 tekens ---------- */
  const naamIn = n => encodeURIComponent(n).replace(/%20/g, '_').replace(/\./g, '%2E').replace(/'/g, '%27').replace(/~/g, '%7E'), naamUit = s => net(decodeURIComponent(s.replace(/_/g, ' '))), nul = j => Math.floor(Date.UTC(j - 1, 10, 30) / MIN);
  // de nieuwste rennen gaan voor als het niet allemaal past. Geeft { c: tekst, n: hoeveel erin, van: hoeveel er zijn }
  function code(j, max = LINK) {
    const alle = lees().r.filter(r => jaarVan(r) === j).sort((a, b) => b.t - a.t), d = D.dicht[j];
    const maak = l => { const N = [], nr = n => { let i = N.findIndex(x => sl(x) === sl(n)); if (i < 0 && N.length < MAXWIE) i = N.push(n) - 1; return i; }, r = l.map(r => { const p = r.p.map(q => [nr(q[0]), q[1], q[2]]).filter(q => q[0] >= 0); return `${r.i}${n36(r.t - nul(j), 4)}${n36(r.n, 1)}${p.length}${p.map(q => q.map(x => n36(x, 1)).join('')).join('')}`; }).join(''), z = []; for (const [a, b] of Object.entries(D.zelfde)) { const i = N.findIndex(x => sl(x) === a); if (i < 0) continue; const k = nr(b); if (k >= 0) z.push(n36(i, 1) + n36(k, 1)); } const s = `1.${j}.${d != null ? n36(d - nul(j), 4) : ''}~${N.map(naamIn).join('.')}~${z.join('')}~${r}`; return `${s}~z${som(s, 3)}`; };
    let n = alle.length, c = maak(alle); while (n > 1 && c.length > max) { n = Math.max(1, Math.min(n - 1, Math.floor(n * max / c.length))); c = maak(alle.slice(0, n)); } return { c, n, van: alle.length };
  }
  function leesCode(tekst) {
    const s = String(tekst ?? '').slice(0, 9000).replace(/%7E/gi, '~'), m = /stand=([0-9A-Za-z.~_%-]{6,8000}?)~z([0-9a-z]{3})(?![0-9a-z])/.exec(s); if (!m) return { fout: /stand=[2-9]\./.test(s) ? 'nieuw' : /stand=/.test(s) ? 'half' : 'geen' }; if (/^[2-9]\./.test(m[1])) return { fout: 'nieuw' }; if (som(m[1], 3) !== m[2]) return { fout: 'half' };
    try {
      const [kop, namen, z, r] = m[1].split('~'), [v, j, d] = kop.split('.'); if (v !== '1') return { fout: 'nieuw' }; const J = +j, N = namen.split('.').map(naamUit), g = c => parseInt(c, 36), R = []; if (!(J > 2025 && J < 2100)) return { fout: 'half' };
      for (let i = 0; i < r.length;) { const k = +r[i + 12], e = i + 13 + k * 3; if (!(k > 0 && k < 7) || e > r.length) return { fout: 'half' }; const p = []; for (let q = i + 13; q < e; q += 3) p.push([N[g(r[q])], g(r[q + 1]), g(r[q + 2])]); const x = netRen({ i: r.slice(i, i + 7), t: g(r.slice(i + 7, i + 11)) + nul(J), n: g(r[i + 11]), p }); if (x) R.push(x); i = e; }
      const Z = []; for (let i = 0; i + 1 < z.length; i += 2) { const a = N[g(z[i])], b = N[g(z[i + 1])]; if (a && b && sl(a) !== sl(b)) Z.push([a, b]); } return R.length ? { j: J, d: d ? g(d) + nul(J) : null, r: R, z: Z } : { fout: 'half' };
    } catch (e) { return { fout: 'half' }; }
  }
  // wat zou er nieuw zijn? En daarna: erbij zetten. Dezelfde ren van twee apparaten telt één keer, met de vroegste datum
  const nieuw = B => { const al = new Set([...lees().r.map(r => r.i), ...D.weg]); return B.r.filter(r => !al.has(r.i)); };
  function voeg(B) {
    const l = nieuw(B); for (const r of B.r) { const q = lees().r.find(x => x.i === r.i); if (q) q.t = Math.min(q.t, r.t); } D.r.push(...l); if (B.d != null) D.dicht[B.j] = Math.min(D.dicht[B.j] ?? Infinity, B.d); for (const [a, b] of B.z) if (!(sl(a) in D.zelfde) && sl(naamVan(b)) !== sl(a)) D.zelfde[sl(a)] = b; bewaar(); return l.length;
  }
  function haalWeg(i) { lees().r = D.r.filter(r => r.i !== i); D.weg.push(i); bewaar(); }
  const bericht = j => { const s = stand(j), [a, b] = s.l, w = Familie.samen(s.w.map(q => q.n)), uit = klaar(j); return `Red Palulu, familiestand ${j}\n${uit ? `De wisselbeker is voor ${w}!` : s.w.length > 1 ? `${w} staan samen voor met ${punten(a.p)}.` : `${a.n} staat voor met ${punten(a.p)}${b ? `, dan ${b.n} met ${b.p}` : ''}.`} Open de link, dan staan al onze rennen bij elkaar:\n${WeekRen.SITE}#stand=${code(j).c}`; };
  // de regel onder een ren of een avond die net klaar is. Leeg als hij niet meetelt
  const bankNr = t => `b${n36(t % 36 ** 6, 6)}`;
  function regel(i) { bij(); const r = lees().r.find(x => x.i === i); if (!r) return ''; const s = stand(jaarVan(r)), a = s.l[0]; return `Familiestand ${s.j}: ${s.w.length > 1 ? `${Familie.samen(s.w.map(q => q.n))} staan samen voor` : `${a.n} staat voor`} met ${punten(a.p)}.`; }

  /* ---------- het scherm ---------- */
  const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'], PLEK = ['', 'De winnaar', 'De tweede plaats', 'De derde plaats'], BEKER = { vorm: 'terrine', stof: 'goud', lint: 'nl', naam: 'De wisselbeker', tekst: 'Van de familie' };
  const FOUT = { geen: 'Hier zit geen familiestand in. Kopieer het hele berichtje, met de link erbij.', half: 'De link is niet compleet. Kopieer het hele berichtje nog een keer.', nieuw: 'Deze link komt uit een nieuwere versie van het spel. Laad het spel opnieuw.' };
  const TOESPRAAK = ['{n} wil iets zeggen. Ga er even bij zitten.', '{n} krijgt de wisselbeker mee naar huis. Afstoffen hoort erbij.', '{n} wist het al in maart. Zegt {n} nu.', 'Volgend jaar doet {n} weer mee. Dat is geen vraag.'];
  function maak(o) {
    const { esc, $ } = o, TV = () => o.TV(); let blad = '', J = 0, B = null, zeg = '', zeker = '', foto = ['', ''], stap = 0, groepen = [], kies = '', tik = 0;
    const datum = m => { const d = new Date(m * MIN); return `${d.getDate()} ${MND[d.getMonth()]}`; }, soort = r => r.i[0] === 'b' ? `Op de bank, ${r.n} ${r.n > 1 ? 'rennen' : 'ren'}` : 'Familieren met een link', melding = () => { const z = zeg; zeg = ''; return z ? `<p class="frzeg" role="status">${esc(z)}</p>` : ''; };
    const beker = () => { const ed = plaatjes(), k = JSON.stringify(ed); if (foto[0] !== k || !foto[1]) foto = [k, o.bekerfoto({ ...BEKER, ed })]; return foto[1]; }, toon = () => o.ververs(), wijs = () => { if (TV()) ($('fs-go') || $('boek').querySelector('.blad button:not([disabled])'))?.focus({ preventScroll: true }); }, boven = () => { toon(); o.naarBoven(); wijs(); };
    const rijen = (s, max = 99) => { const m = Math.max(1, s.l[0]?.p); return `<ol class="fslijst">${s.l.slice(0, max).map(q => `<li><em>${q.plek}</em><span><b>${esc(q.n)}</b><i style="--b:${(q.p / m * 100).toFixed(1)}%"></i>${max > 20 ? `<small>${q.w ? `${q.w} keer gewonnen, ` : ''}${q.r} ${q.r > 1 ? 'rennen' : 'ren'}</small>` : ''}</span><strong>${q.p}</strong></li>`).join('')}</ol>`; };
    const koelkast = (s, kop, max, onder = '') => `<div class="fskoel"><div class="fsblad"><h2>${kop}</h2>${rijen(s, max)}</div>${onder}</div>`;
    const deelknop = () => TV() ? '' : `<button data-doe="fsstuur" id="fs-b-stuur">${o.kanDelen() ? 'Stuur de stand door' : 'Kopieer de stand'}</button>`;

    // het stukje op het beginblad Met de familie
    function vak() {
      bij(); const w = wacht(), j = w || nu(), s = stand(j), ed = plaatjes().at(-1); if (!s.l.length) return `<section class="vrij"><h2>De familiestand ${j}</h2><p>Elke ren geeft 3, 2 en 1 punt. In december krijgt de winnaar de wisselbeker. Speel met minstens twee van de familie, dan hangt de lijst op de koelkast.${ed ? ` In ${ed.j} won ${esc(ed.naam)}.` : ''}</p>${ed || !TV() ? `<div class="rij"><button data-doe="famstand" id="fam-stand">${ed ? 'Naar de vorige stand' : 'Berichtje met een stand gekregen?'}</button></div>` : ''}</section>`;
      return `<section class="vrij fshub">${koelkast(s, `Familiestand ${j}`, 6)}<div class="rij"><button data-doe="${w ? 'fsuitreiken' : 'famstand'}"${w ? ` data-w="${j}"` : ''} id="fam-stand">${w ? `De wisselbeker van ${j} uitreiken` : 'De hele stand'}</button>${w ? '<button data-doe="famstand">De hele stand</button>' : ''}</div></section>`;
    }
    function scherm() {
      if (blad === 'erbij') return erbij(); if (blad === 'scan') return scan(); bij(); const js = jaren(); if (!J || !js.includes(J)) J = wacht() || (js.includes(nu()) ? nu() : js[0] || nu()); const s = stand(J), kan = mag(J), over = klaar(J), ed = plaatjes(), dec = J === jaar(nuM()) && !over;
      const plak = TV() ? '' : `<div class="weekplak"><label for="fs-plak">Berichtje gekregen? Tik op de link, of plak het hier</label><div><input id="fs-plak" type="text" maxlength="9000" autocomplete="off" placeholder="Red Palulu, familiestand..."><button data-doe="fsplak">Openen</button></div></div>`;
      if (!s.l.length) return o.boek(`<h1>De familiestand ${J}</h1>${melding()}<p>Er is nog niet gelopen. Elke ren geeft 3, 2 en 1 punt, op de bank en met een link. Een ren telt mee als er minstens twee van de familie meedoen.</p><section class="vrij">${plak}</section>`, '', false);
      const uitleg = over ? `${esc(Familie.samen(s.w.map(q => q.n)))} ${s.w.length > 1 ? 'wonnen' : 'won'} de stand van ${J}.` : kan ? `Het is december. Is iedereen er? Dan mag de beker eruit.` : `Nog tot december. Dan krijgt wie bovenaan staat de wisselbeker.`, b = over ? '' : briefje(s), andere = s.l.length > 1, knoppen = `<div class="rij">${deelknop()}<button data-doe="fsscan" id="fs-b-scan">${TV() ? 'Naar je telefoon' : 'Code om te scannen'}</button></div>`;
      o.boek(`<h1>De familiestand</h1>${js.length > 1 ? `<div class="rij fsjaren" role="group" aria-label="Jaar">${js.map(j => `<button data-doe="fsjaar" data-w="${j}" id="fs-j${j}" aria-pressed="${j === J}">${j}</button>`).join('')}</div>` : ''}${melding()}<p>${uitleg}</p>
      ${TV() ? knoppen : ''}${koelkast(s, `Stand ${J}`, 99, b ? `<p class="fsbrief">${esc(b)}</p>` : '')}
      <p class="klein" id="fs-hoe" role="status">${s.rennen} ${s.rennen > 1 ? 'rennen' : 'ren'} tot nu toe. ${TV() ? 'De televisie weet alleen wat er hier gespeeld is. Op een telefoon komt alles bij elkaar.' : 'Elk apparaat houdt zijn eigen rennen bij. Stuur de stand door, dan komen ze bij elkaar.'}</p>
      ${TV() ? '' : `<section>${knoppen}</section>`}
      <section class="vrij fsbeker"><img src="${beker()}" width="250" height="320" alt="De wisselbeker, een vergulde soepterrine"><div><h2>De wisselbeker</h2><p>Een echte beker was te duur. Deze soepterrine was er al, en er past meer in.</p>${ed.length ? `<ul class="fsplaat">${[...ed].reverse().map(q => `<li><b>${q.j}</b> ${esc(q.naam)}</li>`).join('')}</ul>` : '<p>Er staat nog geen naam op. Dat komt in december.</p>'}</div></section>
      ${o.vouw('fs-ren', 'Alle rennen', `${s.rec.length}`, `<ul class="fsren">${[...s.rec].reverse().map(r => `<li><span>${datum(r.t)}</span><div><b>${soort(r)}</b><small>${r.p.slice().sort((a, b) => b[1] - a[1]).map(q => `${esc(naamVan(q[0]))} ${q[1]}`).join(', ')}</small></div><button data-doe="fsweg" data-w="${r.i}" id="fs-w-${r.i}" aria-label="Haal deze ren van de lijst">${zeker === r.i ? 'Zeker?' : 'Weg'}</button></li>`).join('')}</ul>`)}
      ${andere || Object.keys(lees().zelfde).length ? o.vouw('fs-zelf', 'Staat iemand er twee keer op?', '', `<p>${kies ? `Wie is ${esc(kies)} nog meer?` : 'Heet iemand op een ander toestel anders? Kies eerst de naam die weg mag.'}</p><div class="rij">${s.l.filter(q => q.n !== kies).map((q, i) => `<button data-doe="fszelf" data-w="${esc(q.n)}" id="fs-z${i}">${esc(q.n)}</button>`).join('')}${kies ? '<button data-doe="fszelf" data-w="">Toch niet</button>' : ''}</div>${Object.entries(lees().zelfde).map(([a, x]) => `<div class="rij fslos"><span>${esc(a)} is ${esc(naamVan(x))}</span><button data-doe="fslos" data-w="${esc(a)}">Haal uit elkaar</button></div>`).join('')}`) : ''}
      ${plak ? `<section class="vrij">${plak}</section>` : ''}
      ${kanOpen(J) ? `<section><div class="rij"><button data-doe="fsopen">${J} toch weer open</button></div></section>` : ''}`, kan ? `<button class="groot" data-doe="fsuitreiken" data-w="${J}" id="fs-go">De wisselbeker uitreiken</button>` : '', false);
    }
    // een berichtje van een ander toestel: eerst laten zien wat erin zit
    function erbij() {
      const n = nieuw(B), N = [...new Map(B.r.flatMap(r => r.p.map(q => [sl(naamVan(q[0])), naamVan(q[0])]))).values()], ken = new Set(stand(B.j).l.map(q => q.k)), vers = N.filter(x => !ken.has(sl(x)));
      o.boek(`<h1>De familiestand ${B.j}</h1><p>In dit berichtje ${B.r.length > 1 ? `zitten ${B.r.length} avonden en rennen` : 'zit één avond of ren'} van ${esc(Familie.samen(N))}.</p><div class="frzeg">${n.length ? `${n.length} ${n.length > 1 ? 'zijn' : 'is'} nieuw voor jouw lijst.${ken.size && vers.length ? ` Nieuw op de lijst: ${esc(Familie.samen(vers))}.` : ''}` : 'Je had ze allemaal al.'}${B.d != null && lees().dicht[B.j] == null ? ' De wisselbeker is al uitgereikt.' : ''}</div><section><div class="rij"><button data-doe="fsniet">Niet doen</button></div></section>`, `<button class="groot" data-doe="fserbij" id="fs-go">${n.length ? 'Zet ze bij onze stand' : 'Naar de stand'}</button>`, false);
    }
    function scan() { const c = code(J, SCAN), heel = c.n === c.van; o.boek(`<div class="fsscan"><div><h1>Scan de code</h1><p>Richt de camera van een telefoon op de code en tik op de link. Dan staat de stand van ${J} ook daar.${heel ? '' : ` Hier passen de laatste ${c.n} van de ${c.van} in.`}</p></div>${QR.svg(`${WeekRen.SITE}#stand=${c.c}`, 'Code met de familiestand')}</div>`, '', false); }

    /* ---------- de uitreiking: van de derde plaats naar de winnaar, op het tempo van wie er zit ---------- */
    function begin(j) { clearTimeout(tik); J = j; const s = stand(j); groepen = []; for (const q of s.l) { if (q.plek > 3) break; const g = groepen.at(-1); if (g && g[0].plek === q.plek) g.push(q); else groepen.push([q]); } groepen.reverse(); stap = -1; uitreik(); }
    const mensjes = (g, blij) => `<div class="zbpodium"><div>${g.slice(0, 6).map(q => `<span class="zits">${Bank.mens(Bank.hoofd(q.n, stand(J).l.findIndex(x => x.k === q.k)), blij)}<b>${esc(q.n)}</b></span>`).join('')}</div></div>`;
    function uitreik() {
      const u = $('uitslag'), laatst = stap >= groepen.length - 1, g = groepen[stap], volg = groepen[stap + 1], knop = volg ? volg[0].plek === 1 ? volg.length > 1 ? 'En de winnaars' : 'En de winnaar' : PLEK[volg[0].plek] : ''; let in_ = '';
      if (stap < 0) in_ = `<h2>De wisselbeker van ${J}</h2><div class="fspak"><img src="${beker()}" width="250" height="320" alt="De wisselbeker, een vergulde soepterrine"></div><p>Iedereen zit, iedereen heeft wat te drinken.${klaar(J) ? '' : ` Hierna is ${J} klaar. Wat jullie daarna nog lopen, telt voor ${J + 1}.`}</p>`;
      else if (!laatst) in_ = `<h2>${PLEK[g[0].plek]}</h2>${mensjes(g, 1)}<p><b>${esc(Familie.samen(g.map(q => q.n)))}</b> met ${punten(g[0].p)}${g[0].w ? ` en ${g[0].w} gewonnen ${g[0].w > 1 ? 'rennen' : 'ren'}` : ''}.</p><p>${g[0].plek === 3 ? stand(J).l.length > 3 ? 'Applaus. Ook van wie vierde werd.' : 'Applaus. Er deden er drie mee.' : groepen.at(-1)[0].p > g[0].p ? `Dat is ${punten(groepen.at(-1)[0].p - g[0].p)} te weinig.` : 'Net zoveel punten als de winnaar. Alleen minder gewonnen rennen.'}</p>`;
      else { const s = stand(J), n = Familie.samen(g.map(q => q.n)), x = g.length > 1 ? 'Precies gelijk, tot en met de gewonnen rennen. De terrine staat een half jaar hier en een half jaar daar. Over het deksel is nog overleg.' : TOESPRAAK[J % TOESPRAAK.length].replaceAll('{n}', n), k = g.length === 1 ? keer(n) : 0; in_ = `<h2>${esc(n)} ${g.length > 1 ? 'winnen' : 'wint'} de wisselbeker van ${J}!</h2><div class="zbpodium">${beker() ? `<img src="${beker()}" width="250" height="320" alt="De wisselbeker met op de voet ${J} ${esc(n)}">` : ''}<div>${mensjes(g, 1).replace(/^<div class="zbpodium"><div>|<\/div><\/div>$/g, '')}</div></div><p>${esc(x)}${k > 1 ? ` Dit is al de ${k}e keer.` : ''}</p>${s.gast && s.gast.p > g[0].p ? `<p>${esc(s.gast.n)} had ${punten(s.gast.p)}, buiten mededinging. Dat is meer. We laten het hierbij.</p>` : ''}<ol class="fsuit">${s.l.map(q => `<li><em>${q.plek}</em><b>${esc(q.n)}</b><strong>${q.p}</strong></li>`).join('')}</ol><p class="klein" id="fs-hoe" role="status"></p>`; }
      u.innerHTML = `<div class="zbeind fsuitr"><div class="in">${in_}<div class="rij uit">${laatst && stap >= 0 ? `<button class="groot" data-doe="fsklaar" data-terug>Klaar</button>${deelknop()}` : `<button class="groot" data-doe="fsvolg">${knop}</button><button data-doe="fsstop" data-terug>Nog niet</button>`}</div></div></div>`;
      u.hidden = false; $('hud').hidden = true; u.querySelector('.groot').focus({ preventScroll: true }); u.scrollTop = 0; if (stap >= 0) o.juich?.(laatst ? 0 : 1);
    }
    async function stuur() {
      const t = bericht(J), hoe = x => { for (const p of document.querySelectorAll('#fs-hoe')) p.textContent = x; }; if (o.kanDelen()) try { await navigator.share({ text: t }); return hoe('Verstuurd. Wie de link opent, heeft dezelfde stand.'); } catch (e) { if (e.name === 'AbortError') return; /* anders kopiëren */ }
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.className = 'frtekst'; a.rows = 4; a.setAttribute('aria-label', 'Het berichtje'); document.querySelectorAll('.frtekst').forEach(x => x.remove()); [...document.querySelectorAll('#fs-hoe')].at(-1)?.after(a); a.focus(); a.select(); try { ok = document.execCommand('copy'); } catch (f) { /* dan met de hand */ } if (ok) a.remove(); } hoe(ok ? 'Gekopieerd. Plak het in een berichtje aan je familie.' : 'Kopieer de tekst hieronder en plak hem in een berichtje.');
    }
    const weg = () => o.naarStand('', J);
    const ik = {
      vak, scherm, in(j) { J = +j || 0; blad = 'stand'; kies = zeker = ''; }, krijg(tekst) { bij(); const q = leesCode(tekst); if (q.fout) { blad = 'stand'; zeg = FOUT[q.fout]; } else { B = q; blad = 'erbij'; } }, stil() { clearTimeout(tik); }, get blad() { return blad; },
      terug() { if (blad === 'scan' || blad === 'erbij') { blad = 'stand'; boven(); return true; } return false; }, wijs, get vol() { return blad === 'scan'; },
      DOE: {
        fsjaar(w) { J = +w; kies = zeker = ''; toon(); }, fsscan() { blad = 'scan'; boven(); }, fsstuur: stuur, fsplak() { const t = $('fs-plak').value; if (!t.trim()) return $('fs-plak').focus(); ik.krijg(t); boven(); }, fsniet() { B = null; blad = 'stand'; boven(); },
        fserbij() { const n = voeg(B); J = B.j; B = null; blad = 'stand'; zeg = n ? `${n} erbij. Dit is nu de stand.` : ''; boven(); }, fsweg(w) { if (zeker !== w) { zeker = w; toon(); return; } zeker = ''; haalWeg(w); zeg = 'Die is van de lijst.'; toon(); },
        fszelf(w) { if (!w || !kies) { kies = w; toon(); return; } const a = kies; kies = ''; zeg = koppel(a, w) ? `${a} heet nu ${naamVan(w)}. De punten zijn opgeteld.` : ''; boven(); }, fslos(w) { ontkoppel(w); toon(); }, fsopen() { open(J); zeg = `${J} loopt weer door.`; boven(); },
        fsuitreiken(w) { begin(+w); }, fsvolg() { stap++; if (stap >= groepen.length - 1) reikUit(J); uitreik(); }, fsstop: weg, fsklaar: weg
      }
    };
    return ik;
  }
  return { PUNT, lees, bij, stand, jaren, nu, klaar, mag, wacht, reikUit, kanOpen, open, plaatjes, keer, koppel, ontkoppel, naamVan, briefje, code, leesCode, nieuw, voeg, haalWeg, bericht, regel, bankNr, jaarVan, maak, wis() { D = null; try { localStorage.removeItem(SL); } catch (e) { /* dan niet */ } }, _: { klok(f) { klok = f || (() => Date.now()); }, vers() { D = null; } } };
})();
if (typeof module !== 'undefined') module.exports = FamilieStand;
