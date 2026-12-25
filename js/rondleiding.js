/* Rondleiding: een gids die meeloopt in het echte spel. Elke stap wacht tot je het zelf hebt gedaan, of tot je op Volgende klikt.
   Nieuwe spelers lopen hem in hun eigen kennel. Wie al een kennel heeft, loopt hem in een oefenkennel die niet wordt bewaard (zie `oefen` in scherm.js). */
self.Rondleiding = (() => {
  const $ = i => document.getElementById(i), q = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), SL = 'red-palulu-rondleiding-1';
  const spel = () => self.__spel, S = () => spel().S, start = () => spel().start;
  let nr = -1, stil = -1, oefen = false, getoond = '', gescrold = '';
  // waar kijkt de speler nu naar?
  const waar = () => !$('uitslag').hidden ? 'uitslag' : !$('hud').hidden ? ($('hud').className === 'speel' ? 'training' : $('hud').classList.contains('prijs') ? 'prijs' : 'koers') : 'boek';
  const jong = () => S().honden[1] || S().honden[0], zij = h => h.sekse === 'teef' ? 'ze' : 'hij', Zij = h => h.sekse === 'teef' ? 'Ze' : 'Hij', naam = h => `<b>${esc(h.naam)}</b>`;
  // de hond die vandaag loopt: je jonge hond, of Lotje als die niet mag starten
  const loper = () => { const s = S(), e = Spel.KAL[s.i]; return [jong(), ...s.honden].find(h => toer(h) || !Spel.magStarten(h, e, s.t)) || jong(); };
  const toer = h => Object.values(S().toer || {}).find(T => T.mijn.includes(h.id));
  const heat = h => { const T = toer(h), i = T ? T.h.findIndex(r => r.l.includes(h.id)) : -1; return i < 0 ? null : { r: T.h[i], w: `${T.key}:${i}` }; };
  const voorbij = () => S().i > 0; // de eerste wedstrijddag is achter de rug
  const gelopen = () => voorbij() || loper().uitslagen.length > 0;
  const zwak = h => { const p = Spel.plafond(h.gen); return [['duur', 'fiets', 'Fietsen met de hond'], ['start', 'bal', 'Tennisbal in de Drunense Duinen'], ['hart', 'sok', 'Trekken aan een sok']].sort((a, b) => (p[b[0]] - h.k[b[0]]) - (p[a[0]] - h.k[a[0]]))[0]; };

  /* dicht = de knop verbergt alleen de kaart, zodat je het beeld ziet; de volgende stap komt vanzelf.
     deel = hoofdstuk, t = titel, x = tekst, bij = wat er oplicht, tab = op welk tabblad, op = in welk beeld, klaar = wanneer de stap gedaan is, knop = tekst van de knop */
  const STAP = [
    { deel: 'Je eerste nest', t: 'Kies een vader', x: () => `Elke pup krijgt van beide ouders de helft van de aanleg. Lees bij elke reu wat <b>sterk</b> en <b>zwakker</b> is. ${start().reu ? 'Tevreden? Laat het nest dan geboren worden.' : 'Klik op een reu die je aanstaat.'}`, bij: () => start().reu ? q('[data-doe=eerstenest]') : q('.keus button'), klaar: () => S() || start()?.nest },
    { deel: 'Je eerste nest', t: 'Kies één pup', x: () => 'Klik op de namen om alle pups te bekijken. De sterren zijn een schatting: een pup kan mee- of tegenvallen. Let ook op pups die ruw spelen, want die storen later soms in een ren. Ligt er een pup met een <b>★</b> bij? Die heeft een superaanleg.', bij: () => q('.namen'), klaar: () => S(), knop: 'Bekijk de pups', dicht: 1 },
    { deel: 'De kennel', t: 'Wat kan je hond?', tab: 'kennel', x: () => `Dit is ${naam(jong())}. De <b>donkere balk</b> is wat ${zij(jong())} nu kan. <b>Geel</b> is de aanleg: zo ver kan ${zij(jong())} komen met training en ervaring.`, bij: () => q('.blad .eig'), knop: 'Volgende' },
    { deel: 'De kennel', t: 'Vorm en vermoeidheid', tab: 'kennel', x: () => 'Een hoge <b>vorm</b> maakt je hond sneller. Komt <b>Vermoeid</b> boven de 55, dan helpt training nog maar weinig. Boven de 70 dreigt een blessure. Kies dan Rust en massage.', bij: () => q('.blad .twee'), knop: 'Volgende' },
    { deel: 'De kennel', t: 'Kies een training', tab: 'kennel', x: () => { const z = zwak(jong()); return `${naam(jong())} heeft de meeste ruimte bij ${Spel.EIG[z[0]].toLowerCase()}. Kies daarom <b>${z[2]}</b>. De training loopt door tot de volgende wedstrijd.`; }, bij: () => $('tr-' + zwak(jong())[1]), klaar: () => voorbij() || Spel.TRAINING[jong().training].w },
    { deel: 'De kennel', t: 'Train zelf mee', tab: 'kennel', x: () => 'Je kunt deze training ook zelf spelen, door de ogen van je hond. Een goede score maakt hem tot 60% beter. Slecht spelen kost niets.', bij: () => q('.blad [data-doe=speel]'), klaar: () => voorbij() || Object.keys(jong().spel || {}).length, knop: 'Overslaan' },
    { deel: 'De kennel', t: 'Voeding', tab: 'kennel', x: () => 'Voer past bij de training: vlees voor start en topsnelheid, rijst en pasta voor uithouding. Kijk onder de knoppen naar het gewicht, want een te zware hond is langzamer.', bij: () => $('vo-brok')?.closest('.train'), knop: 'Volgende' },
    { deel: 'De renbaan', t: 'Op naar de wedstrijd', x: () => `Vandaag wordt er gelopen in ${Spel.BANEN[Spel.KAL[S().i].baan]?.n || 'het land'}. Klik op de rode knop onderaan.`, bij: () => q('.voet .groot'), klaar: () => voorbij() || spel().tab === 'ren' },
    { deel: 'De renbaan', t: 'Schrijf in', tab: 'ren', x: () => `${loper() === jong() ? '' : `${naam(jong())} mag vandaag niet starten, dus Lotje loopt. `}Zet ${naam(loper())} op <b>Doet mee</b> en ga naar de series.`, bij: () => $(`mee-${loper().id}`)?.closest('.ren').querySelector('[data-doe=inschrijf]'), klaar: () => gelopen() || toer(loper()) },
    { deel: 'De renbaan', t: 'Inlopen of niet?', tab: 'ren', x: () => `Dit kies je voor elke ren opnieuw. Inlopen maakt de spieren van ${naam(loper())} warm, maar je kunt te laat komen voor de loting, en van trekken aan de lijn wordt een hond een beetje moe. De balk op elk kaartje laat zien hoe groot die kans is. Niet inlopen is op tijd, maar koud.`, bij: () => $(`in-${loper().id}-rustig`)?.closest('.train'), klaar: () => gelopen() || !!loper().inl && loper().inl.t === S().t },
    { deel: 'De renbaan', t: 'De tegenstanders', tab: 'ren', x: () => `Dit zijn de honden in de serie. Onder elke naam staat hoeveel procent van zijn rennen die hond won. <b>Rating</b> laat zien hoe sterk een hond is. <b>Kans</b> 4:1 betekent: wint ongeveer één op de vijf keer. Inzetten kan niet. De eerste drie gaan direct naar de halve finale.`, bij: () => { const w = heat(loper()); return w && $('veld-' + w.w.replace(':', '-')); }, klaar: gelopen, knop: 'Volgende' },
    { deel: 'De renbaan', t: 'De loting', tab: 'ren', x: () => 'Nu wordt er geloot om de starthokken. Hok 1 ligt aan de binnenkant en is iets gunstiger.', bij: () => { const w = heat(loper()); return w && q(`[data-doe=loten][data-w="${w.w}"]`); }, klaar: () => gelopen() || heat(loper())?.r.geloot },
    { deel: 'De renbaan', t: 'Naar de starthokken', tab: 'ren', x: () => `${naam(loper())} kiest tijdens de ren zelf een lijn, met alles wat ${zij(loper())} van jou heeft geleerd.`, bij: () => { const w = heat(loper()); return w && q(`[data-doe=kijk][data-w="${w.w}"]`); }, klaar: () => gelopen() || waar() === 'koers' },
    { deel: 'De renbaan', t: 'Kijk mee', op: 'koers', x: () => 'Wissel onderaan van camera. Klik links op een naam om een andere hond te volgen. Kan jouw hond een boost maken, dan zie je rechts een knop. Je hebt er maar één per wedstrijddag. Bewaar hem voor het laatste stuk. Geen geduld? Klik op Naar de uitslag.', klaar: gelopen, knop: 'Begrepen', dicht: 1 },
    { deel: 'De renbaan', t: 'Lees de uitslag', op: 'uitslag', x: () => `Onder <b>Hoe liep het?</b> staat wat je hierna het beste kunt trainen. Met <b>Herhaling bekijken</b> zie je de ren nog eens, ook vertraagd.${uitloop()}`, bij: () => q('#uitslag [data-doe=uitloop]') || q('#uitslag .cols>div'), klaar: () => voorbij() || waar() === 'boek' },
    { deel: 'De renbaan', t: 'De rest van de dag', op: 'boek uitslag', tab: 'ren', x: () => waar() === 'uitslag' ? (uitloop().trim() || 'Weer een ronde gelopen. Ga terug naar het programma.') : 'Wie eerste, tweede of derde wordt, slaat de herkansing over. Kies voor elke ronde opnieuw hoe je inloopt en speel verder, of klik onderaan bij <b>Overslaan</b> op <b>de hele wedstrijd</b>.', bij: () => q('#uitslag:not([hidden]) .groot') || q('.blad [data-doe=inloop]')?.closest('.train') || q('.blad [data-doe=loten]') || q('.blad [data-doe=kijk]:not([hidden])') || q('.blad [data-doe=alles]'), klaar: () => waar() === 'boek' && (voorbij() || toer(loper())?.eind) },
    { deel: 'De renbaan', t: 'Punten voor de klasse', tab: 'ren', x: () => { const p = toer(loper())?.punt?.[loper().id]; return `${p?.plaats ? `${naam(loper())} werd ${p.plaats}e. ` : ''}Finalisten krijgen <b>promotiepunten</b>, en de winnaar krijgt prijzengeld. Wie eerder afvalt, krijgt <b>degradatiepunten</b>. Bij 60 punten binnen 10 wedstrijden wissel je van klasse: van B naar A, of naar C.`; }, bij: () => q('.blad .rondes')?.closest('.ren'), klaar: voorbij, knop: 'Volgende' },
    { deel: 'Weer thuis', t: 'Verder in de tijd', tab: 'ren', x: () => 'Je andere hond kan vandaag ook nog lopen, maar dat hoeft niet. De knop onderaan sluit de dag af. Daarna gaan er weken voorbij waarin je honden trainen.', bij: () => q('.voet [data-doe=verderdag]'), klaar: voorbij },
    { deel: 'Weer thuis', t: 'Is je hond gegroeid?', tab: 'kennel', x: () => 'Onder de balken staat wat het meest is gegroeid. Kijk voor elke wedstrijd even naar vorm, vermoeidheid en training. Zo gaat het zes seizoenen door, tot oktober 1992.', bij: () => q('.blad .eig'), knop: 'Volgende' },
    { deel: 'Meer honden', t: 'Je kennel laten groeien', x: () => 'Meer honden krijg je door te fokken of te kopen. Open het tabblad <b>Fokken</b>.', bij: () => $('nav-fokken'), klaar: () => spel().tab === 'fokken' },
    { deel: 'Meer honden', t: 'Fokken of kopen', tab: 'fokken', x: () => `<b>Fokken:</b> kies een teef en een dekreu. Na ongeveer negen weken zijn er 4 tot 7 pups. De moeder loopt zo'n vier maanden geen wedstrijden. <b>Kopen:</b> betaal een jonge hond met je prijzengeld. Het aanbod wisselt per wedstrijddag. Er is plek voor ${Spel.KENNELMAX} honden.`, bij: () => $('erbij-nest')?.closest('.train'), knop: 'Volgende' },
    { deel: 'Meer honden', t: 'Bedien de haas', tab: 'kennel', x: () => 'Eén keer per wedstrijddag mag je zelf de haas bedienen. Houd hem 15 tot 20 meter voor je hond. Probeer het nu, of bewaar het voor later.', bij: () => q('.blad [data-doe=haas]'), klaar: () => S().haas, knop: 'Volgende' },
    { deel: 'Klaar', t: 'Je kent het vak', x: () => `Wil je iets opzoeken? Klik op het <b>vraagteken</b> bovenaan. De handleiding opent dan bij het tabblad waar je bent.${oefen ? ' De oefenkennel verdwijnt en je eigen kennel staat klaar.' : ' Veel plezier met je kennel!'}`, bij: () => $('hulp'), knop: () => oefen ? 'Terug naar het echte spel' : 'Klaar', eind: 1 }
  ];
  const uitloop = () => q('#uitslag [data-doe=uitloop]') ? ` Kies daarna <b>Uitlopen</b>. Het filmpje duurt ${Spel.UITLOOP.duur} seconden en laat je hond herstellen. Overslaan mag, maar dan wordt je hond stijf.` : '';
  const TAB = { kennel: 'Kennel', fokken: 'Fokken', ren: 'Rennen' };

  function bewaar() { try { nr < 0 || oefen ? localStorage.removeItem(SL) : localStorage.setItem(SL, nr); } catch (e) {} }
  const kaal = () => document.querySelectorAll('.wijs').forEach(e => e.classList.remove('wijs'));
  function ververs() {
    const k = $('gids'); if (!k) return; if (nr < 0) { kaal(); k.hidden = true; return; } if (!S() && !start()) { nr = -1; return ververs(); } // op het beginscherm: na Verder spelen gaat hij door waar je was
    const oud = nr; while (nr < STAP.length - 1 && STAP[nr].klaar?.()) nr++; if (nr !== oud) bewaar();
    const s = STAP[nr], w = waar(), dicht = !$('laad').hidden || !$('instel').hidden || !$('handboek').hidden || !(s.op || 'boek').split(' ').includes(w) || (w === 'boek' && !!S()?.nestIn) || stil === nr; if (dicht) { k.hidden = true; return kaal(); }
    const fout = w === 'boek' && s.tab && S() && spel().tab !== s.tab, el = fout ? $('nav-' + s.tab) : s.bij?.(), knop = fout ? '' : typeof s.knop === 'function' ? s.knop() : s.knop;
    const html = `<small>${s.deel}, stap ${nr + 1} van ${STAP.length}</small><span class="balk"><i style="width:${(nr + 1) / STAP.length * 100}%"></i></span><h3>${s.t}</h3><p>${fout ? `Ga hiervoor naar het tabblad <b>${TAB[s.tab]}</b>.` : s.x()}</p><div class="rij">${knop ? `<button id="gidsknop" data-doe="gidsknop">${knop}</button>` : ''}${s.eind ? '' : `<button id="gidsweg" data-doe="gidsweg">${oefen ? 'Stop en ga terug' : 'Stop de rondleiding'}</button>`}</div>`;
    // over de uitslag heen past geen kaart: daar staat hij bovenaan in het uitslagvenster zelf
    const thuis = w === 'uitslag' ? q('#uitslag .in') : document.body; if (k.parentNode !== thuis) { thuis.prepend(k); if (w === 'uitslag') $('uitslag').scrollTop = 0; } k.dataset.op = w;
    if (html !== getoond || k.hidden) { const f = document.activeElement?.id; k.innerHTML = getoond = html; if (f && /^gids/.test(f)) $(f)?.focus({ preventScroll: true }); } k.hidden = false;
    if (el && !el.classList.contains('wijs')) { kaal(); el.classList.add('wijs'); } else if (!el) kaal();
    const sleutel = nr + (fout ? 'f' : '') + (el?.id || el?.dataset?.doe || ''); if (el && gescrold !== sleutel) { gescrold = sleutel; const b = el.closest('.blad'); if (b) { const r = el.getBoundingClientRect(), o = b.getBoundingClientRect(); if (r.top < o.top + 8 || r.bottom > o.bottom - 8) b.scrollTop += r.top - o.top - Math.max(16, (o.height - r.height) / 3); } }
  }
  function naar(n, oef) { nr = n; stil = -1; oefen = !!oef; getoond = gescrold = ''; bewaar(); ververs(); }
  function stop() { nr = -1; const k = $('gids'); if (k.parentNode !== document.body) document.body.append(k); bewaar(); ververs(); }
  setInterval(() => nr >= 0 && ververs(), 250); document.addEventListener('click', () => nr >= 0 && setTimeout(ververs, 0));
  return {
    begin(oef) { naar(0, oef); }, stop, ververs, get aan() { return nr >= 0; }, get oefen() { return oefen; }, get stap() { return nr; }, get aantal() { return STAP.length; },
    // na opnieuw laden verder waar je was
    hervat() { let n = NaN; try { n = parseInt(localStorage.getItem(SL), 10); } catch (e) {} if (n >= 0 && n < STAP.length) naar(n); },
    volgende() { if (nr < 0) return false; if (STAP[nr].eind) return true; if (STAP[nr].dicht) stil = nr; else nr++; bewaar(); ververs(); return false; }
  };
})();
