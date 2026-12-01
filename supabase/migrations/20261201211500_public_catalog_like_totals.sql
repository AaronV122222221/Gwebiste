create function public.catalog_likes()
returns table(document_id uuid,like_count bigint)
language sql stable security definer set search_path=''
as $$
 select d.id,count(f.user_id) filter(where f.liked)
 from public.documents d
 left join public.document_feedback f on f.document_id=d.id
 where d.status='approved'
 group by d.id
$$;
revoke all on function public.catalog_likes() from public;
grant execute on function public.catalog_likes() to anon,authenticated;
