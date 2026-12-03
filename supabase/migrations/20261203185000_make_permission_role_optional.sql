CREATE OR REPLACE FUNCTION public.approve_licensed_upload(doc_id uuid, verified_grantor text, verified_role text, verified_until date)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.can_moderate_uploads() then raise exception 'Keine Berechtigung.'; end if;
  if verified_until is null or verified_until < (now() at time zone 'Europe/Berlin')::date
    or length(trim(coalesce(verified_grantor,''))) not between 2 and 120
    or length(trim(verified_role)) > 120 then
    raise exception 'Bitte übertrage den Namen und die Gültigkeitsdauer aus der Freigabe.';
  end if;
  perform 1 from public.documents d where d.id=doc_id and d.status='pending' for update;
  if not found then raise exception 'Bereits geprüft oder nicht vorhanden.'; end if;
  update private.upload_permissions set grantor=trim(verified_grantor),
    grantor_role=coalesce(nullif(trim(verified_role),''),grantor_role), valid_through=verified_until where document_id=doc_id;
  if not found then raise exception 'Für diesen Upload fehlt die unterschriebene Freigabe.'; end if;
  perform public.moderate_document(doc_id,true);
end $function$;
