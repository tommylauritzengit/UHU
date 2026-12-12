# Lage et nytt spill i Uhu

Hvert spill er en egen side i `site/games/<id>/index.html`. Spillet får ugla, lagring og topplister gjennom `uhu.js`.

## 1. Lag mappen og siden

```
site/games/memory/index.html
```

Ta med disse linjene før spillets egen kode:

```html
<script src="../../config.js"></script>
<script src="../../uhu.js"></script>
<script>
  if (!Uhu.me()) location.replace('../../index.html');  // ingen ugle valgt: tilbake til forsiden
</script>
```

## 2. Bruk ugla og lagring

| Kall | Hva det gjør |
|---|---|
| `Uhu.me()` | Ugla som spiller: `{ id, nick, data: { look, owned, games, pub } }` |
| `Uhu.owlSVG(look)` | Tegner ugla som SVG-tekst. Bruk `Uhu.me().data.look` |
| `Uhu.game('memory')` | Spillets lagrede data for denne ugla, eller `null` første gang |
| `Uhu.saveGame('memory', data, pub)` | Lagrer spillets data. `pub` er det familien skal se, for eksempel `{ best: 12 }` |
| `Uhu.flush()` | Sender ulagrede endringer med en gang, for eksempel før man går tilbake til forsiden |
| `Uhu.refresh()` | Henter nyeste versjon av ugla fra databasen |
| `Uhu.listProfiles()` | Alle uglene i familien med `nick`, `look` og `pub`, til topplister |
| `Uhu.sendGift(tilId, 'memory', antall)` / `Uhu.claimGifts('memory')` | Gaver mellom ugler |

`saveGame` lagrer lokalt med en gang og sender til databasen like etter, så den kan kalles ofte.

## 3. Lenke tilbake

Gi spillet en knapp tilbake til forsiden:

```js
Uhu.flush(); location.href = '../../index.html';
```

## 4. Vis spillet på forsiden

I `site/index.html`, i listen `GAMES`:

```js
{ id:'memory', title:'Memory med ugler', desc:'…', status:'live', file:'games/memory/index.html', art:'memory', tags:'memory huske kort par' }
```

`art` er navnet på en tegning i `ART` i samme fil. Et nytt spill uten egen tegning kan bruke en av de eksisterende til å begynne med.

## 5. Sjekkliste

- Fungerer på iPad i både stående og liggende format
- Ingen lyd før første trykk (Safari krever det)
- Lagrer med `Uhu.saveGame` når noe viktig skjer, ikke bare når spillet avsluttes
- Testet i demomodus (tom `config.js`) før publisering
