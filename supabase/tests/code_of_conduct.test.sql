begin;

do $$
declare
  client_role text;
  operation text;
begin
  foreach client_role in array array['anon', 'authenticated'] loop
    foreach operation in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
      if has_table_privilege(client_role, 'public.code_of_conduct', operation) then
        raise exception '% has % on the code of conduct', client_role, operation;
      end if;
    end loop;
  end loop;
  if has_table_privilege('service_role', 'public.code_of_conduct', 'DELETE') then
    raise exception 'The server must not be able to delete the code of conduct';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'public.code_of_conduct'::regclass) then
    raise exception 'The code of conduct requires row-level security';
  end if;
end $$;

-- Work on an empty table inside this transaction, whatever is saved locally.
delete from public.code_of_conduct;

set local role service_role;
do $$ begin
  insert into public.code_of_conduct (body) values ('First text');
  begin
    insert into public.code_of_conduct (body) values ('Second row');
    raise exception 'A second row must be rejected';
  exception when unique_violation then null;
  end;
  begin
    insert into public.code_of_conduct (id, body) values (false, 'Other row');
    raise exception 'A row with another ID must be rejected';
  exception when check_violation then null;
  end;
  begin
    update public.code_of_conduct set body = '   ';
    raise exception 'Blank text must be rejected';
  exception when check_violation then null;
  end;
  update public.code_of_conduct set body = 'Updated text';
  if (select body from public.code_of_conduct) <> 'Updated text' then
    raise exception 'The server must be able to update the text';
  end if;
end $$;

rollback;
