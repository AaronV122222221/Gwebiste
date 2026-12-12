-- Contact details never enter catalog or owner-visible decisions.
create table private.notice_contacts (
 report_id uuid primary key references public.reports(id) on delete cascade,
 sender text, reply_to text, confirmed boolean not null,
 check (char_length(sender) between 1 and 120),
 check (char_length(reply_to) between 3 and 254)
);
create table private.archive_decisions (
 document_id uuid primary key references public.documents(id) on delete cascade,
 reason text not null check (char_length(reason) between 15 and 1200),
 decided_at timestamptz not null default now()
);
alter table private.notice_contacts enable row level security;
alter table private.archive_decisions enable row level security;
revoke all on private.notice_contacts, private.archive_decisions from public, anon, authenticated;

create function public.submit_archive_notice(doc_id uuid, message text, sender_name text, reply_address text, confirmed boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
 reporter uuid := auth.uid();
 body text := btrim(message);
 person text := nullif(btrim(sender_name),'');
 email text := nullif(btrim(reply_address),'');
 receipt uuid;
begin
 if char_length(coalesce(body,'')) not between 10 and 2000 or confirmed is not true then
  raise exception 'Bitte beschreibe den Inhalt in 10 bis 2000 Zeichen und bestätige deine Angaben.';
 end if;
 if char_length(person)>120 or person ~ '[[:cntrl:]]' or char_length(email)>254 or
    email !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+[.][^[:space:]@<>]+$' or email ~ '[[:cntrl:]]' then
  raise exception 'Bitte prüfe die Kontaktangaben.';
 end if;
 perform 1 from public.documents d where d.id=doc_id and d.status='approved'
   and (d.is_sample or private.has_current_upload_permission(d.id)) for share;
 if not found then raise exception 'Dokument nicht verfügbar. Bitte nutze die Kontaktadresse.'; end if;
 if reporter is not null then
  perform 1 from public.profiles where id=reporter for update;
  if (select count(*) from public.reports where reporter_id=reporter and created_at>now()-interval '1 day')>=10 then
   raise exception 'Tageslimit erreicht. Bitte nutze die Kontaktadresse.';
  end if;
 else
  perform pg_advisory_xact_lock(hashtextextended('guest-report:'||doc_id::text,0));
  if (select count(*) from public.reports where document_id=doc_id and reporter_id is null and created_at>now()-interval '1 hour')>=20 then
   raise exception 'Zu viele Meldungen in kurzer Zeit. Bitte nutze die Kontaktadresse.';
  end if;
 end if;
 insert into public.reports(document_id,reporter_id,reason) values(doc_id,reporter,body) returning id into receipt;
 insert into private.notice_contacts values(receipt,person,email,true);
 return receipt;
end $$;

create or replace function public.list_reports() returns jsonb
language sql stable security definer set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'document_id',r.document_id,'title',d.title,
 'reason',r.reason,'created_at',r.created_at,'sender',c.sender,'reply_to',c.reply_to,'confirmed',c.confirmed)
 order by r.created_at),'[]'::jsonb) from public.reports r join public.documents d on d.id=r.document_id
 left join private.notice_contacts c on c.report_id=r.id where public.is_admin() and r.status='open'
$$;

create function public.restrict_archive_document(doc_id uuid, explanation text, notice_id uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if not coalesce(public.can_moderate_uploads(), false) then raise exception 'Keine Berechtigung.'; end if;
 if char_length(coalesce(btrim(explanation),'')) not between 15 and 1200 then
  raise exception 'Bitte nenne einen konkreten Grund mit 15 bis 1200 Zeichen.';
 end if;
 if notice_id is null then
  perform public.moderate_document(doc_id,false);
 else
  if not coalesce(public.is_admin(),false) then raise exception 'Keine Berechtigung.'; end if;
  perform 1 from public.reports where id=notice_id and document_id=doc_id and status='open' for update;
  if not found then raise exception 'Meldung nicht mehr offen.'; end if;
  perform public.resolve_report(notice_id,true);
 end if;
 insert into private.archive_decisions(document_id,reason) values(doc_id,btrim(explanation))
 on conflict(document_id) do update set reason=excluded.reason,decided_at=now();
end $$;

create function public.my_archive_decisions() returns jsonb
language sql stable security definer set search_path = '' as $$
 select coalesce(jsonb_object_agg(d.id,jsonb_build_object('reason',a.reason,'date',a.decided_at)),'{}'::jsonb)
 from private.archive_decisions a join public.documents d on d.id=a.document_id
 where d.owner_id=auth.uid() and d.status='rejected'
$$;
revoke execute on function public.submit_archive_notice(uuid,text,text,text,boolean),
 public.list_reports(),public.my_archive_decisions(),public.restrict_archive_document(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.submit_archive_notice(uuid,text,text,text,boolean) to anon,authenticated;
grant execute on function public.list_reports(),public.my_archive_decisions(),public.restrict_archive_document(uuid,text,uuid) to authenticated;

create table private.site_inquiries (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 reply_to text not null, message text not null, handled_at timestamptz
);
alter table private.site_inquiries enable row level security;
revoke all on private.site_inquiries from public,anon,authenticated;
create function public.send_site_inquiry(reply_address text, body text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare address text:=btrim(reply_address); receipt uuid;
begin
 if char_length(coalesce(btrim(body),'')) not between 5 and 1500 or char_length(address)>254
 or coalesce(address,'') !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+[.][^[:space:]@<>]+$' or address ~ '[[:cntrl:]]' then
 raise exception 'Bitte prüfe deine E-Mail und Nachricht.'; end if;
 perform pg_advisory_xact_lock(hashtextextended('site-inquiry',0));
 if (select count(*) from private.site_inquiries where created_at>now()-interval '1 hour')>=40
 or (select count(*) from private.site_inquiries where lower(reply_to)=lower(address) and created_at>now()-interval '1 hour')>=5 then
 raise exception 'Viele Anfragen. Bitte nutze die E-Mail-Adresse.'; end if;
 insert into private.site_inquiries(reply_to,message) values(address,btrim(body)) returning id into receipt;
 return receipt;
end $$;
create function public.open_site_inquiries() returns jsonb language sql stable security definer set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'email',reply_to,'message',message,'date',created_at) order by created_at),'[]'::jsonb)
 from private.site_inquiries where public.is_admin() and handled_at is null
$$;
create function public.close_site_inquiry(ticket uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
 if not coalesce(public.is_admin(),false) then raise exception 'Keine Berechtigung.'; end if;
 update private.site_inquiries set handled_at=now(),message='',reply_to='' where id=ticket and handled_at is null;
end $$;
revoke execute on function public.send_site_inquiry(text,text),public.open_site_inquiries(),public.close_site_inquiry(uuid) from public,anon,authenticated;
grant execute on function public.send_site_inquiry(text,text) to anon,authenticated;
grant execute on function public.open_site_inquiries(),public.close_site_inquiry(uuid) to authenticated;

-- Only the original built-in preview, never a user upload.
alter table public.documents drop constraint sample_url_origin;
update public.documents set title='Kurzprosa analysieren',topic='Erzählperspektive, Sprache und offenes Ende',
 has_solution=true,sample_url='https://altklausuro.de/muster/01.pdf',
 rights_note='Eigene Übungsaufgabe von Altklausuro. Keine Originalprüfung.',content='Kurzprosa analysieren. Deutsch, 10. Klasse. Aufgaben und Lösung im PDF.'
 where id='f0a12026-0000-4000-8000-000000000001' and is_sample and topic='Lorem ipsum' and owner_id is null;
alter table public.documents add constraint sample_url_origin check (sample_url is null or (is_sample and sample_url ~ '^https://altklausuro[.]de/muster/[0-9]{2}[.]pdf$'));
