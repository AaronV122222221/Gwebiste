alter table private.upload_permissions
  alter column grantor drop not null,
  alter column grantor_role drop not null,
  alter column valid_through drop not null;

CREATE OR REPLACE FUNCTION public.submit_licensed_upload(upload_id uuid, upload_title text, upload_grade integer, upload_semester integer, upload_subject text, upload_topic text, upload_material_type text, upload_has_solution boolean, permission_path text, permission_grantor text, permission_grantor_role text, permission_until date, permission_confirmed boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 uploader uuid := auth.uid();
 file_path text := uploader::text || '/' || upload_id::text || '.pdf';
 proof_base text := uploader::text || '/' || upload_id::text;
begin
 if uploader is null then raise exception 'Bitte melde dich zum Hochladen an.'; end if;
 if permission_confirmed is not true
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
 values(upload_id,uploader,file_path,permission_path,null,null,null);
 insert into public.documents(id, owner_id, title,grade,semester,subject,topic,has_solution,format,file_path,rights_note,status,material_type)
 values(upload_id,uploader,trim(upload_title),upload_grade,upload_semester,trim(upload_subject),trim(upload_topic),
  coalesce(upload_has_solution,false),'PDF',file_path,'Unterschriebene Freigabe eingereicht','pending',upload_material_type);
 return upload_id;
end $function$;

create function public.approve_licensed_upload(doc_id uuid, verified_grantor text, verified_role text, verified_until date)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.can_moderate_uploads() then raise exception 'Keine Berechtigung.'; end if;
  if verified_until is null or verified_until < (now() at time zone 'Europe/Berlin')::date
    or length(trim(coalesce(verified_grantor,''))) not between 2 and 120
    or length(trim(coalesce(verified_role,''))) not between 2 and 120 then
    raise exception 'Bitte übertrage Name, Funktion und ein gültiges Ablaufdatum aus der Freigabe.';
  end if;
  perform 1 from public.documents d where d.id=doc_id and d.status='pending' for update;
  if not found then raise exception 'Bereits geprüft oder nicht vorhanden.'; end if;
  update private.upload_permissions set grantor=trim(verified_grantor),
    grantor_role=trim(verified_role), valid_through=verified_until where document_id=doc_id;
  if not found then raise exception 'Für diesen Upload fehlt die unterschriebene Freigabe.'; end if;
  perform public.moderate_document(doc_id,true);
end $$;
revoke all on function public.approve_licensed_upload(uuid,text,text,date) from public,anon;
grant execute on function public.approve_licensed_upload(uuid,text,text,date) to authenticated;
