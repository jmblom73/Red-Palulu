/* Gemini: de beeldstijl met Jeroens eigen Gemini-beelden (wens van Jeroen, 26-12-2026: "3D zoals nu, of met jouw Gemini-beelden als achtergrond en op de kaarten en verhaalfoto's. Zo kun je altijd vergelijken").
   Een plek heet net als het nummer in de promptlijst (PROMPTS.md): titel (6), kennel-zomer (67), kennel-winter (68), baan-gras (82), baan-zand (83). Is er voor een plek nog geen beeld, dan blijft daar het 3D-beeld staan.
   Een nieuw beeld erbij: zet het als webp in img/gemini en noem het hier: [bestand, breedte, hoogte, brandpunt x en y in procenten]. De honden zelf komen uit img/honden (js/hondbeeld.js). */
const Gemini = (() => {
  const STARTLIJN = ['startlijn', 1600, 1067, 52, 55];
  const TITEL = ['titel', 1600, 900, 58, 60], PLEK = { titel: TITEL, 'kennel-zomer': ['kennel-zomer', 1600, 900, 40, 60], 'kennel-winter': ['kennel-winter', 1600, 900, 40, 60], 'baan-gras': ['baan-gras', 1600, 900, 45, 60], 'baan-zand': ['baan-zand', 1600, 900, 40, 60] };
  // foto's tijdens het laden, op een wit randje zoals een afdruk uit 1987
  const LAAD = [TITEL, STARTLIJN, ['start-blaffend', 900, 600, 50, 50], ['start-wachtend', 900, 600, 50, 50], ['start-gestroomd', 900, 600, 50, 50], ['start-gebukt', 900, 600, 50, 50]];
  let beurt = 0; const pad = b => `img/gemini/${b[0]}.webp`;
  return { PLEK, LAAD, pad, plek: k => PLEK[k] || null, laad: () => LAAD[beurt++ % LAAD.length] };
})();
