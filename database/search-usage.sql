-- Only the Edge Function can reserve a search. No queries or answers are stored.
create table public.vlsi_search_counts (
 bucket text primary key,
 period_start date not null,
 used integer not null check (used >= 0)
);
alter table public.vlsi_search_counts enable row level security;
revoke all on public.vlsi_search_counts from public, anon, authenticated;
grant select, insert, update on public.vlsi_search_counts to service_role;
create policy service_counts on public.vlsi_search_counts for all to service_role using(true) with check(true);

create function public.reserve_vlsi_search(student uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare
 today date := (now() at time zone 'UTC')::date;
 month_start date := date_trunc('month',today)::date;
begin
 if student is null then return 'denied'; end if;
 -- Serialize the two counters so a failed reservation never spends the other quota.
 perform pg_advisory_xact_lock(914220351);
 if exists(select 1 from public.vlsi_search_counts where bucket='site' and period_start=month_start and used>=950) then return 'monthly'; end if;
 if exists(select 1 from public.vlsi_search_counts where bucket=student::text and period_start=today and used>=10) then return 'daily'; end if;
 insert into public.vlsi_search_counts as c (bucket,period_start,used)
 values ('site',month_start,1),(student::text,today,1)
 on conflict(bucket) do update set period_start=excluded.period_start,
 used=case when c.period_start=excluded.period_start then c.used+1 else 1 end;
 return 'ok';
end $$;
revoke execute on function public.reserve_vlsi_search(uuid) from public, anon, authenticated;
grant execute on function public.reserve_vlsi_search(uuid) to service_role;
