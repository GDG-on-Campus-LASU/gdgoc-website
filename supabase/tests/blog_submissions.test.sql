begin;

do $$
declare
  client_role text;
  operation text;
begin
  foreach client_role in array array['anon', 'authenticated'] loop
    foreach operation in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
      if has_table_privilege(client_role, 'public.blog_submissions', operation) then
        raise exception '% has % on pending submissions', client_role, operation;
      end if;
    end loop;
    if has_function_privilege(client_role, 'public.approve_blog_submission(uuid)', 'EXECUTE') then
      raise exception '% can approve submissions directly', client_role;
    end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.blog_submissions'::regclass) then
    raise exception 'Pending submissions require row-level security';
  end if;
end $$;

set local role service_role;
do $$
declare
  pending uuid;
begin
  insert into public.blog_submissions (title, author_name, body, submitted_at)
  values ('A test article', 'Test Writer', '<b>plain text</b>', now() - interval '1 day')
  returning id into pending;
  if exists (select 1 from public.student_articles where id = pending) then
    raise exception 'Pending article is already public';
  end if;
  if public.approve_blog_submission(pending) is distinct from pending then
    raise exception 'Approval must return the published ID';
  end if;
  if exists (select 1 from public.blog_submissions where id = pending) or not exists (
    select 1 from public.student_articles where id = pending and title = 'A test article'
      and author_name = 'Test Writer' and body = '<b>plain text</b>' and published_at = now()
  ) then
    raise exception 'Approval must move the original article and assign its publication time';
  end if;
  if public.approve_blog_submission(pending) is not null then
    raise exception 'Repeating approval must not publish';
  end if;

  insert into public.blog_submissions (title, author_name, body)
  values ('Decline me', 'Test Writer', 'Declined text') returning id into pending;
  delete from public.blog_submissions where id = pending;
  if public.approve_blog_submission(pending) is not null or exists (
    select 1 from public.student_articles where id = pending
  ) then
    raise exception 'Declining must not publish';
  end if;

  insert into public.blog_submissions (title, author_name, body)
  values ('Publish later', 'Test Writer', 'Pending text') returning id into pending;
  insert into public.student_articles (id, title, author_name, body)
  values (pending, 'ID conflict', 'Test Writer', 'Already public text');
  begin
    perform public.approve_blog_submission(pending);
    raise exception 'Conflicting publication should fail';
  exception when unique_violation then null;
  end;
  if not exists (select 1 from public.blog_submissions where id = pending) then
    raise exception 'Failed publication deleted the pending submission';
  end if;
end $$;

rollback;
