begin;
create or replace function public.if_session_ready() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and (coalesce(auth.jwt()->>'aal','')='aal2' or not exists(select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified'))
$$;
revoke all on function public.if_session_ready() from public,anon;
grant execute on function public.if_session_ready() to authenticated;
do $rules$ declare t text; begin
 foreach t in array array['profiles','projects','project_tasks','code_reports'] loop
 execute format('create policy verified_session on public.%I as restrictive for all to authenticated using ((select public.if_session_ready())) with check ((select public.if_session_ready()))',t);
 end loop;
end $rules$;
create or replace function ideaforge_private.verify_admin_factor() returns trigger language plpgsql security definer set search_path='' as $$
declare u uuid;
begin
 select user_id into u from ideaforge_private.admin_accounts where id=new.admin_id;
 if u is not null and exists(select 1 from auth.mfa_factors where user_id=u and status='verified') and (auth.uid() is distinct from u or not public.if_session_ready()) then raise insufficient_privilege;end if;
 return new;
end $$;
create trigger require_admin_factor before insert on ideaforge_private.admin_sessions for each row execute function ideaforge_private.verify_admin_factor();
revoke execute on function public.if_start_project(uuid,text,text,text,text,integer,numeric,smallint),public.if_start_classified_project(uuid,text,text,text,text,integer,text,text,text,smallint) from public,authenticated,anon;
revoke insert,update on public.projects from public,authenticated,anon;
revoke update on public.profiles from public,authenticated,anon;
do $fix$ declare fn regprocedure; body text;begin
 foreach fn in array array['public.if_complete_project(uuid)'::regprocedure,'public.if_finish_development(uuid)'::regprocedure,'public.if_save_development(uuid,uuid,jsonb,text,text,text)'::regprocedure,'public.if_initialize_private_name(jsonb)'::regprocedure,'public.if_start_private_project(uuid,smallint,jsonb)'::regprocedure] loop
 body:=pg_get_functiondef(fn); if body !~* '\mbegin\M' then raise exception 'format';end if;
 execute regexp_replace(body,'\mbegin\M','begin if not public.if_session_ready() then raise insufficient_privilege;end if;','i');
 end loop;
end $fix$;
notify pgrst,'reload schema';
commit;
