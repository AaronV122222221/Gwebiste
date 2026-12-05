create table public.plus_test_passes (
  checkout_session_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index plus_test_passes_user_expiry on public.plus_test_passes (user_id, expires_at);
alter table public.plus_test_passes enable row level security;
revoke all on public.plus_test_passes from public, anon, authenticated;
grant insert, select on public.plus_test_passes to service_role;

create function private.has_active_plus_test_pass(account_id uuid)
returns boolean language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.plus_test_passes
    where user_id = account_id and expires_at > now()
  );
$$;
revoke all on function private.has_active_plus_test_pass(uuid) from public, anon, authenticated;

create or replace function public.unlock_document(doc_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  d public.documents;
  p public.profiles;
begin
  if auth.uid() is null then
    raise exception 'Zum Ansehen bitte anmelden. Dein Konto startet mit 3 Credits.';
  end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if not found then raise exception 'Konto nicht gefunden.'; end if;

  select * into d from public.documents
  where id = doc_id and status = 'approved'
    and (is_sample or private.has_current_upload_permission(id));
  if not found then raise exception 'Klausur nicht verfügbar.'; end if;

  if not d.is_sample and d.owner_id is distinct from auth.uid()
    and not private.has_active_plus_test_pass(auth.uid())
    and not exists (
      select 1 from public.unlocks where user_id = auth.uid() and document_id = doc_id
    ) then
    if p.is_admin is not true and not p.is_moderator then
      if p.credits < 1 then
        raise exception 'Keine Credits. Ein freigegebener Upload bringt 5 Credits.';
      end if;
      update public.profiles set credits = credits - 1 where id = auth.uid();
    end if;
    insert into public.unlocks (user_id, document_id) values (auth.uid(), doc_id);
  end if;
  return jsonb_build_object('content', d.content, 'file_path', d.file_path, 'sample_url', d.sample_url);
end;
$$;

create or replace function public.can_read_file(path text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and (
    public.is_admin()
    or (public.can_moderate_uploads() and exists (
      select 1 from public.documents d where d.file_path = path and d.status = 'pending'
    ))
    or split_part(path, '/', 1) = auth.uid()::text
    or exists (
      select 1 from public.documents d where d.file_path = path and d.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.documents d
      where d.file_path = path and d.status = 'approved'
        and (d.is_sample or private.has_current_upload_permission(d.id))
        and (private.has_active_plus_test_pass(auth.uid()) or exists (
          select 1 from public.unlocks u where u.document_id = d.id and u.user_id = auth.uid()
        ))
    )
  );
$$;
