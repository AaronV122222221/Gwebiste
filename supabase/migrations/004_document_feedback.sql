create table if not exists public.document_feedback (
  user_id uuid not null references auth.users(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  liked boolean not null default false,
  rating smallint check (rating between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key(user_id,document_id)
);
alter table public.document_feedback enable row level security;

create or replace function public.is_approved_document(doc_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.documents where id=doc_id and status='approved') $$;
revoke all on function public.is_approved_document(uuid) from public, anon;
grant execute on function public.is_approved_document(uuid) to authenticated;

create policy feedback_read_own on public.document_feedback
  for select to authenticated using (user_id=(select auth.uid()));
create policy feedback_insert_own on public.document_feedback
  for insert to authenticated
  with check (user_id=(select auth.uid()) and public.is_approved_document(document_id));
create policy feedback_update_own on public.document_feedback
  for update to authenticated
  using (user_id=(select auth.uid()))
  with check (user_id=(select auth.uid()) and public.is_approved_document(document_id));

revoke all on public.document_feedback from anon, public;
grant select,insert,update on public.document_feedback to authenticated;
create index if not exists feedback_document_idx on public.document_feedback(document_id);

create or replace function public.feedback_summary(doc_id uuid)
returns table(likes bigint,rating_count bigint,rating_average numeric)
language sql security definer set search_path=''
as $$
 select count(*) filter(where f.liked),count(f.rating),round(avg(f.rating)::numeric,1)
 from public.documents d
 left join public.document_feedback f on f.document_id=d.id
 where d.id=doc_id and d.status='approved'
 group by d.id
$$;
revoke all on function public.feedback_summary(uuid) from public, anon;
grant execute on function public.feedback_summary(uuid) to authenticated;
