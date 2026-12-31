create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  role text not null check (char_length(btrim(role)) between 1 and 120),
  academic_year_start smallint check (academic_year_start between 1000 and 9998),
  portrait_key text,
  x_url text check (char_length(x_url) <= 2048 and x_url like 'https://%'),
  instagram_url text check (char_length(instagram_url) <= 2048 and instagram_url like 'https://%'),
  linkedin_url text check (char_length(linkedin_url) <= 2048 and linkedin_url like 'https://%'),
  github_url text check (char_length(github_url) <= 2048 and github_url like 'https://%'),
  created_at timestamptz not null default now()
);

create table if not exists public.chapter_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  starts_at timestamptz not null,
  description text check (char_length(description) <= 2000),
  registration_url text check (char_length(registration_url) <= 2048 and registration_url like 'https://%')
);

create table if not exists public.student_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  author_name text not null check (char_length(btrim(author_name)) between 1 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 30000),
  published_at timestamptz not null default now()
);

create index if not exists team_members_roster_idx
  on public.team_members (academic_year_start desc nulls first, created_at, id);
create index if not exists chapter_events_schedule_idx
  on public.chapter_events (starts_at, id);
create index if not exists student_articles_publication_idx
  on public.student_articles (published_at desc, id desc);

alter table public.team_members enable row level security;
alter table public.chapter_events enable row level security;
alter table public.student_articles enable row level security;

revoke all on table public.team_members, public.chapter_events, public.student_articles
  from public, anon, authenticated, service_role;
grant select, insert, update, delete
  on table public.team_members, public.chapter_events, public.student_articles to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-portraits', 'team-portraits', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
