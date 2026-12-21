/* ============================================================
   Uhu: hva er nytt
   ------------------------------------------------------------
   Endringshistorikken som spillerne ser. Skrevet for barn og
   foreldre, ikke for kodere. Kodeendringene står i Git.

   Reglene for versjoner og språk står i docs/VERSJONER.md.
   Kort: nyeste øverst. 'uhu' er plattformen, resten er spill
   med samme id som i games/liste.js. Hver endring spillerne
   merker, får en ny versjon her i samme commit som endringen.

   v:      'stor.liten', for eksempel '2.1'
   date:   'ÅÅÅÅ-MM-DD', dagen endringen ble lagt ut
   title:  det viktigste, med få ord
   items:  én til fire korte setninger om det spilleren merker
   ============================================================ */
(function () {
  'use strict';
  const Uhu = window.Uhu;
  if (!Uhu) throw new Error('Uhu: last uhu.js før endringer.js');

  Uhu.CHANGES = {
    uhu: [
      { v: '2.15', date: '2026-12-20', title: 'Virker på eldre iPader', items: [
        'Uhu starter nå også på eldre iPader, som de med iPadOS 15 og 16. Før ble skjermen bare stående med stjernehimmelen.',
        'Får Uhu ikke startet, kommer det en hvit boks med en feilmelding. Ta et bilde av den og vis det til en voksen.'
      ] },
      { v: '2.14', date: '2026-12-19', title: 'Briller og hjernelue', items: [
        'Ugleverkstedet har fått briller som kan vinnes.',
        'Dem vinner du i Memory med ugler, når du finner alle parene på et brett med 24 kort.',
        'Ny tittel: Uhukommelsen. Den som har funnet flest par i Mer og mer i Memory, får hjernelua under «Tittel» i ugleverkstedet.'
      ] },
      { v: '2.13', date: '2026-12-17', title: 'Selvsikre øyne', items: [
        'Ugleverkstedet har fått nye øyne: Selvsikre. Med dem kommer ugla unna med alt.',
        'Dem vinner du i Ugleflukt, når du har flydd 200 steg gjennom skogen.'
      ] },
      { v: '2.12', date: '2026-12-15', title: 'Bli marsboer', items: [
        'Ugleverkstedet har fått en grønn fjærdrakt og en hatt med marsører.',
        'Dem vinner du i Uglebarnas stabletårn, når tårnet når helt til Mars.'
      ] },
      { v: '2.11', date: '2026-12-13', title: 'T-skjorte med gulltårn', items: [
        'Ugleverkstedet har fått en ny t-skjorte: Gulltårn, med stabletårnet i gull.',
        'Den vinner du i Uglebarnas stabletårn.'
      ] },
      { v: '2.10', date: '2026-12-13', title: 'Titler til ugla', items: [
        'Ugleverkstedet har fått en ny fane: Tittel.',
        'Der ligger ting du bare har så lenge du har en tittel, som majorlua til Klossmajoren i Blokkert.',
        'Mister du tittelen, tas tingen av, og hatten du hadde under, kommer fram igjen.'
      ] },
      { v: '2.9', date: '2026-12-13', title: 'Tyveutstyr til ugla', items: [
        'Ugleverkstedet har fått tyvemaske, nisselue, natteravn og gullugle.',
        'Tyvemaska, den stripete skjorta, trollhatten og gullnebbet vinner du i Ugletyven.',
        'Snøugle, natteravn, gullugle, flosshatt, krone og nisselue kjøper du for gull i Tyvebutikken.',
        'Trykk på en låst ting i ugleverkstedet for å se hvordan du får den.'
      ] },
      { v: '2.8', date: '2026-12-13', title: 'Klossespillet heter Blokkert', items: [
        'Spillet som het Klossekampen på forsiden, heter nå Blokkert.',
        'Det er fortsatt ikke ferdig. Du skal kunne spille alene, eller mot en annen ugle.'
      ] },
      { v: '2.7', date: '2026-12-13', title: 'Rekorder som ikke forsvinner', items: [
        'Spiller du som samme ugle på to iPader eller telefoner samtidig, tar Uhu nå vare på rekordene fra begge.',
        'Før kunne den ene skrive over rekorden fra den andre.',
        'Topplista viser hele navnet til uglene, også på telefon.'
      ] },
      { v: '2.6', date: '2026-12-12', title: 'Lyd selv på stille', items: [
        'Lyden i spillene høres nå selv om iPaden eller telefonen står på stille.',
        'Bruk volumknappene for å skru lyden opp eller ned.',
        'Lyden stopper når du legger iPaden bort.'
      ] },
      { v: '2.5', date: '2026-12-12', title: 'Nytt spill på vei', items: [
        'Klossekampen har fått et kort på forsiden. Der skal to ugler spille mot hverandre med klosser.',
        'Spillet er ikke ferdig ennå, og navnet kan bli et annet.'
      ] },
      { v: '2.4', date: '2026-12-12', title: 'Vinn en t-skjorte', items: [
        'Uglebarnas stabletårn er et nytt spill på forsiden.',
        'Det har kommet en ny t-skjorte med et lite stabletårn på. Den vinner du i spillet.',
        'Trykk på den låste t-skjorta i ugleverkstedet, så forteller ugla hvordan du vinner den.'
      ] },
      { v: '2.3', date: '2026-12-12', title: 'Se hva som er nytt', items: [
        'Trykk på «Hva er nytt» nederst på forsiden for å se hva som har skjedd i Uhu og i spillene.',
        'Spillene viser versjonen sin øverst. Trykk på den for å se hva som er nytt i spillet.',
        'Knappen blir gul når det har kommet noe du ikke har sett.'
      ] },
      { v: '2.2', date: '2026-12-12', title: 'Del familiekoden', items: [
        'Familiekoden ligger under «Familiekoden» i menyen til ugla di.',
        'Du kan kopiere koden, eller en ferdig invitasjon til å lime inn i en melding.',
        'Den som blir invitert, kan lime inn hele meldingen der koden skal skrives.'
      ] },
      { v: '2.1', date: '2026-12-12', title: 'Nye t-skjorter', items: [
        'T-skjortene til uglene har fått skuldre, ermer og hals, så de sitter som de skal.'
      ] },
      { v: '2.0', date: '2026-12-12', title: 'Uhu i papir', items: [
        'Hele Uhu er klippet ut i papir, med nye farger og ny skrift.',
        'Hver ugle har fått sin egen fargeklatt.',
        'Nytt ugleverksted der du lager og endrer ugla di.'
      ] },
      { v: '1.0', date: '2026-12-12', title: 'Uhu åpner', items: [
        'Lag en familie, og lag din egen ugle.',
        'Spill på hver deres iPad. Ugla følger med.',
        'Ugletyven er det første spillet.'
      ] }
    ],

    ugletyven: [
      { v: '2.0', date: '2026-12-13', title: 'Ugletyven i papir', items: [
        'Ugletyven har fått samme utseende som resten av Uhu, med store knapper og ny butikk.',
        'Det er ugla di som flyr, med fjærdrakt, hatt og skjorte fra ugleverkstedet. Tyvemaska får den på i spillet.',
        'Kom hjem til eika på natt 1, og vinn tyvemaska til ugla di. Natt 2 og 3 og alle ni stjernene har også premier.',
        'Fjærdrakter og hatter fra Tyvebutikken kan ugla ha på i hele Uhu. Gull, kjøp, stjerner og rekorder er som før.'
      ] },
      { v: '1.1', date: '2026-12-12', title: 'Riktig fart overalt', items: [
        'Ugletyven går nå like fort på alle iPader og telefoner.',
        'Før gikk spillet sakte når iPaden eller telefonen sparte strøm.'
      ] },
      { v: '1.0', date: '2026-12-12', title: 'Ugletyven flytter inn i Uhu', items: [
        'Du spiller som ugla di fra Uhu.',
        'Gull, rekorder og topplista deles med familien.',
        'Gull fra den gamle Ugletyven kan hentes inn.'
      ] }
    ],

    stabletarn: [
      { v: '1.3', date: '2026-12-15', title: 'Helt til Mars', items: [
        'Ved 300 etasjer hopper uglebarna over til Mars.',
        'Der vinner du grønn fjærdrakt og marsører, så ugla di kan bli marsboer.',
        'Det er stjerner og planeter på himmelen hele veien fra månen til Mars.'
      ] },
      { v: '1.2', date: '2026-12-13', title: 'Ny fart på brikkene', items: [
        'Farten øker litt roligere i starten. Toppfarten fra før kommer først ved etasje 50.',
        'Fra etasje 50 til 100 går brikkene bitte litt fortere enn før.',
        'Over 250 etasjer går de litt fortere for hver etasje, så det blir vanskeligere jo høyere du kommer.'
      ] },
      { v: '1.1', date: '2026-12-13', title: 'Vinn gulltårnet', items: [
        'Bygger du tårnet 250 etasjer høyt, vinner du t-skjorta med stabletårnet i gull.',
        'Uglebarna sier fra når det er ti etasjer igjen.'
      ] },
      { v: '1.0', date: '2026-12-12', title: 'Stabletårnet åpner', items: [
        'Stable brikker til et høyt tårn. Trykk når brikken er rett over tårnet.',
        'To uglebarn sitter på brikkene, og ugla di flyr ved siden av og ser på.',
        'Ved 150 etasjer hopper uglebarna over til månen, og du vinner en t-skjorte til ugla di.',
        'Har du vært på månen, kan du velge uendelig tårn og bygge forbi.'
      ] }
    ],

    memory: [
      { v: '1.0', date: '2026-12-19', title: 'Memory med ugler åpner', items: [
        'Snu to kort og finn parene: ugler, trær, nattehimmel og mer fra skogen.',
        'Du starter med 8 liv. Bommer du, mister du ett. Finner du to par på rad, får du ett liv til.',
        'Velg Lett, Middels eller Vanskelig, eller Mer og mer: brettet blir større og større til livene er brukt opp.',
        'Klarer du et brett med 24 kort, vinner du briller til ugla.',
        'Den i familien som finner flest par i Mer og mer, er Uhukommelsen og får hjernelua. Er det likt, deler dere tittelen.'
      ] }
    ],
    diskoparty: [
      { v: '1.0', date: '2026-12-12', title: 'Diskopartyet åpner', items: [
        'Dans med Tante Kaja hjemme i stua hennes.',
        'Pilshow: trykk på pilene når de treffer linjen.',
        'Blinkegulvet: trykk på rutene som lyser.',
        'Tre vanskelighetsgrader, stjerner og toppliste.'
      ] }
    ],

    baketid: [
      { v: '1.0', date: '2026-12-13', title: 'Kjøkkenet åpner', items: [
        'Bak boller, brød, muffins, pepperkaker, sjokoladekake, bløtkake og gulrotkake sammen med Mammaugla.',
        'Mål opp ved å holde inne og slippe ved streken. Rør, kna i takt og la deigen heve.',
        'Ta bakverket ut av ovnen når viseren er på det grønne. Stikk ut pepperkaker, og pynt som du vil.',
        'Server til uglene ved bordet, og samle stjerner for hvert bakverk.'
      ] }
    ],

    blokkert: [
      { v: '1.2', date: '2026-12-13', title: 'Majorlua', items: [
        'Klossmajoren får en majorlue til ugla si.',
        'Lua er din så lenge du står øverst på stigen. Tar noen tittelen, går lua videre til dem.',
        'Du velger selv om ugla skal ha den på. Det gjør du i ugleverkstedet, under Tittel.'
      ] },
      { v: '1.1', date: '2026-12-13', title: 'Stigen og Klossmajoren', items: [
        'Kampene telles nå på en stige. Slår du en som står over deg, tar du plassen.',
        'Den som står øverst, er Klossmajor.',
        'Står du rett under Klossmajoren, kan du utfordre. Da må dere spille innen 7 dager, ellers bytter dere plass.',
        'Stigen ser du når du trykker Kamp.'
      ] },
      { v: '1.0', date: '2026-12-13', title: 'Blokkert er her', items: [
        'Klosser faller ned på brettet. Fyll en hel rad, så forsvinner den.',
        'Styr med knappene nederst: til siden, snu, treigt og fort.',
        'Spill alene, eller trykk Kamp for å se hvem i familien som er inne, og utfordre dem.',
        'I kamp sender du én straffrad til den andre for hver rad du fjerner. Den som får fullt brett, taper.'
      ] }
    ],

    nattflytting: [
      { v: '2.0', date: '2026-12-21', title: 'Nå må dere hjelpe hverandre', items: [
        'Venstre sender uglebarna selv med Fly!-knappen. Vent til høyre sier at veien er klar.',
        'Hos høyre står det en port. Den åpner seg bare mens venstre holder inne spaken. Mens du holder spaken, kan du ikke gjøre noe annet.',
        'Kråkene som angriper høyre, letter fra et reir hos venstre. Bare venstre ser dem lette, så rop «Kråke mot deg!»',
        'Bare høyre får nye greiner. Venstre må be om dem, og høyre gir dem med knappen Gi grein til venstre.',
        'Natta varer 1 minutt og 40 sekunder.'
      ] },
      { v: '1.1', date: '2026-12-21', title: 'Mindre tid og flere kråker', items: [
        'Natta er kortere. Nå har dere 1 minutt og 20 sekunder før sola står opp.',
        'Tar en kråke et uglebarn, flakser det to greiner tilbake, ikke én.',
        'Vanskelig er mye vanskeligere: flere og raskere kråker, ofte to samtidig, og færre greiner.',
        'Middels har også fått litt flere og raskere kråker.'
      ] },
      { v: '1.0', date: '2026-12-20', title: 'Første prøve med to iPader', items: [
        'Legg to iPader side om side. Uglebarna flyr fra det gamle treet på den ene til det nye reiret på den andre, over kanten.',
        'Hver av dere passer sin skjerm: trykk der det mangler en grein, og trykk på kråkene så de flyr bort.',
        'Tar en kråke et uglebarn, flakser det én grein tilbake. Send hjelperugla di over når den andre trenger det.',
        'Dette er en prøve. Si fra om det er morsomt, og om uglebarna flyr fint over kanten.'
      ] }
    ],
    rommen: [
      { v: '1.0', date: '2026-12-19', title: 'Ugle på rømmen er her', items: [
        'Ugla di sitter i fengsel! Kom deg ut av cella, hent nøkkelen forbi uglehunden og røm ut døra.',
        'Politiet ser i det gule. Ser de deg, jager de deg og kaster kongler som gjør deg svimmel. Blir du tatt, havner du i cella igjen.',
        'Ta med pengene fra pengekamrene. Hver gang du rømmer, havner du i et strengere fengsel. Fra nivå 3 kan politiet fly.',
        'Styr med pilknapper, eller velg sveip på startskjermen.'
      ] }
    ],

    ugleflukt: [
      { v: '1.1', date: '2026-12-17', title: 'Ingen hvit skjerm', items: [
        'Spillet kunne stoppe og bli hvitt på iPad når man hadde flydd langt. Det er rettet.'
      ] },
      { v: '1.0', date: '2026-12-17', title: 'Ugleflukt er her', items: [
        'Fly gjennom skogen ett steg om gangen. Pass deg for kråker og flaggermus, og hopp på stokkene over bekken.',
        'Ugla kan fly fram, til siden og to steg tilbake. Kråkene og flaggermusene skifter fart, og jo lenger du kommer, jo vanskeligere blir det.',
        'Styr med sveip på skjermen, eller velg pilknapper på startskjermen.',
        'Klarer du 200 steg, vinner du selvsikre øyne til ugla.'
      ] }
    ]
  };
})();
