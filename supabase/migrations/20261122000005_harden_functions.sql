-- Trigger-only SECURITY DEFINER functions must not be callable through the
-- REST API (/rest/v1/rpc/...). Triggers still fire: EXECUTE is only checked
-- when a trigger is created, not when it runs.
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.log_lead_changes()      from public, anon, authenticated;
revoke execute on function public.log_lead_note()         from public, anon, authenticated;
revoke execute on function public.protect_profile_role()  from public, anon, authenticated;

-- Intentionally still executable:
--  * is_admin(), is_staff(): used inside RLS policies evaluated for anon and
--    authenticated users; they only reveal whether the caller is an admin.
--  * lead_stats(): authenticated only, and raises 'Not authorized' for non-admins.
revoke execute on function public.lead_stats() from public, anon;
