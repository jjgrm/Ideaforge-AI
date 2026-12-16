-- Review live trigger definitions before applying. No existing rows are deleted.
begin;
create table if not exists ideaforge_private.guest_imports(
 owner_id uuid not null references auth.users(id) on delete cascade,
 workspace_id uuid not null, project_map jsonb not null, draft jsonb not null,
 created_at timestamptz not null default now(), primary key(owner_id,workspace_id)
);
revoke all on ideaforge_private.guest_imports from public,anon,authenticated;
alter table ideaforge_private.guest_imports enable row level security;
alter table public.projects add column if not exists guest_imported boolean not null default false;

create or replace function ideaforge_private.guard_project_lifecycle() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if current_setting('ideaforge.guest_import',true)='on' then return new;end if;
 if tg_op='INSERT' and new.archived then raise check_violation using message='project_must_start_active';end if;
 if tg_op='UPDATE' and new.archived and not old.archived then
  if (select count(*) from public.project_tasks where project_id=new.id)<>5 or exists(select 1 from public.project_tasks where project_id=new.id and not is_completed) then raise check_violation using message='project_steps_incomplete';end if;
 end if;
 return new;
end $$;
create or replace function ideaforge_private.guard_task_history() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if current_setting('ideaforge.guest_import',true)='on' then return new;end if;
 perform 1 from public.projects where id=new.project_id and not archived for update;
 if not found then raise check_violation using message='completed_project_read_only';end if;
 return new;
end $$;

create or replace function public.if_import_guest_workspace(p_workspace jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner uuid:=auth.uid();wid uuid;old ideaforge_private.guest_imports;item jsonb;t jsonb;r jsonb;pid uuid;mapping jsonb:='{}';has_active boolean;archive boolean;
begin
 if owner is null then raise insufficient_privilege;end if;
 if jsonb_typeof(p_workspace) is distinct from 'object' or octet_length(p_workspace::text)>8000000 or
 jsonb_typeof(p_workspace->'projects') is distinct from 'array' or jsonb_typeof(p_workspace->'tasks') is distinct from 'array' or jsonb_typeof(p_workspace->'reports') is distinct from 'array' then raise check_violation;end if;
 if jsonb_array_length(p_workspace->'projects')>100 or jsonb_array_length(p_workspace->'reports')>100 or jsonb_array_length(p_workspace->'tasks')>500 then raise check_violation;end if;
 wid:=(p_workspace->>'id')::uuid;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,7));
 select * into old from ideaforge_private.guest_imports where owner_id=owner and workspace_id=wid;
 if found then return jsonb_build_object('imported',true,'projects',old.project_map);end if;
 select exists(select 1 from public.projects where owner_id=owner and not archived) into has_active;
 perform set_config('ideaforge.guest_import','on',true);
 for item in select value from jsonb_array_elements(p_workspace->'projects') loop
  if not exists(select 1 from public.project_subspecialties where parent_id=item->>'specialty' and id=item->>'subspecialty') then raise check_violation using message='invalid_project_classification';end if;
  archive:=coalesce((item->>'archived')::boolean,false) or has_active;
  insert into public.projects(owner_id,title,description,skills,goal,available_weeks,source_card,specialty,subspecialty,duration_count,duration_unit,archived,guest_imported,created_at)
  values(owner,item->>'title',coalesce(item->>'description',''),coalesce(item->>'skills',''),item->>'goal',case when item->>'duration_unit'='months' then ceil((item->>'duration_count')::integer*4.345)::integer else (item->>'duration_count')::integer end,(item->>'source_card')::smallint,item->>'specialty',item->>'subspecialty',(item->>'duration_count')::integer,item->>'duration_unit',archive,true,coalesce(nullif(item->>'created_at','')::timestamptz,now())) returning id into pid;
  mapping:=mapping||jsonb_build_object(item->>'id',pid);
  if not archive then has_active:=true;end if;
  if (select count(*) from jsonb_array_elements(p_workspace->'tasks') x where x->>'project_id'=item->>'id')<>5 then raise check_violation using message='missing_guest_tasks';end if;
  if (select count(distinct (x->>'position')::integer) from jsonb_array_elements(p_workspace->'tasks') x where x->>'project_id'=item->>'id')<>5 then raise check_violation;end if;
  for t in select value from jsonb_array_elements(p_workspace->'tasks') where value->>'project_id'=item->>'id' loop
   update public.project_tasks set title=t->>'title',is_completed=(t->>'is_completed')::boolean where project_id=pid and position=(t->>'position')::smallint;
   if not found then raise check_violation;end if;
  end loop;
 end loop;
 for r in select value from jsonb_array_elements(p_workspace->'reports') loop
  pid:=null;
  if r->>'project_id' is not null then pid:=(mapping->>(r->>'project_id'))::uuid;if pid is null then raise check_violation;end if;end if;
  insert into public.code_reports(owner_id,project_id,title,code_snippet,change_request,results,results_text,created_at)
  values(owner,pid,r->>'title',case when octet_length(coalesce(r->>'code_snippet','')) between 1 and 51200 then r->>'code_snippet' else 'النص الأصلي الكامل محفوظ ضمن التقرير المستورد.' end,coalesce(r->>'change_request',''),coalesce(r->'results','{}')||jsonb_build_object('guest_original_code',coalesce(r->>'code_snippet','')),coalesce(r->>'results_text',''),coalesce(nullif(r->>'created_at','')::timestamptz,now()));
 end loop;
 insert into ideaforge_private.guest_imports(owner_id,workspace_id,project_map,draft) values(owner,wid,mapping,jsonb_build_object('draft',coalesce(p_workspace->'draft','{}'),'ideas',p_workspace->'ideas'));
 perform set_config('ideaforge.guest_import','off',true);
 return jsonb_build_object('imported',true,'projects',mapping);
end $$;

create or replace function public.if_resume_imported_project(p_project uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner uuid:=auth.uid();result public.projects;
begin
 if owner is null then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(hashtextextended(owner::text,7));
 select * into result from public.projects where id=p_project and owner_id=owner and guest_imported for update;
 if not found then raise insufficient_privilege;end if;
 perform set_config('ideaforge.guest_import','on',true);
 update public.projects set archived=true,guest_imported=true where owner_id=owner and not archived and id<>p_project;
 update public.projects set archived=false where id=p_project and owner_id=owner returning * into result;
 perform set_config('ideaforge.guest_import','off',true);
 return to_jsonb(result);
end $$;
create or replace function public.if_imported_guest_draft() returns jsonb language sql security definer set search_path='' as $$
 select draft from ideaforge_private.guest_imports where owner_id=auth.uid() order by created_at desc limit 1
$$;
revoke all on function public.if_import_guest_workspace(jsonb),public.if_resume_imported_project(uuid),public.if_imported_guest_draft() from public,anon;
grant execute on function public.if_import_guest_workspace(jsonb),public.if_resume_imported_project(uuid),public.if_imported_guest_draft() to authenticated;
notify pgrst,'reload schema';
commit;
