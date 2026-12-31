/* De schermen van de drie bijzondere dagen (werklijst van Jeroen, 31-12-2026, punt 21). De regels, de teksten en de tekeningen van de prijzen staan in js/bijzonder.js, de opmaak in css/bijzonder.css.
   G zijn de gereedschappen uit js/scherm.js. Alles gebeurt op het blad van de clubzaterdag: bovenaan een kaart met Meedoen, en daarachter een eigen blad. Elke dag past op één scherm: wie er meedoet, wat jij kiest, en één grote knop */
self.BijzScherm = G => {
  const B = Bijzonder, { esc, kom } = G, $ = id => document.getElementById(id), N = () => G.S.bijzNu, BANEN = Spel.BANEN, kiesUit = l => l[Math.floor(Math.random() * l.length)];
  let open = 0, tik = '', regel = ''; // open: het blad van de dag staat voor. tik: de hond die je aantikte om te wisselen. regel: wat er net gebeurde, als je niet keek
  const roep = h => h.echt ? 'Lotje' : h.naam, zeg = (h, t) => Jeugdloop.zeg(h, t, esc(roep(h))), H = id => B.hond(G.S, id), hoofd = s => s[0].toUpperCase() + s.slice(1), en = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`;
  const pic = (h, om = 0) => `<span class="bzf${om ? ' om' : ''}">${G.stal(Spel.vacht(h.gen, h.zaad), h)}</span>`;
  const VLAG = { nl: '<svg class="bzvl" viewBox="0 0 30 20" role="img" aria-label="Nederland"><path fill="#c8202b" d="M0 0h30v6.700H0z"/><path fill="#fff" d="M0 6.700h30v6.600H0z"/><path fill="#22499a" d="M0 13.300h30V20H0z"/></svg>', be: '<svg class="bzvl" viewBox="0 0 30 20" role="img" aria-label="België"><path fill="#1b1b1d" d="M0 0h10v20H0z"/><path fill="#f4c918" d="M10 0h10v20H10z"/><path fill="#c8202b" d="M20 0h10v20H20z"/></svg>' };
  const LAMPJE = aan => `<i class="lampje${aan ? ' aan' : ''}" role="img" aria-label="${aan ? 'nog in de wedstrijd' : 'afgevallen'}"></i>`;
  const LAAD = { lamp: ['De lampen moeten even warm worden.', 'De motten zoeken een plekje bij de lamp.', 'Iemand heeft de sleutel van het lichthok.'], ploeg: ['De vlaggen gaan omhoog.', 'De Belgen warmen hun honden op.', 'Wim en zijn Belgische collega schudden handen.'], jong: ['Zes jonge honden willen tegelijk naar de haas.', 'Eén riem zit in de knoop.', 'Iemand zoekt zijn schoen.'] };
  const naamRen = n => n.k === 'lamp' ? ['Ronde 1', 'Ronde 2', 'Finale'][n.r] : n.k === 'ploeg' ? `Ren ${n.r + 1} van 4` : ['Eerste loopje', 'Tweede loopje'][n.r];
  const waar = n => `${BANEN[n.b].n}, ${Spel.datum(n.t)}`;
  const kop = n => { const T = B.SOORT[n.k]; return `<header class="bzh">${n.k === 'ploeg' ? '' : B.prijs(n.k)}<div><h2>${T.n}</h2><p>${waar(n)}</p></div><span class="bzv" title="${B.VERZONNEN}">Verzonnen</span></header>`; };
  const regels = n => { const l = `<ul class="bzr">${B.SOORT[n.k].regels.map(x => `<li>${x}</li>`).join('')}</ul>`; return n.r ? G.vouw('bzregels', 'De regels', '', l) : l; };

  /* ---------- de kaart op het blad van de clubzaterdag ---------- */
  function kaart(z) {
    const S = G.S, k = B.van(S, z); if (!k) return ''; if (k === 'lamp') Beelden.leg('avond'); const T = B.SOORT[k], u = B.uitslag(S, z, k), n = S.bijzNu, bezig = n && n.t === z.t && n.k === k && n.r && !n.af;
    if (u) return `<section class="bzk bz-${k} af">${B.prijs(k, u.p === 1, k === 'jong' ? B.jaarVan(u.t) : 0)}<div><h3>${slot(k, u)[0]}</h3><p>${T.n}, vandaag in ${BANEN[u.b].n}.</p></div></section>`;
    return `<section class="bzk bz-${k}">${B.prijs(k)}<div><small>${bezig ? 'Je bent al begonnen' : 'Alleen vandaag'}</small><h3>${T.n}</h3><p>${T.x}</p><p class="bzkn"><button class="groot" id="bijzin" data-doe="bijz">${bezig ? 'Ga verder' : 'Meedoen'}</button><span class="bzv" title="${B.VERZONNEN}">Verzonnen</span></p>${bezig ? '' : '<small>Dit telt als de hele training van vandaag.</small>'}</div></section>`;
  }

  /* ---------- het blad ---------- */
  function blad() {
    const n = N(), z = G.z(); if (!open || !n || !z || n.t !== z.t) { open = 0; return false; }
    const [html, voet] = n.af ? klaarBlad(n) : { lamp, ploeg, jong }[n.k](n); G.boek(`<div class="bz bz-${n.k}">${kop(n)}${regel ? `<p class="bzn">${regel}</p>` : ''}${html}</div>`, voet); return true;
  }
  const mijnKeus = (n, max) => { const l = B.kandidaten(G.S, G.z(), n.k); return n.r || n.leen || l.length < 2 ? '' : `<p class="bzq">Wie neem je mee?${max > 1 ? ` Het mogen er ${max} zijn.` : ''}</p><div class="rij bzkies" role="group" aria-label="Wie neem je mee?">${l.slice(0, 8).map(h => `<button id="bz-${h.id}" data-doe="bijzhond" data-w="${h.id}" aria-pressed="${n.e.includes(h.id)}">${esc(roep(h))}</button>`).join('')}</div>`; };
  const leen = n => !n.leen || n.r ? '' : `<p>Zelf heb je hier vandaag geen hond voor${waarom(n)}. Wim geeft je de riem van <b>${esc(H(n.leen).naam)}</b>, ${H(n.leen).sekse === 'teef' ? 'een teef' : 'een reu'} van de club. ${H(n.leen).sekse === 'teef' ? 'Ze' : 'Hij'} is vandaag van jou.</p>`;
  const waarom = n => { const l = G.S.honden.filter(h => !h.pensioen).slice(0, 3).map(h => [h, B.magNiet(G.S, h, G.z(), n.k)]).filter(q => q[1]); return l.length ? ` (${l.map(([h, w]) => `${esc(roep(h))}: ${w[0].toLowerCase()}${w.slice(1)}`).join('; ')})` : ''; };
  const NK = 'Niet kijken, alleen de uitslag';
  const knop = (tekst, snel, uit) => `<button class="groot" data-doe="bijzren"${uit ? ' disabled' : ''}>${tekst}</button>${snel && !uit ? `<p class="skip"><button data-doe="bijzsnel">${snel}</button></p>` : ''}`;
  const doorlopen = n => n.e.filter(id => n.l.includes(id));

  function lamp(n) {
    const eind = B.eindLamp(n), li = id => { const h = H(id), mijn = n.e.includes(id), aan = n.l.includes(id); return `<li class="${mijn ? 'ik' : ''}${aan ? '' : ' uit'}">${LAMPJE(aan)}${pic(h)}<span class="nm"><b>${esc(h.naam)}</b><small>${mijn ? n.leen ? 'vandaag van jou' : 'jouw hond' : `${h.sekse}, ${Spel.leeftijd(h, n.t)}`}</small></span><span class="tt">${(n.s[id] || []).map(t => t ? kom(t) : 'stoorde').join('<br>')}</span></li>`; };
    const nog = doorlopen(n), stap = ['Nog zes honden. De eerste vier gaan door.', 'Nog vier honden. De eerste twee gaan door.', 'Nog twee honden. Eén lamp blijft aan.'][n.r];
    return [`${n.r ? '' : `<p>${B.SOORT.lamp.x}</p>`}${leen(n)}${n.r ? '' : regels(n)}${mijnKeus(n, B.BIJZ.mee2)}<p class="bzst"><b>${naamRen(n)}</b> ${stap}</p><ol class="bzl">${(n.r ? eind : n.l).map(li).join('')}</ol>${n.r && nog.length ? `<p class="klein">${en(nog.map(id => { const h = H(id), op = h.inzet?.t === n.t && h.inzet.boost; return `${esc(roep(h))} ${op ? 'heeft de ene knop van de avond al gebruikt' : 'heeft de ene knop van de avond nog'}`; }))}.</p>` : ''}${n.r ? regels(n) : ''}`,
      nog.length ? knop(n.r === 2 ? 'Naar de finale' : `Naar het starthok, ronde ${n.r + 1}`, NK) : knop(n.r === 2 ? 'De finale kijken' : 'Ronde 2 kijken', 'Alleen de uitslag')];
  }

  function jong(n) {
    const l = n.r ? [...n.l].sort((a, b) => B.totaal(n, a) - B.totaal(n, b)) : n.l, m = H(n.e[0]), op = n.lokken.map(q => q[0]);
    const li = (id, i) => { const h = H(id), mijn = n.e.includes(id), s = n.s[id] || []; return `<li class="${mijn ? 'ik' : ''}"><i class="nr">${n.r ? i + 1 : ''}</i>${pic(h)}<span class="nm"><b>${esc(h.naam)}</b><small>${mijn ? n.leen ? 'vandaag van jou' : 'jouw hond' : h.sekse}, ${Math.floor(Spel.maanden(h, n.t))} maanden</small></span><span class="tt">${s.map(t => kom(t)).join('<br>')}</span></li>`; };
    return [`${n.r ? '' : `<p>${B.SOORT.jong.x}</p>`}${leen(n)}${n.r ? '' : regels(n)}${mijnKeus(n, 1)}
      <p class="bzq">Waarmee roep je ${esc(roep(m))}${n.r ? ' nu' : ''}?</p><div class="bzlok" role="group" aria-label="Waarmee roep je?">${B.LOKKEN.map(w => { const was = n.lokken.find(q => q[0] === w && q[1]), k = was ? B.lokVoor(m).indexOf(w) : -1; return `<button id="bzlok-${w}" data-doe="bijzlok" data-w="${w}" aria-pressed="${n.lok === w}">${LOKBEELD[w]}<b>${B.LOK[w].n}</b><small>${k < 0 ? op.length ? 'Nog niet geprobeerd' : '' : ['Werkte heel goed', 'Hielp een beetje', 'Werkte niet'][k]}</small></button>`; }).join('')}</div>${n.r ? '' : '<p class="klein">Elke hond komt op iets anders af. Werkt het niet, kies dan bij het tweede loopje iets anders.</p>'}
      ${n.r ? '<p class="bzst"><b>Na één loopje</b></p>' : ''}<ol class="bzl">${l.map(li).join('')}</ol>${n.r ? regels(n) : ''}`, knop(n.lok ? n.r ? 'Naar het tweede loopje' : 'Naar het eerste loopje' : 'Kies eerst waarmee je roept', NK, !n.lok)];
  }
  const LOKBEELD = {
    worst: '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 26C6 14 18 8 32 8s26 6 24 18c-1 8-9 7-11 1-2-5-7-6-13-6s-11 1-13 6c-2 6-10 7-11-1z" fill="#a5432b" stroke="#5e2113" stroke-width="2"/><path d="M14 18c4-5 10-6 18-6" fill="none" stroke="#e08a6a" stroke-width="3" stroke-linecap="round"/><path d="M7 27l-5 5M57 27l5 5" stroke="#5e2113" stroke-width="3" stroke-linecap="round"/></svg>',
    eend: '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M14 22c8 4 14 0 16-6 2-8 14-9 16 0 1 4-1 6-2 8 8 0 12-4 16-7 1 14-10 21-24 21S12 32 14 22z" fill="#ffd12e" stroke="#9a6f00" stroke-width="2" transform="translate(64) scale(-1 1)"/><path d="M18 14l-9 3 9 4z" fill="#ef7d1a" stroke="#9a4c00" stroke-width="1.500"/><circle cx="24.500" cy="14" r="2" fill="#222"/><path d="M4 8l4 3M3 25l4-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    stem: '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 20c0-9 6-14 13-14 8 0 12 5 12 11l4 5-4 2v5c0 3-2 4-5 4h-4v5H11v-7c-2-3-3-7-3-11z" fill="#e9b893" stroke="#6d432a" stroke-width="2"/><path d="M33 24c-4-1-6 0-7 2 1 2 4 3 7 2z" fill="#7a1f1f"/><path d="M31 27l7 8M28 28l4 9" stroke="#d39b73" stroke-width="4" stroke-linecap="round"/><path d="M42 18l8-4M43 24h10M42 30l8 4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
  };

  // de pijl wijst naar de hond die Wim sneller vindt. Twee pijlen is een groot verschil
  const PIJL = p => { const k = p > .72 ? -2 : p > .58 ? -1 : p < .28 ? 2 : p < .42 ? 1 : 0, een = (x, d) => `<path d="M${x + (d < 0 ? 9 : 0)} 3v14L${x + (d < 0 ? 0 : 9)} 10z" fill="currentColor"/>`; return `<svg class="bzpijl" viewBox="0 0 44 20" role="img" aria-label="${['veel sneller: Nederland', 'sneller: Nederland', 'gelijk', 'sneller: België', 'veel sneller: België'][k + 2]}">${k ? Math.abs(k) === 1 ? een(17, k) : een(11, k) + een(23, k) : '<path d="M14 6h16v3H14zM14 11.500h16v3H14z" fill="currentColor"/>'}</svg>`; };
  function ploeg(n) {
    const s = B.stand(n), wis = B.magWissel(n), los = i => wis && (!n.r || i > 1), S = G.S, ei = id => S.honden.some(h => h.id === id);
    const hond = (id, i, kant) => { const h = H(id), q = n.d[i], win = q && q.w === kant, t = q ? kant === 'nl' ? q.a : q.b : 0, x = `${pic(h, kant === 'nl')}<span class="nm"><b>${esc(h.naam)}</b><small>${t ? `${kom(t)} s` : kant === 'be' ? h.sekse : ei(id) ? 'jouw hond' : 'van de club'}</small></span>`, kl = `${kant}${win ? ' win' : q ? ' mis' : ''}${kant === 'nl' && ei(id) ? ' ik' : ''}`; return kant === 'nl' && los(i) ? `<button class="${kl}" id="bzw-${id}" data-doe="bijzwis" data-w="${id}" aria-pressed="${tik === id}">${x}</button>` : `<div class="${kl}">${x}</div>`; };
    const rijen = [0, 1, 2, 3].map(i => `<li class="${i === n.r ? 'nu' : ''}">${hond(n.nl[i], i, 'nl')}<span class="tus"><small>ren ${i + 1}</small>${n.d[i] ? `<b>${n.d[i].w === 'nl' ? VLAG.nl : VLAG.be}</b>` : PIJL(B.schat(S, n, i))}</span>${hond(n.be[i], i, 'be')}</li>`).join('');
    const uitleg = !n.r ? 'Tik op twee van jouw honden om ze van plek te wisselen. De pijl wijst naar de hond die Wim sneller vindt, maar Wim heeft niet altijd gelijk.' : wis ? 'Je staat achter, dus je mag je laatste twee honden omdraaien. Tik ze allebei aan.' : '';
    return [`${n.r ? '' : `<p>${B.SOORT.ploeg.x} ${BANEN[n.b].id === 'beringen' ? 'Dit jaar lopen we bij hen.' : 'Dit jaar komen ze bij ons.'}</p>${regels(n)}`}<div class="bzsc">${VLAG.nl}<b>${s.nl}<i>-</i>${s.be}</b>${VLAG.be}${n.r ? `<small>Alle tijden samen: ${kom(s.a)} tegen ${kom(s.b)}</small>` : ''}</div>${uitleg ? `<p class="bzuit">${uitleg}</p>` : ''}<ol class="bzd">${rijen}</ol>
      ${!n.r && n.bank.length ? `<p class="bzq">Op de bank</p><div class="bzbank">${n.bank.map(id => { const h = H(id); return `<button class="nl${ei(id) ? ' ik' : ''}" id="bzw-${id}" data-doe="bijzwis" data-w="${id}" aria-pressed="${tik === id}">${pic(h, 1)}<span class="nm"><b>${esc(h.naam)}</b><small>${ei(id) ? 'jouw hond' : 'van de club'}</small></span></button>`; }).join('')}</div>` : ''}${n.r ? regels(n) : ''}`,
      knop(n.r ? `Naar ren ${n.r + 1}` : 'Zo gaan we lopen', NK)];
  }

  /* ---------- de ren ---------- */
  function ren() {
    const S = G.S, z = G.z(), n = N(); if (!n || n.af || !z) return; regel = tik = ''; G.wacht(() => {
      const K = B.koers(S, z), mij = B.mij(S, n, K), nm = naamRen(n), k = n.k; let kiek = ''; G.hudKoers(K, mij, nm); $('rec').textContent = `REC ${Spel.datum(n.t).toUpperCase()}`; Fotorol.hud(K, $('hud'), nm);
      Toneel.startKoers(K, mij, { vlug: true, kiek: mij >= 0 ? mij + 1 : 1, stempel: G.stempel(n.t), foto(f) { kiek = f; }, weg() { G.zegOmroep(k === 'lamp' ? 'En ze zijn weg, onder de lampen!' : k === 'ploeg' ? 'Nederland tegen België, en ze zijn weg!' : 'Daar gaan ze! De ene recht vooruit, de andere iets minder.'); }, beeld: G.hudStap, klaar() {
        while (!K.over) K.stap(); $('beeld').classList.remove('hondogen'); Toneel.stop(); toon(B.verwerk(S, z, K), K, kiek); } });
    }, kiesUit(LAAD[n.k]), n.k === 'lamp' ? 'avond' : '');
  }
  // niet kijken: de computer rekent, en het blad laat zien wat er gebeurde
  function snel() { const S = G.S, z = G.z(), n = N(); if (!n || n.af || !z) return; tik = ''; const u = B.snel(S, z); regel = u.klaar ? '' : kort(n, u); if (u.klaar) beloon(n, u, ''); G.bewaar(); G.teken(); }
  const kort = (n, u) => n.k === 'ploeg' ? `Ren ${u.r + 1}: ${u.w === 'nl' ? `${esc(roep(H(n.nl[u.r])))} wint, een punt voor Nederland.` : `${esc(H(n.be[u.r]).naam)} wint, een punt voor België.`}${u.om ? ' De Belgen draaien hun laatste twee honden om.' : ''}` : n.k === 'lamp' ? `${en(u.door.map(id => esc(roep(H(id)))))} ${u.door.length > 1 ? 'gaan' : 'gaat'} door.` : '';
  function toon(u, K, kiek) {
    const n = N(), S = G.S, k = n.k, eigen = n.e.map(H); let kopt = '', x = [];
    if (k === 'lamp') { const door = eigen.filter(h => u.door.includes(h.id)), af = eigen.filter(h => u.weg.includes(h.id)); if (u.r === 2) { const w = H(u.door[0]); kopt = `${esc(roep(w))} wint de Gouden Lamp`; x = [door.length ? 'Alle masten gaan uit, op één na. Daaronder sta jij.' : af.length ? `${esc(roep(af[0]))} kwam tot de finale. Dat is de tweede plaats.` : '']; } else { kopt = door.length ? `${en(door.map(h => esc(roep(h))))} ${door.length > 1 ? 'zijn' : 'is'} door` : af.length ? `De lamp van ${en(af.map(h => esc(roep(h))))} gaat uit` : `Nog ${u.door.length} honden over`; x = [door.length ? `Nog ${u.door.length} honden over, en de baan wordt stiller.` : af.length ? zeg(af[0], u.r ? '{n} was bij de laatste vier. {Hij} ligt al in de auto, onder een deken.' : 'Bij de eerste vier zat er niet in. {n} kijkt vanaf de reling hoe het afloopt.') : '']; } }
    if (k === 'ploeg') { const s = B.stand(n), a = K.d[0], b = K.d[1], v = u.o.length > 1 && !n.d[u.r].x ? Math.abs(n.d[u.r].a - n.d[u.r].b) : 0; kopt = u.w === 'nl' ? 'Een punt voor Nederland' : 'Een punt voor België'; x = [`${esc(roep(u.w === 'nl' ? a.h : b.h))} wint${v ? ` met ${kom(v)} s verschil` : ''}. Het staat <b>${s.nl}-${s.be}</b>.`, u.om ? 'De Belgische ploegleider krabt op zijn hoofd en draait zijn laatste twee honden om.' : u.r === 1 && s.be === 2 ? 'Je staat achter. Nu mag je je laatste twee honden omdraaien.' : '']; }
    if (k === 'jong') { const h = eigen[0], i = B.lokVoor(h).indexOf(u.lok), t = n.s[h.id][u.r], p = 1 + n.l.filter(id => n.s[id][u.r] < t).length; kopt = `${esc(roep(h))}: ${kom(t)} s`; x = [K.d.find(d => d.h === h).storen ? zeg(h, '{n} wilde liever spelen met de buurman. Daar komt tijd bij.') : `Dat is de ${B.plaats(p)} tijd van dit loopje.`, u.riep ? zeg(h, B.LOKZIN[u.lok][i]) : zeg(h, 'Je riep niet, dus {hij} deed het helemaal alleen.')]; }
    const w = u.o[0]?.f, wie = d => k === 'ploeg' ? (d === K.d[0] ? VLAG.nl : VLAG.be) : G.merk(K, d.i), el = $('uitslag'); $('hud').hidden = true;
    el.innerHTML = `<div class="bzuits bz-${k}"><canvas width="1100" height="300" role="img" aria-label="Finishfoto"></canvas><div class="in"><h2>${kopt}</h2>${x.filter(Boolean).map(q => `<p>${q}</p>`).join('')}<ol class="veld">${u.o.map((d, i) => `<li class="${n.e.includes(d.h.id) ? 'ik' : ''}">${wie(d)}<span>${d.storen ? '' : i + 1 + '. '}${esc(d.naam)}</span><span>${d.storen ? 'stoorde' : i && k !== 'jong' ? '+' + kom(d.f - w) : kom(d.f)}${k === 'lamp' && u.r < 2 ? LAMPJE(u.door.includes(d.h.id)) : ''}</span></li>`).join('')}</ol><button class="groot" data-doe="bijzverder" data-terug>${u.klaar ? 'Naar de prijs' : 'Verder'}</button></div></div>`;
    Toneel.finishfoto(K, el.querySelector('canvas')); if (u.klaar) beloon(n, u, kiek); G.bewaar(); el.hidden = false; el.scrollTop = 0; el.querySelector('.groot').focus({ preventScroll: true }); G.finishklok?.(K);
  }
  // de winst komt met een foto in het plakboek
  function beloon(n, u, kiek) {
    const S = G.S, U = u.eind; if (!U || U.p !== 1) return; const j = B.jaarVan(n.t), h = U.h && H(U.h); Leven.plak(S, 'bijz-' + n.k, n.k === 'ploeg' ? `Nederland wint van België met ${U.s}` : n.k === 'lamp' ? `${U.n} wint de Gouden Lamp` : `${U.n}, de Belofte van ${j}`, kiek ? Fotos.zet(kiek) : '', h || undefined, n.t);
  }

  /* ---------- na afloop ---------- */
  function slot(k, u) { // [kop, zin]
    const j = B.jaarVan(u.t), nm = esc(u.n === "Hattrick's Insulotje" ? 'Lotje' : u.n || ''), w = esc(u.w || '');
    if (k === 'lamp') return u.p === 1 ? [`${nm} wint de Gouden Lamp`, `Van zes honden bleef er één over. De lamp ${u.leen ? 'gaat mee met de eigenaar, maar jouw naam staat op het bordje' : 'staat vanaf nu in je Prijzenkast'}.`] : [`${nm} wordt ${B.plaats(u.p)}`, `De Gouden Lamp gaat naar ${w}. Volgend jaar gaan de masten weer aan.`];
    if (k === 'ploeg') return u.p === 1 ? [`Nederland wint met ${u.s}`, `${u.tijd ? 'De tijden moesten beslissen, en die waren van jullie. ' : ''}De Landenbeker staat een jaar lang in je Prijzenkast.`] : [`België wint met ${u.s.split('-').reverse().join('-')}`, `${u.tijd ? 'De tijden moesten beslissen, en die waren net te langzaam. ' : ''}De Belgen nemen de Landenbeker mee. Volgend jaar is er een nieuwe kans.`];
    return u.p === 1 ? [`${nm} is de Belofte van ${j}`, 'Twee loopjes, en samen de snelste. De rozet hangt in je Prijzenkast.'] : [`${nm} wordt ${B.plaats(u.p)}`, `De Belofte van ${j} heet ${w}. ${u.p < 4 ? 'Onthoud die naam, die kom je later vast nog tegen.' : 'Jong zijn duurt gelukkig nog even.'}`];
  }
  function klaarBlad(n) {
    const S = G.S, u = B.uitslag(S, { t: n.t }, n.k); if (!u) return ['', knopKlaar]; const [a, b] = slot(n.k, u), l = Object.entries(n.win || {}).map(([id, w]) => [H(id), w]).filter(q => q[0]);
    const tabel = n.k === 'ploeg' ? `<ol class="bzd eind">${n.d.map((q, i) => { const p = H(n.nl[i]), r = H(n.be[i]); return `<li><div class="nl ${q.w === 'nl' ? 'win' : 'mis'}">${pic(p, 1)}<span class="nm"><b>${esc(p.naam)}</b><small>${kom(q.a)} s</small></span></div><span class="tus"><small>ren ${i + 1}</small><b>${VLAG[q.w]}</b></span><div class="be ${q.w === 'be' ? 'win' : 'mis'}">${pic(r)}<span class="nm"><b>${esc(r.naam)}</b><small>${kom(q.b)} s</small></span></div></li>`; }).join('')}</ol>` : `<ol class="bzl eind">${(n.k === 'lamp' ? B.eindLamp(n) : B.eindJong(n)).map((id, i) => { const h = H(id); return `<li class="${n.e.includes(id) ? 'ik' : ''}"><i class="nr">${i + 1}</i>${pic(h)}<span class="nm"><b>${esc(h.naam)}</b></span><span class="tt">${n.k === 'jong' ? kom(B.totaal(n, id)) : i ? ['', 'finale', 'ronde 2', 'ronde 2', 'ronde 1', 'ronde 1'][i] : 'de lamp'}</span></li>`; }).join('')}</ol>`;
    return [`<div class="bzwin${u.p === 1 ? ' ja' : ''}">${B.prijs(n.k, u.p === 1, n.k === 'jong' ? B.jaarVan(n.t) : 0)}<div><h3>${a}</h3><p>${b}</p><p class="klein">Aanzien van je kennel: ${u.roem} erbij.</p></div></div>${tabel}${l.length ? G.vouw('bzwinst', `Wat ${l.length > 1 ? 'je honden' : esc(roep(l[0][0]))} ervan leerde${l.length > 1 ? 'n' : ''}`, '', l.map(([h, w]) => `${l.length > 1 ? `<h4>${esc(h.naam)}</h4>` : ''}${G.winst(h, w)}`).join('')) : ''}`, knopKlaar];
  }
  const knopKlaar = '<button class="groot" data-doe="bijzklaar">Terug naar de clubzaterdag</button>';

  /* ---------- in de Prijzenkast ---------- */
  const kast = () => { const S = G.S; return !B.geweest(S) ? '' : `<section><h3>Bijzondere dagen</h3><ul class="bzkast">${B.SOORTEN.map(k => { const l = B.gewonnen(S, k), T = B.SOORT[k]; return `<li class="${l.length ? '' : 'nog'}">${B.prijs(k, !!l.length, k === 'jong' && l.length ? l.at(-1)[0] : 0)}<b>${T.p}</b><small>${l.length ? l.map(([j, u]) => `${j}: ${esc(k === 'ploeg' ? u.s : u.n)}`).join('<br>') : 'nog niet gewonnen'}</small></li>`; }).join('')}</ul><p class="klein">Drie zaterdagen per jaar, allemaal verzonnen.</p></section>`; };
  // de regels in de kalender van dit jaar
  const kalender = j => B.agenda(G.S, j).map(([k, t]) => { const u = G.S.bijz?.[j]?.[k]; return { t, html: `<tr class="bzkal${t < (G.S.zat || G.S.t) ? ' oud' : ''}"><td>${Spel.datum(t).replace(/ \d{4}$/, '')}</td><td><b>${B.SOORT[k].n}</b><br><span class="klein">zaterdag, verzonnen</span></td><td>${u ? k === 'ploeg' ? u.s : `${u.p}e` : ''}</td></tr>` }; });

  const naarBoven = () => { const b = $('boek').querySelector('.blad'); if (b) b.scrollTop = 0; };
  const DOE = {
    // het zoeken van honden die aan elkaar gewaagd zijn kost op een telefoon een paar tellen, dus eerst het laadscherm
    bijz() { const S = G.S, z = G.z(); if (!z) return; const ga = () => { if (!B.open(S, z)) return G.teken(); open = 1; regel = tik = ''; G.bewaar(); $('laad').hidden = true; G.teken(); naarBoven(); }; if (S.bijzNu?.t === z.t) return ga(); G.wacht(ga, B.van(S, z) === 'ploeg' ? 'De ploegen worden ingeschreven.' : 'Wim zoekt honden die aan elkaar gewaagd zijn.', B.van(S, z) === 'lamp' ? 'avond' : ''); },
    bijzhond(w) { const S = G.S, z = G.z(); if (!z) return; $('uitslag').hidden = true; B.kiesEigen(S, z, w); G.bewaar(); G.teken(); $('bz-' + w)?.focus({ preventScroll: true }); },
    bijzlok(w) { const n = N(); if (!n) return; n.lok = w; G.bewaar(); G.teken(); $('bzlok-' + w)?.focus({ preventScroll: true }); },
    bijzwis(w) { const n = N(); if (!n) return; if (tik === w) tik = ''; else if (tik && B.wissel(n, tik, w)) { tik = ''; G.bewaar(); } else tik = w; G.teken(); $('bzw-' + w)?.focus({ preventScroll: true }); },
    bijzren: ren, bijzsnel: snel, bijzverder() { $('uitslag').hidden = true; G.terug3d(); G.teken(); naarBoven(); },
    bijzklaar() { delete G.S.bijzNu; open = 0; regel = ''; G.bewaar(); G.teken(); naarBoven(); }
  };
  return { kaart, blad, kast, kalender, DOE, bezig(z) { const n = z && G.S?.bijzNu; return !!n && n.t === z.t && n.r > 0 && !n.af && B.van(G.S, z) === n.k; }, get open() { return !!open; }, dicht() { open = 0; regel = tik = ''; } };
};
