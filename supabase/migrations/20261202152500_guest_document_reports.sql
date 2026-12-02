alter table public.reports alter column reporter_id drop not null;

create or replace function public.report_document(doc_id uuid, message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  reporter uuid := auth.uid();
  clean_message text := pg_catalog.btrim(message);
begin
  if clean_message is null or pg_catalog.length(clean_message) not between 10 and 2000 then
    raise exception 'Die Meldung muss zwischen 10 und 2000 Zeichen lang sein.';
  end if;

  perform 1 from public.documents where id=doc_id and status='approved' for share;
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
$$;

revoke all on function public.report_document(uuid,text) from public;
grant execute on function public.report_document(uuid,text) to anon,authenticated;
