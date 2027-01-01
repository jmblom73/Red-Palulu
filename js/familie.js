/* Met de familie (rapport ronde 2, punt 19). Jeroen koos bij de vraag met wie hij het wil spelen voor "Allebei: eerst de bank, daarna de link", en schreef erbij: "Voor 1 t/m 6 personen".
   Dit bestand heeft het beginblad, de namen die het spel onthoudt en wat de bankavond en de familieren samen delen. De bankavond staat in js/bank.js, de familieren met een link in js/familieren.js. De strip met namen boven de honden is van allebei.
   Alles is los van de kennel: geen geld, geen moeheid, geen uitslagen. Tineke en Esmée doen nooit mee, want Lotje loopt hier wel.
   Bewaard op dit apparaat: { namen: [laatst gebruikte namen], avonden: [{ t: wanneer, n: rennen, l: [[naam, punten, gewonnen rennen, 1 = vaste klant]], w: [winnaars] }] } */
const Familie = (() => {
  const SL = 'red-palulu-familie-1', T = Date.UTC(1989, 5, 18), MAXNAAM = 12, MAXAVOND = 80, BEKEND = ['Opa', 'Oma', 'Papa', 'Mama', 'Oom', 'Tante'];
  const schoon = n => WeekRen.schoon(n).slice(0, MAXNAAM).trim(), heel = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  let D = null;
  const lees = () => {
    if (D) return D; let q = {}; try { q = JSON.parse(localStorage.getItem(SL)) || {}; } catch (e) { /* dan leeg beginnen */ }
    D = { namen: [], avonden: [] }; if (Array.isArray(q.namen)) D.namen = [...new Set(q.namen.map(schoon).filter(Boolean))].slice(0, 12);
    if (Array.isArray(q.avonden)) D.avonden = q.avonden.filter(a => a && Number.isFinite(a.t) && heel(a.n, 1, 9) && Array.isArray(a.l) && a.l.length && a.l.length < 7 && a.l.every(x => Array.isArray(x) && schoon(x[0]) && heel(x[1], 0, 99) && heel(x[2], 0, 9)) && Array.isArray(a.w)).map(a => ({ t: a.t, n: a.n, l: a.l.map(x => [schoon(x[0]), x[1], x[2], x[3] ? 1 : 0]), w: a.w.map(schoon) })).slice(-MAXAVOND); return D;
  };
  const bewaar = () => { try { localStorage.setItem(SL, JSON.stringify(lees())); return true; } catch (e) { return false; } };
  // wie het laatst meedeed, staat vooraan
  const onthoud = l => { const d = lees(); d.namen = [...new Set([...l.map(schoon).filter(Boolean), ...d.namen])].slice(0, 12); bewaar(); };
  const voorstel = bezet => [...new Set([...lees().namen, ...BEKEND])].filter(n => !bezet.includes(n)).slice(0, 8);
  function avond(a) { lees().avonden.push(a); D.avonden = D.avonden.slice(-MAXAVOND); bewaar(); }

  /* ---------- de honden ---------- */
  // een hond zoals hij aan de start hoort: fit, op gewicht, en los van wat er in de kennel met hem aan de hand is
  const fit = (h, id) => { h = structuredClone(h); h.id = id; for (const k of ['inl', 'inzet', 'drachtig', 'pupM', 'geheim', 'vuil', 'rust', 'schors', 'tijd', 'elo']) delete h[k]; return Object.assign(h, { opniv: 1, moe: 0, blessure: 0, vorm: 90, warm: 'rustig', uitslagen: [], kg: Spel.ideaal(h), lc: { t0: T + 1e12, c: 214 } }); };
  const schud = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  /* n honden die zo dicht mogelijk bij elkaar liggen in kracht. Nagemeten (kennelgame/familie): uit een willekeurig veld wint de beste 48 van de 100 rennen en de zwakste 1. Zo is dat 37 en 3, en heeft elk dek kans op punten. mik: de kracht van een hond die al in het veld staat */
  function dicht(pot, mik, n) {
    const l = pot.map(h => [h, Spel.rating(h)]).sort((a, b) => a[1] - b[1] || (a[0].naam < b[0].naam ? -1 : 1)); if (mik != null) return l.sort((a, b) => Math.abs(a[1] - mik) - Math.abs(b[1] - mik)).slice(0, n).map(q => q[0]);
    let b = 0, bs = Infinity; for (let i = 0; i + n <= l.length; i++) { const s = l[i + n - 1][1] - l[i][1]; if (s < bs) { bs = s; b = i; } } return l.slice(b, b + n).map(q => q[0]);
  }
  const weer = (w, uur, tijd, z) => ({ ...(WeekRen.WEER[w][1] ? { valt: WeekRen.WEER[w][1][0], nat: WeekRen.WEER[w][1][1], soort: w, z } : Spel.DROOG), u: WeekRen.UUR[uur][1], dag: WeekRen.TIJD[tijd][1] });

  /* ---------- de namen boven de honden. K.wie = per dek de naam van wie erbij hoort, of '' ---------- */
  let L = null;
  function strip(K) { if (L) { L.v.remove(); L = null; } if (!K) return; const h = document.getElementById('hud'); if (!h || !K.wie?.some(Boolean)) return; const v = document.createElement('div'); v.id = 'wieis'; v.setAttribute('aria-hidden', 'true'); h.append(v); L = { K, v, l: K.wie.map((n, i) => { if (!n) return null; const e = document.createElement('span'); e.className = 'wi' + (n.length > 8 ? ' lang' : ''); e.dataset.d = i; e.textContent = n; v.append(e); return { i, e, b: 0, h: 0 }; }).filter(Boolean) }; }
  // de namen lopen mee boven hun hond, en schuiven omhoog als ze over elkaar zouden vallen
  function stap(K, plek) {
    if (!K.wie) { if (L) strip(null); return; } if (!L || L.K !== K || !L.v.isConnected) strip(K); if (!L) return; const weg = K.wacht > 0 && K.film, zet = [];
    for (const q of L.l) { const p = weg || K.d[q.i].val ? null : plek(q.i, true); if (!q.b) { q.b = q.e.offsetWidth; q.h = q.e.offsetHeight; } if (!p || p[0] < -40 || p[0] > innerWidth + 40 || p[1] < 0 || p[1] > innerHeight + 40) { q.e.style.display = 'none'; continue; } q.e.style.display = ''; zet.push({ q, x: Spel.clamp(p[0], q.b / 2 + 4, innerWidth - q.b / 2 - 4), y: p[1] - 12 }); }
    zet.sort((a, b) => b.y - a.y); zet.forEach((a, n) => { for (let r = 0; r < 6; r++) { const b = zet.slice(0, n).find(b => Math.abs(a.x - b.x) < (a.q.b + b.q.b) / 2 + 3 && Math.abs(a.y - b.y) < a.q.h + 2); if (!b) break; a.y = b.y - a.q.h - 2; } a.q.e.style.transform = `translate(${(a.x - a.q.b / 2).toFixed(1)}px,${(Math.max(a.q.h + 4, a.y) - a.q.h).toFixed(1)}px)`; });
  }

  /* ---------- het beginblad ---------- */
  const TEK = {
    bank: '<svg viewBox="0 0 128 86" aria-hidden="true"><path fill="#2c4a63" d="M0 0h128v86H0z"/><path fill="#21394d" d="M0 64h128v22H0z"/><rect x="8" y="30" width="112" height="34" rx="9" fill="#b5762c"/><path d="M20 32v30M32 32v30M44 32v30M56 32v30M68 32v30M80 32v30M92 32v30M104 32v30" stroke="#99601f" stroke-width="2"/><g fill="#f0c9a0"><circle cx="21" cy="30" r="8"/><circle cx="38" cy="33" r="7"/><circle cx="55" cy="29" r="8"/><circle cx="73" cy="34" r="6.500"/><circle cx="90" cy="30" r="8"/><circle cx="107" cy="32" r="7.500"/></g><path fill="#c4161f" d="M12 41h18v22H12z"/><path fill="#1d57b8" d="M30 42h16v21H30z"/><path fill="#fff" d="M46 40h18v23H46z"/><path fill="#17171a" d="M65 43h16v20H65z"/><path fill="#f2c21a" d="M81 41h18v22H81z"/><path fill="#fff" d="M99 42h17v21H99z"/><path d="M102 42v21M107 42v21M112 42v21" stroke="#17171a" stroke-width="2.500"/><rect x="2" y="44" width="11" height="30" rx="5" fill="#99601f"/><rect x="115" y="44" width="11" height="30" rx="5" fill="#99601f"/><rect x="6" y="60" width="116" height="13" rx="4" fill="#c98a3d"/></svg>',
    link: '<svg viewBox="0 0 128 86" aria-hidden="true"><path fill="#7db4c9" d="M0 0h128v86H0z"/><path fill="#5d9a45" d="M0 58h128v28H0z"/><path fill="#8cbf5a" d="M0 58h128v5H0z"/><g transform="rotate(-7 50 44)"><rect x="18" y="20" width="66" height="44" rx="2" fill="#fffaf0" stroke="#1a1712" stroke-width="2"/><path d="M18 22l33 24 33-24" fill="none" stroke="#1a1712" stroke-width="2"/></g><path d="M62 62c5-13 15-17 27-16 6 0 9-5 15-6l3-5 3 6 8 4-7 5c-3 6-5 9-10 11l7 13M88 62l-6 13M70 60l-10 15M97 62l11 12" fill="none" stroke="#1a1712" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 60c6-12 15-14 26-13 7 0 9-5 15-6l8 4-6 4c-4 7-8 11-16 12-10 0-18 0-27-1z" fill="#d9b98c"/><path d="M80 48h13v12H80z" fill="#c4161f"/></svg>',
    week: '<svg viewBox="0 0 128 86" aria-hidden="true"><path fill="#e9dfc6" d="M0 0h128v86H0z"/><rect x="33" y="12" width="62" height="64" rx="4" fill="#fffaf0" stroke="#1a1712" stroke-width="2.500"/><path fill="#c4161f" d="M33 16q0-4 4-4h54q4 0 4 4v12H33z"/><path d="M46 7v11M82 7v11" stroke="#1a1712" stroke-width="4" stroke-linecap="round"/><g fill="#1a1712" opacity=".3"><path d="M41 36h8v7h-8zM53 36h8v7h-8zM65 36h8v7h-8zM77 36h8v7h-8zM41 48h8v7h-8zM53 48h8v7h-8zM65 48h8v7h-8zM41 60h8v7h-8zM53 60h8v7h-8zM65 60h8v7h-8z"/></g><circle cx="81" cy="58" r="15" fill="#f2c21a" stroke="#1a1712" stroke-width="2.500"/><path d="M81 49v9l6 4" fill="none" stroke="#1a1712" stroke-width="2.500" stroke-linecap="round"/></svg>',
    duo: '<svg viewBox="0 0 128 86" aria-hidden="true"><path fill="#3b6b3f" d="M0 0h128v86H0z"/><path fill="#c9a66b" d="M0 30h128v30H0z"/><path d="M0 30h128" stroke="#fff" stroke-width="3"/><path d="M12 22v16M36 22v16M60 22v16M84 22v16M108 22v16" stroke="#fff" stroke-width="2.500"/><g stroke="#1a1712" stroke-width="2.500"><path d="M12 64q0-12 12-12h16q12 0 12 12v8q0 8-8 8l-6-7H26l-6 7q-8 0-8-8z" fill="#f5c918"/><path d="M76 64q0-12 12-12h16q12 0 12 12v8q0 8-8 8l-6-7H90l-6 7q-8 0-8-8z" fill="#58c7f3"/></g><path d="M23 59v9M18.500 63.500h9M87 59v9M82.500 63.500h9" stroke="#1a1712" stroke-width="3"/><g fill="#1a1712"><circle cx="41" cy="61" r="2.800"/><circle cx="45" cy="67" r="2.800"/><circle cx="105" cy="61" r="2.800"/><circle cx="109" cy="67" r="2.800"/></g></svg>'
  };
  const dagT = t => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long' }).format(new Date(t)), samen = l => l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`;
  function maak(o) {
    const { esc, $ } = o; let blad = '', start = 0; const naarBoven = () => { const b = $('boek').querySelector('.blad'); if (b) b.scrollTop = 0; };
    const G = Object.assign(Object.create(o) /* niet kopiëren: S en hud zijn elke keer anders */, { naarStand(t, j) { LINK?.stil(); BANK.stil(); blad = 'stand'; STAND.in(j); if (t) STAND.krijg(t); $('uitslag').hidden = true; o.toon3d(); o.teken(); naarBoven(); STAND.wijs(); }, naarHub() { LINK?.stil(); blad = 'hub'; $('uitslag').hidden = true; o.toon3d(); o.teken(); naarBoven(); }, ververs(toon) { if (toon) o.toon3d(); o.teken(); }, naarBoven });
    const BANK = Bank.maak(G), LINK = typeof FamilieRen === 'undefined' ? null : FamilieRen.maak(G), STAND = typeof FamilieStand === 'undefined' ? null : FamilieStand.maak(G);
    const kaart = (doe, t, n, x, id, w = '') => `<button id="${id}" data-doe="${doe}"${w ? ` data-w="${w}"` : ''}>${t}<span class="op"><b>${n}</b><small>${x}</small></span></button>`;
    const vak = () => `<section class="vrij famvak"><h2>Met de familie</h2><p>Met zes op de bank, of ieder thuis met een link.</p><div class="rij"><button data-doe="familie" id="v-fam">Samen spelen met de familie</button></div></section>`;
    function hub() {
      const a = STAND ? [] : lees().avonden.slice(-3).reverse(), bezig = BANK.bezig;
      o.boek(`<h1>Met de familie</h1><p>Niets telt mee voor je kennel. Alleen voor de eer.</p>
      <div class="train beginrij famrij">${kaart('bankin', TEK.bank, 'Met zes op de bank', bezig ? `Jullie zijn bezig. ${bezig}` : 'Ieder kiest een dek. Vijf rennen, en dan de beker van de avond. Voor 1 tot en met 6 personen.', 'fam-bank')}${LINK && !o.TV() /* daar kun je geen berichtje sturen of openen */ ? kaart('linkin', TEK.link, 'Familieren met een link', LINK.regel(), 'fam-link') : ''}${kaart('week', TEK.week, 'Ren van de week', 'Iedereen loopt deze week dezelfde ren. Wie is het snelst?', 'fam-week')}${kaart('famduo', TEK.duo, 'Met twee aan het stuur', 'Twee spelers op één scherm, elk met een eigen hond en eigen knoppen.', 'fam-duo')}</div>
      ${STAND ? STAND.vak() : ''}${a.length ? `<section class="vrij"><h2>De laatste avonden</h2><ul class="famavond">${a.map(q => `<li><span>${dagT(q.t)}</span><b>${esc(samen(q.w))}</b><em>${q.l.find(x => x[0] === q.w[0])?.[1] ?? ''} punten</em></li>`).join('')}</ul></section>` : ''}
      <section><div class="rij"><button data-doe="famuit">${start ? 'Terug naar het beginscherm' : 'Terug naar de vrije modus'}</button></div></section>`, '', false);
    }
    return {
      vak, get open() { return !!blad; }, /* op de telefoon het hele scherm: tijdens het kiezen moeten alle zes de honden in beeld passen */ get vol() { return blad === 'bank' ? BANK.vol : blad === 'link' && !!LINK.vol || blad === 'stand' && STAND.vol; }, get BANK() { return BANK; }, get LINK() { return LINK; },
      // wat het scherm over de ren moet weten: welke baan, en of het regent
      ev: () => (blad === 'bank' ? BANK : blad === 'link' ? LINK : null)?.ev() || null, kop: () => blad === 'bank' ? 'Met zes op de bank' : blad === 'link' ? 'Familieren' : blad === 'stand' ? 'De familiestand' : 'Met de familie',
      scherm() { if (blad === 'bank') return BANK.scherm(); if (blad === 'link') return LINK.scherm(); if (blad === 'stand') return STAND.scherm(); return hub(); }, toon() { const l = (blad === 'bank' ? BANK : blad === 'link' ? LINK : null)?.honden() || []; if (l.length) o.toonH(l[0], l.slice(1)); else o.toonH(o.lotje(), []); },
      in(van) { start = van ? 1 : 0; blad = 'hub'; }, sluit() { blad = ''; BANK.stil(); LINK?.stil(); strip(null); }, link(tekst) { if (STAND && /stand=/.test(tekst)) return G.naarStand(tekst); if (!LINK) return; blad = 'link'; LINK.krijg(tekst); }, naarLink() { blad = 'link'; },
      // een stap terug. Waar: dan is dit blad dicht en gaat het scherm zelf verder
      terug() { if (blad === 'hub') { blad = ''; return true; } if ((blad === 'bank' ? BANK : blad === 'stand' ? STAND : LINK).terug()) return false; G.naarHub(); return false; }, get start() { return start; },
      DOE: { bankin() { blad = 'bank'; BANK.in(); }, linkin() { blad = 'link'; LINK.in(); }, famhub: G.naarHub, famstand() { G.naarStand(); }, ...BANK.DOE, ...(LINK?.DOE || {}), ...(STAND?.DOE || {}) }
    };
  }
  return { T, MAXNAAM, schoon, lees, bewaar, onthoud, voorstel, avond, fit, schud, dicht, weer, strip, stap, samen, dagT, maak, wis() { D = null; try { localStorage.removeItem(SL); } catch (e) { /* dan niet */ } }, _: { vers() { D = null; }, get L() { return L; } } };
})();
if (typeof module !== 'undefined') module.exports = Familie;
