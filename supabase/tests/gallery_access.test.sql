begin;

insert into public.gallery_albums (id, title) values
  ('00000000-0000-4000-8000-000000000081', 'Example Album'),
  ('00000000-0000-4000-8000-000000000082', 'Empty Example');
insert into public.gallery_photos (album_id, storage_key, alt_text)
values ('00000000-0000-4000-8000-000000000081', 'gallery-permission-test', 'Example photo');
insert into storage.objects (bucket_id, name) values ('gallery-photos', 'gallery-permission-test');

do $$
declare client_role text; relation text; operation text;
begin
  foreach client_role in array array['anon', 'authenticated'] loop
    foreach relation in array array['gallery_albums', 'gallery_photos'] loop
      foreach operation in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
        if has_table_privilege(client_role, 'public.' || relation, operation) then
          raise exception 'Gallery table must deny % to %', operation, client_role;
        end if;
      end loop;
    end loop;
  end loop;
  if not exists (select 1 from storage.buckets where id = 'gallery-photos' and not public and file_size_limit = 2097152) then
    raise exception 'Gallery must use a private bucket with a 2 MB limit';
  end if;
end $$;

set local role service_role;
do $$ begin
  begin
    delete from public.gallery_albums where id = '00000000-0000-4000-8000-000000000081';
    raise exception 'Populated album deletion must fail';
  exception when foreign_key_violation then null;
  end;
  if not exists (select 1 from public.gallery_photos where storage_key = 'gallery-permission-test') then
    raise exception 'Populated album deletion removed a photo';
  end if;
  delete from public.gallery_albums where id = '00000000-0000-4000-8000-000000000082';
  if not found then raise exception 'Empty album removal must succeed'; end if;
end $$;
reset role;

-- A broader storage policy must not override this bucket's specific restriction.
create policy gallery_test_broad_policy on storage.objects for all to anon, authenticated using (true) with check (true);
set local role anon;
do $$ begin
  if exists (select 1 from storage.objects where bucket_id = 'gallery-photos') then
    raise exception 'Anonymous role read a private gallery object';
  end if;
  begin
    insert into storage.objects (bucket_id, name) values ('gallery-photos', 'anon-upload');
    raise exception 'Anonymous role uploaded a gallery object';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role authenticated;
do $$ begin
  if exists (select 1 from storage.objects where bucket_id = 'gallery-photos') then
    raise exception 'Authenticated public role read a private gallery object';
  end if;
  begin
    insert into storage.objects (bucket_id, name) values ('gallery-photos', 'authenticated-upload');
    raise exception 'Authenticated public role uploaded a gallery object';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

rollback;
