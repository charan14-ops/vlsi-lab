-- Disposable PostgreSQL fixture only. Never run against a real auth schema.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('test.uid',true),'')::uuid
$$;
grant usage on schema auth to authenticated;
insert into auth.users values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000003');
\ir schema.sql
insert into vlsi_private.administrators values ('00000000-0000-0000-0000-000000000003');
set role anon;
do $$
begin
  begin
    perform * from public.vlsi_progress;
    raise exception 'Guest read succeeded';
  exception when insufficient_privilege then null; end;
  begin
    perform * from public.vlsi_summary();
    raise exception 'Guest summary succeeded';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set role authenticated;
set test.uid='00000000-0000-0000-0000-000000000001';
insert into public.vlsi_progress(kind,item) values ('lesson','0'),('bookmark','mux2');
set test.uid='00000000-0000-0000-0000-000000000002';
do $$
begin
  if exists(select from public.vlsi_progress) then raise exception 'Cross-user read'; end if;
  delete from public.vlsi_progress;
  if found then raise exception 'Cross-user delete'; end if;
  begin
    insert into public.vlsi_progress values ('00000000-0000-0000-0000-000000000001','lesson','1');
    raise exception 'Forged owner';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.vlsi_progress(kind,item) values ('lesson','999');
    raise exception 'Invalid item';
  exception when check_violation then null; end;
  begin
    insert into vlsi_private.administrators values(auth.uid());
    raise exception 'Granted own admin role';
  exception when insufficient_privilege then null; end;
  begin
    perform * from public.vlsi_summary();
    raise exception 'Unauthorized summary';
  exception when insufficient_privilege then null; end;
end $$;
insert into public.vlsi_progress(kind,item) values ('lesson','2');
set test.uid='00000000-0000-0000-0000-000000000003';
do $$
begin
  if exists(select from public.vlsi_progress) then raise exception 'Admin read student rows'; end if;
  if not exists(select from public.vlsi_summary() where learners=2 and completed_lessons=2 and bookmarks=1)
    then raise exception 'Bad admin totals'; end if;
end $$;
reset role;
\ir chats.sql
set role authenticated;
set test.uid='00000000-0000-0000-0000-000000000001';
insert into public.vlsi_chat_turns(thread,question,answer) values
 ('10000000-0000-0000-0000-000000000001','First','A'),('10000000-0000-0000-0000-000000000001','Second','B');
do $$ begin
 if not exists(select from public.vlsi_chat_history where title='First' and turns=2) then raise exception 'Missing history';end if;
 begin
 insert into public.vlsi_chat_turns(student,thread,question,answer) values ('00000000-0000-0000-0000-000000000002',gen_random_uuid(),'spoof','x');
 raise exception 'Owner spoof succeeded';
 exception when insufficient_privilege then null;end;
end $$;
set test.uid='00000000-0000-0000-0000-000000000002';
do $$ begin
 if exists(select from public.vlsi_chat_turns) or exists(select from public.vlsi_chat_history) then raise exception 'History leaked';end if;
 delete from public.vlsi_chat_turns;
 if found then raise exception 'Cross-account deletion';end if;
end $$;
insert into public.vlsi_chat_turns(thread,question,answer) values ('10000000-0000-0000-0000-000000000001','Other','C');
delete from public.vlsi_chat_turns where thread='10000000-0000-0000-0000-000000000001';
set test.uid='00000000-0000-0000-0000-000000000003';
do $$ begin
 if exists(select from public.vlsi_chat_history) then raise exception 'Admin read chats';end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.vlsi_chat_turns where thread='10000000-0000-0000-0000-000000000001')<>2 then raise exception 'Deletion isolation failed';end if;
 if has_table_privilege('anon','public.vlsi_chat_history','SELECT') or has_table_privilege('anon','public.vlsi_chat_turns','SELECT') then raise exception 'Guest access';end if;
end $$;
\echo PASS chat privacy
delete from auth.users where id='00000000-0000-0000-0000-000000000001';
do $$ begin
 if (select count(*) from public.vlsi_progress)<>1 then raise exception 'Account cleanup failed'; end if;
 if exists(select from public.vlsi_chat_turns) then raise exception 'Chat cleanup failed';end if;
end $$;
\echo PASS guest denial, owner isolation, catalog validation, admin boundaries, totals and account cleanup
