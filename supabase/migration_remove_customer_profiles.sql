-- Migration: guest checkout tanpa tabel admins
-- Jalankan setelah schema/migrations sebelumnya di Supabase SQL Editor.

-- Order lama tetap kompatibel, tetapi order baru tidak lagi membutuhkan customer_id.
alter table public.orders
  alter column customer_id drop not null;

-- Lepaskan FK customer bila ada. Histori order memakai snapshot customer_* di orders.
do $$
declare
  constraint_name text;
begin
  select tc.constraint_name into constraint_name
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on kcu.constraint_name = tc.constraint_name
   and kcu.table_schema = tc.table_schema
  where tc.table_schema = 'public'
    and tc.table_name = 'orders'
    and tc.constraint_type = 'FOREIGN KEY'
    and kcu.column_name = 'customer_id'
  limit 1;

  if constraint_name is not null then
    execute format('alter table public.orders drop constraint %I', constraint_name);
  end if;
end $$;

-- Tidak ada lagi akses checkout yang bergantung pada admins.

drop policy if exists "orders_insert_guest" on public.orders;
create policy "orders_insert_guest" on public.orders
  for insert to anon
  with check (customer_id is null);

drop policy if exists "orders_select_guest" on public.orders;
create policy "orders_select_guest" on public.orders
  for select to anon
  using (customer_id is null);

drop policy if exists "order_items_insert_guest" on public.order_items;
create policy "order_items_insert_guest" on public.order_items
  for insert to anon
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.customer_id is null
    )
  );

drop policy if exists "order_items_select_guest" on public.order_items;
create policy "order_items_select_guest" on public.order_items
  for select to anon
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.customer_id is null
    )
  );

-- Fungsi lama tidak lagi dipakai oleh flow checkout. Fungsi ini dipertahankan
-- agar script lama tidak meninggalkan referensi yang memblokir migration.
create or replace function public.is_guest_order(order_uuid uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders
    where id = order_uuid and customer_id is null
  );
$$;

grant execute on function public.is_guest_order(uuid) to anon, authenticated;
