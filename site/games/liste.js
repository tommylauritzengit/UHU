/* ============================================================
   Uhu: spillisten
   ------------------------------------------------------------
   Alle spill i Uhu står her, og bare her. Forsiden og
   designguiden leser listen. Lastes etter uhu.js.

   status 'live' + file: spillet ligger i games/<id>/index.html
   status 'soon':        vises som "Kommer snart"
   art:                  navnet på en tegning i ART under
   id:                   endres aldri etter at noen har spilt
   ============================================================ */
(function () {
  'use strict';
  const Uhu = window.Uhu;
  if (!Uhu) throw new Error('Uhu: last uhu.js før games/liste.js');

  Uhu.GAMES = [
    { id: 'ugletyven', title: 'Ugletyven', desc: 'Fly gjennom natta, stjel gull og kom deg hjem til ungene før soloppgang.', status: 'live', file: 'games/ugletyven/index.html', art: 'thief', tags: 'tyv gull fly natt' },
    { id: 'stabletarn', title: 'Uglebarnas stabletårn', desc: 'Hjelp uglebarna å stable et tårn helt opp til månen, og vinn en t-skjorte til ugla di.', status: 'live', file: 'games/stabletarn/index.html', art: 'stack', tags: 'stable tårn klosser brikker barn måne' },
    { id: 'diskoparty', title: 'Tante Kajas diskoparty', desc: 'Dans med Tante Kaja i stua hennes. Treff pilene i takt, eller trykk på rutene som lyser.', status: 'live', file: 'games/diskoparty/index.html', art: 'disco', tags: 'disko dans musikk rytme tante kaja pil ruter gulv' },
    { id: 'baketid', title: 'Baketid med mamma', desc: 'Bak boller, brød, kaker, muffins og pepperkaker sammen med Mammaugla. Mål nøyaktig, og ta det ut av ovnen i tide.', status: 'live', file: 'games/baketid/index.html', art: 'bake', tags: 'bake baking kjøkken mamma boller kake bløtkake sjokoladekake gulrotkake muffins pepperkaker brød oppskrift ovn pynte' },
    { id: 'blokkert', title: 'Blokkert', desc: 'Fyll hele rader med klosser. Spill alene, eller ta en kamp mot en annen ugle og send straffrader over.', status: 'live', file: 'games/blokkert/index.html', art: 'duel', tags: 'blokkert blokk klosser blokker kamp duell to mot hverandre rader straff' },
    { id: 'ugleflukt', title: 'Ugleflukt', desc: 'Fly gjennom skogen steg for steg. Pass deg for kråkene, og hopp på stokkene over bekken.', status: 'live', file: 'games/ugleflukt/index.html', art: 'flukt', tags: 'ugleflukt fly skog kråke kråker flaggermus bekk stokk steg hoppe krysse' },
    { id: 'rommen', title: 'Ugle på rømmen', desc: 'Du sitter i fengsel! Snik deg forbi politiet og uglehunden, hent nøkkelen og pengene, og røm.', status: 'live', file: 'games/rommen/index.html', art: 'rommen', tags: 'ugle på rømmen rømme rømming fengsel celle politi uglehund hund nøkkel penger labyrint tyv kongle nivå' },
    { id: 'nattflytting', title: 'Nattflyttingen', desc: 'For to iPader side om side. Hjelp uglebarna å flytte fra det gamle treet til det nye reiret før sola står opp.', status: 'live', file: 'games/nattflytting/index.html', art: 'nattflytting', tags: 'nattflyttingen natt flytte flytting uglebarn reir grein greiner kråke kråker samarbeid sammen to ipader' },
    { id: 'memory', title: 'Memory med ugler', desc: 'Snu to kort og finn parene. Bommer du, mister du et liv. To par på rad gir et liv til.', status: 'live', file: 'games/memory/index.html', art: 'memory', tags: 'memory huske kort par ugler liv' }
  ];

  /* ---------- Tegningene på spillkortene ----------
     Papirklipp i 320 x 200, med den ekte ugletegneren. Farger hentes fra tokens. */
  const K = 'stroke="var(--u-blekk)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const owl = function (look, x, y, s) {
    return Uhu.owlSVG(look).replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" ');
  };
  /* Tante Kaja er rosa. Det er en farge spillerne ikke kan velge, så hun tegnes om her. */
  const kaja = function (x, y, s) {
    return owl({ plumage: 'rust', eyes: 'wink', beak: 'smile', hat: 'none', shirt: 'none' }, x, y, s)
      .split('#D85A30').join('#E86AA6').split('#993C1D').join('#B9447F').split('#F5C4B3').join('#FCD6E7');
  };
  const svg = function (inner) {
    return '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + inner + '</svg>';
  };
  const ART = {
    thief: function () {
      return svg('<rect width="320" height="200" fill="var(--skumring)"/><circle cx="238" cy="60" r="38" fill="var(--mane)" ' + K + '/><path d="M-10 168q60-44 130-16t120-8 90 12v60H-10z" fill="var(--natt)" ' + K + '/>' +
        owl({ plumage: 'night', eyes: 'sleepy', beak: 'hook', hat: 'witch', shirt: 'none' }, 44, 40, 132) +
        '<g ' + K + '><path d="M200 180q-16-42 14-54 30 12 14 54z" fill="var(--gulrot)"/><path d="M205 128l-7-13h30l-7 13" fill="var(--gulrot)"/><circle cx="266" cy="172" r="13" fill="var(--eggeplomme)"/><circle cx="290" cy="150" r="10" fill="var(--eggeplomme)"/></g>');
    },
    stack: function () {
      return svg('<rect width="320" height="200" fill="var(--bekk)"/><path d="M-10 176q170-22 340 0v40H-10z" fill="var(--mose)" ' + K + '/><g ' + K + '><rect x="96" y="128" width="96" height="44" rx="8" fill="var(--tyttebaer)" transform="rotate(-3 144 150)"/><rect x="112" y="86" width="84" height="42" rx="8" fill="var(--eggeplomme)" transform="rotate(4 154 107)"/><rect x="104" y="46" width="72" height="40" rx="8" fill="var(--lyng)" transform="rotate(-5 140 66)"/></g>' +
        owl({ plumage: 'rust', eyes: 'round', beak: 'small', hat: 'none', shirt: 'none' }, 100, 9, 40) + owl({ plumage: 'snow', eyes: 'round', beak: 'small', hat: 'none', shirt: 'none' }, 138, 9, 40) +
        '<ellipse cx="244" cy="112" rx="46" ry="43" fill="var(--fiol)" transform="rotate(-8 244 112)" ' + K + '/>' + owl({ plumage: 'brown', eyes: 'round', beak: 'small', hat: 'cap', shirt: 'blue' }, 205, 68, 78) +
        '<circle cx="52" cy="46" r="22" fill="var(--melk)" ' + K + '/><circle cx="76" cy="52" r="16" fill="var(--melk)" ' + K + '/>');
    },
    disco: function () {
      return svg('<rect width="320" height="200" fill="var(--fiol)"/><path d="M160 30L20 210h90zM160 30l140 180h-90z" fill="var(--eggeplomme)" ' + K + '/><path d="M160 -4v20" ' + K + '/><circle cx="160" cy="48" r="32" fill="var(--melk)" ' + K + '/><path d="M130 40h60M132 60h56M148 18v60M172 18v60" fill="none" stroke="var(--u-blekk)" stroke-width="3"/>' +
        kaja(20, 80, 118) +
        owl({ plumage: 'brown', eyes: 'stars', beak: 'small', hat: 'cap', shirt: 'star' }, 186, 86, 110));
    },
    memory: function () {
      const pip = { plumage: 'snow', eyes: 'glasses', beak: 'small', hat: 'cap', shirt: 'blue' };
      return svg('<rect width="320" height="200" fill="var(--mose)"/><g ' + K + '><rect x="34" y="30" width="72" height="96" rx="12" fill="var(--fiol)" transform="rotate(-6 70 78)"/><rect x="124" y="24" width="72" height="96" rx="12" fill="var(--melk)" transform="rotate(3 160 72)"/><rect x="214" y="34" width="72" height="96" rx="12" fill="var(--fiol)" transform="rotate(7 250 82)"/><rect x="82" y="112" width="72" height="96" rx="12" fill="var(--melk)" transform="rotate(5 118 160)"/><rect x="172" y="116" width="72" height="96" rx="12" fill="var(--fiol)" transform="rotate(-4 208 164)"/><path d="M70 60l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="var(--eggeplomme)" stroke-width="4" transform="rotate(-6 70 78)"/></g>' +
        owl(pip, 128, 34, 66) + owl(pip, 86, 126, 66));
    },
    bake: function () {
      /* Mammaugla med kokkelue ved benken, med en bolle, en sleiv og ferdige boller. Kokkelua er den samme som i spillet. */
      const lue = '<path d="M41 32V24a10 10 0 0 1 6-15a14 14 0 0 1 26 0a10 10 0 0 1 6 15v8z" fill="var(--melk)"/><path d="M52 17v8M60 13v12M68 17v8" fill="none" stroke="var(--dus)" stroke-width="2" stroke-linecap="round"/><rect x="39" y="28" width="42" height="9" rx="3" fill="var(--mane)"/>';
      const mamma = owl({ plumage: 'brown', eyes: 'round', beak: 'smile', hat: 'none', shirt: 'none' }, 24, 22, 128).replace('</svg>', lue + '</svg>');
      return svg('<rect width="320" height="200" fill="var(--bekk)"/><ellipse cx="88" cy="92" rx="70" ry="66" fill="var(--lyng)" transform="rotate(-8 88 92)" ' + K + '/>' + mamma +
        '<rect x="-10" y="146" width="340" height="70" fill="var(--kanel)" ' + K + '/>' +
        '<g ' + K + '><path d="M236 62l22 66" fill="none"/><ellipse cx="232" cy="56" rx="13" ry="9" fill="var(--kanel)"/><path d="M170 112q4 62 56 62t56-62z" fill="var(--melk)"/><path d="M174 130q52 18 104 0" fill="none"/>' +
        '<ellipse cx="96" cy="182" rx="62" ry="12" fill="var(--melk)"/><ellipse cx="70" cy="170" rx="23" ry="17" fill="var(--eggeplomme)"/><ellipse cx="120" cy="170" rx="23" ry="17" fill="var(--eggeplomme)"/><ellipse cx="95" cy="156" rx="23" ry="17" fill="var(--eggeplomme)"/></g>');
    },
    flukt: function () {
      /* Ugla midt i et steg over enga, med kråker i lufta foran og en stokk i bekken bakerst. */
      const krake = function (x, y, snu) {
        return '<g transform="translate(' + x + ' ' + y + ')' + (snu ? ' scale(-1 1)' : '') + '" ' + K + '><path d="M-6 0q8-30 26-22-6 16-8 24z" fill="var(--natt)"/><path d="M-26 6q18-16 48-8 14 4 16 12-10 12-38 10-16-2-26-14z" fill="var(--blabaer)"/><circle cx="36" cy="0" r="11" fill="var(--blabaer)"/><path d="M45-4l13 6-13 5z" fill="var(--eggeplomme)" stroke-width="3"/><circle cx="39" cy="-3" r="3" fill="var(--mane)" stroke="none"/></g>';
      };
      return svg('<rect width="320" height="200" fill="var(--fiol)"/><rect x="-10" y="-10" width="340" height="52" fill="var(--bekk)" ' + K + '/>' +
        '<rect x="150" y="2" width="130" height="30" rx="10" fill="var(--kanel)" ' + K + '/><circle cx="170" cy="17" r="7" fill="none" stroke="var(--sjokolade)" stroke-width="4"/>' +
        krake(54, 86, false) + krake(262, 104, true) +
        '<rect x="-10" y="140" width="340" height="70" fill="var(--mose)" ' + K + '/><path d="M40 176l5-12 5 12 5-12 5 12M250 170l5-12 5 12 5-12 5 12" fill="none" ' + K + '/>' +
        '<ellipse cx="160" cy="142" rx="50" ry="46" fill="var(--lyng)" transform="rotate(-7 160 142)" ' + K + '/>' +
        owl({ plumage: 'brown', eyes: 'selvsikker', beak: 'small', hat: 'cap', shirt: 'none' }, 114, 92, 92));
    },
    nattflytting: function () {
      /* To iPader side om side: et uglebarn flyr over kanten mellom dem, fra treet til reiret. */
      return svg('<rect width="320" height="200" fill="var(--natt)"/><circle cx="60" cy="44" r="20" fill="var(--mane)" ' + K + '/>' +
        '<path d="M-10 170Q80 150 160 168Q240 186 330 162V210H-10z" fill="var(--mose)" ' + K + '/>' +
        '<path d="M8 200L20 96Q24 80 40 80Q56 80 58 96L66 200z" fill="var(--sjokolade)" ' + K + '/><ellipse cx="40" cy="116" rx="10" ry="13" fill="var(--natt)" ' + K + '/>' +
        '<path d="M262 200L268 112H290L298 200z" fill="var(--sjokolade)" ' + K + '/><path d="M246 106Q280 128 312 106L308 118Q280 140 250 118z" fill="var(--kanel)" ' + K + '/>' +
        '<rect x="152" y="20" width="16" height="190" fill="var(--u-blekk)"/>' +
        '<path d="M96 120Q140 70 200 96" fill="none" stroke="var(--eggeplomme)" stroke-width="6" stroke-dasharray="10 9" stroke-linecap="round"/>' +
        owl({ plumage: 'rust', eyes: 'round', beak: 'small', hat: 'none', shirt: 'none' }, 128, 52, 64) +
        owl({ plumage: 'snow', eyes: 'round', beak: 'small', hat: 'none', shirt: 'none' }, 262, 72, 40));
    },
    rommen: function () {
      /* Fengselet: ugla med tyvemaske kryper ut gjennom sprinklene, og en politiugle med batong ser etter den i det gule. */
      const politi = '<g ' + K + '><path d="M252 150l14-40" fill="none" stroke="var(--kanel)" stroke-width="9"/>' +
        '<ellipse cx="236" cy="148" rx="30" ry="34" fill="var(--bekk)"/><ellipse cx="236" cy="158" rx="16" ry="18" fill="var(--melk)"/>' +
        '<circle cx="225" cy="134" r="10" fill="var(--melk)"/><circle cx="247" cy="134" r="10" fill="var(--melk)"/>' +
        '<path d="M206 116q30-30 60 0v6h-60z" fill="var(--natt)"/><circle cx="236" cy="106" r="5" fill="var(--eggeplomme)"/></g>' +
        '<circle cx="226" cy="135" r="4" fill="var(--u-blekk)"/><circle cx="246" cy="135" r="4" fill="var(--u-blekk)"/>';
      return svg('<rect width="320" height="200" fill="var(--natt)"/><rect x="-10" y="150" width="340" height="60" fill="var(--mane)" ' + K + '/>' +
        '<rect x="-10" y="-10" width="120" height="220" fill="var(--dus)" ' + K + '/>' +
        '<path d="M170 140L112 120 112 186z" fill="var(--eggeplomme)" ' + K + '/>' +
        '<g ' + K + ' fill="none"><path d="M110 -6V64M110 130V206"/></g>' +
        '<g fill="var(--u-blekk)"><circle cx="110" cy="10" r="7"/><circle cx="110" cy="42" r="7"/><circle cx="110" cy="152" r="7"/><circle cx="110" cy="184" r="7"/></g>' +
        owl({ plumage: 'brown', eyes: 'mask', beak: 'small', hat: 'none', shirt: 'none' }, 56, 54, 96) +
        politi +
        '<g ' + K + '><circle cx="292" cy="178" r="11" fill="var(--eggeplomme)"/><circle cx="272" cy="182" r="11" fill="var(--eggeplomme)"/><circle cx="282" cy="164" r="11" fill="var(--eggeplomme)"/></g>');
    },
    duel: function () {
      /* To brett med klosser i ruter på 22. Venstre ugle leder, høyre har fått to straffrader (med hull). */
      const R = 'stroke="var(--u-blekk)" stroke-width="4" stroke-linejoin="round"';
      const ruter = function (x0, farge, liste) {
        return liste.map(function (r) { return '<rect x="' + (x0 + r[0] * 22) + '" y="' + (64 + r[1] * 22) + '" width="22" height="22" rx="5" fill="var(--' + farge + ')" ' + R + '/>'; }).join('');
      };
      const brett = function (x0, vipp) {
        return '<rect x="' + (x0 - 6) + '" y="58" width="100" height="150" rx="12" fill="var(--melk)" transform="rotate(' + vipp + ' ' + (x0 + 44) + ' 130)" ' + K + '/>';
      };
      return svg('<rect width="320" height="200" fill="var(--gulrot)"/>' +
        brett(26, -2) + brett(190, 2) +
        ruter(26, 'mose', [[0, 5], [1, 5], [0, 4]]) + ruter(26, 'bekk', [[3, 5], [3, 4], [3, 3]]) + ruter(26, 'fiol', [[2, 5], [2, 4], [1, 4]]) + ruter(26, 'eggeplomme', [[1, 1], [1, 2], [2, 2]]) +
        ruter(190, 'dus', [[0, 5], [1, 5], [3, 5], [0, 4], [2, 4], [3, 4]]) + ruter(190, 'tyttebaer', [[0, 3], [1, 3], [1, 2]]) + ruter(190, 'lyng', [[3, 3], [3, 2], [2, 3]]) + ruter(190, 'mose', [[0, 2], [0, 1]]) +
        '<path d="M165 62l-24 44h17l-11 40 32-52h-17l13-32z" fill="var(--eggeplomme)" ' + K + '/>' +
        '<rect x="144" y="22" width="22" height="22" rx="5" fill="var(--dus)" transform="rotate(18 155 33)" ' + R + '/>' +
        owl({ plumage: 'brown', eyes: 'stars', beak: 'smile', hat: 'cap', shirt: 'none' }, 34, -4, 72) +
        owl({ plumage: 'snow', eyes: 'round', beak: 'small', hat: 'beanie', shirt: 'none' }, 198, -4, 72));
    }
  };
  /* Tegningen til et spill. Ukjent navn gir tegningen til Ugletyven. */
  Uhu.gameArt = function (name) { return (ART[name] || ART.thief)(); };

  /* Et ferdig spillkort. base er veien fra siden til site/ ('' på forsiden, '../' ett nivå ned). */
  Uhu.gameCard = function (g, base) {
    const live = g.status === 'live';
    const c = document.createElement(live ? 'a' : 'div');
    c.className = 'u-spillkort' + (live ? '' : ' u-spillkort--snart');
    if (live) c.href = (base || '') + g.file; else c.setAttribute('aria-disabled', 'true');
    const art = document.createElement('span'); art.className = 'u-spillkort__bilde'; art.innerHTML = Uhu.gameArt(g.art);
    const txt = document.createElement('div'); txt.className = 'u-spillkort__tekst';
    const h = document.createElement('h3'); h.textContent = g.title;
    const p = document.createElement('p'); p.textContent = g.desc;
    txt.append(h, p);
    const m = document.createElement('span'); m.className = 'u-merke ' + (live ? 'u-merke--mose' : 'u-merke--bekk');
    const ms = document.createElement('span'); ms.textContent = live ? 'Spill nå' : 'Kommer snart'; m.appendChild(ms);
    c.append(art, txt, m);
    return c;
  };
})();
