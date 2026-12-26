begin;
drop index if exists public.projects_one_active_per_owner;
create or replace function public.if_start_private_project(p_previous uuid,p_source smallint,p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); item public.projects; i int;
begin
 if not public.if_session_ready() then raise insufficient_privilege;end if;
 if u is null or p_source is null or p_source not between 1 and 3 or jsonb_array_length(p_rows) is distinct from 6 then raise insufficient_privilege;end if;
 for i in 0..5 loop
 if not ideaforge_private.valid_box(p_rows->i->'box') or (p_rows->i->>'id')::uuid is null then raise check_violation;end if;
 end loop;
 perform pg_advisory_xact_lock(hashtextextended(u::text,7));
 insert into public.projects(id,owner_id,title,description,skills,goal,available_weeks,budget_sar,source_card,specialty,subspecialty,duration_count,duration_unit,private_box)
 values((p_rows->0->>'id')::uuid,u,'مشفّر','','','project',1,0,p_source,'general',null,1,'weeks',p_rows->0->'box') returning * into item;
 for i in 1..5 loop
 update public.project_tasks set id=(p_rows->i->>'id')::uuid,title='مشفّر',private_box=p_rows->i->'box' where owner_id=u and project_id=item.id and position=i;
 if not found then raise exception 'missing_task';end if;
 end loop;
 return to_jsonb(item);
end $$;
revoke all on function public.if_start_private_project(uuid,smallint,jsonb) from public,anon;
grant execute on function public.if_start_private_project(uuid,smallint,jsonb) to authenticated;
commit;
