-- Uhu: lagring som ikke skriver over det en annen enhet har lagret.
-- Kjørt i Supabase-prosjektet uhu 2026-12-13. Den siste linjen (drop) ble kjørt etter at Uhu 2.7 var lagt ut.
--
-- Bakgrunn: samme ugle var i bruk på en iPad og en telefon samtidig. Hver enhet sendte hele ugla
-- når den lagret, så iPaden skrev over en rekord som nettopp var satt på telefonen.
--
-- uhu_sync_profile tar bare imot ugla hvis ingen andre har lagret siden enheten sist hentet den
-- (p_base er tidspunktet enheten fikk da). Har noen det, endres ingenting, og enheten får ugla
-- slik den er i databasen. Enheten fletter de to (site/uhu.js) og prøver igjen.
-- Den gamle uhu_save_profile, som alltid skrev over, fjernes.

create or replace function uhu_sync_profile(p_code text, p_id uuid, p_pin text, p_nick text, p_data jsonb, p_base double precision)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare cur_nick text; cur_data jsonb; cur_at timestamptz; cur_ms double precision; ny timestamptz;
begin
  perform uhu_check(p_code, p_id, p_pin);
  if pg_column_size(p_data) > 200000 then raise exception 'for-stor'; end if;
  -- Raden låses, så to enheter som lagrer i samme øyeblikk, slipper til én om gangen.
  select nick, data, updated_at into cur_nick, cur_data, cur_at from uhu_profiles where id = p_id for update;
  cur_ms := (extract(epoch from cur_at) * 1000)::double precision;
  if p_base is null or abs(cur_ms - p_base) >= 0.5 then
    return jsonb_build_object('ok', false, 'nick', cur_nick, 'data', cur_data, 'updated', extract(epoch from cur_at) * 1000);
  end if;
  ny := greatest(clock_timestamp(), cur_at + interval '1 millisecond');
  update uhu_profiles set nick = left(p_nick, 16), data = p_data, updated_at = ny where id = p_id;
  return jsonb_build_object('ok', true, 'updated', extract(epoch from ny) * 1000);
end $$;

revoke execute on function uhu_sync_profile(text, uuid, text, text, jsonb, double precision) from public, authenticated;
grant execute on function uhu_sync_profile(text, uuid, text, text, jsonb, double precision) to anon;

-- Kjøres etter at den nye nettsiden er lagt ut. Sider som ble åpnet før det, får da ikke lagret
-- til databasen. Endringene deres ligger på enheten og sendes når siden lastes på nytt.
drop function if exists uhu_save_profile(text, uuid, text, text, jsonb);
