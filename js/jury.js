/* Aan de jurytafel (werklijst van Jeroen, 1-1-2027, punt 3): "Heb je clubdienst, dan krijg je drie finishfoto's en zeg jij wie er won. Zit je ernaast, dan staan de eigenaren aan je tafel."
   De foto's zijn 3D, met honden uit de vaste groep tegenstanders. Honden die echt bestaan hebben (h.echt en h.vast) komen er niet op. De foto's horen bij oefenrennen zonder uitslag, dus er verandert niets aan de tijden of de stand.
   De mensen, hun praatjes en de getallen zijn verzonnen door Claude. Dit bestand wordt pas opgehaald als je het nodig hebt (haalMee in js/scherm.js). De waardering en het clubblad staan in js/leven.js (juryBegin, juryKlaar) */
const Jury = (() => {
  const $ = i => document.getElementById(i), N = 3, LANEN = { 2: [.95, 1.6], 3: [.85, 1.45, 2.05] };
  // per foto: hoeveel honden, en hoeveel meter de tweede achter de eerste zit. De laatste foto is soms precies gelijk
  const VORM = [{ n: 2, van: .075, tot: .12 }, { n: 3, van: .04, tot: .065 }, { n: 3, van: .02, tot: .032, gelijk: .2 }];
  let G, S, st = null; const esc = s => G.esc(s), toeval = (a, b) => a + Math.random() * (b - a), kies = l => l[Math.floor(Math.random() * l.length)], schud = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const kort = h => h.naam.replace(/ (van|uit|von|vom|of|du|de la|de) .*$/, ''), cm = m => Math.max(1, Math.round(m * 100)), centi = m => `${cm(m)} centimeter`;
  const GOED = ['Klopt. {w} won met {c}.', '{w} was er {c} eerder. Dat zag de helft van de zaal anders.', 'Dat is {w}, met {c}. Sjaan zet er een krul bij.'], LIJKT = ['Precies gelijk, en jij zag het. Sjaan rekent het na met een liniaal. Het klopt.'];
  const MIS = ['Het was {w}, met {c}. Er schuift achter je een stoel naar achteren.', 'Nee. {w} was er {c} eerder. Ergens in de kantine valt een lepeltje.', 'Dat was {w}, met {c}. De baas van {w} zit twee tafels verderop en heeft het gehoord.'], MISLIJK = ['Ze waren precies gelijk. Nu heb je twee bazen in plaats van een.'];
  // wat de bazen zeggen: wie ten onrechte verloor (boos), en wie ten onrechte won (blij). Eén zin per mens
  const BOOS = { trots: ['{n} heeft nog nooit verloren met een neus. Die neus is namelijk heel lang.', 'Ik heb hier zelf ook een foto van. Er staat een duim op, maar achter die duim ligt {n} voor.'], warm: ['Het geeft niets, hoor. {n} weet het niet eens. Ik wel. De hele week al, straks.', 'Zullen we samen nog één keer kijken? En daarna nog één keer?'], droog: ['Ik ben niet boos. Ik sta hier gewoon.', 'Mijn vrouw zegt dat ik het moet laten rusten. Ze staat buiten met de motor aan.'], stil: ['{b} legt de foto voor je neer. Dan de bril. Dan gaat {hij} zitten.', '{b} zegt niets en wijst. {Hij} wijst al een tijdje.'] };
  const BLIJ = { trots: ['Ik vond het een uitstekende beslissing.', 'Eindelijk eens iemand met verstand van honden.'], warm: ['Ik durfde het niet te zeggen. {n} was tweede. Maar we hebben al getrakteerd.', 'Wij waren zo blij dat we maar niets gezegd hebben.'], droog: ['Ik zag het ook anders. Maar wie ben ik.', '{n} keek zelf ook verbaasd.'], stil: ['{b} steekt {zijn} duim op en loopt snel door.', '{b} drinkt {zijn} koffie in één keer op en gaat.'] };
  const vul = (t, x) => t.replace(/\{(\w+)\}/g, (_, k) => x[k] ?? ''), mens = (w, n) => ({ n, b: w.n, hij: w.v ? 'ze' : 'hij', Hij: w.v ? 'Ze' : 'Hij', zijn: w.v ? 'haar' : 'zijn' });
  // een losse zin zonder naam ervoor is wat iemand zegt
  const zegt = (w, t) => /^\{b\}/.test(t) ? t : `"${t}"`;

  /* ---------- de foto's maken ---------- */
  function honden() { // negen verschillende honden uit de vaste groep, in elk land gelijk en nooit een echte hond
    const l = [], op = new Set(S.honden.map(h => h.id)); for (const kl of ['B', 'C', 'A']) for (const s of ['teef', 'reu']) for (const h of Spel.stel(S, kl, s, 12)) if (!h.echt && !h.vast && !h.land && !op.has(h.id)) { op.add(h.id); l.push(h); } return schud(l);
  }
  function maak() {
    const e = G.ev(), baan = Spel.BANEN[e.baan], weer = G.weer(), pot = honden(); st = { nr: 0, goed: 0, l: [], e, baan, weer };
    for (let i = 0; i < N; i++) {
      const V = VORM[i], d = pot.splice(0, V.n), dek = schud([0, 1, 2, 3, 4, 5]).slice(0, V.n), eerste = Math.floor(Math.random() * V.n), m = toeval(V.van, V.tot), gelijk = V.gelijk && Math.random() < V.gelijk, L = LANEN[V.n], rest = d.map((_, j) => j).filter(j => j !== eerste), twee = kies(rest);
      const q = d.map((h, j) => ({ h, dek: dek[j], m: j === eerste ? 0 : j === twee ? gelijk ? 0 : m : m + toeval(.09, .3), lat: L[j] + toeval(-.06, .06), fase: toeval(0, 1) })), x = toeval(.16, .3), br = [2.2, 2, 1.75][i];
      st.l.push({ q, eerste, twee, m: gelijk ? 0 : m, x, br, u: Toneel.juryfoto(baan, weer, q, { x, br, door: i > 0 }) });
    }
    return st.l.every(f => f.u);
  }

  /* ---------- het scherm ---------- */
  const vak = (x, kl = '') => { const u = $('uitslag'); u.innerHTML = `<div class="jury ${kl}"><div class="in">${x}</div></div>`; u.hidden = false; u.scrollTop = 0; }, kop = () => `<p class="jk"><b>Aan de jurytafel</b><span>foto ${st.nr + 1} van ${N}</span></p>`;
  const beeld = (f, lijn, los = .62) => `<div class="jf" id="jury-foto"><img src="${f.u}" width="1200" height="800" alt="Finishfoto: ${f.q.length === 2 ? 'twee' : 'drie'} honden bijna naast elkaar bij de finish" draggable="false"><i class="jl${lijn === undefined ? '' : ' jrood'}" id="jury-l" style="left:${((lijn ?? los) * 100).toFixed(2)}%"></i>${lijn !== undefined && f.m ? `<i class="jl jtwee" style="left:${((f.x + f.m / f.br) * 100).toFixed(2)}%"></i>` : ''}</div>`;
  function vraag() {
    const f = st.l[st.nr], los = G.TV ? f.x + toeval(.09, .15) : .62; /* op de tv begint de lijn dichter bij de neuzen: dat scheelt veel drukken op de afstandsbediening */ vak(`${kop()}<h2>Wie was er eerst?</h2>${beeld(f, undefined, los)}<label class="js"><span>Schuif de lijn langs de neuzen. De muilkorf telt mee.</span><input type="range" id="jury-s" min="0" max="1000" step="${G.TV ? 5 : 1}" value="${Math.round(los * 200) * 5}" aria-label="Schuif de lijn over de foto"></label><div class="jb">${f.q.map((q, i) => `<button id="jury-${i}" data-doe="jury" data-w="${i}">${G.dek(q.dek)}<span>${esc(kort(q.h))}</span></button>`).join('')}<button id="jury-g" data-doe="jury" data-w="g"><span>Precies gelijk</span></button></div>${st.nr ? '' : '<p class="klein">Het zijn de oefenrennen van vanmorgen. Er hangt geen beker aan. Wel een eigenaar.</p>'}<p class="rij"><button class="stil" data-doe="jury" data-w="weg" data-terug>Laat Sjaan het doen</button></p>`);
    const s = $('jury-s'), l = $('jury-l'), F = $('jury-foto'), zet = v => { l.style.left = `${v / 10}%`; }; s.oninput = () => zet(+s.value); s.onkeydown = e => { const r = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!r) return; e.preventDefault(); e.stopPropagation(); s.value = +s.value + r * (e.repeat ? 9 : 3); zet(+s.value); }; /* met de afstandsbediening en de pijltjes: eerst fijn, ingedrukt houden gaat sneller */ const sleep = e => { const r = F.getBoundingClientRect(), v = Math.max(0, Math.min(1000, (e.clientX - r.left) / r.width * 1000)); s.value = v; zet(v); };
    F.onpointerdown = e => { F.setPointerCapture?.(e.pointerId); F.onpointermove = sleep; sleep(e); e.preventDefault(); }; F.onpointerup = F.onpointercancel = () => { F.onpointermove = null; }; (G.TV ? $('jury-0') : s).focus({ preventScroll: true });
  }
  function antwoord(w) {
    const f = st.l[st.nr], i = w === 'g' ? -1 : +w, ok = f.m ? i === f.eerste : i < 0, W = f.q[f.eerste].h; if (f.k !== undefined) return; f.k = i; f.ok = ok; if (ok) st.goed++; Toneel.Geluid.klik(); const t = f.m ? kies(ok ? GOED : MIS) : kies(ok ? LIJKT : MISLIJK);
    vak(`${kop()}<h2 class="${ok ? 'jja' : 'jnee'}">${ok ? 'Goed gezien' : 'Mis'}</h2>${beeld(f, f.x)}<p class="ju">${esc(vul(t, { w: kort(W), c: centi(f.m) }))}</p><div class="rij"><button class="groot" data-doe="jury" data-w="door">${st.nr < N - 1 ? 'Volgende foto' : 'Klaar'}</button></div>`); document.querySelector('.jury .groot').focus({ preventScroll: true });
  }
  function klaar() {
    const mis = st.l.filter(f => !f.ok), g = st.goed, uit = g === 3 ? 'Drie foto\'s, drie keer goed. Sjaan heeft je naam op de lijst voor volgend jaar gezet. Met pen.' : g === 2 ? 'Twee van de drie goed. De derde baas is al een stuk rustiger.' : g === 1 ? 'Eén van de drie goed. Sjaan heeft de andere twee rechtgezet. De bazen ook.' : 'Drie foto\'s, drie keer mis. Ze hebben je na afloop een broodje bal gegeven, tegen de schrik.'; S.jury.b = st.e.baan; const r = Leven.juryKlaar(S, g, uit); st.af = 1; G.bewaar();
    // wie er aan je tafel staan: de baas van de hond die had moeten winnen, en die van de hond die jij aanwees
    const bazen = []; for (const f of mis) { const W = f.q[f.eerste]; bazen.push({ q: W, soort: BOOS, f }); if (f.k >= 0 && f.k !== f.eerste) bazen.push({ q: f.q[f.k], soort: BLIJ, f }); else if (!f.m) bazen.push({ q: f.q[f.twee], soort: BOOS, f }); }
    const K = { baan: st.baan, sFin: new Spel.Koers(st.l[0].q.map(q => q.h), st.baan, st.e.afstand, S.t, { weer: st.weer }).sFin, nat: st.weer.nat || 0 }, tel = {}, namen = new Set(), mensen = bazen.filter(({ q }) => { const n = Hek.wie(q.h).n; return !namen.has(n) && namen.add(n); }).slice(0, 2).map(({ q, soort }) => { const w = Hek.wie(q.h), l = soort[w.a] || soort.droog, t = l[(tel[w.a + (soort === BOOS)] = (tel[w.a + (soort === BOOS)] ?? Math.floor(Math.random() * l.length)) + 1) % l.length], x = mens(w, kort(q.h)); return { u: Toneel.hekfoto(K, { h: q.h, dek: q.dek, p: w.i }), w, t: w.ver ? zegt(w, '{b} zegt iets in een andere taal. Je verstaat alleen de naam van {n}.') : zegt(w, t), x, h: q.h }; });
    vak(`<p class="jk"><b>Aan de jurytafel</b><span>${g} van de ${N} goed</span></p><h2>${g === 3 ? 'Drie keer goed' : mensen.length > 1 ? 'Er staan mensen aan je tafel' : 'Er staat iemand aan je tafel'}</h2><p>${esc(uit)}</p>${mensen.length ? `<div class="jm">${mensen.map(m => `<figure>${m.u ? `<img src="${m.u}" width="640" height="427" alt="${esc(m.w.n)}, de baas van ${esc(kort(m.h))}">` : ''}<figcaption><b>${esc(m.w.n)}, baas van ${esc(kort(m.h))}</b><span>${esc(vul(m.t, m.x))}</span></figcaption></figure>`).join('')}</div>` : `<p>"Haviksogen," zegt Sjaan. "Mijn man ziet de boter in de koelkast niet staan."</p>`}${r.g ? `<p>${G.plus(r.g, r.stijgt)}</p>` : ''}<div class="rij"><button class="groot" data-doe="jury" data-w="uit" data-terug>Terug naar de renbaan</button></div>`, 'af'); document.querySelector('.jury .groot').focus({ preventScroll: true });
  }
  function weg() { if (st && !st.af && st.l.some(f => f.k !== undefined)) { S.jury.b = st.e.baan; Leven.juryKlaar(S, st.goed, 'Je deed er een paar en liet de rest aan Sjaan over. Die had haar eigen bril bij zich.', st.l.filter(f => f.k !== undefined).length); G.bewaar(); } const u = $('uitslag'); u.hidden = true; u.innerHTML = ''; st = null; G.terug(); }
  return {
    koppel(g) { G = g; }, get bezig() { return !!st; }, _test: { get st() { return st; } },
    // begint met drie foto's. Lukt het tekenen niet, dan is er niets gebeurd en blijft je beurt staan
    open() { S = G.S; if (!maak()) { st = null; G.terug(); G.meld('De foto\'s willen nu niet. Probeer het zo nog eens.'); return; } vraag(); },
    doe(w) { if (!st) return; if (w === 'weg') return weg(); if (w === 'uit') return weg(); if (w === 'door') { if (st.l[st.nr].k === undefined) return; if (++st.nr < N) return vraag(); st.nr = N - 1; return klaar(); } if (!st.nr && S.jury?.t !== S.t) { Leven.juryBegin(S); G.bewaar(); } antwoord(w); }
  };
})();
