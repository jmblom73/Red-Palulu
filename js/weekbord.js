/* Al je honden op één bord (rapport ronde 2, punt 16; Jeroen koos "Doen", 1-1-2027): "Training en voer kies je nu hond voor hond. Op een weekbord staan ze onder elkaar, met één tik per hond."
   Weekbord: wat de tip is en waarom. De tip rekent met dezelfde getallen als train() in js/spel.js, zodat hij klopt met wat er echt gebeurt. Nagemeten met bordtip.js (test-tv/punt-16).
   WeekbordScherm: het krijtbord zelf, met per hond een magneet. De opmaak staat in css/weekbord.css */
const Weekbord = (() => {
  const RIJ = ['fiets', 'bal', 'sok', 'bocht', 'samen', 'mix', 'rust'], ETEN = ['brok', 'vlees', 'pasta', 'soep', 'klein'], DAG = Spel.DAG;
  // moe: hoger dan dit mag de hond bij de volgende wedstrijd niet zijn. zelf: een oefening die je zelf kunt spelen, gaat voor bij gelijke winst. uit: minder leert hij hooguit, dan is hij uitgeleerd. waard: zoveel rennen van de 100 is een blijvend punt kracht waard. kas: met minder geld raden we geen vers vlees aan
  const TIP = { moe: 45, zelf: 1.15, uit: .1, waard: 60, kas: 100, les: 60 };
  const honden = S => S.honden.filter(h => !h.pensioen), mag = S => !!S && !S.vrij && !S.oefen && !S.einde && S.i < Spel.slot(S) && honden(S).length > 1 && Groei.open(S, 'training');
  /* hoe de hond er op de volgende kalenderdag bij staat met deze training en dit voer: wat hij leert, hoe moe hij is en wat dat hem kost (rennen van de 100) */
  function straks(S, h, tr = h.training, eten = h.voeding) {
    const q = Spel.KAL[S.i + 1]; if (!q || S.i >= Spel.slot(S)) return null;
    const L = Spel.REG.LEER, x = { ...h, training: tr, voeding: eten }, M = Spel.moeStraks(S, x), f = Math.min(3.2, (q.t - S.t) / DAG / 14), T = Spel.TRAINING[tr] || Spel.TRAINING.mix, E = Spel.VOEDING[eten] || Spel.VOEDING.brok, m = Spel.maanden(h, q.t), w = Object.fromEntries(Spel.EK.map(e => [e, 0]));
    if (m >= 5 && !(h.blessure > 0)) { const p = Spel.teLeren(h, q.t), keer = L.tempo * f * (m < 15 ? L.jong : 1) * (M.rust > L.moeVan ? L.moeLeert : 1) * Leven.zinIn(h, tr) * (1 + Spel.speelWinst(x)) * Leven.extraLes(S, x) * Hek.les(x); for (const e in T.e) w[e] = p[e] * T.e[e] * (E.e[e] || E.a) * keer; }
    const V = Spel.REG.RUSTVORM, vorm = Spel.clamp(h.vorm + (E.vorm || 0) * f + (tr === 'rust' ? -V.af : 7) * f, tr === 'rust' ? Math.min(h.vorm, V.min) : 0, 100), over = Spel.over(h) + L.kg * (E.kcal - T.eet) * Math.min(f, 1.7), d = Spel.dagKost({ ...x, moe: M.na, vorm, kg: Spel.ideaal(h) * (1 + over) });
    return { moe: M.na, w, leert: Spel.totaal(w), over, kost: d.moe + d.vorm + d.kg };
  }
  // welke training? Eerst wat moet (licentie, blessure, te moe), dan een raad die al op zijn kaart staat, dan waar hij het meest van leert
  function tip(S, h) {
    if (h.blessure > 0) return { k: 'rust', w: 'bles' }; if (Spel.maanden(h, Spel.KAL[S.i + 1]?.t || S.t) < 5) return null; if (h.rondjes > 0) return { k: 'samen', w: 'rondjes' };
    const l = RIJ.filter(t => t !== 'rust').map(k => ({ k, ...straks(S, h, k) })); if (l[0].moe == null) return null; const kan = l.filter(x => x.moe <= TIP.moe); if (!kan.length) return { k: 'rust', w: 'moe' };
    const raad = h.raad && kan.find(x => x.k === h.raad.tr); if (raad) return { k: raad.k, w: 'raad' };
    const les = h.les && S.t - h.les.t < TIP.les * DAG && Leven.zinIn(h, h.les.w) >= .8 && kan.find(x => x.k === h.les.w); if (les) return { k: les.k, w: 'les' };
    const punt = x => x.leert * (x.k === 'mix' ? 1 : TIP.zelf), b = kan.sort((a, c) => punt(c) - punt(a))[0]; if (b.leert < TIP.uit) return { k: 'mix', w: 'uit' };
    return { k: b.k, w: 'leert', e: Spel.EK.reduce((a, e) => b.w[e] > b.w[a] ? e : a, Spel.EK[0]) };
  }
  // welk voer, bij de training die hij nu heeft
  function voer(S, h) {
    if (Spel.maanden(h, Spel.KAL[S.i + 1]?.t || S.t) < 5) return null; if (h.blessure > 0) return { k: 'brok', w: 'goed' }; const o = Spel.over(h); if (o > .025) return { k: 'klein', w: 'zwaar' };
    const l = ETEN.filter(v => v !== 'klein' && !(Spel.VOEDING[v].geld && S.kas < TIP.kas)).map(k => ({ k, ...straks(S, h, h.training, k) })); if (l[0].kost == null) return null;
    const punt = x => x.leert * TIP.waard - x.kost, b = l.sort((a, c) => punt(c) - punt(a))[0]; return { k: b.k, w: b.k === 'pasta' ? (o < -.012 ? 'mager' : 'duur') : b.k === 'soep' ? 'moe' : b.k === 'vlees' ? 'vlees' : 'goed' };
  }
  return { RIJ, ETEN, TIP, honden, mag, straks, tip, voer };
})();

/* ---------- het bord zelf. G zijn de gereedschappen uit js/scherm.js ---------- */
self.WeekbordScherm = G => {
  const W = Weekbord, { esc, kom, gulden } = G, $ = id => document.getElementById(id), rond = Math.round, kl = s => s[0].toLowerCase() + s.slice(1), gr = s => s[0].toUpperCase() + s.slice(1);
  let vak = 'training', zeg = '', weer = null, plek = null; // zeg: de regel onder het bord. weer: hoe het hing voor de laatste keer alles tegelijk. plek: waar de magneten hingen, om ze te laten schuiven
  const naam = h => h.echt ? 'Lotje' : h.naam, zij = h => h.sekse === 'teef' ? 'ze' : 'hij', krijt = d => `<svg class="wbi" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, KOM = '<path d="M3 13h18l-2.200 6.500H5.200z"/>';
  const KOL = {
    fiets: ['Fiets', '<circle cx="5.800" cy="16" r="4"/><circle cx="18.200" cy="16" r="4"/><path d="M5.800 16 9.500 8.500h6.300l2.400 7.500M9.500 8.500l3.500 7.500H5.800M7.800 6h3.400M15.800 8.500l-.9-3h2.800"/>'],
    bal: ['Bal', '<circle cx="12" cy="12" r="8.600"/><path d="M5.400 6.600c4 3 4 7.800 0 10.800M18.600 6.600c-4 3-4 7.800 0 10.800"/>'],
    sok: ['Sok', '<path d="M8.500 3h6.800v9l3.700 3.600c2.200 2.400.4 5.600-2.600 5.400-1.700-.1-2.800-1-4.200-2.400l-3-3c-1-1-1.300-2-1.100-3.600zM8.500 6.200h6.800"/>'],
    bocht: ['Bocht', '<path d="M3.500 20.500V12a8.500 8.500 0 0 1 17 0v8.500M9 20.500V12a3 3 0 0 1 6 0v8.500M12 3.500v1.600M5.700 7.600l1.300 1M18.300 7.600l-1.300 1"/>'],
    samen: ['Groep', '<path d="M2.500 17.500 8 15l2.200-4 2 .2 1 4.800c.2 2.300-1.300 3.700-3.400 3.700l-2.600-1.400zM10.800 8.700 15.500 6.600l2-3.600 1.900.2 1.100 4.600c.3 2.200-1.100 3.600-3.100 3.600"/>'],
    mix: ['Mix', '<path d="M3.500 7h4l8.500 10h4.500M3.500 17h4l2.600-3M13.600 10 16 7h4.500M18 4.400 20.600 7 18 9.600M18 14.400 20.600 17 18 19.600"/>'],
    rust: ['Rust', '<path d="M17.500 15.500A7.800 7.800 0 1 1 9.300 5a6.300 6.300 0 0 0 8.200 10.500zM14 3.500h4.200L14 8.700h4.200"/>'],
    brok: ['Brok', KOM + '<path d="M7.500 10h.01M11 8.300h.01M14.500 9.800h.01M17.500 10.400h.01M12.700 5.600h.01" stroke-width="2.800"/>'],
    vlees: ['Vlees', '<path d="m8.700 15.300 6.600-6.600M8.700 15.300a2.400 2.400 0 1 1-3.800-1.200 2.400 2.400 0 1 1 1.300-4.300M15.300 8.700a2.400 2.400 0 1 1 3.800 1.200" style="display:none"/><path d="M9 11.500 14.200 6.300a2.500 2.500 0 1 1 4.300-1.600 2.500 2.500 0 1 1-1.200 4.700L12.100 14.600M9 11.500a2.500 2.500 0 1 0-4.300 2 2.500 2.500 0 1 0 2.300 4.300 2.500 2.500 0 1 0 5.100-3.200"/>'],
    pasta: ['Pasta', KOM + '<path d="M5.500 12.500c-.4-4.700 4.200-5 4.300 0M8.700 12.500c-.4-6.300 5-6.300 5 0M12.800 12.500c0-5 4.800-4.700 4.600 0"/>'],
    soep: ['Soep', KOM + '<path d="M8.500 10c-1.600-2 1.600-3.200 0-5.500M12.500 10c-1.600-2 1.600-3.200 0-5.500M16.500 10c-1.600-2 1.600-3.200 0-5.500"/>'],
    klein: ['Klein', '<path d="M7.500 15h9l-1.300 4.500H8.800zM12 4.500v7M9 8.700l3 3 3-3"/>']
  };
  const soort = () => vak === 'voer' ? { veld: 'voeding', rij: W.ETEN, T: Spel.VOEDING, tip: W.voer } : { veld: 'training', rij: W.RIJ, T: Spel.TRAINING, tip: W.tip };
  /* de magneet: de kop van je eigen hond, uitgesneden uit zijn foto. HONDHALS zegt waar de hals zit: links daarvan is de kop */
  function magneet(h) {
    const v = Spel.vacht(h.gen, h.zaad), f = G.beeld(v, h), q = f ? null : G.plaat(v, h); /* een pup: een plaatje van de 3D-hond (js/hondplaat.js) */ if (q) return `<span class="wbm" data-h="${h.id}" style="${Hondplaat.kop(q)}"></span>`; const p = f && (HONDHALS[f] || [185, 192, 283, 112]); if (!f) return `<span class="wbm kaal" data-h="${h.id}" style="background:${G.verf(v)}"><b>${esc(naam(h)[0])}</b></span>`;
    const [b, a] = HONDBEELD[f], z = Math.max(p[2], p[1]) * 1.13, x = p[2] / 2 - z / 2, y = p[1] / 2 - z / 2 + z * .03, d = n => (n / z).toFixed(3);
    return `<span class="wbm" data-h="${h.id}" style="background-image:url(img/honden/hond-${f}.webp);background-size:calc(var(--m)*${d(b)}) calc(var(--m)*${d(a)});background-position:calc(var(--m)*${d(-x)}) calc(var(--m)*${d(-y)})"></span>`;
  }
  const rest = h => Math.max(1, Math.ceil(h.blessure / 7)), maand = h => Spel.maanden(h, G.S.t);
  function staat(h) { // rechts van de naam: hoe hij ervoor staat
    const L = Spel.loops(h, G.S.t);
    if (h.blessure > 0) return `<span class="wbs heet">geblesseerd, nog ${rest(h)} ${rest(h) === 1 ? 'week' : 'weken'}</span>`;
    if (vak === 'voer') { const o = Spel.over(h), m = maand(h); return `<span class="wbs${m >= 12 && (o > .025 || o < -.035) ? ' heet' : ''}">${kom(h.kg, 1)} kg, ${m < 12 ? 'groeit nog' : o > .025 ? 'te zwaar' : o < -.035 ? 'te mager' : o < -.018 ? 'aan de magere kant' : 'goed'}</span>`; }
    if (maand(h) < 5) return '<span class="wbs">nog te jong om te leren</span>'; const M = Spel.moeStraks(G.S, h);
    return `<span class="wbs${M && M.na > W.TIP.moe ? ' heet' : ''}">${h.drachtig ? 'drachtig, ' : L.fase === 'loops' ? 'loops, ' : ''}moe <b>${rond(h.moe)}</b>${M ? `<i aria-label="straks">→</i><b>${rond(M.na)}</b>` : ''}</span>`;
  }
  function reden(h, q) { // waarom is dit de tip?
    const n = naam(h), z = zij(h); if (vak === 'voer') return { zwaar: `${n} is te zwaar`, mager: `${n} wordt anders te mager`, duur: 'zo leert ' + z + ' sneller uithouding', moe: `zo is ${z} eerder uitgerust`, vlees: `zo leert ${z} sneller starten en hard lopen`, goed: 'meer is niet nodig' }[q.w];
    return { bles: 'eerst moet de blessure over zijn', rondjes: `nog ${h.rondjes} keer goed rond en ${z} heeft de licentie terug`, moe: `anders is ${z} te moe bij de volgende wedstrijd`, raad: h.raad && `dat zei ${h.raad.van} aan het hek`, les: h.les && Spel.BANEN[h.les.b] && `dat bleek na de ren in ${Spel.BANEN[h.les.b].n}`, leert: q.e && `daar kan ${z} nog het meest van leren`, uit: `${z} kan bijna alles al, en zo blijft het leuk` }[q.w] || 'dat bleek na de laatste ren';
  }
  function verhaal(h) { // de regel onder het bord, over de hond die je net verhing
    const { T, veld, tip } = soort(), k = h[veld], q = tip(G.S, h), n = naam(h), x = T[k], M = vak === 'training' && Spel.moeStraks(G.S, h), goed = q && q.k === k; let s = `<b>${esc(n)}: ${kl(x.n)}.</b> `;
    if (vak === 'voer') s += `${x.plus}. ${x.geld ? `Kost ${gulden(x.geld)} per wedstrijd. ` : ''}`; else s += h.blessure > 0 ? `${gr(zij(h))} leert pas weer als de blessure over is. ` : M && M.na > W.TIP.moe && k !== 'rust' ? `Pas op: dan is ${zij(h)} te moe bij de volgende wedstrijd. ` : `${x.x} ${Leven.zinIn(h, k) < 1 && maand(h) >= 5 ? 'Het wordt wel een sleur. ' : ''}`;
    return s + (!q ? '' : goed ? `★ Goede keus: ${esc(reden(h, q))}.` : `★ Tip: ${kl(T[q.k].n)}, ${esc(reden(h, q))}.`);
  }
  const vrienden = () => { const l = W.honden(G.S).filter(h => h.band && maand(h) >= 5 && !(h.blessure > 0)); for (const a of l) for (const b of l) if (a.id < b.id && a.band[b.id] >= Leven.BAND.vriend) return [a, b, a.training === 'samen' && b.training === 'samen']; return null; };
  function onder() {
    if (zeg) return zeg; const v = vak === 'training' && vrienden(); if (v) return `♥ ${esc(naam(v[0]))} en ${esc(naam(v[1]))} zijn vriendjes. ${v[2] ? 'Ze trainen samen in de groep en leren daar' : 'Hangen ze allebei bij Groep, dan leren ze'} ${rond((Leven.BAND.les - 1) * 100)}% meer.`;
    return `★ is de tip. Tik op een vakje en de magneet verhuist. ${TV() ? 'Kies' : 'Tik op'} een plaatje bovenaan, dan doet iedereen mee.`;
  }
  const TV = () => document.documentElement.hasAttribute('data-tv');
  function blad() {
    const S = G.S; if (G.plek() !== 'thuis' || !W.mag(S)) return false; if (vak === 'voer' && !Groei.open(S, 'voeding')) vak = 'training'; if (!S.bordzien) { S.bordzien = 1; G.bewaar(); }
    const { veld, rij, T, tip } = soort(), l = W.honden(S), n = G.hierna(), tips = l.map(h => tip(S, h)), los = l.filter((h, i) => tips[i] && tips[i].k !== h[veld]).length, vlees = l.filter(h => h.voeding === 'vlees').length, eten = Groei.open(S, 'voeding');
    G.boek(`<div class="wb${l.length > 4 ? ' vol' : ''}" data-n="${rij.length}"><div class="wbt"><h2>Weekbord</h2><p>${n ? `tot ${G.dag(n.t)}<span>, ${Spel.BANEN[n.baan].n}</span>` : 'in de winter'}</p>
      ${eten ? `<div class="wbv" role="group" aria-label="Wat wil je kiezen?">${[['training', 'Training'], ['voer', 'Voer']].map(([k, x]) => `<button id="wbv-${k}" data-doe="wbvak" data-w="${k}" aria-pressed="${vak === k}">${x}</button>`).join('')}</div>` : ''}</div>
      <div class="wbr wbh">${rij.map(k => `<button id="wba-${k}" data-doe="wbelk" data-w="${k}" aria-label="Iedereen: ${kl(T[k].n)}">${krijt(KOL[k][1])}<span>${KOL[k][0]}</span>${T[k].geld ? `<small>${gulden(T[k].geld)}</small>` : ''}</button>`).join('')}</div>
      ${l.map((h, i) => `<section class="wbhond" id="wbh-${h.id}"><p class="wbn"><button id="wbn-${h.id}" data-doe="wbhond" data-w="${h.id}" aria-label="De kaart van ${esc(naam(h))}">${esc(naam(h))}</button>${staat(h)}</p><div class="wbr" role="group" aria-label="${vak === 'voer' ? 'Voer' : 'Training'} van ${esc(naam(h))}">${rij.map(k => `<button id="wb-${h.id}-${k}" data-doe="wbzet" data-w="${h.id}:${k}" aria-pressed="${h[veld] === k}" aria-label="${esc(T[k].n)}${tips[i]?.k === k ? ', de tip' : ''}">${h[veld] === k ? magneet(h) : ''}${tips[i]?.k === k ? '<i class="wbster" aria-hidden="true">★</i>' : ''}</button>`).join('')}</div></section>`).join('')}
      <p class="wbz${zeg ? ' vers' : ''}" aria-live="polite">${onder()}</p><div class="wbl" aria-hidden="true"><i></i><i></i><i></i><b></b></div></div>
      ${vak === 'voer' ? `<p class="klein wbkas">${vlees ? `Vers vlees kost nu ${gulden(vlees * Spel.VOEDING.vlees.geld)} per wedstrijd. ` : ''}In kas: <b>${gulden(S.kas)}</b>.</p>` : ''}
      <div class="rij wbk">${los ? `<button id="wbtips" class="stil" data-doe="wbtips">★ Alle tips overnemen</button>` : '<p class="klein">Alle magneten hangen op de tip.</p>'}${weer?.vak === vak ? '<button id="wbweer" class="stil" data-doe="wbweer">Toch niet</button>' : ''}</div>`, G.voet());
    schuif(); return true;
  }
  /* de magneten schuiven naar hun nieuwe plek. Met Rustig beeld hangen ze er meteen */
  const meet = () => { plek = new Map([...document.querySelectorAll('.wbm')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.h, [r.left, r.top, vak]]; })); };
  function schuif() {
    const oud = plek; plek = null; if (!oud || Instel.get('rustig')) return;
    for (const e of document.querySelectorAll('.wbm')) { const p = oud.get(e.dataset.h); if (!p || p[2] !== vak || !e.animate) continue; const r = e.getBoundingClientRect(), dx = p[0] - r.left, dy = p[1] - r.top; if (Math.abs(dx) < 2 || Math.abs(dy) > 30) continue; e.animate([{ transform: `translate(${dx}px,${dy}px) scale(1)` }, { transform: `translate(${dx * .5}px,${dy * .5 - 4}px) scale(1.120) rotate(${dx > 0 ? -9 : 9}deg)`, offset: .5 }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.3,.7,.3,1)' }); }
  }
  const hondje = id => G.S.honden.find(h => h.id === id), geldOk = (h, k) => { const p = Spel.VOEDING[k]?.geld; return !p || vak !== 'voer' || h.voeding === k || G.S.kas >= p * (1 + W.honden(G.S).filter(x => x !== h && x.voeding === k).length); };
  function hang(h, k) { if (!geldOk(h, k)) return false; h[soort().veld] = k; return true; }
  const onthoud = () => { const { veld } = soort(); weer = { vak, w: Object.fromEntries(W.honden(G.S).map(h => [h.id, h[veld]])) }; }, klaar = () => { meet(); G.bewaar(); G.teken(); };
  return {
    blad, mag: () => G.plek() === 'thuis' && W.mag(G.S), leeg() { zeg = ''; weer = null; vak = 'training'; },
    // de knop vooraan in de rij met je honden
    pil: () => `<button id="bordpil" class="wbpil" data-doe="bord"><svg viewBox="0 0 30 24" aria-hidden="true"><rect x="1.500" y="1.500" width="27" height="21" rx="2" fill="#213d35" stroke="#a8713a" stroke-width="3"/><circle cx="9" cy="8.500" r="2.600" fill="#f0b429"/><circle cx="20" cy="8.500" r="2.600" fill="#e7e2d0"/><circle cx="14.500" cy="15.800" r="2.600" fill="#d8453b"/></svg><span class="lang">Weekbord</span><span class="kort">Bord</span>${G.S.bordzien ? '' : '<em class="nw">nieuw</em>'}</button>`,
    // op Mijn honden, tussen twee wedstrijden: wie doet wat, in krijt. Dit kwam in de plaats van een regel per hond
    kaart: () => `<button id="bordkaart" class="wbkaart" data-doe="bord"><b>Weekbord</b><span>${W.honden(G.S).map(h => `<i>${krijt(KOL[h.training]?.[1] || KOL.mix[1])}${esc(naam(h))}</i>`).join('')}</span><small>Training en voer van al je honden</small></button>`,
    DOE: {
      bord() { zeg = ''; weer = null; vak = 'training'; G.naar('bord'); G.teken(); G.boven(); if (TV()) { const h = W.honden(G.S)[0]; $(`wb-${h.id}-${h.training}`)?.focus({ preventScroll: true }); } },
      wbvak(w) { vak = w; zeg = ''; G.teken(); },
      wbzet(w) { const i = w.lastIndexOf(':'), h = hondje(w.slice(0, i)), k = w.slice(i + 1); if (!h) return G.teken(); weer = null; if (!hang(h, k)) zeg = `Voor nog een hond vers vlees zit er te weinig in kas.`; else { zeg = verhaal(h); if (vak === 'voer') Klank.speel('eet', .4); } G.kies(h.id); klaar(); },
      wbelk(k) { const { T } = soort(), l = W.honden(G.S).filter(h => !(h.blessure > 0) && maand(h) >= 4); onthoud(); let mis = 0; for (const h of l) if (!hang(h, k)) mis++; zeg = `<b>Iedereen: ${kl(T[k].n)}.</b> ${vak === 'voer' ? T[k].plus + '.' : T[k].x}${mis ? ` Voor ${mis} ${mis === 1 ? 'hond' : 'honden'} was er te weinig geld.` : ''}`; if (vak === 'voer') Klank.speel('eet', .4); klaar(); },
      wbtips() { const { tip } = soort(); onthoud(); let n = 0; for (const h of W.honden(G.S)) { const q = tip(G.S, h); if (q && q.k !== h[soort().veld] && hang(h, q.k)) n++; } zeg = `<b>★ ${n} ${n === 1 ? 'magneet verhangen' : 'magneten verhangen'}.</b> Tik op een magneet om te lezen waarom.`; klaar(); },
      wbweer() { const { veld } = soort(); if (weer?.vak === vak) for (const h of W.honden(G.S)) if (weer.w[h.id]) h[veld] = weer.w[h.id]; weer = null; zeg = 'Alles hangt weer zoals het hing.'; klaar(); },
      wbhond(id) { G.hond(id); }
    }
  };
};
