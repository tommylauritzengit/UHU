# Uhu

Familiens spillplattform med ugler. Hver i familien lager sin egen ugle med kallenavn, fjærdrakt, øyne, nebb, hatt og t-skjorte, og spiller ugle-spill på hver sin iPad. Fremgang, gull og topplister deles i familien gjennom en liten database.

## Spill

| Spill | Status | Mappe |
|---|---|---|
| Ugletyven | Spillbart | `site/games/ugletyven/` |
| Uglebarnas stabletårn | Kommer snart | – |
| Ugletantes diskoparty | Kommer snart | – |
| Memory med ugler | Kommer snart | – |

## Mappene

```
site/                 Nettsiden som publiseres (Netlify publiserer denne mappen)
  index.html          Forsiden: familie, ugleprofiler, spilliste
  uhu.js              Felles kode: profil, lagring, gaver, ugletegner
  config.js           Adressen og den offentlige nøkkelen til Supabase
  manifest.webmanifest, icons/   App-ikon og hjemskjerm-oppsett
  games/<spill>/      Ett spill per mappe
supabase/schema.sql   Databaseoppsettet (tabeller og funksjoner)
docs/                 Oppsett og hvordan man lager nye spill
netlify.toml          Forteller Netlify at site/ skal publiseres
```

## Kom i gang

- Første oppsett av database, nettside og iPader: [docs/OPPSETT.md](docs/OPPSETT.md)
- Lage og legge til et nytt spill: [docs/NYTT-SPILL.md](docs/NYTT-SPILL.md)
- Hvordan delene henger sammen: [docs/ARKITEKTUR.md](docs/ARKITEKTUR.md)

## Teste lokalt

Uten utfylt `site/config.js` kjører Uhu i demomodus og lagrer bare i nettleseren. Start en enkel webserver i `site/`:

```
cd site
python3 -m http.server 8000
```

Åpne `http://localhost:8000`.

## Personvern

Uhu lagrer bare kallenavn, hvordan ugla ser ut og spillfremgang. Ingen e-post, alder eller ekte navn. Familiekoden er nøkkelen til familien og deles bare med dem som skal være med.
