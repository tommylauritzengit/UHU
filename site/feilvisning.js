/* Uhu: feilvisning på forsiden.
   Skrevet i gammel JavaScript (ES5) med vilje, så den virker også der resten av koden stopper.
   Lastes først av alt i <head>. Samler feil mens siden lastes. Er ingen skjerm synlig etter
   noen sekunder, eller har noe gått galt, legges en boks med feilteksten over siden.
   Fargene står som tall her fordi boksen må synes selv om kit/uhu.css ikke virker. */
(function () {
  'use strict';
  var feil = [];
  var vist = false;

  function legg(t) { if (feil.length < 20) feil.push(t); }

  /* Feil i skript og filer som ikke lastes. true = fanger også feil på <script> og <link>. */
  window.addEventListener('error', function (e) {
    var m = e && e.target;
    if (m && m !== window && (m.src || m.href)) {
      legg('Fikk ikke lastet: ' + (m.src || m.href));
      return;
    }
    var fil = (e.filename || '').replace(location.origin, '');
    legg((e.message || 'Ukjent feil') + (fil ? ' (' + fil + ':' + e.lineno + ':' + e.colno + ')' : ''));
    if (e.error && e.error.stack) legg('Spor: ' + String(e.error.stack).split('\n').slice(0, 4).join(' | '));
  }, true);

  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    legg('Løfte som feilet: ' + (r && (r.message || r.code) ? (r.message || r.code) : String(r)));
  });

  function stil(el) {
    if (!el) return 'finnes ikke';
    var s = window.getComputedStyle(el);
    var r = el.getBoundingClientRect();
    return 'hidden=' + el.hidden + ', display=' + s.display + ', opacity=' + s.opacity +
      ', visibility=' + s.visibility + ', størrelse=' + Math.round(r.width) + 'x' + Math.round(r.height);
  }

  function synligSkjerm() {
    var ider = ['scrFam', 'scrPick', 'scrHub'];
    for (var i = 0; i < ider.length; i++) {
      var el = document.getElementById(ider[i]);
      if (el && !el.hidden && el.getBoundingClientRect().height > 0) return ider[i];
    }
    return null;
  }

  function vis(grunn) {
    if (vist) return;
    vist = true;
    var rot = document.documentElement;
    var linjer = [
      'Grunn: ' + grunn,
      'Nettleser: ' + navigator.userAgent,
      'Adresse: ' + location.href,
      'Uhu lastet: ' + (window.Uhu ? 'ja' : 'nei') + ', config: ' + (window.UHU_CONFIG ? 'ja' : 'nei'),
      'Stilark: ' + document.styleSheets.length + ', --u-blekk=' +
        (window.getComputedStyle(rot).getPropertyValue('--u-blekk') || '(tom)'),
      'scrFam: ' + stil(document.getElementById('scrFam')),
      'scrPick: ' + stil(document.getElementById('scrPick')),
      'scrHub: ' + stil(document.getElementById('scrHub')),
      '',
      'Feil (' + feil.length + '):'
    ].concat(feil.length ? feil : ['(ingen feil fanget)']);

    var boks = document.createElement('div');
    boks.setAttribute('role', 'alert');
    boks.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;bottom:12px;z-index:99999;' +
      'background:#FFFFFF;color:#1B1840;border:4px solid #1B1840;border-radius:12px;padding:16px;' +
      'overflow:auto;-webkit-overflow-scrolling:touch;font:14px/1.4 -apple-system,Helvetica,Arial,sans-serif';
    var tittel = document.createElement('p');
    tittel.style.cssText = 'font-weight:bold;font-size:18px;margin:0 0 8px';
    tittel.textContent = 'Uhu fikk ikke startet. Ta et bilde av skjermen og send det til pappa.';
    var tekst = document.createElement('pre');
    tekst.style.cssText = 'white-space:pre-wrap;word-break:break-word;margin:0 0 12px;font:12px/1.4 Menlo,Courier,monospace';
    tekst.textContent = linjer.join('\n');
    var knapp = document.createElement('button');
    knapp.type = 'button';
    knapp.textContent = 'Prøv på nytt';
    knapp.style.cssText = 'font-size:16px;padding:10px 16px;border:3px solid #1B1840;border-radius:10px;background:#FFD84D;color:#1B1840';
    knapp.onclick = function () { location.reload(); };
    var lukk = document.createElement('button');
    lukk.type = 'button';
    lukk.textContent = 'Lukk';
    lukk.style.cssText = knapp.style.cssText + ';margin-left:8px;background:#FFFFFF';
    lukk.onclick = function () { boks.parentNode.removeChild(boks); };
    boks.appendChild(tittel);
    boks.appendChild(tekst);
    boks.appendChild(knapp);
    boks.appendChild(lukk);
    document.body.appendChild(boks);
  }

  window.addEventListener('load', function () {
    setTimeout(function () {
      var s = synligSkjerm();
      if (!s) vis('ingen skjerm vises etter 3 sekunder');
      else if (feil.length) vis('skjermen ' + s + ' vises, men det kom feil');
    }, 3000);
  });
})();
