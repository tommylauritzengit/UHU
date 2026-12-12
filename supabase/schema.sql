-- Uhu: oppsett av databasen i Supabase
-- Lim inn hele denne filen i SQL Editor i Supabase og trykk Run.
-- Tabellene er låst for direkte tilgang. Appen snakker bare med databasen
-- gjennom funksjonene under, som alltid sjekker familiekode og eventuell PIN.

create extension if not exists pgcrypto with schema extensions;

create table if not exists uhu_families (
  code text primary key,
  created_at timestamptz not null default now()
);

create table if not exists uhu_profiles (
  id uuid primary key default gen_random_uuid(),
  family text not null references uhu_families(code) on delete cascade,
  nick text not null check (char_length(nick) between 1 and 16),
  pin_hash text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists uhu_profiles_family on uhu_profiles(family);

create table if not exists uhu_gifts (
  id bigint generated always as identity primary key,
  family text not null references uhu_families(code) on delete cascade,
  from_id uuid references uhu_profiles(id) on delete set null,
  to_id uuid not null references uhu_profiles(id) on delete cascade,
  game text not null,
  amount int not null check (amount between 1 and 100000),
  claimed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table uhu_families enable row level security;
alter table uhu_profiles enable row level security;
alter table uhu_gifts enable row level security;
revoke all on uhu_families, uhu_profiles, uhu_gifts from anon, authenticated;

-- Hjelper: sjekk at profilen hører til familien og at PIN stemmer
create or replace function uhu_check(p_code text, p_id uuid, p_pin text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare h text; f text;
begin
  select pin_hash, family into h, f from uhu_profiles where id = p_id;
  if f is null or f <> upper(p_code) then raise exception 'ukjent-profil'; end if;
  if h is not null and (p_pin is null or crypt(p_pin, h) <> h) then raise exception 'feil-pin'; end if;
end $$;

create or replace function uhu_create_family()
returns text language plpgsql security definer set search_path = public, extensions as $$
declare c text; raw text;
begin
  loop
    raw := upper(encode(gen_random_bytes(6), 'hex'));
    c := substr(raw,1,4) || '-' || substr(raw,5,4) || '-' || substr(raw,9,4);
    exit when not exists (select 1 from uhu_families where code = c);
  end loop;
  insert into uhu_families(code) values (c);
  return c;
end $$;

create or replace function uhu_family_exists(p_code text)
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from uhu_families where code = upper(p_code));
$$;

create or replace function uhu_list_profiles(p_code text)
returns table (id uuid, nick text, look jsonb, has_pin boolean, pub jsonb)
language sql security definer set search_path = public as $$
  select p.id, p.nick, p.data->'look', p.pin_hash is not null, coalesce(p.data->'pub', '{}'::jsonb)
  from uhu_profiles p where p.family = upper(p_code) order by p.nick;
$$;

create or replace function uhu_create_profile(p_code text, p_nick text, p_pin text, p_data jsonb)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare new_id uuid;
begin
  if not exists (select 1 from uhu_families where code = upper(p_code)) then raise exception 'ukjent-familie'; end if;
  if (select count(*) from uhu_profiles where family = upper(p_code)) >= 12 then raise exception 'for-mange'; end if;
  if p_pin is not null and p_pin <> '' and p_pin !~ '^[0-9]{4}$' then raise exception 'pin-format'; end if;
  insert into uhu_profiles(family, nick, pin_hash, data)
  values (upper(p_code), left(p_nick, 16),
          case when p_pin is null or p_pin = '' then null else crypt(p_pin, gen_salt('bf')) end,
          coalesce(p_data, '{}'::jsonb))
  returning id into new_id;
  return new_id;
end $$;

create or replace function uhu_get_profile(p_code text, p_id uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r jsonb;
begin
  perform uhu_check(p_code, p_id, p_pin);
  select jsonb_build_object('id', id, 'nick', nick, 'data', data, 'updated', extract(epoch from updated_at) * 1000)
    into r from uhu_profiles where id = p_id;
  return r;
end $$;

create or replace function uhu_save_profile(p_code text, p_id uuid, p_pin text, p_nick text, p_data jsonb)
returns double precision language plpgsql security definer set search_path = public, extensions as $$
begin
  perform uhu_check(p_code, p_id, p_pin);
  if pg_column_size(p_data) > 200000 then raise exception 'for-stor'; end if;
  update uhu_profiles set nick = left(p_nick, 16), data = p_data, updated_at = now() where id = p_id;
  return extract(epoch from now()) * 1000;
end $$;

create or replace function uhu_send_gift(p_code text, p_from uuid, p_pin text, p_to uuid, p_game text, p_amount int)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform uhu_check(p_code, p_from, p_pin);
  if not exists (select 1 from uhu_profiles where id = p_to and family = upper(p_code)) then raise exception 'ukjent-mottaker'; end if;
  insert into uhu_gifts(family, from_id, to_id, game, amount) values (upper(p_code), p_from, p_to, left(p_game, 40), p_amount);
end $$;

create or replace function uhu_claim_gifts(p_code text, p_id uuid, p_pin text, p_game text)
returns int language plpgsql security definer set search_path = public, extensions as $$
declare total int;
begin
  perform uhu_check(p_code, p_id, p_pin);
  with c as (update uhu_gifts set claimed = true where to_id = p_id and game = p_game and not claimed returning amount)
  select coalesce(sum(amount), 0) into total from c;
  return total;
end $$;

create or replace function uhu_delete_profile(p_code text, p_id uuid, p_pin text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  perform uhu_check(p_code, p_id, p_pin);
  delete from uhu_profiles where id = p_id;
end $$;

revoke all on function uhu_check(text, uuid, text) from public, anon, authenticated;
grant execute on function uhu_create_family() to anon;
grant execute on function uhu_family_exists(text) to anon;
grant execute on function uhu_list_profiles(text) to anon;
grant execute on function uhu_create_profile(text, text, text, jsonb) to anon;
grant execute on function uhu_get_profile(text, uuid, text) to anon;
grant execute on function uhu_save_profile(text, uuid, text, text, jsonb) to anon;
grant execute on function uhu_send_gift(text, uuid, text, uuid, text, int) to anon;
grant execute on function uhu_claim_gifts(text, uuid, text, text) to anon;
grant execute on function uhu_delete_profile(text, uuid, text) to anon;
