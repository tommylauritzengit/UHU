-- Uhu bruker bare anon-rollen. Fjern tilgang til funksjonene for alle andre roller.
-- Kjørt i Supabase-prosjektet uhu 2026-12-12.
revoke execute on function uhu_create_family() from public, authenticated;
revoke execute on function uhu_family_exists(text) from public, authenticated;
revoke execute on function uhu_list_profiles(text) from public, authenticated;
revoke execute on function uhu_create_profile(text, text, text, jsonb) from public, authenticated;
revoke execute on function uhu_get_profile(text, uuid, text) from public, authenticated;
revoke execute on function uhu_save_profile(text, uuid, text, text, jsonb) from public, authenticated;
revoke execute on function uhu_send_gift(text, uuid, text, uuid, text, int) from public, authenticated;
revoke execute on function uhu_claim_gifts(text, uuid, text, text) from public, authenticated;
revoke execute on function uhu_delete_profile(text, uuid, text) from public, authenticated;
grant execute on function uhu_create_family() to anon;
grant execute on function uhu_family_exists(text) to anon;
grant execute on function uhu_list_profiles(text) to anon;
grant execute on function uhu_create_profile(text, text, text, jsonb) to anon;
grant execute on function uhu_get_profile(text, uuid, text) to anon;
grant execute on function uhu_save_profile(text, uuid, text, text, jsonb) to anon;
grant execute on function uhu_send_gift(text, uuid, text, uuid, text, int) to anon;
grant execute on function uhu_claim_gifts(text, uuid, text, text) to anon;
grant execute on function uhu_delete_profile(text, uuid, text) to anon;
