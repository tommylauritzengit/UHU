/* Samme ugle på to enheter: laster den ekte site/uhu.js to ganger og lar dem snakke med en liten
   etterligning av databasen. Kjør med: node test/synk.test.js */
const vm = require('vm'), fs = require('fs'), assert = require('assert');
const kode = fs.readFileSync(require("path").join(__dirname, "..", "site", "uhu.js"), 'utf8');
const pust = ms => new Promise(r => setTimeout(r, ms));
const kopi = v => JSON.parse(JSON.stringify(v));

function database() {
  const db = { prof: {}, kall: [] , klokke: 1000 };
  db.rpc = async (fn, a) => {
    await pust(5 + Math.random() * 10);
    db.kall.push(fn);
    const p = db.prof[a.p_id];
    if (fn === 'uhu_get_profile') return { id: a.p_id, nick: p.nick, data: kopi(p.data), updated: p.updated };
    if (fn === 'uhu_sync_profile') {
      if (Math.abs(p.updated - a.p_base) >= 0.5) return { ok: false, nick: p.nick, data: kopi(p.data), updated: p.updated };
      p.nick = a.p_nick; p.data = kopi(a.p_data); p.updated = ++db.klokke + 0.717; return { ok: true, updated: p.updated };
    }
    if (fn === 'uhu_save_profile') { p.nick = a.p_nick; p.data = kopi(a.p_data); p.updated = ++db.klokke; return p.updated; }   // den gamle, som skriver over
    if (fn === 'uhu_list_profiles') return Object.entries(db.prof).map(([id, q]) => ({ id, nick: q.nick, look: q.data.look, has_pin: false, pub: q.data.pub || {} }));
    throw new Error('ukjent ' + fn);
  };
  return db;
}
function enhet(db, lager) {
  lager = lager || {};
  const hendelser = {};
  const ctx = {
    console, setTimeout, clearTimeout, Promise, JSON, Math, Date, Object, Array, Set, String, Number, Error,
    localStorage: { getItem: k => (k in lager ? lager[k] : null), setItem: (k, v) => { lager[k] = String(v); }, removeItem: k => { delete lager[k]; } },
    document: { addEventListener() {}, hidden: false },
    location: { reload() {} },
    crypto: { randomUUID: () => 'x' },
    fetch: async (url, o) => { const fn = url.split('/rpc/')[1]; const j = await db.rpc(fn, JSON.parse(o.body)); return { ok: true, text: async () => JSON.stringify(j) }; },
  };
  ctx.window = ctx; ctx.addEventListener = (n, f) => { hendelser[n] = f; };
  ctx.UHU_CONFIG = { url: 'http://db', anonKey: 'k' };
  vm.createContext(ctx); vm.runInContext(kode, ctx);
  return { Uhu: ctx.Uhu, lager };
}
/* Det samme som spillskallet (kit/spill.js) gjør med spillets data. */
function spill(Uhu, id, defaults, pub) {
  const data = {}; let hentet = false;
  function hentInn() { const ny = Uhu.game(id, defaults, hentet ? data : null) || kopi(defaults); Object.keys(data).forEach(k => delete data[k]); Object.assign(data, ny); hentet = true; }
  hentInn(); Uhu.onChange(me => { if (me) hentInn(); });
  return { data, save: () => Uhu.saveGame(id, data, pub(data)), ready: Uhu.refresh().then(() => hentInn()) };
}
const STD = { best: 0, runder: 0, rette: 0, mane: false, uendelig: false };
const start = () => ({ look: { plumage: 'brown', eyes: 'round', beak: 'small', hat: 'beanie', shirt: 'none' }, owned: {}, games: { stabletarn: { best: 66, runder: 17, rette: 19, mane: false, uendelig: false }, ugletyven: { coins: 237, best: { fast: 73 }, owned: {}, hat: 'hat_none' } }, pub: { stabletarn: { best: 66 }, ugletyven: { best: 73 } } });
async function logginn(db, lager) { const e = enhet(db, lager); e.lager['uhu-session'] = JSON.stringify({ family: 'F', pid: 'synni' }); const e2 = enhet(db, e.lager); await e2.Uhu.login('synni', null); return e2; }

(async () => {
  /* 1. Det som skjedde 13. desember: samme ugle på iPad og telefon. Telefonen når 120, iPaden spiller korte runder. */
  let db = database(); db.prof.synni = { nick: 'Synni', data: start(), updated: 1000.5 };
  let ipad = await logginn(db), tlf = await logginn(db);
  let gi = spill(ipad.Uhu, 'stabletarn', STD, d => ({ best: d.best })), gt = spill(tlf.Uhu, 'stabletarn', STD, d => ({ best: d.best }));
  await gi.ready; await gt.ready;
  for (let n = 67; n <= 120; n++) { gt.data.best = n; gt.save(); if (n % 9 === 0) { gi.data.runder++; gi.save(); } await pust(120); }
  gt.data.runder++; gt.save();
  await pust(900);
  gi.data.runder++; gi.save();            // iPaden avslutter en runde etter at telefonen er ferdig
  await pust(1200);
  assert.strictEqual(db.prof.synni.data.games.stabletarn.best, 120, 'rekorden fra telefonen står');
  assert.strictEqual(db.prof.synni.data.pub.stabletarn.best, 120, 'topplista viser rekorden');
  assert.strictEqual(gi.data.best, 120, 'iPaden har fått rekorden inn i spillet');
  assert.ok(db.prof.synni.data.games.stabletarn.runder >= 18);
  assert.strictEqual(db.prof.synni.data.games.ugletyven.coins, 237);
  console.log('1 ok: rekord 120 overlever, runder', db.prof.synni.data.games.stabletarn.runder, '· kall til databasen:', db.kall.length);

  /* 2. Et spill som jobber i sin egen kopi og aldri henter på nytt (slik Ugletyven gjør midt i en runde). */
  db = database(); db.prof.synni = { nick: 'Synni', data: start(), updated: 1000.5 };
  ipad = await logginn(db); tlf = await logginn(db);
  const curI = ipad.Uhu.game('ugletyven'), curT = tlf.Uhu.game('ugletyven');
  curT.best.fast = 300; curT.coins = 250; tlf.Uhu.saveGame('ugletyven', curT, { best: 300 }); await tlf.Uhu.flush();
  curI.hat = 'hat_crown'; ipad.Uhu.saveGame('ugletyven', curI, { best: curI.best.fast }); await ipad.Uhu.flush();
  curI.coins -= 0; ipad.Uhu.saveGame('ugletyven', curI, { best: curI.best.fast }); await ipad.Uhu.flush();   // lagrer en gang til med gammel kopi
  let u = db.prof.synni.data;
  assert.deepStrictEqual([u.games.ugletyven.best.fast, u.games.ugletyven.coins, u.games.ugletyven.hat, u.pub.ugletyven.best], [300, 250, 'hat_crown', 300]);
  console.log('2 ok: gammel arbeidskopi skriver ikke over rekord og gull');

  /* 3. Bruk av gull på én enhet gir ikke gullet tilbake fra den andre. */
  curT.coins -= 100; tlf.Uhu.saveGame('ugletyven', curT, { best: 300 }); await tlf.Uhu.flush();
  ipad.Uhu.save({ look: { plumage: 'brown', eyes: 'round', beak: 'small', hat: 'cap', shirt: 'none' } }); await ipad.Uhu.flush();
  u = db.prof.synni.data;
  assert.strictEqual(u.games.ugletyven.coins, 150); assert.strictEqual(u.look.hat, 'cap');
  await tlf.Uhu.refresh();
  assert.strictEqual(tlf.Uhu.me().data.look.hat, 'cap', 'telefonen får det nye utseendet');
  assert.strictEqual(tlf.Uhu.me().dirty, false);
  console.log('3 ok: brukt gull kommer ikke tilbake');

  /* 4. Uten nett: endringen ligger på enheten og flettes inn når siden lastes igjen. */
  db = database(); db.prof.synni = { nick: 'Synni', data: start(), updated: 1000.5 };
  ipad = await logginn(db); tlf = await logginn(db);
  gi = spill(ipad.Uhu, 'stabletarn', STD, d => ({ best: d.best })); await gi.ready;
  const ekte = db.rpc; db.rpc = async () => { throw new Error('nede'); };
  gi.data.best = 90; gi.data.uendelig = true; gi.save(); await ipad.Uhu.flush();
  assert.strictEqual(ipad.Uhu.online, false);
  db.rpc = ekte;
  gt = spill(tlf.Uhu, 'stabletarn', STD, d => ({ best: d.best })); await gt.ready; gt.data.best = 80; gt.data.runder = 30; gt.save(); await tlf.Uhu.flush();
  const ipad2 = enhet(db, ipad.lager);                       // siden lastes på nytt
  const g2 = spill(ipad2.Uhu, 'stabletarn', STD, d => ({ best: d.best })); await g2.ready; await ipad2.Uhu.flush();
  assert.deepStrictEqual(kopi(db.prof.synni.data.games.stabletarn), { best: 90, runder: 30, rette: 19, mane: false, uendelig: true });
  assert.strictEqual(g2.data.runder, 30);
  console.log('4 ok: ulagret endring overlever og flettes');

  /* 5. En enhet med ugla lagret på gammelt vis (uten base), og en gammel side som fortsatt skriver over. */
  db = database(); db.prof.synni = { nick: 'Synni', data: start(), updated: 1000.5 };
  const gml = { 'uhu-session': JSON.stringify({ family: 'F', pid: 'synni' }), 'uhu-me': JSON.stringify({ id: 'synni', nick: 'Synni', data: start(), updated: 1000.5, dirty: false }) };
  db.prof.synni.data.games.stabletarn.best = 120; db.prof.synni.data.pub.stabletarn.best = 120; db.prof.synni.data.look.hat = 'cap'; db.prof.synni.updated = 2000.25;
  const e5 = enhet(db, gml); const g5 = spill(e5.Uhu, 'stabletarn', STD, d => ({ best: d.best })); await g5.ready;
  assert.strictEqual(g5.data.best, 120); assert.strictEqual(e5.Uhu.me().data.look.hat, 'cap');
  g5.data.runder++; g5.save(); await e5.Uhu.flush();
  assert.strictEqual(db.prof.synni.data.games.stabletarn.best, 120); assert.strictEqual(db.prof.synni.data.games.stabletarn.runder, 18);
  console.log('5 ok: gammel lagring på enheten tas riktig inn');

  /* 6. Bytter ugle rett etter en runde: det siste blir sendt likevel. */
  db = database(); db.prof.synni = { nick: 'Synni', data: start(), updated: 1000.5 };
  tlf = await logginn(db); gt = spill(tlf.Uhu, 'stabletarn', STD, d => ({ best: d.best })); await gt.ready;
  gt.data.best = 121; gt.save(); tlf.Uhu.logout(); await pust(100);
  assert.strictEqual(db.prof.synni.data.games.stabletarn.best, 121);
  console.log('6 ok: sendes ved bytte av ugle');

  /* 7. flett: reglene hver for seg */
  const f = ipad.Uhu.flett;
  assert.strictEqual(f(66, 120, 66), 120); assert.strictEqual(f(80, 120, 66), 120); assert.strictEqual(f(187, 237, 237), 187);
  assert.strictEqual(f(false, true, true), false); assert.strictEqual(f('a', 'b', 'a'), 'b'); assert.strictEqual(f('a', 'b', 'c'), 'a');
  assert.deepStrictEqual(kopi(f(['a', 'b'], ['a', 'c'], ['a'])), ['a', 'c', 'b']);
  assert.deepStrictEqual(kopi(f([1, 0, 0], [0, 3, 0], [0, 2, 0])), [1, 3, 0]);
  assert.deepStrictEqual(kopi(f({ a: 1 }, { a: 1, b: 2 }, { a: 1 })), { a: 1, b: 2 });
  assert.deepStrictEqual(kopi(f({ a: 1, ny: 0 }, { a: 5 }, { a: 1, ny: 0 })), { a: 5 });
  assert.deepStrictEqual(kopi(f({ b: 1, a: { x: 1 } }, { a: { x: 1 }, b: 1 }, undefined)), { a: { x: 1 }, b: 1 });
  console.log('7 ok: fletteregler');
})().catch(e => { console.error('FEIL', e); process.exit(1); });
