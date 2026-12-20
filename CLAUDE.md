# Uhu: regler for arbeid i dette repoet

Uhu er en families spillplattform med ugler, for barn på iPad. Statisk nettside i `site/` (ingen byggesteg), Supabase som database. Arbeidet styres fra Claude-prosjektet «UHU Spillplattform», der `Uhu-oversikt.md` har status, plan og beslutninger.

## Les først

- `docs/RAMMEVERK.md`: hvordan spill bygges, og hva som er felles
- `docs/DESIGNGUIDE.md`: hvordan alt skal se ut
- `docs/ARKITEKTUR.md`: database, identitet og lagring
- `docs/VERSJONER.md`: versjoner og «Hva er nytt»

## Alltid

- Nye spill kopieres fra `site/games/_mal/` og bruker `Uhu.startGame` fra `site/kit/spill.js`. De føres opp i `site/games/liste.js`.
- Utseende hentes fra `site/kit/uhu.css` og `site/kit/tokens.css`. Skriv aldri farger, strektykkelser, hjørner eller skrifter som tall i et spill eller en side. Mangler noe, legges det til i `kit/` og vises i `site/designguide/`.
- Endringer i utseendet gjøres i `tokens.css`, ikke i hver komponent.
- Hver endring spillerne merker, får en ny versjon og et innslag i `site/endringer.js` i samme commit, skrevet for barn og foreldre. Du avgjør selv om den er liten eller stor etter reglene i `docs/VERSJONER.md`, og sier hvilken versjon det ble. Commit-meldingen starter med navn og versjon, for eksempel `Uhu 2.4: …`.
- Spill går etter klokka og ikke etter skjermen: all bevegelse og tidtaking går gjennom `Uhu.loop` (eller lydklokka i musikkspill). Tell aldri bilder. Skjermen viser 30 bilder i sekundet når iPhone eller iPad sparer strøm, og 120 på noen enheter.
- Skript i en side legges aldri i en løs blokk (`{` … `}`). Bruk en funksjon: `(function(){ … })();`. Safari 16 og eldre finner ikke `const` fra en blokk inne i async-funksjoner, og da blir skjermen tom på eldre iPader (rettet i Uhu 2.15).
- Lyd lages med `Uhu.audio()`, aldri med en egen `AudioContext`. Da spiller lyden selv om enheten står på stille. Se «Fart og lyd» i `docs/RAMMEVERK.md`.
- Lagrede data skal overleve alle endringer. Et spills `id` endres aldri. Nye felt får standardverdi. Gull, rekorder og kjøp skal aldri gå tapt.
- Bare kallenavn, ugleutseende og spillfremgang lagres. Ingen ekte navn, alder, e-post eller bilder.
- Ingenting lastes fra andre nettsteder (skrifter, skript, bilder). Alt ligger i repoet.
- All tekst på skjermen er norsk bokmål, kort og skrevet for barn. Kode-API-et (`Uhu.*`) har engelske navn. CSS-klasser og kommentarer er norske, uten æ, ø og å i klassenavn og variabler.
- Test lokalt med `cd site && python3 -m http.server`, på iPad-størrelse, før noe legges ut. `site/config.js` peker på familiens ekte database. Tøm verdiene lokalt mens du tester (demomodus), og legg aldri den tomme filen i Git. Lag ikke testfamilier i den ekte databasen uten å slette dem etterpå.
- `main` publiseres automatisk til https://uhu.uglefamilien.workers.dev av Cloudflare. Større endringer gjøres på en egen gren og flettes inn når de er godkjent.
- `site/config.js` får bare Project URL og den offentlige nøkkelen. Aldri `secret` eller `service_role`.

## Aldri

- Tynne gullstreker, myke skygger, glød, fargeoverganger eller gjennomsiktige flater. Se «Ikke sånn» i designguiden.
- Egen profil- eller lagringslogikk i et spill.
- Endringer i `supabase/schema.sql` uten å si tydelig fra at databasen må oppdateres.
