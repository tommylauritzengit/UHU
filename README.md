# Uhu

Familiens spillplattform med ugler. Hver i familien lager sin egen ugle med kallenavn, fjærdrakt, øyne, nebb, hatt og t-skjorte, og spiller ugle-spill på hver sin iPad. Fremgang, gull og topplister deles i familien gjennom en liten database.

Uhu ligger på https://uhu.uglefamilien.workers.dev.

## Spill

| Spill | Status | Mappe |
|---|---|---|
| Ugletyven | Spillbart | `site/games/ugletyven/` |
| Uglebarnas stabletårn | Spillbart | `site/games/stabletarn/` |
| Tante Kajas diskoparty | Spillbart: Pilshow og Blinkegulvet | `site/games/diskoparty/` |
| Memory med ugler | Kommer snart | – |

## Mappene

```
site/                 Nettsiden som publiseres (Cloudflare legger ut denne mappen)
  index.html          Forsiden: familie, ugleprofiler, ugleverksted
  uhu.js              Kjernen: profil, lagring, gaver, ugletegner
  kit/                Rammeverket alle spill og sider bygges på
    tokens.css        Alle farger, streker, skrifter og mål på ett sted
    uhu.css           Byggeklossene: knapper, kort, bobler, ark
    spill.js          Spillskallet: Uhu.startGame, resultat, toppliste
    fonts/            Skriftene, så ingenting hentes fra andre nettsteder
  designguide/        Den levende designguiden (vises på /designguide/)
  endringer.js        Hva er nytt: endringshistorikken spillerne ser
  config.js           Adressen og den offentlige nøkkelen til Supabase
  manifest.webmanifest, icons/   App-ikon og hjemskjerm-oppsett
  _headers            Svarhoder som Cloudflare setter på filene
  games/liste.js      Spillisten: alle spill med navn, status og tegning
  games/<spill>/      Ett spill per mappe
  games/_mal/         Malen nye spill kopieres fra
supabase/             Databaseoppsettet: schema.sql og nummererte endringer
docs/                 Oppsett, rammeverk, designguide og arkitektur
wrangler.jsonc        Forteller Cloudflare at site/ skal legges ut
netlify.toml          Fra den gamle nettsiden hos Netlify. Brukes ikke lenger
CLAUDE.md             Faste regler for Claude når det jobbes i repoet
```

## Kom i gang

- Første oppsett av database, nettside og iPader: [docs/OPPSETT.md](docs/OPPSETT.md)
- Rammeverket alle spill bygges på: [docs/RAMMEVERK.md](docs/RAMMEVERK.md)
- Hvordan Uhu skal se ut: [docs/DESIGNGUIDE.md](docs/DESIGNGUIDE.md), og den levende guiden i `site/designguide/`
- Lage og legge til et nytt spill: [docs/NYTT-SPILL.md](docs/NYTT-SPILL.md)
- Versjoner og «Hva er nytt»: [docs/VERSJONER.md](docs/VERSJONER.md)
- Hvordan delene henger sammen: [docs/ARKITEKTUR.md](docs/ARKITEKTUR.md)

## Teste lokalt

`site/config.js` peker på familiens ekte database. Tøm verdiene `url` og `anonKey` lokalt mens du tester, så kjører Uhu i demomodus og lagrer bare i nettleseren. Legg ikke den tomme filen i Git. Start en enkel webserver i `site/`:

```
cd site
python3 -m http.server 8000
```

Åpne `http://localhost:8000`. Designguiden ligger på `http://localhost:8000/designguide/`, og spillmalen på `http://localhost:8000/games/_mal/`.

## Personvern

Uhu lagrer bare kallenavn, hvordan ugla ser ut og spillfremgang. Ingen e-post, alder eller ekte navn. Familiekoden er nøkkelen til familien og deles bare med dem som skal være med.
