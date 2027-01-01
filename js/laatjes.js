/* Instellingen in vijf laatjes (punt 23 van het rapport, door Jeroen gekozen op 1-1-2027): "Straks zie je eerst de vier die je het vaakst nodig hebt, en daaronder vijf laatjes."
   Dit bestand regelt alleen de kast: wat bovenaan staat, welk laatje open is en welke vier de speler zelf kiest. Wat er in de laatjes ligt, staat in instelScherm van js/scherm.js.
   Een laatje is { id, n, kort, l }, en in l staan losse instellingen { id, n, h(boven) }, kopjes { kop } en vaste stukken { vast }. Een instelling die bovenaan staat, ligt niet ook nog in het laatje */
const Laatjes = (() => {
  const GEWOON = self.Tv?.aan ? ['geluid', 'muziek', 'detail', 'tvmuis'] : ['geluid', 'muziek', 'detail', 'tekst'], MAX = 4; let open = '', kies = false;
  const stuk = (K, id) => { for (const k of K) for (const q of k.l) if (q.id === id) return q; }, vier = K => { const v = Instel.get('vier'); return (Array.isArray(v) ? v : GEWOON).filter(id => stuk(K, id)).slice(0, MAX); };
  const en = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} en ${l.at(-1)}` : l[0];

  function laatje(k, boven) {
    const aan = open === k.id, weg = k.l.filter(q => boven.includes(q.id)).map(q => q.n); let kop = '', uit = '';
    if (aan) for (const q of k.l) { if (q.kop) { kop = `<h4>${q.kop}</h4>`; continue; } const h = q.vast ?? (boven.includes(q.id) ? '' : q.h(false)); if (h) { uit += kop + h; kop = ''; } } // een kopje zonder iets eronder valt weg
    return `<div class="laatje${aan ? ' open' : ''}"><button class="lade" id="lade-${k.id}" data-doe="lade" data-w="${k.id}" aria-expanded="${aan}"><b>${k.n}</b><small>${k.kort}</small><i></i></button>${aan ? `<div class="ladein">${uit}${weg.length ? `<p class="klein">${en(weg)} ${weg.length > 1 ? 'staan' : 'staat'} bovenaan.</p>` : ''}</div>` : ''}</div>`;
  }
  // zelf kiezen wat er bovenaan staat
  function kiezer(K) {
    const v = vier(K), vol = v.length >= MAX, n = MAX - v.length;
    return `<section class="vierkies"><h3>Wat wil je bovenaan?</h3><p class="klein" role="status">${vol ? 'Je hebt er vier. Wil je een andere? Tik er dan eerst een uit.' : `Kies er nog ${['', 'één', 'twee', 'drie', 'vier'][n]}.`}</p>${K.map(k => { const l = k.l.filter(q => q.id && q.h(true)); return l.length ? `<h4>${k.n}</h4><div class="rij">${l.map(q => `<button id="vier-${q.id}" data-doe="vierzet" data-w="${q.id}" aria-pressed="${v.includes(q.id)}"${vol && !v.includes(q.id) ? ' disabled' : ''}>${q.n}</button>`).join('')}</div>` : ''; }).join('')}<div class="rij vierklaar"><button id="vierklaar" data-doe="vierkies">Zo is het goed</button><button id="viergewoon" data-doe="viergewoon">Gewone vier</button></div></section>`;
  }
  return {
    get open() { return open; }, set open(x) { open = x; kies = false; }, get kies() { return kies; }, GEWOON,
    dicht() { open = ''; kies = false; },
    tik(id) { open = open === id ? '' : id; }, wissel() { kies = !kies; open = ''; },
    zet(K, id) { const v = vier(K), i = v.indexOf(id); if (i >= 0) v.splice(i, 1); else if (v.length < MAX) v.push(id); Instel.zet('vier', v); }, gewoon() { Instel.zet('vier', null); },
    html(K, onder) { if (kies) return kiezer(K); const v = vier(K); return `<section class="boven">${v.map(id => stuk(K, id).h(true)).join('')}</section><div class="ladekast">${K.map(k => laatje(k, v)).join('')}</div><div class="rij onderkast">${onder}<button id="vierkies" data-doe="vierkies">Andere vier bovenaan</button></div>`; },
    // een laatje dat opengaat, schuift naar boven in beeld
    schuif(u, id) { const b = document.getElementById(`lade-${id}`); if (!u || !b) return; const d = b.getBoundingClientRect().top - u.getBoundingClientRect().top, z = u.clientHeight ? u.getBoundingClientRect().height / u.clientHeight : 1; u.scrollTop += d / (z || 1) - 8; }
  };
})();
