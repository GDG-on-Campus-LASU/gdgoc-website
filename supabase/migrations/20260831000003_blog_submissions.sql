create table if not exists public.blog_submissions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  author_name text not null check (char_length(btrim(author_name)) between 1 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 30000),
  submitted_at timestamptz not null default now()
);

create index if not exists blog_submissions_review_idx
  on public.blog_submissions (submitted_at, id);

alter table public.blog_submissions enable row level security;
revoke all on table public.blog_submissions from public, anon, authenticated, service_role;
grant select, insert, delete on table public.blog_submissions to service_role;

create or replace function public.approve_blog_submission(submission_id uuid)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  with pending as (
    delete from public.blog_submissions where id = submission_id
    returning id, title, author_name, body
  )
  insert into public.student_articles (id, title, author_name, body)
    select id, title, author_name, body from pending
  returning id;
$$;

revoke all on function public.approve_blog_submission(uuid) from public, anon, authenticated, service_role;
grant execute on function public.approve_blog_submission(uuid) to service_role;
