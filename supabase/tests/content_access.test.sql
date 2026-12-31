begin;

-- Exercise the roles used by the public Data API against a real Postgres instance.
do $$
declare
  client_role text;
  relation text;
  operation text;
begin
  foreach client_role in array array['anon', 'authenticated'] loop
    foreach relation in array array['team_members', 'chapter_events', 'student_articles'] loop
      foreach operation in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
        if has_table_privilege(client_role, 'public.' || relation, operation) then
          raise exception '% must not have % on %', client_role, operation, relation;
        end if;
      end loop;
    end loop;
  end loop;

  if not exists (select 1 from storage.buckets where id = 'team-portraits' and not public) then
    raise exception 'team-portraits must exist and be private';
  end if;

  if not (select relrowsecurity from pg_class where oid = 'storage.objects'::regclass) then
    raise exception 'Storage objects must be protected by RLS';
  end if;
end $$;

insert into storage.objects (bucket_id, name) values ('team-portraits', 'permission-test');

set local role anon;
do $$ begin
  if exists (select 1 from storage.objects where bucket_id = 'team-portraits') then
    raise exception 'Anonymous visitors must not see portrait objects';
  end if;
  begin
    insert into storage.objects (bucket_id, name) values ('team-portraits', 'anonymous-upload');
    raise exception 'Anonymous visitors must not upload portraits';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role authenticated;
do $$ begin
  if exists (select 1 from storage.objects where bucket_id = 'team-portraits') then
    raise exception 'Signed-in users must not see portrait objects directly';
  end if;
  begin
    insert into storage.objects (bucket_id, name) values ('team-portraits', 'authenticated-upload');
    raise exception 'Signed-in users must not upload portraits directly';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

rollback;
