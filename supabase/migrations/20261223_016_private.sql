create or replace function ideaforge_private.valid_box(b jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce(jsonb_typeof(b)='object' and b->>'v' in ('1','2') and length(b->>'iv')=16 and length(b->>'data') between 24 and 100000 and b->>'data' ~ '^[A-Za-z0-9+/]+=*$' and b-array['v','iv','data','kid']='{}'::jsonb,false)
$$;
create or replace function public.if_initialize_private_name(p_box jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.profiles;
begin
 if auth.uid() is null or not ideaforge_private.valid_box(p_box) then raise insufficient_privilege; end if;
 update public.profiles set display_name='حسابي',private_box=p_box where id=auth.uid() and private_box is null and display_name='' returning * into r;
 if not found then select * into strict r from public.profiles where id=auth.uid();end if;
 return to_jsonb(r);
end $$;
revoke all on function public.if_initialize_private_name(jsonb) from public,anon;
grant execute on function public.if_initialize_private_name(jsonb) to authenticated;
alter table public.projects add column if not exists superseded boolean not null default false;
create or replace function ideaforge_private.guard_project_lifecycle() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' and new.archived then raise check_violation using message='project_must_start_active';end if;
 if tg_op='UPDATE' and new.archived and not old.archived and not new.superseded then
 if (select count(*) from public.project_tasks where project_id=new.id)<>5 or exists(select 1 from public.project_tasks where project_id=new.id and not is_completed) then raise check_violation using message='project_steps_incomplete';end if;
 end if;return new;
end $$;
create or replace function public.if_start_private_project(p_previous uuid,p_source smallint,p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); prev uuid; item public.projects; i int;
begin
 if u is null or p_source is null or p_source not between 1 and 3 or jsonb_array_length(p_rows) is distinct from 6 then raise insufficient_privilege;end if;
 for i in 0..5 loop
 if not ideaforge_private.valid_box(p_rows->i->'box') or (p_rows->i->>'id')::uuid is null then raise check_violation;end if;
 end loop;
 perform pg_advisory_xact_lock(hashtextextended(u::text,7));
 select id into prev from public.projects where owner_id=u and not archived for update;
 if prev is distinct from p_previous then raise check_violation using message='active_project_exists';end if;
 if prev is not null then update public.projects set archived=true,superseded=true where id=prev and owner_id=u;end if;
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
notify pgrst,'reload schema';
