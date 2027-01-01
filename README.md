# Red Palulu: De gouden jaren

**© 2026 Jeroen. Alle rechten voorbehouden.** Dit is geen open source: gebruik van code, beeld, geluid of tekst mag alleen met toestemming vooraf. Zie [Rechten](#rechten).

Een Nederlandstalige 3D-game over windhondenrennen in Nederland en België, 1987-1996. Je runt een eigen kennel met whippets: fokken, trainen en rennen, van je eerste ren in klasse B tot de titelrennen. De ster van de kennel is Hattrick's Insulotje, roepnaam Lotje, een whippet die echt heeft bestaan. Zij loopt tot en met 1991; daarna is het aan haar opvolgers. Al na drie seizoenen kun je opnieuw beginnen in 1987, met een pup uit je eigen lijn.

Een nieuw spel begint meteen met een ren. Verlies je, dan komt de baas van de winnaar soms een praatje maken aan het hek. In de winter kies je een doel voor het volgende seizoen, en in maart en april zijn de bomen nog kaal.

Tijdens een wedstrijd kun je zelf foto's maken: 24 per seizoen, en in de winter zijn ze ontwikkeld. Een eigen pup van tien maanden mag op de clubzaterdag al een keer alleen achter de haas, zonder uitslag.

Drie keer per jaar is er op zo'n zaterdag een bijzondere dag: een avondren onder de lampen, een landenren tegen België en een dag voor jonge honden. Alle drie zijn verzonnen.

Na 1991 gebeurt er elk jaar iets bij de club, met een keuze in de winter. Ook die gebeurtenissen zijn verzonnen.

Bij **Met de familie** kies je met één tot zes personen op de bank een dek en verdien je punten voor de beker van de avond. Of je stuurt elkaar een link: ieder zet thuis een hond op de lijst en iedereen ziet dezelfde ren. Het staat los van je kennel en er is geen geld mee te winnen.

Tijdens een ren stuur je niet, maar je geeft wel een teken: je laat hem een stap opzij doen, en je kiest één keer per wedstrijddag: een gelijkmatig tempo (Cruise), een versnelling onderweg (Versnelling) of alles geven in het laatste stuk (Eindboost). De hond die je zelf hebt gefokt en getraind, vecht het uit tegen vijf andere honden met hun eigen gedrag. Gokken zit niet in het spel.

## Spelen

Speel het spel op https://jmblom73.github.io/Red-Palulu/. Installeren of bouwen hoeft niet.

Op je telefoon installeer je het spel als app: open die site in Chrome en kies in het menu **App installeren** of **Toevoegen aan startscherm**. Daarna werkt het ook zonder internet. Alleen de introfilm en het uitlegfilmpje hebben dan nog internet nodig.

Open je het spel voor het eerst, dan begint het met een introfilm van bijna een minuut. Overslaan kan altijd, en met de knop **Film** op het beginscherm kijk je hem later terug. De knop **Zo speel je** start een uitlegfilmpje van een minuut.

Het spel wordt bewaard in je browser. Wis je de browsergegevens, dan ben je je kennel kwijt.

## Wat staat waar

| Pad | Inhoud |
| --- | --- |
| `index.html` | Startpagina van het spel |
| `css/spel.css` | Opmaak |
| `js/spel.js` | Spelregels, erfelijkheid, kalender en gedrag tijdens de ren |
| `js/scherm.js` | Programmaboekje, menu's en beeldinformatie |
| `js/toneel.js`, `js/film.js` | Camera, licht, geluid en het filmbeeld |
| `js/hond3d.js`, `js/vachthaar.js`, `js/mens3d.js` | Honden en mensen in 3D |
| `js/baan3d.js`, `js/natuur3d.js` | Renbanen en landschap |
| `js/training3d.js`, `js/hondspel.js` | Trainingen |
| `js/blaf.js`, `js/blafecht.js`, `js/kant.js` | Hondengeluiden (berekend en opgenomen) en honden langs de kant |
| `js/slotfeest.js`, `js/kiekwerk.js`, `js/boekje.js` | Het slotfeest aan het eind van het seizoen en het boekje van je plakboek |
| `js/familie.js`, `js/bank.js`, `js/familieren.js` | Met de familie: samen op de bank en de familieren met een link |
| `js/jaarverhaal.js`, `js/jaarprent.js` | De verzonnen gebeurtenissen bij de club na 1991 |
| `js/later.js` | Haalt de zware 3D-vormen en geluiden pas op als het beginscherm er staat |
| `js/ereronde.js` | De ereronde na een gewonnen finale |
| `js/introfilm.js`, `img/introfilm/`, `img/uitlegfilm/` | De introfilm en het uitlegfilmpje, voor een breed scherm en voor een telefoon rechtop |
| `js/muziek.js`, `audio/` | Muziek voor het menu, thuis, de club en de renbaan, door Jeroen gemaakt met Gemini, en losse geluiden |
| `img/honden/`, `js/hondbeeld.js` | Hondenbeelden voor de hondkaarten, door Jeroen gemaakt met Gemini |
| `js/instel.js`, `js/kwaliteit.js`, `js/opslag.js` | Instellingen, beeldkwaliteit en bewaren |
| `js/rondleiding.js` | Rondleiding voor nieuwe spelers |
| `handleiding.html`, `js/handleiding.js`, `img/` | Handleiding, ook in het spel te openen met het vraagteken |
| `css/uitleg.css` | Opmaak van rondleiding en handleiding |
| `lib/` | Three.js (MIT) en de letters Barlow, Barlow Condensed, Alfa Slab One, Kanit, Sofia Sans en Sofia Sans Extra Condensed (SIL Open Font License), met hun licenties en ook die van het handschrift Reenie Beanie in `css/fotorol.css` |
| `manifest.webmanifest`, `sw.js`, `app/` | Installeren als app, met de iconen |
| `prompts/` | De Gemini-prompts voor beeld, geluid en muziek |

## Gemini-prompts

- `prompts/PROMPTS.md`: alle prompts om te lezen.
- `prompts/index.html`: dezelfde lijst met kopieerknoppen. Alleen voor de maker.
- Prompts wijzigen: pas `prompts/data.js` aan en draai `node prompts/bouw.js`. Dat werkt `PROMPTS.md` en `index.html` bij.

Bij sommige prompts staat dat je een voorbeeldfoto moet uploaden. Die foto's staan niet in deze repo, omdat ze van anderen kunnen zijn.

De hondenplaatjes op die pagina zijn gemaakt met de 3D-honden uit het spel.

## Echt en verzonnen

- **Echt:** Hattrick's Insulotje met haar geboortedatum, kleur, maat en ouders, de plaatsen van de renbanen en de berichten onder "Echt gebeurd".
- **Verteld door Jeroen:** onder meer Lotjes overwinningen en haar baanrecords uit 1989.
- **Verzonnen:** alle tegenstanders en dekreuen, en alle eigenschappen, tijden en uitslagen in het spel.

De volledige lijst staat in het spel bij de prijzenkast.

## Rechten

© 2026 Jeroen. Alle rechten voorbehouden. De volledige tekst staat in [LICENSE](LICENSE).

- **Mag:** het spel voor jezelf spelen op de site hierboven, ook als app op je telefoon.
- **Mag alleen met toestemming vooraf:** kopiëren, verspreiden, aanpassen, verkopen, gebruiken in ander werk of AI ermee trainen. Dat geldt voor alles in deze repo.
- **Foto's van Lotje:** de twee foto's in `img/lotje/` vallen ook onder deze rechten. De fotograaf is Cees van Arkel.
- **Van anderen:** Three.js (MIT) en de letters (SIL Open Font License) in `lib/`, en het handschrift Reenie Beanie (SIL Open Font License) in `css/fotorol.css`.

Toestemming vragen: [open een issue](https://github.com/jmblom73/Red-Palulu/issues) en schrijf wat je wilt gebruiken en waarvoor. Geen antwoord betekent geen toestemming.

*English: all rights reserved, not open source. No copying, modifying, redistribution or AI training without prior written permission.*
