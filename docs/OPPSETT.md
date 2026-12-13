# Oppsett av Uhu

Tre gratis tjenester: **GitHub** (koden), **Supabase** (databasen) og **Netlify** (nettsiden). Rekkefølgen under fungerer best.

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

## 3. Nettsiden på Netlify

1. Lag en gratis konto på netlify.com og logg inn med GitHub.
2. Velg å importere et prosjekt fra GitHub og velg repoet `uhu`.
3. Netlify leser `netlify.toml` og publiserer mappen `site`. Det trengs ingen byggekommando.
4. Gi nettstedet et navn under innstillingene, for eksempel `uhu-familien`. Adressen blir da `https://uhu-familien.netlify.app`.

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

- **Pause ved lite bruk:** Supabase setter gratisprosjekter på pause etter en uke uten aktivitet. Trykk **Resume project** i Supabase for å starte igjen. Dataene beholdes.
- **Endre databasen:** nye endringer legges som egne filer i `supabase/` og kjøres i SQL Editor. Ikke endre `schema.sql` etter at den er kjørt; legg heller til en ny fil, for eksempel `supabase/002-ny-funksjon.sql`.
- **Slette en familie:** i Supabase, **Table Editor**, tabellen `uhu_families`. Uglene og gavene slettes automatisk med den.
