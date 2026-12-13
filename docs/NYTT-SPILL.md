# Lage et nytt spill i Uhu

Hvert spill er en egen side i `site/games/<id>/index.html`, bygget på rammeverket. Les [RAMMEVERK.md](RAMMEVERK.md) og [DESIGNGUIDE.md](DESIGNGUIDE.md) først.

## 1. Kopier malen

Kopier mappen `site/games/_mal/` til `site/games/<id>/`, for eksempel `site/games/memory/`.

Malen er et lite spill som virker (Fjærfangst). Alt mellom `SPILLET STARTER HER` og `SPILLET SLUTTER HER` byttes ut. Resten er likt i alle spill.

## 2. Gi spillet navn og lagring

```js
const spill = Uhu.startGame({
  id: 'memory',                         // endres aldri etter at noen har spilt
  title: 'Memory med ugler',
  defaults: { best: 0, runder: 0 },     // det spillet husker om hver ugle
  pub: d => ({ best: d.best })          // det familien får se i topplista
});
```

Da har spillet topplinje, ugla som spiller, lagring og vei tilbake til forsiden.

## 3. Lag spillet

- Les og endre `spill.data`, og kall `spill.save()` når noe viktig skjer.
- Vis poeng underveis med `spill.setScore('3 par')`.
- Avslutt en runde med `spill.finish({ score, unit, record })`.
- Vis topplista med `spill.showTop({ field: 'best' })`.
- Bruk byggeklossene fra `kit/uhu.css` til knapper, kort og bobler. Farger hentes med `var(--mose)` og lignende.
- La spillet gå med `Uhu.loop`, så det går like fort på alle enheter. Regn med tid (`dt`) eller tell steg i `step`, aldri bilder.
- Lag lyd med `Uhu.audio()`, kalt fra et trykk. Da høres lyden også når enheten står på stille.

Hele listen over kall står i [RAMMEVERK.md](RAMMEVERK.md).

## 4. Vis spillet på forsiden

I `site/games/liste.js`, i listen `Uhu.GAMES`:

```js
{ id:'memory', title:'Memory med ugler', desc:'…', status:'live', file:'games/memory/index.html', art:'memory', tags:'memory huske kort par' }
```

Spillet står der allerede som `status:'soon'` hvis det er planlagt. Da endres bare `status` til `'live'`, og `file` legges til.

`art` er navnet på en tegning i `ART` i samme fil.

## 5. Skriv hva som er nytt

Legg spillet inn i `site/endringer.js` med versjon `1.0` og noen korte setninger om hva man gjør i spillet. Reglene står i [VERSJONER.md](VERSJONER.md). Skallet viser versjonen øverst i spillet av seg selv.

## 6. Lag en testversjon

Et nytt spill prøves som testversjon før det legges i `main`. `verktoy/testversjon.py` lager spillet som én fil, med alt fra `kit/` lagt inn, tom `config.js` (demomodus) og en testugle som er valgt fra start. Filen legges ut som Claude-artefakt. Den snakker ikke med familiens database.

```
python3 verktoy/testversjon.py . <id> ut/<id>-test/index.html
```

## 7. Sjekkliste

- Virker på iPad, stående og liggende
- Alt som kan trykkes er minst 56 punkter høyt
- Ingen lyd før første trykk (Safari krever det)
- Lyden lages med `Uhu.audio()`, og høres på en iPhone eller iPad som står på stille
- Går like fort med strømsparing på (30 bilder i sekundet) som uten
- Lagrer underveis med `spill.save()`
- Følger de fem reglene i designguiden
- Testet i demomodus (tomme verdier i `config.js` lokalt, ikke i Git)
