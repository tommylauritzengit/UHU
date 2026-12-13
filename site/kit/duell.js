/* ============================================================
   Uhu: duell mellom to ugler i familien
   ------------------------------------------------------------
   Alt et spill for to trenger rundt selve spillet: lobby som viser
   hvem som er inne, utfordring, start, resultat, stige med tittel
   og utfordring med frist. Spillet selv har bare brettet sitt og
   meldingene sine. Lastes etter kit/spill.js og kit/sanntid.js.
   Blokkert er eksempelet. Se «Duell» i docs/RAMMEVERK.md.

     const duell = Uhu.duell({
       spill,                              // det Uhu.startGame ga
       lobby: element,                     // her tegnes lobbyen
       tittel: { navn: 'Klossmajor', bestemt: 'Klossmajoren', felt: 'major',
                 ting: { plass: 'tittel', id: 'major', merke: 'Majorlue!', tekst: 'Majorlua er din …' } },
       tekst: { vant: mot => '…', tapte: '…' },          // på resultatarket
       tilLobby() {},                      // vis skjermen med lobbyen
       start(mot) {},                      // kampen begynner. mot = { key, nick, look }
       stopp() {},                         // kampen er slutt uten at jeg tapte selv: stans spillet
       endret() {},                        // stigen eller ugla er endret: tegn menyen på nytt
       lyd(navn) {},                       // 'utfordret', 'seier' eller 'tap'
       pa: { straff(d) {}, brett(d) {} }   // spillets egne meldinger fra motstanderen
     });
     duell.apne();          // åpne lobbyen. Først da blir ugla synlig for de andre
     duell.lukk();          // gå ut av lobbyen
     duell.send('straff', { n: 2 });   // til motstanderen i kampen som pågår
     duell.tapte();         // jeg tapte: si fra, meld tapet til stigen og vis resultatet
     duell.iKamp();         // true mens en kamp pågår
     duell.utfordretAv();   // { nick, igjen } hvis noen har utfordret meg om tittelen

   Personvern og regler står i docs/ARKITEKTUR.md: «Sanntid og pålogget-status»
   og «Stige og titler». Kort: hvem som er inne, vises bare i lobbyen og lagres
   ikke. Taperen melder tapet. Bare stillingen lagres.
   Er databasen uten stige (supabase/004-stige.sql), vises ingen stige, og kampene virker likevel.
   ============================================================ */
(function () {
  'use strict';
  const Uhu = window.Uhu;
  if (!Uhu || !Uhu.sanntid || !Uhu.ui) throw new Error('Uhu: last kit/spill.js og kit/sanntid.js før kit/duell.js');
  const el = Uhu.ui.el;
  const dager = n => (n === 1 ? '1 dag' : n + ' dager');

  Uhu.duell = function (o) {
    const spill = o.spill, SPILL = spill.id, T = o.tittel, pa = o.pa || {}, tekst = o.tekst || {};
    const kall = (f, a) => { if (typeof o[f] === 'function') return o[f](a); };
    let rom = null, inne = [], kamp = null, sporsmal = null, borteTid = null, arkOppe = false, apen = false;
    let stige = null, ugler = {};
    const meg = () => (spill.me && spill.me.id) || '';
    const ledig = () => apen && !sporsmal && !kamp && !arkOppe;
    const navn = id => (ugler[id] ? ugler[id].nick : 'En ugle');
    const overst = () => (stige && stige.liste[0] ? stige.liste[0].id : null);

    /* ---------- Det som tegnes i lobbyen ---------- */
    const rot = o.lobby; rot.classList.add('u-lobby'); rot.textContent = '';
    const lobbyTekst = el('p', null, 'Kobler til …'), inneListe = el('div', 'u-liste');
    const kortInne = el('div', 'u-kort');
    kortInne.appendChild(el('h2', null, 'Hvem er her?')); kortInne.appendChild(lobbyTekst); kortInne.appendChild(inneListe);
    kortInne.appendChild(el('p', 'u-smatt', 'Bare familien ser hvem som er her, og bare mens de er her. Ingenting lagres.'));
    const stigeTekst = el('p'), stigeListe = el('ol', 'u-toppliste'), stigeKnapper = el('div', 'u-lobby__knapper');
    const kortStige = el('div', 'u-kort u-kort--b'); kortStige.hidden = true;
    kortStige.appendChild(el('h2', null, 'Stigen')); kortStige.appendChild(stigeTekst); kortStige.appendChild(stigeListe); kortStige.appendChild(stigeKnapper);
    rot.appendChild(kortInne); rot.appendChild(kortStige);
    /* Faste navn, så spill og tester finner delene. */
    lobbyTekst.id = 'lobbyTekst'; inneListe.id = 'inneListe'; kortStige.id = 'stigeKort'; stigeTekst.id = 'stigeTekst'; stigeListe.id = 'stigeListe'; stigeKnapper.id = 'stigeKnapper';

    /* ---------- Lobbyen: hvem er inne, og utfordring ---------- */
    function visMeg() { if (rom) rom.vis({ nick: spill.nick, look: spill.look, s: kamp ? 'spiller' : 'ledig' }); }
    /* Det som kommer fra andre enheter, er ikke til å stole på: rens det før det brukes. */
    function ren(p) { return { key: String(p.key || ''), nick: String(p.nick || 'Ugle').slice(0, 16), look: Uhu.cleanLook(p.look), s: p.s === 'spiller' ? 'spiller' : 'ledig' }; }
    /* En ting som følger tittelen i dette spillet, vises bare på den som står øverst. */
    function utenTittelting(look, id) {
      const l = Object.assign({}, look);
      Uhu.ORDER.forEach(k => { const it = Uhu.CAT[k].items[l[k]]; if (it && it.tittel === SPILL && overst() !== id) l[k] = Uhu.CAT[k].start[0]; });
      return l;
    }
    function tilMeg(d) { return !!kamp && !kamp.ferdig && d && d.k === kamp.k && d.til === meg(); }

    function apne() {
      Uhu.audio(); apen = true; kall('tilLobby');
      if (!rom) {
        rom = Uhu.sanntid({ rom: SPILL, nokkel: meg() });
        rom.on('tilstand', () => { tegnLobby(); sjekkMotstander(); });
        rom.on('inne', liste => { inne = liste.map(ren).filter(p => p.key && p.key !== meg()); tegnLobby(); sjekkMotstander(); });
        rom.on('utfordre', fikkUtfordring);
        rom.on('svar', d => { if (sporsmal && !sporsmal.inn && d.k === sporsmal.k && d.til === meg()) sporsmal.ark.close(d.ja === true ? 'ja' : 'nei'); });
        rom.on('avbryt', d => { if (sporsmal && sporsmal.inn && d.k === sporsmal.k) sporsmal.ark.close('borte'); });
        rom.on('stige', () => { if (apen && !kamp) hentStige(); });
        rom.on('tapt', d => { if (tilMeg(d)) { kamp.gikk = d.ut === true; kall('stopp'); ferdig(true); } });
        Object.keys(pa).forEach(h => rom.on(h, d => { if (tilMeg(d)) pa[h](d); }));
      }
      visMeg(); tegnLobby(); hentStige();
    }
    function lukk() { apen = false; if (rom) { rom.lukk(); rom = null; } inne = []; }
    function tegnLobby() {
      if (!apen || kamp) return;
      const t = rom ? rom.tilstand : 'ute';
      inneListe.textContent = '';
      if (t === 'kobler') { lobbyTekst.textContent = 'Kobler til …'; return; }
      if (t === 'ute') { lobbyTekst.textContent = 'Fikk ikke kontakt. Gå tilbake og prøv igjen.'; return; }
      if (!inne.length) { lobbyTekst.textContent = 'Ingen andre er her nå. Be noen i familien åpne ' + (spill.title || 'spillet') + ' og trykke Kamp.'; return; }
      lobbyTekst.textContent = 'Trykk Utfordre for å spille mot noen.';
      inne.forEach(p => {
        const r = el('div', 'u-rad');
        const b = el('span', 'u-rad__bilde'); b.appendChild(Uhu.ui.owlFrame(utenTittelting(p.look, p.key), 'u-ramme--liten ' + Uhu.ui.blob(p.key)));
        const tx = el('span', 'u-rad__tekst'); tx.appendChild(el('b', null, p.nick)); tx.appendChild(el('span', null, p.s === 'spiller' ? 'Spiller en kamp nå' : 'Klar til kamp'));
        const k = el('button', 'u-knapp', 'Utfordre'); k.type = 'button'; k.disabled = p.s === 'spiller';
        k.onclick = () => utfordre(p);
        r.appendChild(b); r.appendChild(tx); r.appendChild(k); inneListe.appendChild(r);
      });
    }
    /* Jeg utfordrer noen: vent på svar i opptil et halvt minutt. */
    function utfordre(p) {
      if (!ledig() || !rom) return;
      Uhu.audio();
      const k = Math.random().toString(36).slice(2, 10);
      const ark = Uhu.ui.sheet({ title: 'Venter på ' + p.nick, owl: p.look, body: 'Ugla har fått spørsmålet ditt.', closable: false, actions: [{ id: 'avbryt', label: 'Avbryt', kind: 'papir' }] });
      sporsmal = { k, p, ark, inn: false };
      rom.send('utfordre', { k, fra: meg(), til: p.key });
      const tid = setTimeout(() => ark.close('tid'), 30000);
      ark.then(v => {
        clearTimeout(tid); sporsmal = null;
        if (v === 'ja') { startKamp(k, p); return; }
        if ((v === 'avbryt' || v === 'tid') && rom) rom.send('avbryt', { k, fra: meg(), til: p.key });
        if (v === 'tid') Uhu.ui.say(p.nick + ' svarte ikke.', { look: p.look });
        if (v === 'nei') Uhu.ui.say(p.nick + ' kan ikke akkurat nå.', { look: p.look });
      });
    }
    /* Noen utfordrer meg. */
    function fikkUtfordring(d) {
      if (!d || d.til !== meg() || typeof d.k !== 'string') return;
      const p = inne.find(x => x.key === d.fra);
      if (!p || !ledig()) { rom.send('svar', { k: d.k, fra: meg(), til: d.fra, ja: false }); return; }
      kall('lyd', 'utfordret');
      const ark = Uhu.ui.sheet({ title: p.nick + ' vil spille mot deg!', owl: p.look, closable: false, wait: 400, actions: [{ id: 'ja', label: 'Ja, kamp!', kind: 'bra' }, { id: 'nei', label: 'Ikke nå', kind: 'papir' }] });
      sporsmal = { k: d.k, p, ark, inn: true };
      ark.then(v => {
        sporsmal = null;
        if (v === 'borte') { Uhu.ui.say(p.nick + ' ombestemte seg.', { look: p.look }); return; }
        if (rom) rom.send('svar', { k: d.k, fra: meg(), til: p.key, ja: v === 'ja' });
        if (v === 'ja') startKamp(d.k, p);
      });
    }

    /* ---------- Kampen ----------
       Hver spiller kjører sitt eget spill på sin egen enhet. Rammeverket vet bare når kampen
       begynner og slutter. Alt annet sender spillet selv, med duell.send. */
    function startKamp(k, p) {
      Uhu.audio(); kamp = { k, p, ferdig: false, gikk: false }; visMeg();
      kall('start', { key: p.key, nick: p.nick, look: p.look });
    }
    function ferdig(vant, avbrutt) {
      if (!kamp || kamp.ferdig) return;
      kamp.ferdig = true; clearTimeout(borteTid); borteTid = null;
      const p = kamp.p;
      if (!vant && !avbrutt) { if (rom) rom.send('tapt', { k: kamp.k, fra: meg(), til: p.key }); meldTap(p.key); }
      if (vant && !avbrutt) { kall('lyd', 'seier'); Uhu.ui.confetti(); } else kall('lyd', 'tap');
      Uhu.ui.sheet({
        title: avbrutt ? 'Kampen stoppet' : vant ? 'Du vant!' : p.nick + ' vant',
        owl: avbrutt || !vant ? p.look : spill.look,
        sticker: vant && !avbrutt ? 'Seier!' : null,
        body: avbrutt || (vant ? (kamp.gikk ? p.nick + ' gikk ut av kampen.' : (tekst.vant ? tekst.vant(p.nick) : p.nick + ' tapte.')) : (tekst.tapte || 'Prøv en gang til!')),
        closable: false, wait: 600,
        actions: [{ id: 'lobby', label: 'Ny kamp', kind: 'bra' }, { id: 'home', label: 'Til Uhu', kind: 'papir' }]
      }).then(v => {
        kamp = null;
        if (v === 'home') { lukk(); spill.exit(); return; }
        apne();
      });
    }
    /* Forsvinner motstanderen, eller mister jeg kontakten, stopper kampen etter noen sekunder. Ingen vinner da. */
    function sjekkMotstander() {
      if (!kamp || kamp.ferdig) return;
      const her = rom && rom.tilstand === 'inne' && inne.some(p => p.key === kamp.p.key);
      if (her) { clearTimeout(borteTid); borteTid = null; return; }
      if (borteTid) return;
      const k = kamp.k;
      borteTid = setTimeout(() => {
        borteTid = null;
        if (!kamp || kamp.k !== k || kamp.ferdig) return;
        kall('stopp');
        ferdig(false, rom && rom.tilstand === 'inne' ? kamp.p.nick + ' ble borte.' : 'Kontakten ble borte.');
      }, 8000);
    }
    /* Den som går ut midt i en kamp, har tapt. */
    window.addEventListener('pagehide', () => {
      if (kamp && !kamp.ferdig && rom) { kamp.ferdig = true; rom.send('tapt', { k: kamp.k, fra: meg(), til: kamp.p.key, ut: true }); meldTap(kamp.p.key); }
    });

    /* ---------- Stigen ----------
       Reglene ligger i databasen (supabase/004-stige.sql): taperen melder tapet, vinneren tar plassen
       til en som står over, og den som står rett under den øverste, kan utfordre med 7 dagers frist. */
    function meldTap(vinner) {
      Uhu.meldTap(SPILL, vinner).then(s => { stige = s; if (rom) rom.send('stige', {}); }).catch(() => { /* kampen blir ikke telt */ });
    }
    function hentStige() {
      return Promise.all([Uhu.stige(SPILL), Uhu.listProfiles()]).then(([s, liste]) => {
        ugler = {}; liste.forEach(u => { ugler[u.id] = u; });
        stige = s; s.liste = s.liste.filter(x => ugler[x.id]);
        if (!T) return;
        /* Si fra når tittelen har byttet eier siden sist, også om det skjedde mens ugla var borte. */
        const topp = overst(), erDet = topp === meg(), varDet = !!spill.data[T.felt];
        if (erDet && !varDet) nyTittel();
        else if (!erDet && varDet && topp) Uhu.ui.say(navn(topp) + ' er ny ' + T.navn + '.', { look: Uhu.cleanLook(ugler[topp].look), ms: 3600 });
        if (varDet !== erDet) { spill.data[T.felt] = erDet; spill.save(); }
        /* Tingen følger tittelen. Har ugla den på uten å ha tittelen, tas den av. */
        if (!erDet && T.ting && spill.look[T.ting.plass] === T.ting.id) Uhu.sjekkTitler().then(() => { kall('endret'); visMeg(); });
      }).catch(() => { stige = null; }).then(() => { tegnStige(); tegnLobby(); kall('endret'); });
    }
    /* Ny tittel: tilbud om å ta på tingen som følger med. Den er valgfri, og kan tas av og på i ugleverkstedet. */
    function nyTittel() {
      Uhu.ui.confetti();
      if (!T.ting || spill.look[T.ting.plass] === T.ting.id) { Uhu.ui.say('Du er ' + T.navn + '!', { ms: 3600 }); return; }
      const med = Object.assign({}, spill.look); med[T.ting.plass] = T.ting.id;
      arkOppe = true;   /* mens arket er oppe, får den som utfordrer, beskjed om å vente litt */
      Uhu.ui.sheet({
        title: 'Du er ' + T.navn + '!', owl: med, sticker: T.ting.merke || null, body: T.ting.tekst || '',
        closable: false, wait: 500, actions: [{ id: 'pa', label: 'Ta den på', kind: 'bra' }, { id: 'nei', label: 'Ikke nå', kind: 'papir' }]
      }).then(v => { arkOppe = false; if (v === 'pa') { Uhu.save({ look: med }); kall('endret'); visMeg(); } });
    }
    function tegnStige() {
      kortStige.hidden = !stige; if (!stige) return;
      stigeListe.textContent = ''; stigeKnapper.textContent = '';
      const l = stige.liste, u = stige.utfordring, jeg = meg(), tittel = T ? T.navn : 'nummer én';
      if (!l.length) { stigeTekst.textContent = 'Ingen har spilt kamp ennå. Den første som vinner, blir ' + tittel + '.'; return; }
      stigeTekst.textContent = u
        ? (u.fra === jeg ? 'Du' : navn(u.fra)) + ' har utfordret ' + (u.til === jeg ? 'deg' : navn(u.til)) + ' om tittelen. Kampen må spilles innen ' + dager(u.igjen) + '. Hvis ikke, bytter ' + (u.fra === jeg || u.til === jeg ? 'dere' : 'de to') + ' plass.'
        : 'Slå en som står over deg, så tar du plassen. Den øverste er ' + tittel + '.';
      l.forEach((x, i) => {
        const li = el('li', x.id === jeg ? 'meg' : null);
        li.appendChild(el('span', 'u-toppliste__plass', String(i + 1)));
        li.appendChild(Uhu.ui.owlFrame(Uhu.cleanLook(ugler[x.id].look), 'u-ramme--liten ' + Uhu.ui.blob(x.id)));
        const n = el('span', 'u-toppliste__navn', navn(x.id));
        if (i === 0 && T) n.appendChild(el('span', 'u-lapp', T.navn));
        li.appendChild(n);
        const t = el('span', 'u-toppliste__tall'); t.appendChild(document.createTextNode(String(x.seire))); t.appendChild(el('span', 'u-toppliste__enhet', x.seire === 1 ? 'seier' : 'seire'));
        li.appendChild(t); stigeListe.appendChild(li);
      });
      const knapp = (tx, type, gjor) => { const b = el('button', 'u-knapp u-knapp--' + type, tx); b.type = 'button'; b.onclick = gjor; stigeKnapper.appendChild(b); };
      const bestemt = T ? T.bestemt : 'den øverste';
      if (u && u.fra === jeg) knapp('Trekk utfordringen', 'papir', () => Uhu.trekkUtfordring(SPILL).then(etterEndring, ikkeNa));
      else if (!u && l[1] && l[1].id === jeg) knapp('Utfordre ' + bestemt, 'lyng', () => {
        Uhu.ui.sheet({ title: 'Utfordre ' + navn(l[0].id) + '?', owl: Uhu.cleanLook(ugler[l[0].id].look), body: navn(l[0].id) + ' må spille en kamp mot deg innen 7 dager. Hvis ikke, bytter dere plass, og du blir ' + tittel + '.', closable: true, actions: [{ id: 'ja', label: 'Utfordre', kind: 'bra' }, { id: 'nei', label: 'Ikke nå', kind: 'papir' }] })
          .then(v => { if (v === 'ja') Uhu.utfordre(SPILL).then(etterEndring, ikkeNa); });
      });
    }
    function etterEndring(s) { stige = s; s.liste = s.liste.filter(x => ugler[x.id]); tegnStige(); kall('endret'); if (rom) rom.send('stige', {}); }
    function ikkeNa() { Uhu.ui.say('Det gikk ikke akkurat nå. Prøv igjen.', { error: true }); hentStige(); }

    return {
      apne, lukk, hentStige,
      iKamp: () => !!kamp && !kamp.ferdig,
      motstander: () => (kamp ? { key: kamp.p.key, nick: kamp.p.nick, look: kamp.p.look } : null),
      send(h, d) { if (!rom || !kamp || kamp.ferdig) return false; return rom.send(h, Object.assign({}, d, { k: kamp.k, fra: meg(), til: kamp.p.key })); },
      tapte() { ferdig(false); },
      utfordretAv() { const u = stige && stige.utfordring; return u && u.til === meg() ? { nick: navn(u.fra), igjen: u.igjen, dager: dager(u.igjen) } : null; }
    };
  };
})();
