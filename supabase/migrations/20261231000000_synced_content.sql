-- One row per kind of content copied from the chapter's GDG page. Each sync replaces its row.
-- Members are short public names and event counts only, never emails.
create table if not exists public.synced_content (
  key text primary key check (key in ('gdg_events', 'members', 'member_count')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.synced_content enable row level security;
revoke all on table public.synced_content from public, anon, authenticated, service_role;
grant select, insert, update on table public.synced_content to service_role;
