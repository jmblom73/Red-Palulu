/* Zoeken op alles in de cijfereditor (Jeroen, 1-1-2027: "Ik wil hier op alles kunnen zoeken, niet alleen cijfers").
   Hier staat wat er te vinden is naast de getallen zelf: woorden, karakters, bijnamen, sterke en zwakke punten, groepen, ideeën, versies, honden en de hoofdstukken van de handleiding.
   js/cijfereditor.js vraagt erom en tekent het. Elk ding is { n: naam, k: soort, x: uitleg, t: tekst om in te zoeken, doe, w: knop, knop: tekst } */
const CijferZoek = (() => {
  const L = CijferLijst, plat = s => Handleiding.plat(String(s ?? '')), vak = document.createElement('template');
  const tekst = h => { vak.innerHTML = h.replace(/<(svg|script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '); return vak.content.textContent.replace(/\s+/g, ' ').replace(/ ([.,:;?!])/g, '$1').trim(); };
  let vast = null, hoofd = null, uitleg = new Map();
  const ding = (n, k, x, doe, w, knop, bij = '') => ({ n, k, x, doe, w, knop, pn: plat(n), t: plat(`${n} ${k} ${x} ${bij}`) });
  const lees = id => ['hoofd', id, 'Lees het hoofdstuk'];
  // wat altijd hetzelfde is
  function dingen() {
    if (vast) return vast; const r = [];
    for (const w of Object.values(Woorden.LIJST)) r.push(ding(w.n, w.soort === 'karakter' ? 'Karakter' : w.soort === 'bijnaam' ? 'Bijnaam' : 'Woord', w.x + (w.soort ? ' ' + Woorden.extra(w) : ''), ...lees(w.m), (w.r || '').replace(/[|?]/g, ' ')));
    for (const P of Object.values(Spel.PERKS)) r.push(ding(P.n, P.neutraal ? 'Blijvende eigenschap' : P.goed ? 'Blijvend sterk punt' : 'Blijvend zwak punt', `Een hond met dit punt ${P.x}.`, ...lees('buffs'), 'buff perk talent'));
    for (const P of Object.values(Spel.TIJDELIJK)) r.push(ding(P.n, P.goed ? 'Tijdelijk voordeel' : 'Tijdelijk nadeel', `${P.x[0].toUpperCase() + P.x.slice(1)}. ${P.ren ? '' : `Duurt ${P.d} dagen.`}`.trim(), ...lees('buffs'), 'buff'));
    for (const g of L.GROEP) r.push(ding(g[1], 'Groep met getallen', g[2], 'groep', g[0], 'Open deze groep'));
    L.IDEE.forEach(q => r.push(ding(q.n, 'Idee', q.x, 'groep', 'idee', 'Naar de ideeën')));
    return vast = r;
  }
  const hoofdstukken = () => hoofd ||= Handleiding.HOOFD.map(h => { const x = tekst(h.x()); return { id: h.id, n: h.t, x, px: plat(x), pn: plat(h.t), t: plat(`${h.t} ${h.z || ''} ${x}`) }; });
  // een stukje tekst rond de eerste plek waar het woord staat
  function stukje(h, w) { const p = h.px.length === h.x.length ? w.map(q => h.px.indexOf(q)).filter(i => i >= 0) : []; if (!p.length) return h.x.slice(0, 120).replace(/\s\S*$/, '') + '…'; const a = Math.min(...p); let i = Math.max(0, a - 55), j = Math.min(h.x.length, a + 95); if (i) i = h.x.indexOf(' ', i) + 1; if (j < h.x.length) j = Math.max(a + w[0].length, h.x.lastIndexOf(' ', j)); return (i ? '…' : '') + h.x.slice(i, j) + (j < h.x.length ? '…' : ''); }
  const woorden = z => plat(z).split(/\s+/).filter(Boolean), past = (t, w) => w.every(q => t.includes(q));
  // hoe goed past het? 0 = precies de naam, 1 = de naam begint ermee, 2 = het staat in de naam, 3 = alleen in de uitleg
  const rang = (pn, w) => { const z = w.join(' '), k = pn.replace(/^(de|het) /, ''); return pn === z || k === z ? 0 : pn.startsWith(z) || k.startsWith(z) ? 1 : past(pn, w) ? 2 : 3; };
  return {
    woorden, past, rang, plat, tekst,
    // de uitleg van een getal, om in te zoeken
    uitleg(p, i) { let t = uitleg.get(p); if (t === undefined) { const u = CijferUitleg.tekst(p, i); uitleg.set(p, t = u ? plat(`${u.wat} ${u.hoger || ''} ${u.lager || ''}`) : ''); } return t; },
    // versies = [{ id, naam }]
    uitlegBij(w, versies = []) {
      const z = w.join('').length; if (z < 2) return []; const l = dingen().filter(d => z > 2 ? past(d.t, w) : past(d.pn, w)).map(d => ({ ...d, r: rang(d.pn, w) }));
      for (const v of versies) if (past(plat(v.naam), w)) l.push({ n: v.naam, k: 'Versie', x: 'Cijfers die je zelf hebt bewaard.', doe: 'naarversies', w: '', knop: 'Naar de versies', r: rang(plat(v.naam), w) });
      if (z > 2) for (const h of hoofdstukken()) if (past(h.t, w)) { const r = rang(h.pn, w); l.push({ n: h.n, k: 'Handleiding', x: stukje(h, w), doe: 'hoofd', w: h.id, knop: 'Lees het hoofdstuk', r: r + .5 }); }
      return l.sort((a, b) => a.r - b.r);
    }
  };
})();
