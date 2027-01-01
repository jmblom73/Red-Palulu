/* Familieren met een link (rapport ronde 2, punt 19, tweede helft). Jeroen koos "Allebei: eerst de bank, daarna de link"; op zijn klikpagina stond erbij: "Ieder stuurt zijn eigen hond met een link. Jullie honden lopen samen één ren, en iedereen ziet dezelfde uitslag."
   Zonder server. De hele inschrijflijst staat in de link: wie hem opent, zet zijn hond erbij en stuurt hem door. Opent iemand twee berichtjes van dezelfde ren, dan telt het spel de honden bij elkaar op.
   Gaat de inschrijving dicht, dan vult de club de lege hokken. De honden, de dekken, de hokken en het lot volgen uit de lijst zelf, en de ren loopt met een vaste klok (Koers.zetKlokVast). Daardoor ziet iedereen dezelfde ren. De tijden gaan mee in de link: loopt de ren op een toestel toch anders (een ouder spel), dan laat dat toestel alleen de uitslag zien.
   Ieder kiest vooraf een plan: cruise, Versnelling of Eindboost. Dat zet zijn hond straks vanzelf in, en het staat pas na de finish in beeld.
   Los van de kennel: geen geld, geen moeheid, geen uitslagen. Tineke en Esmée doen nooit mee. Zolang dit open is, gelden de gewone banen en cijfers (WeekRen.gewoon), anders ziet niet iedereen hetzelfde.

   De code:  1.<ren>.<baan>.<keuzes>~<hond>~<hond>…[~u<tijden>]~z<controle>     hond = <nummer><versie><gegevens>.<van wie>.<naam> */
const FamilieRen = (() => {
  const SL = 'red-palulu-familieren-1', T = Date.UTC(1989, 5, 18), MAX = 6, BEWAAR = 40, CLUBMIN = 2.5 /* zoveel punten zijn de honden van de club minder dan die van de familie */, EK = ['start', 'top', 'duur', 'bocht', 'inzicht', 'hart', 'fel', 'sterk'], LANG = 46;
  const PLAN = ['', 'cruise', 'versnel', 'boost'], PLANN = { cruise: 'Cruise', versnel: 'Versnelling', boost: 'Eindboost' }, WEER = ['droog', 'nat', 'miezer', 'regen', 'stort'], UUR = ['ochtend', 'middag', 'avond'], TIJD = ['lente', 'zomer', 'herfst'], KARAKTER = ['Dromer', 'Lefgozer', 'Slimmerik', 'Goedzak', 'Druktemaker', 'Stille kracht'], LIJN = ['binnen', 'midden', 'buiten'], TEMPO = ['voluit', 'sparen'];
  const W = { start: .11, top: .21, duur: .14, bocht: .13, inzicht: .11, hart: .1, fel: .1, sterk: .1 }; // hoe zwaar elk punt telt, gemeten over 34.000 rennen (kennelgame/familie/regr.js)
  const { clamp } = Spel, kr = h => EK.reduce((s, e) => s + h.k[e] * W[e], 0), heel = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const n36 = (x, b) => clamp(Math.round(x), 0, 36 ** b - 1).toString(36).padStart(b, '0'), som = (s, n) => { let x = 5381; for (const c of s) x = Math.imul(x, 33) ^ c.charCodeAt(0); return (x >>> 0).toString(36).slice(-n).padStart(n, '0'); }, lot = n => Array.from({ length: n }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  const naamIn = n => encodeURIComponent(n).replace(/%20/g, '_').replace(/\./g, '%2E').replace(/'/g, '%27'), naamUit = s => WeekRen.schoon(decodeURIComponent(s.replace(/_/g, ' ')));
  const hondNaam = n => String(n ?? '').normalize('NFC').replace(/[^\p{L}\p{N} .'-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim(), hondUit = s => hondNaam(decodeURIComponent(s.replace(/_/g, ' ')));
  // alle 64 bits van het zaad van de vacht: een haar ernaast, en de hond heeft andere vlekken
  const V = new DataView(new ArrayBuffer(8)), bits = x => { V.setFloat64(0, x); return V.getBigUint64(0).toString(36).padStart(13, '0'); }, vanBits = s => { let n = 0n; for (const c of s) n = n * 36n + BigInt(parseInt(c, 36)); if (n >> 64n) return NaN; V.setBigUint64(0, n); return V.getFloat64(0); };

  /* ---------- een hond in 46 tekens ---------- */
  const paar = (g, l) => { const q = Array.isArray(g) ? g : [], i = x => Math.max(0, l.indexOf(x)); return i(q[0]) * l.length + i(q[1]); }, uitPaar = (n, l) => [l[Math.floor(n / l.length) % l.length], l[n % l.length]];
  const KL = ['y', 'b', 'K'], DL = ['D', 'd'], SL2 = ['S', 's'], ML = ['m', 'M'], PERK = () => Object.keys(Spel.PERKS).slice(0, 20), best = o => Object.entries(o || {}).map(([k, v]) => [k, v[1] ? v[0] : 0]).sort((a, b) => b[1] - a[1])[0];
  function pak(h, plan) {
    const g = h.gen, l = h.leer || {}, n = l.n || 0, L = best(l.lijn), M = best(l.tempo), P = PERK();
    return n36((h.sekse === 'teef' ? 1 : 0) + (h.echt ? 2 : 0) + (h.ruim ? 4 : 0) + (g.vaal ? 8 : 0) + (g.git ? 16 : 0), 1) + EK.map(e => n36(h.k[e] * 10, 2)).join('') + n36(((h.maat ?? 1) - .7) * 2000, 2) + n36(((h.bouw || 0) + 1) * 600, 2)
      + n36(paar(g.K, KL) * 64 + paar(g.D, DL) * 16 + paar(g.S, SL2) * 4 + paar(g.M, ML), 2) + n36(((g.tint[0] + g.tint[1]) / 2) * 1295, 2) + (h.regen == null ? 'z' : n36((clamp(h.regen, -1, 1) + 1) * 17, 1))
      + n36(((g.stoor?.[0] || 0) + (g.stoor?.[1] || 0)) / 200 * (1 - .55 * (h.sociaal || 0)) * 35, 1) + n36(Math.max(0, LIJN.indexOf(L?.[1] > 0 ? L[0] : 'midden')) * 12 + Math.max(0, TEMPO.indexOf(M?.[1] > 0 ? M[0] : 'voluit')) * 6 + Math.min(5, Math.floor(n / 5)), 1)
      + n36((h.perks || []).reduce((s, k) => { const i = P.indexOf(k); return i < 0 ? s : s | 1 << i; }, 0), 4) + bits(h.zaad || 0) + n36(PLAN.indexOf(plan), 1);
  }
  let lotje = null; const LOTJE = () => lotje ||= Spel.opNiveau(Spel.nieuw('x').honden[0], 1989, T, 1);
  // terug van tekst naar hond. Alles wordt nagekeken, want de tekst komt van buiten. Van Lotje gelden altijd haar eigen gegevens
  function pakUit(s, naam) {
    let i = 0; const q = b => parseInt(s.slice(i, i += b), 36), v = q(1); if (v > 31) return null; const k = Object.fromEntries(EK.map(e => [e, clamp(q(2) / 10, 1, 99.9)])), maat = clamp(q(2) / 2000 + .7, .8, 1.2), bouw = clamp(q(2) / 600 - 1, -1, 1), c = q(2), tint = clamp(q(2) / 1295, 0, .999), r = s[i++], stoor = q(1) / 35 * 100, l = q(1), pb = q(4), zaad = vanBits(s.slice(i, i += 13)), plan = PLAN[q(1)];
    if (!(zaad >= 0 && zaad < 1e6) || plan == null || c >= 576) return null; if (v & 2) return { ...structuredClone(LOTJE()), plan };
    const gen = { ...Object.fromEntries(EK.map(e => [e, [k[e], k[e]]])), K: uitPaar(Math.floor(c / 64), KL), D: uitPaar(Math.floor(c / 16) % 4, DL), S: uitPaar(Math.floor(c / 4) % 4, SL2), M: uitPaar(c % 4, ML), tint: [tint, tint], stoor: [stoor, stoor], ...(v & 8 ? { vaal: 1 } : {}), ...(v & 16 ? { git: 1 } : {}) };
    const h = Spel.hond({ id: 'fam', naam, sekse: v & 1 ? 'teef' : 'reu', geb: T - 36 * 30.44 * Spel.DAG, gen, zaad, maat, bouw, ...(v & 4 ? { ruim: 1 } : {}), ...(r === 'z' ? {} : { regen: clamp(parseInt(r, 36) / 17 - 1, -1, 1) }), perks: PERK().filter((_, n) => pb >> n & 1).slice(0, 4), karakter: KARAKTER[Math.floor(stoor) % 6] });
    h.k = k; h.leer.n = l % 6 * 5; h.leer.lijn[LIJN[Math.floor(l / 12)]] = [.5, 5]; h.leer.tempo[TEMPO[Math.floor(l / 6) % 2]] = [.4, 5]; return { ...h, plan };
  }

  /* ---------- een ren: { id, baan, lang, w, uur, tijd, gelijk, l: [{ e: nummer, v: versie, wie, naam, s: gegevens }], t: tijden of null } ---------- */
  const rij = R => [...R.l].sort((a, b) => a.e < b.e ? -1 : 1), deel = R => `1.${R.id}.${R.baan}.${R.lang}${WEER.indexOf(R.w)}${UUR.indexOf(R.uur)}${TIJD.indexOf(R.tijd)}${R.gelijk}~${rij(R).map(q => `${q.e}${q.v.toString(36)}${q.s}.${naamIn(q.wie)}.${naamIn(q.naam)}`).join('~')}`;
  const code = R => { const s = deel(R) + (R.t ? `~u${R.t.map(x => n36(x, 3)).join('')}` : ''); return `${s}~z${som(s, 3)}`; };
  function lees(tekst) {
    const s = String(tekst ?? '').slice(0, 9000).replace(/%7E/gi, '~'), m = /familie=([0-9A-Za-z.~_%-]{10,4000}?)~z([0-9a-z]{3})(?![0-9a-z])/.exec(s); if (!m) return { fout: /familie=[2-9]\./.test(s) ? 'nieuw' : /familie=/.test(s) ? 'half' : 'geen' }; if (som(m[1], 3) !== m[2]) return { fout: 'half' };
    try {
      const d = m[1].split('~'), k = /^1\.([0-9a-z]{6})\.([a-z]{2,20})\.([01])([0-4])([0-2])([0-2])([01])$/.exec(d.shift()); if (!k || !Spel.BANEN[k[2]]) return { fout: 'nieuw' }; let t = null; const x = /^u((?:[0-9a-z]{3}){6})$/.exec(d.at(-1) || ''); if (x) { d.pop(); t = x[1].match(/.{3}/g).map(y => parseInt(y, 36)); }
      const l = d.filter(Boolean).map(x => { const q = new RegExp(`^([0-9a-z]{3})([0-9a-z])([0-9a-z]{${LANG}})\\.([^.~]{1,120})\\.([^.~]{1,300})$`).exec(x); if (!q) throw 0; const naam = hondUit(q[5]), wie = naamUit(q[4]).slice(0, 12).trim(); if (!naam || !pakUit(q[3], naam)) throw 0; return { e: q[1], v: parseInt(q[2], 36), s: q[3], wie: wie || 'Onbekend', naam }; });
      if (!l.length || l.length > MAX || new Set(l.map(q => q.e)).size !== l.length) return { fout: 'half' }; return { id: k[1], baan: k[2], lang: +k[3], w: WEER[+k[4]], uur: UUR[+k[5]], tijd: TIJD[+k[6]], gelijk: +k[7], l, t };
    } catch (e) { return { fout: 'half' }; }
  }
  const nieuw = o => ({ id: lot(6), baan: o.baan, lang: 0, w: o.w, uur: Spel.kies(UUR), tijd: Spel.kies(TIJD), gelijk: o.gelijk ? 1 : 0, l: [], t: null }), afstand = R => { const b = Spel.BANEN[R.baan]; return R.lang && !b.thuis ? Spel.lang(b) : Spel.kort(b); };
  // voegt de honden uit een ander berichtje van dezelfde ren toe. Van dezelfde inschrijving geldt de nieuwste versie
  function samen(R, B) { let bij = 0, vol = 0; for (const q of rij(B)) { const i = R.l.findIndex(x => x.e === q.e); if (i >= 0) { if (q.v > R.l[i].v) { R.l[i] = { ...q }; bij++; } } else if (R.l.length < MAX) { R.l.push({ ...q }); bij++; } else vol++; } return { bij, vol }; }

  /* ---------- de ren zelf ---------- */
  // gelijke kansen: alle punten van een hond schuiven evenveel op, tot hij samen zo sterk is als Lotje in haar beste jaar. Wat hij goed en slecht kan, blijft
  const trek = (h, doel) => { for (let n = 0; n < 9; n++) { const d = doel - kr(h); if (Math.abs(d) < .005) break; for (const e of EK) h.k[e] = clamp(h.k[e] + d, 4, 99); } return h; };
  const vorig = new Map();
  function veld(R) {
    const c = deel(R); if (vorig.has(c)) return vorig.get(c); const l = rij(R), zaad = `familie|${R.id}|${som(c, 7)}${c.length}`, F = l.map(q => Familie.fit(pakUit(q.s, q.naam), `fam${R.id}-${q.e}`)); if (R.gelijk) for (const h of F) trek(h, kr(LOTJE()));
    const X = Spel.metLot(zaad, () => {
      const n = MAX - F.length, mik = F.reduce((s, h) => s + kr(h), 0) / F.length - CLUBMIN, bezet = new Set(F.map(h => h.naam)), pot = [];
      if (n > 0) { for (const kl of R.gelijk ? ['A', 'A', 'B'] : ['A', 'B', 'C']) for (let i = 0; i < 8; i++) pot.push(Spel.rivaal(i % 2 ? 'teef' : 'reu', kl, T, bezet)); pot.sort((a, b) => Math.abs(kr(a) - mik) - Math.abs(kr(b) - mik) || (a.naam < b.naam ? -1 : 1)); pot.length = n; pot.forEach((h, i) => { h = pot[i] = Familie.fit(h, `fam${R.id}-club${i}`); if (R.gelijk) trek(h, mik); }); }
      const a = [...F, ...pot].map((h, i) => ({ h, i })); Familie.schud(a); return { l: a.map(q => q.h), plek: a.map(q => q.i), hok: Spel.lotHok(MAX), weer: Familie.weer(R.w, R.uur, R.tijd, zaad) };
    }); Object.assign(X, { zaad, rij: l, afstand: afstand(R), baan: R.baan }); if (vorig.size > 12) vorig.clear(); vorig.set(c, X); return X;
  }
  // wie hoort bij welk dek: de inschrijving, of null voor een hond van de club
  const van = (X, dek) => X.rij[X.plek[dek]] || null, /* welke plannen een hond aankan. Bij gelijke kansen mag elke hond alles, want anders is hij met een zwakke conditie alsnog in het nadeel */ kan = (h, gelijk) => PLAN.filter(p => p && (gelijk || Spel.inzetbaar(h, T, p)));
  function koers(R) {
    const X = veld(R); return Spel.metLot(`${X.zaad}|hok`, () => {
      const l = Object.assign(structuredClone(X.l), { hok: [...X.hok] }), K = new Spel.Koers(l, Spel.BANEN[R.baan], X.afstand, T, { weer: { ...X.weer }, ras: 'whippet', veilig: true, zelf: {} /* niemand stuurt: geen `hand`, anders krijgt het scherm knoppen */ }); K.dag = T;
      K.d.forEach((d, i) => { const p = d.h.plan; d.zelf = van(X, i) && p && (R.gelijk || Spel.inzetbaar(d.h, T, p)) ? p : ''; }); return K.zetKlokVast(X.zaad, -1, []);
    });
  }
  // de tijden in de volgorde van de lijst, daarna de honden van de club. 0 = telt niet
  const tijden = (R, K) => { const X = veld(R), t = Array(MAX).fill(0); for (const d of K.d) t[X.plek[d.i]] = d.f && !d.val && !d.storen ? Math.round(d.f * 100) : 0; return t; };
  const loop = R => { const K = koers(R); while (!K.over) K.stap(); return tijden(R, K); };
  const sluit = R => { R.t = null; R.t = loop(R); return R; }, klopt = R => { const t = loop({ ...R, t: null }); return t.every((x, i) => x === R.t[i]); };
  // de uitslag uit de link: [{ dek, h, q: inschrijving of null, t }], de snelste vooraan
  const stand = R => { const X = veld({ ...R, t: null }); return X.l.map((h, dek) => ({ dek, h, q: van(X, dek), t: R.t[X.plek[dek]] })).sort((a, b) => (a.t || 1e9) - (b.t || 1e9) || a.dek - b.dek); };
  const waar = R => `${Spel.BANEN[R.baan].n}`, weerTekst = R => WeekRen.weerTekst(R);
  const bericht = R => `Red Palulu, familieren in ${waar(R)}\n${R.t ? `De hokken zijn dicht. ${Familie.samen(namen(R))} ${namen(R).length > 1 ? 'doen' : 'doet'} mee. Kijk wie er wint:` : `Op de lijst: ${Familie.samen(rij(R).map(q => `${q.wie} met ${q.naam}`))}. Zet jouw hond erbij en stuur de lijst terug:`}\n${WeekRen.SITE}#familie=${code(R)}`;
  const namen = R => [...new Set(rij(R).map(q => q.wie))];

  /* ---------- bewaren op dit apparaat: [{ c: code, van: wanneer, ik: [nummers van de honden van dit apparaat], zien: 1 = ren bekeken, zelf: 1 = hier gesloten, stuur: 1 = zo doorgestuurd }] ---------- */
  let D = null;
  const bak = () => { if (D) return D; let q = []; try { q = JSON.parse(localStorage.getItem(SL)) || []; } catch (e) { /* dan leeg beginnen */ } D = []; if (Array.isArray(q)) for (const x of q) { const R = x && lees(`familie=${x.c}`); if (R && !R.fout) D.push(Object.assign(R, { van: Number.isFinite(x.van) ? x.van : 0, ik: Array.isArray(x.ik) ? x.ik.filter(e => R.l.some(q => q.e === e)) : [], zien: x.zien ? 1 : 0, zelf: x.zelf ? 1 : 0, stuur: x.stuur ? 1 : 0 })); } return D; };
  const bewaar = () => { D = bak().filter(R => R.l.length).sort((a, b) => b.van - a.van).slice(0, BEWAAR); try { localStorage.setItem(SL, JSON.stringify(D.map(R => ({ c: code(R), van: R.van, ik: R.ik, zien: R.zien, zelf: R.zelf, stuur: R.stuur })))); return true; } catch (e) { return false; } };
  const erbij = R => { const l = bak(); Object.assign(R, { van: R.van || Date.now(), ik: R.ik || [], zien: R.zien || 0, zelf: R.zelf || 0, stuur: R.stuur || 0 }); if (!l.includes(R)) l.unshift(R); return R; };
  /* een berichtje verwerken. Geeft { R, zeg }: de ren om te laten zien, en wat erover te zeggen valt */
  function krijg(tekst) {
    const B = lees(tekst); if (B.fout) return { zeg: B.fout === 'nieuw' ? 'Dit berichtje komt uit een nieuwer spel. Laad het spel opnieuw en probeer het nog een keer.' : B.fout === 'half' ? 'Dit berichtje is niet compleet. Kopieer het hele bericht, tot en met de laatste letters van de link.' : 'In deze tekst staat geen link van een familieren.' };
    const l = bak(), dicht = l.filter(R => R.t && R.id === B.id), R = l.find(R => !R.t && R.id === B.id);
    if (B.t) { const al = dicht.find(R => code(R) === code(B)); if (al) return { R: al, zeg: '' }; B.ik = R ? R.ik.filter(e => B.l.some(q => q.e === e)) : []; const mis = R && R.ik.some(e => !B.l.some(q => q.e === e)); if (R) l.splice(l.indexOf(R), 1); erbij(B); bewaar(); return { R: B, zeg: mis ? 'Jouw hond staat er niet bij. De hokken gingen dicht voordat je berichtje er was.' : '' }; }
    if (dicht.length && !R) { const te = B.l.filter(q => !dicht[0].l.some(x => x.e === q.e)); return { R: dicht[0], zeg: te.length ? `${Familie.samen([...new Set(te.map(q => q.wie))])} ${te.length > 1 ? 'kwamen' : 'kwam'} te laat. De hokken waren al dicht.` : 'Deze ren is al gelopen.' }; }
    if (!R) { erbij(B); bewaar(); return { R: B, zeg: '' }; } const s = samen(R, B), eigen = R.ik.length; if (s.bij) R.stuur = 0; bewaar(); return { R, zeg: s.vol ? 'De lijst is vol, dus niet iedereen kon erbij.' : s.bij && eigen ? 'De lijst is bijgewerkt.' : '' };
  }
  /* ---------- de schermen ---------- */
  const KLEM = '<svg class="frklem" viewBox="0 0 120 34" aria-hidden="true"><path d="M44 14q0-12 16-12t16 12z" fill="#8d949b" stroke="#3b4046" stroke-width="2"/><circle cx="60" cy="9" r="3" fill="#3b4046"/><rect x="18" y="13" width="84" height="17" rx="4" fill="#b9c0c6" stroke="#3b4046" stroke-width="2"/><path d="M24 18h72" stroke="#fff" stroke-width="2.500" opacity=".7"/></svg>';
  const PLANX = { cruise: ['Rustig en zuinig, vanaf een derde van de ren.', 'Cruise'], versnel: ['Halverwege hard weg, tot de adem op is.', 'Versnelling'], boost: ['Sparen, en dan alles in het laatste stuk.', 'Eindboost'] }, PLEKN = ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'];
  function maak(o) {
    const { $, esc, kom } = o; let blad = 'begin', R = null, Z = null, zeg = '', keus = { baan: '', w: '', gelijk: 1 }, club = null, zout = '';
    const gewoon = x => { if (WeekRen.gewoon(x)) Toneel.baanWeg(); }, toon = boven => { o.ververs(1); if (boven) o.naarBoven(); }, naar = (b, x = '') => { blad = b; zeg = x; toon(1); }, mijn = q => R.ik.includes(q.e), tijd = t => t ? kom(t / 100) : 'telt niet', volgt = () => Familie.lees().namen[0] || '';
    // de ren is in 1989, maar je kennel kan in een ander jaar zijn. Voor het beeld verhuist de geboortedag mee, anders staat er een pup
    const nu = h => ({ ...h, geb: h.geb + o.S.t - T }), prent = h => o.stal(Spel.vacht(h.gen, h.zaad), nu(h));
    const weerZin = R => `${Spel.BANEN[R.baan].n}, ${afstand(R)} meter, ${weerTekst(R)}.`, kort = x => x.replace(/^./, c => c.toUpperCase());
    const melding = () => zeg ? `<p class="frzeg" role="status">${esc(zeg)}</p>` : '';
    const plak = () => o.TV() ? '' : `<div class="weekplak"><label for="fr-plak">Berichtje gekregen? Tik op de link, of plak het hier</label><div><input id="fr-plak" type="text" maxlength="9000" autocomplete="off" placeholder="Red Palulu, familieren in..."><button data-doe="frplak">Openen</button></div></div>`;
    // wat er over een ren te vertellen valt, voor de lijst op het beginblad
    const kortom = R => { if (!R.t) return `${R.l.length} ${R.l.length > 1 ? 'honden' : 'hond'} op de lijst`; if (!R.zien) return 'De hokken zijn dicht. Nog niet gekeken'; const w = stand(R)[0]; return w.q ? `${w.q.wie} won met ${w.q.naam}` : `${w.h.naam} van de club won`; };
    function begin() {
      const l = bak(), b = Spel.BANEN;
      o.boek(`<h1>Familieren met een link</h1><p>Ieder zet thuis zijn eigen hond op de lijst. Daarna lopen ze samen één ren, en iedereen ziet dezelfde uitslag.</p>${melding()}
      ${l.length ? `<section class="vrij"><h2>Jullie rennen</h2><ul class="frren">${l.slice(0, 8).map((R, i) => `<li><button data-doe="fropen" data-w="${i}" id="fr-r${i}"><b>${esc(waar(R))}</b><span>${esc(kortom(R))}</span></button></li>`).join('')}</ul></section>` : ''}
      <section class="vrij frnieuw"><h2>Een nieuwe ren</h2><div class="frkeus"><label>Renbaan<select id="fr-baan"><option value="">Het lot kiest</option>${Object.keys(b).map(k => `<option value="${k}"${keus.baan === k ? ' selected' : ''}>${esc(b[k].n)}</option>`).join('')}</select></label><label>Weer<select id="fr-weer"><option value="">Het lot kiest</option>${WEER.map(k => `<option value="${k}"${keus.w === k ? ' selected' : ''}>${WeekRen.WEER[k][0]}</option>`).join('')}</select></label></div>
      <div class="rij" role="group" aria-label="Hoe sterk zijn de honden"><button data-doe="frgelijk" data-w="1" id="fr-g1" aria-pressed="${!!keus.gelijk}">Gelijke kansen</button><button data-doe="frgelijk" data-w="0" id="fr-g0" aria-pressed="${!keus.gelijk}">Zoals ze zijn</button></div><p class="klein">${keus.gelijk ? 'Elke hond is even sterk als Lotje in haar beste jaar. Wat hij goed en slecht kan, blijft van hem.' : 'Elke hond loopt met zijn eigen cijfers. Een veulen wint dus niet van Lotje.'}</p></section>
      <section>${plak()}<div class="rij"><button data-doe="famhub">Terug</button></div></section>`, '<button class="groot" data-doe="frnieuw" id="fr-go">Nieuwe ren</button>', false);
    }
    const leeskeus = () => { if ($('fr-baan')) keus.baan = $('fr-baan').value; if ($('fr-weer')) keus.w = $('fr-weer').value; };

    /* ---------- je hond kiezen ---------- */
    // drie honden van de club voor wie geen kennel heeft. Ze zijn voor ieder toestel anders
    const clubhonden = () => club ||= Spel.metLot(`club|${zout ||= lot(8)}`, () => { const b = new Set(); return ['reu', 'teef', 'reu'].map((s, i) => Object.assign(Spel.rivaal(s, 'A', T, b), { id: `club${i}` })); });
    const keuzes = () => { const eigen = o.alle() /* ook wie al met pensioen is: hij loopt op zijn best */, L = o.lotje(), bezet = R.l.some(q => q.e !== Z?.e && pakUit(q.s, q.naam).echt); return [...eigen.filter(h => !h.echt).map(h => ({ k: `e:${h.id}`, h, x: 'uit je kennel' })), { k: 'lotje', h: L, ...(bezet ? { weg: 1, x: 'staat al op de lijst' } : { x: 'loopt met iedereen mee' }) }, ...clubhonden().map((h, i) => ({ k: `c:${i}`, h, x: 'van de club' }))]; };
    const gekozen = () => { const l = keuzes(); return l.find(q => q.k === Z.k && !q.weg) || l.find(q => !q.weg); };
    const zo = q => q.k === 'lotje' ? LOTJE() : q.k[0] === 'e' ? Spel.opNiveau(q.h, 0, o.S.t, 1) : q.h; // op zijn best, net als in de vrije modus
    const past = (q, h) => { h = Familie.fit(h, 'x'); if (R.gelijk) trek(h, kr(LOTJE())); const m = Spel.knopMeter(Spel.kracht(h, T), afstand(R), WeekRen.WEER[R.w][1]?.[1] || 0), l = kan(h, R.gelijk); return { l, best: l.sort((a, b) => m[b] - m[a])[0] || '' }; };
    function open(q) { Z = null; const eerst = keuzes().find(q => !q.weg); Z = q ? { e: q.e, k: R.keus?.[q.e] || (pakUit(q.s, q.naam)?.echt ? 'lotje' : eerst.k), wie: q.wie, naam: q.naam, plan: pakUit(q.s, q.naam)?.plan || '' } : { e: '', k: eerst.k, wie: R.ik.length ? '' : WeekRen.speler || volgt(), naam: '', plan: null }; naar('hond'); }
    const leeshond = () => { if ($('fr-wie')) Z.wie = $('fr-wie').value; if ($('fr-naam')) Z.naam = $('fr-naam').value; };
    function hond() {
      const q = gekozen(), h = zo(q), P = past(q, h), plan = Z.plan == null || !P.l.includes(Z.plan) ? P.best : Z.plan, isClub = q.k[0] === 'c'; Z.plan = P.l.length ? plan : '';
      o.boek(`<h1>Welke hond loopt voor jou?</h1><p>${esc(weerZin(R))}</p>${melding()}
      <section class="vrij"><div class="weekplak frwie"><label for="fr-wie">Jouw naam</label><div><input id="fr-wie" type="text" maxlength="12" autocomplete="off" placeholder="Naam" value="${esc(Z.wie)}"></div></div>
      <div class="frhonden" role="group" aria-label="Kies een hond">${keuzes().map((x, i) => `<button data-doe="frhond" data-w="${x.k}" id="fr-h${i}" aria-pressed="${x.k === q.k}"${x.weg ? ' disabled' : ''}>${x.k[0] === 'c' ? prent(x.h) : o.stal(Spel.vacht(x.h.gen, x.h.zaad), x.h)}<b>${esc(x.h.naam)}</b><small>${x.x}</small></button>`).join('')}</div>
      <div class="rij"><button data-doe="frandere" id="fr-andere">Andere honden van de club</button></div>
      ${isClub ? `<div class="weekplak"><label for="fr-naam">Geef hem een eigen naam, als je wilt</label><div><input id="fr-naam" type="text" maxlength="40" autocomplete="off" placeholder="${esc(h.naam)}" value="${esc(Z.naam)}"></div></div>` : ''}</section>
      <section class="vrij"><h2>Jouw plan</h2><p>${P.l.length ? 'Je hond doet dit straks vanzelf. De anderen zien het pas na de finish.' : `${esc(h.naam)} heeft te weinig uithouding voor een plan, en loopt op eigen kracht.`}</p>${P.l.length ? `<div class="frplan" role="group" aria-label="Jouw plan">${['cruise', 'versnel', 'boost'].filter(p => P.l.includes(p)).map(p => `<button data-doe="frplan" data-w="${p}" id="fr-p-${p}" aria-pressed="${Z.plan === p}"><b>${PLANX[p][1]}</b><small>${PLANX[p][0]}</small>${p === P.best ? '<i>★ past bij deze hond</i>' : ''}</button>`).join('')}</div>` : ''}</section>
      <section><div class="rij"><button data-doe="frterug">Terug</button></div></section>`, `<button class="groot" data-doe="frzet" id="fr-go">${Z.e ? 'Zo is het goed' : 'Zet op de lijst'}</button>`, false);
    }
    function zet() {
      leeshond(); const q = gekozen(), h = structuredClone(zo(q)), wie = WeekRen.schoon(Z.wie).slice(0, 12).trim(); if (!wie) { zeg = 'Vul eerst je naam in. Dan weten de anderen van wie de hond is.'; toon(1); $('fr-wie')?.focus({ preventScroll: true }); return; }
      const eigen = q.k[0] === 'c' ? hondNaam(Z.naam) : '', naam = eigen || hondNaam(h.naam); h.naam = naam; const s = pak(h, Z.plan), oud = R.l.find(x => x.e === Z.e); if (oud) Object.assign(oud, { wie, naam, s, v: Math.min(35, oud.v + 1) }); else { if (R.l.length >= MAX) return naar('lijst', 'De lijst is net vol.'); let e; do e = lot(3); while (R.l.some(x => x.e === e)); R.l.push({ e, v: 0, wie, naam, s }); R.ik.push(e); Z.e = e; }
      (R.keus ||= {})[Z.e] = q.k; if (R.ik.length === 1) WeekRen.speler = wie; Familie.onthoud([wie]); R.stuur = 0; R.van = Date.now(); erbij(R); bewaar(); naar('lijst');
    }

    /* ---------- de lijst aan het hek ---------- */
    const rijtje = (n, h, naam, wie, rechts = '', kl = '') => `<li class="${kl}"><span class="frn">${n}</span>${h ? prent(h) : '<span class="frleeg"></span>'}<span class="frnaam${naam.length > (rechts ? 13 : 19) ? ' lang' : ''}"><b>${esc(naam)}</b><small>${esc(wie)}</small></span>${rechts}</li>`;
    function lijst() {
      const l = rij(R), ik = l.filter(mijn).length, vol = l.length >= MAX, mag = l.length > 1, doe = ik && !R.stuur ? 'stuur' : mag ? 'sluit' : ik ? 'stuur' : 'bij', knop = { stuur: ['frstuur', o.kanDelen() ? 'Stuur de lijst door' : 'Kopieer de lijst'], sluit: ['frsluit', 'Sluit de inschrijving'], bij: ['frbij', 'Zet mijn hond erbij'] }, eerst = !ik && !vol ? 'bij' : doe;
      const andere = [['bij', ik ? 'Nog een hond op dit toestel' : knop.bij[1], !vol], ['stuur', knop.stuur[1], ik || l.length], ['sluit', knop.sluit[1], mag]].filter(q => q[0] !== eerst && q[2]);
      o.boek(`<h1>De lijst voor ${esc(waar(R))}</h1><p>${afstand(R)} meter, ${weerTekst(R)}. ${R.gelijk ? 'Met gelijke kansen.' : 'Elke hond zoals hij is.'}</p>${melding()}
      <div class="frblad">${KLEM}<h2>Inschrijving familieren</h2><ol>${Array.from({ length: MAX }, (_, i) => { const q = l[i]; return q ? rijtje(i + 1, pakUit(q.s, q.naam), q.naam, `van ${q.wie}`, mijn(q) ? `<button data-doe="frwijzig" data-w="${q.e}" id="fr-w${i}">Wijzig</button>` : '') : rijtje(i + 1, null, '', 'nog vrij', '', 'vrij'); }).join('')}</ol></div>
      <p id="fr-hoe" role="status">${!ik ? (vol ? 'De lijst is vol.' : 'Zet je hond erbij en stuur de lijst terug.') : R.stuur ? 'Komt er een berichtje terug? Open het, dan staat die hond hier ook bij.' : 'Stuur de lijst door. Ieder zet zijn hond erbij en stuurt hem terug.'}</p>
      <section><div class="rij">${andere.map(q => `<button data-doe="${knop[q[0]][0]}" id="fr-b-${q[0]}">${q[1]}</button>`).join('')}<button data-doe="frbegin">Terug</button></div>${mag ? '<p class="klein">Wie er bij het sluiten niet op staat, loopt niet mee. Lege hokken vult de club.</p>' : ''}${plak()}</section>`, `<button class="groot" data-doe="${knop[eerst][0]}" id="fr-go">${knop[eerst][1]}</button>`, false);
    }
    // de hokken zijn dicht: het programma, en na het kijken de uitslag
    function dicht() {
      const X = veld({ ...R, t: null }), s = stand(R), pl = dek => s.findIndex(q => q.dek === dek), z = R.zien, r = z ? s.map(q => q.dek) : X.l.map((_, i) => i);
      o.boek(`<h1>${z ? `De uitslag van ${esc(waar(R))}` : 'De hokken zijn dicht'}</h1><p>${esc(weerZin(R))} ${z ? 'Iedereen heeft deze uitslag.' : `${esc(Familie.samen(namen(R)))} ${namen(R).length > 1 ? 'doen' : 'doet'} mee.`}</p>${melding()}
      <div class="frblad dicht">${KLEM}<h2>${z ? 'Uitslag' : 'Programma'} familieren</h2><ol>${r.map(i => { const q = van(X, i), h = X.l[i], n = pl(i); return rijtje(o.dek(i), h, h.naam, q ? `van ${q.wie}${z && h.plan ? `, met ${PLANN[h.plan]}` : ''}` : 'van de club', z ? `<em>${s[n].t ? `${n + 1}.` : ''} <i>${tijd(s[n].t)}</i></em>` : `<em><i>hok ${X.hok[i] + 1}</i></em>`, q ? 'van' : ''); }).join('')}</ol></div>
      <p id="fr-hoe" role="status">${R.zelf && !R.stuur ? 'Vergeet niet de ren door te sturen. Anders weet alleen jij wie er won.' : ''}</p>
      <section><div class="rij">${z && R.zelf && !R.stuur ? '<button data-doe="frkijk">Kijk nog een keer</button>' : `<button data-doe="frstuur" id="fr-b-stuur">${o.kanDelen() ? 'Stuur de ren door' : 'Kopieer de ren'}</button>`}<button data-doe="frbegin">Terug</button></div></section>`, z && R.zelf && !R.stuur ? `<button class="groot" data-doe="frstuur" id="fr-go">${o.kanDelen() ? 'Stuur de ren door' : 'Kopieer de ren'}</button>` : `<button class="groot" data-doe="frkijk" id="fr-go">${z ? 'Kijk nog een keer' : 'Naar het starthok'}</button>`, false);
    }

    /* ---------- kijken ---------- */
    const winnaar = s => { const w = s[0], f = s.find(q => q.q && q.t); return w.q && w.t ? [`${w.q.wie} wint met ${w.q.naam}!`, `In ${tijd(w.t)} seconden${w.h.plan ? `, met een ${w.h.plan === 'cruise' ? 'cruise' : PLANN[w.h.plan]}` : ''}.`] : [`${w.h.naam} van de club wint`, f ? `${f.q.wie} is met ${f.q.naam} de beste van de familie.` : 'Van de familie telt er geen hond mee.']; };
    function kijk() {
      const r = R, anders = !klopt(r); if (anders) { r.zien = 1; bewaar(); return naar('lijst', 'Op dit toestel loopt de ren net anders, waarschijnlijk door een ouder spel. Dit is de uitslag die iedereen krijgt. Laad het spel opnieuw om de ren zelf te zien.'); }
      const X = veld({ ...r, t: null }), K = koers({ ...r, t: null }), naam = 'Familieren'; K.wie = X.l.map((_, i) => van(X, i)?.wie || ''); $('uitslag').hidden = true;
      o.wacht(() => { o.hudKoers(K, -1, naam); Toneel.startKoers(K, -1, { finale: o.finale(K), weg: () => { o.hud.o.textContent = 'En ze zijn weg!'; o.hud.zei = 0; }, beeld: o.hudStap, foto: o.flits, stempel: o.stempel(T), klaar: () => af(K, naam, r) }); }, o.laadtekst(X.weer), o.laadfoto(X.weer, Spel.BANEN[r.baan]));
    }
    function af(K, naam, r) {
      if (r !== R || blad !== 'lijst') return; while (!K.over) K.stap(); o.zetHer({ K, mij: -1, naam }); r.zien = 1; bewaar(); const jaar = typeof FamilieStand === 'undefined' ? '' : FamilieStand.regel(`l${r.id}`), s = stand(r), [kopje, x] = winnaar(s), u = $('uitslag'), door = r.zelf && !r.stuur, eigen = s.find(q => q.q && mijn(q.q)), pl = eigen ? s.indexOf(eigen) : -1;
      u.innerHTML = `<div><canvas width="1100" height="300" role="img" aria-label="Finishfoto"></canvas><div class="in"><h2>${esc(kopje)}</h2><p>${esc(x)}${pl > 0 && eigen.t ? ` ${esc(eigen.q.naam)} werd ${PLEKN[pl]}.` : ''}</p>
      <ol class="veld zbuit">${s.map((q, j) => `<li class="${q.q ? 'ik' : ''}">${o.dek(q.dek)}<span>${q.t ? `${j + 1}. ` : ''}<b>${q.q ? esc(q.q.wie) : 'De club'}</b> <small>${esc(q.h.naam)}${q.q && q.h.plan ? `, ${PLANN[q.h.plan]}` : ''}</small></span><span>${tijd(q.t)}</span></li>`).join('')}</ol>${jaar ? `<p class="fsregel">${esc(jaar)}</p>` : ''}<p class="klein" id="fr-hoe" role="status">${door ? 'Stuur de ren door. Dan zien de anderen hem ook, tot en met de finish.' : 'Iedereen met deze link ziet precies dezelfde ren.'}</p>
      <div class="rij uit"><button class="groot" data-doe="${door ? 'frstuur' : 'frklaar'}"${door ? '' : ' data-terug'}>${door ? o.kanDelen() ? 'Stuur de ren door' : 'Kopieer de ren' : 'Klaar'}</button>${door ? '<button data-doe="frklaar" data-terug>Klaar</button>' : ''}${o.herKnop}</div></div></div>`;
      $('hud').hidden = true; $('beeld').classList.remove('hondogen'); u.hidden = false; Toneel.stop(); Toneel.finishfoto(K, u.querySelector('canvas')); u.querySelector('.groot').focus({ preventScroll: true });
    }
    // delen: op de telefoon met het deelvenster, anders via het klembord. Lukt dat niet, dan komt de tekst zelf in beeld
    async function stuur() {
      const r = R, t = bericht(r), hoe = x => { for (const p of document.querySelectorAll('#fr-hoe')) p.textContent = x; }, goed = x => { const was = r.stuur; r.stuur = 1; bewaar(); if (!was && R === r && blad === 'lijst' && $('uitslag').hidden) { lijstOf(); } hoe(x); };
      if (o.kanDelen()) try { await navigator.share({ text: t }); return goed(r.t ? 'Verstuurd. Nu kan iedereen kijken.' : 'Verstuurd. Komt er een berichtje terug? Open het, dan staat die hond hier ook bij.'); } catch (e) { if (e.name === 'AbortError') return; /* anders kopiëren */ }
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.className = 'frtekst'; a.rows = 4; a.setAttribute('aria-label', 'Het berichtje'); document.querySelectorAll('.frtekst').forEach(x => x.remove()); [...document.querySelectorAll('#fr-hoe')].at(-1)?.after(a); a.focus(); a.select(); try { ok = document.execCommand('copy'); } catch (f) { /* dan met de hand */ } if (ok) a.remove(); }
      if (ok) goed('Gekopieerd. Plak het in een berichtje aan je familie.'); else hoe('Kopieer de tekst hieronder en plak hem in een berichtje.');
    }
    const lijstOf = () => R.t ? dicht() : lijst();
    function ontvang(tekst) { gewoon(1); const q = krijg(tekst); if (!q.R) { if (!R || blad !== 'lijst') blad = 'begin'; zeg = q.zeg; } else { R = q.R; blad = 'lijst'; zeg = q.zeg; } toon(1); }
    return {
      regel: () => { const l = bak(), n = l.filter(R => R.t && !R.zien).length, w = l.filter(R => !R.t).length; return n ? `<b>${n > 1 ? `${n} rennen staan` : 'Er staat een ren'} klaar om te bekijken.</b>` : w ? `${w > 1 ? `${w} lijsten wachten` : 'Er wacht een lijst'} op de laatste honden.` : 'Ieder stuurt zijn eigen hond. Samen lopen ze één ren.'; },
      in() { gewoon(1); blad = 'begin'; R = null; zeg = ''; toon(1); }, stil() { gewoon(0); }, krijg: ontvang, get vol() { return blad !== 'begin'; }, get R() { return R; },
      scherm() { gewoon(1); return blad === 'begin' || !R ? begin() : blad === 'hond' ? hond() : lijstOf(); }, honden: () => !R ? [] : blad === 'hond' && Z ? [(q => q.k[0] === 'c' ? nu(q.h) : q.h)(gekozen())] : (R.t ? veld({ ...R, t: null }).l : rij(R).map(q => pakUit(q.s, q.naam))).map(nu),
      ev: () => R ? { t: o.S.t, baan: R.baan, afstand: afstand(R), nat: (WeekRen.WEER[R.w][1]?.[1] || 0) > .1 } : null,
      terug() { if (blad === 'begin' || !R) return false; if (blad === 'hond' && R.l.length) naar('lijst'); else naar('begin'); return true; },
      DOE: {
        frgelijk(w) { leeskeus(); keus.gelijk = +w; toon(); }, frnieuw() { leeskeus(); R = nieuw({ baan: keus.baan || Spel.kies(Object.keys(Spel.BANEN)), w: keus.w || (Math.random() < .5 ? 'droog' : Spel.kies(WEER)), gelijk: keus.gelijk }); Object.assign(R, { ik: [] }); club = null; zout = ''; open(); },
        fropen(w) { R = bak()[+w]; if (R) naar('lijst'); }, frplak() { const t = $('fr-plak').value; if (/stand=/.test(t)) o.naarStand(t); else if (t.trim()) ontvang(t); else $('fr-plak').focus(); }, frbegin() { R = null; naar('begin'); }, frterug() { if (R.l.length) naar('lijst'); else { R = null; naar('begin'); } },
        frhond(w) { leeshond(); Z.k = w; Z.naam = ''; Z.plan = null; toon(); }, frandere() { leeshond(); club = null; zout = lot(8); Z.k = 'c:0'; Z.naam = ''; Z.plan = null; toon(); }, frplan(w) { leeshond(); Z.plan = w; toon(); }, frzet: zet, frwijzig(w) { const q = R.l.find(q => q.e === w); if (q) open(q); }, frbij: () => open(),
        frstuur: () => stuur(), frsluit() { const ik = R.ik, oud = R, N = sluit({ ...structuredClone({ ...R, keus: undefined }) }); bak().splice(bak().indexOf(oud), 1); R = Object.assign(N, { zelf: 1, zien: 0, stuur: 0, ik, van: Date.now() }); erbij(R); bewaar(); naar('lijst'); }, frkijk: kijk, frklaar() { $('uitslag').hidden = true; naar('lijst'); }
      }
    };
  }
  return { maak, T, MAX, PLAN, PLANN, WEER, W, kr, pak, pakUit, code, lees, nieuw, samen, veld, van, kan, koers, tijden, loop, sluit, klopt, stand, bericht, namen, rij, afstand, weerTekst, waar, hondNaam, krijg, bak, bewaar, erbij, lot, LOTJE, wis() { D = null; try { localStorage.removeItem(SL); } catch (e) { /* dan niet */ } }, _: { vers() { D = null; vorig.clear(); } } };
})();
if (typeof module !== 'undefined') module.exports = FamilieRen;
