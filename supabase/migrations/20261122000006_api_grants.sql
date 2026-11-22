-- Newer Supabase projects do not auto-grant table privileges to the API
-- roles, so grant them explicitly. Row Level Security (see the RLS migration)
-- still decides which rows each role can read or change:
--  * service_role: used only server-side by the Edge Functions (bypasses RLS).
--  * authenticated: signed-in users; every policy requires public.is_admin().
--  * anon: read-only on published content (granted in the RLS migration).

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Re-apply: trigger helpers stay unreachable through the REST API.
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.log_lead_changes()      from public, anon, authenticated;
revoke execute on function public.log_lead_note()         from public, anon, authenticated;
revoke execute on function public.protect_profile_role()  from public, anon, authenticated;

-- Tables created later get the same treatment.
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
