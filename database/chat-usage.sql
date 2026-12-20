-- Independent UTC daily counters reuse the existing service-only quota table.
create function public.reserve_vlsi_chat(student uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare
 today date := (now() at time zone 'UTC')::date;
 person text := 'chat:'||student::text;
begin
 if student is null then return 'denied'; end if;
 perform pg_advisory_xact_lock(914220352);
 if exists(select 1 from public.vlsi_search_counts where bucket='chat:all' and period_start=today and used>=95) then return 'shared'; end if;
 if exists(select 1 from public.vlsi_search_counts where bucket=person and period_start=today and used>=20) then return 'daily'; end if;
 insert into public.vlsi_search_counts as c (bucket,period_start,used)
 values ('chat:all',today,1),(person,today,1)
 on conflict(bucket) do update set period_start=excluded.period_start,
 used=case when c.period_start=excluded.period_start then c.used+1 else 1 end;
 return 'ok';
end $$;
revoke execute on function public.reserve_vlsi_chat(uuid) from public, anon, authenticated;
grant execute on function public.reserve_vlsi_chat(uuid) to service_role;
