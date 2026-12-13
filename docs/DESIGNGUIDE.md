# Designguide: Klipp og lim

Uhu skal se ut som noe barna kunne ha laget selv ved kjøkkenbordet: farget papir klippet med saks, tykk strek rundt, limt opp på en nattehimmel. Det skal ikke se ut som en vanlig nettside.

Den levende guiden ligger i `site/designguide/` og vises på `/designguide/` på nettsiden. Den bruker de ekte byggeklossene, så den er alltid riktig. Dette dokumentet forklarer reglene bak.

Status: retningen er godkjent 2026-12-12. Forsiden og alle spillene er bygget på den. Ugletyven kom over 2026-12-13 (versjon 2.0), med ett unntak, se «Unntak» nederst.

## Fem regler

1. **Klipp med saks.** Ingen hjørner er helt like, og ingenting ligger helt rett. Hjørnene hentes fra `--u-klipp-a`, `-b` og `-c`, og ting vippes litt med `.u-vipp-v`, `.u-vipp-h` eller `.u-bunke`.
2. **Tykk blåbærstrek.** Alt som kan trykkes, har strek rundt seg (`--u-strek`, farge `--u-blekk`). Streken er aldri svart.
3. **Skygge som papir.** Skyggen er skarp og faller ned til høyre. Den er aldri uskarp. Det som har skygge, kan trykkes. Det som ligger flatt, kan ikke.
4. **Farger fra skrinet.** Bare fargene i fargestiftskrinet. Ingen glød, ingen overganger mellom farger, ingenting gjennomsiktig.
5. **Ugla sier det.** Beskjeder kommer fra ugla i en snakkeboble, med få og vanlige ord.

## Fargestiftskrinet

| Navn | Variabel | Brukes til |
|---|---|---|
| Blåbær | `--blabaer` | Strek og tekst på papir |
| Natt | `--natt` | Skygger på himmelen |
| Skumring | `--skumring` | Himmelen bak alt |
| Fiol | `--fiol` | Fargeklatten bak ugla |
| Måne | `--mane` | Papir |
| Melk | `--melk` | Skrivefelt og lyse knapper |
| Eggeplomme | `--eggeplomme` | Den viktigste knappen, og gull |
| Gulrot | `--gulrot` | Pynt |
| Tyttebær | `--tyttebaer` | Slett og feil |
| Lyng | `--lyng` | Pynt og teip |
| Mose | `--mose` | Start og riktig |
| Bekk | `--bekk` | Det du står på akkurat nå |
| Dus | `--dus` | Liten tekst på papir |
| Kanel | `--kanel` | Gyllen skorpe, tre og kjøkkenbenk |
| Sjokolade | `--sjokolade` | Sjokolade og mørk skorpe |

Selve fargeverdiene står bare i `site/kit/tokens.css`. Blåbær på alle de lyse fargene, og Måne på Skumring, har kontrast på minst 4,5:1. Trenger et spill en ny farge, legges den i skrinet med et navn først.

## Skrift

| Skrift | Brukes til | Hvorfor |
|---|---|---|
| Grandstander | Titler, knapper, tall | Tjukk og litt skjev, som bokstaver klippet ut med saks |
| Playpen Sans | Alt som skal leses | Bokstavene ligner dem barna lærer å skrive på skolen |

Begge ligger i `site/kit/fonts/` (lisens: SIL Open Font License). Uhu henter ikke skrifter fra andre nettsteder, så iPadene sender ingenting til Google eller andre.

Vanlig tekst er aldri mindre enn `--u-t-m` (18 punkter).

## Ord

- Korte setninger. Vanlige ord. Du-form.
- En knapp sier hva som skjer: «Spill igjen», ikke «Restart».
- En feil sier hva som er galt og hva man gjør: «Får ikke kontakt med Uhu. Sjekk nettet og prøv igjen.»
- De minste kan ikke lese. Det viktigste på hver skjerm skal kunne forstås av farge, form og tegning.

## Byggeklossene

Alle ligger i `site/kit/uhu.css` og vises i den levende guiden.

| Kloss | Klasse |
|---|---|
| Knapp | `.u-knapp`, med `--papir`, `--bra`, `--fare`, `--bekk`, `--lyng`, `--liten`, `--stor`, `--rund` |
| Kort (et papirark) | `.u-kort` |
| Spillkort | `.u-spillkort`, `--snart` for spill som ikke er ferdige |
| Bunke | `.u-bunke` rundt flere kort |
| Klistremerke | `.u-merke` |
| Lapp | `.u-lapp` |
| Ugleramme og uglevalg | `.u-ramme`, `.u-uglevalg` |
| Snakkeboble | `.u-snakk`, `.u-boble`, `--feil` |
| Skrivefelt | `.u-felt`, `.u-merkelapp`, `.u-smatt` for forklaringen under |
| Valg | `.u-valgrute`, `.u-valg`, `--last` for det som er låst |
| Faner | `.u-faner`, `.u-fane` |
| Ark | `.u-ark`, `--bred`, `--smal` (bruk `Uhu.ui.sheet` når arket bare har tekst og knapper) |
| Talltastatur | `.u-tastatur`, `.u-prikker` |
| Toppliste | `.u-toppliste` (bruk `spill.showTop`) |
| Liste med rader | `.u-liste`, `.u-rad`, `--valgt`, `--last`, og `.u-liste__tittel` over en liste. Til butikkvarer, oppdrag og ting å velge mellom |
| Måler | `.u-maler`: hvor langt man har kommet |
| Hva er nytt | `.u-nytt` (bruk `Uhu.ui.news` eller `spill.showNews`) |
| Pynt | `.u-teip`, `.u-klippelinje`, `.u-understrek` |

Noen faste valg:

- Gul knapp er den viktigste på skjermen, og det er bare én av den. Grønn starter noe. Rød sletter.
- Alt som kan trykkes, er minst 56 punkter høyt (`--u-trykk`).
- Ugla står alltid på en fargeklatt (`.u-ramme`), aldri rett på papir eller himmel. `Uhu.ui.blob(id)` gir hver ugle sin faste farge.
- Papir oppå papir ligger flatt, uten skygge.

## Bevegelse

- Ting spretter litt for langt og tilbake (`--u-sprett`).
- Bevegelse er et svar på noe spilleren gjør. Ingenting beveger seg av seg selv, bortsett fra ugla.
- Konfetti brukes bare til ny rekord og nye ting til ugla.
- Har noen skrudd av bevegelse på enheten, står alt stille.

## Slik endrer vi utseendet

1. Åpne `/designguide/` og trykk **Juster**.
2. Dra i spakene: strek, runde hjørner, ujevn klipping, skygge, på skrå og de fire hovedfargene.
3. Trykk **Kopier endringene**.
4. Lim teksten inn til Claude i Uhu-prosjektet. Claude oppdaterer `site/kit/tokens.css`.

Alt som bruker `kit/`, følger med når tokens endres.

## Ikke sånn

- Tynne streker, særlig i gull eller grått
- Myke skygger, glød og gjennomsiktige flater
- Overganger mellom farger
- Like hjørner på alt
- Svart eller nesten svart bakgrunn
- Egne farger eller skrifter i et enkelt spill

## Unntak

- **Nattbyen i Ugletyven.** Det som tegnes inne i spillruta i Ugletyven (himmelen, husene, lyskasterne, skattene og eika), er laget før «Klipp og lim» og beholder sine egne farger. Lyskjeglene er gjennomsiktige, fordi ugla og husene skal synes gjennom lyset. Bestemt 2026-12-13: nattbyen står som den er. Alt rundt ruta (knapper, ark, butikk, toppliste, startskjerm) følger guiden, og skriften inne i ruta er Grandstander.
- Unntaket gjelder bare det som tegnes på `<canvas>` i Ugletyven. Nye spill får ikke egne farger.
