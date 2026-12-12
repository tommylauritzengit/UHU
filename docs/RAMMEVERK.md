# Rammeverket: slik bygges alt i Uhu

Alle spill og sider i Uhu bygges på de samme tre lagene. Da er ugla, profilen og utseendet likt overalt, og et nytt spill trenger bare å inneholde selve spillet.

| Lag | Fil | Hva det gir |
|---|---|---|
| Kjernen | `site/uhu.js` | Familie, ugleprofil, lagring, gaver, ugletegneren og uglekatalogen |
| Spillskallet | `site/kit/spill.js` | `Uhu.startGame`, topplinje, resultat, toppliste, meldinger fra ugla, konfetti |
| Utseendet | `site/kit/uhu.css` og `site/kit/tokens.css` | Byggeklossene og alle farger, streker, skrifter og mål |
| Spillisten | `site/games/liste.js` | Alle spill med navn, status og tegning. Forsiden og designguiden leser den |
| Hva er nytt | `site/endringer.js` | Endringshistorikken spillerne ser, for Uhu og hvert spill. Reglene står i [VERSJONER.md](VERSJONER.md) |

Uhu har ikke noe byggesteg. Filene lastes rett inn i nettleseren.

## Hva som er felles, og hva spillet eier

| Felles for alle spill (rammeverket eier) | Spillets eget |
|---|---|
| Hvem som spiller: `Uhu.me()` | Reglene og spillbrettet |
| Hvordan ugla ser ut: `look`, tegnet med `Uhu.owlSVG` | Egne tegninger inne i spillet |
| Hva ugla eier av utstyr: `owned` | Hva som skal lagres: `defaults` |
| Hvor og når det lagres | Hva familien får se: `pub` |
| Topplinje, resultat, toppliste, meldinger | Lyd og effekter i selve spillet |
| Farger, strek, skrift, knapper | |

## Et spill fra start til slutt

Kopier `site/games/_mal/` til `site/games/<id>/`. Malen er et lite spill (Fjærfangst) som bruker alt under.

```html
<link rel="stylesheet" href="../../kit/uhu.css">
…
<script src="../../config.js"></script>
<script src="../../uhu.js"></script>
<script src="../../kit/spill.js"></script>
<script>
const spill = Uhu.startGame({
  id: 'memory',                         // navnet spillet lagres under
  title: 'Memory med ugler',
  defaults: { best: 0, runder: 0 },     // det spillet husker om hver ugle
  pub: d => ({ best: d.best })          // det familien får se i topplista
});
</script>
```

`Uhu.startGame` gjør dette:

1. Sender spilleren til forsiden hvis ingen ugle er valgt.
2. Lager topplinjen med tilbakeknapp, tittel, poeng og ugla som spiller.
3. Henter spillets lagrede data og fyller inn `defaults` for det som mangler.
4. Henter nyeste versjon av ugla fra databasen, i tilfelle en annen iPad har spilt.

## Det spillet får

| Kall | Hva det gjør |
|---|---|
| `spill.data` | Spillets lagrede data for ugla. Endre verdiene rett i objektet |
| `spill.save()` | Lagrer `spill.data`, og `pub` til topplista. Lagrer lokalt med en gang og sender til databasen like etter |
| `spill.ready` | En Promise som er klar når nyeste data er hentet. Vent på den før første runde hvis spillet avhenger av lagret fremgang |
| `spill.me`, `spill.nick`, `spill.look` | Ugla som spiller |
| `spill.owlSVG()` | Ugla som SVG-tekst, til å sette inn på siden |
| `spill.owlImage(px)` | Ugla som bilde, til spill som tegner på `<canvas>` |
| `Uhu.owlWings(el)` | Vingene til en ugle som er satt inn med `owlSVG`. Gir en funksjon som løfter dem: `0` er inntil kroppen, `90` er rett ut. Til ugler som flyr |
| `spill.setScore('12 fjær')` | Tallet øverst til høyre |
| `spill.say('Uhu!')` | Ugla sier noe kort nederst på skjermen |
| `spill.finish({ title, score, unit, record, text })` | Lagrer og viser resultatet. Gir `'again'` eller `'home'` |
| `spill.showTop({ field, title, unit, low })` | Familiens toppliste, hentet fra `pub` |
| `spill.unlock('hat', 'crown')` | Gir ugla en ny ting fra katalogen, med konfetti |
| `Uhu.unlock('shirt', 'stabletarn')` | Det samme uten feiring, når spillet feirer på sin egen måte. Gir `true` hvis tingen var ny. Ting som bare kan vinnes, får `how` i katalogen (`Uhu.CAT`): teksten ugleverkstedet viser når man trykker på den låste tingen |
| `spill.showNews()` | Viser hva som er nytt i spillet. Skallet legger også versjonen som en knapp øverst |
| `spill.exit()` | Sender ulagrede endringer og går til forsiden |

Uten et spill kan en side bruke `Uhu.ui.sheet`, `Uhu.ui.say` og `Uhu.ui.confetti` direkte. Designguiden gjør det. `Uhu.ui.copy(tekst)` kopierer til utklippstavla og må kalles rett fra et trykk.

## Regler

1. **Én lagring.** Spill lagrer bare gjennom `spill.save()`. Ingen egne profiler, ingen egen `localStorage` for fremgang.
2. **`id` endres aldri** etter at noen har spilt. Det er nøkkelen til gullet og rekordene deres.
3. **Gamle data skal alltid virke.** Nye felt får en verdi i `defaults`. Felt som er i bruk, får ikke ny betydning. Må noe gjøres om, skrives en liten overgang som leser det gamle og lagrer det nye.
4. **Lagre når noe viktig skjer**, ikke bare når spillet avsluttes. iPaden kan legges bort når som helst.
5. **Ugla tegnes av `Uhu.owlSVG`.** Ingen spill tegner sin egen utgave av spillerens ugle.
6. **Utseendet kommer fra `kit/`.** Ingen farger, streker eller skrifter skrives som tall i et spill. Se [DESIGNGUIDE.md](DESIGNGUIDE.md).
7. **Det spillerne merker, skrives ned.** Hver slik endring får ny versjon og et innslag i `site/endringer.js`. Se [VERSJONER.md](VERSJONER.md).
8. **Bare kallenavn, ugleutseende og spillfremgang lagres.** Ingen ekte navn, alder, bilder eller fritekst fra barna utover kallenavnet.
9. **Ingenting hentes fra andre nettsteder.** Skrifter og kode ligger i repoet. Det eneste Uhu snakker med, er sin egen database.

## Vise spillet på forsiden

I `site/games/liste.js`, i listen `Uhu.GAMES`:

```js
{ id:'memory', title:'Memory med ugler', desc:'…', status:'live', file:'games/memory/index.html', art:'memory', tags:'memory huske kort par' }
```

Spillet står der allerede som `status:'soon'` hvis det er planlagt. Da endres bare `status` til `'live'`, og `file` legges til.

`art` er navnet på en tegning i `ART` i samme fil. Tegningene er papirklipp i 320 x 200 med farger fra tokens.

## Sjekkliste før et spill legges ut

- Bygget på `_mal`, med `Uhu.startGame`
- Virker på iPad, stående og liggende
- Alt som kan trykkes er minst 56 punkter høyt
- Ingen lyd før første trykk (Safari krever det)
- Lagrer underveis med `spill.save()`
- Testet i demomodus (tomme verdier i `config.js` lokalt, ikke i Git)
- Testet med en ugle som har gamle data fra forrige versjon av spillet
- Ny versjon og innslag i `site/endringer.js`

## Ikke bestemt ennå

| Spørsmål | Status |
|---|---|
| Felles gull på tvers av spill | Ugletyven har egen lommebok i dag. Rammeverket har ingen felles lommebok ennå. Bør avgjøres før spill nummer to får gull |
| Ugletyven over på `kit/` | Forsiden er bygget om. Ugletyven har fortsatt sitt gamle utseende og henter en skrift fra Google. Flyttes over uten at gull og rekorder går tapt |
