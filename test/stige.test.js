/* Stigen (toppliste i kamp) og utfordring med frist.
   Kjører de samme kampene to ganger gjennom den ekte site/uhu.js:
     1. i demomodus, mot etterligningen i uhu.js
     2. mot den ekte SQL-en i supabase/ (schema.sql, 003 og 004), i en Postgres som kjører i Node
   Kjør med: node test/stige.test.js
   Del 2 trenger pakken @electric-sql/pglite. Finnes den ikke, kjøres bare del 1.
   Den ligger ikke i repoet: installer den et annet sted og pek dit med NODE_PATH. */
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const rot = path.join(__dirname, '..');
/* Svarene kommer fra en annen kjørekontekst, så de sammenlignes som tekst. */
const lik = (a, b, hva) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), hva);
const kode = fs.readFileSync(path.join(rot, 'site', 'uhu.js'), 'utf8');

function enhet(fetch) {
  const lager = {};
  const ctx = {
    console, setTimeout, clearTimeout, Promise, JSON, Math, Date, Object, Array, Set, String, Number, Error, Uint8Array,
    localStorage: { getItem: k => (k in lager ? lager[k] : null), setItem: (k, v) => { lager[k] = String(v); }, removeItem: k => { delete lager[k]; } },
    document: { addEventListener() {}, hidden: false }, location: { reload() {} },
    crypto: require('crypto').webcrypto, fetch
  };
  ctx.window = ctx; ctx.addEventListener = () => {};
  ctx.UHU_CONFIG = fetch ? { url: 'http://db', anonKey: 'k' } : {};
  vm.createContext(ctx); vm.runInContext(kode, ctx);
  return { Uhu: ctx.Uhu, lager };
}

/* De samme kampene for begge. spol(dager) later som om utfordringen ble sendt så mange dager tidligere. */
async function kamper(navn, Uhu, spol) {
  const S = 'blokkert';
  const ider = async () => (await Uhu.stige(S)).liste.map(x => navnAv[x.id]);
  const navnAv = {}, pin = { B: '1234' }, id = {};
  await Uhu.createFamily();
  for (const n of ['A', 'B', 'C', 'D']) { id[n] = (await Uhu.createProfile(n, pin[n] || null)).id; navnAv[id[n]] = n; Uhu.logout(); }
  const som = n => Uhu.login(id[n], pin[n] || null);
  const taper = async (t, v) => { await som(t); const r = await Uhu.meldTap(S, id[v]); Uhu.logout(); return r; };
  const feiler = async (f, kode) => { try { await f(); } catch (e) { assert.strictEqual(e.code, kode); return; } assert.fail('skulle feilet med ' + kode); };

  lik(await ider(), [], 'tom stige');
  await taper('A', 'B'); lik(await ider(), ['B', 'A'], 'to nye: vinneren over taperen');
  await taper('C', 'A'); lik(await ider(), ['B', 'A', 'C'], 'ny taper kommer inn nederst');
  await taper('A', 'C'); lik(await ider(), ['B', 'C', 'A'], 'vinner under taper: tar plassen');
  await taper('A', 'B'); lik(await ider(), ['B', 'C', 'A'], 'vinner over taper: ingen flytter seg');
  let r = await taper('B', 'D'); lik(await ider(), ['D', 'B', 'C', 'A'], 'ny vinner slår den øverste: rett til topps');
  lik(r.liste.map(x => [navnAv[x.id], x.seire, x.tap]), [['D', 1, 0], ['B', 2, 1], ['C', 1, 1], ['A', 1, 3]], 'seire og tap');
  assert.strictEqual(navnAv[(await Uhu.titler())[S]], 'D', 'tittelen følger den øverste');

  /* Bare egne tap, og bare med riktig PIN. */
  await som('A'); await feiler(() => Uhu.meldTap(S, id.A), 'ukjent-mottaker'); await feiler(() => Uhu.meldTap(S, '00000000-0000-4000-8000-000000000000'), 'ukjent-mottaker'); Uhu.logout();
  await feiler(() => Uhu.login(id.B, '0000'), 'feil-pin');

  /* Utfordring med frist: bare nummer to. */
  await som('C'); await feiler(() => Uhu.utfordre(S), 'ikke-nummer-to'); Uhu.logout();
  await som('B'); r = await Uhu.utfordre(S); Uhu.logout();
  lik([navnAv[r.utfordring.fra], navnAv[r.utfordring.til], r.utfordring.igjen], ['B', 'D', 7], 'utfordring sendt');
  await spol(6); r = await Uhu.stige(S); assert.strictEqual(r.utfordring.igjen, 1, 'én dag igjen'); lik(await ider(), ['D', 'B', 'C', 'A']);
  await spol(1); r = await Uhu.stige(S); assert.strictEqual(r.utfordring, null, 'fristen ute: utfordringen er borte');
  lik(await ider(), ['B', 'D', 'C', 'A'], 'fristen ute: de to bytter plass');
  assert.strictEqual(navnAv[(await Uhu.titler())[S]], 'B');

  /* En kamp mellom de to avgjør utfordringen, uansett hvem som vinner. */
  await som('D'); await Uhu.utfordre(S); Uhu.logout();
  r = await taper('D', 'B'); assert.strictEqual(r.utfordring, null, 'majoren vant: utfordringen er borte'); lik(await ider(), ['B', 'D', 'C', 'A']);
  await som('D'); await Uhu.utfordre(S); Uhu.logout();
  r = await taper('B', 'D'); assert.strictEqual(r.utfordring, null); lik(await ider(), ['D', 'B', 'C', 'A'], 'utfordreren vant: ny major');

  /* Står ikke utfordreren lenger som nummer to, faller utfordringen bort. */
  await som('B'); await Uhu.utfordre(S); Uhu.logout();
  r = await taper('B', 'C'); assert.strictEqual(r.utfordring, null, 'utfordreren ble forbigått'); lik(await ider(), ['D', 'C', 'B', 'A']);

  /* Fristen gjøres også opp når bare titlene leses. */
  await som('C'); await Uhu.utfordre(S); Uhu.logout(); await spol(9);
  assert.strictEqual(navnAv[(await Uhu.titler())[S]], 'C', 'titler gjør opp fristen');

  /* Trekke utfordringen: bare den som sendte den. */
  await som('D'); await Uhu.utfordre(S); Uhu.logout();
  await som('A'); r = await Uhu.trekkUtfordring(S); Uhu.logout(); assert.ok(r.utfordring, 'en annen kan ikke trekke den');
  await som('D'); r = await Uhu.trekkUtfordring(S); Uhu.logout(); assert.strictEqual(r.utfordring, null, 'trukket');

  /* Hvert spill har sin egen stige. */
  await som('A'); await Uhu.meldTap('memory', id.C); Uhu.logout();
  lik((await Uhu.stige('memory')).liste.map(x => navnAv[x.id]), ['C', 'A']);
  lik(await ider(), ['C', 'D', 'B', 'A']);

  /* En ugle som slettes, forsvinner fra stigen, og utfordringen til den også. */
  await som('D'); await Uhu.utfordre(S); Uhu.logout();
  await som('C'); await Uhu.deleteMe();
  lik(await ider(), ['D', 'B', 'A'], 'slettet ugle er borte');
  assert.strictEqual((await Uhu.stige(S)).utfordring, null);
  assert.strictEqual(navnAv[(await Uhu.titler())[S]], 'D');
  console.log('ok: ' + navn);
}

(async () => {
  /* 1. Demomodus */
  const demo = enhet(null);
  await kamper('stigen i demomodus', demo.Uhu, async dager => {
    const d = JSON.parse(demo.lager['uhu-demo-db']); Object.values(d.utf).forEach(u => { u.dag -= dager; }); demo.lager['uhu-demo-db'] = JSON.stringify(d);
  });

  /* 2. Den ekte SQL-en */
  let PGlite, pgcrypto;
  try { ({ PGlite } = require('@electric-sql/pglite')); ({ pgcrypto } = require('@electric-sql/pglite/contrib/pgcrypto')); }
  catch (e) { console.log('hoppet over: stigen i SQL (mangler @electric-sql/pglite)'); return; }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec('create role anon; create role authenticated; create schema extensions;');
  for (const f of ['schema.sql', '003-lagre-uten-a-overskrive.sql', '004-stige.sql', '004-stige.sql']) await db.exec(fs.readFileSync(path.join(rot, 'supabase', f), 'utf8'));
  await db.exec('grant usage on schema public, extensions to anon; set role anon;');
  const fetch = async (url, o) => {
    const fn = url.split('/rpc/')[1], a = JSON.parse(o.body), k = Object.keys(a);
    try {
      const q = await db.query('select * from ' + fn + '(' + k.map((n, i) => n + ' => $' + (i + 1)).join(', ') + ') as r', k.map(n => (a[n] !== null && typeof a[n] === 'object' ? JSON.stringify(a[n]) : a[n])));
      const svar = fn === 'uhu_list_profiles' ? q.rows : (q.rows[0] ? q.rows[0].r : null);
      return { ok: true, text: async () => JSON.stringify(svar === undefined ? null : svar) };
    } catch (e) { return { ok: false, status: 400, text: async () => JSON.stringify({ message: e.message }) }; }
  };
  const sky = enhet(fetch);
  await kamper('stigen i SQL (supabase/004-stige.sql)', sky.Uhu, async dager => {
    await db.exec('reset role; update uhu_utfordringer set dag = dag - ' + (dager | 0) + '; set role anon;');
  });
  /* Tabellene er låst, og hjelperne kan ikke kalles utenfra. */
  for (const sql of ['select * from uhu_stige', 'select * from uhu_utfordringer', "select uhu_stige_rydd('x','y')", "select uhu_stige_flytt('x','y',gen_random_uuid(),gen_random_uuid())"]) {
    let nektet = false; try { await db.query(sql); } catch (e) { nektet = /permission denied/.test(e.message); }
    assert.ok(nektet, 'skulle vært nektet: ' + sql);
  }
  console.log('ok: tabellene og hjelperne er låst for appens rolle');
})().catch(e => { console.error('FEIL:', e.message); process.exit(1); });
