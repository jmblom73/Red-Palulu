/* De schermen van je eigen wedstrijd en je eigen bokaal (rapport ronde 2, punt 15 en 18). De regels en de teksten staan in js/bokaal.js, de bokaal in js/bokaal3d.js, de opmaak in css/bokaal.css.
   G zijn de gereedschappen uit js/scherm.js. Vier plekken: een kaart bij de Agenda met daarachter drie korte stappen (de bokaal, baan en geld, wie er komen), een blad op de clubzaterdag zelf, en een plank in de Prijzenkast.
   Achter het blad staat de bokaal in 3D: wat je kiest, zie je meteen */
self.BokaalScherm = G => {
  const B = Bokaal, { esc, kom, gulden } = G, $ = id => document.getElementById(id), BANEN = Spel.BANEN, kiesUit = l => l[Math.floor(Math.random() * l.length)];
  let q = null, stap = 1, open = 0, podium = null, zicht = -1, tik = 0, laat = 0, kiek = ''; // q: het klad. open: het blad op de clubzaterdag. podium: wat er na de uitreiking komt. zicht: welke bokaal uit de kast je bekijkt
  const pic = h => `<span class="bzf">${G.stal(Spel.vacht(h.gen, h.zaad), h)}</span>`, en = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`, dagen = t => Spel.datum(t).replace(/ \d{4}$/, ''), komma = n => String(n).replace('.', ',');
  const keus = (doe, w, aan, html, extra = '') => `<button id="${doe}-${w}" data-doe="${doe}" data-w="${w}" aria-pressed="${!!aan}"${extra}>${html}</button>`;

  /* ---------- tekeningen: de vijf vormen ---------- */
  const P = 'fill="currentColor"', L = 'fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"';
  const VORMPJE = {
    kelk: `<path ${P} d="M11 5h22c0 13-3 20-8.500 22.500V34H30c1.500 0 2.500 1.200 2.500 3h-21c0-1.800 1-3 2.500-3h5.500v-6.500C14 25 11 18 11 5ZM9 39h26v5H9z"/><path ${L} d="M11 9C3 8 4 20 13 21M33 9c8-1 7 11-2 12"/>`,
    amfoor: `<path ${P} d="M16 4h12v3l-2.500 3.500C31 13 33 18 32 24c-1 5-4 9-6 11h-8c-2-2-5-6-6-11-1-6 1-11 6.500-13.500L16 7zM14 36h16v3H14zM10 40h24v4H10z"/><path ${L} d="M17 9C6 5 5 16 12 20M27 9c11-4 12 7 5 11"/>`,
    schaal: `<path ${P} d="M3 17h38c-2 9-8 13-16 14v5h5.500v3h-17v-3H19v-5C11 30 5 26 3 17ZM9 40h26v4H9z"/><path ${L} d="M5 17c6-2.500 28-2.500 34 0"/>`,
    terrine: `<path ${P} d="M7 22h30c0 9-5 14-15 14S7 31 7 22ZM9 20c1-7 6-9.500 13-9.500S34 13 35 20zM14 37h16v2H14zM10 40h24v4H10z"/><circle ${P} cx="22" cy="8" r="2.800"/><path ${L} d="M7 24c-5 0-5 6 1 6M37 24c5 0 5 6-1 6"/>`,
    beeld: `<path ${P} d="M34 8.500 41 12l-.6 2.300-5.600.9c-.8 2.400-1.600 4.200-3.200 5.600.8 3.300.5 7.600.1 13.200h-2.200l-.6-9.600c-1-.5-1.800-1.300-2.400-2.200-3.400 1.800-7 2-9.700.6-1.200 1.300-1.900 2.600-2.100 4.100l1.100 7.100h-2.200l-1.800-7.200c.3-2.200.6-4 .6-5.800-2.200 2.800-3.600 5.300-7.500 7.600l-.7-1.300c3.600-2.600 4.700-5.900 7.500-8.800 2.600-2.700 7.200-3 11.400-2.400 2.800.3 4.800-.4 6.300-2.300 1.200-1.500 2-3.400 4.600-5.300zM6 35h32v3.500H6zM4 40h36v4H4z"/>`
  };
  const vormpje = k => `<svg class="bkv" viewBox="0 0 44 46" aria-hidden="true">${VORMPJE[k]}</svg>`, STER = v => `<span class="bkster" role="img" aria-label="${v} van de 5 sterren">${'★'.repeat(v)}<i>${'★'.repeat(5 - v)}</i></span>`;
  const stempel = c => `<div class="bkcijfer" role="img" aria-label="Cijfer van de reling: ${komma(c)}"><b>${komma(c)}</b><small>van de reling</small></div>`, echtniet = `<span class="bzv" title="${B.VERZONNEN}">Verzonnen</span>`;

  /* ---------- 3D: de bokaal op een kist in de tuin ---------- */
  const inBeeld = () => { const S = G.S, tab = G.tab(); if (tab === 'bokaal') { if (zicht >= 0) { const k = kasten()[zicht]; return k && { ...k.o, ed: k.ed }; } return q && { ...q.o, ed: q.nieuw ? [] : S.bokaal?.ed || [] }; } if (tab === 'zat' && open) { const o = B.nuO(S); return o && { ...o, ed: S.bokaal.nu?.o ? [] : S.bokaal.ed }; } return null; };
  const maat = o => ({ ...o, hond: o.dier }), wie = o => G.S.honden.find(h => h.id === o.hond && !h.weg) || o.dier;
  let beeldN = 0; const teller = () => Toneel._test.R?.info.render.frame || 0; // hoeveel beelden er getekend zijn: pas als er eentje bij is, staat de bokaal er echt
  function toon() { const o = inBeeld(); if (!o) return false; Toneel.toonBeker(maat(o), wie(o), G.S.t); beeldN = teller(); return true; }
  const wissel = (ook = 0) => { const o = inBeeld(); if (!o) return; if (ook || !Toneel.zetBeker(maat(o))) toon(); };
  const foto = (o, ed) => { try { return Toneel.bekerfoto({ ...maat(o), ed }, 250, 320); } catch (e) { console.warn('bokaalfoto', e); return ''; } };
  // de foto voor in de kast hoort bij de bokaal met alle plaatjes erop
  function nieuweFoto() { const b = G.S.bokaal; if (b?.o) { const f = foto(b.o, b.ed); if (f) b.f = f; } }

  /* ---------- de kaart bij de Agenda ---------- */
  function kaart() {
    const S = G.S; if (!B.mag(S)) return ''; const b = S.bokaal, n = b?.nu, j = n ? 0 : B.jaar(S), l = B.jaren(S), u = l.at(-1);
    if (n) { const o = B.nuO(S); return `<section class="bkk"><i class="bki">${vormpje(o.vorm)}</i><div><small>Jij hebt uitgeschreven</small><h3>${esc(B.volnaam(o))} ${n.j}</h3><p>Zaterdag ${dagen(n.t)} in ${BANEN[n.b].n}, met ${n.g.length} ${n.g.length === 1 ? 'gast' : 'gasten'}${n.geld ? ` en ${gulden(n.geld)} voor de winnaar` : ''}.</p><p class="bzkn"><button id="bkin" data-doe="bkopen">Nog iets veranderen</button><button class="klein" data-doe="bkweg">Afblazen</button></p></div></section>`; }
    if (!j) return u && u[0] === B.jaarVan(S.t) ? `<section class="bkk af"><i class="bki">${vormpje(b.o.vorm)}</i><div><h3>${esc(B.volnaam(b.o))} ${u[0]}</h3><p>Gewonnen door ${esc(u[1].n)}. Cijfer van de reling: ${komma(u[1].c)}. Volgend jaar kan het weer.</p></div></section>` : '';
    return `<section class="bkk"><i class="bki">${vormpje(b?.o?.vorm || 'kelk')}</i><div><small>Eén keer per jaar</small><h3>Jouw eigen wedstrijd</h3><p>${b?.o ? `Schrijf ${esc(B.volnaam(b.o).replace(/^De/, 'de'))} van ${j} uit.` : 'Jij betaalt de bokaal, en hij heet naar je beste hond.'} Jij kiest de baan en wie er mag komen.</p><p class="bzkn"><button id="bkin" data-doe="bkopen">Wedstrijd uitschrijven</button>${echtniet}</p></div></section>`;
  }

  // een klein kaartje op Mijn honden, één keer per jaar, als er genoeg in kas is. Niet nu is ook goed
  function hint() {
    const S = G.S; if (!B.mag(S) || S.bokaal?.nu || (S.kas || 0) < B.BOKAAL.vanaf * 2) return ''; const j = B.jaar(S); if (!j || S.bokaalh === j) return ''; const b = S.bokaal?.o;
    return `<section class="bkk hint"><i class="bki">${vormpje(b?.vorm || 'kelk')}</i><div><h3>${b ? `${esc(B.volnaam(b))} van ${j}` : 'Een wedstrijd van jezelf'}</h3><p>${b ? 'De mensen vragen er al naar. Schrijf je hem weer uit?' : `Er zit ${gulden(S.kas)} in de sigarenkist. Daar kun je een bokaal van laten maken, met de naam van je beste hond erop.`}</p><p class="bzkn"><button id="bkin" data-doe="bkopen">${b ? 'Weer uitschrijven' : 'Een bokaal ontwerpen'}</button><button class="klein" data-doe="bknee">Dit jaar niet</button></p></div></section>`;
  }

  /* ---------- uitschrijven in drie stappen ---------- */
  const STAP = ['', 'De bokaal', 'Baan en geld', 'Wie er komen'];
  function stap1() {
    const S = G.S, b = S.bokaal, al = b?.o, l = B.naamhonden(S).slice(0, 10), o = q.o;
    const begin = al ? `<div class="bkop" role="group" aria-label="Welke bokaal?">${keus('bknieuw', 0, !q.nieuw, `<b>${esc(B.volnaam(al))}</b><small>${b.ed.length} ${b.ed.length === 1 ? 'plaatje' : 'plaatjes'} erop. Er komt er een bij voor ${gulden(B.BOKAAL.plaatje)}</small>`)}${keus('bknieuw', 1, q.nieuw, '<b>Een nieuwe bokaal</b><small>De oude blijft in je Prijzenkast staan</small>')}</div>` : '';
    if (!q.nieuw) return `${begin}<p class="klein">Zo staat hij nu op de kist. Met slepen kijk je eromheen.</p>`;
    return `${begin}<h3>De vorm</h3><div class="bkvormen" role="group" aria-label="De vorm">${Object.keys(B.VORMEN).map(k => keus('bkvorm', k, o.vorm === k, `${vormpje(k)}<b>${B.VORMEN[k].replace('Soept', 'Soep\u00adt')}</b><small>${B.BOKAAL[k] ? `+ ${gulden(B.BOKAAL[k])}` : '&nbsp;'}</small>`)).join('')}</div>
    <h3>Het metaal</h3><div class="bkrij" role="group" aria-label="Het metaal">${Object.keys(B.STOFFEN).map(k => keus('bkstof', k, o.stof === k, `<i class="bkm ${k}"></i><b>${B.STOFFEN[k]}</b><small>${gulden(B.BOKAAL[k])}</small>`)).join('')}</div>
    <h3>Het lint</h3><div class="bkrij smal" role="group" aria-label="Het lint">${Object.keys(B.LINTEN).map(k => keus('bklint', k, o.lint === k, `<i class="bkl ${k}"></i><span class="sr">${B.LINTEN[k]}</span>`, ` title="${B.LINTEN[k]}"`)).join('')}</div>
    <h3>Hij heet naar</h3><div class="bkrij schuif" role="group" aria-label="Naar wie heet de bokaal?">${l.map(h => keus('bkhond', h.id, o.hond === h.id, `${pic(h)}<b>${esc(B.roep(h))}</b>`)).join('')}</div>
    <h3><label for="bk-tekst">Erin gegraveerd</label></h3><input id="bk-tekst" type="text" maxlength="${B.MAXTEKST}" autocomplete="off" spellcheck="false" value="${esc(o.tekst)}"><div class="bkrij tekst" role="group" aria-label="Of kies een tekst">${B.SPREUK.map((x, i) => keus('bkspreuk', i, o.tekst === x, x)).join('')}</div>`;
  }
  function stap2() {
    const S = G.S, z = B.zaterdagen(S, q.j), l = B.lijst(S, q.g), n = l.filter(h => B.komt(S, h, q.geld)).length, ster = S.bokaal?.ster || 0;
    return `<h3>Welke zaterdag?</h3><div class="bkrij" role="group" aria-label="Welke zaterdag?">${z.slice(0, 8).map(t => keus('bkdag', t, q.t === t, `<b>${dagen(t)}</b>`)).join('')}</div>
    <h3>Waar?</h3><div class="bkrij schuif" role="group" aria-label="Waar?">${B.banen(S).map(b => keus('bkbaan', b, q.b === b, `<b>${BANEN[b].n}</b><small>${B.huur(S, b) ? gulden(B.huur(S, b)) : 'je eigen baan'}</small>`)).join('')}</div>
    <h3>Prijzengeld voor de winnaar</h3><div class="bkrij" role="group" aria-label="Prijzengeld">${B.PRIJZEN.map(g => keus('bkgeld', g, q.geld === g, `<b>${g ? gulden(g) : 'Om de eer'}</b>`)).join('')}</div><p class="bzn">${q.geld >= 2500 ? 'Hiervoor komt iedereen, ook de bekendste.' : `Hiervoor ${n === 1 ? 'komt één hond' : `komen ${n} van de ${l.length} honden`}. Hoe meer geld, hoe sterker het veld.`} Wint er een hond van jou, dan krijg je het zelf terug.${ster ? ` ${STER(ster)} Je wedstrijd is al bekend, dus ze vragen ${Math.round(ster * B.BOKAAL.ster * 100)}% minder.` : ''}</p>
    <h3>Maak er een feest van</h3><div class="bkop" role="group" aria-label="Extra's">${Object.entries(B.EXTRA).map(([k, [nm, x]]) => keus('bkx', k, q.x[k], `<b>${nm}</b><small>${gulden(B.BOKAAL[k])}. ${x}</small>`)).join('')}</div>`;
  }
  const streep = r => `<i class="bkkracht" aria-hidden="true"><u style="width:${Math.round(Math.min(100, Math.max(4, (r - 30) / 50 * 100)))}%"></u></i>`, SOORTHOND = h => `klasse ${h.klasse || 'A'}, ${h.sekse === 'reu' ? 'reu' : 'teef'}${h.land === 'B' ? ', uit België' : ''}`;
  function stap3() {
    const S = G.S, l = B.lijst(S, q.g), max = B.PLEK - q.plek, nog = max - q.g.length;
    return `<h3>Hoeveel honden van jezelf?</h3><div class="bkrij smal3" role="group" aria-label="Hoeveel honden van jezelf?">${[0, 1, 2].map(n => keus('bkplek', n, q.plek === n, `<b>${['Geen', 'Eén', 'Twee'][n]}</b>`)).join('')}</div><p class="klein">${q.plek ? 'Welke hond dat wordt, kies je op de dag zelf.' : 'Dan sta jij vandaag aan de andere kant van de reling.'} Dit is jouw wedstrijd: reuen en teven lopen gewoon door elkaar.</p>
    <h3>De gasten: ${nog > 0 ? `nog ${nog} te kiezen` : 'alle hokken zijn bezet'}</h3><div class="bkrij" role="group" aria-label="In één keer">${[['sterk', 'De sterksten'], ['gelijk', 'Even sterk als de mijne'], ['mix', 'Van alles wat'], ['leeg', 'Niemand']].map(([k, n]) => `<button id="bkvul-${k}" data-doe="bkvul" data-w="${k}">${n}</button>`).join('')}</div>
    <ul class="bkg">${l.map(h => { const aan = q.g.includes(h.id), wil = B.vraagt(S, h), ja = wil <= q.geld; return `<li><button id="bkgast-${h.id}" data-doe="bkgast" data-w="${h.id}" aria-pressed="${aan}"${ja || aan ? '' : ' disabled'}>${pic(h)}<span class="nm"><b>${esc(h.naam)}</b><small>${SOORTHOND(h)}</small></span>${streep(B.ruw(h, S.t))}<span class="tt">${aan ? 'Komt' : ja ? 'Wil wel' : `Vanaf ${gulden(wil)}`}</span></button></li>`; }).join('')}</ul>`;
  }
  const rek = () => { const S = G.S, r = B.rekening(S, q); return G.vouw('bkrek', 'De rekening', `samen ${gulden(B.kost(S, q))}`, `<table class="uitl">${r.map(([n, b]) => `<tr><td>${n}</td><td>${gulden(b)}</td></tr>`).join('')}<tr><td><b>Samen</b></td><td><b>${gulden(B.kost(S, q))}</b></td></tr></table>${S.bokaal?.nu ? `<p class="klein">Je hebt al ${gulden(S.bokaal.nu.betaald)} betaald. Je betaalt alleen het verschil, of je krijgt het terug.</p>` : ''}`); };
  function blad() {
    const S = G.S; if (zicht >= 0) return bekijk(); if (!q) return false; const k = B.kost(S, q), al = S.bokaal?.nu?.betaald || 0, kan = k <= B.ruimte(S), vol = B.PLEK - q.plek - q.g.length, over = Math.round(B.ruimte(S) - k);
    G.boek(`<div class="bk"><h2>${esc(B.volnaam(q.o))} ${q.j}</h2><div class="bkstap" role="group" aria-label="De drie stappen">${[1, 2, 3].map(i => `<button id="bkstap-${i}" data-doe="bkstap" data-w="${i}" aria-pressed="${stap === i}"><i>${i}</i>${STAP[i]}</button>`).join('')}</div>${[0, stap1, stap2, stap3][stap]()}<div class="vouwen">${rek()}</div><p class="klein">${echtniet} ${B.VERZONNEN.replace('Verzonnen. ', '')}</p></div>`,
      `<p class="bkgeld${kan ? '' : ' mis'}">${kan ? `Kost ${gulden(k)}. Er blijft ${gulden(over)} over.` : `Kost ${gulden(k)}. Je komt ${gulden(-over)} tekort.`}</p>` + (stap < 3 ? `<button class="groot" id="bkdoor" data-doe="bkstap" data-w="${stap + 1}">Verder: ${STAP[stap + 1].toLowerCase()}</button>` : q.g.length < 1 ? '<button class="groot" disabled>Kies eerst een gast</button>' : kan ? `<button class="groot" id="bkdoor" data-doe="bkklaar">${al ? (k === al ? 'Zo laten' : k > al ? `Opslaan, ${gulden(k - al)} bijbetalen` : `Opslaan, ${gulden(al - k)} terug`) : `Uitschrijven voor ${gulden(k)}`}${vol > 0 ? ` met ${B.PLEK - vol} honden` : ''}</button>` : '<button class="groot" disabled>Te weinig geld in kas</button>')); return true;
  }

  /* ---------- de clubzaterdag: jouw dag ---------- */
  function zatkaart(z) {
    const S = G.S, n = B.dag(S, z), u = B.uitslag(S, z); if (u) return `<section class="bkk af"><i class="bki">${vormpje(S.bokaal.o.vorm)}</i><div><h3>${esc(u.n)} wint ${esc(B.volnaam(S.bokaal.o).replace(/^De/, 'de'))}</h3><p>De reling geeft de dag een ${komma(u.c)}.</p><p class="bzkn"><button id="bkdagin" data-doe="bkdagopen">Nog eens bekijken</button></p></div></section>`;
    if (!n) return ''; const o = B.nuO(S); return `<section class="bkk"><i class="bki">${vormpje(o.vorm)}</i><div><small>Vandaag, in ${BANEN[n.b].n}</small><h3>${esc(B.volnaam(o))} ${n.j}</h3><p>Dit is jouw wedstrijd. Ze wachten tot jij er bent, want jij hebt de bokaal.</p><p class="bzkn">${echtniet}</p></div></section>`;
  }
  function dagblad() {
    const S = G.S, z = G.z(); if (!open || !z) { open = 0; return false; } const u = B.uitslag(S, z); if (u) return naBlad(u, z); const n = B.dag(S, z); if (!n) { open = 0; return false; }
    const v = B.open(S, z), o = B.nuO(S), l = B.veld(S, z), kan = B.eigenLijst(S, z), max = Math.min(2, B.plekken(n)), nat = Spel.zatVoorval(S, z) === 'regen', b = BANEN[n.b], X = B.EXTRA;
    G.boek(`<div class="bk"><h2>${esc(B.volnaam(o))} ${n.j}</h2><p>${Spel.kort(b)} meter in ${b.n}. ${n.geld ? `Voor de winnaar ligt er ${gulden(n.geld)} klaar.` : 'Om de eer, en om de bokaal.'} ${nat ? 'Het regent.' : n.x.lampen ? 'Het wordt al donker, en de lampen gaan aan.' : 'Het is droog.'}${n.x.snert ? ' Greet roert in de snert.' : ''}${n.x.fanfare ? ' De fanfare zoekt nog een trompet.' : ''}</p>${v.ruil.map(([w, h]) => `<p class="bzn">${w ? `${esc(w)} kon niet komen.${h ? ` ${esc(h)} loopt in de plaats.` : ''}` : `Jouw hok zou leeg blijven, dus ${esc(h)} mocht ook mee.`}</p>`).join('')}
    ${max && kan.length ? `<h3>${max > 1 ? 'Welke honden van jou lopen mee?' : 'Welke hond van jou loopt mee?'}</h3><div class="bkrij schuif" role="group" aria-label="Wie neem je mee?">${kan.slice(0, 10).map(h => keus('bkeigen', h.id, v.e.includes(h.id), `${pic(h)}<b>${esc(B.roep(h))}</b>`)).join('')}</div>${v.e.length ? '<p class="klein">Dit telt als de hele training van vandaag.</p>' : ''}` : max ? '<p class="bzn">Geen van je honden kan vandaag lopen. Jij deelt de prijs uit, dat kan ook.</p>' : ''}
    <h3>Aan de start: ${l.length} honden</h3><ul class="bkg vast">${l.map(h => `<li class="${v.e.includes(h.id) ? 'ik' : ''}">${pic(h)}<span class="nm"><b>${esc(h.naam)}</b><small>${v.e.includes(h.id) ? 'jouw hond' : SOORTHOND(h)}</small></span>${streep(B.ruw(h, z.t))}</li>`).join('')}</ul></div>`,
      l.length > 1 ? '<button class="groot" id="bkgo" data-doe="bkren">Naar de starthokken</button><p class="skip"><button data-doe="bksnel">Niet kijken, alleen de uitslag</button></p>' : '<button class="groot" disabled>Eén hond is geen wedstrijd</button>'); return true;
  }
  const PUNT = p => p ? `<b class="${p > 0 ? 'plus' : 'min'}">${p > 0 ? '+' : '−'}${komma(Math.abs(p).toFixed(1))}</b>` : '<b>0</b>';
  function naBlad(u, z) {
    const S = G.S, o = S.bokaal.o, nr = B.jaren(S).findIndex(([, x]) => x === u) + 1, w = Object.entries(u.win || {}).map(([id, x]) => [S.honden.find(h => String(h.id) === id), x]).filter(r => r[0]);
    G.boek(`<div class="bk"><div class="bkna">${S.bokaal.f ? `<img class="bkf" src="${S.bokaal.f}" alt="${esc(B.volnaam(o))}, met het plaatje van ${esc(u.n)}">` : ''}<div><small>${nr === 1 ? 'De eerste keer' : `De ${nr}e keer`}, ${BANEN[u.b].n}</small><h2>${esc(u.n)} wint ${esc(B.volnaam(o).replace(/^De/, 'de'))}</h2>${u.ti ? `<p>In ${kom(u.ti)} seconden. De naam staat al op de voet.</p>` : ''}${stempel(u.c)}</div></div>
    <p>${u.e ? u.geld ? `Je krijgt je eigen prijzengeld terug: ${gulden(u.geld)}. Greet noemt dat boekhouden.` : 'De bokaal hoeft de auto niet eens in.' : `De winnaar krijgt ${u.geld ? `${gulden(u.geld)} en ` : ''}een kleintje mee. De echte blijft in jouw Prijzenkast.`}${u.m.filter(r => r[1] !== u.n).map(r => ` ${esc(r[1])} ${r[2] ? `werd ${['', 'eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'][r[2]]}` : 'telde niet mee'}.`).join('')} Aanzien van je kennel: ${u.roem} erbij.</p>${u.ster ? `<p class="bzn">${STER(S.bokaal.ster)} Je wedstrijd wordt bekender. Volgend jaar vragen de eigenaren minder om te komen.</p>` : ''}
    <h3>Wat de reling ervan vond</h3><ul class="bkzei"><li><span>Een wedstrijd zonder ongelukken</span><b>${komma(B.BOKAAL.basis)}</b></li>${u.l.map(([n, p, x]) => `<li><span>${n}</span>${PUNT(p)}${x ? `<q>${esc(x)}</q>` : ''}</li>`).join('')}</ul>${w.length ? `<div class="vouwen">${G.vouw('bkleer', w.length > 1 ? 'Wat je honden ervan leerden' : `Wat ${esc(B.roep(w[0][0]))} ervan leerde`, '', w.map(([h, x]) => `${w.length > 1 ? `<h4>${esc(h.naam)}</h4>` : ''}${G.winst(h, x)}`).join(''))}</div>` : ''}</div>`, '<button class="groot" data-doe="bkdicht">Terug naar de clubzaterdag</button>'); return true;
  }

  /* ---------- de ren, de finishfoto en de uitreiking ---------- */
  function ren() {
    const S = G.S, z = G.z(), n = B.dag(S, z); if (!n || B.veld(S, z).length < 2) return; const o = B.nuO(S), titel = `${B.volnaam(o)} ${n.j}`;
    G.wacht(() => {
      const K = B.koers(S, z), mij = K.d.findIndex(d => S.honden.some(h => h.id === d.h.id)); kiek = ''; G.hudKoers(K, mij, titel); $('rec').textContent = `REC ${Spel.datum(n.t).toUpperCase()}`; Fotorol.hud(K, $('hud'), titel);
      Toneel.startKoers(K, mij, { vlug: true, kiek: mij >= 0 ? mij + 1 : 1, stempel: G.stempel(n.t), foto(f) { kiek = f; }, weg() { G.zegOmroep(`Daar gaan ze, voor ${B.volnaam(o).replace(/^De/, 'de')}!`); }, beeld: G.hudStap, klaar() { while (!K.over) K.stap(); $('beeld').classList.remove('hondogen'); Toneel.stop(); finish(B.verwerk(S, z, K), K, titel, n.b, n.x); } });
    }, kiesUit(['De bokaal wordt nog één keer opgepoetst.', 'De gasten laden hun honden uit.', 'Wim zoekt een tafel die recht staat.']), n.x.lampen ? 'avond' : '');
  }
  function finish(r, K, titel, b, x) {
    const S = G.S, el = $('uitslag'), w = r.o[0], ik = d => S.honden.some(h => h.id === d.h.id); $('hud').hidden = true; nieuweFoto(); G.bewaar();
    el.innerHTML = `<div class="bzuits bz-bokaal"><canvas width="1100" height="300" role="img" aria-label="Finishfoto"></canvas><div class="in"><h2>${esc(w.naam)} wint</h2><p>${r.U.e ? 'Jouw hond, jouw wedstrijd, jouw bokaal.' : 'De eigenaar kijkt naar jouw bokaal, en dan naar de kofferbak. Hij past niet.'}</p><ol class="veld">${r.o.map((d, i) => `<li class="${ik(d) ? 'ik' : ''}">${G.merk(K, d.i)}<span>${d.storen || d.val ? '' : i + 1 + '. '}${esc(d.naam)}</span><span>${d.val ? 'gevallen' : d.storen ? 'stoorde' : i ? G.gat(r.o, i) : kom(d.f)}</span></li>`).join('')}</ol><button class="groot" data-doe="bkprijs" data-terug>Naar de prijsuitreiking</button></div></div>`;
    podium = { l: r.o.slice(0, 6).map(d => ({ h: d.h, i: d.i, f: d.f, mij: ik(d) })), titel, b, weer: K.weer, t: r.U.t, e: r.U.e, x }; Toneel.finishfoto(K, el.querySelector('canvas')); el.hidden = false; el.scrollTop = 0; el.querySelector('.groot').focus({ preventScroll: true }); G.finishklok?.(K);
  }
  const NR = ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde'];
  function prijs() {
    const S = G.S, p = podium; if (!p) return klaar(); $('uitslag').hidden = true; p.bezig = 1; G.wacht(() => {
      G.leeg(); Muziek.winst(p.e || p.x.fanfare); const h = $('hud'); h.hidden = false; h.className = 'prijs' + (G.video() ? ' video' : ''); h.innerHTML = `<div id="rec">REC ${Spel.datum(p.t).toUpperCase()}</div><div class="onderrij"><div id="omroep" aria-live="polite">De uitreiking van ${esc(p.titel.replace(/^De/, 'de'))}.</div><div id="knoppen"><button class="groot" data-doe="bkpweg">Verder</button></div></div>`; h.querySelector('.groot').focus({ preventScroll: true });
      Klank.speel('dingdong', .55); Toneel.huldig(p.l, BANEN[p.b], { weer: p.weer, titel: p.titel, beker: { ...maat(S.bokaal.o), ed: S.bokaal.ed }, klik: plakfoto, plaats: i => { Klank.speel(i ? 'klap' : 'juich', i ? .5 : .6); const d = p.l[i], m = $('omroep'); if (m) m.textContent = i ? `De ${NR[i]} plaats: ${d.h.naam}.` : `En de bokaal gaat naar ${d.h.naam}!`; } });
    }, 'De tafel met de bokaal wordt klaargezet.');
  }
  // één foto in het plakboek, ook als je eerder wegloopt
  function plakfoto() { const S = G.S, p = podium; if (!p || p.foto) return; p.foto = 1; let f = ''; try { f = Fotos.zet(Toneel.podiumfoto(G.stempel(p.t))); } catch (e) { console.warn('podiumfoto', e); } Leven.plak(S, 'bokaal', `${p.l[0].h.naam} wint ${p.titel.replace(/^De/, 'de')}`, f, p.e ? p.l[0].h : undefined, p.t); G.bewaar(); }
  function klaar() { podium = null; $('uitslag').hidden = true; $('hud').hidden = true; open = 1; G.terug3d(); G.teken(); boven(); }
  function snel() { const S = G.S, z = G.z(); if (!B.dag(S, z)) return; const r = B.snel(S, z); nieuweFoto(); Leven.plak(S, 'bokaal', `${r.U.n} wint ${B.volnaam(S.bokaal.o).replace(/^De/, 'de')} ${B.jaarVan(r.U.t)}`, '', undefined, r.U.t); G.bewaar(); toon(); G.teken(); boven(); }

  /* ---------- de Prijzenkast ---------- */
  const kasten = () => { const b = G.S.bokaal; return b?.o ? [...(b.ed.length ? [{ o: b.o, ed: b.ed, f: b.f }] : []), ...(b.oud || []).map(x => x).reverse()] : []; };
  function kast() {
    const l = kasten(), S = G.S; if (!l.length) return ''; return `<section><h3>Jouw eigen wedstrijd</h3><div class="bkplank">${l.map((k, i) => `<button id="bkkijk-${i}" data-doe="bkkijk" data-w="${i}">${k.f ? `<img class="bkf" src="${k.f}" alt="">` : vormpje(k.o.vorm)}<b>${esc(B.volnaam(k.o))}</b><small>${k.ed.length === 1 ? 'één winnaar' : `${k.ed.length} winnaars`}</small></button>`).join('')}</div><table class="uitl">${B.jaren(S).map(([j, u]) => `<tr><td>${j}, ${BANEN[u.b].n}</td><td>${esc(u.n)}</td><td>${komma(u.c)}</td></tr>`).join('')}</table><p class="klein">Het cijfer is van de reling. Verzonnen.</p></section>`;
  }
  function bekijk() {
    const k = kasten()[zicht]; if (!k) { zicht = -1; return false; } G.boek(`<div class="bk"><h2>${esc(B.volnaam(k.o))}</h2><p>${B.VORMEN[k.o.vorm]}, ${B.STOFFEN[k.o.stof].toLowerCase()}. Erin staat: "${esc(k.o.tekst)}". Met slepen kijk je eromheen.</p><h3>De plaatjes op de voet</h3><table class="uitl">${k.ed.map(e => `<tr><td>${e.j}</td><td>${esc(e.naam)}</td><td>${e.e ? 'van jou' : ''}</td></tr>`).join('')}</table></div>`, '<button class="groot" data-doe="bkkastterug">Terug naar de Prijzenkast</button>'); return true;
  }

  /* ---------- wat je aanklikt ---------- */
  const boven = () => { const b = $('boek').querySelector('.blad'); if (b) b.scrollTop = 0; }, vers = id => { G.teken(); $(id)?.focus({ preventScroll: true }); };
  // de gasten die voor dit geld niet meer komen, gaan eruit
  const zeef = () => { const S = G.S; q.g = q.g.filter(id => { const h = B.vind(S, id); return h && B.komt(S, h, q.geld); }).slice(0, B.PLEK - q.plek); };
  const DOE = {
    bkopen() { const S = G.S; q = B.klad(S); if (!q) return; stap = 1; zicht = -1; G.naar('bokaal'); toon(); G.teken(); boven(); },
    bkstap(w) { stap = Math.min(3, Math.max(1, +w)); G.teken(); boven(); $('bkdoor')?.focus({ preventScroll: true }); },
    bknieuw(w) { const S = G.S, b = S.bokaal; q.nieuw = w === '1'; q.o = q.nieuw ? b.nu?.o ? { ...b.nu.o } : B.ontwerp(B.naamhonden(S)[0], { vorm: b.o.vorm === 'kelk' ? 'amfoor' : 'kelk', stof: b.o.stof }) : { ...b.o }; toon(); vers('bknieuw-' + w); },
    bkhond(w) { const h = G.S.honden.find(x => String(x.id) === w); if (!h) return; q.o = B.ontwerp(h, { vorm: q.o.vorm, stof: q.o.stof, lint: q.o.lint, tekst: q.o.tekst }); toon(); vers('bkhond-' + w); },
    bkvorm(w) { q.o.vorm = w; wissel(); vers('bkvorm-' + w); }, bkstof(w) { q.o.stof = w; wissel(); vers('bkstof-' + w); }, bklint(w) { q.o.lint = w; wissel(); vers('bklint-' + w); }, bkspreuk(w) { q.o.tekst = B.SPREUK[+w]; wissel(); vers('bkspreuk-' + w); },
    bkdag(w) { q.t = +w; vers('bkdag-' + w); }, bkbaan(w) { q.b = w; vers('bkbaan-' + w); }, bkgeld(w) { const S = G.S, vol = q.g.length; q.geld = +w; zeef(); if (!vol) B.vul(S, q, 'gelijk'); vers('bkgeld-' + w); }, bkx(w) { q.x[w] ? delete q.x[w] : q.x[w] = 1; vers('bkx-' + w); },
    bkplek(w) { q.plek = +w; zeef(); vers('bkplek-' + w); }, bkvul(w) { B.vul(G.S, q, w); vers('bkvul-' + w); },
    bkgast(w) { const id = (B.lijst(G.S, q.g).find(h => String(h.id) === w) || {}).id; if (id == null) return; if (q.g.includes(id)) q.g = q.g.filter(x => x !== id); else if (q.g.length < B.PLEK - q.plek) q.g.push(id); else return G.kortMeld('Alle hokken zijn bezet. Haal er eerst een hond uit.'); vers('bkgast-' + w); },
    bkklaar() { const S = G.S; if (!q.o.tekst.trim()) q.o.tekst = B.SPREUK[0]; if (!B.bestel(S, q)) return G.teken(); const n = S.bokaal.nu; G.bewaar(); Klank.speel('dingdong', .4); q = null; G.terugNaar(); G.kortMeld(`Het staat in De Lange Neus: ${B.volnaam(B.nuO(S)).replace(/^De/, 'de')}, zaterdag ${dagen(n.t)}.`); },
    bknee() { const S = G.S; S.bokaalh = B.jaar(S); G.bewaar(); G.teken(); G.kortMeld('Goed. Je vindt het bij de Agenda, als je van gedachten verandert.'); },
    bkweg() { const S = G.S, t = B.afblazen(S); G.bewaar(); G.teken(); G.kortMeld(`Afgeblazen. Je krijgt ${gulden(t)} terug.`); },
    bkdagopen() { const S = G.S, z = G.z(); if (!B.dag(S, z) && !B.uitslag(S, z)) return; B.open(S, z); open = 1; G.bewaar(); toon(); G.teken(); boven(); },
    bkeigen(w) { const S = G.S, z = G.z(), h = S.honden.find(x => String(x.id) === w); if (!h) return; B.kiesEigen(S, z, h.id); G.bewaar(); vers('bkeigen-' + w); },
    bkren: ren, bksnel: snel, bkprijs: prijs, bkpweg() { plakfoto(); Toneel.stop(); Muziek.winst(0); klaar(); }, bkdicht() { open = 0; G.terug3d(); G.teken(); boven(); },
    bkkijk(w) { zicht = +w; G.naar('bokaal'); toon(); G.teken(); boven(); }, bkkastterug() { zicht = -1; G.terugNaar(); }
  };
  // zelf een tekst typen: de letters staan een halve tel later in het metaal
  $('boek').addEventListener('input', e => { if (e.target.id !== 'bk-tekst' || !q) return; q.o.tekst = e.target.value.slice(0, B.MAXTEKST); clearTimeout(tik); tik = setTimeout(() => { wissel(); for (const b of document.querySelectorAll('[data-doe=bkspreuk]')) b.setAttribute('aria-pressed', B.SPREUK[+b.dataset.w] === q.o.tekst); }, 450); });
  return {
    kaart, hint, blad, zatkaart, wacht: z => !!B.dag(G.S, z), dagblad, kast, toon, DOE, get open() { return !!open; }, get bij() { return zicht >= 0 ? 'kast' : 'ren'; }, get beeld() { return !!G.S && !!inBeeld(); }, get staat() { return Toneel.gereed && teller() > beeldN; }, dicht() { open = 0; }, get opPodium() { return !!podium?.bezig && !$('hud').hidden; },
    // terug binnen het blad: eerst een stap terug, daarna eruit. Geeft true als het hier is opgelost
    terug(tab) { if (tab === 'bokaal') { if (zicht >= 0) { DOE.bkkastterug(); return true; } if (stap > 1) { DOE.bkstap(stap - 1); return true; } q = null; return false; } if (tab === 'zat' && open) { DOE.bkdicht(); return true; } return false; },
    soort: z => B.dag(G.S, z) || open && B.uitslag(G.S, z) ? B.SOORT : null, baan() { const S = G.S, z = G.z(), u = B.dag(S, z) || B.uitslag(S, z); return u ? BANEN[u.b] : null; }, get muziek() { return open && G.S?.bokaal?.nu?.x?.fanfare ? 'fanfare' : ''; },
    // in de kalender van dit jaar
    kalender(j) { const b = G.S.bokaal, n = b?.nu, u = b?.j?.[j], x = n?.j === j ? n : u; return !x || G.S.oefen ? [] : [{ t: x.t, html: `<tr class="bzkal${x.t < (G.S.zat || G.S.t) ? ' oud' : ''}"><td>${dagen(x.t)}</td><td><b>${esc(B.volnaam(x === n ? B.nuO(G.S) : b.o))}</b><br><span class="klein">jouw eigen wedstrijd, in ${BANEN[x.b].n}</span></td><td>${u ? komma(u.c) : ''}</td></tr>` }]; }, kijk() { const m = B.kijk(G.S); if (m) { G.bewaar(); G.kortMeld(m); } }, schoon() { q = null; open = 0; zicht = -1; podium = null; }
  };
};
