/* De knop "Er klopt iets niet" (werklijst van Jeroen, 31-12-2026, punt 7): "Eén klik bewaart een schermafdruk en de stand van het spel in een bestandje. Dat sleep je in ons gesprek, en ik zie meteen wat er misging."
   Er gaat niets over internet: het bestand komt alleen op het apparaat van de speler. Uitlezen: test-tv/melding/lees.js in de projectmap.
   Vanaf het begin onthoudt dit stukje de laatste fouten en de laatste zestig dingen die de speler deed (welke knop, niet wat er getypt werd). */
const Melding = (() => {
  const fouten = [], daden = [], zet = (l, x, n) => { l.push(x); if (l.length > n) l.shift(); }, kaal = t => String(t ?? '').replace(/\s+/g, ' ').trim(), nu = () => Math.round(performance.now() / 100) / 10;
  addEventListener('error', e => { if (e.message) zet(fouten, [nu(), kaal(e.message).slice(0, 300), `${String(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}`, String(e.error?.stack || '').slice(0, 900)], 25); });
  addEventListener('unhandledrejection', e => zet(fouten, [nu(), 'belofte: ' + kaal(e.reason?.message || e.reason).slice(0, 300), '', String(e.reason?.stack || '').slice(0, 900)], 25));
  for (const n of ['error', 'warn']) { const q = console[n]; console[n] = (...a) => { zet(fouten, [nu(), n + ': ' + kaal(a.map(x => x?.message || x).join(' ')).slice(0, 300), '', String(a.find(x => x?.stack)?.stack || '').slice(0, 900)], 25); q.apply(console, a); }; }
  document.addEventListener('click', e => { const b = e.target.closest?.('button,summary,a,select,input'); if (b) zet(daden, [nu(), b.dataset.doe || b.id || b.tagName.toLowerCase(), b.dataset.w || '', b.matches('input') ? '' : kaal(b.innerText || b.getAttribute('aria-label')).slice(0, 40)], 60); }, true);
  addEventListener('keydown', e => { if (!e.repeat && !e.target.matches?.('input,textarea')) zet(daden, [nu(), 'toets', e.code, ''], 60); if (e.code === 'F8' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); self.__spel?.DOE.mis(); } }, true);
  // het scherm als html, met het 3D-beeld als plaatje erin. Zo is het later precies na te maken
  function blad(beeld) {
    const rol = [...document.querySelectorAll('body *')].filter(e => e.scrollTop > 0 || e.scrollLeft > 0); rol.forEach(e => e.setAttribute('data-rol', `${Math.round(e.scrollLeft)},${Math.round(e.scrollTop)}`)); const k = document.body.cloneNode(true); rol.forEach(e => e.removeAttribute('data-rol'));
    k.querySelectorAll('script,iframe').forEach(e => e.remove());
    { const na = k.querySelectorAll('canvas'); document.querySelectorAll('canvas').forEach((q, n) => { if (q.id === 'beeld' || !na[n] || !q.width || q.width > 900) return; try { const i = document.createElement('img'); for (const a of q.attributes) i.setAttribute(a.name, a.value); if (!q.style.width) i.style.width = q.offsetWidth + 'px'; i.src = q.toDataURL(); na[n].replaceWith(i); } catch (e) { /* dan zonder */ } }); } // het kaartje van de baan
    const c = k.querySelector('#beeld'), i = document.createElement('img'); i.id = 'beeld'; i.src = beeld ? '#beeld' : ''; c?.replaceWith(i); const w = k.querySelector('#instel'); if (w) { w.hidden = true; w.innerHTML = ''; }
    k.querySelectorAll('[src^="data:"],[src^="blob:"]').forEach(e => { if (e.getAttribute('src').length > 60000 || e.getAttribute('src').startsWith('blob:')) e.setAttribute('src', ''); }); k.querySelectorAll('#misvak').forEach(e => e.remove());
    return `<html ${[...document.documentElement.attributes].map(a => `${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join(' ')}>${k.outerHTML}</html>`;
  }
  // wat het spel op dit apparaat bewaart: instellingen, eigen banen en cijfers. De kennel staat er al bij, foto's van de honden gaan niet mee
  function opslag() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k) || ''; if (/^red-palulu/.test(k) && v.length < 60000 && !/^data:/.test(v)) o[k] = v; } return o; }
  const probeer = f => { try { return f(); } catch (e) { return 'fout: ' + e.message; } };
  // S = de kennel, waar = waar de speler was, K = de ren die loopt of net gelopen is
  async function maak({ S, waar, K }) {
    const beeld = probeer(() => Toneel.schermfoto()), ok = /^data:image/.test(beeld); let ren = null;
    if (K) { ren = { baan: K.baan?.id, afstand: K.L, dag: K.dag, t: +(+K.t || 0).toFixed(2), wacht: K.wacht, weer: K.weer, nat: K.nat, d: probeer(() => K.d.map(d => ({ n: d.h?.naam, s: +(+d.s).toFixed(2), lat: +(+d.lat).toFixed(2), v: +(+d.v).toFixed(2), val: d.val, klaar: d.f, dek: d.i }))) }; try { const p = Herhaling.pak(K); if (p) { const u = await Herhaling.zip(p); if (u.length < 9e5) { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); ren.band = btoa(s); } } } catch (e) { ren.band = ''; } }
    return JSON.stringify({ redpalulu: 1, soort: 'melding', op: new Date().toISOString(), speeltijd: nu(), waar, adres: location.origin + location.pathname,
      scherm: { b: innerWidth, h: innerHeight, dpr: devicePixelRatio, zoom: self.visualViewport?.scale, vol: !!document.fullscreenElement, toestel: navigator.userAgent, kaart: probeer(() => Toneel.kaart()), meting: probeer(() => Toneel.meting()), kwaliteit: probeer(() => Kwaliteit.k), fps: probeer(() => Toneel.fps), camera: probeer(() => [Toneel.cam, Toneel.zicht]) },
      fouten, daden, opslag: probeer(opslag), bestanden: probeer(() => performance.getEntriesByType('resource').filter(q => /\.(js|css)(\?|$)/.test(q.name)).map(q => [q.name.split('?')[0].split('/').slice(-2).join('/'), q.decodedBodySize])),
      ren, kennel: S, html: probeer(() => blad(ok)), beeld: ok ? beeld : '' });
  }
  const naam = () => { const d = new Date(), t = n => String(n).padStart(2, '0'); return `Er klopt iets niet ${t(d.getDate())}-${t(d.getMonth() + 1)}-${d.getFullYear()} ${t(d.getHours())}.${t(d.getMinutes())}.${t(d.getSeconds())}.json`; };
  // een kort bericht onder in beeld
  let klok = 0; function zeg(x) { let v = document.getElementById('misvak'); if (!v) { v = document.createElement('div'); v.id = 'misvak'; v.setAttribute('role', 'status'); document.body.append(v); } v.innerHTML = x; v.hidden = false; clearTimeout(klok); klok = setTimeout(() => { v.hidden = true; }, 9000); }
  return { maak, naam, zeg, fouten, daden };
})();
