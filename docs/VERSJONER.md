# Versjoner og «Hva er nytt»

Uhu har to historikker, for to ulike lesere.

| Historikk | Hvem leser | Hvor |
|---|---|---|
| Hva er nytt | Spillerne og foreldrene | `site/endringer.js`. Vises på forsiden og i spillene |
| Git | Den som koder | Commit-meldingene i repoet |

Dette dokumentet er reglene for den første. Claude følger dem ved hver endring og avgjør selv om endringen er liten eller stor.

## Hva som har versjon

- **Uhu**, altså plattformen: forsiden, uglene, ugleverkstedet, familie og PIN, utseendet og alt i rammeverket som spillerne merker. Id-en i `endringer.js` er `uhu`.
- **Hvert spill** har sin egen versjon, under samme id som i `site/games/liste.js`.

En endring i rammeverket som merkes i alle spill, er en ny versjon av Uhu, ikke av hvert spill.

## Liten, stor eller ingen

Versjonen skrives `stor.liten`, for eksempel `2.3`.

| Type | Når | Tallet |
|---|---|---|
| Liten | Spilleren kan fortsette som før, men noe er nytt, bedre eller rettet: nye småting, justert utseende, en feil som er borte | `2.3` blir `2.4`. Etter `2.9` kommer `2.10` |
| Stor | Spilleren må oppdage eller lære noe nytt: en ny måte å spille på, et helt nytt utseende, en ny måte å komme inn på, eller noe som endrer det som er lagret | `2.4` blir `3.0` |
| Ingen | Spilleren merker ingenting: opprydding i koden, dokumentasjon, feil ingen har sett | Bare Git |

En enkel prøve:

- Ville et barn sagt «se, det er nytt»? Da er den **liten**.
- Ville et barn sagt «oi, det er helt annerledes» eller spurt «hvordan gjør jeg det nå»? Da er den **stor**.

Flere regler:

- Første utgave som legges ut på Uhu, er `1.0`.
- Flere endringer som legges ut samtidig, er én versjon. Er én av dem stor, er versjonen stor.
- I tvil mellom liten og ingen: lag en liten. Det er bedre at historikken har en linje for mye enn at noe endrer seg uten forklaring.
- I tvil mellom liten og stor: lag en liten. En stor versjon skal være sjelden.

Eksempler fra historikken:

| Endring | Ble | Hvorfor |
|---|---|---|
| Hele Uhu fikk nytt utseende | Uhu 2.0 | Helt annerledes å se på |
| Nye t-skjorter på uglene | Uhu 2.1 | Noe er penere, alt virker som før |
| Familiekoden kan kopieres og deles | Uhu 2.2 | En ny småting |
| Diskopartyet lagt ut | Diskoparty 1.0 | Første utgave |
| Ny t-skjorte som vinnes i et spill | Uhu 2.4 | En ny småting i ugleverkstedet |
| Dokumentasjonen oppdatert | Ingen | Spilleren merker ingenting |

## Slik skrives et innslag

```js
{ v: '2.2', date: '2026-12-12', title: 'Del familiekoden', items: [
  'Familiekoden ligger under «Familiekoden» i menyen til ugla di.',
  'Du kan kopiere koden, eller en ferdig invitasjon til å lime inn i en melding.'
] }
```

- Nyeste innslag står øverst.
- Tittelen er to til fem ord om det viktigste.
- Ett til fire punkter, én setning hver.
- Skriv det spilleren merker eller kan gjøre, ikke det som er gjort i koden. «Gullet ditt forsvinner ikke lenger når du bytter iPad», ikke «rettet feil i lagringen».
- Du-form og vanlige ord. Ingen kodeord.
- Datoen er dagen endringen legges ut.
- Gamle innslag endres ikke, bortsett fra skrivefeil.

## Arbeidsflyten

1. Gjør endringen.
2. Avgjør om den er liten, stor eller ingen.
3. Legg innslaget øverst i riktig liste i `site/endringer.js`, i samme commit som endringen.
4. Start commit-meldingen med navn og versjon: `Uhu 2.4: …` eller `Diskoparty 1.1: …`. Resten av meldingen er for koderen.
5. Si i svaret til Tommy hvilken versjon det ble. Ved stor versjon: si hvorfor.

Et nytt spill får sin egen liste i `endringer.js` med `1.0` den dagen det legges ut.

## Slik vises det

- **Forsiden:** knappen «Hva er nytt» nederst, med en fane for Uhu og en for hvert spill. Knappen er gul når det har kommet noe enheten ikke har sett.
- **Spill på rammeverket:** versjonen står som en liten knapp øverst og åpner historikken til spillet. Et spill kan også kalle `spill.showNews()` selv.
- **Hva som huskes:** enheten husker hvilke versjonsnumre den har sett, i nettleseren (`uhu-sett`). Ingenting om dette lagres i databasen.
