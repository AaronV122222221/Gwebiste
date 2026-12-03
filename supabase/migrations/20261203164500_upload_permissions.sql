create table private.upload_permissions (
 document_id uuid primary key references public.documents(id) on delete cascade deferrable initially deferred,
 submitted_by uuid not null,
 document_path text not null unique,
 proof_path text not null unique,
 grantor text not null,
 grantor_role text not null,
 valid_through date not null,
 usage_scope text not null default 'Online-Anzeige auf midavate.com mit Credits (Formular v1)',
 submitted_at timestamptz not null default now(),
 reviewed_by uuid,
 reviewed_at timestamptz,
 decision text check (decision in ('approved','rejected'))
);
alter table private.upload_permissions enable row level security;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('upload-permissions','upload-permissions',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']);

create function private.has_current_upload_permission(id uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.upload_permissions p where p.document_id=id
   and p.valid_through >= (now() at time zone 'Europe/Berlin')::date);
$$;

create function private.require_upload_permission() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.is_sample is not true and (new.owner_id is null or new.file_path is null or not exists (
   select 1 from private.upload_permissions p
   where p.document_id=new.id and p.document_path=new.file_path and p.submitted_by=new.owner_id
 )) then
   raise exception 'Klausuren können nur mit Konto und unterschriebener Freigabe eingereicht werden.';
 end if;
 return new;
end $$;
create trigger require_upload_permission before insert on public.documents
for each row execute function private.require_upload_permission();

create function public.can_read_upload_proof(path text) returns boolean
language sql stable security definer set search_path='' as $$
 select public.can_moderate_uploads() and exists (
   select 1 from private.upload_permissions p
   where p.proof_path=path and (public.is_admin() or p.submitted_by<>auth.uid())
 );
$$;

create function public.is_orphan_upload_proof(path text) returns boolean
language sql stable security definer set search_path='' as $$
 select not exists(select 1 from private.upload_permissions p where p.proof_path=path);
$$;
revoke all on function public.can_read_upload_proof(text), public.is_orphan_upload_proof(text) from public, anon;
grant execute on function public.can_read_upload_proof(text), public.is_orphan_upload_proof(text) to authenticated;

create policy submit_upload_proof on storage.objects for insert to authenticated
with check (bucket_id='upload-permissions' and split_part(name,'/',1)=auth.uid()::text);
create policy review_upload_proof on storage.objects for select to authenticated
using (bucket_id='upload-permissions' and public.can_read_upload_proof(name));
create policy inspect_orphan_upload_proof on storage.objects for select to authenticated
using (bucket_id='upload-permissions' and split_part(name,'/',1)=auth.uid()::text and public.is_orphan_upload_proof(name));
create policy delete_orphan_upload_proof on storage.objects for delete to authenticated
using (bucket_id='upload-permissions' and split_part(name,'/',1)=auth.uid()::text and public.is_orphan_upload_proof(name));

create function public.submit_licensed_upload(upload_id uuid, upload_title text, upload_grade integer,
 upload_semester integer, upload_subject text, upload_topic text, upload_material_type text,
 upload_has_solution boolean, permission_path text, permission_grantor text,
 permission_grantor_role text, permission_until date, permission_confirmed boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare
 uploader uuid := auth.uid();
 file_path text := uploader::text || '/' || upload_id::text || '.pdf';
 proof_base text := uploader::text || '/' || upload_id::text;
begin
 if uploader is null then raise exception 'Bitte melde dich zum Hochladen an.'; end if;
 if permission_confirmed is not true or permission_until is null
   or permission_until < (now() at time zone 'Europe/Berlin')::date
   or length(trim(coalesce(permission_grantor,''))) not between 2 and 120
   or length(trim(coalesce(permission_grantor_role,''))) not between 2 and 120
   or not coalesce(permission_path in (proof_base||'.pdf',proof_base||'.jpg',proof_base||'.png',proof_base||'.webp'),false)
   or length(trim(coalesce(upload_title,''))) not between 1 and 140
   or length(trim(coalesce(upload_topic,''))) not between 1 and 140
   or length(trim(coalesce(upload_subject,''))) not between 1 and 140
   or not coalesce(upload_grade between 5 and 13 and upload_semester in (1,2)
     and upload_material_type in ('Schulaufgabe','Kurzarbeit','Ex'),false)
 then raise exception 'Bitte ergänze alle Pflichtangaben und eine gültige Freigabe.'; end if;
 perform 1 from storage.objects o where bucket_id='exams' and o.name=file_path for share;
 if not found then raise exception 'Die Klausurdatei fehlt.'; end if;
 perform 1 from storage.objects o where bucket_id='upload-permissions' and o.name=permission_path for share;
 if not found then raise exception 'Das unterschriebene Formular fehlt.'; end if;
 insert into private.upload_permissions(document_id,submitted_by,document_path,proof_path,grantor,grantor_role,valid_through)
 values(upload_id,uploader,file_path,permission_path,trim(permission_grantor),trim(permission_grantor_role),permission_until);
 insert into public.documents(id, owner_id, title,grade,semester,subject,topic,has_solution,format,file_path,rights_note,status,material_type)
 values(upload_id,uploader,trim(upload_title),upload_grade,upload_semester,trim(upload_subject),trim(upload_topic),
  coalesce(upload_has_solution,false),'PDF',file_path,'Unterschriebene Freigabe eingereicht','pending',upload_material_type);
 return upload_id;
end $$;
revoke all on function public.submit_licensed_upload(uuid,text,integer,integer,text,text,text,boolean,text,text,text,date,boolean) from public,anon;
grant execute on function public.submit_licensed_upload(uuid,text,integer,integer,text,text,text,boolean,text,text,text,date,boolean) to authenticated;

create function public.upload_permission_log(page_offset integer, for_document uuid default null)
returns table(document_id uuid,title text,document_status text,submitted_by uuid,document_path text,proof_path text,
 grantor text,grantor_role text,valid_through date,usage_scope text,submitted_at timestamptz,
 reviewed_by uuid,reviewed_at timestamptz,decision text)
language sql stable security definer set search_path='' as $$
 select p.document_id,d.title,d.status,p.submitted_by,p.document_path,p.proof_path,p.grantor,p.grantor_role,
 p.valid_through,p.usage_scope,p.submitted_at,p.reviewed_by,p.reviewed_at,p.decision
 from private.upload_permissions p join public.documents d on d.id=p.document_id
 where public.can_moderate_uploads() and (public.is_admin() or p.submitted_by<>auth.uid())
 and (for_document is null or p.document_id=for_document)
 order by p.submitted_at desc,p.document_id
 limit 26 offset greatest(page_offset,0);
$$;
revoke all on function public.upload_permission_log(integer,uuid) from public,anon;
grant execute on function public.upload_permission_log(integer,uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.list_catalog()
 RETURNS TABLE(id uuid, title text, subject text, grade integer, semester integer, topic text, has_solution boolean, format text, status text, material_type text, created_at timestamp with time zone, is_sample boolean, sample_url text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ select d.id,d.title,d.subject,d.grade,d.semester,d.topic,d.has_solution,d.format,d.status,d.material_type,d.created_at,d.is_sample,case when d.is_sample then d.sample_url else null end from public.documents d where d.status='approved' and (d.is_sample or private.has_current_upload_permission(d.id)) order by d.created_at desc $function$;

CREATE OR REPLACE FUNCTION public.catalog_likes()
 RETURNS TABLE(document_id uuid, like_count bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select d.id,count(f.user_id) filter(where f.liked) from public.documents d left join public.document_feedback f on f.document_id=d.id where d.status='approved' and (d.is_sample or private.has_current_upload_permission(d.id)) group by d.id $function$;

CREATE OR REPLACE FUNCTION public.feedback_summary(doc_id uuid)
 RETURNS TABLE(likes bigint, rating_count bigint, rating_average numeric)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select count(*) filter(where f.liked),count(f.rating),round(avg(f.rating)::numeric,1)
 from public.documents d
 left join public.document_feedback f on f.document_id=d.id
 where d.id=doc_id and d.status='approved' and (d.is_sample or private.has_current_upload_permission(d.id))
 group by d.id
$function$;

CREATE OR REPLACE FUNCTION public.is_approved_document(doc_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select exists(select 1 from public.documents where id=doc_id and status='approved' and (is_sample or private.has_current_upload_permission(id))) $function$;

CREATE OR REPLACE FUNCTION public.report_document(doc_id uuid, message text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  reporter uuid := auth.uid();
  clean_message text := pg_catalog.btrim(message);
begin
  if clean_message is null or pg_catalog.length(clean_message) not between 10 and 2000 then
    raise exception 'Die Meldung muss zwischen 10 und 2000 Zeichen lang sein.';
  end if;

  perform 1 from public.documents where id=doc_id and status='approved' and (is_sample or private.has_current_upload_permission(id)) for share;
  if not found then raise exception 'Dokument nicht verfügbar.'; end if;

  if reporter is not null then
    perform 1 from public.profiles where id=reporter for update;
    if (select count(*) from public.reports where reporter_id=reporter and created_at>now()-interval '1 day')>=10 then
      raise exception 'Heute wurden bereits zehn Meldungen gesendet.';
    end if;
  else
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('guest-report:'||doc_id::text,0));
    if exists(select 1 from public.reports where document_id=doc_id and reporter_id is null and reason=clean_message and status='open') then
      return;
    end if;
    if (select count(*) from public.reports where document_id=doc_id and reporter_id is null and created_at>now()-interval '1 hour')>=20 then
      raise exception 'Zu viele Gastmeldungen für dieses Dokument. Bitte versuche es später erneut.';
    end if;
  end if;

  insert into public.reports(document_id,reporter_id,reason) values(doc_id,reporter,clean_message);
end;
$function$;

CREATE OR REPLACE FUNCTION public.unlock_document(doc_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare d public.documents; p public.profiles; begin if auth.uid() is null then raise exception 'Zum Ansehen bitte anmelden. Dein Konto startet mit 3 Credits.'; end if; select * into p from public.profiles where id=auth.uid() for update; if not found then raise exception 'Konto nicht gefunden.'; end if; select * into d from public.documents where id=doc_id and status='approved' and (is_sample or private.has_current_upload_permission(id)); if not found then raise exception 'Klausur nicht verfügbar.'; end if; if not d.is_sample and d.owner_id is distinct from auth.uid() and not exists(select 1 from public.unlocks where user_id=auth.uid() and document_id=doc_id) then if p.is_admin is not true and not p.is_moderator then if p.credits<1 then raise exception 'Keine Credits. Ein freigegebener Upload bringt 5 Credits.'; end if; update public.profiles set credits=credits-1 where id=auth.uid(); end if; insert into public.unlocks(user_id,document_id) values(auth.uid(),doc_id); end if; return jsonb_build_object('content',d.content,'file_path',d.file_path,'sample_url',d.sample_url); end $function$;

CREATE OR REPLACE FUNCTION public.can_read_file(path text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select auth.uid() is not null and
 (public.is_admin() or (public.can_moderate_uploads() and exists(select 1 from public.documents d where d.file_path=path and d.status='pending')) or split_part(path,'/',1)=auth.uid()::text
 or exists(select 1 from public.documents d where d.file_path=path and d.owner_id=auth.uid())
 or exists(select 1 from public.documents d join public.unlocks u on u.document_id=d.id
 where d.file_path=path and d.status='approved' and (d.is_sample or private.has_current_upload_permission(d.id)) and u.user_id=auth.uid()))
$function$;
CREATE OR REPLACE FUNCTION public.moderate_document(doc_id uuid, approve boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare d public.documents;
begin
 if not public.can_moderate_uploads() then raise exception 'Keine Berechtigung.'; end if;
 select * into d from public.documents where id=doc_id for update;
 if not found or d.status<>'pending' then raise exception 'Bereits gepr�ft oder nicht vorhanden.'; end if;
 if not public.is_admin() and d.owner_id = auth.uid() then raise exception 'Eigene Uploads müssen von einer anderen Person geprüft werden.'; end if;
 if approve and not private.has_current_upload_permission(d.id) then
   raise exception 'Eine gültige unterschriebene Freigabe ist erforderlich.';
 end if;
 update private.upload_permissions set reviewed_at=now(), reviewed_by=auth.uid(),
   decision=case when approve then 'approved' else 'rejected' end where document_id=d.id;
 update public.documents set status=case when approve then 'approved' else 'rejected' end where id=doc_id;
 if approve then update public.profiles set credits=credits+5 where id=d.owner_id; end if;
end $function$;

alter policy catalog_anon on public.documents using (public.is_approved_document(id));
alter policy catalog_signed_in on public.documents using (
 public.is_approved_document(id) or owner_id=(select auth.uid()) or (select public.is_admin())
);
