-- Do not deploy a gallery that can bypass photo-record checks through public storage.
do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'gallery-photos'
      and name = 'gallery-photos'
      and public is false
      and file_size_limit = 2097152
      and allowed_mime_types @> array['image/jpeg', 'image/png', 'image/webp']
      and allowed_mime_types <@ array['image/jpeg', 'image/png', 'image/webp']
  ) then
    raise exception 'Gallery bucket does not match its private configuration' using errcode = '23514';
  end if;
end $$;
