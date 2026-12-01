
alter table public.profiles add column starter_credits_granted boolean not null default false;
update public.profiles set credits=credits+3,starter_credits_granted=true where not starter_credits_granted;
alter table public.profiles alter column credits set default 3;
alter table public.profiles alter column starter_credits_granted set default true;
alter table public.documents alter column owner_id drop not null;

create table private.guest_upload_claims(
 document_id uuid primary key references public.documents(id) on delete cascade,
 token_hash text not null unique check(length(token_hash)=64),
 expires_at timestamptz not null default now()+interval '90 days',
 claimed_at timestamptz
);
alter table private.guest_upload_claims enable row level security;
create table private.guest_upload_limits(
 scope text not null, day date not null, used integer not null default 0,
 primary key(scope,day)
);
alter table private.guest_upload_limits enable row level security;
revoke all on private.guest_upload_claims,private.guest_upload_limits from public,anon,authenticated;

create or replace function public.consume_guest_upload_quota(ip_hash text)
returns boolean language plpgsql security definer set search_path='' as $$
declare used_ip integer; used_total integer;
begin
 if length(ip_hash)<>64 then raise exception 'Invalid quota scope'; end if;
 perform pg_catalog.pg_advisory_xact_lock(673213569);
 delete from private.guest_upload_limits where day<current_date-2;
 select used into used_ip from private.guest_upload_limits where scope=ip_hash and day=current_date;
 select used into used_total from private.guest_upload_limits where scope='global' and day=current_date;
 if coalesce(used_ip,0)>=3 or coalesce(used_total,0)>=50 then return false; end if;
 insert into private.guest_upload_limits(scope,day,used) values(ip_hash,current_date,1),('global',current_date,1)
 on conflict(scope,day) do update set used=private.guest_upload_limits.used+1;
 return true;
end $$;
revoke all on function public.consume_guest_upload_quota(text) from public,anon,authenticated;
grant execute on function public.consume_guest_upload_quota(text) to service_role;

create or replace function public.insert_guest_document(payload jsonb,claim_hash text)
returns uuid language plpgsql security definer set search_path='' as $$
declare doc uuid:=(payload->>'id')::uuid; path text:=nullif(payload->>'file_path','');
begin
 if length(claim_hash)<>64 or (path is not null and path not in ('guest/'||doc||'.pdf','guest/'||doc||'.txt')) then
  raise exception 'Invalid guest upload'; end if;
 insert into public.documents(id,owner_id,title,grade,semester,subject,topic,has_solution,format,content,file_path,rights_note,status,material_type)
 values(doc,null,payload->>'title',(payload->>'grade')::integer,(payload->>'semester')::integer,
 payload->>'subject',payload->>'topic',coalesce((payload->>'has_solution')::boolean,false),payload->>'format',
 nullif(payload->>'content',''),path,payload->>'rights_note','pending',payload->>'material_type');
 insert into private.guest_upload_claims(document_id,token_hash) values(doc,claim_hash);
 return doc;
end $$;
revoke all on function public.insert_guest_document(jsonb,text) from public,anon,authenticated;
grant execute on function public.insert_guest_document(jsonb,text) to service_role;

create or replace function public.claim_guest_upload(claim_token text)
returns boolean language plpgsql security definer set search_path='' as $$
declare doc uuid; d public.documents; c private.guest_upload_claims;
begin
 if auth.uid() is null then raise exception 'Bitte anmelden.'; end if;
 if length(claim_token)<>72 then return false; end if;
 select document_id into doc from private.guest_upload_claims
 where token_hash=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(claim_token,'UTF8')),'hex');
 if doc is null then return false; end if;
 select * into d from public.documents where id=doc for update;
 select * into c from private.guest_upload_claims where document_id=doc for update;
 if c.claimed_at is not null then return d.owner_id=auth.uid(); end if;
 if c.expires_at<now() or d.owner_id is not null then return false; end if;
 if not exists(select 1 from public.profiles where id=auth.uid()) then raise exception 'Konto nicht gefunden.'; end if;
 update public.documents set owner_id=auth.uid() where id=doc;
 update private.guest_upload_claims set claimed_at=now() where document_id=doc;
 if d.status='approved' then update public.profiles set credits=credits+5 where id=auth.uid(); end if;
 return true;
end $$;
revoke all on function public.claim_guest_upload(text) from public,anon;
grant execute on function public.claim_guest_upload(text) to authenticated;

create or replace function public.unlock_document(doc_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.documents; p public.profiles;
begin
 if auth.uid() is null then raise exception 'Zum Ansehen bitte anmelden. Dein Konto startet mit 3 Credits.'; end if;
 select * into p from public.profiles where id=auth.uid() for update;
 if not found then raise exception 'Konto nicht gefunden.'; end if;
 select * into d from public.documents where id=doc_id and status='approved';
 if not found then raise exception 'Klausur nicht verfügbar.'; end if;
 if d.owner_id is distinct from auth.uid() and not exists(select 1 from public.unlocks where user_id=auth.uid() and document_id=doc_id) then
  if p.credits<1 then raise exception 'Keine Credits. Ein freigegebener Upload bringt 5 Credits.'; end if;
  update public.profiles set credits=credits-1 where id=auth.uid();
  insert into public.unlocks(user_id,document_id) values(auth.uid(),doc_id);
 end if;
 return jsonb_build_object('content',d.content,'file_path',d.file_path);
end $$;

create or replace function public.can_read_file(path text)
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and
 (public.is_admin() or split_part(path,'/',1)=auth.uid()::text
 or exists(select 1 from public.documents d where d.file_path=path and d.owner_id=auth.uid())
 or exists(select 1 from public.documents d join public.unlocks u on u.document_id=d.id
 where d.file_path=path and d.status='approved' and u.user_id=auth.uid()))
$$;
