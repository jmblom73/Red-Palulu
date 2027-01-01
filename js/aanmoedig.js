/* Aanmoedigen op de maat van de galop, en een telefoon die meetrilt: punt 13 en 14 van de werklijst.
   Jeroen koos op 1-1-2027 bij "iets doen in elke ren": "Aanmoedigen langs de reling. Je tikt mee op de maat van de galop. Je hond wordt er niet sneller van, maar een deuk in het zelfvertrouwen is eerder over." Hij schreef erbij: "als alternatief aanbieden t.o.v. de huidige wijze van spelen." Dus kiest de speler: Eén kans per dag (Cruise, Versnelling of Eindboost, zoals het was) of Aanmoedigen.
   De maat is de galop van je eigen hond: één klap per twee sprongen, ongeveer elke halve seconde. Hij komt uit de 3D-hond zelf (h.fase), dus wordt je hond moe, dan gaat ook de maat langzamer.
   Klap je een tijdje goed, dan neemt het publiek het over: eerst Tante Riet, dan de hele reling, dan de hele renbaan. Je hoort het, en de mensen in beeld klappen op dezelfde tel (uK in js/natuur3d.js).
   Slecht klappen kost nooit iets. Aan de ren zelf verandert niets. Wat het met een deuk doet, staat in troost in js/spel.js.
   Alle maten en teksten zijn verzonnen door Claude. */
self.Aanmoedig = (() => {
  const IN = 4 /* zo veel tellen om erin te komen, die tellen niet mee */, TRAP = [0, 4, 10, 18] /* zo vaak op rij goed, en er klappen meer mensen mee */, BEGIN = 1.4 /* vanaf hier loopt de galop gelijk genoeg */, VOET = .06 /* het punt in de sprong waarop een hond zich afzet */, LES = 'red-palulu-aanmoedig';
  const WIE = ['', 'Tante Riet klapt mee', 'De hele reling klapt mee', 'De hele renbaan klapt mee!'];
  const HOE = () => tv() ? 'Druk op OK als de ring dicht is' : vinger() ? 'Tik als de ring dicht is' : 'Spatiebalk, als de ring dicht is';
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), $ = id => document.getElementById(id), tv = () => !!self.Tv?.aan, vinger = () => matchMedia('(pointer:coarse)').matches;
  const aan = () => Instel.get('meedoen') === 'klap';

  /* ---------- de telefoon trilt mee (punt 14): "een tikje op de maat, en een dreun als de klep opengaat". Alleen Android kan dit, een iPhone niet ---------- */
  const Tril = {
    kan: () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && !tv() && vinger(),
    aan: () => Tril.kan() && Instel.get('trilt') !== false && document.visibilityState === 'visible',
    doe(x) { try { navigator.vibrate(x); } catch (e) {} },
    tik() { if (Tril.aan()) Tril.doe(14); },
    dreun() { if (Tril.aan()) Tril.doe([95, 30, 45]); },
    proef() { if (Tril.kan()) Tril.doe([95, 30, 45, 260, 14, 256, 14, 256, 14, 256, 14]); }
  };

  /* ---------- de maat ---------- */
  // eén volger per ren, in K.maat. p = sprongen sinds het begin, w = sprongen per milliseconde op het scherm, k = de laatste tel die voorbij is, af = zo veel later dan de tel tikt deze speler (knop, scherm en mens samen), per = de stand per hond
  const nieuw = (K, klapt) => ({ klapt: !!klapt, i: -1, p: 0, t: K.t, nu: 0, w: 0, o: 0, k: -1, k0: 0, raak: -1, fout: -1, tikken: 0, tikT: -1e5, af: klem(Instel.get('klapaf') ?? (tv() ? 90 : vinger() ? 40 : 25), -130, 220), reeks: 0, niv: 0, nivT: -1e5, koor: 0, tel: 0, gepland: -1, mis: 0, scheef: 0, dubbel: 0, zeg: '', zegT: -1e5, loopt: 0, weg: 0, per: {} });
  const plaats = q => (q.p - VOET + q.o) / 2; // de maat in tellen: een heel getal is een klap
  const duur = q => 2 / q.w; // zo veel milliseconden duurt een tel
  const score = (q, h) => q.per[h.id] ||= { n: 0, raak: 0, top: 0, niv: 0, tikken: 0 };
  const loopt = (K, d) => !!d && K.wacht <= 0 && K.t > BEGIN && !K.stil && !d.f && !d.val && !d.hink && d.v > 6;

  function niveau(q, nu) {
    let n = 0; while (n < 3 && q.reeks >= TRAP[n + 1]) n++; if (n > q.niv) q.nivT = nu; q.niv = n; const P = q.P; if (P) { P.top = Math.max(P.top, q.reeks); P.niv = Math.max(P.niv, n); }
  }
  // een tel gemist: er klappen wat minder mensen mee, meer niet
  function gemist(q, nu) { q.mis++; q.reeks = TRAP[Math.max(0, q.niv - 1)]; niveau(q, nu); }
  // deze tellen zijn voorbij. Een goede klap is al geteld op het moment zelf (in tik), hier komen de gemiste erbij
  function voorbij(q, tot, nu) { while (q.k < tot) { q.k++; if (q.raak === q.k) continue; if (q.k >= q.k0 + IN) { q.P.n++; gemist(q, nu); } else if (q.raak === q.k0) gemist(q, nu); } }

  /* elk beeld. i = welke hond, f = zijn plek in de sprong (0 tot 1, of null), nu = milliseconden. geluid(n, over, v) speelt de klap van n mensen, over zo veel seconden */
  function stap(K, i, f, nu, klapt, geluid) {
    const q = K.maat ||= nieuw(K, klapt); q.klapt = !!klapt;
    const dt = q.nu ? Math.max(0, nu - q.nu) : 0, dK = Math.max(0, K.t - q.t), d = K.d[i]; q.nu = nu; q.t = K.t;
    if (!q.weg && K.wacht <= 0) { q.weg = 1; if (!K.bron) Tril.dreun(); }
    if (q.i !== i) { q.i = i; q.loopt = 0; q.p = f || 0; q.P = null; } // een andere hond, een andere galop
    const ja = loopt(K, d); if (!ja && q.loopt) { q.loopt = 0; klaar(q); }
    q.koor += ((q.loopt && q.klapt ? q.niv / 3 : 0) - q.koor) * Math.min(1, dt / 350);
    if (!d) return q;
    const s = Hond3D.tempo(d.v, K.ras), ver = q.p + dK * s, p = f == null ? ver : Math.round(ver - f) + f; q.p = Math.max(q.p, p); // de som zegt ongeveer hoe ver hij is, de 3D-hond precies
    if (dt > 0 && dt < 900 && dK > 0) { const w = s * dK / dt; q.w = q.w ? q.w + (w - q.w) * Math.min(1, dt / 300) : w; }
    if (!ja || !q.w) return q;
    if (!q.loopt) { q.loopt = 1; q.k = Math.floor(plaats(q)); q.k0 = q.k + 1; q.raak = q.fout = q.gepland = q.k; q.reeks = q.niv = 0; if (q.klapt) q.P = score(q, d.h); }
    const T = duur(q), b = plaats(q), ruim = Spel.REG.AANMOEDIG.ruim; q.tel = b;
    if (q.klapt) voorbij(q, Math.floor(b - q.af / T - ruim), nu);
    // de volgende tel staat al klaar, dan klinkt hij precies op tijd
    const volg = Math.floor(b) + 1, over = (volg - b) * T; if (over < Math.max(95, dt * 1.5) && q.gepland < volg) {
      q.gepland = volg; setTimeout(() => { if (q.loopt) Tril.tik(); }, Math.max(0, over - 14));
      if (q.klapt && geluid) { if (q.niv) geluid([0, 5, 16, 42][q.niv], over / 1000, [0, .22, .5, .85][q.niv]); else if (q.mis < 8) geluid(1, over / 1000, .15); } // wie nog niet meeklapt, hoort zacht één paar handen. Klapt hij helemaal niet, dan houdt dat op
    }
    return q;
  }
  // de speler klapt. Geeft 'raak', 'vroeg', 'laat' of niets
  function tik(K, nu) {
    const q = K.maat; if (!q || !q.loopt || !q.klapt || !q.w) return ''; const T = duur(q), wacht = nu - q.tikT; if (wacht < 90) return ''; q.tikT = nu; q.tikken++; q.P.tikken++; q.mis = 0;
    const e0 = plaats(q) + klem(nu - q.nu, -200, 400) / T - q.af / T, k = Math.round(e0), e = e0 - k; let uit;
    if (Math.abs(e) <= Spel.REG.AANMOEDIG.ruim && k > q.k && q.fout !== k) { uit = 'raak'; if (q.raak !== k) { voorbij(q, k - 1, nu); q.raak = k; if (k >= q.k0 + IN) { q.P.raak++; q.P.n++; } q.reeks++; niveau(q, nu); } q.scheef = 0; }
    else { uit = e < 0 ? 'vroeg' : 'laat'; const f = Math.abs(e) > .3 ? Math.floor(e0) + 1 : k; if (q.raak !== f) q.fout = f; /* wie twee keer zo snel klapt, raakt zo niet vanzelf elke tel */ q.scheef = Math.abs(e) > .3 && Math.abs(wacht / T - 1) < .3 ? q.scheef + 1 : 0; }
    q.dubbel = wacht < T * .68 ? q.dubbel + 1 : 0;
    if (Math.abs(e) <= .3) q.af = klem(q.af + .09 * e * T, -130, 220); // wie er verder naast zit, klapt op de andere sprong, en daar valt geen vertraging uit te leren
    if (q.scheef >= 3) { q.o ^= 1; q.scheef = 0; q.k = Math.floor(plaats(q) - q.af / T - Spel.REG.AANMOEDIG.ruim); q.raak = q.fout = -1; q.gepland = Math.floor(plaats(q)); } // hij klapt netjes op de andere sprong: dan gaat de ring met hem mee
    q.zeg = uit; q.zegT = nu; return uit;
  }
  function klaar(q) { if (q.klapt && q.P && q.P.raak >= 8) Instel.zet('klapaf', Math.round((q.af + (Instel.get('klapaf') ?? q.af)) / 2)); }

  /* ---------- na de ren ---------- */
  // wat telt mee voor deze kennel: de langste rij, en hoe vaak de hele renbaan meeklapte (js/uitdagingen.js)
  function na(S, K) { const q = K.maat; if (!q || K.bron) return; for (const id in q.per) { const P = q.per[id]; if (!P.tikken || !P.n) continue; const z = S.aanm = S.aanm || { n: 0, top: 0, vol: 0, best: 0 }; z.n++; z.top = Math.max(z.top, P.top); if (P.niv === 3) z.vol++; if (P.n >= 10) z.best = Math.max(z.best, Math.round(P.raak / P.n * 100)); } }
  const stand = (K, h) => { const P = K.maat?.per?.[h.id]; return P && P.tikken && P.n ? P : null; };
  // de regel onder Hoe liep het? r = de uitslag van deze hond, met r.troost als er iets met een deuk gebeurde
  function verslag(K, h, r, esc) {
    const P = stand(K, h); if (!P) return ''; const R = Spel.REG.AANMOEDIG, p = P.raak / P.n, naam = h.echt ? 'Lotje' : esc(h.naam), t = h.sekse === 'teef', haar = t ? 'haar' : 'zijn', ze = t ? 'ze' : 'hij', q = r?.troost;
    const hoe = p >= R.raak ? `${naam} hoorde jou boven iedereen uit.` : p >= R.half ? `${naam} spitste ${haar} oren.` : `${naam} keek even om. Kijk de volgende keer naar de ring, of luister naar de eerste klap.`;
    const deuk = !q ? '' : q.nu ? ` De deuk in ${haar} zelfvertrouwen duurt nog ${q.nu} ${q.nu === 1 ? 'dag' : 'dagen'} in plaats van ${q.was}.` : q.vers ? ` ${ze[0].toUpperCase() + ze.slice(1)} werd gehinderd, maar hield er door jou geen deuk in het zelfvertrouwen aan over.` : ` De deuk in ${haar} zelfvertrouwen is meteen over.`;
    return `Je klapte ${P.raak} van de ${P.n} keer op de maat. ${P.niv === 3 ? 'De hele renbaan klapte mee. ' : P.niv === 2 ? 'De hele reling klapte mee. ' : ''}${hoe}${deuk}`;
  }

  /* ---------- in beeld ---------- */
  const HAND = '<path d="M-7.2 2.500V-9.600a2.200 2.200 0 0 1 4.400 0V-3V-13.200a2.300 2.300 0 0 1 4.600 0V-3V-12a2.250 2.250 0 0 1 4.500 0V-1.500V-8.200a2.100 2.100 0 0 1 4.200 0V6c0 6-3.600 10-9.300 10-3.900 0-6.200-1.500-8.200-4.900L-12.800 4.400c-1.700-2.900 1.600-5.200 3.700-2.900z"/>';
  const HANDEN = `<svg class="handen" viewBox="-26 -24 52 48" aria-hidden="true"><g class="vonk"><path d="M0-22v5M-9-20l2.500 4.500M9-20l-2.500 4.500"/></g><g class="l"><g transform="translate(-3 3) rotate(14)">${HAND}</g></g><g class="r"><g transform="translate(3 3) scale(-1 1) rotate(14)">${HAND}</g></g></svg>`;
  const knop = (id, toets) => `<div id="${id}" class="keuze aanm"><small class="koor" hidden></small><button id="aanmknop" type="button" data-doe="aanm" aria-label="Klap mee op de maat van de galop"><i class="kring"></i>${HANDEN}<b>Straks</b>${toets ? `<kbd>${toets}</kbd>` : ''}</button></div>`;
  const geleerd = n => { try { const x = +localStorage.getItem(LES) || 0; if (n) localStorage.setItem(LES, x + n); return x; } catch (e) { return 9; } };
  const zet = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
  let oudW = null;
  // wijzer = het gele teken boven je hond: dat klopt mee, zodat je naar je hond kunt blijven kijken
  function beeld(K, nu, wijzer) {
    const q = K.maat, w = document.querySelector('#hud .aanm'); if (!q || !w) return; if (oudW !== w) { oudW = w; w.les = geleerd() < 2; }
    const b = w.querySelector('button'), m = q.loopt ? plaats(q) - Math.floor(plaats(q)) : 0, slag = q.loopt ? Math.exp(-m * duur(q) / 110) : 0;
    w.style.setProperty('--m', m.toFixed(3)); w.style.setProperty('--slag', slag.toFixed(3)); if (wijzer) wijzer.style.setProperty('--klop', (1 + .26 * slag).toFixed(3));
    const vers = nu - q.zegT < 420 ? q.zeg : ''; if (w.dataset.zeg !== vers) w.dataset.zeg = vers; const st = q.loopt ? 'aan' : q.P ? 'klaar' : 'straks'; if (w.dataset.st !== st) w.dataset.st = st;
    const P = q.P; zet(b.querySelector('b'), st === 'straks' ? 'Straks' : st === 'klaar' ? P.n && P.tikken ? `${P.raak} van ${P.n}` : 'Klaar' : vers === 'vroeg' ? 'Te vroeg' : vers === 'laat' ? 'Te laat' : q.reeks >= 3 ? `${q.reeks} op rij` : 'Klap mee');
    const koor = w.querySelector('.koor'), les = q.loopt && (q.dubbel >= 3 ? 'Rustig aan: één klap per ring' : w.les && P && P.raak < 4 ? HOE() : ''), x = les || (q.loopt && q.niv && nu - q.nivT < 2600 ? WIE[q.niv] : ''); koor.hidden = !x; if (x) zet(koor, x); if (w.les && st === 'klaar' && P.raak >= 4) { w.les = false; geleerd(1); }
    w.dataset.niv = q.loopt ? q.niv : 0; return w.id === 'boost' ? x : ''; // in de ruime weergave zegt de omroeper het
  }
  return { aan, Tril, stap, tik, beeld, knop, na, stand, verslag, HANDEN, TRAP, IN, nieuw, plaats, duur };
})();
