-- Apply once in a new VLSI Lab Supabase project as the database owner.
-- Store catalog IDs only. Authentication owns the identity and its lifecycle.
begin;
create schema vlsi_private;
revoke all on schema vlsi_private from public, anon, authenticated;
create table vlsi_private.administrators (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table vlsi_private.administrators enable row level security;
revoke all on vlsi_private.administrators from public, anon, authenticated;

create table public.vlsi_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  item text not null,
  primary key (user_id,kind,item),
  constraint recognized_item check (
    (kind='lesson' and item in ('0','1','2','3','4','5','6','7','8','9','10','11')) or
    (kind='bookmark' and item in ('half_adder','mux2','full_adder','half_sub','parity3','majority3','fifo_guard','bus_arb','rx_check'))
  )
);
alter table public.vlsi_progress enable row level security;
revoke all on public.vlsi_progress from public, anon, authenticated;
grant select, insert, delete on public.vlsi_progress to authenticated;
create policy own_progress on public.vlsi_progress for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Administrators get totals only. No account can grant itself this role.
create function vlsi_private.summary_totals()
returns table (learners bigint, completed_lessons bigint, bookmarks bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from vlsi_private.administrators where user_id=auth.uid()) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
  return query
    select count(distinct user_id), count(*) filter(where kind='lesson'),
           count(*) filter(where kind='bookmark')
    from public.vlsi_progress;
end;
$$;
revoke all on function vlsi_private.summary_totals() from public, anon, authenticated;
grant usage on schema vlsi_private to authenticated;
grant execute on function vlsi_private.summary_totals() to authenticated;

-- Only a caller-privilege wrapper is exposed to the Data API.
create function public.vlsi_summary()
returns table (learners bigint, completed_lessons bigint, bookmarks bigint)
language sql stable security invoker set search_path = ''
as $$ select * from vlsi_private.summary_totals() $$;
revoke all on function public.vlsi_summary() from public, anon, authenticated;
grant execute on function public.vlsi_summary() to authenticated;
commit;
