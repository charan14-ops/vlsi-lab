-- One immutable row per completed Web AI exchange. The student owns the entire row.
create table public.vlsi_chat_turns (
 id bigint generated always as identity primary key,
 student uuid not null default auth.uid() references auth.users(id) on delete cascade,
 thread uuid not null,
 asked_at timestamptz not null default now(),
 question text not null check (char_length(btrim(question)) between 1 and 240),
 answer text not null check (char_length(answer)<=6500),
 sources jsonb not null default '[]' check (jsonb_typeof(sources)='array' and jsonb_array_length(sources)<=5 and octet_length(sources::text)<=18000)
);
create index vlsi_chat_by_student on public.vlsi_chat_turns(student,thread,id);
alter table public.vlsi_chat_turns enable row level security;
revoke all on public.vlsi_chat_turns from public,anon,authenticated;
grant select,delete on public.vlsi_chat_turns to authenticated;
grant insert(thread,question,answer,sources) on public.vlsi_chat_turns to authenticated;
create policy chat_read on public.vlsi_chat_turns for select to authenticated using(student=(select auth.uid()));
create policy chat_write on public.vlsi_chat_turns for insert to authenticated with check(student=(select auth.uid()));
create policy chat_delete on public.vlsi_chat_turns for delete to authenticated using(student=(select auth.uid()));

-- Derive titles without fetching every answer. Apply the caller's row policies.
create view public.vlsi_chat_history with (security_invoker=true) as
 select t.student,t.thread,t.question as title,g.last_at,g.turns
 from public.vlsi_chat_turns t join (
  select student,thread,min(id) as first_id,max(asked_at) as last_at,count(*) as turns
  from public.vlsi_chat_turns group by student,thread
 ) g on t.id=g.first_id;
revoke all on public.vlsi_chat_history from public,anon,authenticated;
grant select on public.vlsi_chat_history to authenticated;
