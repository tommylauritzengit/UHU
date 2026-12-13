/* ============================================================
   Uhu: spillrammeverket
   ------------------------------------------------------------
   Lastes etter config.js og uhu.js. Gir hvert spill det samme
   skallet, så ugla og profilen fungerer likt overalt:

     const spill = Uhu.startGame({ id, title, defaults, pub });

   Bruken er forklart i docs/RAMMEVERK.md, og site/games/_mal/
   er et lite spill som bruker alt sammen.
   ============================================================ */
(function () {
  'use strict';
  const Uhu = window.Uhu;
  if (!Uhu) throw new Error('Uhu: last uhu.js før kit/spill.js');

  /* Forsiden ligger ett nivå over kit/. */
  const here = document.currentScript && document.currentScript.src;
  const HUB = here ? new URL('../index.html', here).href : '../../index.html';
  Uhu.hubUrl = HUB;

  /* ---------- Hva er nytt: endringshistorikken i site/endringer.js ---------- */
  const CHANGES_URL = here ? new URL('../endringer.js', here).href : '../../endringer.js';
  const SETT = 'uhu-sett';   // hvilken versjon denne enheten sist har sett, per spill
  let changesReady = null;
  /* Henter endringer.js hvis siden ikke har lastet den selv. Gir alltid et objekt, også uten nett. */
  Uhu.loadChanges = function () {
    if (Uhu.CHANGES) return Promise.resolve(Uhu.CHANGES);
    if (!changesReady) changesReady = new Promise(function (resolve) {
      const s = document.createElement('script');
      s.src = CHANGES_URL;
      s.onload = function () { resolve(Uhu.CHANGES || {}); };
      s.onerror = function () { resolve({}); };
      document.head.appendChild(s);
    });
    return changesReady;
  };
  /* Nyeste versjon av plattformen ('uhu') eller et spill. null hvis den ikke har noen historikk. */
  Uhu.version = function (id) {
    const l = Uhu.CHANGES && Uhu.CHANGES[id];
    return l && l.length ? l[0].v : null;
  };
  function settKart() { try { const k = JSON.parse(localStorage.getItem(SETT) || '{}'); return k && typeof k === 'object' ? k : {}; } catch (e) { return {}; } }
  /* Har det kommet noe nytt her som denne enheten ikke har sett? */
  Uhu.hasNews = function (id) { const v = Uhu.version(id); return !!v && settKart()[id] !== v; };
  Uhu.markSeen = function (id) {
    const v = Uhu.version(id); if (!v) return;
    try { const k = settKart(); k[id] = v; localStorage.setItem(SETT, JSON.stringify(k)); } catch (e) { /* uten lagring vises bare merket igjen */ }
  };

  /* ---------- små hjelpere ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function owlFrame(look, mod) {
    const f = el('span', 'u-ramme' + (mod ? ' ' + mod : ''));
    f.innerHTML = Uhu.owlSVG(look);   // owlSVG lager bare tegning fra katalogen, aldri tekst fra brukeren
    return f;
  }
  const ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------- Uhu.ui: felles ting på skjermen ---------- */
  /* Fargeklatten til en ugle. Samme ugle får samme farge overalt. */
  const KLATTER = ['bekk', 'eggeplomme', 'lyng', 'mose', 'gulrot', 'fiol'];
  function blob(id) {
    let h = 0;
    String(id || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    return 'u-ramme--' + KLATTER[h % KLATTER.length];
  }

  const ui = {
    el, owlFrame, blob,

    /* Ark: vinduet som spretter opp. Gir tilbake en Promise med id-en til knappen som ble trykket.
       opts: { title, owl (look), sticker, body (tekst eller element), actions:[{id,label,kind}], closable,
               wide (bredt ark til lister), wait (ms før knappene virker, når fingeren kan ligge på skjermen
               idet arket kommer), mask (farge på tyvemaska til ugla) }
       Arket kan også lukkes fra koden: const ark = Uhu.ui.sheet(…); ark.close('valgt'). */
    sheet(opts) {
      opts = opts || {};
      let lukk = null;
      const svar = new Promise(function (resolve) {
        const back = el('div', 'u-ark-bak' + (opts.wide ? ' u-ark-bak--bred' : ''));
        const sheet = el('div', 'u-ark' + (opts.wide ? ' u-ark--bred' : ''));
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.appendChild(el('span', 'u-teip' + (opts.tape ? ' u-teip--' + opts.tape : '')));
        if (opts.sticker) {
          const s = el('span', 'u-merke u-merke--stor u-merke--eggeplomme');
          s.style.cssText = 'position:absolute;top:-34px;left:-26px;rotate:-12deg';
          s.appendChild(el('span', null, opts.sticker));
          sheet.appendChild(s);
        }
        if (opts.owl) {
          const f = owlFrame(opts.owl, 'u-ramme--stor u-hopp');
          if (opts.mask) f.innerHTML = Uhu.owlSVG(opts.owl, { mask: opts.mask });
          if (opts.wide) f.style.alignSelf = 'center';
          sheet.appendChild(f);
        }
        if (opts.title) { const h = el('h2', null, opts.title); h.id = 'u-ark-tittel'; sheet.setAttribute('aria-labelledby', h.id); sheet.appendChild(h); }
        if (opts.body) sheet.appendChild(typeof opts.body === 'string' ? el('p', null, opts.body) : opts.body);
        function done(id) { if (!back.isConnected) return; back.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); resolve(id); }
        lukk = done;
        function onKey(e) { if (e.key === 'Escape' && opts.closable !== false) done(null); }
        const row = el('div', 'u-ark__valg');
        (opts.actions || [{ id: 'ok', label: 'Ok' }]).forEach(function (a, i) {
          const b = el('button', 'u-knapp' + (a.kind ? ' u-knapp--' + a.kind : i ? ' u-knapp--papir' : ''), a.label);
          b.type = 'button';
          b.onclick = function () { done(a.id); };
          row.appendChild(b);
        });
        sheet.appendChild(row);
        if (opts.closable) {
          const x = el('button', 'u-knapp u-knapp--rund u-knapp--papir u-ark__lukk');
          x.type = 'button'; x.setAttribute('aria-label', 'Lukk'); x.innerHTML = ICON.close;
          x.onclick = function () { done(null); };
          sheet.appendChild(x);
        }
        const prev = document.activeElement;
        back.appendChild(sheet);
        document.body.appendChild(back);
        document.addEventListener('keydown', onKey);
        const first = row.querySelector('button');
        if (opts.wait > 0) {
          /* Knappene ligger flatt og tar ikke imot trykk før ventetiden er over. */
          row.style.pointerEvents = 'none'; row.style.opacity = '.45';
          setTimeout(function () { row.style.pointerEvents = ''; row.style.opacity = ''; if (first && back.isConnected) first.focus(); }, opts.wait);
        } else if (first) first.focus();
      });
      svar.close = function (id) { lukk(id); };
      return svar;
    },

    /* Ugla sier noe kort nederst på skjermen. */
    say(text, opts) {
      opts = opts || {};
      const old = document.querySelector('.u-melding'); if (old) old.remove();
      const box = el('div', 'u-melding'); box.setAttribute('role', 'status');
      const me = Uhu.me();
      box.appendChild(owlFrame(opts.look || (me && me.data.look) || Uhu.DEFAULT_LOOK, 'u-ramme--liten'));
      box.lastChild.style.setProperty('--_str', '64px');
      box.appendChild(el('span', 'u-boble' + (opts.error ? ' u-boble--feil' : ''), text));
      document.body.appendChild(box);
      setTimeout(function () { box.classList.add('ut'); setTimeout(function () { box.remove(); }, 300); }, opts.ms || 2600);
    },

    /* Lista over versjoner for plattformen ('uhu') eller et spill, klar til å settes inn på en side.
       max: vis bare de nyeste, hvis lista skal være kort. */
    news(id, max) {
      const list = el('ol', 'u-nytt');
      const log = ((Uhu.CHANGES && Uhu.CHANGES[id]) || []).slice(0, max || 99);
      if (!log.length) { list.appendChild(el('li', null, 'Ingen endringer er skrevet ned ennå.')); return list; }
      log.forEach(function (e) {
        const li = el('li');
        const top = el('div', 'u-nytt__topp');
        top.appendChild(el('span', 'u-lapp u-lapp--gull', 'Versjon ' + e.v));
        if (/\.0$/.test(e.v)) top.appendChild(el('span', 'u-lapp u-lapp--lyng', 'Stor nyhet'));
        const t = el('time', null, new Date(e.date + 'T12:00:00').toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' }));
        t.setAttribute('datetime', e.date);
        top.appendChild(t);
        li.appendChild(top);
        li.appendChild(el('h3', null, e.title));
        const ul = el('ul');
        (e.items || []).forEach(function (i) { ul.appendChild(el('li', null, i)); });
        li.appendChild(ul);
        list.appendChild(li);
      });
      return list;
    },

    /* Kopier tekst til utklippstavla. Må kalles rett fra et trykk. Gir en Promise med true hvis det gikk. */
    copy(text) {
      function gammel() {
        try {
          const t = document.createElement('textarea');
          t.value = text; t.setAttribute('readonly', '');
          t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
          document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
          const ok = document.execCommand('copy'); t.remove(); return !!ok;
        } catch (e) { return false; }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return gammel(); });
        }
      } catch (e) { /* prøver den gamle måten under */ }
      return Promise.resolve(gammel());
    },

    /* Papirkonfetti. Brukes når noe er verdt å feire: ny rekord, ny ting til ugla. */
    confetti(n) {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      const box = el('div', 'u-konfetti'); box.setAttribute('aria-hidden', 'true');
      const farger = ['--eggeplomme', '--tyttebaer', '--mose', '--bekk', '--lyng', '--gulrot', '--melk'];
      for (let i = 0; i < (n || 46); i++) {
        const p = el('i');
        p.style.left = (Math.random() * 100) + '%';
        p.style.background = 'var(' + farger[i % farger.length] + ')';
        p.style.setProperty('--_dx', (Math.random() * 160 - 80) + 'px');
        p.style.setProperty('--_rot', (Math.random() * 900 - 450) + 'deg');
        p.style.setProperty('--_tid', (1.8 + Math.random() * 1.4) + 's');
        p.style.setProperty('--_vent', (Math.random() * .5) + 's');
        box.appendChild(p);
      }
      document.body.appendChild(box);
      setTimeout(function () { box.remove(); }, 4200);
    }
  };
  Uhu.ui = ui;

  /* ---------- Uhu.loop: spillet går etter klokka, ikke etter skjermen ----------
     Skjermer viser ulikt antall bilder i sekundet: 60 på de fleste, 120 på noen, og bare 30 når
     iPhone eller iPad sparer strøm. Et spill som flytter seg et fast stykke per bilde, går da i
     feil fart. Alle spill i Uhu bruker derfor denne løkka (regel i docs/RAMMEVERK.md):

       const lokke = Uhu.loop({ step, draw, hz });

     step():    ett steg i spillet. Kalles hz ganger i sekundet (60 hvis ikke annet er sagt), uansett skjerm.
     draw(dt):  tegner. Kalles én gang per bilde. dt er sekunder siden forrige bilde, aldri mer enn 0,1.
     lokke.stop() stopper løkka.

     Spill som regner med dt selv, trenger bare draw. Spill som teller steg, legger alt som endrer
     spillet i step, og bare tegning i draw. */
  Uhu.loop = function (opts) {
    opts = opts || {};
    const steg = 1000 / (opts.hz || 60);
    let forrige = null, rest = 0, raf = 0, stoppet = false;
    function bilde(na) {
      if (stoppet) return;
      raf = requestAnimationFrame(bilde);
      let ms = forrige === null ? steg : na - forrige;
      forrige = na;
      /* Lang stans, for eksempel når siden har ligget i bakgrunnen: fortsett rolig, ikke ta igjen alt på en gang. */
      if (!(ms >= 0) || ms > 250) ms = steg;
      if (opts.step) {
        rest += ms;
        /* 1 ms slingringsmonn, så en skjerm med 60 bilder i sekundet gir nøyaktig ett steg per bilde. */
        let n = Math.floor((rest + 1) / steg);
        rest -= n * steg;
        /* En enhet som ikke henger med, får heller et roligere spill enn et som hakker seg videre. */
        if (n > 8) { n = 8; rest = 0; }
        while (n-- > 0 && !stoppet) opts.step();
      }
      if (opts.draw && !stoppet) opts.draw(Math.min(ms, 100) / 1000);
    }
    raf = requestAnimationFrame(bilde);
    return { stop: function () { stoppet = true; cancelAnimationFrame(raf); } };
  };

  /* ---------- Uhu.audio: lyden i alle spill ----------
     Gir sidens ene AudioContext. Kall den fra et trykk hver gang spillet skal lage lyd: første
     gang lages den, senere vekkes den hvis nettleseren har stoppet den.

     Regel i Uhu: lyden i spillene spiller selv om iPaden eller telefonen står på stille.
     Volumknappene virker som før. Safari eldre enn 16.4 kan ikke dette, og der følger lyden bryteren.
     Når siden legges bort, stoppes lyden. Den starter igjen ved neste trykk som kaller Uhu.audio().
     Gir null hvis nettleseren ikke kan lage lyd. */
  let lyd = null;
  Uhu.audio = function () {
    if (!lyd) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      /* 'playback' sier til Safari at dette er lyd man har bedt om, slik som musikk og film. Da følger den ikke stillebryteren. */
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* lyden følger bryteren */ }
      try { lyd = new AC(); } catch (e) { return null; }
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden || lyd.state !== 'running') return;
        try { const p = lyd.suspend(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* stopper av seg selv */ }
      });
    }
    if (lyd.state !== 'running' && lyd.state !== 'closed' && !document.hidden) {
      try { const p = lyd.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* prøver igjen ved neste trykk */ }
    }
    return lyd;
  };

  /* Ugla som bilde, til spill som tegner på <canvas>. */
  Uhu.owlImage = function (look, px) {
    return new Promise(function (resolve, reject) {
      const img = new Image();
      const size = px || 240;
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      /* Fast størrelse i selve tegningen, så den blir skarp på canvas. */
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Uhu.owlSVG(look).replace('<svg ', '<svg width="' + size + '" height="' + size + '" '));
    });
  };

  /* Gi ugla en ny ting fra katalogen (Uhu.CAT). Gir true hvis den var ny. */
  Uhu.unlock = function (kind, item) {
    const me = Uhu.me();
    if (!me || !Uhu.CAT[kind] || !Uhu.CAT[kind].items[item]) return false;
    if (me.data.owned[kind].includes(item)) return false;
    me.data.owned[kind].push(item);
    Uhu.save();
    return true;
  };

  /* ---------- Uhu.startGame: skallet rundt et spill ---------- */
  Uhu.startGame = function (opts) {
    if (!opts || !opts.id) throw new Error('Uhu.startGame trenger en id');
    const id = opts.id;
    const defaults = opts.defaults || {};
    /* data er kopien spillet jobber i. hentInn fyller den med det som er lagret på ugla.
       Kalles igjen når ugla er hentet fra databasen, eller en annen enhet har lagret noe nytt:
       da kommer det nye inn, og det spillet selv har endret og ikke lagret ennå, blir stående. */
    const data = {};
    let hentet = false;
    function hentInn() {
      const ny = Uhu.game(id, defaults, hentet ? data : null) || JSON.parse(JSON.stringify(defaults));
      Object.keys(data).forEach(function (k) { delete data[k]; });
      Object.assign(data, ny);
      hentet = true;
    }
    hentInn();
    Uhu.onChange(function (me) { if (me) hentInn(); });
    let scoreChip = null;

    /* Ingen ugle valgt: tilbake til forsiden. Spillet får likevel et objekt, så ingenting krasjer på veien ut. */
    const hasOwl = !!Uhu.me();
    if (!hasOwl) location.replace(HUB);

    const game = {
      id: id,
      data: data,
      get me() { return Uhu.me(); },
      get look() { const m = Uhu.me(); return m ? m.data.look : Uhu.DEFAULT_LOOK; },
      get nick() { const m = Uhu.me(); return m ? m.nick : ''; },

      /* Lagre spillets data på ugla. Kall den hver gang noe viktig skjer. */
      save() { if (Uhu.me()) Uhu.saveGame(id, data, opts.pub ? opts.pub(data) : undefined); },

      /* Ugla til den som spiller. */
      owlSVG() { return Uhu.owlSVG(game.look); },
      owlImage(px) { return Uhu.owlImage(game.look, px); },

      /* Tallet øverst til høyre, for eksempel poeng. */
      setScore(text) { if (scoreChip) scoreChip.textContent = text; },

      say: ui.say,

      /* Ny ting til ugla, med feiring. */
      unlock(kind, item) {
        if (!Uhu.unlock(kind, item)) return false;
        ui.confetti();
        ui.say('Ugla di har fått ' + Uhu.CAT[kind].items[item].n.toLowerCase() + '!', { ms: 3600 });
        return true;
      },

      /* Resultatet når en runde er ferdig.
         r: { title, score, unit, record (true/false), text, again (tekst på knappen) }
         Gir 'again' eller 'home'. Ved 'home' går skallet til forsiden selv. */
      finish(r) {
        r = r || {};
        game.save();
        if (r.record) ui.confetti();
        const body = el('div');
        if (r.score != null) {
          const s = el('p', 'u-tittel', String(r.score) + (r.unit ? ' ' + r.unit : ''));
          s.style.fontSize = 'var(--u-t-3xl)'; s.style.lineHeight = '1';
          body.appendChild(s);
        }
        if (r.text) body.appendChild(el('p', null, r.text));
        return ui.sheet({
          title: r.title || 'Ferdig!',
          owl: game.look,
          sticker: r.record ? 'Ny rekord!' : null,
          body: body,
          closable: false,
          actions: [{ id: 'again', label: r.again || 'Spill igjen', kind: 'bra' }, { id: 'home', label: 'Til Uhu', kind: 'papir' }]
        }).then(function (v) { if (v === 'home') game.exit(); return v; });
      },

      /* Familiens toppliste for dette spillet.
         t: { field (navnet i pub), title, unit, low (true hvis lavest er best) }
         Flere tall: t.fields = [{ field, label, unit, low }]. Da får lista en fane per tall. */
      showTop(t) {
        t = t || {};
        const fields = t.fields && t.fields.length ? t.fields : [{ field: t.field || 'best', unit: t.unit, low: t.low }];
        let valgt = 0, alle = null, feil = false;
        const body = el('div'); body.style.width = '100%';
        const list = el('ol', 'u-toppliste');
        if (fields.length > 1) {
          const faner = el('div', 'u-faner'); faner.setAttribute('role', 'tablist');
          fields.forEach(function (f, i) {
            const b = el('button', 'u-fane', f.label || f.field);
            b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === 0));
            b.onclick = function () { valgt = i; faner.querySelectorAll('.u-fane').forEach(function (x, n) { x.setAttribute('aria-selected', String(n === i)); }); tegn(); };
            faner.appendChild(b);
          });
          const kort = el('div', 'u-kort'); kort.style.padding = 'var(--u-luft-3)';
          kort.appendChild(list);
          body.appendChild(faner); body.appendChild(kort);
        } else body.appendChild(list);
        function tegn() {
          list.textContent = '';
          if (feil) { list.appendChild(el('li', null, 'Får ikke hentet topplista nå. Prøv igjen om litt.')); return; }
          if (!alle) { list.appendChild(el('li', null, 'Henter uglene …')); return; }
          const f = fields[valgt];
          const rows = alle.map(function (p) { return { p: p, v: p.pub && p.pub[id] ? p.pub[id][f.field] : null }; })
            .filter(function (r) { return typeof r.v === 'number'; })
            .sort(function (a, b) { return f.low ? a.v - b.v : b.v - a.v; });
          if (!rows.length) { list.appendChild(el('li', null, 'Ingen har spilt ennå. Bli den første!')); return; }
          const me = Uhu.me();
          rows.slice(0, 12).forEach(function (r, i) {
            const li = el('li', me && r.p.id === me.id ? 'meg' : null);
            li.appendChild(el('span', 'u-toppliste__plass', String(i + 1)));
            li.appendChild(owlFrame(r.p.look, 'u-ramme--liten ' + blob(r.p.id)));
            li.appendChild(el('span', 'u-toppliste__navn', r.p.nick));
            const tall = el('span', 'u-toppliste__tall');
            tall.appendChild(el('b', null, String(r.v)));
            if (f.unit) tall.appendChild(el('span', 'u-toppliste__enhet', f.unit));
            li.appendChild(tall);
            list.appendChild(li);
          });
        }
        tegn();
        const done = ui.sheet({ title: t.title || 'Toppliste', body: body, closable: true, tape: 'bekk', actions: [{ id: 'ok', label: 'Lukk', kind: 'papir' }] });
        /* Egne tall som ikke er sendt ennå, sendes først, så lista er riktig. */
        Promise.resolve(Uhu.flush()).then(function () { return Uhu.listProfiles(); })
          .then(function (all) { alle = all; tegn(); })
          .catch(function () { feil = true; tegn(); });
        return done;
      },

      /* Hva er nytt i dette spillet. */
      showNews() {
        return Uhu.loadChanges().then(function () {
          Uhu.markSeen(id);
          if (game.versionButton) game.versionButton.className = 'u-knapp u-knapp--liten u-knapp--papir u-topp__versjon';
          return ui.sheet({ title: 'Hva er nytt?', body: ui.news(id), closable: true, tape: 'mose', actions: [{ id: 'ok', label: 'Lukk', kind: 'papir' }] });
        });
      },

      /* Tilbake til forsiden. Sender først alt som ikke er lagret. */
      exit() {
        const go = function () { location.href = HUB; };
        Promise.resolve(Uhu.flush()).then(go, go);
      },

      ready: null
    };

    /* Topplinjen: tilbake, tittel, poeng og ugla. */
    function buildBar() {
      document.documentElement.classList.add('u-spill');
      const bar = el('header', 'u-topp');
      const back = el('button', 'u-knapp u-knapp--rund u-knapp--papir');
      back.type = 'button'; back.setAttribute('aria-label', 'Tilbake til Uhu'); back.innerHTML = ICON.back;
      back.onclick = game.exit;
      bar.appendChild(back);
      bar.appendChild(el('div', 'u-topp__tittel', opts.title || ''));
      /* Versjonen til spillet. Gul når det har kommet noe nytt som ikke er sett på denne enheten. */
      const ver = el('button', 'u-knapp u-knapp--liten u-knapp--papir u-topp__versjon');
      ver.type = 'button'; ver.hidden = true; ver.onclick = game.showNews;
      bar.appendChild(ver); game.versionButton = ver;
      Uhu.loadChanges().then(function () {
        const v = Uhu.version(id); if (!v) return;
        ver.textContent = 'v' + v; ver.hidden = false;
        ver.setAttribute('aria-label', 'Versjon ' + v + '. Se hva som er nytt');
        if (Uhu.hasNews(id)) ver.className = 'u-knapp u-knapp--liten u-topp__versjon';
      });
      const info = el('div', 'u-topp__info');
      scoreChip = el('span', 'u-lapp u-lapp--gull'); scoreChip.hidden = true;
      const obs = new MutationObserver(function () { scoreChip.hidden = !scoreChip.textContent; });
      obs.observe(scoreChip, { childList: true, characterData: true, subtree: true });
      info.appendChild(scoreChip);
      const who = el('div', 'u-topp__ugle');
      who.appendChild(owlFrame(game.look, 'u-ramme--liten ' + blob(game.me && game.me.id)));
      who.appendChild(el('span', null, game.nick));
      info.appendChild(who);
      bar.appendChild(info);
      document.body.insertBefore(bar, document.body.firstChild);
      game.bar = bar;
    }
    if (opts.bar !== false) {
      if (document.body) buildBar(); else document.addEventListener('DOMContentLoaded', buildBar);
    }
    if (opts.title) document.title = opts.title + ' i Uhu';

    /* Hent nyeste versjon av ugla. Har en annen iPad spilt siden sist, kommer det med her. */
    game.ready = !hasOwl ? new Promise(function () {}) : Uhu.refresh().then(function (me) {
      if (!me) { location.replace(HUB); return new Promise(function () {}); }
      hentInn();
      return game;
    });
    return game;
  };
})();
