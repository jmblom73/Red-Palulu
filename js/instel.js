/* Instellingen: onthoudt per apparaat wat de speler kiest en zet kleur en tekstgrootte klaar voor het scherm. */
const Instel = (() => {
  // op een telefoon past De witte reling het best, dus daar begint het spel mee (besluit van Jeroen, 26-12-2026). Een eigen keuze gaat altijd voor
  const TELEFOON = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 500;
  const SL = 'red-palulu-instel-1', STD = { kleur: 'auto', tekst: 'normaal', geluid: true, honden: true, volume: 70, muziek: true, muziekvol: 60, camera: 'regie', oefcam: 'ogen', hondkleur: false, camcorder: false, omroep: true, denk: true, toetsen: 'auto', hudmaat: 'klein', rustig: null, fps: false, maxfps: 'auto', omgeving: 'auto', gras: 'auto', publiek: 'auto', schaduw: 'auto', texturen: 'auto', vacht: 'auto', diepte: true, helder: 'normaal', tint: 'natuur', stijl: '3d', ui: TELEFOON ? 'reling' : 'renbaan' }; let v = {}; try { v = JSON.parse(localStorage.getItem(SL) || '{}') || {}; } catch (e) {}
  if (!v.band2) { v.band2 = 1; if (v.camcorder !== 'goed') delete v.camcorder; try { localStorage.setItem(SL, JSON.stringify(v)); } catch (e) {} } // sinds 25-12-2026 staat de videoband standaard uit (wens van Jeroen), ook bij wie hem nog vanzelf aan had staan
  if (v.ritme) { if (v.ritme === 'vlot' && !v.maxfps) v.maxfps = 'max'; delete v.ritme; } // Voorrang is sinds 26-12-2026 een maximum aantal beelden
  const H = document.documentElement, donkerM = matchMedia('(prefers-color-scheme:dark)'), rustM = matchMedia('(prefers-reduced-motion:reduce)'); let bijWissel = null;
  const get = k => k === 'rustig' && v.rustig == null ? rustM.matches : v[k] ?? STD[k], donker = () => get('kleur') === 'donker' || (get('kleur') === 'auto' && (H.dataset.theme ? H.dataset.theme === 'dark' : donkerM.matches));
  const kleur = () => get('kleur') === 'grijs' ? 'grijs' : donker() ? 'donker' : 'licht';
  function pas() { H.dataset.kleur = kleur(); H.dataset.tekst = get('tekst'); H.dataset.omroep = get('omroep') ? 'aan' : 'uit'; H.dataset.denk = get('denk') ? 'aan' : 'uit'; const u = get('ui'); H.toggleAttribute('data-ruim', get('hudmaat') === 'ruim'); H.dataset.menu = u === 'boekreling' ? 'renbaan' : u; H.dataset.hud = u === 'boekreling' ? 'reling' : u; }
  const wissel = () => { const was = H.dataset.kleur; pas(); if (was !== H.dataset.kleur && bijWissel) bijWissel(); }; donkerM.addEventListener('change', wissel); new MutationObserver(wissel).observe(H, { attributes: true, attributeFilter: ['data-theme'] }); pas();
  return { get, kleur, zet(k, w) { v[k] = w; try { localStorage.setItem(SL, JSON.stringify(v)); } catch (e) {} wissel(); }, standaard() { v = { band2: 1 }; try { localStorage.removeItem(SL); } catch (e) {} wissel(); }, set bijWissel(f) { bijWissel = f; } };
})();
