-- The boolean key allows one row only: this table holds the current text, not a history.
create table if not exists public.code_of_conduct (
  id boolean primary key default true check (id),
  body text not null check (char_length(btrim(body)) between 1 and 30000),
  updated_at timestamptz not null default now()
);

alter table public.code_of_conduct enable row level security;
revoke all on table public.code_of_conduct from public, anon, authenticated, service_role;
grant select, insert, update on table public.code_of_conduct to service_role;
