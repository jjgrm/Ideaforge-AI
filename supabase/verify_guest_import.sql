-- Execute only after reviewing and applying migration 016. All fixture rows roll back.
begin;
insert into auth.users(id,raw_user_meta_data) values
 ('432ac01b-cf6b-4c82-b14d-df05a9b347bc','{}'),
 ('a9ce524c-c5a0-4d9f-bcc5-6dc1c03717c9','{}');
select set_config('request.jwt.claim.sub','432ac01b-cf6b-4c82-b14d-df05a9b347bc',true);
do $$
declare existing uuid;payload jsonb;one jsonb;two jsonb;imported uuid;
begin
 existing:=(public.if_start_classified_project(null,'Guest import fixture existing','Preserve this project','HTML','project',4,'weeks','programming','061301',1::smallint)->>'id')::uuid;
 payload:=jsonb_build_object('version',1,'id','a5daa625-0766-4b01-9d48-f798d8c017bd','projects',jsonb_build_array(jsonb_build_object('id','guest-project','title','Guest import fixture','description','Preserve guest work','skills','HTML','goal','development','duration_count',4,'duration_unit','weeks','specialty','programming','subspecialty','061301','source_card',1,'archived',false)),
 'tasks',(select jsonb_agg(jsonb_build_object('project_id','guest-project','position',i,'title','Guest phase '||i,'is_completed',i<=2)) from generate_series(1,5) i),
 'reports',jsonb_build_array(jsonb_build_object('title','Guest report','project_id','guest-project','code_snippet','original code','change_request','request','results',jsonb_build_object('kind','gemini_review','workflow_state','active','data',jsonb_build_object('correctedCode','fixed')),'results_text','report text')),'draft',jsonb_build_object('skills','HTML','code-snippet','unsaved draft'));
 one:=public.if_import_guest_workspace(payload);two:=public.if_import_guest_workspace(payload);
 if one is distinct from two or one->>'imported'<>'true' then raise exception 'idempotency failed';end if;
 imported:=(one->'projects'->>'guest-project')::uuid;
 if not exists(select 1 from public.projects where id=existing and not archived) then raise exception 'existing project changed';end if;
 if (select count(*) from public.project_tasks where project_id=imported and is_completed)<>2 then raise exception 'progress lost';end if;
 if not exists(select 1 from public.code_reports where project_id=imported and results->>'guest_original_code'='original code') then raise exception 'report lost';end if;
 perform public.if_resume_imported_project(imported);
 if not exists(select 1 from public.projects where id=existing and archived) then raise exception 'previous work not preserved';end if;
 if not exists(select 1 from public.projects where id=imported and not archived) then raise exception 'resume failed';end if;
 begin perform public.if_complete_project(imported);raise exception 'incomplete project allowed';exception when check_violation then null;end;
 perform set_config('request.jwt.claim.sub','a9ce524c-c5a0-4d9f-bcc5-6dc1c03717c9',true);
 begin perform public.if_resume_imported_project(imported);raise exception 'cross-account access';exception when insufficient_privilege then null;end;
 if has_function_privilege('anon','public.if_import_guest_workspace(jsonb)','execute') then raise exception 'anonymous execute allowed';end if;
 perform set_config('request.jwt.claim.sub','',true);
 begin perform public.if_import_guest_workspace(payload);raise exception 'missing identity allowed';exception when insufficient_privilege then null;end;
end $$;
rollback;
select 'PASS: guest import, idempotency, preserved existing project, progress, reports, resume and identity checks; all fixture rows rolled back' as verification,
 not exists(select 1 from auth.users where id in ('432ac01b-cf6b-4c82-b14d-df05a9b347bc','a9ce524c-c5a0-4d9f-bcc5-6dc1c03717c9')) as fixtures_absent;
