# Rammeverket: slik bygges alt i Uhu

Alle spill og sider i Uhu bygges på de samme tre lagene. Da er ugla, profilen og utseendet likt overalt, og et nytt spill trenger bare å inneholde selve spillet.

| Lag | Fil | Hva det gir |
|---|---|---|
| Kjernen | `site/uhu.js` | Familie, ugleprofil, lagring, gaver, ugletegneren og uglekatalogen |
| Spillskallet | `site/kit/spill.js` | `Uhu.startGame`, topplinje, resultat, toppliste, meldinger fra ugla, konfetti, spilløkka (`Uhu.loop`) og lyden (`Uhu.audio`) |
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
| Klokka spillet går etter: `Uhu.loop` | |
| Veien ut for lyden, også når enheten står på stille: `Uhu.audio` | |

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
5. Holder `spill.data` oppdatert hvis en annen enhet lagrer noe på samme ugle mens spillet er åpent.

## Det spillet får

| Kall | Hva det gjør |
|---|---|
| `spill.data` | Spillets lagrede data for ugla. Endre verdiene rett i objektet, og kall `spill.save()` med en gang. Innholdet kan bli byttet ut når en annen enhet har lagret, så les fra `spill.data` hver gang i stedet for å ta vare på deler av det |
| `spill.save()` | Lagrer det spillet har endret i `spill.data`, og `pub` til topplista. Lagrer lokalt med en gang og sender til databasen like etter. Det en annen enhet har lagret i mellomtiden, blir stående |
| `spill.ready` | En Promise som er klar når nyeste data er hentet. Vent på den før første runde hvis spillet avhenger av lagret fremgang |
| `spill.me`, `spill.nick`, `spill.look` | Ugla som spiller |
| `spill.owlSVG()` | Ugla som SVG-tekst, til å sette inn på siden |
| `spill.owlImage(px)` | Ugla som bilde, til spill som tegner på `<canvas>` |
| `Uhu.owlSVG(look, { mask: farge })` | Ugla med tyvemaske i en farge, uansett hvilke øyne den har. Ugletyven bruker det |
| `Uhu.owlWings(el)` | Vingene til en ugle som er satt inn med `owlSVG`. Gir en funksjon som løfter dem: `0` er inntil kroppen, `90` er rett ut. Til ugler som flyr |
| `spill.setScore('12 fjær')` | Tallet øverst til høyre |
| `spill.say('Uhu!')` | Ugla sier noe kort nederst på skjermen |
| `spill.finish({ title, score, unit, record, text })` | Lagrer og viser resultatet. Gir `'again'` eller `'home'` |
| `spill.showTop({ field, title, unit, low })` | Familiens toppliste, hentet fra `pub`. Med `fields: [{ field, label, unit, low }]` får lista en fane per tall |
| `spill.unlock('hat', 'crown')` | Gir ugla en ny ting fra katalogen, med konfetti |
| `Uhu.unlock('shirt', 'stabletarn')` | Det samme uten feiring, når spillet feirer på sin egen måte. Gir `true` hvis tingen var ny. Ting som bare kan vinnes, får `how` i katalogen (`Uhu.CAT`): teksten ugleverkstedet viser når man trykker på den låste tingen |
| `Uhu.loop({ step, draw, hz })` | Spilløkka. `step()` kalles 60 ganger i sekundet uansett skjerm, `draw(dt)` én gang per bilde med sekunder siden forrige bilde. Gir `{ stop() }`. Se «Fart og lyd» |
| `Uhu.audio()` | Sidens ene `AudioContext`, satt opp så lyden spiller selv om enheten står på stille. Kalles fra et trykk. Gir `null` hvis nettleseren ikke kan lage lyd |
| `spill.showNews()` | Viser hva som er nytt i spillet. Skallet legger også versjonen som en knapp øverst |
| `spill.exit()` | Sender ulagrede endringer og går til forsiden |

Uten et spill kan en side bruke `Uhu.ui.sheet`, `Uhu.ui.say` og `Uhu.ui.confetti` direkte. Designguiden gjør det. `Uhu.ui.sheet` tar også `wide` (bredt ark til lister), `wait` (millisekunder før knappene virker, til ark som kommer mens fingeren ligger på skjermen) og `mask` (tyvemaske på ugla i arket). Arket kan lukkes fra koden med `.close(id)` på det `sheet` gir tilbake. `Uhu.ui.copy(tekst)` kopierer til utklippstavla og må kalles rett fra et trykk.

## Fart og lyd

To ting er like i alle spill, fordi enhetene ikke er like.

**Spillet går etter klokka, ikke etter skjermen.** En skjerm viser 60 bilder i sekundet på de fleste enheter, 120 på noen, og bare 30 når iPhone eller iPad sparer strøm. Et spill som flytter seg et fast stykke per bilde, går da i halv eller dobbel fart. `Uhu.loop` løser det på to måter, og spillet velger én:

```js
// 1. Regn med tid. dt er sekunder siden forrige bilde.
Uhu.loop({ draw: dt => { brikke.x += fart * dt; tegn(); } });

// 2. Tell steg. step kalles 60 ganger i sekundet uansett skjerm. draw bare tegner.
Uhu.loop({ step: () => { runde++; ugle.y += ugle.vy; }, draw: tegn });
```

- Alt som endrer spillet, ligger i `step` eller regnes med `dt`. `draw` skal kunne kalles 30 eller 120 ganger i sekundet uten at spillet endrer fart.
- Spill som følger musikk, bruker lydklokka (`ac.currentTime`), slik Diskopartyet gjør.
- `requestAnimationFrame` brukes ikke direkte til noe som endrer spillet.

**Lyden går gjennom `Uhu.audio()`.** Den gir sidens ene `AudioContext`.

```js
function pling() {
  const ac = Uhu.audio(); if (!ac) return;   // kalles fra et trykk
  …
}
```

- Lyden i spillene spiller selv om iPaden eller telefonen står på stille. Volumknappene virker som før. Musikk fra andre apper stopper når spillet lager lyd.
- Spill lager aldri sin egen `AudioContext`.
- Første kall må komme fra et trykk (`click`, `pointerup`, `touchend` eller en tast). Kall den igjen ved senere trykk: da vekkes lyden hvis nettleseren har stoppet den.
- Når siden legges bort, stopper `Uhu.audio` lyden. Den starter igjen ved neste trykk som kaller `Uhu.audio()`.
- Safari eldre enn 16.4 kan ikke overstyre stillebryteren. Der følger lyden bryteren.

## Duell: to ugler mot hverandre

Et spill for to i familien bygger ikke lobby, utfordring, resultat og stige selv. Det kommer fra `Uhu.duell` i `site/kit/duell.js`, som lastes etter `spill.js` og `sanntid.js`. Blokkert er eksempelet.

```js
const duell = Uhu.duell({
  spill,                                   // det Uhu.startGame ga
  lobby: document.getElementById('lobby'), // her tegner rammeverket lobbyen og stigen
  tittel: { navn: 'Klossmajor', bestemt: 'Klossmajoren', felt: 'major',
            ting: { plass: 'tittel', id: 'major', merke: 'Majorlue!', tekst: 'Majorlua er din …' } },
  tekst: { vant: nick => 'Brettet til ' + nick + ' ble fullt.', tapte: 'Brettet ditt ble fullt.' },
  tilLobby() { … },      // vis skjermen der lobbyen ligger
  start(mot) { … },      // kampen begynner. mot = { key, nick, look }
  stopp() { … },         // kampen er slutt uten at jeg tapte selv: stans spillet
  endret() { … },        // stigen eller ugla er endret: tegn menyen på nytt
  lyd(navn) { … },       // 'utfordret', 'seier' eller 'tap'
  pa: { straff(d) { … } }   // spillets egne meldinger fra motstanderen
});
```

| Spillet kaller | Hva som skjer |
|---|---|
| `duell.apne()` | Åpner lobbyen. Først da blir ugla synlig for de andre |
| `duell.lukk()` | Går ut av lobbyen. Ugla blir usynlig igjen |
| `duell.send('straff', { n: 2 })` | Sender til motstanderen i kampen som pågår |
| `duell.tapte()` | Jeg tapte: motstanderen får vite det, tapet meldes til stigen, og resultatet vises |
| `duell.iKamp()` | `true` mens en kamp pågår |
| `duell.utfordretAv()` | `{ nick, igjen, dager }` hvis noen har utfordret ugla om tittelen, ellers `null` |
| `duell.hentStige()` | Henter stigen på nytt. Kall den når spillet åpnes, så ugla får vite om tittelen har byttet eier |

Det rammeverket gjør selv:

- Lobbyen med «Hvem er her?», utfordring med ja og nei, og beskjed når den andre ikke svarer.
- Resultatet for begge, og «Ny kamp» tilbake til lobbyen. Den som går ut midt i en kamp, taper. Blir kontakten borte, stopper kampen uten vinner.
- Stigen for spillet (spillets `id`), tittelen til den øverste, utfordring med 7 dagers frist, og tingen som følger tittelen.
- Meldingene i `pa` kommer bare fram hvis de er fra motstanderen i kampen som pågår. Innholdet må spillet fortsatt sjekke selv.

Det spillet må huske:

- `defaults` må ha feltet som står i `tittel.felt`, med `false` som standard. Der husker ugla om den hadde tittelen sist.
- Hver enhet kjører sitt eget spill. Send bare hendelser, og ikke oftere enn noen ganger i sekundet.
- Den som taper, er den som sier fra (`duell.tapte()`). Et spill der begge kan mene at de vant, må avgjøres slik at nøyaktig én enhet taper.

## To enheter samtidig: sanntid

`Uhu.duell` bygger på `Uhu.sanntid`. Spill som bare skal ha lobby og kamp, trenger ikke å bruke `Uhu.sanntid` direkte.


Spill der to ugler spiller mot hverandre, bruker `Uhu.sanntid` fra `site/kit/sanntid.js`. Filen lastes etter `spill.js`, bare i spill som trenger den. Blokkert er eksempelet.

```js
const rom = Uhu.sanntid({ rom: 'blokkert', nokkel: spill.me.id });
rom.on('tilstand', t => …);     // 'kobler', 'inne' eller 'ute'
rom.on('inne', liste => …);     // hvem som er i rommet nå: [{ key, nick, look, … }]
rom.on('straff', data => …);    // egne hendelser fra de andre
rom.vis({ nick: spill.nick, look: spill.look });   // vis meg for de andre
rom.send('straff', { til, n: 2 });                 // til alle andre i rommet
rom.lukk();                                        // gå ut
```

- Hver enhet kjører sitt eget spill. Bare hendelser sendes, aldri hele spillet bilde for bilde.
- Alle i rommet får alt som sendes. Legg derfor ved hvem meldingen er til, og sjekk det hos mottakeren.
- Det som kommer inn, er ikke til å stole på: sjekk tall og tekst før de brukes. Utseendet til en annen ugle går gjennom `Uhu.cleanLook`, og navn settes inn som tekst.
- Ingenting lagres, og rommet åpnes først når spilleren ber om det (i Blokkert: knappen Kamp). Se «Sanntid og pålogget-status» i [ARKITEKTUR.md](ARKITEKTUR.md).
- Med database går sanntid over Supabase Realtime. I demomodus går den mellom faner i samme nettleser.
- Skal kampene telles, bruker spillet stigen: `Uhu.meldTap(spill, vinner)` fra enheten til den som tapte, og `Uhu.stige(spill)` for å vise den. Den øverste har tittelen. Se «Stige og titler» i [ARKITEKTUR.md](ARKITEKTUR.md). Blokkert er eksempelet.
- Knapper som holdes inne mens man spiller, er `.u-styreknapp` i en `.u-styring`. Brett med ruter tegnes på en `.u-brett`. Begge står i designguiden.

## Regler

1. **Én lagring.** Spill lagrer bare gjennom `spill.save()`. Ingen egne profiler, ingen egen `localStorage` for fremgang.
2. **`id` endres aldri** etter at noen har spilt. Det er nøkkelen til gullet og rekordene deres.
3. **Gamle data skal alltid virke.** Nye felt får en verdi i `defaults`. Felt som er i bruk, får ikke ny betydning. Må noe gjøres om, skrives en liten overgang som leser det gamle og lagrer det nye.
4. **Lagre når noe viktig skjer**, ikke bare når spillet avsluttes. iPaden kan legges bort når som helst.
5. **Ugla tegnes av `Uhu.owlSVG`.** Ingen spill tegner sin egen utgave av spillerens ugle. Spill kan legge utstyr oppå, slik Ugletyven gjør med maska og tyvesekken.
6. **Utseendet kommer fra `kit/`.** Ingen farger, streker eller skrifter skrives som tall i et spill. Se [DESIGNGUIDE.md](DESIGNGUIDE.md).
7. **Det spillerne merker, skrives ned.** Hver slik endring får ny versjon og et innslag i `site/endringer.js`. Se [VERSJONER.md](VERSJONER.md).
8. **Bare kallenavn, ugleutseende og spillfremgang lagres.** Ingen ekte navn, alder, bilder eller fritekst fra barna utover kallenavnet.
9. **Ingenting hentes fra andre nettsteder.** Skrifter og kode ligger i repoet. Det eneste Uhu snakker med, er sin egen database.
10. **Spillet går etter klokka.** All bevegelse og all tidtaking går gjennom `Uhu.loop` eller lydklokka. Ingen spill teller bilder. Se «Fart og lyd».
11. **Lyden går gjennom `Uhu.audio()`** og spiller selv om enheten står på stille. Se «Fart og lyd».
12. **Samme ugle kan spille på to enheter samtidig.** Rammeverket fletter det de lagrer. Når begge har endret det samme tallet, vinner det høyeste. Lagre derfor rekorder slik at høyest er best. Skal lavest være best (for eksempel en tid), må flettingen i `uhu.js` utvides først. Se «Samme ugle på flere enheter» i [ARKITEKTUR.md](ARKITEKTUR.md).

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
- Lyden lages med `Uhu.audio()`, og høres på en iPhone eller iPad som står på stille
- Går like fort med strømsparing på (30 bilder i sekundet) som uten
- Lagrer underveis med `spill.save()`
- Testet i demomodus (tomme verdier i `config.js` lokalt, ikke i Git)
- Testet med en ugle som har gamle data fra forrige versjon av spillet
- Ny versjon og innslag i `site/endringer.js`

## Ting til ugla: vinnes eller kjøpes

Bestemt 2026-12-13. Regelen gjelder alle spill.

- **Bragder vinnes, gull kjøper.** En ting til ugla er enten en premie for noe man har klart, eller en vare man kjøper for gull i et spill. Ingen ting er begge deler.
- Tingen ligger i katalogen (`Uhu.CAT` i `uhu.js`) med `how`: teksten ugleverkstedet viser når man trykker på den låste tingen.
- Spillet gir tingen med `Uhu.unlock(kind, item)` eller `spill.unlock(kind, item)`. Den lagres i `owned` på ugla og kan brukes i hele Uhu.
- Spillet husker selv hvorfor ugla har fått tingen (en stjerne, et kjøp), og gir den på nytt hver gang spillet åpnes hvis ugla mangler den. Da får også ugler som vant eller kjøpte før tingen fantes, tingen sin.
- **Gull hører til spillet.** Hvert spill har sin egen lommebok i sine egne data. Det finnes ikke felles gull på tvers av spill.
- **Det ugla har på seg, bestemmes ett sted.** Fjærdrakt, øyne, nebb, hatt og skjorte er `look` på ugla. Et spill kan la spilleren ta på en ting (`Uhu.save({ look })`), men har ikke sin egen garderobe for de samme tingene. Utstyr som bare finnes i ett spill (maskefarger, spor og pynt i Ugletyven), ligger i spillets egne data.

| Ting | Slik får ugla den |
|---|---|
| Tyvemaske (øyne) | Kom hjem til eika på natt 1 i Ugletyven |
| Stripete skjorte | Kom hjem på natt 2 i Ugletyven |
| Trollhatt | Kom hjem på natt 3 i Ugletyven |
| Gullnebb | Alle ni stjernene i Ugletyven |
| Snøugle, natteravn, gullugle, flosshatt, krone, nisselue | Kjøpes i Tyvebutikken i Ugletyven |
| Stabletårn-t-skjorte | Bygg til månen i Uglebarnas stabletårn |
| Gulltårn (t-skjorte med stabletårnet i gull) | Bygg 250 etasjer i Uglebarnas stabletårn |
| Marsgrønn fjærdrakt og marsører (hatt) | Bygg til Mars, 300 etasjer, i Uglebarnas stabletårn |

### Ting som følger en tittel

En tittel er en vandrepokal: den som står øverst på stigen i et spill, har den. Tingen som følger med, for eksempel majorlua til Klossmajoren, eies aldri og ligger ikke i `owned`.

- I katalogen ligger slike ting under `tittel`, med feltet `tittel` satt til spillets id. Ugla har på seg én av dem om gangen, eller ingen. Den tegnes oppå hatten.
- Ugleverkstedet lar ugla velge tingen bare så lenge tittelen er dens (`Uhu.titler()`). Det er alltid valgfritt å ha den på.
- Mister ugla tittelen, tas tingen av: for ugla på enheten når den hentes (`Uhu.sjekkTitler()`), og for de andre når familien listes opp (`Uhu.listProfiles()`). Hatten under kommer fram igjen av seg selv.
- Spillet tilbyr «Ta den på» når ugla får tittelen, slik som med ting som vinnes.

## Ikke bestemt ennå

| Spørsmål | Status |
|---|---|
| Lyd av og på i alle spill | Ugletyven har en egen knapp under «Mer». De andre spillene har ingen |
