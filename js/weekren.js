/* De ren van de week (Jeroen koos dit uit een lijst, 30-12-2026): elke week voor iedereen dezelfde baan, honden en hetzelfde weer, en je tijd delen als berichtje.
   Zonder server: het weeknummer is het zaad van de hele ren. Ook het lot ligt vast (Spel.metLot, Koers.zetKlokVast), dus dezelfde knoppen op dezelfde momenten geven overal dezelfde tijd. Het verschil maakt de speler.
   Los van de eigen kennel, en zolang dit scherm open is ook los van aangepaste banen en cijfers (`gewoon`).
   In het berichtje staat een link met de week, de tijd, wat de speler wanneer deed en de naam die hij zelf koos. Het spel van de ander loopt die ren na en ziet zo of de tijd klopt. Verder gaat er niets mee.
   Een week heet hier '2026-53': jaar en weeknummer, van maandag tot en met zondag in Nederlandse tijd. */
const WeekRen = (() => {
  const SL = 'red-palulu-week-1', DAG = 864e5, EERSTE = 2973, SITE = 'https://jmblom73.github.io/Red-Palulu/', MAXFAM = 20, MAXWEKEN = 60, ADEMOP = .28, T = Date.UTC(1989, 5, 18);
  const WEER = { droog: ['Droog', null], nat: ['Natte baan', [0, .4]], miezer: ['Miezer', [.3, .35]], regen: ['Regen', [.6, .7]], stort: ['Stortbui', [.95, 1]] }, UUR = { ochtend: ['ochtend', 0], middag: ['middag', 7], avond: ['late middag', 15] }, TIJD = { lente: ['voorjaar', Date.UTC(1989, 3, 9)], zomer: ['zomer', T], herfst: ['najaar', Date.UTC(1989, 9, 15)] };
  /* ---------- weken: nr = het aantal weken sinds maandag 5 januari 1970 ---------- */
  const vandaag = () => { try { const [j, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number); if (j) return Date.UTC(j, m - 1, d); } catch (e) { /* dan de klok van dit apparaat */ } const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const nrVan = t => Math.floor((t / DAG - 4) / 7), maandag = nr => (nr * 7 + 4) * DAG, nu = () => nrVan(vandaag());
  const naam = nr => { const j = new Date(maandag(nr) + 3 * DAG).getUTCFullYear(); return `${j}-${nr - nrVan(Date.UTC(j, 0, 4)) + 1}`; }, week = nr => +naam(nr).split('-')[1];
  const vanNaam = s => { const m = /^(\d{4})-(\d{1,2})$/.exec(s); if (!m) return null; const nr = nrVan(Date.UTC(+m[1], 0, 4)) + +m[2] - 1; return naam(nr) === `${m[1]}-${+m[2]}` ? nr : null; }, mag = nr => Number.isInteger(nr) && nr >= EERSTE && nr <= nu();
  /* ---------- de ren die bij een week hoort ---------- */
  const schud = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const volgorde = blok => Spel.metLot(`weekbaan|${blok}`, () => schud(Object.keys(Spel.BANEN).sort())); // elke baan komt langs voordat er een tweede keer is
  function baanVan(nr) { const n = Object.keys(Spel.BANEN).length, blok = Math.floor((nr - EERSTE) / n), l = volgorde(blok), i = (nr - EERSTE) % n; if (blok > 0) { const was = volgorde(blok - 1).at(-1); if (l[0] === was) [l[0], l[1]] = [l[1], l[0]]; } return l[i]; }
  const fit = (h, id) => { h.id = id; for (const k of ['inl', 'inzet', 'drachtig', 'pupM', 'geheim', 'vuil', 'rust', 'schors', 'tijd', 'elo']) delete h[k]; return Object.assign(h, { opniv: 1, moe: 0, blessure: 0, vorm: 90, warm: 'rustig', uitslagen: [], kg: Spel.ideaal(h), lc: { t0: T + 1e12, c: 214 } }); };
  const cache = new Map();
  function maak(nr) {
    if (cache.has(nr)) return cache.get(nr); const zaad = `weekren|${nr}`, W = Spel.metLot(zaad, () => {
      const R = Math.random, kies = Spel.kies, id = baanVan(nr), b = Spel.BANEN[id], grey = (nr - EERSTE) % 6 === 4, lang = !b.thuis && (grey || R() < .2), afstand = lang ? Spel.lang(b) : Spel.kort(b);
      const w = R() < .5 ? 'droog' : kies(['nat', 'miezer', 'regen', 'stort']), uur = kies(Object.keys(UUR)), tijd = kies(Object.keys(TIJD)), l = []; let mij;
      if (grey) { const s = { greys: null, riv: {}, honden: [], t: T, markt: null }; const g = schud(Spel.greys(s).filter(h => !h.turbo)).slice(0, 6); if (R() < .4) g[5] = Spel.paapie(); g.forEach((h, i) => l.push(fit(h, `week${nr}-${i}`))); mij = l[0]; }
      else {
        const lotje = (nr - EERSTE) % 3 === 0, bezet = new Set(), op = h => { bezet.add(h.naam); return Spel.opNiveau(h, 1989, T, 1); }, bekend = schud([[Spel.rivale, .35], [Spel.esmee, .35], [Spel.madsHond, .35]]).filter(q => R() < q[1]).map(q => op(q[0]())), L = op(Spel.nieuw('x').honden[0]);
        if (!lotje) { if (R() < .4) bekend.push(L); mij = Spel.rivaal(R() < .5 ? 'teef' : 'reu', 'A', T, bezet); mij.gen.stoor = [0, 0]; } else mij = L; l.push(mij, ...bekend); while (l.length < 6) l.push(Spel.rivaal(R() < .5 ? 'teef' : 'reu', 'A', T, bezet)); l.forEach((h, i) => fit(h, `week${nr}-${i}`));
      }
      schud(l); return { nr, naam: naam(nr), week: week(nr), baan: id, afstand, ras: grey ? 'greyhound' : 'whippet', w, uur, tijd, honden: l, mij: l.indexOf(mij), hok: Spel.lotHok(l.length), weer: { ...(WEER[w][1] ? { valt: WEER[w][1][0], nat: WEER[w][1][1], soort: w, z: zaad } : Spel.DROOG), u: UUR[uur][1], dag: TIJD[tijd][1] } };
    }); W.zaad = zaad;
    // de hond van de speler krijgt genoeg adem voor een hele boost. Anders raakt hij daarna buiten adem, en dan is niets doen bijna altijd de snelste ren (gemeten op 30-12-2026)
    W.adem = 1; { const K = koers(W, []), d = K.d[W.mij]; while (!d.f && !K.over) K.stap(); W.adem = Math.min(1, Math.max(0, 1 - (d.e - ADEMOP - Spel.BOOST.hijg * d.boostDuur))); } cache.set(nr, W); return W;
  }
  function koers(W, speel) { return Spel.metLot(`${W.zaad}|hok`, () => { const veld = Object.assign(structuredClone(W.honden), { hok: [...W.hok] }), K = new Spel.Koers(veld, Spel.BANEN[W.baan], W.afstand, T, { weer: { ...W.weer }, ras: W.ras, veilig: true, samen: 1, hand: h => h === veld[W.mij] }); K.dag = T; K.d[W.mij].e += W.adem; return K.zetKlokVast(W.zaad, W.mij, speel); }); }
  // hoe een gelopen ren voor de speler afliep: tijd in honderdsten, 0 = telt niet
  const uitslag = (W, K) => { while (!K.over) K.stap(); const o = K.uitslag(), d = K.d[W.mij], ok = d.f && !d.val && !d.storen; return { t: ok ? Math.round(d.f * 100) : 0, p: o.indexOf(d) + 1, inv: K.klokVast.inv }; };
  const reken = (W, inv) => uitslag(W, koers(W, inv)), merken = new Map();
  // een merkteken van de ren zoals dit spel hem loopt, zonder knoppen. Is het spel bijgewerkt en loopt de ren daardoor anders, dan is het merk anders en zijn tijden niet te vergelijken
  const merk = W => { if (!merken.has(W.nr)) { const K = koers(W, []); while (!K.over) K.stap(); let x = 5381; /* boost en cruise tellen mee: werken die anders, dan geven dezelfde knoppen een andere tijd */ for (const c of JSON.stringify([Spel.BOOST, Spel.CRUISE]) + K.d.map(d => `${d.naam}${Math.round((d.f || 0) * 100)}`).join('|')) x = Math.imul(x, 33) ^ c.charCodeAt(0); merken.set(W.nr, (x >>> 0).toString(36).slice(-4).padStart(4, '0')); } return merken.get(W.nr); };
  /* ---------- de code in de link: week.tijd.knoppen.naam.merk. Het merk staat achteraan, want een chat-app laat een punt aan het eind van een link weg ---------- */
  // elke knop is een letter met daarachter het aantal stappen sinds de vorige, in 36 tekens waar die letters niet bij zitten
  const CIJFER = '0123456789acdefghijklmnopqstuvwxyzGH', KNOP = { B: 'B', b: 'b', M: 'l', L: 'L', r: 'r', R: 'R' }, LETTER = { ...Object.fromEntries(Object.entries(KNOP).map(([a, k]) => [k, a])) };
  const pakIn = inv => { let v = 0; return inv.map(([n, k]) => { let d = n - v, s = ''; v = n; do { s = CIJFER[d % 36] + s; d = Math.floor(d / 36); } while (d); return LETTER[k] + s; }).join(''); };
  const pakUit = s => { const l = []; let v = 0; if (!/^([BbMLrR][0-9ac-qs-zGH]{1,3})*$/.test(s)) return null; for (const [, k, x] of s.matchAll(/([BbMLrR])([^BbMLrR]+)/g)) { let n = 0; for (const c of x) { const q = CIJFER.indexOf(c); if (q < 0) return null; n = n * 36 + q; } v += n; if (v > 6000) return null; l.push([v, KNOP[k]]); } return l.length <= 90 ? l : null; };
  const schoon = n => String(n ?? '').normalize('NFC').replace(/[^\p{L}\p{N} .'-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  const code = (W, r, wie) => `${W.naam}.${r.t}.${pakIn(r.inv)}.${encodeURIComponent(schoon(wie)).replace(/\./g, '%2E').replace(/'/g, '%27')}.${merk(W)}`;
  function lees(tekst) { const m = /week=(\d{4}-\d{1,2})\.(\d{3,5})\.([0-9A-Za-z]{0,400})\.([^\s&#.]{0,200})\.([0-9a-z]{4})(?![0-9a-z])/.exec(String(tekst ?? '').slice(0, 5000)); if (!m) return null; const nr = vanNaam(m[1]), inv = pakUit(m[3]); let wie = ''; try { wie = schoon(decodeURIComponent(m[4])); } catch (e) { return null; } return nr == null || !inv ? null : { nr, t: +m[2], merk: m[5], inv, wie: wie || 'Onbekend' }; }
  const kom = t => (t / 100).toFixed(2).replace('.', ','), datum = nr => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(new Date(maandag(nr) + 6 * DAG)), weerTekst = W => `${WEER[W.w][0].toLowerCase()}, ${UUR[W.uur][0]} in het ${TIJD[W.tijd][0]}`.replace('het zomer', 'de zomer');
  const bericht = (W, r, wie) => { const n = schoon(wie), b = Spel.BANEN[W.baan]; return `Red Palulu, ren van de week ${W.week}\n${b.n}, ${W.afstand} meter, ${WEER[W.w][0].toLowerCase()}\n${n ? `${n} liep` : 'Ik liep'} ${kom(r.t)} met ${W.honden[W.mij].naam} (${r.p}e). Kun jij sneller?\n${SITE}#week=${code(W, r, n)}`; };
  /* ---------- bewaren op dit apparaat: { naam, w: { '2026-53': { m: merk, n: pogingen, best, fam: [{ wie, t, inv }] } } } ---------- */
  let B = null; const getal = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, isInv = l => Array.isArray(l) && l.length <= 90 && l.every(q => Array.isArray(q) && getal(q[0], 0, 6000) && /^[BblLrR]$/.test(q[1])), isTijd = q => q && getal(q.t, 100, 99999) && isInv(q.inv);
  const bak = () => { if (B) return B; let q = {}; try { q = JSON.parse(localStorage.getItem(SL)) || {}; } catch (e) { /* dan leeg */ } B = { naam: schoon(q.naam), w: {} }; for (const k of Object.keys(q.w || {})) { const x = q.w[k]; if (vanNaam(k) == null || !x || typeof x.m !== 'string') continue; B.w[k] = { m: x.m, n: getal(x.n, 0, 1e6) ? x.n : 0, best: isTijd(x.best) ? { t: x.best.t, p: getal(x.best.p, 1, 6) ? x.best.p : 6, inv: x.best.inv } : null, fam: (Array.isArray(x.fam) ? x.fam : []).filter(isTijd).slice(0, MAXFAM).map(f => ({ wie: schoon(f.wie) || 'Onbekend', t: f.t, inv: f.inv })) }; } return B; };
  const bewaar = () => { const k = Object.keys(bak().w).sort((a, b) => vanNaam(a) - vanNaam(b)); while (k.length > MAXWEKEN) delete B.w[k.shift()]; try { localStorage.setItem(SL, JSON.stringify(B)); return true; } catch (e) { return false; } };
  // de stand van een week. Loopt de ren na een nieuwe versie van het spel anders, dan begint die week opnieuw (`oud` = er stond al iets)
  function stand(W) { const w = bak().w, x = w[W.naam], m = merk(W); if (x && x.m === m) return x; return w[W.naam] = { m, n: 0, best: null, fam: [], ...(x && (x.best || x.fam.length) ? { oud: 1 } : {}) }; }
  const lijst = W => { const x = stand(W); return [...(x.best ? [{ ...x.best, mij: 1, wie: bak().naam || 'Jij' }] : []), ...x.fam].sort((a, b) => a.t - b.t); };
  function gelopen(W, K) { const r = uitslag(W, K), x = stand(W), was = x.best?.t || 0; x.n++; const beter = r.t > 0 && (!was || r.t < was); if (beter) x.best = { t: r.t, p: r.p, inv: r.inv }; bewaar(); return { ...r, was, beter }; }
  // een tijd van een ander: eerst nalopen, dan pas in de stand. Geeft { hoe, W, q }
  function erbij(tekst) {
    const q = lees(tekst); if (!q) return { hoe: 'niets' }; if (q.nr > nu()) return { hoe: 'later' }; if (!mag(q.nr)) return { hoe: 'niets' }; const W = maak(q.nr); if (q.merk !== merk(W)) return { hoe: 'versie', W, q }; const r = reken(W, q.inv); if (r.t !== q.t) return { hoe: 'mis', W, q };
    const x = stand(W), zelfde = JSON.stringify(q.inv); if (x.best && x.best.t === q.t && JSON.stringify(x.best.inv) === zelfde && q.wie === (bak().naam || 'Onbekend')) return { hoe: 'zelf', W, q }; const f = x.fam.find(f => f.wie === q.wie); if (f) { if (f.t <= q.t) return { hoe: 'al', W, q: { ...q, t: f.t } }; Object.assign(f, { t: q.t, inv: q.inv }); } else { if (x.fam.length >= MAXFAM) { x.fam.sort((a, b) => a.t - b.t); x.fam.pop(); } x.fam.push({ wie: q.wie, t: q.t, inv: q.inv }); } bewaar(); return { hoe: 'ja', W, q };
  }
  // zonder eigen banen en cijfers. Geeft waar als het 3D-beeld van de baan opnieuw moet
  let aan = false; const gewoon = x => { if (aan === !!x) return false; aan = !!x; CijferWerk.gewoon(aan); return BanenWerk.gewoon(aan); };
  return { wis() { B = null; try { localStorage.removeItem(SL); } catch (e) { /* dan niet */ } }, WEER, UUR, TIJD, SITE, EERSTE, nu, naam, vanNaam, mag, maak, koers, reken, uitslag, merk, code, lees, pakIn, pakUit, bericht, schoon, kom, datum, weerTekst, stand, lijst, gelopen, erbij, gewoon, get aan() { return aan; }, get speler() { return bak().naam; }, set speler(n) { bak().naam = schoon(n); bewaar(); }, vorige: nr => Object.keys(bak().w).map(vanNaam).filter(n => n !== nr && mag(n) && bak().w[naam(n)].best).sort((a, b) => b - a), tijdVan: nr => bak().w[naam(nr)]?.best || null };
})();
if (typeof module !== 'undefined') module.exports = WeekRen;
