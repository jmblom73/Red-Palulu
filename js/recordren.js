/* Recordren: versla Lotjes echte baanrecords (Jeroen koos dit op 30-12-2026, nummer 4 uit het lijstje: "Versla Lotjes tijd").
   In de vrije modus loop je op Amsterdam, Oss, Oude Pekela en Son tegen de tijd die Lotje echt liep (ECHTRECORD in js/spel.js, verteld door Jeroen). Je eigen beste ren loopt als doorzichtige hond mee.
   Echt en spel blijven uit elkaar: Lotjes tijden komen alleen uit ECHTRECORD en veranderen nooit, jouw tijden heten overal speltijden en staan apart in localStorage. De doorzichtige hond is altijd een ren uit dit spel, nooit Lotjes echte ren: hoe die ging, weet niemand meer op de meter.
   Omstandigheden (keuze van Claude, nagemeten met kennelgame/recordren/haalbaar.js): droge baan, vijf honden uit klasse A erbij, een topdag, de volle boost en geen ongelukken. Aan de snelheid zelf verandert niets.
   scherm.js roept maak aan met wat dit bestand nodig heeft, toneel.js roept schim aan. */
const RecordRen = (() => {
  const OPSLAG = 'red-palulu-record-1', BANEN4 = ['amsterdam', 'oss', 'pekela', 'son'] /* van makkelijk naar moeilijk, zo kwam het uit de metingen */, STAP = .1, ER = Spel.ECHTRECORD;
  let D = null;
  const goed = q => q && q.t > 15 && q.t < 40 && Array.isArray(q.s) && Array.isArray(q.l) && q.s.length > 50 && q.s.length === q.l.length && [...q.s, ...q.l].every(Number.isFinite);
  const lees = () => { if (D) return D; let q = {}; try { q = JSON.parse(localStorage.getItem(OPSLAG)) || {}; } catch (e) { /* dan leeg beginnen */ } D = { baan: BANEN4.includes(q.baan) ? q.baan : 'pekela', hond: typeof q.hond === 'string' ? q.hond : 'nu', b: {}, n: {} }; for (const b of BANEN4) { if (goed(q.b?.[b])) D.b[b] = q.b[b]; D.n[b] = Math.max(0, Math.round(+q.n?.[b]) || 0); } return D; };
  const bewaar = () => { try { localStorage.setItem(OPSLAG, JSON.stringify(D)); } catch (e) { /* dan alleen nu */ } };
  const klopt = b => { const q = lees().b[b]; return !!q && q.t < ER[b].t - .001; }, geklopt = () => BANEN4.filter(klopt);
  // op de baan zoals hij hoort te zijn, ook als je hem in de baaneditor hebt aangepast: anders zijn de tijden niet te vergelijken
  const baanVan = b => Spel.BANEN[b].eigen ? JSON.parse(JSON.stringify(Spel.BASIS[b])) : Spel.BANEN[b];

  /* ---------- je beste ren onthouden en teruglezen: tien keer per seconde waar de hond was, in centimeters ---------- */
  function spoorVan(K, i) { const b = K.band, d = K.d[i], s = [], l = []; let j = 0; for (let t = 0; t <= d.f + STAP; t += STAP) { while (j < b.t.length - 2 && b.t[j + 1] < t) j++; const x = b.d[j][i], y = b.d[j + 1][i], u = Spel.clamp((t - b.t[j]) / Math.max(1e-6, b.t[j + 1] - b.t[j]), 0, 1); s.push(Math.round((x[0] + (y[0] - x[0]) * u) * 100)); l.push(Math.round((x[1] + (y[1] - x[1]) * u) * 100)); } return { s, l }; }
  const opT = (q, t) => { const n = q.s.length - 1, x = Spel.clamp(t / STAP, 0, n - 1e-6), i = Math.floor(x), u = x - i, v = (q.s[Math.min(n, i + 1)] - q.s[i]) / 100 / STAP, over = Math.max(0, t - n * STAP); return { s: (q.s[i] + (q.s[i + 1] - q.s[i]) * u) / 100 + v * over, lat: (q.l[i] + (q.l[i + 1] - q.l[i]) * u) / 100, v, vl: (q.l[i + 1] - q.l[i]) / 100 / STAP }; };
  const opS = (q, s) => { let a = 0, b = q.s.length - 1; s *= 100; if (s <= q.s[0]) return 0; if (s >= q.s[b]) return b * STAP; while (b - a > 1) { const m = (a + b) >> 1; if (q.s[m] <= s) a = m; else b = m; } return (a + (s - q.s[a]) / Math.max(1, q.s[b] - q.s[a])) * STAP; };

  /* ---------- de doorzichtige hond ---------- */
  function schim(K, S) {
    const q = K.schim, M = new THREE.MeshLambertMaterial({ color: '#e8f1ff', emissive: '#8fb4f0', emissiveIntensity: .5, transparent: true, opacity: 0 }), g0 = { value: 1 };
    // aan de randen helderder dan in het midden, zodat je de vorm van de hond ziet en de baan erdoorheen
    M.onBeforeCompile = s => { s.uniforms.uDicht = g0; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uDicht;\nvoid main() {').replace('#include <opaque_fragment>', 'diffuseColor.a = uDicht * mix(.42, 1., pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6));\n#include <opaque_fragment>'); };
    const h = new Hond3D.Hond({ vacht: Spel.vacht(K.d[0].h.gen, K.d[0].h.zaad), schaal: q.maat || 1, bouw: [0, 0, 0, 0], teef: q.teef ? 1 : 0, dek: 0, korf: true, ras: 'whippet' }); h.groep.traverse(m => { if (m.isMesh) { m.material = M; m.castShadow = m.receiveShadow = false; m.renderOrder = 3; } }); if (h.schil) h.schil.visible = false; h.groep.visible = false; S.add(h.groep);
    return { h, M, get zien() { return h.groep.visible; }, verberg() { h.groep.visible = false; }, weg() { h.weg(); M.dispose(); }, stap(dt, ogen) {
      const t = K.t, g = h.groep, eind = q.t; if (K.wacht > 0 || t < .2 || t > eind + .9) { g.visible = false; return; }
      const x = opT(q, t), p = Baan3D.plek(K.baan, x.s, x.lat), len = .47 * h.S, m = K.d[K.mij], dicht = m && ogen && Math.abs(m.s - x.s) < 1.6 && Math.abs(m.lat - x.lat) < .9 ? .12 : 1; /* door hondenogen mag hij je het zicht niet nemen */
      h.yaw = (h.yaw || 0) + (-Math.atan2(x.vl, Math.max(x.v, 5)) - (h.yaw || 0)) * Math.min(1, dt * 7); h.hel = (h.hel || 0) + ((K.bocht(x.s) ? -.34 * x.v / 15 : 0) - (h.hel || 0)) * Math.min(1, dt * 4);
      g.position.set(p.x - Math.cos(p.h) * len, 0, p.z + Math.sin(p.h) * len); g.rotation.y = p.h + h.yaw; h.galop(dt, x.v, h.hel, 0); g0.value = dicht * Spel.clamp((x.s - K.s0 - .6) / 2, 0, 1) * Spel.clamp((eind + .9 - t) / .8, 0, 1); g.visible = g0.value > .01;
    } };
  }

  /* ---------- het scherm, de ren en de uitslag ---------- */
  function maak(o) {
    const { $, esc, kom } = o; let open = false, laatste = null, bezig = false; const echt = b => ER[b], naamB = b => Spel.BANEN[b].n, verschil = x => `${x < 0 ? '−' : '+'}${kom(Math.abs(x))}`;
    const honden = () => { const l = o.S.honden.filter(h => Spel.maanden(h, o.S.t) >= 15); return l.some(h => h.echt) ? l : [o.lotje(), ...l]; }, sleutel = h => h.echt ? 'nu' : h.id, kies = () => { const l = honden(); return l.find(h => sleutel(h) === lees().hond) || l.find(h => h.echt) || l[0]; };
    const waar = b => { const r = echt(b); return r.dag ? `${Spel.datum(r.dag)}, ${r.bij}` : `in ${r.jaar}`; }, eigenC = () => Object.keys(Spel.eigenCijfers || {}).length > 0;
    const kaart = () => { const n = geklopt().length; return `<section class="reckaart"><h2>Versla Lotjes tijd</h2><p>Loop met je eigen hond tegen de vier baanrecords die Lotje in 1989 echt liep. ${n ? n === 4 ? '<b>Je hebt ze alle vier verslagen.</b>' : `<b>${n} van de 4 verslagen.</b>` : 'Je beste ren loopt als doorzichtige hond met je mee.'}</p><div class="rij"><button data-doe="recopen" id="v-rec">Naar de recordrennen</button></div></section>`; };
    function scherm() {
      const d = lees(), k = kies(), L = echt(d.baan), q = d.b[d.baan];
      o.boek(`<h1>Versla Lotjes tijd</h1><p>Lotje liep deze vier baanrecords in 1989 echt. Kun jij ze in het spel verslaan?</p>
      <section class="vrij"><h2>De baan</h2><div class="recs" role="group" aria-label="Baan">${BANEN4.map((b, i) => { const m = d.b[b], ok = klopt(b); return `<button data-doe="recbaan" data-w="${b}" id="rec-${b}" aria-pressed="${b === d.baan}" class="${ok ? 'ok' : ''}"><b>${esc(naamB(b))}</b><small>${i === 0 ? 'makkelijkste' : i === 3 ? 'zwaarste' : ''}</small><span class="rt-e"><i>Lotje, echt</i>${kom(ER[b].t)}</span><span class="rt-s"><i>Jij, in het spel</i>${m ? kom(m.t) : '<u aria-label="nog geen tijd">nog geen</u>'}</span><em>${m ? ok ? 'Verslagen' : m.t - ER[b].t < .001 ? 'Precies gelijk' : `${kom(m.t - ER[b].t)} te langzaam` : ''}</em></button>`; }).join('')}</div>
      <p class="klein"><b>Echt:</b> ${kom(L.t)} seconden, ${esc(waar(d.baan))}. ${L.m ? `Dat was over ${L.m} meter.` : 'Hoe lang de baan toen precies was, weten we niet.'} <b>In het spel:</b> ${Spel.kort(baanVan(d.baan))} meter.${q ? ` Je beste speltijd is ${kom(q.t)}, van ${esc(q.n)}. Die ren loopt als doorzichtige hond mee. In beeld zie je hoeveel seconden je voor (−) of achter (+) ligt op die hond.` : ' Na je eerste ren loopt je beste ren als doorzichtige hond mee.'}</p>${Spel.BANEN[d.baan].eigen ? '<p class="klein">Je hebt deze baan aangepast. Voor een recordren gebruikt het spel de gewone baan.</p>' : ''}${eigenC() ? '<p class="vmeld" role="status">Je speelt met eigen cijfers. Je kunt gewoon lopen, maar je tijd telt dan niet.</p>' : ''}</section>
      <section class="vrij"><h2>Jouw hond</h2><div class="rechonden" role="group" aria-label="Jouw hond">${honden().map(h => `<button data-doe="rechond" data-w="${esc(sleutel(h))}" id="rec-h-${esc(sleutel(h))}" aria-pressed="${h === k || sleutel(h) === sleutel(k)}">${o.stal(Spel.vacht(h.gen, h.zaad), h)}<span>${esc(h.naam)}</span></button>`).join('')}</div>
      <p class="klein">Bij een recordren is je hond op zijn best, met een topdag. De baan is droog, er lopen vijf honden uit klasse A mee en niemand valt. Je kiest zelf: vroeg in de ren cruise voor een gelijkmatig tempo, onderweg een Versnelling tot de adem op is, of je adem sparen voor een Eindboost vanaf 85% van de ren.</p></section>
      <section><div class="rij"><button data-doe="recweg" data-terug>Terug naar de vrije modus</button></div></section>`, `<button class="groot" data-doe="recgo" id="rec-go">Naar het starthok</button>`, false);
    }
    const topdag = h => { const S = o.S; let t = S.t; for (let i = 0; i < 400; i++) { t = S.t + Math.floor(Math.random() * 3000) * Spel.DAG; if (Spel.dagvorm(h, t) >= 1.4) break; } return t; };
    function go() {
      const S = o.S, d = lees(), b = d.baan, baan = baanVan(b), h0 = kies(), fit = h => { h = structuredClone(h); Object.assign(h, { moe: 0, blessure: 0, warm: 'rustig', lc: { t0: S.t + 1e12, c: 214 } }); for (const k of ['inl', 'inzet', 'drachtig', 'pupM', 'geheim', 'vuil', 'rust', 'schors']) delete h[k]; return h; };
      const mijn = fit(Spel.opNiveau(h0, 0, S.t, 1)), pot = ['reuA', 'teefA'].flatMap(k => S.riv[k] || []).filter(h => h && h.gen && !h.vast && !S.vast?.[h.id] && h.naam !== h0.naam).sort(() => Math.random() - .5).slice(0, 5).map(h => fit(Spel.opNiveau(h, 0, S.t))), mij = Math.floor(Math.random() * (pot.length + 1)); pot.splice(mij, 0, mijn);
      const K = new Spel.Koers(Object.assign(pot, { hok: Spel.lotHok(pot.length) }), baan, Spel.kort(baan), topdag(mijn), { weer: { ...Spel.DROOG, u: 7, dag: Spel.dat('1989-06-25') }, veilig: true, samen: 1, hand: x => x === mijn }); K.dag = S.t; const q = d.b[b]; K.rec = { baan: b, t: ER[b].t, telt: !eigenC() }; if (q && q.af === K.afstand) K.schim = q; laatste = K; $('uitslag').hidden = true; const naam = `Lotje echt ${kom(ER[b].t)}`;
      o.wacht(() => { o.hudKoers(K, mij, naam); Toneel.startKoers(K, mij, { weg: () => { o.hud.o.textContent = 'En ze zijn weg!'; o.hud.zei = 0; }, beeld: o.hudStap, foto: o.flits, stempel: o.stempel(S.t), klaar: () => af(K, mij) }); }, 'De baan wordt geharkt.');
    }
    // boven de stand: Lotjes echte tijd, en hoe ver je voor of achter ligt op je eigen beste ren
    let hudT = -9; function hud(K) {
      const e = $('ronde'); if (!e || !K.schim || K.wacht > 0) { hudT = -9; return; } if (Math.abs(K.t - hudT) < .15) return; hudT = K.t; const m = K.d[K.mij], x = m.f ? m.f - K.schim.t : K.t - opS(K.schim, m.s), tekst = `Lotje echt ${kom(K.rec.t)}<b class="${x <= 0 ? 'voor' : 'na'}"><i aria-hidden="true"></i>${verschil(x)}</b>`; if (e.innerHTML !== tekst) { e.innerHTML = tekst; e.title = 'Het verschil met je eigen beste ren'; }
    }
    function af(K, mij) {
      o.zetHer({ K, mij, naam: `Recordren, Lotje echt ${kom(K.rec.t)}` }); while (!K.over) K.stap(); const d = lees(), b = K.rec.baan, m = K.d[mij], uit = K.uitslag(), telt = !!m.f && !m.val && !m.storen, t = telt ? +m.f.toFixed(2) : 0, oud = d.b[b], was = klopt(b), beter = telt && K.rec.telt && (!oud || oud.af !== K.afstand || t < oud.t - .001); d.n[b]++;
      if (beter) d.b[b] = { t, n: m.naam, af: K.afstand, op: Date.now(), maat: m.h.maat || 1, teef: m.h.echt || m.h.sekse === 'reu' ? 0 : 1, ...spoorVan(K, mij) }; bewaar();
      const R = K.rec.t, winst = telt && t < R - .001, gelijk = telt && Math.abs(t - R) < .001, alle = winst && K.rec.telt && !was && geklopt().length === 4, w = uit[0], u = $('uitslag'), pl = uit.indexOf(m) + 1;
      u.innerHTML = `<div><canvas width="1100" height="300" role="img" aria-label="Finishfoto"></canvas><div class="in"><h2>${!telt ? `${esc(m.naam)} stoorde, dus de tijd telt niet` : winst ? 'Sneller dan Lotjes echte tijd!' : gelijk ? 'Precies Lotjes echte tijd!' : `Nog ${kom(t - R)} seconden te langzaam`}</h2>
      <dl class="rectijd"><div class="rt-e"><dt>Echt gelopen</dt><dd>${kom(R)}</dd><dd>Lotje, ${esc(naamB(b))}, ${ER[b].jaar}</dd></div><div class="rt-s${winst ? ' ok' : ''}"><dt>In het spel</dt><dd>${telt ? kom(t) : '-'}</dd><dd>${esc(m.naam)}${telt ? `, ${pl}e, ${verschil(t - R)}` : ''}</dd></div></dl>
      <p>${beter ? oud ? `<b>Je nieuwe beste speltijd.</b> Je oude was ${kom(oud.t)}.` : '<b>Je eerste speltijd op deze baan.</b>' : !K.rec.telt ? 'Je speelt met eigen cijfers, dus deze tijd telt niet.' : oud ? `Je beste speltijd hier blijft ${kom(oud.t)}, van ${esc(oud.n)}.` : ''}${beter ? ' Deze ren loopt de volgende keer als doorzichtige hond mee.' : ''}${winst ? ` In het echt blijft ${kom(R)} natuurlijk staan.` : ''}${alle ? ' <b>Daarmee heb je alle vier de tijden van Lotje verslagen!</b>' : ''}</p>
      <ol class="veld">${uit.map((x, j) => `<li class="${x === m ? 'ik' : ''}">${o.dek(x.i)}<span>${x.storen || x.val ? '' : j + 1 + '. '}${esc(x.naam)}</span><span>${x.val ? 'gevallen' : x.storen ? 'stoorde' : j ? o.na100(x.f, w.f) : kom(x.f)}</span></li>`).join('')}</ol><div class="rij uit"><button class="groot" data-doe="recgo">Nog een keer</button><button data-doe="recopen" data-terug>Andere baan of hond</button>${o.herKnop}</div></div></div>`;
      $('hud').hidden = true; $('beeld').classList.remove('hondogen'); u.hidden = false; Toneel.stop(); Toneel.finishfoto(K, u.querySelector('canvas')); u.querySelector('.groot').focus({ preventScroll: true });
    }
    const boven = () => { const q = $('boek').querySelector('.blad'); if (q) q.scrollTop = 0; };
    return { kaart, scherm, hud, get open() { return open; }, sluit() { open = false; }, DOE: {
      recopen() { $('uitslag').hidden = true; open = true; o.toon(kies()); scherm(); boven(); $('rec-go')?.focus({ preventScroll: true }); }, recweg() { open = false; o.toon3d(); o.teken(); $('v-rec')?.focus({ preventScroll: true }); },
      recbaan(w) { if (BANEN4.includes(w)) { lees().baan = w; bewaar(); scherm(); } }, rechond(w) { lees().hond = w; bewaar(); o.toon(kies()); scherm(); }, recgo() { open = true; go(); }
    } };
  }
  return { maak, schim, geklopt, BANEN: BANEN4, tijd: b => lees().b[b]?.t || 0, _: { lees, spoorVan, opT, opS, vergeet() { D = null; } } };
})();
