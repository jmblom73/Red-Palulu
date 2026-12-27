# Red Palulu: De gouden jaren

Een Nederlandstalige 3D-game over windhondenrennen in Nederland en België, 1987-1991. Je runt een eigen kennel met whippets: fokken, trainen en rennen, van je eerste ren in klasse B tot de titelrennen. De ster van de kennel is Hattrick's Insulotje, roepnaam Lotje, een whippet die echt heeft bestaan.

Tijdens een ren stuur je niet, maar je geeft wel een teken: een sterke hond kan één keer een boost maken of een stap opzij doen. De hond die je zelf hebt gefokt en getraind, vecht het uit tegen vijf andere honden met hun eigen gedrag. Gokken zit niet in het spel.

## Spelen

Download de repo (**Code > Download ZIP**), pak hem uit en open `index.html` in een browser. Installeren of bouwen hoeft niet.

Internet is daarna niet nodig: Three.js 0.160.1 en de letters zitten in de map `lib/`. Online spelen kan ook, op https://jmblom73.github.io/Red-Palulu/.

Op je telefoon installeer je het spel als app: open die site in Chrome en kies in het menu **App installeren** of **Toevoegen aan startscherm**. Daarna werkt het ook zonder internet.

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
| `js/muziek.js`, `audio/` | Menumuziek, door Jeroen gemaakt met Gemini |
| `img/honden/`, `js/hondbeeld.js` | Hondenbeelden voor de hondkaarten, door Jeroen gemaakt met Gemini |
| `js/instel.js`, `js/kwaliteit.js`, `js/opslag.js` | Instellingen, beeldkwaliteit en bewaren |
| `js/rondleiding.js` | Rondleiding voor nieuwe spelers |
| `handleiding.html`, `js/handleiding.js`, `img/` | Handleiding, ook in het spel te openen met het vraagteken |
| `css/uitleg.css` | Opmaak van rondleiding en handleiding |
| `lib/` | Three.js (MIT) en de letters Barlow, Barlow Condensed, Alfa Slab One, Kanit, Sofia Sans en Sofia Sans Extra Condensed (SIL Open Font License), met hun licenties |
| `manifest.webmanifest`, `sw.js`, `app/` | Installeren als app, met de iconen |
| `prompts/` | De Gemini-prompts voor beeld, geluid en muziek |

## Gemini-prompts

- `prompts/PROMPTS.md`: alle prompts om te lezen.
- `prompts/index.html`: dezelfde lijst met kopieerknoppen. Download het bestand en open het in een browser.
- Prompts wijzigen: pas `prompts/data.js` aan en draai `node prompts/bouw.js`. Dat werkt `PROMPTS.md` en `index.html` bij.

Bij sommige prompts staat dat je een voorbeeldfoto moet uploaden. Die foto's staan niet in deze repo, omdat ze van anderen kunnen zijn.

De hondenplaatjes op die pagina zijn gemaakt met de 3D-honden uit het spel.

## Echt en verzonnen

- **Echt:** Hattrick's Insulotje met haar geboortedatum, kleur, maat en ouders, de plaatsen van de renbanen en de berichten onder "Echt gebeurd".
- **Verteld door Jeroen:** onder meer Lotjes overwinningen en haar baanrecords uit 1989 en 1990.
- **Verzonnen:** alle tegenstanders en dekreuen, en alle eigenschappen, tijden en uitslagen in het spel.

De volledige lijst staat in het spel bij de prijzenkast.

## Rechten

Er is nog geen licentie gekozen. Vraag toestemming voordat je code of teksten hergebruikt. De twee foto's in `img/lotje/` zijn van Cees van Arkel en staan hier met zijn toestemming. Gebruik ze niet opnieuw zonder het hem te vragen. Verder staan er geen foto's van echte honden of mensen in deze repo.
