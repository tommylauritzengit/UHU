# Arkitektur

Uhu er en statisk nettside (HTML, CSS og JavaScript uten byggesteg) med Supabase som database.

## Delene

- **Nettsiden** (`site/`) publiseres på Netlify. Hver gang `main` oppdateres på GitHub, publiserer Netlify på nytt.
- **Databasen** (Supabase/Postgres) har tre tabeller: `uhu_families`, `uhu_profiles` og `uhu_gifts`. Tabellene er låst for direkte tilgang (RLS uten regler, og rettigheter fjernet for `anon`).
- **Funksjonene** (`uhu_*` i `supabase/schema.sql`) er den eneste veien inn. De kjøres som `security definer` og sjekker alltid familiekode og PIN.

## Rammeverket

Alle spill bygges på `site/uhu.js` (kjernen), `site/kit/spill.js` (spillskallet) og `site/kit/uhu.css` med `tokens.css` (utseendet). Se [RAMMEVERK.md](RAMMEVERK.md) og [DESIGNGUIDE.md](DESIGNGUIDE.md). Forsiden er bygget på rammeverket. Ugletyven er laget før rammeverket og er ikke flyttet over ennå.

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

`uhu.js` lagrer alltid først lokalt (`uhu-me`) og sender til databasen like etter. Er nettet borte, blir endringen liggende som ulagret og sendes neste gang. Når en ugle åpnes, hentes nyeste versjon fra databasen, med mindre enheten har endringer som ikke er sendt.

## Gaver

En gave legges i `uhu_gifts`. Mottakeren henter gaven (`uhu_claim_gifts`) neste gang spillet åpnes. Da kan ikke en gave bli overskrevet hvis mottakeren spiller samtidig på en annen enhet.

## Demomodus

Er `site/config.js` tom, bruker `uhu.js` en lokal etterligning av de samme funksjonene i `localStorage` (`uhu-demo-db`). Fint for testing uten database.
