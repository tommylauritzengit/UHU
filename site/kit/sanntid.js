/* ============================================================
   Uhu: sanntid mellom enheter
   ------------------------------------------------------------
   Lar to enheter i samme familie snakke sammen mens de spiller,
   og se hvem som er inne akkurat nå. Brukes av spill med lobby
   og kamp. Lastes etter uhu.js.

     const rom = Uhu.sanntid({ rom: 'blokkert', nokkel: ugleId });
     rom.on('tilstand', t => …);     // 'kobler', 'inne' eller 'ute'
     rom.on('inne', liste => …);     // hvem som er her nå
     rom.on('rader', data => …);     // egne hendelser fra andre enheter
     rom.vis({ nick, look });        // vis meg for de andre
     rom.send('rader', { n: 2 });    // til alle andre i rommet
     rom.lukk();                     // gå ut. Da forsvinner jeg hos de andre

   Personvern (regel i docs/ARKITEKTUR.md):
   - Ingenting av dette lagres. Det som sendes, finnes bare mens begge er inne.
   - Rommet har et navn som er regnet ut fra familiekoden. Bare enheter som har
     koden, finner det. Koden selv sendes ikke som romnavn.
   - Send bare kallenavn, utseende og det spillet trenger. Aldri noe annet om spilleren.
   - PIN beskytter ikke rommet. Den som har familiekoden, kan være med.

   Med database (config.js fylt ut) går dette over Supabase Realtime.
   Uten (demomodus) går det mellom faner i samme nettleser, så det kan testes lokalt.
   ============================================================ */
(function () {
  'use strict';
  const Uhu = window.Uhu;
  if (!Uhu) throw new Error('Uhu: last uhu.js før kit/sanntid.js');
  const cfg = window.UHU_CONFIG || {};
  const sky = !!(cfg.url && cfg.anonKey);

  /* Romnavnet: en avtrykk av familiekoden og navnet på rommet. */
  function romnavn(kode, rom) {
    const tekst = 'uhu|' + kode + '|' + rom;
    function enkel() { let a = 2166136261, b = 5381; for (let i = 0; i < tekst.length; i++) { const c = tekst.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; } return ('0000000' + a.toString(16)).slice(-8) + ('0000000' + b.toString(16)).slice(-8); }
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve('uhu-' + enkel());
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst)).then(function (buf) {
      return 'uhu-' + Array.prototype.map.call(new Uint8Array(buf).slice(0, 16), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    }).catch(function () { return 'uhu-' + enkel(); });
  }

  Uhu.sanntid = function (opts) {
    opts = opts || {};
    const lyttere = {};
    const nokkel = String(opts.nokkel || '');
    let tilstand = 'kobler', lukket = false, meta = null, tilstede = {};
    function meld(h, d) { (lyttere[h] || []).slice().forEach(function (f) { try { f(d); } catch (e) { setTimeout(function () { throw e; }); } }); }
    function sett(t) { if (t !== tilstand) { tilstand = t; meld('tilstand', t); } }
    function liste() { return Object.keys(tilstede).map(function (k) { const m = tilstede[k][0] || {}; const r = {}; Object.keys(m).forEach(function (x) { if (x !== 'phx_ref' && x !== 'phx_ref_prev') r[x] = m[x]; }); r.key = k; return r; }); }
    function meldInne() { meld('inne', liste()); }

    const rom = {
      get tilstand() { return tilstand; },
      on(h, f) { (lyttere[h] = lyttere[h] || []).push(f); return rom; },
      inne: liste,
      /* Til rommet er koblet opp, huskes bare hvem jeg er. Resten byttes ut av medSky eller medFaner. */
      send() { return false; },
      vis(m) { meta = m || {}; },
      skjul() { meta = null; },
      lukk() { lukket = true; sett('ute'); }
    };

    const kode = Uhu.family();
    if (!kode) { setTimeout(function () { sett('ute'); }); return rom; }

    romnavn(kode, opts.rom || 'rom').then(function (navn) { if (!lukket) (sky ? medSky : medFaner)(navn); });

    /* ---------- Supabase Realtime ---------- */
    function medSky(navn) {
      const emne = 'realtime:' + navn;
      const adr = cfg.url.replace(/^http/i, 'ws').replace(/\/$/, '') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.anonKey) + '&vsn=1.0.0';
      let ws = null, ref = 0, joinRef = null, puls = 0, vent = 0, forsok = 0, medToken = false, inne = false;
      function ut(hendelse, last, r) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: emne, event: hendelse, payload: last, ref: r || String(++ref), join_ref: joinRef })); }
      function bliMed() {
        joinRef = String(++ref); inne = false;
        const last = { config: { broadcast: { ack: false, self: false }, presence: { key: nokkel, enabled: true }, postgres_changes: [], private: false } };
        if (medToken) last.access_token = cfg.anonKey;
        ut('phx_join', last, joinRef);
      }
      function koble() {
        if (lukket) return;
        clearTimeout(vent); sett('kobler');
        try { ws = new WebSocket(adr); } catch (e) { igjen(); return; }
        ws.onopen = function () { forsok = 0; bliMed(); clearInterval(puls); puls = setInterval(function () { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); }, 25000); };
        ws.onmessage = function (e) {
          let m; try { m = JSON.parse(e.data); } catch (x) { return; }
          if (m.topic !== emne) return;
          const p = m.payload || {};
          if (m.event === 'phx_reply' && m.ref === joinRef) {
            if (p.status === 'ok') { inne = true; sett('inne'); if (meta) ut('presence', { type: 'presence', event: 'track', payload: meta }); }
            else if (!medToken) { medToken = true; bliMed(); }     /* nøkkelen i adressen holder vanligvis. Hvis ikke: prøv med den som token også */
            else { sett('ute'); }
          } else if (m.event === 'broadcast') { if (p.event) meld(p.event, p.payload || {}); }
          else if (m.event === 'presence_state') { tilstede = {}; Object.keys(p).forEach(function (k) { tilstede[k] = (p[k].metas || []).slice(); }); meldInne(); }
          else if (m.event === 'presence_diff') {
            Object.keys(p.leaves || {}).forEach(function (k) { const bort = (p.leaves[k].metas || []).map(function (x) { return x.phx_ref; }); tilstede[k] = (tilstede[k] || []).filter(function (x) { return bort.indexOf(x.phx_ref) < 0; }); if (!tilstede[k].length) delete tilstede[k]; });
            Object.keys(p.joins || {}).forEach(function (k) { const nye = p.joins[k].metas || []; const refs = nye.map(function (x) { return x.phx_ref; }); tilstede[k] = nye.concat((tilstede[k] || []).filter(function (x) { return refs.indexOf(x.phx_ref) < 0; })); });
            meldInne();
          } else if (m.event === 'phx_error' || m.event === 'phx_close') { if (!lukket) { inne = false; sett('kobler'); setTimeout(function () { if (ws && ws.readyState === 1 && !lukket) bliMed(); }, 1000); } }
        };
        ws.onclose = function () { clearInterval(puls); inne = false; if (!lukket) igjen(); };
        ws.onerror = function () {};
      }
      function igjen() { sett('kobler'); tilstede = {}; meldInne(); clearTimeout(vent); vent = setTimeout(koble, Math.min(8000, 1000 * Math.pow(2, forsok++))); }
      function synlig() { if (!lukket && !document.hidden && (!ws || ws.readyState > 1)) { forsok = 0; koble(); } }
      document.addEventListener('visibilitychange', synlig);
      window.addEventListener('online', synlig);
      rom.send = function (h, d) { if (inne) ut('broadcast', { type: 'broadcast', event: h, payload: d || {} }); return inne; };
      rom.vis = function (m) { meta = m || {}; if (inne) ut('presence', { type: 'presence', event: 'track', payload: meta }); };
      rom.skjul = function () { meta = null; if (inne) ut('presence', { type: 'presence', event: 'untrack' }); };
      rom.lukk = function () { lukket = true; clearInterval(puls); clearTimeout(vent); document.removeEventListener('visibilitychange', synlig); window.removeEventListener('online', synlig); try { if (ws && ws.readyState === 1) { ut('phx_leave', {}); ws.close(1000); } else if (ws) ws.close(); } catch (e) {} tilstede = {}; sett('ute'); };
      window.addEventListener('pagehide', function () { if (!lukket) { try { if (ws) ws.close(1000); } catch (e) {} } });
      koble();
    }

    /* ---------- Demomodus: mellom faner i samme nettleser ---------- */
    function medFaner(navn) {
      if (!window.BroadcastChannel) { sett('ute'); return; }
      const bc = new BroadcastChannel('uhu-sanntid-' + navn);
      const meg = Math.random().toString(36).slice(2);
      const sett_sist = {};
      function her() { if (meta) bc.postMessage({ t: 'her', fra: meg, k: nokkel, m: meta }); }
      bc.onmessage = function (e) {
        const d = e.data || {}; if (d.fra === meg) return;
        if (d.t === 'b') meld(d.e, d.p || {});
        else if (d.t === 'hei') her();
        else if (d.t === 'her') { sett_sist[d.fra] = { k: d.k, tid: Date.now() }; tilstede[d.k] = [d.m]; meldInne(); }
        else if (d.t === 'ha-det') { const s = sett_sist[d.fra]; if (s) { delete tilstede[s.k]; delete sett_sist[d.fra]; meldInne(); } }
      };
      const puls = setInterval(function () {
        her();
        let endret = false;
        Object.keys(sett_sist).forEach(function (f) { if (Date.now() - sett_sist[f].tid > 5000) { delete tilstede[sett_sist[f].k]; delete sett_sist[f]; endret = true; } });
        if (endret) meldInne();
      }, 1500);
      rom.send = function (h, d) { bc.postMessage({ t: 'b', fra: meg, e: h, p: d || {} }); return true; };
      rom.vis = function (m) { meta = m || {}; her(); };
      rom.skjul = function () { meta = null; bc.postMessage({ t: 'ha-det', fra: meg }); };
      rom.lukk = function () { lukket = true; clearInterval(puls); try { bc.postMessage({ t: 'ha-det', fra: meg }); bc.close(); } catch (e) {} tilstede = {}; sett('ute'); };
      window.addEventListener('pagehide', function () { if (!lukket) { try { bc.postMessage({ t: 'ha-det', fra: meg }); } catch (e) {} } });
      setTimeout(function () { sett('inne'); bc.postMessage({ t: 'hei', fra: meg }); });
    }

    return rom;
  };
})();
