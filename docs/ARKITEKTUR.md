# Arkitektur

Uhu er en statisk nettside (HTML, CSS og JavaScript uten byggesteg) med Supabase som database.

## Delene

- **Nettsiden** (`site/`) publiseres hos Cloudflare, på https://uhu.uglefamilien.workers.dev. Det er en Worker som bare legger ut filene i `site/`, satt opp i `wrangler.jsonc`. Hver gang `main` oppdateres på GitHub, publiserer Cloudflare på nytt.
- **Databasen** (Supabase/Postgres) har tre tabeller: `uhu_families`, `uhu_profiles` og `uhu_gifts`. Tabellene er låst for direkte tilgang (RLS uten regler, og rettigheter fjernet for `anon`).
- **Funksjonene** (`uhu_*` i `supabase/schema.sql`) er den eneste veien inn. De kjøres som `security definer` og sjekker alltid familiekode og PIN.

## Rammeverket

Alle spill bygges på `site/uhu.js` (kjernen), `site/kit/spill.js` (spillskallet) og `site/kit/uhu.css` med `tokens.css` (utseendet). Se [RAMMEVERK.md](RAMMEVERK.md) og [DESIGNGUIDE.md](DESIGNGUIDE.md). Forsiden og alle spillene er bygget på rammeverket. Ugletyven er laget før rammeverket og ble flyttet over 2026-12-13 (versjon 2.0), med samme `id` og de samme lagrede feltene som før.

## Identitet uten kontoer

- En **familie** har en tilfeldig kode på 12 tegn, for eksempel `5F57-A8A6-0B38`. Koden lagres på hver enhet som er koblet til familien.
- En **ugle** (profil) tilhører en familie, har kallenavn og kan ha en firesifret PIN. PIN lagres kryptert (bcrypt via pgcrypto).
- Enheten husker familiekode, valgt ugle og PIN i `localStorage` (nøkkelen `uhu-session`).
- Familiekoden finnes igjen under **Familiekoden** i menyen til ugla og på «Hvem skal spille?». Der kan man kopiere koden, eller en ferdig invitasjon med adressen til Uhu og koden. Koden ligger aldri i en lenke. Den som blir invitert, kan lime inn hele invitasjonen der koden skal skrives.

## Data per ugle

`uhu_profiles.data` er et JSON-objekt:

```json
{
  "look":  { "plumage": "brown", "eyes": "round", "beak": "small", "hat": "none", "shirt": "red" },
  "owned": { "plumage": ["brown"], "eyes": ["round", "sleepy"], "...": [] },
  "games": { "ugletyven": { "coins": 320, "best": { "fast": 133 }, "...": "..." } },
  "pub":   { "ugletyven": { "best": 133, "stars": 4, "wins": 2, "crowns": 3 } }
}
```

- `games.<spill>` er spillets egen lagring. Bare ugla selv kan lese den.
- `pub.<spill>` er det familien kan se, for topplister.

## Lagring og nett

`uhu.js` lagrer alltid først lokalt (`uhu-me`) og sender til databasen senest 0,7 sekunder etter. Er nettet borte, blir endringen liggende som ulagret og sendes neste gang. Når en ugle åpnes, hentes nyeste versjon fra databasen, og det enheten ikke har fått sendt, flettes inn.

## Samme ugle på flere enheter

En ugle kan være i bruk på to enheter samtidig, for eksempel når et barn spiller på telefonen til en voksen mens iPaden står på. Hver enhet sender hele ugla når den lagrer. Tre ting sørger for at den ene ikke skriver over den andre:

1. **Databasen tar bare imot ugla hvis ingen andre har lagret siden enheten sist hentet den.** `uhu_sync_profile` får med tidspunktet enheten sist fikk (`p_base`). Stemmer det ikke, endres ingenting, og enheten får ugla slik den er i databasen.
2. **Enheten fletter og prøver igjen.** `flett(mitt, deres, felles)` i `uhu.js` sammenligner med det enheten og databasen sist var enige om (`base`, lagret sammen med ugla i `uhu-me`). Har bare den ene endret noe, vinner den endringen. Har begge endret det samme, vinner det høyeste tallet, sant vinner over usant, lister med navn slås sammen, og for tekst vinner enheten som lagrer.
3. **Et spill lagrer bare det det selv har endret.** `Uhu.game` husker hva spillet fikk utlevert, og `Uhu.saveGame` fletter spillets endringer inn i ugla. Et spill som jobber i en gammel kopi, kan derfor ikke sette en rekord ned igjen.

Det betyr:

- Rekorder, stjerner, gull og ting ugla eier går aldri ned fordi to enheter lagrer om hverandre.
- Bruker ugla gull på én enhet, står det nye tallet. Gullet kommer ikke tilbake fra den andre enheten.
- Tellere som begge enhetene øker samtidig (for eksempel antall runder), får det høyeste tallet, ikke summen. Tjener ugla gull på to enheter i samme øyeblikk, kan altså litt gull fra den ene mangle.
- En side som hentes fram igjen med tilbake-knappen i nettleseren, lastes på nytt, så den ikke viser gamle tall.

Flettingen testes med `node test/synk.test.js`, som lar to enheter spille som samme ugle mot en etterligning av databasen. Kjør den etter hver endring i lagringen i `uhu.js`.

Bakgrunn: 13. desember 2026 ble en rekord på rundt 120 etasjer i stabletårnet skrevet over av en iPad som spilte som samme ugle og bare kjente den gamle rekorden på 66.

## Gaver

En gave legges i `uhu_gifts`. Mottakeren henter gaven (`uhu_claim_gifts`) neste gang spillet åpnes. Da kan ikke en gave bli overskrevet hvis mottakeren spiller samtidig på en annen enhet.

## Sanntid og pålogget-status

Spill med kamp mellom to enheter bruker Supabase Realtime (Broadcast og Presence) gjennom `site/kit/sanntid.js`. Det går utenom databasen: ingen tabeller, ingen endring i `supabase/schema.sql`.

Regler for personvern:

- **Hvem som er inne, vises bare i lobbyen til spillet**, ikke på forsiden og ikke i andre spill. I Blokkert blir man synlig når man trykker Kamp, og usynlig når man går tilbake.
- **Ingenting lagres.** Verken hvem som var inne, når de var det, eller hvem som spilte mot hvem. Det finnes ikke noe «sist sett».
- **Bare kallenavn og ugleutseende sendes** om spilleren, sammen med det spillet trenger (i Blokkert: brettet, straffrader og hvem som tapte).
- **Rommet finnes ved hjelp av familiekoden.** Navnet på rommet er et avtrykk (SHA-256) av familiekoden og spillets navn. Koden selv sendes ikke som romnavn. Den som har familiekoden, kan være med, slik som ellers i Uhu.
- **PIN beskytter ikke rommet.** Realtime kan ikke sjekke PIN uten innlogging hos Supabase. En enhet med familiekoden kan altså vise seg med hvilket som helst kallenavn. Det er godtatt så lenge bare familien har koden. Skal resultater fra kamper lagres på en toppliste senere, må dette løses først.

Gratisplanen hos Supabase tåler 200 enheter koblet til samtidig og 100 meldinger i sekundet. En kamp i Blokkert sender omtrent én melding i sekundet per spiller.

## Stige og titler

Topplista i kamp er en stige per familie og spill, og den øverste har en tittel (i Blokkert: Klossmajor). Databasedelen ligger i `supabase/004-stige.sql`. Appen bruker `Uhu.stige`, `Uhu.meldTap`, `Uhu.utfordre`, `Uhu.trekkUtfordring` og `Uhu.titler` i `site/uhu.js`.

- **Taperen melder.** Enheten til den som tapte, melder tapet, med samme sjekk av familiekode og PIN som vanlig lagring. Man kan bare registrere egne tap, aldri egne seire. Dermed trenger ikke databasen å stole på lobbyen, der PIN ikke gjelder.
- **Stigen.** Slår du en som står over deg, tar du plassen, og de imellom rykker ett hakk ned. Nye ugler kommer inn nederst første gang de er med i en kamp.
- **Utfordring med frist.** Den som står rett under den øverste, kan utfordre. Er kampen ikke spilt innen 7 dager, bytter de plass. En kamp mellom de to avgjør utfordringen, uansett hvem som vinner. Fristen gjøres opp neste gang noen leser stigen eller titlene.
- **Det som lagres**, er stillingen: plass, seire og tap for hver ugle. Ingen logg over hver kamp, og ingen tidspunkt. En åpen utfordring lagres med dagen den ble sendt, uten klokkeslett, og slettes når den er avgjort. Dette er det eneste stedet Uhu lagrer en dato knyttet til en ugle.
- **Svakheter som er godtatt:** mister taperen nettet før tapet er meldt, telles ikke kampen. To som samarbeider, kan gi hverandre seire. En ugle uten PIN er like åpen her som ellers.
- **Titler som følger en rekord.** Noen titler har ingen stige, men går til den i familien med høyest rekord i et spill. De står i `REKORDTITLER` i `site/uhu.js` (spill og felt i `pub`), og legges til svaret fra `uhu_titler` i appen. Ingen endring i databasen. Er rekorden lik, deler de tittelen, og titlene kan da være en liste med id-er. Bruk `Uhu.harTittel(titler, spill, id)`. Første rekordtittel: Uhukommelsen i Memory (`memory`, feltet `best`), med hjernelua
- Det som følger med en tittel, for eksempel en lue, lagres ikke som en ting ugla eier. Ting skal aldri forsvinne, og en tittel bytter eier. Det tegnes ut fra `Uhu.titler()`.

Testen `test/stige.test.js` kjører de samme kampene i demomodus og mot den ekte SQL-en.

## Demomodus

Er `site/config.js` tom, bruker `uhu.js` en lokal etterligning av de samme funksjonene i `localStorage` (`uhu-demo-db`). Fint for testing uten database.
