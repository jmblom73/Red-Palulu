/* DE STANDAARDCIJFERS VAN RED PALULU
   Het spel leest dit bestand alleen. Geen enkele knop in het spel kan het veranderen, ook Opslaan en de volledige reset niet (wens van Jeroen, 31-12-2026).
   De knop Standaard bij Cijfers aanpassen gaat altijd terug naar wat hier staat.

   Zelf een standaard veranderen kan alleen hier, met Kladblok of een andere teksteditor:
     ['HOND.lotje.top', 80.2, 80.2],
                        links  rechts
   Verander alleen het RECHTERgetal. Links staat het getal uit de code, zodat je altijd terug kunt. Zijn links en rechts gelijk, dan geldt het getal uit de code.
   Schrijf een punt, geen komma: 80.5. Een percentage staat hier als deel van 1: 5% is 0.05. Laat de haken en komma's staan.
   Klopt er iets niet in dit bestand, dan gebruikt het spel de getallen uit de code. */
globalThis.STANDAARDCIJFERS = Object.freeze([
  /* ----- Honden ----- */
  ['HOND.lotje.start', 81.2, 81.2], // Lotje: Start uit de kist
  ['HOND.lotje.top', 80.2, 80.2], // Lotje: Topsnelheid
  ['HOND.lotje.duur', 79.2, 79.2], // Lotje: Uithouding
  ['HOND.lotje.bocht', 69.3, 69.3], // Lotje: Bochten
  ['HOND.lotje.inzicht', 76.2, 76.2], // Lotje: Koersinzicht
  ['HOND.lotje.hart', 81.2, 81.2], // Lotje: Haasvastheid
  ['HOND.lotje.fel', 64.4, 64.4], // Lotje: Felheid
  ['HOND.lotje.sterk', 80.2, 80.2], // Lotje: Kracht
  ['HOND.tineke.start', 73, 73], // Tineke: Start uit de kist
  ['HOND.tineke.top', 82, 82], // Tineke: Topsnelheid
  ['HOND.tineke.duur', 80, 80], // Tineke: Uithouding
  ['HOND.tineke.bocht', 74, 74], // Tineke: Bochten
  ['HOND.tineke.inzicht', 72, 72], // Tineke: Koersinzicht
  ['HOND.tineke.hart', 78, 78], // Tineke: Haasvastheid
  ['HOND.tineke.fel', 74, 74], // Tineke: Felheid
  ['HOND.tineke.sterk', 83, 83], // Tineke: Kracht
  ['HOND.tineke.stoor.0', 3, 3], // Tineke: Aanleg om te storen (1)
  ['HOND.tineke.stoor.1', 5, 5], // Tineke: Aanleg om te storen (2)
  ['HOND.esmee.start', 82, 82], // Esmée: Start uit de kist
  ['HOND.esmee.top', 80, 80], // Esmée: Topsnelheid
  ['HOND.esmee.duur', 77, 77], // Esmée: Uithouding
  ['HOND.esmee.bocht', 81, 81], // Esmée: Bochten
  ['HOND.esmee.inzicht', 80, 80], // Esmée: Koersinzicht
  ['HOND.esmee.hart', 78, 78], // Esmée: Haasvastheid
  ['HOND.esmee.fel', 69, 69], // Esmée: Felheid
  ['HOND.esmee.sterk', 65, 65], // Esmée: Kracht
  ['HOND.esmee.stoor.0', 3, 3], // Esmée: Aanleg om te storen (1)
  ['HOND.esmee.stoor.1', 4, 4], // Esmée: Aanleg om te storen (2)
  ['HOND.mads.start', 74.6, 74.6], // Mads: Start uit de kist
  ['HOND.mads.top', 75, 75], // Mads: Topsnelheid
  ['HOND.mads.duur', 75, 75], // Mads: Uithouding
  ['HOND.mads.bocht', 74, 74], // Mads: Bochten
  ['HOND.mads.inzicht', 75, 75], // Mads: Koersinzicht
  ['HOND.mads.hart', 78, 78], // Mads: Haasvastheid
  ['HOND.mads.fel', 78, 78], // Mads: Felheid
  ['HOND.mads.sterk', 80, 80], // Mads: Kracht
  ['HOND.mads.stoor.0', 40, 40], // Mads: Aanleg om te storen (1)
  ['HOND.mads.stoor.1', 24, 24], // Mads: Aanleg om te storen (2)
  ['HOND.paapie.start', 30, 30], // Paapie: Start uit de kist
  ['HOND.paapie.top', 93, 93], // Paapie: Topsnelheid
  ['HOND.paapie.duur', 96.2, 96.2], // Paapie: Uithouding
  ['HOND.paapie.bocht', 80.4, 80.4], // Paapie: Bochten
  ['HOND.paapie.inzicht', 86.4, 86.4], // Paapie: Koersinzicht
  ['HOND.paapie.hart', 84.4, 84.4], // Paapie: Haasvastheid
  ['HOND.paapie.fel', 64.4, 64.4], // Paapie: Felheid
  ['HOND.paapie.sterk', 96, 96], // Paapie: Kracht
  ['HOND.paapie.stoor.0', 0, 0], // Paapie: Aanleg om te storen (1)
  ['HOND.paapie.stoor.1', 0, 0], // Paapie: Aanleg om te storen (2)
  ['HOND.evi.start', 80.4, 80.4], // Evi: Start uit de kist
  ['HOND.evi.top', 79.4, 79.4], // Evi: Topsnelheid
  ['HOND.evi.duur', 79.4, 79.4], // Evi: Uithouding
  ['HOND.evi.bocht', 80.4, 80.4], // Evi: Bochten
  ['HOND.evi.inzicht', 76.4, 76.4], // Evi: Koersinzicht
  ['HOND.evi.hart', 78.4, 78.4], // Evi: Haasvastheid
  ['HOND.evi.fel', 70.4, 70.4], // Evi: Felheid
  ['HOND.evi.sterk', 66.4, 66.4], // Evi: Kracht
  ['HOND.evi.stoor.0', 2, 2], // Evi: Aanleg om te storen (1)
  ['HOND.evi.stoor.1', 4, 4], // Evi: Aanleg om te storen (2)
  ['HOND.tinka.start', 72.4, 72.4], // Tinka: Start uit de kist
  ['HOND.tinka.top', 82.4, 82.4], // Tinka: Topsnelheid
  ['HOND.tinka.duur', 81.4, 81.4], // Tinka: Uithouding
  ['HOND.tinka.bocht', 73.4, 73.4], // Tinka: Bochten
  ['HOND.tinka.inzicht', 78.4, 78.4], // Tinka: Koersinzicht
  ['HOND.tinka.hart', 79.4, 79.4], // Tinka: Haasvastheid
  ['HOND.tinka.fel', 72.4, 72.4], // Tinka: Felheid
  ['HOND.tinka.sterk', 81.4, 81.4], // Tinka: Kracht
  ['HOND.tinka.stoor.0', 3, 3], // Tinka: Aanleg om te storen (1)
  ['HOND.tinka.stoor.1', 5, 5], // Tinka: Aanleg om te storen (2)
  ['HOND.mikkel.start', 78.4, 78.4], // Mikkel: Start uit de kist
  ['HOND.mikkel.top', 78.4, 78.4], // Mikkel: Topsnelheid
  ['HOND.mikkel.duur', 73.4, 73.4], // Mikkel: Uithouding
  ['HOND.mikkel.bocht', 77.4, 77.4], // Mikkel: Bochten
  ['HOND.mikkel.inzicht', 73.4, 73.4], // Mikkel: Koersinzicht
  ['HOND.mikkel.hart', 78.4, 78.4], // Mikkel: Haasvastheid
  ['HOND.mikkel.fel', 80.4, 80.4], // Mikkel: Felheid
  ['HOND.mikkel.sterk', 80.4, 80.4], // Mikkel: Kracht
  ['HOND.mikkel.stoor.0', 24, 24], // Mikkel: Aanleg om te storen (1)
  ['HOND.mikkel.stoor.1', 12, 12], // Mikkel: Aanleg om te storen (2)
  ['HOND.kanon.start', 95.2, 95.2], // Kanonskogel: Start uit de kist
  ['HOND.kanon.top', 86.8, 86.8], // Kanonskogel: Topsnelheid
  ['HOND.kanon.duur', 64.4, 64.4], // Kanonskogel: Uithouding
  ['HOND.kanon.bocht', 80.4, 80.4], // Kanonskogel: Bochten
  ['HOND.kanon.inzicht', 70.4, 70.4], // Kanonskogel: Koersinzicht
  ['HOND.kanon.hart', 82.4, 82.4], // Kanonskogel: Haasvastheid
  ['HOND.kanon.fel', 88.4, 88.4], // Kanonskogel: Felheid
  ['HOND.kanon.sterk', 82.4, 82.4], // Kanonskogel: Kracht
  ['HOND.kanon.stoor.0', 0, 0], // Kanonskogel: Aanleg om te storen (1)
  ['HOND.kanon.stoor.1', 2, 2], // Kanonskogel: Aanleg om te storen (2)
  ['HOND.d1.start', 76.2, 76.2], // Bliksem van de Polderdijk: Start uit de kist
  ['HOND.d1.top', 67.6, 67.6], // Bliksem van de Polderdijk: Topsnelheid
  ['HOND.d1.duur', 45.6, 45.6], // Bliksem van de Polderdijk: Uithouding
  ['HOND.d1.bocht', 58, 58], // Bliksem van de Polderdijk: Bochten
  ['HOND.d1.inzicht', 49.2, 49.2], // Bliksem van de Polderdijk: Koersinzicht
  ['HOND.d1.hart', 64.4, 64.4], // Bliksem van de Polderdijk: Haasvastheid
  ['HOND.d1.fel', 68.6, 68.6], // Bliksem van de Polderdijk: Felheid
  ['HOND.d1.sterk', 62.8, 62.8], // Bliksem van de Polderdijk: Kracht
  ['HOND.d1.stoor.0', 30, 30], // Bliksem van de Polderdijk: Aanleg om te storen (1)
  ['HOND.d1.stoor.1', 12, 12], // Bliksem van de Polderdijk: Aanleg om te storen (2)
  ['HOND.d2.start', 55.6, 55.6], // Meneer Janssen: Start uit de kist
  ['HOND.d2.top', 68.8, 68.8], // Meneer Janssen: Topsnelheid
  ['HOND.d2.duur', 85.6, 85.6], // Meneer Janssen: Uithouding
  ['HOND.d2.bocht', 69, 69], // Meneer Janssen: Bochten
  ['HOND.d2.inzicht', 73.6, 73.6], // Meneer Janssen: Koersinzicht
  ['HOND.d2.hart', 68.4, 68.4], // Meneer Janssen: Haasvastheid
  ['HOND.d2.fel', 52.8, 52.8], // Meneer Janssen: Felheid
  ['HOND.d2.sterk', 53.6, 53.6], // Meneer Janssen: Kracht
  ['HOND.d2.stoor.0', 4, 4], // Meneer Janssen: Aanleg om te storen (1)
  ['HOND.d2.stoor.1', 6, 6], // Meneer Janssen: Aanleg om te storen (2)
  ['HOND.d3.start', 53.2, 53.2], // Nachttrein naar Luik: Start uit de kist
  ['HOND.d3.top', 87.6, 87.6], // Nachttrein naar Luik: Topsnelheid
  ['HOND.d3.duur', 56.4, 56.4], // Nachttrein naar Luik: Uithouding
  ['HOND.d3.bocht', 54.4, 54.4], // Nachttrein naar Luik: Bochten
  ['HOND.d3.inzicht', 49.6, 49.6], // Nachttrein naar Luik: Koersinzicht
  ['HOND.d3.hart', 72.4, 72.4], // Nachttrein naar Luik: Haasvastheid
  ['HOND.d3.fel', 60.4, 60.4], // Nachttrein naar Luik: Felheid
  ['HOND.d3.sterk', 73.6, 73.6], // Nachttrein naar Luik: Kracht
  ['HOND.d3.stoor.0', 80, 80], // Nachttrein naar Luik: Aanleg om te storen (1)
  ['HOND.d3.stoor.1', 24, 24], // Nachttrein naar Luik: Aanleg om te storen (2)
  ['HOND.d7.start', 58.4, 58.4], // Professor Pluis: Start uit de kist
  ['HOND.d7.top', 65.4, 65.4], // Professor Pluis: Topsnelheid
  ['HOND.d7.duur', 62.4, 62.4], // Professor Pluis: Uithouding
  ['HOND.d7.bocht', 72.8, 72.8], // Professor Pluis: Bochten
  ['HOND.d7.inzicht', 88, 88], // Professor Pluis: Koersinzicht
  ['HOND.d7.hart', 72.4, 72.4], // Professor Pluis: Haasvastheid
  ['HOND.d7.fel', 46.6, 46.6], // Professor Pluis: Felheid
  ['HOND.d7.sterk', 49.6, 49.6], // Professor Pluis: Kracht
  ['HOND.d7.stoor.0', 2, 2], // Professor Pluis: Aanleg om te storen (1)
  ['HOND.d7.stoor.1', 4, 4], // Professor Pluis: Aanleg om te storen (2)
  ['HOND.d8.start', 64.4, 64.4], // Zakhorloge: Start uit de kist
  ['HOND.d8.top', 51.2, 51.2], // Zakhorloge: Topsnelheid
  ['HOND.d8.duur', 49.2, 49.2], // Zakhorloge: Uithouding
  ['HOND.d8.bocht', 83.4, 83.4], // Zakhorloge: Bochten
  ['HOND.d8.inzicht', 62.4, 62.4], // Zakhorloge: Koersinzicht
  ['HOND.d8.hart', 64.4, 64.4], // Zakhorloge: Haasvastheid
  ['HOND.d8.fel', 55.2, 55.2], // Zakhorloge: Felheid
  ['HOND.d8.sterk', 41.6, 41.6], // Zakhorloge: Kracht
  ['HOND.d8.stoor.0', 8, 8], // Zakhorloge: Aanleg om te storen (1)
  ['HOND.d8.stoor.1', 14, 14], // Zakhorloge: Aanleg om te storen (2)
  ['HOND.d9.start', 60.8, 60.8], // Trouwe Hendrik: Start uit de kist
  ['HOND.d9.top', 68.2, 68.2], // Trouwe Hendrik: Topsnelheid
  ['HOND.d9.duur', 72.4, 72.4], // Trouwe Hendrik: Uithouding
  ['HOND.d9.bocht', 62.2, 62.2], // Trouwe Hendrik: Bochten
  ['HOND.d9.inzicht', 64.4, 64.4], // Trouwe Hendrik: Koersinzicht
  ['HOND.d9.hart', 90.4, 90.4], // Trouwe Hendrik: Haasvastheid
  ['HOND.d9.fel', 57.6, 57.6], // Trouwe Hendrik: Felheid
  ['HOND.d9.sterk', 68.4, 68.4], // Trouwe Hendrik: Kracht
  ['HOND.d9.stoor.0', 0, 0], // Trouwe Hendrik: Aanleg om te storen (1)
  ['HOND.d9.stoor.1', 2, 2], // Trouwe Hendrik: Aanleg om te storen (2)
  ['HOND.d10.start', 71.6, 71.6], // Beer van de Brug: Start uit de kist
  ['HOND.d10.top', 73.6, 73.6], // Beer van de Brug: Topsnelheid
  ['HOND.d10.duur', 50.4, 50.4], // Beer van de Brug: Uithouding
  ['HOND.d10.bocht', 48.4, 48.4], // Beer van de Brug: Bochten
  ['HOND.d10.inzicht', 51.2, 51.2], // Beer van de Brug: Koersinzicht
  ['HOND.d10.hart', 66.4, 66.4], // Beer van de Brug: Haasvastheid
  ['HOND.d10.fel', 73.6, 73.6], // Beer van de Brug: Felheid
  ['HOND.d10.sterk', 90.4, 90.4], // Beer van de Brug: Kracht
  ['HOND.d10.stoor.0', 38, 38], // Beer van de Brug: Aanleg om te storen (1)
  ['HOND.d10.stoor.1', 20, 20], // Beer van de Brug: Aanleg om te storen (2)
  ['HOND.d11.start', 66.6, 66.6], // Jantje Doorsnee: Start uit de kist
  ['HOND.d11.top', 66.6, 66.6], // Jantje Doorsnee: Topsnelheid
  ['HOND.d11.duur', 65.2, 65.2], // Jantje Doorsnee: Uithouding
  ['HOND.d11.bocht', 66.6, 66.6], // Jantje Doorsnee: Bochten
  ['HOND.d11.inzicht', 65.2, 65.2], // Jantje Doorsnee: Koersinzicht
  ['HOND.d11.hart', 66.6, 66.6], // Jantje Doorsnee: Haasvastheid
  ['HOND.d11.fel', 62.6, 62.6], // Jantje Doorsnee: Felheid
  ['HOND.d11.sterk', 65.2, 65.2], // Jantje Doorsnee: Kracht
  ['HOND.d11.stoor.0', 10, 10], // Jantje Doorsnee: Aanleg om te storen (1)
  ['HOND.d11.stoor.1', 6, 6], // Jantje Doorsnee: Aanleg om te storen (2)
  ['HOND.d12.start', 66.4, 66.4], // Regen in Ieper: Start uit de kist
  ['HOND.d12.top', 73.4, 73.4], // Regen in Ieper: Topsnelheid
  ['HOND.d12.duur', 84, 84], // Regen in Ieper: Uithouding
  ['HOND.d12.bocht', 69.2, 69.2], // Regen in Ieper: Bochten
  ['HOND.d12.inzicht', 69.2, 69.2], // Regen in Ieper: Koersinzicht
  ['HOND.d12.hart', 73.2, 73.2], // Regen in Ieper: Haasvastheid
  ['HOND.d12.fel', 64.4, 64.4], // Regen in Ieper: Felheid
  ['HOND.d12.sterk', 60.4, 60.4], // Regen in Ieper: Kracht
  ['HOND.d12.stoor.0', 12, 12], // Regen in Ieper: Aanleg om te storen (1)
  ['HOND.d12.stoor.1', 8, 8], // Regen in Ieper: Aanleg om te storen (2)
  ['HOND.d13.start', 77.4, 77.4], // Zilveren Dirk: Start uit de kist
  ['HOND.d13.top', 72.2, 72.2], // Zilveren Dirk: Topsnelheid
  ['HOND.d13.duur', 63.4, 63.4], // Zilveren Dirk: Uithouding
  ['HOND.d13.bocht', 75.2, 75.2], // Zilveren Dirk: Bochten
  ['HOND.d13.inzicht', 67.2, 67.2], // Zilveren Dirk: Koersinzicht
  ['HOND.d13.hart', 71.2, 71.2], // Zilveren Dirk: Haasvastheid
  ['HOND.d13.fel', 71.2, 71.2], // Zilveren Dirk: Felheid
  ['HOND.d13.sterk', 68.4, 68.4], // Zilveren Dirk: Kracht
  ['HOND.d13.stoor.0', 16, 16], // Zilveren Dirk: Aanleg om te storen (1)
  ['HOND.d13.stoor.1', 20, 20], // Zilveren Dirk: Aanleg om te storen (2)
  ['HOND.d4.start', 73.4, 73.4], // Blauwe Maandag: Start uit de kist
  ['HOND.d4.top', 74.2, 74.2], // Blauwe Maandag: Topsnelheid
  ['HOND.d4.duur', 64.4, 64.4], // Blauwe Maandag: Uithouding
  ['HOND.d4.bocht', 79.4, 79.4], // Blauwe Maandag: Bochten
  ['HOND.d4.inzicht', 69.6, 69.6], // Blauwe Maandag: Koersinzicht
  ['HOND.d4.hart', 74.4, 74.4], // Blauwe Maandag: Haasvastheid
  ['HOND.d4.fel', 61.4, 61.4], // Blauwe Maandag: Felheid
  ['HOND.d4.sterk', 64.4, 64.4], // Blauwe Maandag: Kracht
  ['HOND.d4.stoor.0', 10, 10], // Blauwe Maandag: Aanleg om te storen (1)
  ['HOND.d4.stoor.1', 14, 14], // Blauwe Maandag: Aanleg om te storen (2)
  ['HOND.d14.start', 72.4, 72.4], // Graaf van Gisteren: Start uit de kist
  ['HOND.d14.top', 81.2, 81.2], // Graaf van Gisteren: Topsnelheid
  ['HOND.d14.duur', 78.4, 78.4], // Graaf van Gisteren: Uithouding
  ['HOND.d14.bocht', 71.2, 71.2], // Graaf van Gisteren: Bochten
  ['HOND.d14.inzicht', 80.4, 80.4], // Graaf van Gisteren: Koersinzicht
  ['HOND.d14.hart', 79.2, 79.2], // Graaf van Gisteren: Haasvastheid
  ['HOND.d14.fel', 64.4, 64.4], // Graaf van Gisteren: Felheid
  ['HOND.d14.sterk', 60.4, 60.4], // Graaf van Gisteren: Kracht
  ['HOND.d14.stoor.0', 6, 6], // Graaf van Gisteren: Aanleg om te storen (1)
  ['HOND.d14.stoor.1', 10, 10], // Graaf van Gisteren: Aanleg om te storen (2)
  ['HOND.d15.start', 88.4, 88.4], // Donderslag: Start uit de kist
  ['HOND.d15.top', 84.4, 84.4], // Donderslag: Topsnelheid
  ['HOND.d15.duur', 64.4, 64.4], // Donderslag: Uithouding
  ['HOND.d15.bocht', 66.4, 66.4], // Donderslag: Bochten
  ['HOND.d15.inzicht', 68.4, 68.4], // Donderslag: Koersinzicht
  ['HOND.d15.hart', 78.4, 78.4], // Donderslag: Haasvastheid
  ['HOND.d15.fel', 88.4, 88.4], // Donderslag: Felheid
  ['HOND.d15.sterk', 91.6, 91.6], // Donderslag: Kracht
  ['HOND.d15.stoor.0', 62, 62], // Donderslag: Aanleg om te storen (1)
  ['HOND.d15.stoor.1', 30, 30], // Donderslag: Aanleg om te storen (2)
  ['HOND.d5.start', 83.6, 83.6], // Kapitein Stormwind: Start uit de kist
  ['HOND.d5.top', 86.8, 86.8], // Kapitein Stormwind: Topsnelheid
  ['HOND.d5.duur', 80.4, 80.4], // Kapitein Stormwind: Uithouding
  ['HOND.d5.bocht', 76.4, 76.4], // Kapitein Stormwind: Bochten
  ['HOND.d5.inzicht', 78.4, 78.4], // Kapitein Stormwind: Koersinzicht
  ['HOND.d5.hart', 86.4, 86.4], // Kapitein Stormwind: Haasvastheid
  ['HOND.d5.fel', 84.8, 84.8], // Kapitein Stormwind: Felheid
  ['HOND.d5.sterk', 84.4, 84.4], // Kapitein Stormwind: Kracht
  ['HOND.d5.stoor.0', 56, 56], // Kapitein Stormwind: Aanleg om te storen (1)
  ['HOND.d5.stoor.1', 8, 8], // Kapitein Stormwind: Aanleg om te storen (2)
  ['HOND.d16.start', 80.4, 80.4], // Stille Willem: Start uit de kist
  ['HOND.d16.top', 87.2, 87.2], // Stille Willem: Topsnelheid
  ['HOND.d16.duur', 85.2, 85.2], // Stille Willem: Uithouding
  ['HOND.d16.bocht', 88.4, 88.4], // Stille Willem: Bochten
  ['HOND.d16.inzicht', 90.4, 90.4], // Stille Willem: Koersinzicht
  ['HOND.d16.hart', 85.2, 85.2], // Stille Willem: Haasvastheid
  ['HOND.d16.fel', 69.2, 69.2], // Stille Willem: Felheid
  ['HOND.d16.sterk', 78.4, 78.4], // Stille Willem: Kracht
  ['HOND.d16.stoor.0', 2, 2], // Stille Willem: Aanleg om te storen (1)
  ['HOND.d16.stoor.1', 4, 4], // Stille Willem: Aanleg om te storen (2)
  ['HOND.d6.start', 86.4, 86.4], // Oud Goud: Start uit de kist
  ['HOND.d6.top', 91.2, 91.2], // Oud Goud: Topsnelheid
  ['HOND.d6.duur', 89.2, 89.2], // Oud Goud: Uithouding
  ['HOND.d6.bocht', 85.6, 85.6], // Oud Goud: Bochten
  ['HOND.d6.inzicht', 88.4, 88.4], // Oud Goud: Koersinzicht
  ['HOND.d6.hart', 91.2, 91.2], // Oud Goud: Haasvastheid
  ['HOND.d6.fel', 81.2, 81.2], // Oud Goud: Felheid
  ['HOND.d6.sterk', 81.6, 81.6], // Oud Goud: Kracht
  ['HOND.d6.stoor.0', 6, 6], // Oud Goud: Aanleg om te storen (1)
  ['HOND.d6.stoor.1', 4, 4], // Oud Goud: Aanleg om te storen (2)
  ['DEKREU.d1.geld', 120, 120], // Bliksem van de Polderdijk: Dekgeld, gulden
  ['DEKREU.d1.maat', 0.997332238867, 0.997332238867], // Bliksem van de Polderdijk: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d1.bouw', 0.5, 0.5], // Bliksem van de Polderdijk: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d2.geld', 160, 160], // Meneer Janssen: Dekgeld, gulden
  ['DEKREU.d2.maat', 1.03427046994, 1.03427046994], // Meneer Janssen: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d2.bouw', -0.4, -0.4], // Meneer Janssen: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d3.geld', 140, 140], // Nachttrein naar Luik: Dekgeld, gulden
  ['DEKREU.d3.maat', 1.04658321363, 1.04658321363], // Nachttrein naar Luik: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d3.bouw', 0.6, 0.6], // Nachttrein naar Luik: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d7.geld', 125, 125], // Professor Pluis: Dekgeld, gulden
  ['DEKREU.d7.maat', 0.995280114919, 0.995280114919], // Professor Pluis: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d7.bouw', -0.3, -0.3], // Professor Pluis: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d8.geld', 110, 110], // Zakhorloge: Dekgeld, gulden
  ['DEKREU.d8.maat', 0.968602503591, 0.968602503591], // Zakhorloge: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d8.bouw', -0.7, -0.7], // Zakhorloge: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d9.geld', 150, 150], // Trouwe Hendrik: Dekgeld, gulden
  ['DEKREU.d9.maat', 1.01374923045, 1.01374923045], // Trouwe Hendrik: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d9.bouw', 0.1, 0.1], // Trouwe Hendrik: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d10.geld', 150, 150], // Beer van de Brug: Dekgeld, gulden
  ['DEKREU.d10.maat', 1.04658321363, 1.04658321363], // Beer van de Brug: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d10.bouw', 0.85, 0.85], // Beer van de Brug: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d11.geld', 100, 100], // Jantje Doorsnee: Dekgeld, gulden
  ['DEKREU.d11.maat', 1.00554073466, 1.00554073466], // Jantje Doorsnee: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d11.bouw', 0, 0], // Jantje Doorsnee: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d12.geld', 225, 225], // Regen in Ieper: Dekgeld, gulden
  ['DEKREU.d12.regen', 0.9, 0.9], // Regen in Ieper: Regenhond (in beeld 90%)
  ['DEKREU.d12.roem', 10, 10], // Regen in Ieper: Roem nodig
  ['DEKREU.d12.maat', 1.03016622204, 1.03016622204], // Regen in Ieper: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d12.bouw', -0.2, -0.2], // Regen in Ieper: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d13.geld', 250, 250], // Zilveren Dirk: Dekgeld, gulden
  ['DEKREU.d13.roem', 18, 18], // Zilveren Dirk: Roem nodig
  ['DEKREU.d13.maat', 1.00143648676, 1.00143648676], // Zilveren Dirk: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d13.bouw', 0.3, 0.3], // Zilveren Dirk: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d4.geld', 300, 300], // Blauwe Maandag: Dekgeld, gulden
  ['DEKREU.d4.roem', 25, 25], // Blauwe Maandag: Roem nodig
  ['DEKREU.d4.maat', 0.989123743074, 0.989123743074], // Blauwe Maandag: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d4.bouw', -0.1, -0.1], // Blauwe Maandag: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d14.geld', 375, 375], // Graaf van Gisteren: Dekgeld, gulden
  ['DEKREU.d14.roem', 40, 40], // Graaf van Gisteren: Roem nodig
  ['DEKREU.d14.maat', 1.04658321363, 1.04658321363], // Graaf van Gisteren: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d14.bouw', -0.4, -0.4], // Graaf van Gisteren: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d15.geld', 475, 475], // Donderslag: Dekgeld, gulden
  ['DEKREU.d15.roem', 50, 50], // Donderslag: Roem nodig
  ['DEKREU.d15.maat', 1.04658321363, 1.04658321363], // Donderslag: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d15.bouw', 0.9, 0.9], // Donderslag: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d5.geld', 600, 600], // Kapitein Stormwind: Dekgeld, gulden
  ['DEKREU.d5.roem', 60, 60], // Kapitein Stormwind: Roem nodig
  ['DEKREU.d5.maat', 1.04247896573, 1.04247896573], // Kapitein Stormwind: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d5.bouw', 0.6, 0.6], // Kapitein Stormwind: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d16.geld', 675, 675], // Stille Willem: Dekgeld, gulden
  ['DEKREU.d16.roem', 85, 85], // Stille Willem: Roem nodig
  ['DEKREU.d16.maat', 1.02195772625, 1.02195772625], // Stille Willem: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d16.bouw', 0.2, 0.2], // Stille Willem: Bouw, van fijn (-1) tot stevig (1)
  ['DEKREU.d6.geld', 750, 750], // Oud Goud: Dekgeld, gulden
  ['DEKREU.d6.roem', 110, 110], // Oud Goud: Roem nodig
  ['DEKREU.d6.maat', 1.02606197414, 1.02606197414], // Oud Goud: Schofthoogte, keer het gemiddelde, ×
  ['DEKREU.d6.bouw', 0.2, 0.2], // Oud Goud: Bouw, van fijn (-1) tot stevig (1)
  ['LENGTE.lotje', 48.2, 48.2], // Lotje: Schofthoogte, cm
  ['LENGTE.mads', 50, 50], // Mads: Schofthoogte, cm
  ['LENGTE.tineke', 50, 50], // Tineke: Schofthoogte, cm
  ['LENGTE.esmee', 47, 47], // Esmée: Schofthoogte, cm
  ['LENGTE.evi', 47.5, 47.5], // Evi: Schofthoogte, cm
  ['LENGTE.tinka', 49.5, 49.5], // Tinka: Schofthoogte, cm
  ['LENGTE.mikkel', 50.5, 50.5], // Mikkel: Schofthoogte, cm
  ['LENGTE.ella', 47.5, 47.5], // Ella: Schofthoogte, cm
  ['LENGTE.tootje', 51, 51], // Tootje: Schofthoogte, cm
  ['LENGTE.milan', 50.5, 50.5], // Milan: Schofthoogte, cm
  ['LENGTE.kanon', 50.1919, 50.1919], // Kanonskogel: Schofthoogte, cm
  ['LENGTE.paapie', 51.41, 51.41], // Paapie: Schofthoogte, cm
  ['JAAR.lotje.1987.start', 1, 1], // Lotje: Start uit de kist in 1987, ×
  ['JAAR.lotje.1987.top', 1, 1], // Lotje: Topsnelheid in 1987, ×
  ['JAAR.lotje.1987.duur', 1, 1], // Lotje: Uithouding in 1987, ×
  ['JAAR.lotje.1987.bocht', 1, 1], // Lotje: Bochten in 1987, ×
  ['JAAR.lotje.1987.inzicht', 1, 1], // Lotje: Koersinzicht in 1987, ×
  ['JAAR.lotje.1987.hart', 1, 1], // Lotje: Haasvastheid in 1987, ×
  ['JAAR.lotje.1987.fel', 1, 1], // Lotje: Felheid in 1987, ×
  ['JAAR.lotje.1987.sterk', 1, 1], // Lotje: Kracht in 1987, ×
  ['JAAR.lotje.1988.start', 1, 1], // Lotje: Start uit de kist in 1988, ×
  ['JAAR.lotje.1988.top', 1, 1], // Lotje: Topsnelheid in 1988, ×
  ['JAAR.lotje.1988.duur', 1, 1], // Lotje: Uithouding in 1988, ×
  ['JAAR.lotje.1988.bocht', 1, 1], // Lotje: Bochten in 1988, ×
  ['JAAR.lotje.1988.inzicht', 1, 1], // Lotje: Koersinzicht in 1988, ×
  ['JAAR.lotje.1988.hart', 1, 1], // Lotje: Haasvastheid in 1988, ×
  ['JAAR.lotje.1988.fel', 1, 1], // Lotje: Felheid in 1988, ×
  ['JAAR.lotje.1988.sterk', 1, 1], // Lotje: Kracht in 1988, ×
  ['JAAR.lotje.1989.start', 1, 1], // Lotje: Start uit de kist in 1989, ×
  ['JAAR.lotje.1989.top', 1, 1], // Lotje: Topsnelheid in 1989, ×
  ['JAAR.lotje.1989.duur', 1, 1], // Lotje: Uithouding in 1989, ×
  ['JAAR.lotje.1989.bocht', 1, 1], // Lotje: Bochten in 1989, ×
  ['JAAR.lotje.1989.inzicht', 1, 1], // Lotje: Koersinzicht in 1989, ×
  ['JAAR.lotje.1989.hart', 1, 1], // Lotje: Haasvastheid in 1989, ×
  ['JAAR.lotje.1989.fel', 1, 1], // Lotje: Felheid in 1989, ×
  ['JAAR.lotje.1989.sterk', 1, 1], // Lotje: Kracht in 1989, ×
  ['JAAR.lotje.1990.start', 1, 1], // Lotje: Start uit de kist in 1990, ×
  ['JAAR.lotje.1990.top', 1, 1], // Lotje: Topsnelheid in 1990, ×
  ['JAAR.lotje.1990.duur', 1, 1], // Lotje: Uithouding in 1990, ×
  ['JAAR.lotje.1990.bocht', 1, 1], // Lotje: Bochten in 1990, ×
  ['JAAR.lotje.1990.inzicht', 1, 1], // Lotje: Koersinzicht in 1990, ×
  ['JAAR.lotje.1990.hart', 1, 1], // Lotje: Haasvastheid in 1990, ×
  ['JAAR.lotje.1990.fel', 1, 1], // Lotje: Felheid in 1990, ×
  ['JAAR.lotje.1990.sterk', 1, 1], // Lotje: Kracht in 1990, ×
  ['JAAR.lotje.1991.start', 1, 1], // Lotje: Start uit de kist in 1991, ×
  ['JAAR.lotje.1991.top', 1, 1], // Lotje: Topsnelheid in 1991, ×
  ['JAAR.lotje.1991.duur', 1, 1], // Lotje: Uithouding in 1991, ×
  ['JAAR.lotje.1991.bocht', 1, 1], // Lotje: Bochten in 1991, ×
  ['JAAR.lotje.1991.inzicht', 1, 1], // Lotje: Koersinzicht in 1991, ×
  ['JAAR.lotje.1991.hart', 1, 1], // Lotje: Haasvastheid in 1991, ×
  ['JAAR.lotje.1991.fel', 1, 1], // Lotje: Felheid in 1991, ×
  ['JAAR.lotje.1991.sterk', 1, 1], // Lotje: Kracht in 1991, ×
  ['JAAR.tineke.1989.start', 1, 1], // Tineke: Start uit de kist in 1989, ×
  ['JAAR.tineke.1989.top', 1, 1], // Tineke: Topsnelheid in 1989, ×
  ['JAAR.tineke.1989.duur', 1, 1], // Tineke: Uithouding in 1989, ×
  ['JAAR.tineke.1989.bocht', 1, 1], // Tineke: Bochten in 1989, ×
  ['JAAR.tineke.1989.inzicht', 1, 1], // Tineke: Koersinzicht in 1989, ×
  ['JAAR.tineke.1989.hart', 1, 1], // Tineke: Haasvastheid in 1989, ×
  ['JAAR.tineke.1989.fel', 1, 1], // Tineke: Felheid in 1989, ×
  ['JAAR.tineke.1989.sterk', 1, 1], // Tineke: Kracht in 1989, ×
  ['JAAR.tineke.1990.start', 1, 1], // Tineke: Start uit de kist in 1990, ×
  ['JAAR.tineke.1990.top', 1, 1], // Tineke: Topsnelheid in 1990, ×
  ['JAAR.tineke.1990.duur', 1, 1], // Tineke: Uithouding in 1990, ×
  ['JAAR.tineke.1990.bocht', 1, 1], // Tineke: Bochten in 1990, ×
  ['JAAR.tineke.1990.inzicht', 1, 1], // Tineke: Koersinzicht in 1990, ×
  ['JAAR.tineke.1990.hart', 1, 1], // Tineke: Haasvastheid in 1990, ×
  ['JAAR.tineke.1990.fel', 1, 1], // Tineke: Felheid in 1990, ×
  ['JAAR.tineke.1990.sterk', 1, 1], // Tineke: Kracht in 1990, ×
  ['JAAR.tineke.1991.start', 1, 1], // Tineke: Start uit de kist in 1991, ×
  ['JAAR.tineke.1991.top', 1, 1], // Tineke: Topsnelheid in 1991, ×
  ['JAAR.tineke.1991.duur', 1, 1], // Tineke: Uithouding in 1991, ×
  ['JAAR.tineke.1991.bocht', 1, 1], // Tineke: Bochten in 1991, ×
  ['JAAR.tineke.1991.inzicht', 1, 1], // Tineke: Koersinzicht in 1991, ×
  ['JAAR.tineke.1991.hart', 1, 1], // Tineke: Haasvastheid in 1991, ×
  ['JAAR.tineke.1991.fel', 1, 1], // Tineke: Felheid in 1991, ×
  ['JAAR.tineke.1991.sterk', 1, 1], // Tineke: Kracht in 1991, ×
  ['JAAR.tineke.1992.start', 1, 1], // Tineke: Start uit de kist in 1992, ×
  ['JAAR.tineke.1992.top', 1, 1], // Tineke: Topsnelheid in 1992, ×
  ['JAAR.tineke.1992.duur', 1, 1], // Tineke: Uithouding in 1992, ×
  ['JAAR.tineke.1992.bocht', 1, 1], // Tineke: Bochten in 1992, ×
  ['JAAR.tineke.1992.inzicht', 1, 1], // Tineke: Koersinzicht in 1992, ×
  ['JAAR.tineke.1992.hart', 1, 1], // Tineke: Haasvastheid in 1992, ×
  ['JAAR.tineke.1992.fel', 1, 1], // Tineke: Felheid in 1992, ×
  ['JAAR.tineke.1992.sterk', 1, 1], // Tineke: Kracht in 1992, ×
  ['JAAR.tineke.1993.start', 1, 1], // Tineke: Start uit de kist in 1993, ×
  ['JAAR.tineke.1993.top', 1, 1], // Tineke: Topsnelheid in 1993, ×
  ['JAAR.tineke.1993.duur', 1, 1], // Tineke: Uithouding in 1993, ×
  ['JAAR.tineke.1993.bocht', 1, 1], // Tineke: Bochten in 1993, ×
  ['JAAR.tineke.1993.inzicht', 1, 1], // Tineke: Koersinzicht in 1993, ×
  ['JAAR.tineke.1993.hart', 1, 1], // Tineke: Haasvastheid in 1993, ×
  ['JAAR.tineke.1993.fel', 1, 1], // Tineke: Felheid in 1993, ×
  ['JAAR.tineke.1993.sterk', 1, 1], // Tineke: Kracht in 1993, ×
  ['JAAR.esmee.1987.start', 1, 1], // Esmée: Start uit de kist in 1987, ×
  ['JAAR.esmee.1987.top', 1, 1], // Esmée: Topsnelheid in 1987, ×
  ['JAAR.esmee.1987.duur', 1, 1], // Esmée: Uithouding in 1987, ×
  ['JAAR.esmee.1987.bocht', 1, 1], // Esmée: Bochten in 1987, ×
  ['JAAR.esmee.1987.inzicht', 1, 1], // Esmée: Koersinzicht in 1987, ×
  ['JAAR.esmee.1987.hart', 1, 1], // Esmée: Haasvastheid in 1987, ×
  ['JAAR.esmee.1987.fel', 1, 1], // Esmée: Felheid in 1987, ×
  ['JAAR.esmee.1987.sterk', 1, 1], // Esmée: Kracht in 1987, ×
  ['JAAR.esmee.1988.start', 1, 1], // Esmée: Start uit de kist in 1988, ×
  ['JAAR.esmee.1988.top', 1, 1], // Esmée: Topsnelheid in 1988, ×
  ['JAAR.esmee.1988.duur', 1, 1], // Esmée: Uithouding in 1988, ×
  ['JAAR.esmee.1988.bocht', 1, 1], // Esmée: Bochten in 1988, ×
  ['JAAR.esmee.1988.inzicht', 1, 1], // Esmée: Koersinzicht in 1988, ×
  ['JAAR.esmee.1988.hart', 1, 1], // Esmée: Haasvastheid in 1988, ×
  ['JAAR.esmee.1988.fel', 1, 1], // Esmée: Felheid in 1988, ×
  ['JAAR.esmee.1988.sterk', 1, 1], // Esmée: Kracht in 1988, ×
  ['JAAR.esmee.1989.start', 1, 1], // Esmée: Start uit de kist in 1989, ×
  ['JAAR.esmee.1989.top', 1, 1], // Esmée: Topsnelheid in 1989, ×
  ['JAAR.esmee.1989.duur', 1, 1], // Esmée: Uithouding in 1989, ×
  ['JAAR.esmee.1989.bocht', 1, 1], // Esmée: Bochten in 1989, ×
  ['JAAR.esmee.1989.inzicht', 1, 1], // Esmée: Koersinzicht in 1989, ×
  ['JAAR.esmee.1989.hart', 1, 1], // Esmée: Haasvastheid in 1989, ×
  ['JAAR.esmee.1989.fel', 1, 1], // Esmée: Felheid in 1989, ×
  ['JAAR.esmee.1989.sterk', 1, 1], // Esmée: Kracht in 1989, ×
  ['JAAR.esmee.1990.start', 1, 1], // Esmée: Start uit de kist in 1990, ×
  ['JAAR.esmee.1990.top', 1, 1], // Esmée: Topsnelheid in 1990, ×
  ['JAAR.esmee.1990.duur', 1, 1], // Esmée: Uithouding in 1990, ×
  ['JAAR.esmee.1990.bocht', 1, 1], // Esmée: Bochten in 1990, ×
  ['JAAR.esmee.1990.inzicht', 1, 1], // Esmée: Koersinzicht in 1990, ×
  ['JAAR.esmee.1990.hart', 1, 1], // Esmée: Haasvastheid in 1990, ×
  ['JAAR.esmee.1990.fel', 1, 1], // Esmée: Felheid in 1990, ×
  ['JAAR.esmee.1990.sterk', 1, 1], // Esmée: Kracht in 1990, ×
  ['JAAR.mads.1987.start', 1, 1], // Mads: Start uit de kist in 1987, ×
  ['JAAR.mads.1987.top', 1, 1], // Mads: Topsnelheid in 1987, ×
  ['JAAR.mads.1987.duur', 1, 1], // Mads: Uithouding in 1987, ×
  ['JAAR.mads.1987.bocht', 1, 1], // Mads: Bochten in 1987, ×
  ['JAAR.mads.1987.inzicht', 1, 1], // Mads: Koersinzicht in 1987, ×
  ['JAAR.mads.1987.hart', 1, 1], // Mads: Haasvastheid in 1987, ×
  ['JAAR.mads.1987.fel', 1, 1], // Mads: Felheid in 1987, ×
  ['JAAR.mads.1987.sterk', 1, 1], // Mads: Kracht in 1987, ×
  ['JAAR.mads.1988.start', 1, 1], // Mads: Start uit de kist in 1988, ×
  ['JAAR.mads.1988.top', 1, 1], // Mads: Topsnelheid in 1988, ×
  ['JAAR.mads.1988.duur', 1, 1], // Mads: Uithouding in 1988, ×
  ['JAAR.mads.1988.bocht', 1, 1], // Mads: Bochten in 1988, ×
  ['JAAR.mads.1988.inzicht', 1, 1], // Mads: Koersinzicht in 1988, ×
  ['JAAR.mads.1988.hart', 1, 1], // Mads: Haasvastheid in 1988, ×
  ['JAAR.mads.1988.fel', 1, 1], // Mads: Felheid in 1988, ×
  ['JAAR.mads.1988.sterk', 1, 1], // Mads: Kracht in 1988, ×
  ['JAAR.mads.1989.start', 1, 1], // Mads: Start uit de kist in 1989, ×
  ['JAAR.mads.1989.top', 1, 1], // Mads: Topsnelheid in 1989, ×
  ['JAAR.mads.1989.duur', 1, 1], // Mads: Uithouding in 1989, ×
  ['JAAR.mads.1989.bocht', 1, 1], // Mads: Bochten in 1989, ×
  ['JAAR.mads.1989.inzicht', 1, 1], // Mads: Koersinzicht in 1989, ×
  ['JAAR.mads.1989.hart', 1, 1], // Mads: Haasvastheid in 1989, ×
  ['JAAR.mads.1989.fel', 1, 1], // Mads: Felheid in 1989, ×
  ['JAAR.mads.1989.sterk', 1, 1], // Mads: Kracht in 1989, ×
  ['JAAR.mads.1990.start', 1, 1], // Mads: Start uit de kist in 1990, ×
  ['JAAR.mads.1990.top', 1, 1], // Mads: Topsnelheid in 1990, ×
  ['JAAR.mads.1990.duur', 1, 1], // Mads: Uithouding in 1990, ×
  ['JAAR.mads.1990.bocht', 1, 1], // Mads: Bochten in 1990, ×
  ['JAAR.mads.1990.inzicht', 1, 1], // Mads: Koersinzicht in 1990, ×
  ['JAAR.mads.1990.hart', 1, 1], // Mads: Haasvastheid in 1990, ×
  ['JAAR.mads.1990.fel', 1, 1], // Mads: Felheid in 1990, ×
  ['JAAR.mads.1990.sterk', 1, 1], // Mads: Kracht in 1990, ×
  ['JAAR.mads.1991.start', 1, 1], // Mads: Start uit de kist in 1991, ×
  ['JAAR.mads.1991.top', 1, 1], // Mads: Topsnelheid in 1991, ×
  ['JAAR.mads.1991.duur', 1, 1], // Mads: Uithouding in 1991, ×
  ['JAAR.mads.1991.bocht', 1, 1], // Mads: Bochten in 1991, ×
  ['JAAR.mads.1991.inzicht', 1, 1], // Mads: Koersinzicht in 1991, ×
  ['JAAR.mads.1991.hart', 1, 1], // Mads: Haasvastheid in 1991, ×
  ['JAAR.mads.1991.fel', 1, 1], // Mads: Felheid in 1991, ×
  ['JAAR.mads.1991.sterk', 1, 1], // Mads: Kracht in 1991, ×
  ['JAAR.mads.1992.start', 1, 1], // Mads: Start uit de kist in 1992, ×
  ['JAAR.mads.1992.top', 1, 1], // Mads: Topsnelheid in 1992, ×
  ['JAAR.mads.1992.duur', 1, 1], // Mads: Uithouding in 1992, ×
  ['JAAR.mads.1992.bocht', 1, 1], // Mads: Bochten in 1992, ×
  ['JAAR.mads.1992.inzicht', 1, 1], // Mads: Koersinzicht in 1992, ×
  ['JAAR.mads.1992.hart', 1, 1], // Mads: Haasvastheid in 1992, ×
  ['JAAR.mads.1992.fel', 1, 1], // Mads: Felheid in 1992, ×
  ['JAAR.mads.1992.sterk', 1, 1], // Mads: Kracht in 1992, ×
  ['JAAR.paapie.1987.start', 1, 1], // Paapie: Start uit de kist in 1987, ×
  ['JAAR.paapie.1987.top', 1, 1], // Paapie: Topsnelheid in 1987, ×
  ['JAAR.paapie.1987.duur', 1, 1], // Paapie: Uithouding in 1987, ×
  ['JAAR.paapie.1987.bocht', 1, 1], // Paapie: Bochten in 1987, ×
  ['JAAR.paapie.1987.inzicht', 1, 1], // Paapie: Koersinzicht in 1987, ×
  ['JAAR.paapie.1987.hart', 1, 1], // Paapie: Haasvastheid in 1987, ×
  ['JAAR.paapie.1987.fel', 1, 1], // Paapie: Felheid in 1987, ×
  ['JAAR.paapie.1987.sterk', 1, 1], // Paapie: Kracht in 1987, ×
  ['JAAR.paapie.1988.start', 1, 1], // Paapie: Start uit de kist in 1988, ×
  ['JAAR.paapie.1988.top', 1, 1], // Paapie: Topsnelheid in 1988, ×
  ['JAAR.paapie.1988.duur', 1, 1], // Paapie: Uithouding in 1988, ×
  ['JAAR.paapie.1988.bocht', 1, 1], // Paapie: Bochten in 1988, ×
  ['JAAR.paapie.1988.inzicht', 1, 1], // Paapie: Koersinzicht in 1988, ×
  ['JAAR.paapie.1988.hart', 1, 1], // Paapie: Haasvastheid in 1988, ×
  ['JAAR.paapie.1988.fel', 1, 1], // Paapie: Felheid in 1988, ×
  ['JAAR.paapie.1988.sterk', 1, 1], // Paapie: Kracht in 1988, ×
  ['JAAR.paapie.1989.start', 1, 1], // Paapie: Start uit de kist in 1989, ×
  ['JAAR.paapie.1989.top', 1, 1], // Paapie: Topsnelheid in 1989, ×
  ['JAAR.paapie.1989.duur', 1, 1], // Paapie: Uithouding in 1989, ×
  ['JAAR.paapie.1989.bocht', 1, 1], // Paapie: Bochten in 1989, ×
  ['JAAR.paapie.1989.inzicht', 1, 1], // Paapie: Koersinzicht in 1989, ×
  ['JAAR.paapie.1989.hart', 1, 1], // Paapie: Haasvastheid in 1989, ×
  ['JAAR.paapie.1989.fel', 1, 1], // Paapie: Felheid in 1989, ×
  ['JAAR.paapie.1989.sterk', 1, 1], // Paapie: Kracht in 1989, ×
  ['JAAR.paapie.1990.start', 1, 1], // Paapie: Start uit de kist in 1990, ×
  ['JAAR.paapie.1990.top', 1, 1], // Paapie: Topsnelheid in 1990, ×
  ['JAAR.paapie.1990.duur', 1, 1], // Paapie: Uithouding in 1990, ×
  ['JAAR.paapie.1990.bocht', 1, 1], // Paapie: Bochten in 1990, ×
  ['JAAR.paapie.1990.inzicht', 1, 1], // Paapie: Koersinzicht in 1990, ×
  ['JAAR.paapie.1990.hart', 1, 1], // Paapie: Haasvastheid in 1990, ×
  ['JAAR.paapie.1990.fel', 1, 1], // Paapie: Felheid in 1990, ×
  ['JAAR.paapie.1990.sterk', 1, 1], // Paapie: Kracht in 1990, ×
  ['JAAR.paapie.1991.start', 1, 1], // Paapie: Start uit de kist in 1991, ×
  ['JAAR.paapie.1991.top', 1, 1], // Paapie: Topsnelheid in 1991, ×
  ['JAAR.paapie.1991.duur', 1, 1], // Paapie: Uithouding in 1991, ×
  ['JAAR.paapie.1991.bocht', 1, 1], // Paapie: Bochten in 1991, ×
  ['JAAR.paapie.1991.inzicht', 1, 1], // Paapie: Koersinzicht in 1991, ×
  ['JAAR.paapie.1991.hart', 1, 1], // Paapie: Haasvastheid in 1991, ×
  ['JAAR.paapie.1991.fel', 1, 1], // Paapie: Felheid in 1991, ×
  ['JAAR.paapie.1991.sterk', 1, 1], // Paapie: Kracht in 1991, ×
  ['JAAR.evi.1992.start', 1, 1], // Evi: Start uit de kist in 1992, ×
  ['JAAR.evi.1992.top', 1, 1], // Evi: Topsnelheid in 1992, ×
  ['JAAR.evi.1992.duur', 1, 1], // Evi: Uithouding in 1992, ×
  ['JAAR.evi.1992.bocht', 1, 1], // Evi: Bochten in 1992, ×
  ['JAAR.evi.1992.inzicht', 1, 1], // Evi: Koersinzicht in 1992, ×
  ['JAAR.evi.1992.hart', 1, 1], // Evi: Haasvastheid in 1992, ×
  ['JAAR.evi.1992.fel', 1, 1], // Evi: Felheid in 1992, ×
  ['JAAR.evi.1992.sterk', 1, 1], // Evi: Kracht in 1992, ×
  ['JAAR.evi.1993.start', 1, 1], // Evi: Start uit de kist in 1993, ×
  ['JAAR.evi.1993.top', 1, 1], // Evi: Topsnelheid in 1993, ×
  ['JAAR.evi.1993.duur', 1, 1], // Evi: Uithouding in 1993, ×
  ['JAAR.evi.1993.bocht', 1, 1], // Evi: Bochten in 1993, ×
  ['JAAR.evi.1993.inzicht', 1, 1], // Evi: Koersinzicht in 1993, ×
  ['JAAR.evi.1993.hart', 1, 1], // Evi: Haasvastheid in 1993, ×
  ['JAAR.evi.1993.fel', 1, 1], // Evi: Felheid in 1993, ×
  ['JAAR.evi.1993.sterk', 1, 1], // Evi: Kracht in 1993, ×
  ['JAAR.evi.1994.start', 1, 1], // Evi: Start uit de kist in 1994, ×
  ['JAAR.evi.1994.top', 1, 1], // Evi: Topsnelheid in 1994, ×
  ['JAAR.evi.1994.duur', 1, 1], // Evi: Uithouding in 1994, ×
  ['JAAR.evi.1994.bocht', 1, 1], // Evi: Bochten in 1994, ×
  ['JAAR.evi.1994.inzicht', 1, 1], // Evi: Koersinzicht in 1994, ×
  ['JAAR.evi.1994.hart', 1, 1], // Evi: Haasvastheid in 1994, ×
  ['JAAR.evi.1994.fel', 1, 1], // Evi: Felheid in 1994, ×
  ['JAAR.evi.1994.sterk', 1, 1], // Evi: Kracht in 1994, ×
  ['JAAR.evi.1995.start', 1, 1], // Evi: Start uit de kist in 1995, ×
  ['JAAR.evi.1995.top', 1, 1], // Evi: Topsnelheid in 1995, ×
  ['JAAR.evi.1995.duur', 1, 1], // Evi: Uithouding in 1995, ×
  ['JAAR.evi.1995.bocht', 1, 1], // Evi: Bochten in 1995, ×
  ['JAAR.evi.1995.inzicht', 1, 1], // Evi: Koersinzicht in 1995, ×
  ['JAAR.evi.1995.hart', 1, 1], // Evi: Haasvastheid in 1995, ×
  ['JAAR.evi.1995.fel', 1, 1], // Evi: Felheid in 1995, ×
  ['JAAR.evi.1995.sterk', 1, 1], // Evi: Kracht in 1995, ×
  ['JAAR.tinka.1993.start', 1, 1], // Tinka: Start uit de kist in 1993, ×
  ['JAAR.tinka.1993.top', 1, 1], // Tinka: Topsnelheid in 1993, ×
  ['JAAR.tinka.1993.duur', 1, 1], // Tinka: Uithouding in 1993, ×
  ['JAAR.tinka.1993.bocht', 1, 1], // Tinka: Bochten in 1993, ×
  ['JAAR.tinka.1993.inzicht', 1, 1], // Tinka: Koersinzicht in 1993, ×
  ['JAAR.tinka.1993.hart', 1, 1], // Tinka: Haasvastheid in 1993, ×
  ['JAAR.tinka.1993.fel', 1, 1], // Tinka: Felheid in 1993, ×
  ['JAAR.tinka.1993.sterk', 1, 1], // Tinka: Kracht in 1993, ×
  ['JAAR.tinka.1994.start', 1, 1], // Tinka: Start uit de kist in 1994, ×
  ['JAAR.tinka.1994.top', 1, 1], // Tinka: Topsnelheid in 1994, ×
  ['JAAR.tinka.1994.duur', 1, 1], // Tinka: Uithouding in 1994, ×
  ['JAAR.tinka.1994.bocht', 1, 1], // Tinka: Bochten in 1994, ×
  ['JAAR.tinka.1994.inzicht', 1, 1], // Tinka: Koersinzicht in 1994, ×
  ['JAAR.tinka.1994.hart', 1, 1], // Tinka: Haasvastheid in 1994, ×
  ['JAAR.tinka.1994.fel', 1, 1], // Tinka: Felheid in 1994, ×
  ['JAAR.tinka.1994.sterk', 1, 1], // Tinka: Kracht in 1994, ×
  ['JAAR.tinka.1995.start', 1, 1], // Tinka: Start uit de kist in 1995, ×
  ['JAAR.tinka.1995.top', 1, 1], // Tinka: Topsnelheid in 1995, ×
  ['JAAR.tinka.1995.duur', 1, 1], // Tinka: Uithouding in 1995, ×
  ['JAAR.tinka.1995.bocht', 1, 1], // Tinka: Bochten in 1995, ×
  ['JAAR.tinka.1995.inzicht', 1, 1], // Tinka: Koersinzicht in 1995, ×
  ['JAAR.tinka.1995.hart', 1, 1], // Tinka: Haasvastheid in 1995, ×
  ['JAAR.tinka.1995.fel', 1, 1], // Tinka: Felheid in 1995, ×
  ['JAAR.tinka.1995.sterk', 1, 1], // Tinka: Kracht in 1995, ×
  ['JAAR.tinka.1996.start', 1, 1], // Tinka: Start uit de kist in 1996, ×
  ['JAAR.tinka.1996.top', 1, 1], // Tinka: Topsnelheid in 1996, ×
  ['JAAR.tinka.1996.duur', 1, 1], // Tinka: Uithouding in 1996, ×
  ['JAAR.tinka.1996.bocht', 1, 1], // Tinka: Bochten in 1996, ×
  ['JAAR.tinka.1996.inzicht', 1, 1], // Tinka: Koersinzicht in 1996, ×
  ['JAAR.tinka.1996.hart', 1, 1], // Tinka: Haasvastheid in 1996, ×
  ['JAAR.tinka.1996.fel', 1, 1], // Tinka: Felheid in 1996, ×
  ['JAAR.tinka.1996.sterk', 1, 1], // Tinka: Kracht in 1996, ×
  ['JAAR.mikkel.1993.start', 1, 1], // Mikkel: Start uit de kist in 1993, ×
  ['JAAR.mikkel.1993.top', 1, 1], // Mikkel: Topsnelheid in 1993, ×
  ['JAAR.mikkel.1993.duur', 1, 1], // Mikkel: Uithouding in 1993, ×
  ['JAAR.mikkel.1993.bocht', 1, 1], // Mikkel: Bochten in 1993, ×
  ['JAAR.mikkel.1993.inzicht', 1, 1], // Mikkel: Koersinzicht in 1993, ×
  ['JAAR.mikkel.1993.hart', 1, 1], // Mikkel: Haasvastheid in 1993, ×
  ['JAAR.mikkel.1993.fel', 1, 1], // Mikkel: Felheid in 1993, ×
  ['JAAR.mikkel.1993.sterk', 1, 1], // Mikkel: Kracht in 1993, ×
  ['JAAR.mikkel.1994.start', 1, 1], // Mikkel: Start uit de kist in 1994, ×
  ['JAAR.mikkel.1994.top', 1, 1], // Mikkel: Topsnelheid in 1994, ×
  ['JAAR.mikkel.1994.duur', 1, 1], // Mikkel: Uithouding in 1994, ×
  ['JAAR.mikkel.1994.bocht', 1, 1], // Mikkel: Bochten in 1994, ×
  ['JAAR.mikkel.1994.inzicht', 1, 1], // Mikkel: Koersinzicht in 1994, ×
  ['JAAR.mikkel.1994.hart', 1, 1], // Mikkel: Haasvastheid in 1994, ×
  ['JAAR.mikkel.1994.fel', 1, 1], // Mikkel: Felheid in 1994, ×
  ['JAAR.mikkel.1994.sterk', 1, 1], // Mikkel: Kracht in 1994, ×
  ['JAAR.mikkel.1995.start', 1, 1], // Mikkel: Start uit de kist in 1995, ×
  ['JAAR.mikkel.1995.top', 1, 1], // Mikkel: Topsnelheid in 1995, ×
  ['JAAR.mikkel.1995.duur', 1, 1], // Mikkel: Uithouding in 1995, ×
  ['JAAR.mikkel.1995.bocht', 1, 1], // Mikkel: Bochten in 1995, ×
  ['JAAR.mikkel.1995.inzicht', 1, 1], // Mikkel: Koersinzicht in 1995, ×
  ['JAAR.mikkel.1995.hart', 1, 1], // Mikkel: Haasvastheid in 1995, ×
  ['JAAR.mikkel.1995.fel', 1, 1], // Mikkel: Felheid in 1995, ×
  ['JAAR.mikkel.1995.sterk', 1, 1], // Mikkel: Kracht in 1995, ×
  ['JAAR.mikkel.1996.start', 1, 1], // Mikkel: Start uit de kist in 1996, ×
  ['JAAR.mikkel.1996.top', 1, 1], // Mikkel: Topsnelheid in 1996, ×
  ['JAAR.mikkel.1996.duur', 1, 1], // Mikkel: Uithouding in 1996, ×
  ['JAAR.mikkel.1996.bocht', 1, 1], // Mikkel: Bochten in 1996, ×
  ['JAAR.mikkel.1996.inzicht', 1, 1], // Mikkel: Koersinzicht in 1996, ×
  ['JAAR.mikkel.1996.hart', 1, 1], // Mikkel: Haasvastheid in 1996, ×
  ['JAAR.mikkel.1996.fel', 1, 1], // Mikkel: Felheid in 1996, ×
  ['JAAR.mikkel.1996.sterk', 1, 1], // Mikkel: Kracht in 1996, ×
  ['JAAR.kanon.1992.start', 1, 1], // Kanonskogel: Start uit de kist in 1992, ×
  ['JAAR.kanon.1992.top', 1, 1], // Kanonskogel: Topsnelheid in 1992, ×
  ['JAAR.kanon.1992.duur', 1, 1], // Kanonskogel: Uithouding in 1992, ×
  ['JAAR.kanon.1992.bocht', 1, 1], // Kanonskogel: Bochten in 1992, ×
  ['JAAR.kanon.1992.inzicht', 1, 1], // Kanonskogel: Koersinzicht in 1992, ×
  ['JAAR.kanon.1992.hart', 1, 1], // Kanonskogel: Haasvastheid in 1992, ×
  ['JAAR.kanon.1992.fel', 1, 1], // Kanonskogel: Felheid in 1992, ×
  ['JAAR.kanon.1992.sterk', 1, 1], // Kanonskogel: Kracht in 1992, ×
  ['JAAR.kanon.1993.start', 1, 1], // Kanonskogel: Start uit de kist in 1993, ×
  ['JAAR.kanon.1993.top', 1, 1], // Kanonskogel: Topsnelheid in 1993, ×
  ['JAAR.kanon.1993.duur', 1, 1], // Kanonskogel: Uithouding in 1993, ×
  ['JAAR.kanon.1993.bocht', 1, 1], // Kanonskogel: Bochten in 1993, ×
  ['JAAR.kanon.1993.inzicht', 1, 1], // Kanonskogel: Koersinzicht in 1993, ×
  ['JAAR.kanon.1993.hart', 1, 1], // Kanonskogel: Haasvastheid in 1993, ×
  ['JAAR.kanon.1993.fel', 1, 1], // Kanonskogel: Felheid in 1993, ×
  ['JAAR.kanon.1993.sterk', 1, 1], // Kanonskogel: Kracht in 1993, ×
  ['JAAR.kanon.1994.start', 1, 1], // Kanonskogel: Start uit de kist in 1994, ×
  ['JAAR.kanon.1994.top', 1, 1], // Kanonskogel: Topsnelheid in 1994, ×
  ['JAAR.kanon.1994.duur', 1, 1], // Kanonskogel: Uithouding in 1994, ×
  ['JAAR.kanon.1994.bocht', 1, 1], // Kanonskogel: Bochten in 1994, ×
  ['JAAR.kanon.1994.inzicht', 1, 1], // Kanonskogel: Koersinzicht in 1994, ×
  ['JAAR.kanon.1994.hart', 1, 1], // Kanonskogel: Haasvastheid in 1994, ×
  ['JAAR.kanon.1994.fel', 1, 1], // Kanonskogel: Felheid in 1994, ×
  ['JAAR.kanon.1994.sterk', 1, 1], // Kanonskogel: Kracht in 1994, ×
  ['JAAR.kanon.1995.start', 1, 1], // Kanonskogel: Start uit de kist in 1995, ×
  ['JAAR.kanon.1995.top', 1, 1], // Kanonskogel: Topsnelheid in 1995, ×
  ['JAAR.kanon.1995.duur', 1, 1], // Kanonskogel: Uithouding in 1995, ×
  ['JAAR.kanon.1995.bocht', 1, 1], // Kanonskogel: Bochten in 1995, ×
  ['JAAR.kanon.1995.inzicht', 1, 1], // Kanonskogel: Koersinzicht in 1995, ×
  ['JAAR.kanon.1995.hart', 1, 1], // Kanonskogel: Haasvastheid in 1995, ×
  ['JAAR.kanon.1995.fel', 1, 1], // Kanonskogel: Felheid in 1995, ×
  ['JAAR.kanon.1995.sterk', 1, 1], // Kanonskogel: Kracht in 1995, ×
  ['JAAR.kanon.1996.start', 1, 1], // Kanonskogel: Start uit de kist in 1996, ×
  ['JAAR.kanon.1996.top', 1, 1], // Kanonskogel: Topsnelheid in 1996, ×
  ['JAAR.kanon.1996.duur', 1, 1], // Kanonskogel: Uithouding in 1996, ×
  ['JAAR.kanon.1996.bocht', 1, 1], // Kanonskogel: Bochten in 1996, ×
  ['JAAR.kanon.1996.inzicht', 1, 1], // Kanonskogel: Koersinzicht in 1996, ×
  ['JAAR.kanon.1996.hart', 1, 1], // Kanonskogel: Haasvastheid in 1996, ×
  ['JAAR.kanon.1996.fel', 1, 1], // Kanonskogel: Felheid in 1996, ×
  ['JAAR.kanon.1996.sterk', 1, 1], // Kanonskogel: Kracht in 1996, ×
  ['ALLE.whippet.1987.start', 0, 0], // Alle whippets: Start uit de kist in 1987
  ['ALLE.whippet.1987.top', 0, 0], // Alle whippets: Topsnelheid in 1987
  ['ALLE.whippet.1987.duur', 0, 0], // Alle whippets: Uithouding in 1987
  ['ALLE.whippet.1987.bocht', 0, 0], // Alle whippets: Bochten in 1987
  ['ALLE.whippet.1987.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1987
  ['ALLE.whippet.1987.hart', 0, 0], // Alle whippets: Haasvastheid in 1987
  ['ALLE.whippet.1987.fel', 0, 0], // Alle whippets: Felheid in 1987
  ['ALLE.whippet.1987.sterk', 0, 0], // Alle whippets: Kracht in 1987
  ['ALLE.whippet.1988.start', 0, 0], // Alle whippets: Start uit de kist in 1988
  ['ALLE.whippet.1988.top', 0, 0], // Alle whippets: Topsnelheid in 1988
  ['ALLE.whippet.1988.duur', 0, 0], // Alle whippets: Uithouding in 1988
  ['ALLE.whippet.1988.bocht', 0, 0], // Alle whippets: Bochten in 1988
  ['ALLE.whippet.1988.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1988
  ['ALLE.whippet.1988.hart', 0, 0], // Alle whippets: Haasvastheid in 1988
  ['ALLE.whippet.1988.fel', 0, 0], // Alle whippets: Felheid in 1988
  ['ALLE.whippet.1988.sterk', 0, 0], // Alle whippets: Kracht in 1988
  ['ALLE.whippet.1989.start', 0, 0], // Alle whippets: Start uit de kist in 1989
  ['ALLE.whippet.1989.top', 0, 0], // Alle whippets: Topsnelheid in 1989
  ['ALLE.whippet.1989.duur', 0, 0], // Alle whippets: Uithouding in 1989
  ['ALLE.whippet.1989.bocht', 0, 0], // Alle whippets: Bochten in 1989
  ['ALLE.whippet.1989.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1989
  ['ALLE.whippet.1989.hart', 0, 0], // Alle whippets: Haasvastheid in 1989
  ['ALLE.whippet.1989.fel', 0, 0], // Alle whippets: Felheid in 1989
  ['ALLE.whippet.1989.sterk', 0, 0], // Alle whippets: Kracht in 1989
  ['ALLE.whippet.1990.start', 0, 0], // Alle whippets: Start uit de kist in 1990
  ['ALLE.whippet.1990.top', 0, 0], // Alle whippets: Topsnelheid in 1990
  ['ALLE.whippet.1990.duur', 0, 0], // Alle whippets: Uithouding in 1990
  ['ALLE.whippet.1990.bocht', 0, 0], // Alle whippets: Bochten in 1990
  ['ALLE.whippet.1990.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1990
  ['ALLE.whippet.1990.hart', 0, 0], // Alle whippets: Haasvastheid in 1990
  ['ALLE.whippet.1990.fel', 0, 0], // Alle whippets: Felheid in 1990
  ['ALLE.whippet.1990.sterk', 0, 0], // Alle whippets: Kracht in 1990
  ['ALLE.whippet.1991.start', 0, 0], // Alle whippets: Start uit de kist in 1991
  ['ALLE.whippet.1991.top', 0, 0], // Alle whippets: Topsnelheid in 1991
  ['ALLE.whippet.1991.duur', 0, 0], // Alle whippets: Uithouding in 1991
  ['ALLE.whippet.1991.bocht', 0, 0], // Alle whippets: Bochten in 1991
  ['ALLE.whippet.1991.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1991
  ['ALLE.whippet.1991.hart', 0, 0], // Alle whippets: Haasvastheid in 1991
  ['ALLE.whippet.1991.fel', 0, 0], // Alle whippets: Felheid in 1991
  ['ALLE.whippet.1991.sterk', 0, 0], // Alle whippets: Kracht in 1991
  ['ALLE.whippet.1992.start', 0, 0], // Alle whippets: Start uit de kist in 1992
  ['ALLE.whippet.1992.top', 0, 0], // Alle whippets: Topsnelheid in 1992
  ['ALLE.whippet.1992.duur', 0, 0], // Alle whippets: Uithouding in 1992
  ['ALLE.whippet.1992.bocht', 0, 0], // Alle whippets: Bochten in 1992
  ['ALLE.whippet.1992.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1992
  ['ALLE.whippet.1992.hart', 0, 0], // Alle whippets: Haasvastheid in 1992
  ['ALLE.whippet.1992.fel', 0, 0], // Alle whippets: Felheid in 1992
  ['ALLE.whippet.1992.sterk', 0, 0], // Alle whippets: Kracht in 1992
  ['ALLE.whippet.1993.start', 0, 0], // Alle whippets: Start uit de kist in 1993
  ['ALLE.whippet.1993.top', 0, 0], // Alle whippets: Topsnelheid in 1993
  ['ALLE.whippet.1993.duur', 0, 0], // Alle whippets: Uithouding in 1993
  ['ALLE.whippet.1993.bocht', 0, 0], // Alle whippets: Bochten in 1993
  ['ALLE.whippet.1993.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1993
  ['ALLE.whippet.1993.hart', 0, 0], // Alle whippets: Haasvastheid in 1993
  ['ALLE.whippet.1993.fel', 0, 0], // Alle whippets: Felheid in 1993
  ['ALLE.whippet.1993.sterk', 0, 0], // Alle whippets: Kracht in 1993
  ['ALLE.whippet.1994.start', 0, 0], // Alle whippets: Start uit de kist in 1994
  ['ALLE.whippet.1994.top', 0, 0], // Alle whippets: Topsnelheid in 1994
  ['ALLE.whippet.1994.duur', 0, 0], // Alle whippets: Uithouding in 1994
  ['ALLE.whippet.1994.bocht', 0, 0], // Alle whippets: Bochten in 1994
  ['ALLE.whippet.1994.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1994
  ['ALLE.whippet.1994.hart', 0, 0], // Alle whippets: Haasvastheid in 1994
  ['ALLE.whippet.1994.fel', 0, 0], // Alle whippets: Felheid in 1994
  ['ALLE.whippet.1994.sterk', 0, 0], // Alle whippets: Kracht in 1994
  ['ALLE.whippet.1995.start', 0, 0], // Alle whippets: Start uit de kist in 1995
  ['ALLE.whippet.1995.top', 0, 0], // Alle whippets: Topsnelheid in 1995
  ['ALLE.whippet.1995.duur', 0, 0], // Alle whippets: Uithouding in 1995
  ['ALLE.whippet.1995.bocht', 0, 0], // Alle whippets: Bochten in 1995
  ['ALLE.whippet.1995.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1995
  ['ALLE.whippet.1995.hart', 0, 0], // Alle whippets: Haasvastheid in 1995
  ['ALLE.whippet.1995.fel', 0, 0], // Alle whippets: Felheid in 1995
  ['ALLE.whippet.1995.sterk', 0, 0], // Alle whippets: Kracht in 1995
  ['ALLE.whippet.1996.start', 0, 0], // Alle whippets: Start uit de kist in 1996
  ['ALLE.whippet.1996.top', 0, 0], // Alle whippets: Topsnelheid in 1996
  ['ALLE.whippet.1996.duur', 0, 0], // Alle whippets: Uithouding in 1996
  ['ALLE.whippet.1996.bocht', 0, 0], // Alle whippets: Bochten in 1996
  ['ALLE.whippet.1996.inzicht', 0, 0], // Alle whippets: Koersinzicht in 1996
  ['ALLE.whippet.1996.hart', 0, 0], // Alle whippets: Haasvastheid in 1996
  ['ALLE.whippet.1996.fel', 0, 0], // Alle whippets: Felheid in 1996
  ['ALLE.whippet.1996.sterk', 0, 0], // Alle whippets: Kracht in 1996
  ['ALLE.whippet.start', 0, 0], // Alle whippets: Start uit de kist
  ['ALLE.whippet.top', 0, 0], // Alle whippets: Topsnelheid
  ['ALLE.whippet.duur', 0, 0], // Alle whippets: Uithouding
  ['ALLE.whippet.bocht', 0, 0], // Alle whippets: Bochten
  ['ALLE.whippet.inzicht', 0, 0], // Alle whippets: Koersinzicht
  ['ALLE.whippet.hart', 0, 0], // Alle whippets: Haasvastheid
  ['ALLE.whippet.fel', 0, 0], // Alle whippets: Felheid
  ['ALLE.whippet.sterk', 0, 0], // Alle whippets: Kracht
  ['ALLE.greyhound.1987.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1987
  ['ALLE.greyhound.1987.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1987
  ['ALLE.greyhound.1987.duur', 0, 0], // Alle Greyhounds: Uithouding in 1987
  ['ALLE.greyhound.1987.bocht', 0, 0], // Alle Greyhounds: Bochten in 1987
  ['ALLE.greyhound.1987.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1987
  ['ALLE.greyhound.1987.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1987
  ['ALLE.greyhound.1987.fel', 0, 0], // Alle Greyhounds: Felheid in 1987
  ['ALLE.greyhound.1987.sterk', 0, 0], // Alle Greyhounds: Kracht in 1987
  ['ALLE.greyhound.1988.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1988
  ['ALLE.greyhound.1988.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1988
  ['ALLE.greyhound.1988.duur', 0, 0], // Alle Greyhounds: Uithouding in 1988
  ['ALLE.greyhound.1988.bocht', 0, 0], // Alle Greyhounds: Bochten in 1988
  ['ALLE.greyhound.1988.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1988
  ['ALLE.greyhound.1988.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1988
  ['ALLE.greyhound.1988.fel', 0, 0], // Alle Greyhounds: Felheid in 1988
  ['ALLE.greyhound.1988.sterk', 0, 0], // Alle Greyhounds: Kracht in 1988
  ['ALLE.greyhound.1989.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1989
  ['ALLE.greyhound.1989.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1989
  ['ALLE.greyhound.1989.duur', 0, 0], // Alle Greyhounds: Uithouding in 1989
  ['ALLE.greyhound.1989.bocht', 0, 0], // Alle Greyhounds: Bochten in 1989
  ['ALLE.greyhound.1989.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1989
  ['ALLE.greyhound.1989.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1989
  ['ALLE.greyhound.1989.fel', 0, 0], // Alle Greyhounds: Felheid in 1989
  ['ALLE.greyhound.1989.sterk', 0, 0], // Alle Greyhounds: Kracht in 1989
  ['ALLE.greyhound.1990.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1990
  ['ALLE.greyhound.1990.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1990
  ['ALLE.greyhound.1990.duur', 0, 0], // Alle Greyhounds: Uithouding in 1990
  ['ALLE.greyhound.1990.bocht', 0, 0], // Alle Greyhounds: Bochten in 1990
  ['ALLE.greyhound.1990.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1990
  ['ALLE.greyhound.1990.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1990
  ['ALLE.greyhound.1990.fel', 0, 0], // Alle Greyhounds: Felheid in 1990
  ['ALLE.greyhound.1990.sterk', 0, 0], // Alle Greyhounds: Kracht in 1990
  ['ALLE.greyhound.1991.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1991
  ['ALLE.greyhound.1991.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1991
  ['ALLE.greyhound.1991.duur', 0, 0], // Alle Greyhounds: Uithouding in 1991
  ['ALLE.greyhound.1991.bocht', 0, 0], // Alle Greyhounds: Bochten in 1991
  ['ALLE.greyhound.1991.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1991
  ['ALLE.greyhound.1991.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1991
  ['ALLE.greyhound.1991.fel', 0, 0], // Alle Greyhounds: Felheid in 1991
  ['ALLE.greyhound.1991.sterk', 0, 0], // Alle Greyhounds: Kracht in 1991
  ['ALLE.greyhound.1992.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1992
  ['ALLE.greyhound.1992.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1992
  ['ALLE.greyhound.1992.duur', 0, 0], // Alle Greyhounds: Uithouding in 1992
  ['ALLE.greyhound.1992.bocht', 0, 0], // Alle Greyhounds: Bochten in 1992
  ['ALLE.greyhound.1992.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1992
  ['ALLE.greyhound.1992.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1992
  ['ALLE.greyhound.1992.fel', 0, 0], // Alle Greyhounds: Felheid in 1992
  ['ALLE.greyhound.1992.sterk', 0, 0], // Alle Greyhounds: Kracht in 1992
  ['ALLE.greyhound.1993.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1993
  ['ALLE.greyhound.1993.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1993
  ['ALLE.greyhound.1993.duur', 0, 0], // Alle Greyhounds: Uithouding in 1993
  ['ALLE.greyhound.1993.bocht', 0, 0], // Alle Greyhounds: Bochten in 1993
  ['ALLE.greyhound.1993.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1993
  ['ALLE.greyhound.1993.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1993
  ['ALLE.greyhound.1993.fel', 0, 0], // Alle Greyhounds: Felheid in 1993
  ['ALLE.greyhound.1993.sterk', 0, 0], // Alle Greyhounds: Kracht in 1993
  ['ALLE.greyhound.1994.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1994
  ['ALLE.greyhound.1994.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1994
  ['ALLE.greyhound.1994.duur', 0, 0], // Alle Greyhounds: Uithouding in 1994
  ['ALLE.greyhound.1994.bocht', 0, 0], // Alle Greyhounds: Bochten in 1994
  ['ALLE.greyhound.1994.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1994
  ['ALLE.greyhound.1994.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1994
  ['ALLE.greyhound.1994.fel', 0, 0], // Alle Greyhounds: Felheid in 1994
  ['ALLE.greyhound.1994.sterk', 0, 0], // Alle Greyhounds: Kracht in 1994
  ['ALLE.greyhound.1995.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1995
  ['ALLE.greyhound.1995.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1995
  ['ALLE.greyhound.1995.duur', 0, 0], // Alle Greyhounds: Uithouding in 1995
  ['ALLE.greyhound.1995.bocht', 0, 0], // Alle Greyhounds: Bochten in 1995
  ['ALLE.greyhound.1995.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1995
  ['ALLE.greyhound.1995.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1995
  ['ALLE.greyhound.1995.fel', 0, 0], // Alle Greyhounds: Felheid in 1995
  ['ALLE.greyhound.1995.sterk', 0, 0], // Alle Greyhounds: Kracht in 1995
  ['ALLE.greyhound.1996.start', 0, 0], // Alle Greyhounds: Start uit de kist in 1996
  ['ALLE.greyhound.1996.top', 0, 0], // Alle Greyhounds: Topsnelheid in 1996
  ['ALLE.greyhound.1996.duur', 0, 0], // Alle Greyhounds: Uithouding in 1996
  ['ALLE.greyhound.1996.bocht', 0, 0], // Alle Greyhounds: Bochten in 1996
  ['ALLE.greyhound.1996.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht in 1996
  ['ALLE.greyhound.1996.hart', 0, 0], // Alle Greyhounds: Haasvastheid in 1996
  ['ALLE.greyhound.1996.fel', 0, 0], // Alle Greyhounds: Felheid in 1996
  ['ALLE.greyhound.1996.sterk', 0, 0], // Alle Greyhounds: Kracht in 1996
  ['ALLE.greyhound.start', 0, 0], // Alle Greyhounds: Start uit de kist
  ['ALLE.greyhound.top', 0, 0], // Alle Greyhounds: Topsnelheid
  ['ALLE.greyhound.duur', 0, 0], // Alle Greyhounds: Uithouding
  ['ALLE.greyhound.bocht', 0, 0], // Alle Greyhounds: Bochten
  ['ALLE.greyhound.inzicht', 0, 0], // Alle Greyhounds: Koersinzicht
  ['ALLE.greyhound.hart', 0, 0], // Alle Greyhounds: Haasvastheid
  ['ALLE.greyhound.fel', 0, 0], // Alle Greyhounds: Felheid
  ['ALLE.greyhound.sterk', 0, 0], // Alle Greyhounds: Kracht

  /* ----- Gewicht van eigenschappen ----- */
  ['WEEG.top.punt', 0.0165, 0.0165], // Topsnelheid: per punt, m/s
  ['WEEG.top.mid', 62, 62], // Topsnelheid: neutraal bij
  ['WEEG.duur.punt', 0.00017, 0.00017], // Uithouding: minder ademverbruik per punt (in beeld 0,017%)
  ['WEEG.duur.mid', 58, 58], // Uithouding: neutraal bij
  ['WEEG.bocht.punt', 0.00042, 0.00042], // Bochten: snelheid per punt in de bocht (in beeld 0,042%)
  ['WEEG.bocht.mid', 55, 55], // Bochten: neutraal bij
  ['WEEG.bocht.straal', 44, 44], // Bochten: gemeten bij een straal van, m
  ['WEEG.hart.punt', 0.00017, 0.00017], // Haasvastheid: snelheid per punt (in beeld 0,017%)
  ['WEEG.hart.mid', 60, 60], // Haasvastheid: neutraal bij
  ['WEEG.sterk.punt', 0.012, 0.012], // Kracht: optrekken per punt
  ['WEEG.sterk.mid', 60, 60], // Kracht: neutraal bij

  /* ----- Snelheid en adem ----- */
  ['BASIS_V.whippet', 14.5, 14.5], // Basissnelheid whippet, m/s
  ['BASIS_V.cm', 0.028, 0.028], // Extra snelheid per cm schofthoogte, m/s
  ['BASIS_V.ruis', 0.09, 0.09], // Toeval in de snelheid per ren, m/s
  ['BASIS_V.op', 4.6, 4.6], // Optrekken na de start
  ['BASIS_V.optrek', 0.028, 0.028], // Optrekken per punt start
  ['ADEM.verbruik', 0.0535, 0.0535], // Verbruik van adem per seconde (in beeld 5,35%)
  ['ADEM.leeg', 0.22, 0.22], // Onder deze voorraad wordt een hond moe (in beeld 22%)
  ['ADEM.verlies', 0.115, 0.115], // Snelheid die een hond zonder adem verliest (in beeld 11,5%)
  ['LOOP.whippet.top', 110, 110], // Topsnelheid bereikt na, m
  ['LOOP.whippet.op', 0.001, 0.001], // Nog te winnen per meter tot de top (in beeld 0,1%)
  ['LOOP.whippet.zakt', 0.058, 0.058], // Terugval na de top (in beeld 5,8%)
  ['LOOP.whippet.kop', 1.068, 1.068], // Hoogte van de top, ×
  ['LOOP.punt', 0.00012, 0.00012], // Minder terugval per punt uithouding (in beeld 0,012%)
  ['LOOP.mid', 58, 58], // Terugval: neutraal bij uithouding
  ['VORM.mid', 62, 62], // Snelheidsverloop: neutraal bij
  ['VORM.duur', 0.0013, 0.0013], // Verloop per punt uithouding (in beeld 0,13%)
  ['VORM.top', 0.0013, 0.0013], // Verloop per punt topsnelheid (in beeld 0,13%)
  ['VORM.midden', 0.0019, 0.0019], // Verloop midden, per punt bochten en inzicht (in beeld 0,19%)
  ['VORM.eind', 0.002, 0.002], // Verloop op het eind, per punt haasvast en fel (in beeld 0,2%)
  ['VORMMAAT.dag', 0.12, 0.12], // Hoe zwaar de dagvorm telt, m/s
  ['VORMMAAT.ronde', 0.09, 0.09], // Hoe zwaar de vorm per ronde telt, m/s
  ['HAASAF.whippet', 17.5, 17.5], // Voorsprong van de haas, m
  ['HAASAF.speling', 2.5, 2.5], // Speling in die voorsprong, m

  /* ----- Start ----- */
  ['START.traag', 0.467, 0.467], // Reactietijd bij start 0, s
  ['START.punt', 0.005, 0.005], // Sneller weg per punt start, s
  ['START.spreid', 0.058, 0.058], // Toeval in de reactie, s
  ['START.trek', 0.3, 0.3], // Toeval in het optrekken
  ['START.vroeg.0', 0.13, 0.13], // Te vroeg gestart kost minstens, s
  ['START.vroeg.1', 0.26, 0.26], // Te vroeg gestart kost hooguit, s
  ['START.hok', 0.85, 0.85], // Hoe ver de honden achter in het hok staan, m
  ['START.sprong', 0.72, 0.72], // Extra kracht bij de eerste sprong, whippet (in beeld 72%)
  ['START.vol.0', 6.5, 6.5], // Volle kracht tot, m/s
  ['START.vol.1', 10, 10], // Extra kracht is op bij, m/s
  ['START.rem', 0.986, 0.986], // Algemene rem op de snelheid, whippet, ×
  ['KLEP.duur', 0.36, 0.36], // Klep helemaal open na, s
  ['KLEP.deel', 0.13, 0.13], // Whippets kunnen weg als de klep zo ver open is (in beeld 13%)
  ['LOTJESTART.spreid', 0.5, 0.5], // Toeval in Lotjes start, vergeleken met anderen, ×
  ['LOTJESTART.mis', 0.62, 0.62], // Lotjes misstarts, vergeleken met anderen, ×

  /* ----- Bochten en veld ----- */
  ['KRAP', 0.062, 0.062], // Snelheid die een krappe binnenbocht kost (in beeld 6,2%)
  ['BUITEN', 0.8, 0.8], // Hoe zwaar extra meters buitenom tellen, ×
  ['LIJN.naar', 0.35, 0.35], // Racelijn: zoveel dichter langs de reling, m
  ['LIJN.naarArm', 0.2, 0.2], // Racelijn: hetzelfde in Amsterdam, m
  ['JAAG', 0.0045, 0.0045], // Terugkomen na pech: sneller per meter achterstand (in beeld 0,45%)
  ['JAAGMAX', 0.045, 0.045], // Terugkomen na pech: hooguit (in beeld 4,5%)
  ['JAAGNA', 0.0137, 0.0137], // Achterop: sneller per meter achterstand (in beeld 1,37%)
  ['JAAGNAMAX', 0.07, 0.07], // Achterop: hooguit (in beeld 7%)
  ['WIND', 0.993, 0.993], // Rem door de wind voor iedereen, ×
  ['RUIM.lijn', 1.4, 1.4], // Lotjes afstand tot de reling in de laatste bocht, m
  ['RUIM.uit.0', 0.05, 0.05], // Lotje wordt naar buiten geduwd, vast deel
  ['RUIM.uit.1', 0.09, 0.09], // Lotje wordt naar buiten geduwd, extra in krappe bochten
  ['RUIM.kans', 0.65, 0.65], // Kans dat Lotje uitwaaiert (in beeld 65%)
  ['RUIM.ver', 0.85, 0.85], // Lotje waaiert per keer uit, m
  ['RUIM.max', 2.15, 2.15], // Lotje waaiert uit tot hooguit, m
  ['INZICHT.ver.0', 5, 5], // Hoe ver een hond vooruit kijkt, m
  ['INZICHT.ver.1', 5.5, 5.5], // Extra vooruit kijken bij veel koersinzicht, m
  ['INZICHT.mis', 0.8, 0.8], // Vergissingen bij het kiezen van een lijn
  ['INZICHT.traag', 0.25, 0.25], // Trager beslissen bij weinig inzicht
  ['INZICHT.mid', 62, 62], // Koersinzicht: neutraal bij
  ['INZICHT.gat', 0.0018, 0.0018], // Inhalen: sneller per punt inzicht (in beeld 0,18%)
  ['INZICHT.duur', 1.3, 1.3], // Inhalen: zo lang, s
  ['INZICHT.hak', 0.0006, 0.0006], // Ingesloten: minder verlies per punt inzicht (in beeld 0,06%)
  ['HITBOX.lang', 0.95, 0.95], // Lengte van een hond bij botsen, m
  ['HITBOX.whippet.dun', 0.28, 0.28], // Breedte bij botsen, whippet, m
  ['HITBOX.whippet.stoor', 0.25, 0.25], // Breedte bij storen, whippet, m
  ['HITBOX.whippet.naast', 0.265, 0.265], // Ruimte om ernaast te lopen, whippet, m
  ['HITBOX.whippet.vrij', 0.34, 0.34], // Ruimte om erlangs te gaan, whippet, m
  ['HITBOX.whippet.rail', 0.32, 0.32], // Afstand tot de reling, whippet, m
  ['HITBOX.whippet.stijf', 15, 15], // Stevigheid bij het opzij duwen, whippet

  /* ----- Eindsprint ----- */
  ['SPURT.m', 120, 120], // Eindsprint begint op zijn vroegst op, m
  ['SPURT.laatst', 60, 60], // Eindsprint begint uiterlijk op, m
  ['SPURT.mid', 60, 60], // Haasvast en fel: neutraal bij
  ['SPURT.hart', 0.0013, 0.0013], // Sneller per punt haasvastheid (in beeld 0,13%)
  ['SPURT.fel', 0.0007, 0.0007], // Sneller per punt felheid (in beeld 0,07%)
  ['SPURT.nek', 0.0016, 0.0016], // Zij aan zij: sneller per punt felheid (in beeld 0,16%)
  ['SPURT.laf', 40, 40], // Zij aan zij: neutraal bij felheid
  ['SPURT.kop', 0.75, 0.75], // Zij aan zij telt voor de hond die voor ligt, ×
  ['SPURT.bij', 3, 3], // Zij aan zij is binnen, m
  ['SPURT.taai', 0.014, 0.014], // Minder inzakken per punt haasvastheid (in beeld 1,4%)
  ['SPURT.basis', 1.004, 1.004], // Vaste versnelling in de eindsprint, ×
  ['SPURT.vanaf', 66, 66], // Vechtlust kan vanaf felheid
  ['INZICHT.slot', 0.00275, 0.00275], // Inhalen in de eindsprint: per punt inzicht (in beeld 0,275%)
  ['INZICHT.slotduur', 2.6, 2.6], // Inhalen in de eindsprint: zo lang, s

  /* ----- Momenten ----- */
  ['HAP', 1.02, 1.02], // Na een hap van de haas: eigenschappen in de volgende ren, ×
  ['HAPKANS', 0.08, 0.08], // Kans op een hap van de haas (in beeld 8%)
  ['MOMENT.superstart.v', 1.015, 1.015], // Superstart: snelheid, ×
  ['MOMENT.superstart.duur', 1.6, 1.6], // Superstart: duurt, s
  ['MOMENT.slechtestart.v', 0.985, 0.985], // Slechte start: snelheid, ×
  ['MOMENT.slechtestart.duur', 1.4, 1.4], // Slechte start: duurt, s
  ['MOMENT.tevroeg.v', 0.992, 0.992], // Te vroeg weg: snelheid, ×
  ['MOMENT.tevroeg.duur', 1, 1], // Te vroeg weg: duurt, s
  ['MOMENT.vleugels.v', 1.026, 1.026], // Vleugels: snelheid, ×
  ['MOMENT.vleugels.duur', 2.6, 2.6], // Vleugels: duurt, s
  ['MOMENT.superbocht.v', 1.024, 1.024], // Superbocht: snelheid, ×
  ['MOMENT.superbocht.duur', 3.2, 3.2], // Superbocht: duurt, s
  ['MOMENT.wijdebocht.v', 0.985, 0.985], // Wijde bocht: snelheid, ×
  ['MOMENT.wijdebocht.duur', 1.6, 1.6], // Wijde bocht: duurt, s
  ['MOMENT.eindboost.v', 1.028, 1.028], // Tweede adem: snelheid, ×
  ['MOMENT.eindboost.duur', 9, 9], // Tweede adem: duurt, s
  ['MOMENT.pijpleeg.v', 0.97, 0.97], // Pijp leeg: snelheid, ×
  ['MOMENT.pijpleeg.duur', 9, 9], // Pijp leeg: duurt, s
  ['MOMENT.misstap.v', 0.9, 0.9], // Misstap: snelheid, ×
  ['MOMENT.misstap.duur', 0.7, 0.7], // Misstap: duurt, s
  ['MOMENT.afgeleid.v', 0.962, 0.962], // Afgeleid: snelheid, ×
  ['MOMENT.afgeleid.duur', 1.4, 1.4], // Afgeleid: duurt, s
  ['MOMENT.kramp.v', 0.93, 0.93], // Spierkramp: snelheid, ×
  ['MOMENT.kramp.duur', 9, 9], // Spierkramp: duurt, s
  ['MOMX.superstart', 1, 1], // Superstart: hoe vaak, ×
  ['MOMX.slechtestart', 1, 1], // Slechte start: hoe vaak, ×
  ['MOMX.tevroeg', 1, 1], // Te vroeg weg: hoe vaak, ×
  ['MOMX.vleugels', 1, 1], // Vleugels: hoe vaak, ×
  ['MOMX.superbocht', 1, 1], // Superbocht: hoe vaak, ×
  ['MOMX.wijdebocht', 1, 1], // Wijde bocht: hoe vaak, ×
  ['MOMX.eindboost', 1, 1], // Tweede adem: hoe vaak, ×
  ['MOMX.pijpleeg', 1, 1], // Pijp leeg: hoe vaak, ×
  ['MOMX.misstap', 1, 1], // Misstap: hoe vaak, ×
  ['MOMX.afgeleid', 1, 1], // Afgeleid: hoe vaak, ×
  ['MOMX.kramp', 1, 1], // Spierkramp: hoe vaak, ×

  /* ----- Boost en stap opzij ----- */
  ['CRUISE.nodig', 55, 55], // Nodig voor cruise: uithouding
  ['CRUISE.tot', 0.85, 0.85], // Tot hier kan cruise of Versnelling, daarna Eindboost (in beeld 85%)
  ['CRUISE.laag', 0.0067, 0.0067], // Cruise: lager tempo per 100 m die nog komt (in beeld 0,67%)
  ['CRUISE.lang', 0.6, 0.6], // Cruise: inhouden telt zwaarder op een lange baan, ×
  ['CRUISE.spaar', 0.27, 0.27], // Cruise: zoveel minder inzakken (in beeld 27%)
  ['CRUISE.adem', 0, 0], // Cruise: extra adem gespaard (in beeld 0%)
  ['CRUISE.in', 1, 1], // Cruise gaat in binnen, s
  ['CRUISE.rit', 2.5, 2.5], // Cruise en Versnelling stoppen als je hond zo lang vastzit, s
  ['CRUISE.vooraf', 12, 12], // Net te vroeg voor de Eindboost: zo ver ervoor wacht de hond, m
  ['VERSNEL.nodig', 55, 55], // Nodig voor de Versnelling: uithouding
  ['VERSNEL.v', 2, 2], // Versnelling: zoveel harder, km/u
  ['VERSNEL.in', 0.6, 0.6], // Versnelling gaat in binnen, s
  ['VERSNEL.op', 0.008, 0.008], // Versnelling: extra adem per seconde (in beeld 0,8%)
  ['VERSNEL.traag', 0.7, 0.7], // Versnelling: zoveel ervan haalt een hond die niet snel is (in beeld 70%)
  ['PAST.cruisemis', 0.95, 0.95], // Cruise die niet past werkt zoveel keer zo sterk
  ['PAST.cruisewel', 1.33, 1.33], // Cruise die precies past werkt zoveel keer zo sterk
  ['PAST.boostmis', 0.68, 0.68], // Een Eindboost die niet past werkt zoveel keer zo sterk
  ['PAST.boostwel', 1.5, 1.5], // Een Eindboost die precies past werkt zoveel keer zo sterk
  ['PAST.top', 66, 66], // De Versnelling begint te passen vanaf topsnelheid
  ['PAST.adem', 66, 66], // De Eindboost begint te passen vanaf uithouding
  ['PAST.ruim', 18, 18], // Zoveel punten erboven past de knop helemaal
  ['PAST.weinig', 68, 68], // Cruise past bij een hond met minder uithouding dan
  ['PAST.nat', 0.5, 0.5], // Zo nat is de baan als cruise helemaal past (in beeld 50%)
  ['PAST.glad', 0.4, 0.4], // Versnelling op een natte baan: zoveel minder (in beeld 40%)
  ['BOOST.kracht', 0.18, 0.18], // Eindboost: sneller per eenheid adem over, met 50 m te gaan (in beeld 18%)
  ['BOOST.max', 0.08, 0.08], // Eindboost: hooguit zoveel sneller (in beeld 8%)
  ['BOOST.samen', 0.24, 0.24], // Eindboost bij Samen spelen: adem over (in beeld 24%)
  ['BOOST.nodig', 65, 65], // Nodig voor de Eindboost: uithouding
  ['OPZIJ.nodig', 65, 65], // Nodig voor de stap opzij: koersinzicht
  ['OPZIJ.breed', 0.87, 0.87], // Hoe ver opzij, m
  ['OPZIJ.duur', 2.4, 2.4], // Zo lang, s
  ['OPZIJ.v', 1.02, 1.02], // Snelheid tijdens de stap, ×
  ['OPZIJ.dicht', 5, 5], // Nuttig als er iemand loopt binnen, m
  ['LICHT.breed', 0.5, 0.5], // Kleine stap: breedte, ×
  ['LICHT.deel', 0.5, 0.5], // Kleine stap: effect, ×

  /* ----- Storen en duwen ----- */
  ['STOOR.kans', 0.15, 0.15], // Kans op storen (in beeld 15%)
  ['STOOR.ver', 1.6, 1.6], // Zoekt een slachtoffer binnen, m
  ['STOOR.loert', 2.2, 2.2], // Zo lang probeert hij ernaast te komen, s
  ['STOOR.bek', 0.1, 0.1], // Bek achter de neus van de ander, m
  ['STOOR.half', 0.41, 0.41], // Raak tot halverwege de ander, m
  ['STOOR.zij', 0.5, 0.5], // Raak bij een zijafstand tot, m
  ['DUW.flink', 1.5, 1.5], // Een flinke duw vanaf, m/s
  ['DUW.kracht', 0.012, 0.012], // Kracht telt per punt mee voor, m/s
  ['DUW.tik', 0.3, 0.3], // Een klein duwtje duurt, s
  ['DUW.deel', 0.25, 0.25], // Snelheid die een duwtje kost, ×
  ['DUW.stap', 14, 14], // Stap opzij is een flinke duw bij verschil in kracht

  /* ----- Inlopen, moeheid en vorm ----- */
  ['CONDITIE.vorm', 0.07, 0.07], // Hoe zwaar de vorm telt (in beeld 7%)
  ['CONDITIE.moe', 0.0009, 0.0009], // Eigenschappen omlaag per punt moeheid (in beeld 0,09%)
  ['CONDITIE.zwaar', 1.1, 1.1], // Te zwaar telt, ×
  ['CONDITIE.mager', 1.7, 1.7], // Te mager telt, ×
  ['WARMTE.zomer', 200, 200], // Warmste dag van het jaar, e dag
  ['WARMTE.midden', 0.45, 0.45], // Gemiddelde kou (in beeld 45%)
  ['WARMTE.zwaai', 0.4, 0.4], // Verschil tussen zomer en winter (in beeld 40%)
  ['WARMTE.dag', 0.16, 0.16], // Verschil per dag (in beeld 16%)
  ['WARMTE.nat', 0.22, 0.22], // Kouder als het regent (in beeld 22%)
  ['WARMTE.liep', 0.32, 0.32], // Warmer als hij al gelopen heeft (in beeld 32%)
  ['WARMTE.zwak.0', 78, 78], // Voordeel van inlopen begint onder start
  ['WARMTE.zwak.1', 45, 45], // Voordeel van inlopen is het grootst bij start
  ['WARMTE.geen.traag.0', -0.004, -0.004], // Niet inlopen, altijd: later weg, s
  ['WARMTE.geen.traag.1', 0.066, 0.066], // Niet inlopen, koud weer: extra later weg, s
  ['WARMTE.geen.acc.0', 0, 0], // Niet inlopen, altijd: trager optrekken (in beeld 0%)
  ['WARMTE.geen.acc.1', 0.04, 0.04], // Niet inlopen, koud weer: extra trager optrekken (in beeld 4%)
  ['WARMTE.geen.v.0', 0, 0], // Niet inlopen, altijd: langzamer (in beeld 0%)
  ['WARMTE.geen.v.1', 0.003, 0.003], // Niet inlopen, koud weer: extra langzamer (in beeld 0,3%)
  ['WARMTE.geen.e', 1.055, 1.055], // Niet inlopen: adem bij de start, ×
  ['WARMTE.sprint.traag.0', 0.006, 0.006], // Sprintjes, altijd: sneller weg, s
  ['WARMTE.sprint.traag.1', 0.022, 0.022], // Sprintjes, koud weer: extra sneller weg, s
  ['WARMTE.sprint.traag.2', 0.022, 0.022], // Sprintjes, slechte starter: extra sneller weg, s
  ['WARMTE.sprint.acc.0', 0.003, 0.003], // Sprintjes, altijd: beter optrekken (in beeld 0,3%)
  ['WARMTE.sprint.acc.1', 0.018, 0.018], // Sprintjes, koud weer: extra beter optrekken (in beeld 1,8%)
  ['WARMTE.sprint.acc.2', 0.016, 0.016], // Sprintjes, slechte starter: extra beter optrekken (in beeld 1,6%)
  ['WARMTE.sprint.e', 0.97, 0.97], // Sprintjes: adem bij de start, ×
  ['LOTJEINLOOP.trek', 1.2, 1.2], // Lotje trekt aan de lijn, vergeleken met een hond met haar aard, ×
  ['LOTJEINLOOP.min', 0.1, 0.1], // Lotje trekt elke keer minstens zo lang (boven 0,08 is één keer)
  ['TREK.e', 0.72, 0.72], // Adem bij de start van een hond die zich moe trok, ×
  ['TREK.moe', 6, 6], // Moeheid door trekken aan de lijn
  ['TREK.p', 2.4, 2.4], // Trekken: hoe laat het pas telt
  ['TREK.k', 1.3, 1.3], // Trekken: hoe grillig
  ['TREK.max', 0.56, 0.56], // Trekken: hooguit (in beeld 56%)
  ['TREK.grens.0', 0.08, 0.08], // Trekken: grens zo goed als fris (in beeld 8%)
  ['TREK.grens.1', 0.35, 0.35], // Trekken: grens licht moe (in beeld 35%)
  ['TREK.grens.2', 0.6, 0.6], // Trekken: grens moe (in beeld 60%)
  ['TREK.grens.3', 0.85, 0.85], // Trekken: grens erg moe (in beeld 85%)
  ['UITLOOP.duur', 8, 8], // Uitloopfilmpje duurt, s
  ['UITLOOP.rust', 5, 5], // Vermoeidheid eraf tussen twee rennen
  ['UITLOOP.eind', 9, 9], // Vermoeidheid eraf na de laatste ren
  ['INLOPEN.geen.warm', 0.03, 0.03], // Niet inlopen: kans op een spierblessure als hij nog warm is (in beeld 3%)
  ['INLOPEN.geen.laat', 0, 0], // Niet inlopen: kans op te laat bij het hok (in beeld 0%)
  ['INLOPEN.geen.trek', 0, 0], // Niet inlopen: trekken aan de lijn, ×
  ['INLOPEN.rustig.laat', 0.05, 0.05], // Rustig inlopen: kans op te laat bij het hok (in beeld 5%)
  ['INLOPEN.rustig.trek', 1, 1], // Rustig inlopen: trekken aan de lijn, ×
  ['INLOPEN.sprint.laat', 0.15, 0.15], // Met sprintjes: kans op te laat bij het hok (in beeld 15%)
  ['INLOPEN.sprint.trek', 1.6, 1.6], // Met sprintjes: trekken aan de lijn, ×
  ['INLOPEN.sprint.leeg', 0.2, 0.2], // Met sprintjes: kans op een lege pijp (in beeld 20%)

  /* ----- Blessures ----- */
  ['LOTJEINLOOP.koud', 0.04, 0.04], // Lotje, niet inlopen en koude spieren: kans op een spierblessure (in beeld 4%)
  ['LOTJEINLOOP.warm', 0.025, 0.025], // Lotje, niet inlopen en nog warm: kans op een spierblessure (in beeld 2,5%)
  ['VALKANS', 0.01, 0.01], // Kans op een val door een misstap (in beeld 1%)
  ['VALBLES', 0.5, 0.5], // Kans op een blessure na een val (in beeld 50%)
  ['TEENKANS', 0.01, 0.01], // Kans op een dikke teen door een misstap (in beeld 1%)
  ['SCHEURT', 0.25, 0.25], // Deel van de spierblessures dat een scheuring is (in beeld 25%)
  ['SPIERSD', 0.333333333333, 0.333333333333], // Verschil tussen honden in zwakke spieren
  ['SPIERGRENS', 2.25, 2.25], // Grootste verschil in zwakke spieren
  ['RUST.scheur', 42, 42], // Rust na een spierscheuring, dagen
  ['RUST.verrek.0', 14, 14], // Rust na een verrekking, minstens, dagen
  ['RUST.verrek.1', 21, 21], // Rust na een verrekking, hooguit, dagen
  ['RUST.teen', 14, 14], // Rust na een dikke teen, dagen
  ['INLOPEN.geen.scheur', 0.05, 0.05], // Niet inlopen: kans op een spierblessure (in beeld 5%)
  ['INLOPEN.rustig.scheur', 0.01, 0.01], // Rustig inlopen: kans op een spierblessure (in beeld 1%)
  ['INLOPEN.sprint.scheur', 0.02, 0.02], // Met sprintjes: kans op een spierblessure (in beeld 2%)

  /* ----- Training ----- */
  ['TRAINING.mix.e.start', 0.5, 0.5], // Afwisselend: start uit de kist, ×
  ['TRAINING.mix.e.top', 0.5, 0.5], // Afwisselend: topsnelheid, ×
  ['TRAINING.mix.e.duur', 0.5, 0.5], // Afwisselend: uithouding, ×
  ['TRAINING.mix.e.bocht', 0.5, 0.5], // Afwisselend: bochten, ×
  ['TRAINING.mix.e.inzicht', 0.5, 0.5], // Afwisselend: koersinzicht, ×
  ['TRAINING.mix.e.hart', 0.3, 0.3], // Afwisselend: haasvastheid, ×
  ['TRAINING.mix.e.fel', 0.3, 0.3], // Afwisselend: felheid, ×
  ['TRAINING.mix.e.sterk', 0.5, 0.5], // Afwisselend: kracht, ×
  ['TRAINING.mix.moe', 9, 9], // Afwisselend: moeheid
  ['TRAINING.mix.eet', 2, 2], // Afwisselend: honger
  ['TRAINING.fiets.e.duur', 1.65, 1.65], // Fietsen met de hond: uithouding, ×
  ['TRAINING.fiets.e.hart', 0.15, 0.15], // Fietsen met de hond: haasvastheid, ×
  ['TRAINING.fiets.moe', 13, 13], // Fietsen met de hond: moeheid
  ['TRAINING.fiets.eet', 2.7, 2.7], // Fietsen met de hond: honger
  ['TRAINING.fiets.w', 5, 5], // Fietsen met de hond: zelf meespelen vanaf, maanden
  ['TRAINING.bal.e.start', 1.65, 1.65], // Tennisbal in de Drunense Duinen: start uit de kist, ×
  ['TRAINING.bal.e.top', 0.75, 0.75], // Tennisbal in de Drunense Duinen: topsnelheid, ×
  ['TRAINING.bal.e.sterk', 0.3, 0.3], // Tennisbal in de Drunense Duinen: kracht, ×
  ['TRAINING.bal.moe', 15, 15], // Tennisbal in de Drunense Duinen: moeheid
  ['TRAINING.bal.eet', 2.5, 2.5], // Tennisbal in de Drunense Duinen: honger
  ['TRAINING.bal.w', 5, 5], // Tennisbal in de Drunense Duinen: zelf meespelen vanaf, maanden
  ['TRAINING.sok.e.hart', 1.4, 1.4], // Trekken aan een sok: haasvastheid, ×
  ['TRAINING.sok.e.fel', 1.4, 1.4], // Trekken aan een sok: felheid, ×
  ['TRAINING.sok.e.sterk', 1.4, 1.4], // Trekken aan een sok: kracht, ×
  ['TRAINING.sok.moe', 7, 7], // Trekken aan een sok: moeheid
  ['TRAINING.sok.eet', 1.7, 1.7], // Trekken aan een sok: honger
  ['TRAINING.sok.w', 5, 5], // Trekken aan een sok: zelf meespelen vanaf, maanden
  ['TRAINING.bocht.e.bocht', 1.6, 1.6], // Bochten lopen: bochten, ×
  ['TRAINING.bocht.e.inzicht', 0.3, 0.3], // Bochten lopen: koersinzicht, ×
  ['TRAINING.bocht.e.top', 0.3, 0.3], // Bochten lopen: topsnelheid, ×
  ['TRAINING.bocht.moe', 11, 11], // Bochten lopen: moeheid
  ['TRAINING.bocht.eet', 2, 2], // Bochten lopen: honger
  ['TRAINING.bocht.w', 8, 8], // Bochten lopen: zelf meespelen vanaf, maanden
  ['TRAINING.samen.e.inzicht', 1.5, 1.5], // Koersen in de groep: koersinzicht, ×
  ['TRAINING.samen.e.bocht', 0.3, 0.3], // Koersen in de groep: bochten, ×
  ['TRAINING.samen.e.start', 0.2, 0.2], // Koersen in de groep: start uit de kist, ×
  ['TRAINING.samen.moe', 11, 11], // Koersen in de groep: moeheid
  ['TRAINING.samen.eet', 2.2, 2.2], // Koersen in de groep: honger
  ['TRAINING.samen.w', 12, 12], // Koersen in de groep: zelf meespelen vanaf, maanden
  ['TRAINING.rust.moe', -45, -45], // Rust en massage: moeheid
  ['TRAINING.rust.eet', 1, 1], // Rust en massage: honger

  /* ----- Voer ----- */
  ['VOEDING.brok.a', 1, 1], // Gewone brok: al het andere leren, ×
  ['VOEDING.brok.kcal', 2, 2], // Gewone brok: voedingswaarde
  ['VOEDING.vlees.geld', 5, 5], // Vers vlees en pens: kosten, gulden
  ['VOEDING.vlees.e.start', 1.35, 1.35], // Vers vlees en pens: start uit de kist, ×
  ['VOEDING.vlees.e.top', 1.35, 1.35], // Vers vlees en pens: topsnelheid, ×
  ['VOEDING.vlees.e.fel', 1.15, 1.15], // Vers vlees en pens: felheid, ×
  ['VOEDING.vlees.e.sterk', 1.35, 1.35], // Vers vlees en pens: kracht, ×
  ['VOEDING.vlees.a', 0.92, 0.92], // Vers vlees en pens: al het andere leren, ×
  ['VOEDING.vlees.kcal', 2.2, 2.2], // Vers vlees en pens: voedingswaarde
  ['VOEDING.pasta.e.duur', 1.45, 1.45], // Extra rijst en pasta: uithouding, ×
  ['VOEDING.pasta.a', 0.95, 0.95], // Extra rijst en pasta: al het andere leren, ×
  ['VOEDING.pasta.kcal', 3.7, 3.7], // Extra rijst en pasta: voedingswaarde
  ['VOEDING.soep.a', 0.85, 0.85], // Kippenbouillon met ei: al het andere leren, ×
  ['VOEDING.soep.kcal', 2, 2], // Kippenbouillon met ei: voedingswaarde
  ['VOEDING.soep.moe', -7, -7], // Kippenbouillon met ei: moeheid
  ['VOEDING.soep.vorm', 3, 3], // Kippenbouillon met ei: vorm
  ['VOEDING.klein.a', 0.75, 0.75], // Kleine portie: al het andere leren, ×
  ['VOEDING.klein.kcal', 0.4, 0.4], // Kleine portie: voedingswaarde

  /* ----- Groei en leeftijd ----- */
  ['RUSTVORM.af', 8, 8], // Vorm die twee weken rust kost
  ['RUSTVORM.min', 50, 50], // Rust kost geen vorm meer onder
  ['LEER.tempo', 0.085, 0.085], // Leertempo (in beeld 8,5%)
  ['LEER.jong', 0.7, 0.7], // Leertempo tot 15 maanden, ×
  ['LEER.herstel', 26, 26], // Herstel van moeheid per twee weken
  ['LEER.moeVan', 55, 55], // Moe leert slechter vanaf
  ['LEER.moeLeert', 0.4, 0.4], // Moe leert zo veel, ×
  ['LEER.spel', 0.9, 0.9], // Extra leren door zelf te spelen (in beeld 90%)
  ['LEER.heuvel', 0.2, 0.2], // Extra leren van bal op de heuvel (in beeld 20%)
  ['LEER.overVan', 70, 70], // Overtraind vanaf moeheid
  ['LEER.over', 0.3, 0.3], // Kans op een blessure bij overtraining (in beeld 30%)
  ['LEER.overDagen', 21, 21], // Rust na overtraining, dagen
  ['LEER.kg', 0.0095, 0.0095], // Aankomen per punt voer (in beeld 0,95%)
  ['EXTRA.max', 2, 2], // Extra oefeningen bij een training
  ['EXTRA.deel', 0.5, 0.5], // Een extra oefening levert op, ×
  ['EXTRA.moe', 0.35, 0.35], // Een extra oefening maakt moe, ×
  ['ZATERDAG.voor', 8, 8], // Clubzaterdag valt voor de wedstrijd, dagen
  ['ZATERDAG.max', 2, 2], // Oefeningen per hond op een clubzaterdag
  ['ZATERDAG.haas', 10, 10], // Achter de haas maakt moe
  ['ZATERDAG.start', 4, 4], // Starthok oefenen maakt moe
  ['ZATERDAG.proef', 8, 8], // Proefren maakt moe
  ['ZATERDAG.jeugd', 3, 3], // Jeugdloopje maakt moe
  ['ZATERDAG.jeugdVer', 200, 200], // Lengte van het jeugdloopje, m
  ['ZATERDAG.licht', 4, 4], // Lichte training vlak voor een wedstrijd maakt moe
  ['ZATERDAG.maten', 3, 3], // Clubgenoten in de proefren, hooguit
  ['ZATERDAG.lichtDeel', 0.5, 0.5], // Een lichte training levert op, ×
  ['ZATERDAG.club', 0.4, 0.4], // Score als de club het doet (in beeld 40%)
  ['ZATERDAG.vorm', 8, 8], // Vorm die een goede clubzaterdag geeft
  ['ZATERDAG.kans', 0.4, 0.4], // Kans op een voorval op zaterdag (in beeld 40%)
  ['BIJZ.roem', 8, 8], // Bijzondere dag: aanzien voor de winnaar
  ['BIJZ.tweede', 4, 4], // Bijzondere dag: aanzien voor de tweede plaats
  ['BIJZ.mee', 1, 1], // Bijzondere dag: aanzien voor meedoen
  ['BIJZ.vorm', 8, 8], // Bijzondere dag: vorm erbij
  ['BIJZ.samen', 0.04, 0.04], // Bijzondere dag: beter in groepsgedrag (in beeld 4%)
  ['BIJZ.moe', 5, 5], // Bijzondere dag maakt moe
  ['BIJZ.tussen', 9, 9], // Lampenavond: moeheid erbij per ronde
  ['BIJZ.mee2', 2, 2], // Lampenavond: eigen honden, hooguit
  ['BIJZ.zwaar', 0.12, 0.12], // Landenren: zo veel sneller zijn de Belgen, s
  ['BIJZ.licht', 0.15, 0.15], // Lampenavond: zo veel langzamer zijn de anderen, s
  ['BIJZ.jongVan', 15, 15], // Dag voor jonge honden vanaf, maanden
  ['BIJZ.jongTot', 24, 24], // Dag voor jonge honden tot en met, maanden
  ['BIJZ.jongVer', 250, 250], // Dag voor jonge honden: lengte van een loopje, m
  ['BIJZ.straf', 1.5, 1.5], // Bijzondere dag: tijd erbij na storen of vallen, s
  ['BIJZ.roep', 85, 85], // Dag voor jonge honden: roepen kan in de laatste, m
  ['BIJZ.lok', 1.7, 1.7], // Dag voor jonge honden: roepen met het lievelingsding, ×
  ['BIJZ.lokMis', 0.45, 0.45], // Dag voor jonge honden: roepen met het verkeerde, ×
  ['BIJZLEER.hart', 0.05, 0.05], // Bijzondere dag: haasvastheid (in beeld 5%)
  ['BIJZLEER.inzicht', 0.05, 0.05], // Bijzondere dag: koersinzicht (in beeld 5%)
  ['BIJZLEER.duur', 0.04, 0.04], // Bijzondere dag: uithouding (in beeld 4%)
  ['BIJZLEER.start', 0.04, 0.04], // Bijzondere dag: start (in beeld 4%)
  ['BIJZLEER.bocht', 0.04, 0.04], // Bijzondere dag: bochtenwerk (in beeld 4%)
  ['BIJZLEER.top', 0.02, 0.02], // Bijzondere dag: topsnelheid (in beeld 2%)
  ['BOKAAL.vanaf', 150, 150], // Eigen wedstrijd: kan vanaf zoveel in kas, gulden
  ['BOKAAL.tin', 60, 60], // Bokaal van tin, gulden
  ['BOKAAL.koper', 110, 110], // Bokaal van koper, gulden
  ['BOKAAL.zilver', 240, 240], // Bokaal van zilver, gulden
  ['BOKAAL.goud', 480, 480], // Bokaal, verguld, gulden
  ['BOKAAL.massief', 4500, 4500], // Bokaal van massief goud, gulden
  ['BOKAAL.amfoor', 20, 20], // Bokaal: een vaas met oren kost extra, gulden
  ['BOKAAL.terrine', 40, 40], // Bokaal: een soepterrine kost extra, gulden
  ['BOKAAL.beeld', 90, 90], // Bokaal: een beeldje kost extra, gulden
  ['BOKAAL.plaatje', 15, 15], // Bokaal: een plaatje erbij, gulden
  ['BOKAAL.huur', 60, 60], // Eigen wedstrijd: huur van een baan, gulden
  ['BOKAAL.ver', 90, 90], // Eigen wedstrijd: huur van Beringen, gulden
  ['BOKAAL.snert', 45, 45], // Eigen wedstrijd: snert voor iedereen, gulden
  ['BOKAAL.fanfare', 120, 120], // Eigen wedstrijd: de fanfare, gulden
  ['BOKAAL.lampen', 80, 80], // Eigen wedstrijd: lampen langs de baan, gulden
  ['BOKAAL.a', 100, 100], // Gasten: prijzengeld voor een gewone A-hond, gulden
  ['BOKAAL.b', 30, 30], // Gasten: erbij per punt boven de 60, gulden
  ['BOKAAL.c', 2.2, 2.2], // Gasten: extra voor de top, gulden
  ['BOKAAL.perB', 10, 10], // Gasten: per punt boven de 52, in klasse B en C, gulden
  ['BOKAAL.top', 2500, 2500], // Gasten: de bekendste hond, gulden
  ['BOKAAL.ster', 0.12, 0.12], // Gasten: korting per ster (in beeld 12%)
  ['BOKAAL.basis', 5.5, 5.5], // Cijfer van de reling: begin
  ['BOKAAL.veld', 1.2, 1.2], // Cijfer: voor sterke honden, hooguit
  ['BOKAAL.spanning', 1.1, 1.1], // Cijfer: voor een spannende finish, hooguit
  ['BOKAAL.saai', 0.4, 0.4], // Cijfer: eraf voor een saaie ren
  ['BOKAAL.leeg', 0.35, 0.35], // Cijfer: eraf per leeg hok
  ['BOKAAL.nat', 0.5, 0.5], // Cijfer: eraf voor regen
  ['BOKAAL.warm', 0.2, 0.2], // Cijfer: voor de snert
  ['BOKAAL.muziek', 0.2, 0.2], // Cijfer: voor de fanfare
  ['BOKAAL.licht', 0.3, 0.3], // Cijfer: voor de lampen
  ['BOKAAL.weer', 0.3, 0.3], // Cijfer: eraf als je zelf blijft winnen
  ['BOKAAL.bekend', 7, 7], // Een ster vanaf dit cijfer
  ['BOKAAL.roem', 1, 1], // Eigen wedstrijd: aanzien
  ['GLANS.tin', 0, 0], // Cijfer: voor een bokaal van tin
  ['GLANS.koper', 0.15, 0.15], // Cijfer: voor een bokaal van koper
  ['GLANS.zilver', 0.3, 0.3], // Cijfer: voor een bokaal van zilver
  ['GLANS.goud', 0.45, 0.45], // Cijfer: voor een vergulde bokaal
  ['GLANS.massief', 0.7, 0.7], // Cijfer: voor een bokaal van massief goud
  ['OEFENING.haas.w', 12, 12], // Achter de haas kan vanaf, maanden
  ['OEFENING.start.w', 12, 12], // Starthok oefenen kan vanaf, maanden
  ['OEFENING.proef.w', 15, 15], // Proefren kan vanaf, maanden
  ['OEFENING.jeugd.w', 10, 10], // Jeugdloopje kan vanaf, maanden
  ['OEFENING.jeugd.tot', 15, 15], // Jeugdloopje kan tot, maanden
  ['OEFENING.haas.e.hart', 0.06, 0.06], // Achter de haas: haasvastheid (in beeld 6%)
  ['OEFENING.haas.e.top', 0.03, 0.03], // Achter de haas: topsnelheid (in beeld 3%)
  ['OEFENING.haas.e.bocht', 0.03, 0.03], // Achter de haas: bochten (in beeld 3%)
  ['OEFENING.haas.e.inzicht', 0.02, 0.02], // Achter de haas: koersinzicht (in beeld 2%)
  ['OEFENING.start.e.start', 0.09, 0.09], // Starthok oefenen: start (in beeld 9%)
  ['OEFENING.start.e.sterk', 0.03, 0.03], // Starthok oefenen: kracht (in beeld 3%)
  ['OEFENING.start.e.fel', 0.02, 0.02], // Starthok oefenen: felheid (in beeld 2%)
  ['OEFENING.proef.e.inzicht', 0.06, 0.06], // Proefren: koersinzicht (in beeld 6%)
  ['OEFENING.proef.e.duur', 0.05, 0.05], // Proefren: uithouding (in beeld 5%)
  ['OEFENING.proef.e.bocht', 0.03, 0.03], // Proefren: bochten (in beeld 3%)
  ['OEFENING.jeugd.e.hart', 0.04, 0.04], // Jeugdloopje: haasvastheid (in beeld 4%)
  ['OEFENING.jeugd.e.inzicht', 0.02, 0.02], // Jeugdloopje: koersinzicht (in beeld 2%)
  ['RIJP.0.0', 4, 4], // Pup vanaf, maanden
  ['RIJP.0.1', 0.5, 0.5], // Pup kan al (in beeld 50%)
  ['RIJP.1.0', 15, 15], // Jonge hond vanaf, maanden
  ['RIJP.1.1', 0.83, 0.83], // Jonge hond kan al (in beeld 83%)
  ['RIJP.2.0', 24, 24], // Volwassen vanaf, maanden
  ['RIJP.2.1', 0.9, 0.9], // Volwassen hond kan zonder training (in beeld 90%)
  ['LOTJE87.van', 27, 27], // Lotjes eerste jaar: inzicht, bochten en uithouding het laagst tot, maanden
  ['LOTJE87.tot', 30, 30], // Lotjes eerste jaar: niveau van de zomer vanaf, maanden
  ['LOTJE87.eind', 36, 36], // Lotjes tweede jaar begint bij, maanden
  ['LOTJE87.begin', 0.04, 0.04], // Lotjes eerste jaar: inzicht, bochten en uithouding lager in het begin (in beeld 4%)
  ['LOTJE87.zomer', 0.03, 0.03], // Lotjes eerste jaar: inzicht, bochten en uithouding lager in de zomer (in beeld 3%)
  ['LOTJE87.vol', 0, 0], // Lotjes eerste twee jaar: deel van die verlaging dat voor haar andere cijfers geldt (in beeld 0%)
  ['LOTJE88.eind', 48, 48], // Lotjes tweede jaar: op volle kracht vanaf, maanden
  ['LOTJE88.af', 0.03, 0.03], // Lotjes tweede jaar: inzicht, bochten en uithouding lager (in beeld 3%)
  ['LOTJE91.van', 71, 71], // Lotjes laatste jaar: minder vanaf, maanden
  ['LOTJE91.tot', 75.3, 75.3], // Lotjes laatste jaar: volledig minder vanaf, maanden
  ['LOTJE91.af', 0.1, 0.1], // Lotjes laatste jaar: eigenschappen lager (in beeld 10%)
  ['LAAT.start', 0.3, 0.3], // Lotjes groei: hoe zwaar bij de start, ×
  ['LAAT.bocht', 1, 1], // Lotjes groei: hoe zwaar bij de bochten, ×
  ['LAAT.inzicht', 1.5, 1.5], // Lotjes groei: hoe zwaar bij koersinzicht, ×
  ['NEST.deel', 0.01, 0.01], // Minder na een nest (in beeld 1%)
  ['NEST.max', 0.3, 0.3], // Minder na nesten, hooguit (in beeld 30%)
  ['LOTJEGROEI.0.0', 27.5, 27.5], // Lotjes groei, punt 1: leeftijd, maanden
  ['LOTJEGROEI.0.1', -0.004, -0.004], // Lotjes groei, punt 1: alle eigenschappen lager (in beeld −0,4%)
  ['LOTJEGROEI.0.2', 0.02, 0.02], // Lotjes groei, punt 1: bochten en inzicht lager (in beeld 2%)
  ['LOTJEGROEI.1.0', 39.5, 39.5], // Lotjes groei, punt 2: leeftijd, maanden
  ['LOTJEGROEI.1.1', -0.003, -0.003], // Lotjes groei, punt 2: alle eigenschappen lager (in beeld −0,3%)
  ['LOTJEGROEI.1.2', 0.01, 0.01], // Lotjes groei, punt 2: bochten en inzicht lager (in beeld 1%)
  ['LOTJEGROEI.2.0', 51.5, 51.5], // Lotjes groei, punt 3: leeftijd, maanden
  ['LOTJEGROEI.2.1', -0.002, -0.002], // Lotjes groei, punt 3: alle eigenschappen lager (in beeld −0,2%)
  ['LOTJEGROEI.2.2', 0.002, 0.002], // Lotjes groei, punt 3: bochten en inzicht lager (in beeld 0,2%)
  ['LOTJEGROEI.3.0', 63.5, 63.5], // Lotjes groei, punt 4: leeftijd, maanden
  ['LOTJEGROEI.3.1', -0.001, -0.001], // Lotjes groei, punt 4: alle eigenschappen lager (in beeld −0,1%)
  ['LOTJEGROEI.3.2', 0, 0], // Lotjes groei, punt 4: bochten en inzicht lager (in beeld 0%)
  ['TOPJAREN.start.0', 22, 22], // Start uit de kist: beste jaren vanaf, maanden
  ['TOPJAREN.start.1', 54, 54], // Start uit de kist: beste jaren tot, maanden
  ['TOPJAREN.start.2', 0.0046, 0.0046], // Start uit de kist: daarna minder per maand (in beeld 0,46%)
  ['TOPJAREN.top.0', 23, 23], // Topsnelheid: beste jaren vanaf, maanden
  ['TOPJAREN.top.1', 56, 56], // Topsnelheid: beste jaren tot, maanden
  ['TOPJAREN.top.2', 0.0044, 0.0044], // Topsnelheid: daarna minder per maand (in beeld 0,44%)
  ['TOPJAREN.duur.0', 31, 31], // Uithouding: beste jaren vanaf, maanden
  ['TOPJAREN.duur.1', 66, 66], // Uithouding: beste jaren tot, maanden
  ['TOPJAREN.duur.2', 0.0036, 0.0036], // Uithouding: daarna minder per maand (in beeld 0,36%)
  ['TOPJAREN.bocht.0', 26, 26], // Bochten: beste jaren vanaf, maanden
  ['TOPJAREN.bocht.1', 62, 62], // Bochten: beste jaren tot, maanden
  ['TOPJAREN.bocht.2', 0.0034, 0.0034], // Bochten: daarna minder per maand (in beeld 0,34%)
  ['TOPJAREN.inzicht.0', 20, 20], // Koersinzicht: beste jaren vanaf, maanden
  ['TOPJAREN.inzicht.1', 200, 200], // Koersinzicht: beste jaren tot, maanden
  ['TOPJAREN.inzicht.2', 0, 0], // Koersinzicht: daarna minder per maand (in beeld 0%)
  ['TOPJAREN.hart.0', 18, 18], // Haasvastheid: beste jaren vanaf, maanden
  ['TOPJAREN.hart.1', 70, 70], // Haasvastheid: beste jaren tot, maanden
  ['TOPJAREN.hart.2', 0.002, 0.002], // Haasvastheid: daarna minder per maand (in beeld 0,2%)
  ['TOPJAREN.fel.0', 18, 18], // Felheid: beste jaren vanaf, maanden
  ['TOPJAREN.fel.1', 60, 60], // Felheid: beste jaren tot, maanden
  ['TOPJAREN.fel.2', 0.003, 0.003], // Felheid: daarna minder per maand (in beeld 0,3%)
  ['TOPJAREN.sterk.0', 26, 26], // Kracht: beste jaren vanaf, maanden
  ['TOPJAREN.sterk.1', 66, 66], // Kracht: beste jaren tot, maanden
  ['TOPJAREN.sterk.2', 0.003, 0.003], // Kracht: daarna minder per maand (in beeld 0,3%)

  /* ----- Fokken ----- */
  ['ERF.ruis', 3.2, 3.2], // Toeval bij het erven
  ['ERF.perk', 0.36, 0.36], // Kans dat een buff erft (in beeld 36%)
  ['ERF.maat', 0.75, 0.75], // Schofthoogte erft (in beeld 75%)
  ['SPREID', 1.25, 1.25], // Verschil in schofthoogte binnen een nest, cm
  ['GEWICHT.teef', 11.28, 11.28], // Ideaal gewicht van een gewone teef, kg
  ['GEWICHT.reu', 13.25, 13.25], // Ideaal gewicht van een gewone reu, kg
  ['GEWICHT.cm', 48.2, 48.2], // Ideaal gewicht: bij deze schofthoogte, cm
  ['GEWICHT.macht', 2.7, 2.7], // Ideaal gewicht: hoe zwaar de schofthoogte telt
  ['GEWICHT.bouw', 0.1, 0.1], // Ideaal gewicht: verschil tussen fijn en stevig gebouwd (in beeld 10%)
  ['GEWICHT.min', 10, 10], // Ideaal gewicht: lichtste whippet, kg
  ['GEWICHT.max', 17, 17], // Ideaal gewicht: zwaarste whippet, kg
  ['KRACHTLIJF.bouw', 12, 12], // Kracht erbij als een hond heel stevig gebouwd is
  ['KRACHTLIJF.cm', 3, 3], // Kracht erbij per cm schofthoogte
  ['KRACHTLIJF.eigen', 0.5, 0.5], // Kracht: zo veel blijft toeval (in beeld 50%)
  ['KRACHTLIJF.talent', 13, 13], // Kracht: vanaf dit verschil is het een talent
  ['KRACHTLIJF.erft', 0.7, 0.7], // Kracht: zo veel geven de ouders door (in beeld 70%)
  ['GROOTTE.top', 1.5, 1.5], // Grootte: gunstigst, zo veel cm boven het midden
  ['GROOTTE.krom', 0.7, 0.7], // Grootte: hoe zwaar het telt, ×
  ['GROOTTE.deel.start', 1.1, 1.1], // Grootte: deel voor start, ×
  ['GROOTTE.deel.top', 1.6, 1.6], // Grootte: deel voor topsnelheid, ×
  ['GROOTTE.deel.duur', 1.3, 1.3], // Grootte: deel voor uithouding, ×
  ['GROOTTE.deel.bocht', 0.3, 0.3], // Grootte: deel voor bochten, ×
  ['GROOTTE.deel.fel', 0.5, 0.5], // Grootte: deel voor felheid, ×
  ['GROOTTE.klasse.A', 1.5, 1.5], // Grootte: klasse A
  ['GROOTTE.klasse.B', 0, 0], // Grootte: klasse B
  ['GROOTTE.klasse.C', -1.5, -1.5], // Grootte: klasse C
  ['GROOTTE.los', 1.5, 1.5], // Grootte: ruimte voor uitzonderingen
  ['UITGROEI.eind', 20.5, 20.5], // Groei: volgroeid met, maanden
  ['UITGROEI.sekse', 1.5, 1.5], // Groei: verschil reu en teef, maanden
  ['UITGROEI.cm', 1, 1], // Groei: later klaar per cm, maanden
  ['UITGROEI.kg', 0.1, 0.1], // Groei: gewicht dat nog komt (in beeld 10%)
  ['UITGROEI.hoog', 0.006, 0.006], // Groei: hoogte die nog komt, per maand (in beeld 0,6%)
  ['UITGROEI.rijp', 0.5, 0.5], // Groei: op volle kracht, later per cm, maanden
  ['SUPER.pup', 0.08, 0.08], // Kans op superaanleg bij een pup (in beeld 8%)
  ['SUPER.koop', 0.1, 0.1], // Kans op superaanleg bij een hond te koop (in beeld 10%)
  ['SUPER.aanleg.0', 96, 96], // Superaanleg: minstens
  ['SUPER.aanleg.1', 99, 99], // Superaanleg: hooguit
  ['SUPER.grens', 94, 94], // Telt als superaanleg vanaf
  ['AARD.uit', 0.26, 0.26], // Kans op een uitgesproken pup (in beeld 26%)
  ['AARD.laat', 0.22, 0.22], // Kans op een laatbloeier (in beeld 22%)
  ['AARD.erf', 0.32, 0.32], // Kans op een laatbloeier als een ouder het was (in beeld 32%)
  ['AARD.op.0', 13, 13], // Uitgesproken: sterke kant, minstens
  ['AARD.op.1', 21, 21], // Uitgesproken: sterke kant, hooguit
  ['AARD.neer.0', 15, 15], // Uitgesproken: zwakke kant, minstens
  ['AARD.neer.1', 27, 27], // Uitgesproken: zwakke kant, hooguit
  ['AARD.hoog', 93, 93], // Uitgesproken: hoogste aanleg
  ['AARD.laag', 14, 14], // Uitgesproken: laagste aanleg
  ['AARD.later.0', 11, 11], // Laatbloeier is later klaar, minstens, maanden
  ['AARD.later.1', 18, 18], // Laatbloeier is later klaar, hooguit, maanden
  ['AARD.meer.0', 5, 5], // Laatbloeier krijgt extra aanleg, minstens
  ['AARD.meer.1', 9, 9], // Laatbloeier krijgt extra aanleg, hooguit
  ['AARD.jong', 0.19, 0.19], // Laatbloeier is jong minder (in beeld 19%)
  ['AARD.zie', 0.75, 0.75], // Kans dat je een laatbloeier vermoedt (in beeld 75%)
  ['AARD.loos', 0.06, 0.06], // Kans op een vals vermoeden (in beeld 6%)
  ['UITSCHIETER.kans', 0.1, 0.1], // Kans op een pup met één uitblinker (in beeld 10%)
  ['UITSCHIETER.op.0', 86, 86], // Uitblinker: sterkste kant, minstens
  ['UITSCHIETER.op.1', 94, 94], // Uitblinker: sterkste kant, hooguit
  ['UITSCHIETER.neer.0', 30, 30], // Uitblinker: zwakste kant, minstens
  ['UITSCHIETER.neer.1', 42, 42], // Uitblinker: zwakste kant, hooguit
  ['UITSCHIETER.traag.0', 41, 41], // Uitblinker met trage start, minstens
  ['UITSCHIETER.traag.1', 50, 50], // Uitblinker met trage start, hooguit
  ['UITSCHIETER.erft.0', 80, 80], // Uitblinker erft als de sterkste kant minstens is
  ['UITSCHIETER.erft.1', 50, 50], // Uitblinker erft als de zwakste kant hooguit is
  ['KRACHTLIJN.koop', 0.14, 0.14], // Krachtlijn: kans bij een hond te koop (in beeld 14%)
  ['KRACHTLIJN.kans.A', 0.25, 0.25], // Krachtlijn: kans bij een tegenstander in A (in beeld 25%)
  ['KRACHTLIJN.kans.B', 0.14, 0.14], // Krachtlijn: kans bij een tegenstander in B (in beeld 14%)
  ['KRACHTLIJN.kans.C', 0.04, 0.04], // Krachtlijn: kans bij een tegenstander in C (in beeld 4%)
  ['KRACHTLIJN.kans.V', 0.14, 0.14], // Krachtlijn: kans in de vrije klasse (in beeld 14%)
  ['KRACHTLIJN.bouw', 0.35, 0.35], // Krachtlijn: zo veel gespierder, ×
  ['KRACHTLIJN.hint', 0.45, 0.45], // Krachtlijn: kans op een goede hint (in beeld 45%)
  ['KRACHTLIJN.vals', 0.04, 0.04], // Krachtlijn: kans op een valse hint (in beeld 4%)
  ['KRACHTLIJN.een.start', 2.5, 2.5], // Krachtlijn, van één ouder: start erbij
  ['KRACHTLIJN.een.sterk', 6, 6], // Krachtlijn, van één ouder: kracht erbij
  ['KRACHTLIJN.een.top', 0.3, 0.3], // Krachtlijn, van één ouder: topsnelheid erbij
  ['KRACHTLIJN.twee.start', 4, 4], // Krachtlijn, van beide ouders: start erbij
  ['KRACHTLIJN.twee.sterk', 14, 14], // Krachtlijn, van beide ouders: kracht erbij
  ['KRACHTLIJN.twee.duur', -14, -14], // Krachtlijn, van beide ouders: uithouding erbij
  ['KRACHTLIJN.twee.bocht', -4, -4], // Krachtlijn, van beide ouders: bochten erbij
  ['KRACHTLIJN.ruim', 20, 20], // Krachtlijn: telt vol tot zo veel punten onder 97
  ['KRACHTLIJN.kg', 1.18, 1.18], // Krachtlijn, van beide ouders: zwaarder, ×
  ['KRACHTLIJN.scheur', 2.5, 2.5], // Krachtlijn, van beide ouders: spierblessures, ×
  ['KRACHTLIJN.kramp', 0.4, 0.4], // Krachtlijn, van beide ouders: kans op kramp in een ren (in beeld 40%)
  ['NESTGELUK.ruis', 3.6, 3.6], // Verschil tussen pups uit één nest
  ['NESTGELUK.terug', 0.25, 0.25], // Pups vallen terug naar de gewone whippet (in beeld 25%)
  ['NESTGELUK.midden', 66, 66], // Aanleg van een gewone whippet
  ['NESTGELUK.kans', 0.012, 0.012], // Kans op een klapper bij gewone ouders, per pup (in beeld 1,2%)
  ['NESTGELUK.van', 80, 80], // Aanleg van een klapper, minstens
  ['NESTGELUK.tot', 87, 87], // Aanleg van een klapper, hooguit
  ['NESTGELUK.tophond', 80, 80], // Telt als tophond vanaf
  ['GEHEIM.pup', 0.04, 0.04], // Kans op een verborgen supertalent (in beeld 4%)
  ['GEHEIM.erft', 0.25, 0.25], // Kans dat een verborgen supertalent erft (in beeld 25%)
  ['GEHEIM.hint', 0.5, 0.5], // Kans op een goede hint in het nest (in beeld 50%)
  ['GEHEIM.vals', 0.02, 0.02], // Kans op een valse hint in het nest (in beeld 2%)
  ['GEHEIM.praat', 0.16, 0.16], // Kans op praatjes op het erf, per week (in beeld 16%)
  ['GEHEIM.loos', 0.0015, 0.0015], // Kans op loze praatjes, per week (in beeld 0,15%)
  ['GEHEIM.week', 0.005, 0.005], // Kans dat het thuis uitkomt, per week (in beeld 0,5%)
  ['GEHEIM.ronde.0', 0.08, 0.08], // Komt uit in een serie (in beeld 8%)
  ['GEHEIM.ronde.1', 0.12, 0.12], // Komt uit in een herkansing (in beeld 12%)
  ['GEHEIM.ronde.2', 0.2, 0.2], // Komt uit in een halve finale (in beeld 20%)
  ['GEHEIM.ronde.3', 0.4, 0.4], // Komt uit in een finale (in beeld 40%)
  ['GEHEIM.dagen', 4, 4], // Komt zeker uit na zo veel wedstrijddagen
  ['GEHEIM.v', 1.045, 1.045], // Snelheid als het talent uitkomt, ×
  ['GEHEIM.duur', 2.6, 2.6], // Dat duurt, s
  ['HOOG.teef.0', 45, 45], // Kleinste teef, cm
  ['HOOG.teef.1', 52, 52], // Grootste teef, cm
  ['HOOG.reu.0', 46, 46], // Kleinste reu, cm
  ['HOOG.reu.1', 53, 53], // Grootste reu, cm
  ['MIDDEN.teef', 48.5, 48.5], // Gewone teef, cm
  ['MIDDEN.reu', 49.5, 49.5], // Gewone reu, cm
  ['LOOPS', 21, 21], // Loops duurt, dagen
  ['NALOOPS', 21, 21], // Na de loopsheid minder in vorm, dagen
  ['NALOOPREM', 0.12, 0.12], // Na de loopsheid minder kracht (in beeld 12%)

  /* ----- Buffs ----- */
  ['PERKS.kanon.mom.superstart', 2.4, 2.4], // Kanonstart: hoe vaak superstart, ×
  ['PERKS.kanon.mom.slechtestart', 0.4, 0.4], // Kanonstart: hoe vaak slechte start, ×
  ['PERKS.kanon.mom.tevroeg', 0.7, 0.7], // Kanonstart: hoe vaak te vroeg weg, ×
  ['PERKS.rails.mom.superbocht', 2.4, 2.4], // Op rails: hoe vaak superbocht, ×
  ['PERKS.rails.mom.wijdebocht', 0.3, 0.3], // Op rails: hoe vaak wijde bocht, ×
  ['PERKS.diesel.mom.eindboost', 2.4, 2.4], // Dieselmotor: hoe vaak tweede adem, ×
  ['PERKS.diesel.mom.pijpleeg', 0.3, 0.3], // Dieselmotor: hoe vaak pijp leeg, ×
  ['PERKS.raket.mom.vleugels', 2.4, 2.4], // Raket: hoe vaak vleugels, ×
  ['PERKS.haasgek.mom.afgeleid', 0, 0], // Haasgek: hoe vaak afgeleid, ×
  ['PERKS.haasgek.v', 0.02, 0.02], // Haasgek: m/s harder, m/s
  ['PERKS.kijker.mom.misstap', 0, 0], // Wedstrijdinzicht: hoe vaak misstap, ×
  ['PERKS.kijker.v', 0.02, 0.02], // Wedstrijdinzicht: m/s harder, m/s
  ['PERKS.koel.mom.slechtestart', 0.5, 0.5], // Stalen zenuwen: hoe vaak slechte start, ×
  ['PERKS.koel.mom.tevroeg', 0.3, 0.3], // Stalen zenuwen: hoe vaak te vroeg weg, ×
  ['PERKS.koel.trek', 0.2, 0.2], // Stalen zenuwen: trekken aan de lijn, ×
  ['PERKS.ijzer.bles', 0.35, 0.35], // IJzersterk: kans op blessure, ×
  ['PERKS.ijzer.herstel', 1.25, 1.25], // IJzersterk: herstel van moeheid, ×
  ['PERKS.slaapkop.mom.slechtestart', 2.8, 2.8], // Slaapkop: hoe vaak slechte start, ×
  ['PERKS.slaapkop.mom.superstart', 0.3, 0.3], // Slaapkop: hoe vaak superstart, ×
  ['PERKS.slaapkop.mom.tevroeg', 0.3, 0.3], // Slaapkop: hoe vaak te vroeg weg, ×
  ['PERKS.wijd.mom.wijdebocht', 2.8, 2.8], // Bochtenvrees: hoe vaak wijde bocht, ×
  ['PERKS.wijd.mom.superbocht', 0.3, 0.3], // Bochtenvrees: hoe vaak superbocht, ×
  ['PERKS.tankje.mom.pijpleeg', 2.4, 2.4], // Kleine tank: hoe vaak pijp leeg, ×
  ['PERKS.tankje.mom.eindboost', 0.3, 0.3], // Kleine tank: hoe vaak tweede adem, ×
  ['PERKS.dromer.mom.afgeleid', 3, 3], // Rondkijker: hoe vaak afgeleid, ×
  ['PERKS.zenuw.trek', 2, 2], // Zenuwpees: trekken aan de lijn, ×
  ['PERKS.zenuw.mom.tevroeg', 1.9, 1.9], // Zenuwpees: hoe vaak te vroeg weg, ×
  ['PERKS.glas.bles', 2, 2], // Glazen spieren: kans op blessure, ×
  ['PERKS.snoeper.kg', 0.3, 0.3], // Snoeperd: aankomen
  ['PERKS.kramp.bles', 2, 2], // Spierkramp: kans op blessure, ×
  ['TIJDELIJK.vertrouwen.d', 28, 28], // Zelfvertrouwen: duurt, dagen
  ['TIJDELIJK.vertrouwen.v', 0.035, 0.035], // Zelfvertrouwen: m/s harder, m/s
  ['TIJDELIJK.duinbenen.d', 28, 28], // Duinbenen: duurt, dagen
  ['TIJDELIJK.duinbenen.mom.superstart', 1.8, 1.8], // Duinbenen: hoe vaak superstart, ×
  ['TIJDELIJK.longen.d', 28, 28], // Grote longen: duurt, dagen
  ['TIJDELIJK.longen.mom.eindboost', 1.8, 1.8], // Grote longen: hoe vaak tweede adem, ×
  ['TIJDELIJK.longen.mom.pijpleeg', 0.5, 0.5], // Grote longen: hoe vaak pijp leeg, ×
  ['TIJDELIJK.bochtvast.d', 28, 28], // Vast in de bocht: duurt, dagen
  ['TIJDELIJK.bochtvast.mom.superbocht', 1.8, 1.8], // Vast in de bocht: hoe vaak superbocht, ×
  ['TIJDELIJK.bochtvast.mom.wijdebocht', 0.5, 0.5], // Vast in de bocht: hoe vaak wijde bocht, ×
  ['TIJDELIJK.gatzoeker.d', 28, 28], // Gatenzoeker: duurt, dagen
  ['TIJDELIJK.gatzoeker.mom.afgeleid', 0.3, 0.3], // Gatenzoeker: hoe vaak afgeleid, ×
  ['TIJDELIJK.gatzoeker.mom.wijdebocht', 0.7, 0.7], // Gatenzoeker: hoe vaak wijde bocht, ×
  ['TIJDELIJK.gatzoeker.v', 0.008, 0.008], // Gatenzoeker: m/s harder, m/s
  ['TIJDELIJK.haasdol.d', 28, 28], // Dol op de haas: duurt, dagen
  ['TIJDELIJK.haasdol.mom.afgeleid', 0, 0], // Dol op de haas: hoe vaak afgeleid, ×
  ['TIJDELIJK.haasdol.v', 0.015, 0.015], // Dol op de haas: m/s harder, m/s
  ['TIJDELIJK.los.d', 14, 14], // Lekker los: duurt, dagen
  ['TIJDELIJK.los.mom.slechtestart', 0.6, 0.6], // Lekker los: hoe vaak slechte start, ×
  ['TIJDELIJK.los.bles', 0.5, 0.5], // Lekker los: kans op blessure, ×
  ['TIJDELIJK.tank.d', 14, 14], // Volle tank: duurt, dagen
  ['TIJDELIJK.tank.mom.eindboost', 1.3, 1.3], // Volle tank: hoe vaak tweede adem, ×
  ['TIJDELIJK.tank.mom.pijpleeg', 0.5, 0.5], // Volle tank: hoe vaak pijp leeg, ×
  ['TIJDELIJK.deuk.d', 14, 14], // Deuk in het zelfvertrouwen: duurt, dagen
  ['TIJDELIJK.deuk.v', -0.03, -0.03], // Deuk in het zelfvertrouwen: m/s harder, m/s
  ['TIJDELIJK.hap.d', 400, 400], // Haas gepakt: duurt, dagen
  ['TIJDELIJK.hap.ren', 1, 1], // Haas gepakt: geldt voor rennen
  ['TIJDELIJK.herstel.d', 21, 21], // Net hersteld: duurt, dagen
  ['TIJDELIJK.herstel.v', -0.045, -0.045], // Net hersteld: m/s harder, m/s

  /* ----- Klassen en tegenstanders ----- */
  ['JAARGROEI', 1, 1], // Tegenstanders beter, per jaar na 1991
  ['PROMO', 60, 60], // Punten voor promotie of degradatie
  ['KENNELMAX', 8, 8], // Plaats voor honden in je kennel
  ['DEG.half', 4, 4], // Degradatiepunten na de halve finale
  ['DEG.her', 10, 10], // Degradatiepunten na de herkansing
  ['GRENS.teef', 50, 50], // Te groot voor de klasse, teven boven, cm
  ['GRENS.reu', 51, 51], // Te groot voor de klasse, reuen boven, cm
  ['MADSKOMT', 0.8, 0.8], // Kans dat Mads er is (in beeld 80%)
  ['RIVALEKOMT', 0.6, 0.6], // Kans dat Tineke er is (in beeld 60%)
  ['RIVALEDOM', 0.35, 0.35], // Tineke is eigenwijs (in beeld 35%)
  ['ESMEEKOMT', 0.6, 0.6], // Kans dat Esmée er is (in beeld 60%)
  ['JONGKOMT', 0.65, 0.65], // Kans dat Evi, Tinka of Mikkel er is (in beeld 65%)
  ['TEGENSTAND.licht', -2.5, -2.5], // Lichte tegenstanders: punten erbij of eraf
  ['TEGENSTAND.zwaar', 2, 2], // Zware tegenstanders: punten erbij of eraf
  ['LOTJEGAST.komt', 0.7, 0.7], // Lotje als tegenstander: hoe vaak ze er is (in beeld 70%)
  ['ROEM.0', 15, 15], // Roem voor plaats 1
  ['ROEM.1', 10, 10], // Roem voor plaats 2
  ['ROEM.2', 7, 7], // Roem voor plaats 3
  ['ROEM.3', 4, 4], // Roem voor plaats 4
  ['ROEM.4', 2, 2], // Roem voor plaats 5
  ['ROEM.5', 1, 1], // Roem voor plaats 6
  ['NIV.C', 40, 40], // Gemiddeld niveau, klasse C
  ['NIV.B', 51, 51], // Gemiddeld niveau, klasse B
  ['NIV.A', 66, 66], // Gemiddeld niveau, klasse A
  ['NIV.V', 52, 52], // Gemiddeld niveau, vrije klasse
  ['PRO.0', 15, 15], // Promotiepunten voor plaats 1
  ['PRO.1', 12, 12], // Promotiepunten voor plaats 2
  ['PRO.2', 9, 9], // Promotiepunten voor plaats 3
  ['PRO.3', 6, 6], // Promotiepunten voor plaats 4
  ['PRO.4', 4, 4], // Promotiepunten voor plaats 5
  ['PRO.5', 2, 2], // Promotiepunten voor plaats 6
  ['POULE.A.reu', 16, 16], // Aantal reuen, klasse A
  ['POULE.A.teef', 18, 18], // Aantal teven, klasse A
  ['POULE.B.reu', 16, 16], // Aantal reuen, klasse B
  ['POULE.B.teef', 18, 18], // Aantal teven, klasse B
  ['POULE.C.reu', 10, 10], // Aantal reuen, klasse C
  ['POULE.C.teef', 12, 12], // Aantal teven, klasse C
  ['STOPT.A', 66, 66], // Een tegenstander stopt na, klasse A, maanden
  ['STOPT.B', 44, 44], // Een tegenstander stopt na, klasse B, maanden
  ['STOPT.C', 66, 66], // Een tegenstander stopt na, klasse C, maanden
  ['STOPT.V', 66, 66], // Een tegenstander stopt na, vrije klasse, maanden

  /* ----- Geld ----- */
  ['DEKGELD.van', 100, 100], // Dekgeld van een gewone reu, gulden
  ['DEKGELD.tot', 475, 475], // Dekgeld net onder een topreu, gulden
  ['DEKGELD.topvan', 600, 600], // Dekgeld van een topreu, minstens, gulden
  ['DEKGELD.top', 750, 750], // Dekgeld van een topreu, hooguit, gulden
  ['DEKGELD.vanaf', 81, 81], // Topreu vanaf gemiddeld
  ['DEKGELD.eigen', 100, 100], // Dekgeld voor je eigen reu, gulden
  ['PUP.prijs', 350, 350], // Een pup levert op, gulden
  ['PUP.kosten', 300, 300], // Een nest kost, gulden
  ['AANVRAAG.van', 200, 200], // Dekgeld voor je eigen reu bij een ander, minstens, gulden
  ['AANVRAAG.tot', 500, 500], // Dekgeld voor je eigen reu bij een ander, hooguit, gulden
  ['AANVRAAG.kans', 0.08, 0.08], // Kans op een dekaanvraag (in beeld 8%)
  ['AANVRAAG.extra', 0.1, 0.1], // Extra kans bij een bekende reu (in beeld 10%)
  ['AANVRAAG.rust', 28, 28], // Dagen tussen twee dekkingen, dagen
  ['KOOP.van', 350, 350], // Hond kopen, minstens, gulden
  ['KOOP.tot', 500, 500], // Hond kopen, hooguit, gulden
  ['MARKT', 4, 4], // Honden te koop
  ['SCHULD.bedrag', 500, 500], // Schuld van de oude kennel bij het begin, gulden
  ['SCHULD.deel', 0.5, 0.5], // Schuld: deel van je geld dat de bank houdt (in beeld 50%)
  ['SCHULD.rente', 0.1, 0.1], // Schuld: rente per nieuw jaar (in beeld 10%)
  ['SCHULD.roem', 12, 12], // Aanzien van de oude kennel bij het begin
  ['SCHULD.vrij', 10, 10], // Aanzien erbij als de schuld is betaald
  ['PRIJS.nat.0', 60, 60], // Nationaal, plaats 1, gulden
  ['PRIJS.nat.1', 35, 35], // Nationaal, plaats 2, gulden
  ['PRIJS.nat.2', 20, 20], // Nationaal, plaats 3, gulden
  ['PRIJS.nat.3', 10, 10], // Nationaal, plaats 4, gulden
  ['PRIJS.nat.4', 10, 10], // Nationaal, plaats 5, gulden
  ['PRIJS.nat.5', 10, 10], // Nationaal, plaats 6, gulden
  ['PRIJS.int.0', 100, 100], // Internationaal, plaats 1, gulden
  ['PRIJS.int.1', 60, 60], // Internationaal, plaats 2, gulden
  ['PRIJS.int.2', 35, 35], // Internationaal, plaats 3, gulden
  ['PRIJS.int.3', 15, 15], // Internationaal, plaats 4, gulden
  ['PRIJS.int.4', 15, 15], // Internationaal, plaats 5, gulden
  ['PRIJS.int.5', 15, 15], // Internationaal, plaats 6, gulden

  /* ----- Leven naast de baan ----- */
  ['OPDRACHT.finale', 0.6, 0.6], // Opdracht: een finale is makkelijk vanaf deze kans om te winnen (in beeld 60%)
  ['OPDRACHT.ronde', 0.8, 0.8], // Opdracht: een andere ren is makkelijk vanaf deze kans om door te gaan (in beeld 80%)
  ['OPDRACHT.geld', 10, 10], // Opdracht gehaald: geld van de club, gulden
  ['OPDRACHT.zonder', 0.6, 0.6], // Opdracht: zo vaak lukt hij zonder knop, in de serie en als je knop al op is (in beeld 60%)
  ['OPDRACHT.met', 0.45, 0.45], // Opdracht: zo vaak lukt hij zonder knop, als je de knop nog hebt (in beeld 45%)
  ['AANMOEDIG.raak', 0.8, 0.8], // Aanmoedigen: vanaf zo vaak op de maat is een deuk meteen over (in beeld 80%)
  ['AANMOEDIG.half', 0.5, 0.5], // Aanmoedigen: vanaf zo vaak op de maat duurt een deuk korter (in beeld 50%)
  ['AANMOEDIG.kort', 0.5, 0.5], // Aanmoedigen: dit blijft er dan van de deuk over (in beeld 50%)
  ['AANMOEDIG.ruim', 0.22, 0.22], // Aanmoedigen: zo ver mag een klap naast de tel zitten (in beeld 22%)
  ['LEEN.niveau', 67, 67], // Leenhond: aanleg
  ['LEEN.maand', 17, 17], // Leenhond: leeftijd, maanden
  ['LEEN.dagen', 3, 3], // Leenhond: zo veel wedstrijden blijft hij
  ['LEEN.prijs', 350, 350], // Leenhond: houden kost, gulden
  ['HEK.kans', 0.75, 0.75], // Aan het hek: kans op een praatje na een verloren dag (in beeld 75%)
  ['HEK.wen', 6, 6], // Aan het hek: zo veel praatjes met die kans
  ['HEK.later', 0.4, 0.4], // Aan het hek: de kans daarna (in beeld 40%)
  ['HEK.tip', 0.25, 0.25], // Aan het hek: zo veel meer leert je hond met een tip (in beeld 25%)
  ['HEK.dagen', 4, 4], // Aan het hek: zo veel wedstrijden blijft een revanche staan
  ['HEK.roem', 2, 2], // Aan het hek: aanzien voor een gewonnen revanche
  ['HEK.pup', 1.5, 1.5], // Aan het hek: een beloofde pup brengt zo veel keer de gewone prijs op, ×
  ['HEK.lijst', 3, 3], // Aan het hek: zo veel mensen wachten hooguit op een pup
  ['HEK.krap', 0.12, 0.12], // Aan het hek: krap verloren is minder dan, s
  ['HEK.ruim', 0.5, 0.5], // Aan het hek: ruim verloren is meer dan, s
  ['JAARDOEL.roem.0', 5, 5], // Doel voor het seizoen: aanzien voor een rustig doel
  ['JAARDOEL.roem.1', 10, 10], // Doel voor het seizoen: aanzien voor een stevig doel
  ['JAARDOEL.roem.2', 20, 20], // Doel voor het seizoen: aanzien voor een gewaagd doel
  ['JAARDOEL.half', 8, 8], // Doel voor het seizoen: later kiezen kan met minstens zo veel wedstrijddagen over
  ['JAARDOEL.rivaal', 3, 3], // Doel voor het seizoen: zo vaak eerder binnen dan een rivaal
  ['JAARDOEL.opdracht', 8, 8], // Doel voor het seizoen: opdrachten van de dag in een heel jaar
  ['JAARDOEL.spaar', 300, 300], // Doel voor het seizoen: zo veel sparen, gulden
  ['OUDRIVAAL.later', 2, 2], // Een oude rivaal: komt in 1994, en minstens zo veel jaar na je eerste seizoen
  ['OUDRIVAAL.zeges', 3, 3], // Een oude rivaal: zo veel wedstrijddagen voor zijn is winnen
  ['OUDRIVAAL.minder', 3, 3], // Een oude rivaal: zo veel punten minder dan jouw beste hond
  ['OUDRIVAAL.maanden', 26, 26], // Een oude rivaal: zo oud is de jonge hond, maanden
  ['OUDRIVAAL.roem', 5, 5], // Een oude rivaal: aanzien als je wint
  ['JAARVERHAAL.dagen', 6, 6], // Jaarverhaal (1992 tot en met 1996): zo veel wedstrijddagen moeten er nog zijn om te beginnen
  ['JAARVERHAAL.midden', 5, 5], // Jaarverhaal (1992 tot en met 1996): de tweede bladzijde komt na zo veel wedstrijddagen
  ['JAARVERHAAL.finales', 2, 2], // Jaarverhaal (1992 tot en met 1996): zo veel finales zijn genoeg voor de film en de sponsor
  ['JAARVERHAAL.goedhond', 4, 4], // Jaarverhaal (1992 tot en met 1996): finales die daar per hond bij komen
  ['JAARVERHAAL.film', 75, 75], // Jaarverhaal (1992 tot en met 1996): de filmploeg betaalt bij jou thuis, per wedstrijddag met een finale, gulden
  ['JAARVERHAAL.filmbaan', 40, 40], // Jaarverhaal (1992 tot en met 1996): de filmploeg betaalt alleen op de baan, per wedstrijddag met een finale, gulden
  ['JAARVERHAAL.filmmoe', 2, 2], // Jaarverhaal (1992 tot en met 1996): moeheid door de filmploeg thuis
  ['JAARVERHAAL.rust', 3, 3], // Jaarverhaal (1992 tot en met 1996): rust zonder filmploeg
  ['JAARVERHAAL.veld', 6000, 6000], // Jaarverhaal (1992 tot en met 1996): prijs van het trainingsveld, gulden
  ['JAARVERHAAL.veldclub', 250, 250], // Jaarverhaal (1992 tot en met 1996): de club haalt zelf op, per wedstrijddag, gulden
  ['JAARVERHAAL.veldgift', 250, 250], // Jaarverhaal (1992 tot en met 1996): zo veel geef je per keer, gulden
  ['JAARVERHAAL.teken', 700, 700], // Jaarverhaal (1992 tot en met 1996): zo veel handtekeningen zijn nodig
  ['JAARVERHAAL.tekendag', 35, 35], // Jaarverhaal (1992 tot en met 1996): handtekeningen per wedstrijddag
  ['JAARVERHAAL.tekenfinale', 25, 25], // Jaarverhaal (1992 tot en met 1996): handtekeningen per finale
  ['JAARVERHAAL.tekenwinst', 40, 40], // Jaarverhaal (1992 tot en met 1996): handtekeningen per gewonnen finale
  ['JAARVERHAAL.benzine', 20, 20], // Jaarverhaal (1992 tot en met 1996): benzine naar het andere veld, gulden
  ['JAARVERHAAL.zand', 0.3, 0.3], // Jaarverhaal (1992 tot en met 1996): kracht door het mulle zand
  ['JAARVERHAAL.voer', 12, 12], // Jaarverhaal (1992 tot en met 1996): de slager betaalt het voer, per hond, gulden
  ['JAARVERHAAL.garage', 50, 50], // Jaarverhaal (1992 tot en met 1996): de garage betaalt per wedstrijddag, gulden
  ['JAARVERHAAL.bonus', 500, 500], // Jaarverhaal (1992 tot en met 1996): extra van de garage in december, gulden
  ['JAARVERHAAL.vrij', 1, 1], // Jaarverhaal (1992 tot en met 1996): aanzien per finale zonder sponsor
  ['JAARVERHAAL.logees', 10, 10], // Jaarverhaal (1992 tot en met 1996): moeheid door de gasten in januari
  ['JAARVERHAAL.soep', 3, 3], // Jaarverhaal (1992 tot en met 1996): rust en vorm door de soep van Bep
  ['JAARVERHAAL.koos', 0.3, 0.3], // Jaarverhaal (1992 tot en met 1996): leren starten van de papegaai
  ['JAARVERHAAL.dijk', 1, 1], // Jaarverhaal (1992 tot en met 1996): aanzien per finale van de mensen van de dijk
  ['JAARVERHAAL.worst', 3, 3], // Jaarverhaal (1992 tot en met 1996): rust en vorm door de worst van tante Riet
  ['JAARVERHAAL.oefen', 30, 30], // Jaarverhaal (1992 tot en met 1996): geld voor het oefenen met de haas, gulden
  ['OPNIEUW.na', 3, 3], // Opnieuw in 1987 met een eigen pup: na zo veel seizoenen
  ['ROL.max', 24, 24], // Foto's op het rolletje van een seizoen
  ['ROL.mis', 3, 3], // Mislukte foto's op een vol rolletje
  ['JAARHOND.wk', 10, 10], // Hond van het jaar: wereldtitel
  ['JAARHOND.ek', 8, 8], // Hond van het jaar: Europese titel
  ['JAARHOND.nk', 6, 6], // Hond van het jaar: Nederlandse titel
  ['JAARHOND.win', 4, 4], // Hond van het jaar: een andere finale winnen
  ['JAARHOND.podium', 3, 3], // Hond van het jaar: tweede of derde in de finale
  ['JAARHOND.finale', 1, 1], // Hond van het jaar: vierde tot en met zesde in de finale
  ['LES.vanaf', 42, 42], // Leermeester vanaf, maanden
  ['LES.inzicht', 66, 66], // Leermeester vanaf koersinzicht
  ['LES.jong.0', 5, 5], // Leerling vanaf, maanden
  ['LES.jong.1', 30, 30], // Leerling tot, maanden
  ['LES.plek', 2, 2], // Leerlingen per leermeester
  ['LES.max', 6, 6], // Een leerling leert er hooguit bij
  ['BAAN.graag', 6, 6], // Lievelingsbaan na zo veel goede ervaringen
  ['BAAN.bang', -2, -2], // Bang voor een baan bij
  ['BAAN.v', 0.02, 0.02], // Lievelingsbaan: sneller, m/s
  ['BAAN.angst', -0.035, -0.035], // Bange hond: sneller of langzamer, m/s
  ['BAND.vriend', 45, 45], // Vrienden vanaf
  ['BAND.ruzie', -40, -40], // Ruzie vanaf
  ['BAND.v', 0.012, 0.012], // Samen met een vriend: sneller, m/s
  ['BAND.les', 1.15, 1.15], // Leren van een vriend, ×
  ['JURY.foto', 2, 2], // Aan de jurytafel: waardering per goede foto
  ['JURY.drie', 3, 3], // Aan de jurytafel: erbij als alle drie goed zijn
  ['JURY.weer', 45, 45], // Aan de jurytafel: de club vraagt het weer na, dagen
  ['JURY.kans', 0.5, 0.5], // Aan de jurytafel: kans dat de club het dan vraagt (in beeld 50%)
  ['SLEUR.0', 1, 1], // Een nieuwe training werkt, ×
  ['SLEUR.1', 1, 1], // Dezelfde training, keer 2: werkt nog, ×
  ['SLEUR.2', 0.85, 0.85], // Dezelfde training, keer 3: werkt nog, ×
  ['SLEUR.3', 0.7, 0.7], // Dezelfde training, keer 4: werkt nog, ×
  ['SLEUR.4', 0.55, 0.55], // Dezelfde training, keer 5: werkt nog, ×
  ['SLEUR.5', 0.45, 0.45], // Dezelfde training, keer 6: werkt nog, ×

  /* ----- Weer ----- */
  ['NAT.hond', 0.017, 0.017], // Verschil tussen regenhonden en andere (in beeld 1,7%)
  ['NAT.gras', 0.005, 0.005], // Nat gras maakt langzamer (in beeld 0,5%)
  ['NAT.zand', 0.02, 0.02], // Nat zand maakt langzamer (in beeld 2%)
  ['NAT.plas', 0.015, 0.015], // Een plas kost (in beeld 1,5%)
  ['NAT.modder', 0.034, 0.034], // Modder kost (in beeld 3,4%)
  ['NAT.spoor', 3.4, 3.4], // Slimme honden lopen om een plas heen
  ['NAT.lijn', 5.5, 5.5], // Slimme honden lopen naast de modder
  ['NAT.heel', 0.5, 0.5], // Vallen, glijden en blessures die ze daar ontlopen (in beeld 50%)
  ['NAT.glij', 0.06, 0.06], // Kans op uitglijden in een plas (in beeld 6%)
  ['NAT.glijmodder', 0.1, 0.1], // Kans op uitglijden in modder (in beeld 10%)
  ['NAT.val', 0.1, 0.1], // Uitglijden wordt een val (in beeld 10%)
  ['REGEN.weinig', 0.45, 0.45], // Keuze Weinig regen, ×
  ['REGEN.normaal', 1, 1], // Keuze Normaal, ×
  ['REGEN.veel', 2.2, 2.2], // Keuze Veel regen, ×
  ['REGEN.altijd', 9, 9], // Keuze Altijd regen, ×
  ['REGEN.geen', 0, 0], // Keuze Geen regen, ×
  ['ONWEER.vanaf', 0.7, 0.7], // Onweer kan bij buien vanaf (in beeld 70%)
  ['OVER.kans', 0.1, 0.1], // Finale overdoen: kans op vermoeide benen (in beeld 10%)
  ['OVER.rem', 0.04, 0.04], // Finale overdoen: met vermoeide benen langzamer (in beeld 4%)
  ['BREUK.kans', 0.025, 0.025], // Kans dat de haas kapotgaat (in beeld 2,5%)
  ['BREUK.moe', 5, 5], // Overlopen maakt moe
  ['BREUK.rem.touw', 8, 8], // Gebroken touw: hoe hard de haas remt, m/s²
  ['BREUK.rem.klos', 80, 80], // Kapotte klos: hoe hard de haas remt, m/s²
  ['NATMAAND.0', 0.25, 0.25], // Kans op regen in januari (in beeld 25%)
  ['NATMAAND.1', 0.25, 0.25], // Kans op regen in februari (in beeld 25%)
  ['NATMAAND.2', 0.25, 0.25], // Kans op regen in maart (in beeld 25%)
  ['NATMAAND.3', 0.25, 0.25], // Kans op regen in april (in beeld 25%)
  ['NATMAAND.4', 0.18, 0.18], // Kans op regen in mei (in beeld 18%)
  ['NATMAAND.5', 0.16, 0.16], // Kans op regen in juni (in beeld 16%)
  ['NATMAAND.6', 0.16, 0.16], // Kans op regen in juli (in beeld 16%)
  ['NATMAAND.7', 0.18, 0.18], // Kans op regen in augustus (in beeld 18%)
  ['NATMAAND.8', 0.24, 0.24], // Kans op regen in september (in beeld 24%)
  ['NATMAAND.9', 0.32, 0.32], // Kans op regen in oktober (in beeld 32%)
  ['NATMAAND.10', 0.34, 0.34], // Kans op regen in november (in beeld 34%)
  ['NATMAAND.11', 0.34, 0.34], // Kans op regen in december (in beeld 34%)
  ['ONWEER.maand.0', 0.25, 0.25], // Kans op onweer bij zware buien in januari (in beeld 25%)
  ['ONWEER.maand.1', 0.25, 0.25], // Kans op onweer bij zware buien in februari (in beeld 25%)
  ['ONWEER.maand.2', 0.3, 0.3], // Kans op onweer bij zware buien in maart (in beeld 30%)
  ['ONWEER.maand.3', 0.4, 0.4], // Kans op onweer bij zware buien in april (in beeld 40%)
  ['ONWEER.maand.4', 0.55, 0.55], // Kans op onweer bij zware buien in mei (in beeld 55%)
  ['ONWEER.maand.5', 0.7, 0.7], // Kans op onweer bij zware buien in juni (in beeld 70%)
  ['ONWEER.maand.6', 0.75, 0.75], // Kans op onweer bij zware buien in juli (in beeld 75%)
  ['ONWEER.maand.7', 0.75, 0.75], // Kans op onweer bij zware buien in augustus (in beeld 75%)
  ['ONWEER.maand.8', 0.55, 0.55], // Kans op onweer bij zware buien in september (in beeld 55%)
  ['ONWEER.maand.9', 0.4, 0.4], // Kans op onweer bij zware buien in oktober (in beeld 40%)
  ['ONWEER.maand.10', 0.3, 0.3], // Kans op onweer bij zware buien in november (in beeld 30%)
  ['ONWEER.maand.11', 0.25, 0.25], // Kans op onweer bij zware buien in december (in beeld 25%)

  /* ----- Greyhounds en Paapie ----- */
  ['BASIS_V.greyhound', 17, 17], // Basissnelheid Greyhound, m/s
  ['BASIS_V.opG', 4.9, 4.9], // Optrekken na de start, Greyhound
  ['LOOP.greyhound.top', 125, 125], // Topsnelheid bereikt na, Greyhound, m
  ['LOOP.greyhound.op', 0.001, 0.001], // Nog te winnen per meter tot de top, Greyhound (in beeld 0,1%)
  ['LOOP.greyhound.zakt', 0.057, 0.057], // Terugval na de top, Greyhound (in beeld 5,7%)
  ['LOOP.greyhound.kop', 1.062, 1.062], // Hoogte van de top, Greyhound, ×
  ['HAASAF.greyhound', 22, 22], // Voorsprong van de haas, Greyhounds, m
  ['START.sprongG', 0.44, 0.44], // Extra kracht bij de eerste sprong, Greyhound (in beeld 44%)
  ['START.remG', 0.988, 0.988], // Algemene rem op de snelheid, Greyhound, ×
  ['KLEP.deelG', 0.13, 0.13], // Greyhounds kunnen weg als de klep zo ver open is (in beeld 13%)
  ['GREY.n', 26, 26], // Aantal Greyhounds
  ['GREY.niv', 60, 60], // Gemiddeld niveau
  ['GREY.top', 82, 82], // Hoogste topsnelheid behalve Paapie
  ['GREY.stopt', 62, 62], // Een Greyhound stopt na, maanden
  ['GREY.komt', 0.85, 0.85], // Kans dat Paapie er is (in beeld 85%)
  ['TURBO.plus', 1.05, 0.8], // Paapie: extra snelheid, m/s
  ['TURBO.laag', 0.09, 0.09], // Paapie: houdt zich eerst in (in beeld 9%)
  ['TURBO.extra', 0.012, 0.012], // Paapie: extra inhouden na een slome start (in beeld 1,2%)
  ['TURBO.rest', 150, 200], // Paapie: turbo begint op, m
  ['TURBO.over', 55, 60], // Paapie: turbo is vol na, m
  ['TURBO.mee', 1, 1], // Paapie: hooguit sneller dan de snelste ander, m/s
  ['TURBO.los.0', 0, 0.2], // Paapie: slome start, minstens
  ['TURBO.los.1', 1.1, 1.2], // Paapie: slome start, hooguit
  ['TURBO.vlug', 0.09, 0.09], // Paapie: sneller weg na een goede dag, s
  ['HITBOX.greyhound.dun', 0.38, 0.38], // Breedte bij botsen, Greyhound, m
  ['HITBOX.greyhound.stoor', 0.33, 0.33], // Breedte bij storen, Greyhound, m
  ['HITBOX.greyhound.naast', 0.35, 0.35], // Ruimte om ernaast te lopen, Greyhound, m
  ['HITBOX.greyhound.vrij', 0.44, 0.44], // Ruimte om erlangs te gaan, Greyhound, m
  ['HITBOX.greyhound.rail', 0.4, 0.4], // Afstand tot de reling, Greyhound, m
  ['HITBOX.greyhound.stijf', 0, 0], // Stevigheid bij het opzij duwen, Greyhound

  /* ----- Verwachting op het programma ----- */
  ['MSW', 0.6, 0.6], // Hoe zwaar momenten tellen, ×
  ['LEEGMID', 50, 50], // Pijp leeg: neutraal bij uithouding
  ['WGBAAN.groot.start', 0.053, 0.053], // Grote baan: start uit de kist telt
  ['WGBAAN.groot.top', 0.064, 0.064], // Grote baan: topsnelheid telt
  ['WGBAAN.groot.duur', 0.046, 0.046], // Grote baan: uithouding telt
  ['WGBAAN.groot.bocht', 0.021, 0.021], // Grote baan: bochten telt
  ['WGBAAN.groot.inzicht', 0.023, 0.023], // Grote baan: koersinzicht telt
  ['WGBAAN.groot.hart', 0.02, 0.02], // Grote baan: haasvastheid telt
  ['WGBAAN.groot.fel', 0.02, 0.02], // Grote baan: felheid telt
  ['WGBAAN.groot.sterk', 0.019, 0.019], // Grote baan: kracht telt
  ['WGBAAN.klein.start', 0.055, 0.055], // Kleine baan: start uit de kist telt
  ['WGBAAN.klein.top', 0.064, 0.064], // Kleine baan: topsnelheid telt
  ['WGBAAN.klein.duur', 0.037, 0.037], // Kleine baan: uithouding telt
  ['WGBAAN.klein.bocht', 0.031, 0.031], // Kleine baan: bochten telt
  ['WGBAAN.klein.inzicht', 0.023, 0.023], // Kleine baan: koersinzicht telt
  ['WGBAAN.klein.hart', 0.02, 0.02], // Kleine baan: haasvastheid telt
  ['WGBAAN.klein.fel', 0.02, 0.02], // Kleine baan: felheid telt
  ['WGBAAN.klein.sterk', 0.019, 0.019], // Kleine baan: kracht telt
  ['WGBAAN.lang.start', 0.041, 0.041], // Lange afstand: start uit de kist telt
  ['WGBAAN.lang.top', 0.067, 0.067], // Lange afstand: topsnelheid telt
  ['WGBAAN.lang.duur', 0.083, 0.083], // Lange afstand: uithouding telt
  ['WGBAAN.lang.bocht', 0.017, 0.017], // Lange afstand: bochten telt
  ['WGBAAN.lang.inzicht', 0.023, 0.023], // Lange afstand: koersinzicht telt
  ['WGBAAN.lang.hart', 0.042, 0.042], // Lange afstand: haasvastheid telt
  ['WGBAAN.lang.fel', 0.02, 0.02], // Lange afstand: felheid telt
  ['WGBAAN.lang.sterk', 0.019, 0.019], // Lange afstand: kracht telt
]);
