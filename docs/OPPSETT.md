# Oppsett av Uhu

Tre gratis tjenester: **GitHub** (koden), **Supabase** (databasen) og **Cloudflare** (nettsiden). Rekkefølgen under fungerer best.

## 1. Databasen i Supabase

1. Lag en gratis konto på supabase.com. Logg gjerne inn med GitHub-kontoen.
2. Lag et nytt prosjekt, for eksempel `uhu`. Velg en region i Europa (Stockholm eller Frankfurt). Finn på et databasepassord og ta vare på det.
3. Når prosjektet er klart: åpne **SQL Editor**, lag en ny spørring, lim inn hele `supabase/schema.sql` og trykk **Run**. Det skal stå «Success».
4. Under **Project Settings** og **API Keys** (eller **API**) kopierer du:
   - **Project URL**, for eksempel `https://abcdefgh.supabase.co`
   - den offentlige nøkkelen, merket **Publishable key** eller **anon public**.

   Bruk aldri nøkkelen merket `secret` eller `service_role`. Den skal aldri inn i koden.

## 2. Koble koden til databasen

Fyll inn `site/config.js`:

```js
window.UHU_CONFIG = {
  url: 'https://abcdefgh.supabase.co',
  anonKey: 'den-offentlige-nøkkelen'
};
```

Den offentlige nøkkelen er laget for å ligge i nettsider. Databasen svarer bare på Uhus egne funksjoner, og de sjekker familiekode og PIN.

## 3. Nettsiden på Cloudflare

1. Lag en gratis konto på cloudflare.com.
2. Gå til **Workers & Pages**, velg **Create application** og importer repoet `UHU` fra GitHub. Gi Cloudflare tilgang bare til dette repoet.
3. Kall Workeren `uhu`. Navnet må være likt `name` i `wrangler.jsonc`.
4. Cloudflare leser `wrangler.jsonc` og legger ut mappen `site`. Det trengs ingen byggekommando.
5. Adressen blir `https://uhu.<kontoens navn>.workers.dev`. Kontoens navn byttes på siden **Workers & Pages**, i boksen **Account details**, med blyanten ved **Subdomain**. Uhu bruker `uglefamilien`, så adressen er `https://uhu.uglefamilien.workers.dev`.
6. Etter et bytte av navn må det publiseres én gang til før den nye adressen svarer.

Etter dette publiseres nettsiden på nytt automatisk hver gang `main` på GitHub endres.

## 4. iPadene

1. Åpne adressen i **Safari**.
2. Trykk på **Del**-knappen og velg **Legg til på Hjem-skjerm**.
3. Første iPad: **Lag ny familie** og skriv ned familiekoden.
4. Andre iPader: **Vi har allerede en familiekode**.
5. Hver lager sin egen ugle. PIN er valgfritt.

## 5. Ta med gullet fra den gamle Ugletyven

1. Åpne den gamle Ugletyven i Claude, velg spilleren og åpne profilvinduet.
2. Trykk **Kopier til Uhu**.
3. I Uhu: åpne Ugletyven med riktig ugle, trykk **Mer** på startskjermen, lim inn under **Hent fra gamle Ugletyven** og trykk **Hent inn**.

Fremgangen slås sammen med det ugla har, så ingenting går tapt.

## 6. Drift

- **Flyttet fra Netlify:** Uhu lå først på `uhu-familien.netlify.app`. Gratisplanen der tåler 20 publiseringer i måneden og legger et «Powered by Netlify»-merke nederst på siden, så Uhu ble flyttet til Cloudflare 2026-12-13.
- **Pause ved lite bruk:** Supabase setter gratisprosjekter på pause etter en uke uten aktivitet. Trykk **Resume project** i Supabase for å starte igjen. Dataene beholdes.
- **Endre databasen:** nye endringer legges som egne filer i `supabase/` og kjøres i SQL Editor. Ikke endre `schema.sql` etter at den er kjørt; legg heller til en ny fil, for eksempel `supabase/002-ny-funksjon.sql`.
- **Slette en familie:** i Supabase, **Table Editor**, tabellen `uhu_families`. Uglene og gavene slettes automatisk med den.
