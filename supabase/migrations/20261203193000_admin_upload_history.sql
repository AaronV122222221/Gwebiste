create function public.admin_upload_history(before_time timestamptz, before_id uuid)
returns table(id uuid,title text,upload_status text,uploaded_at timestamptz,uploader_name text,
 uploader_email text,document_path text,proof_path text,has_text boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Keine Berechtigung.' using errcode='42501'; end if;
 return query
 select d.id,d.title,d.status,d.created_at,
 coalesce(nullif(u.raw_user_meta_data->>'display_name',''),nullif(u.raw_user_meta_data->>'full_name',''),nullif(u.raw_user_meta_data->>'name','')),
 u.email::text,d.file_path,p.proof_path,d.content is not null
 from public.documents d left join private.upload_permissions p on p.document_id=d.id
 left join auth.users u on u.id=coalesce(p.submitted_by,d.owner_id)
 where d.is_sample is not true and (before_time is null or (d.created_at,d.id)<(before_time,before_id))
 order by d.created_at desc,d.id desc limit 51;
end $$;

create function public.admin_upload_text(upload_id uuid)
returns text language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Keine Berechtigung.' using errcode='42501'; end if;
 return (select d.content from public.documents d where d.id=upload_id and d.is_sample is not true);
end $$;

revoke all on function public.admin_upload_history(timestamptz,uuid),public.admin_upload_text(uuid) from public,anon;
grant execute on function public.admin_upload_history(timestamptz,uuid),public.admin_upload_text(uuid) to authenticated;
