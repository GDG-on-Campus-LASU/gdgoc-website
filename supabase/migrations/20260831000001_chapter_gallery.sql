create table if not exists public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null constraint gallery_photos_album_fkey references public.gallery_albums (id) on delete restrict,
  storage_key text not null unique,
  alt_text text not null check (char_length(btrim(alt_text)) between 1 and 160),
  created_at timestamptz not null default now()
);

create index if not exists gallery_albums_newest_idx
  on public.gallery_albums (created_at desc, id desc);
create index if not exists gallery_photos_album_newest_idx
  on public.gallery_photos (album_id, created_at desc, id desc);

alter table public.gallery_albums enable row level security;
alter table public.gallery_photos enable row level security;
revoke all on table public.gallery_albums, public.gallery_photos from public, anon, authenticated, service_role;
grant select, insert, delete on table public.gallery_albums, public.gallery_photos to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery-photos', 'gallery-photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- A permissive policy for other buckets must not expose gallery objects.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'gallery_objects_server_only'
  ) then
    create policy gallery_objects_server_only on storage.objects as restrictive
    for all to anon, authenticated
    using (bucket_id <> 'gallery-photos') with check (bucket_id <> 'gallery-photos');
  end if;
end $$;
