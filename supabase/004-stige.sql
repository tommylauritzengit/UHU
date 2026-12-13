-- Uhu: stige (toppliste i kamp) og utfordring med frist
-- Lim inn hele denne filen i SQL Editor i Supabase og trykk Run. Den kan kjøres flere ganger.
-- Kjørt i Supabase-prosjektet uhu 2026-12-13.
--
-- Stigen er en vandrepokal per familie og spill. Den som står øverst, har tittelen
-- (i Blokkert: Klossmajor). Reglene:
--   * Taperen melder. Enheten til den som tapte, melder tapet, med samme sjekk av familiekode
--     og PIN som vanlig lagring. Man kan altså bare registrere egne tap, aldri egne seire.
--   * Slår du en som står over deg, tar du plassen, og de imellom rykker ett hakk ned.
--   * Nye ugler kommer inn nederst første gang de er med i en kamp.
--   * Den som står rett under den øverste, kan utfordre med frist. Er kampen ikke spilt
--     innen 7 dager, bytter de to plass.
--
-- Personvern: bare stillingen lagres (plass, seire og tap). Ingen logg over hver kamp og
-- ingen tidspunkt. En åpen utfordring lagres med dagen den ble sendt, uten klokkeslett,
-- og slettes når kampen er spilt eller fristen er ute.

create table if not exists uhu_stige (
  family text not null references uhu_families(code) on delete cascade,
  game text not null,
  profile uuid not null references uhu_profiles(id) on delete cascade,
  plass int not null,
  seire int not null default 0,
  tap int not null default 0,
  primary key (family, game, profile)
);

-- Én åpen utfordring om tittelen per familie og spill.
create table if not exists uhu_utfordringer (
  family text not null references uhu_families(code) on delete cascade,
  game text not null,
  fra uuid not null references uhu_profiles(id) on delete cascade,
  til uuid not null references uhu_profiles(id) on delete cascade,
  dag date not null default current_date,
  primary key (family, game)
);

alter table uhu_stige enable row level security;
alter table uhu_utfordringer enable row level security;
revoke all on uhu_stige, uhu_utfordringer from anon, authenticated;

-- Hjelper: hvem står på plass nummer n (1 er øverst)? Hull etter slettede ugler tåles.
create or replace function uhu_stige_nr(p_family text, p_game text, p_n int)
returns uuid language sql security definer set search_path = public as $$
  select profile from uhu_stige where family = p_family and game = p_game order by plass offset p_n - 1 limit 1;
$$;

-- Hjelper: flytt en ugle opp til plassen til en annen, og de imellom ett hakk ned.
create or replace function uhu_stige_flytt(p_family text, p_game text, p_opp uuid, p_forbi uuid)
returns void language plpgsql security definer set search_path = public as $$
declare fra_plass int; til_plass int;
begin
  select plass into fra_plass from uhu_stige where family = p_family and game = p_game and profile = p_opp;
  select plass into til_plass from uhu_stige where family = p_family and game = p_game and profile = p_forbi;
  if fra_plass is null or til_plass is null or fra_plass <= til_plass then return; end if;
  update uhu_stige set plass = plass + 1
    where family = p_family and game = p_game and plass >= til_plass and plass < fra_plass;
  update uhu_stige set plass = til_plass where family = p_family and game = p_game and profile = p_opp;
end $$;

-- Hjelper: rydd i utfordringen. Er fristen ute, bytter de to plass. Stemmer den ikke lenger
-- (en av dem er borte, eller de står ikke lenger som nummer én og to), slettes den.
create or replace function uhu_stige_rydd(p_family text, p_game text)
returns void language plpgsql security definer set search_path = public as $$
declare u record;
begin
  select * into u from uhu_utfordringer where family = p_family and game = p_game;
  if not found then return; end if;
  if uhu_stige_nr(p_family, p_game, 1) is distinct from u.til or uhu_stige_nr(p_family, p_game, 2) is distinct from u.fra then
    delete from uhu_utfordringer where family = p_family and game = p_game;
  elsif current_date - u.dag >= 7 then
    perform uhu_stige_flytt(p_family, p_game, u.fra, u.til);
    delete from uhu_utfordringer where family = p_family and game = p_game;
  end if;
end $$;

-- Hjelper: stigen slik appen får den.
create or replace function uhu_stige_json(p_family text, p_game text)
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'liste', coalesce((select jsonb_agg(jsonb_build_object('id', s.profile, 'seire', s.seire, 'tap', s.tap) order by s.plass)
                       from uhu_stige s where s.family = p_family and s.game = p_game), '[]'::jsonb),
    'utfordring', (select jsonb_build_object('fra', u.fra, 'til', u.til, 'igjen', greatest(0, 7 - (current_date - u.dag)))
                   from uhu_utfordringer u where u.family = p_family and u.game = p_game));
$$;

-- Les stigen for et spill. Alle i familien kan se den, slik som topplistene ellers.
create or replace function uhu_stige(p_code text, p_game text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f text := upper(p_code); g text := left(p_game, 40);
begin
  perform pg_advisory_xact_lock(hashtext('uhu-stige|' || f || '|' || g));
  perform uhu_stige_rydd(f, g);
  return uhu_stige_json(f, g);
end $$;

-- Taperen melder: p_id tapte mot p_vinner.
create or replace function uhu_meld_tap(p_code text, p_id uuid, p_pin text, p_game text, p_vinner uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare f text := upper(p_code); g text := left(p_game, 40); nederst int;
begin
  perform uhu_check(p_code, p_id, p_pin);
  if p_vinner = p_id or not exists (select 1 from uhu_profiles where id = p_vinner and family = f) then raise exception 'ukjent-mottaker'; end if;
  perform pg_advisory_xact_lock(hashtext('uhu-stige|' || f || '|' || g));
  perform uhu_stige_rydd(f, g);
  -- Nye ugler inn nederst. Er begge nye, kommer vinneren inn over taperen.
  select coalesce(max(plass), 0) into nederst from uhu_stige where family = f and game = g;
  insert into uhu_stige(family, game, profile, plass) values (f, g, p_vinner, nederst + 1) on conflict do nothing;
  select coalesce(max(plass), 0) into nederst from uhu_stige where family = f and game = g;
  insert into uhu_stige(family, game, profile, plass) values (f, g, p_id, nederst + 1) on conflict do nothing;
  update uhu_stige set seire = seire + 1 where family = f and game = g and profile = p_vinner;
  update uhu_stige set tap = tap + 1 where family = f and game = g and profile = p_id;
  perform uhu_stige_flytt(f, g, p_vinner, p_id);
  -- En kamp mellom de to i en utfordring avgjør den, uansett hvem som vant.
  delete from uhu_utfordringer where family = f and game = g
    and ((fra = p_id and til = p_vinner) or (fra = p_vinner and til = p_id));
  perform uhu_stige_rydd(f, g);
  return uhu_stige_json(f, g);
end $$;

-- Utfordre den øverste, med frist. Bare den som står rett under, kan gjøre det.
create or replace function uhu_utfordre(p_code text, p_id uuid, p_pin text, p_game text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare f text := upper(p_code); g text := left(p_game, 40);
begin
  perform uhu_check(p_code, p_id, p_pin);
  perform pg_advisory_xact_lock(hashtext('uhu-stige|' || f || '|' || g));
  perform uhu_stige_rydd(f, g);
  if uhu_stige_nr(f, g, 2) is distinct from p_id then raise exception 'ikke-nummer-to'; end if;
  insert into uhu_utfordringer(family, game, fra, til) values (f, g, p_id, uhu_stige_nr(f, g, 1)) on conflict do nothing;
  return uhu_stige_json(f, g);
end $$;

-- Trekk utfordringen. Bare den som sendte den, kan gjøre det.
create or replace function uhu_trekk_utfordring(p_code text, p_id uuid, p_pin text, p_game text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare f text := upper(p_code); g text := left(p_game, 40);
begin
  perform uhu_check(p_code, p_id, p_pin);
  delete from uhu_utfordringer where family = f and game = g and fra = p_id;
  return uhu_stige_json(f, g);
end $$;

-- Hvem har tittelen i hvert spill? Brukes til å tegne det som følger med tittelen.
create or replace function uhu_titler(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f text := upper(p_code); u record; r jsonb;
begin
  -- En utfordring der fristen er ute, gjøres opp først, så tittelen er riktig.
  for u in select game from uhu_utfordringer where family = f and current_date - dag >= 7 loop
    perform pg_advisory_xact_lock(hashtext('uhu-stige|' || f || '|' || u.game));
    perform uhu_stige_rydd(f, u.game);
  end loop;
  select coalesce(jsonb_object_agg(t.game, t.profile), '{}'::jsonb) into r from (
    select distinct on (game) game, profile from uhu_stige where family = f order by game, plass
  ) t;
  return r;
end $$;

-- Bare appens offentlige rolle får kalle funksjonene. Hjelperne kan ikke kalles utenfra.
revoke all on function uhu_stige_nr(text, text, int) from public, anon, authenticated;
revoke all on function uhu_stige_flytt(text, text, uuid, uuid) from public, anon, authenticated;
revoke all on function uhu_stige_rydd(text, text) from public, anon, authenticated;
revoke all on function uhu_stige_json(text, text) from public, anon, authenticated;
revoke execute on function uhu_stige(text, text) from public, authenticated;
revoke execute on function uhu_meld_tap(text, uuid, text, text, uuid) from public, authenticated;
revoke execute on function uhu_utfordre(text, uuid, text, text) from public, authenticated;
revoke execute on function uhu_trekk_utfordring(text, uuid, text, text) from public, authenticated;
revoke execute on function uhu_titler(text) from public, authenticated;
grant execute on function uhu_stige(text, text) to anon;
grant execute on function uhu_meld_tap(text, uuid, text, text, uuid) to anon;
grant execute on function uhu_utfordre(text, uuid, text, text) to anon;
grant execute on function uhu_trekk_utfordring(text, uuid, text, text) to anon;
grant execute on function uhu_titler(text) to anon;
