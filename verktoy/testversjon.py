#!/usr/bin/env python3
"""Lager en testversjon av et Uhu-spill som én fil, til å legge ut som Claude-artefakt.
Bruk: testversjon.py <repo> <spill-id> <ut-fil>
Alt fra kit/ og uhu.js legges inn i filen, config er tom (demomodus), og en testugle er valgt.
Ingenting sendes til familiens database."""
import sys, re, base64, pathlib
repo, spill, ut = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3])
site = repo / 'site'
les = lambda p: (site / p).read_text(encoding='utf-8')
html = les(f'games/{spill}/index.html')

# Utseendet: tokens + byggeklosser, med skriftene lagt inn i filen
css = les('kit/uhu.css').replace("@import url('tokens.css');", les('kit/tokens.css'))
def skrift(m):
    data = (site / 'kit' / m.group(1)).read_bytes()
    return "url('data:font/woff2;base64," + base64.b64encode(data).decode() + "')"
css, n = re.subn(r"url\('(fonts/[^']+\.woff2)'\)", skrift, css)
assert n == 2, n
lenke = '<link rel="stylesheet" href="../../kit/uhu.css">'
assert html.count(lenke) == 1
html = html.replace(lenke, '<style>\n' + css + '\n</style>')

# Lagring som virker også der nettleseren ikke gir tilgang, og en testugle som er valgt fra start
start = r"""
(function () {
  var ok = false; try { localStorage.setItem('uhu-prove', '1'); localStorage.removeItem('uhu-prove'); ok = true; } catch (e) {}
  var minne = {};
  var L = window.__uhuLager = ok ? localStorage : { getItem: function (k) { return k in minne ? minne[k] : null; }, setItem: function (k, v) { minne[k] = String(v); }, removeItem: function (k) { delete minne[k]; } };
  window.UHU_CONFIG = { url: '', anonKey: '' };   // demomodus: alt lagres bare på denne enheten
  if (!L.getItem('uhu-me')) {
    var data = { look: { plumage: 'snow', eyes: 'stars', beak: 'small', hat: 'cap', shirt: 'blue' }, owned: {}, games: {}, pub: {} };
    L.setItem('uhu-demo-db', JSON.stringify({ fam: { 'TEST-TEST-TEST': 1 }, prof: { testugle: { family: 'TEST-TEST-TEST', nick: 'Testugla', pin: null, data: data, updated: 1 } }, gifts: [] }));
    L.setItem('uhu-session', JSON.stringify({ family: 'TEST-TEST-TEST', pid: 'testugle', pin: null }));
    L.setItem('uhu-me', JSON.stringify({ id: 'testugle', nick: 'Testugla', data: data, updated: 1, dirty: false }));
  }
})();
"""
uhu = les('uhu.js'); assert 'localStorage' in uhu
uhu = uhu.replace('localStorage', 'window.__uhuLager')
kit = les('kit/spill.js').replace('localStorage', 'window.__uhuLager')
# Testversjonen har ingen forside å gå til
assert kit.count('location.replace(HUB)') == 2 and kit.count('location.href = HUB') == 1
kit = kit.replace('location.replace(HUB)', 'void 0').replace('location.href = HUB', "Uhu.ui.say('Dette er testversjonen. I Uhu kommer du til forsiden herfra.', { ms: 4200 })")
skript = '<script>' + start + '</script>\n<script>\n' + uhu + '\n</script>\n<script>\n' + les('endringer.js') + '\n</script>\n<script>\n' + kit + '\n</script>'
gamle = '<script src="../../config.js"></script>\n<script src="../../uhu.js"></script>\n<script src="../../kit/spill.js"></script>'
assert html.count(gamle) == 1
html = html.replace(gamle, skript)
# «Til Uhu» etter en runde: tilbake til starten av spillet
hjem = "if (valg === 'hjem') spill.exit(); else visVelg();"
if hjem in html: html = html.replace(hjem, "if (valg === 'hjem') spill.exit(); visVelg();")
assert 'src="../' not in html and 'href="../' not in html, 'noe peker fortsatt ut av filen'
tittel = re.search(r'<title>(.*?)</title>', html).group(1)
html = html.replace('<title>' + tittel + '</title>', '<title>' + tittel + ' (testversjon)</title>', 1)
ut.parent.mkdir(parents=True, exist_ok=True)
ut.write_text(html, encoding='utf-8')
print(ut, round(len(html.encode()) / 1024), 'kB')
