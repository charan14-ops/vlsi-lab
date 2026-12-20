-- Expand only the allowed progress IDs. Existing records and policies stay intact.
alter table public.vlsi_progress
  drop constraint recognized_item,
  add constraint recognized_item check (
    (kind='lesson' and item in ('0','1','2','3','4','5','6','7','8','9','10','11')) or
    (kind='bookmark' and item in ('half_adder','mux2','full_adder','half_sub','parity3','majority3','fifo_guard','bus_arb','rx_check'))
  );
