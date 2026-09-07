-- ==============================================================================
-- Migration: Alur Baru Cannie Gift (Kustomisasi Wrap, Add-On, Greeting Card, Payment)
-- Jalankan script ini di SQL Editor Supabase.
-- ==============================================================================

-- 1. Hapus tabel cart_items (karena keranjang belanja sekarang 100% lokal di browser / guest cart)
drop table if exists public.cart_items cascade;

-- 2. Tambahkan kolom pendukung di tabel orders (termasuk snapshot data nama & nomor telp pemesan)
alter table public.orders
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists customer_email text,
  add column if not exists payment_method text not null default 'qris',
  add column if not exists greeting_from text,
  add column if not exists greeting_to text,
  add column if not exists greeting_message text;

-- 3. Isi otomatis data nama & nomor telp untuk pesanan yang sudah ada dari tabel customers
update public.orders o
set
  customer_name = c.name,
  customer_phone = c.phone,
  customer_email = c.email
from public.customers c
where o.customer_id = c.id
  and (o.customer_name is null or o.customer_phone is null);

-- 4. Tambahkan kolom pendukung di tabel order_items untuk mencatat kustomisasi bunga
alter table public.order_items
  add column if not exists selected_wrap text,
  add column if not exists add_ons jsonb;

-- 5. Izin RLS agar Akun Admin dapat melihat (SELECT) data pembeli guest di tabel customers
drop policy if exists "customers_admin_select" on public.customers;
create policy "customers_admin_select" on public.customers
  for select to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or user_id is null
  );

-- 6. Izin RLS agar Akun Admin dapat melihat (SELECT) dan memperbarui (UPDATE) semua pesanan
drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select" on public.orders
  for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
  for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 7. Fungsi RPC cadangan untuk update status pesanan sebagai admin
create or replace function public.update_order_status_as_admin(order_uuid uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (auth.jwt() -> 'app_metadata' ->> 'role') <> 'admin' then
    raise exception 'Hanya administrator yang dapat mengubah status pesanan.';
  end if;

  update public.orders
  set order_status = new_status
  where id = order_uuid;
end;
$$;

grant execute on function public.update_order_status_as_admin(uuid, text) to authenticated;

-- 8. Fungsi RPC untuk konfirmasi pembayaran pesanan (dipanggil oleh payment gateway webhook / callback)
create or replace function public.confirm_order_payment(order_uuid uuid, new_status text default 'processing')
returns void
language plpgsql
security definer
set search_path = public
as $
begin
  update public.orders
  set
    order_status = new_status,
    payment_status = case
      when new_status in ('processing', 'completed') then 'paid'
      when new_status = 'cancelled' then 'failed'
      else payment_status
    end
  where id = order_uuid;

  update public.invoices
  set status = case
    when new_status in ('processing', 'completed') then 'paid'
    when new_status = 'cancelled' then 'cancelled'
    else status
  end
  where order_id = order_uuid;
end;
$;

grant execute on function public.confirm_order_payment(uuid, text) to anon, authenticated;

-- Fungsi RPC untuk mengubah status pembayaran pesanan secara mandiri (misal Admin ubah manual)
create or replace function public.update_order_payment_status(order_uuid uuid, new_payment_status text)
returns void
language plpgsql
security definer
set search_path = public
as $
begin
  update public.orders
  set payment_status = new_payment_status
  where id = order_uuid;

  if new_payment_status = 'paid' then
    update public.invoices
    set status = 'paid'
    where order_id = order_uuid;
  end if;
end;
$;

grant execute on function public.update_order_payment_status(uuid, text) to anon, authenticated;

-- 9. Kebijakan Keamanan (RLS) & Trigger untuk Tabel invoices
alter table public.invoices enable row level security;

drop policy if exists "invoices_insert_policy" on public.invoices;
create policy "invoices_insert_policy" on public.invoices
  for insert to anon, authenticated
  with check (true);

drop policy if exists "invoices_select_policy" on public.invoices;
create policy "invoices_select_policy" on public.invoices
  for select to anon, authenticated
  using (true);

drop policy if exists "invoices_update_policy" on public.invoices;
create policy "invoices_update_policy" on public.invoices
  for update to anon, authenticated
  using (true);

-- Trigger otomatis pembuatan invoice saat ada baris baru di tabel orders
-- Format invoice: INV/CG/YY/MM/NNNN (nomor urut per bulan, 4 digit)
create or replace function public.create_invoice_for_order()
returns trigger
language plpgsql
security definer
as $$
declare
  v_yy    text;
  v_mm    text;
  v_prefix text;
  v_count  int;
  v_invoice_number text;
begin
  v_yy     := to_char(new.created_at at time zone 'Asia/Jakarta', 'YY');
  v_mm     := to_char(new.created_at at time zone 'Asia/Jakarta', 'MM');
  v_prefix := 'INV/CG/' || v_yy || '/' || v_mm || '/';

  -- Hitung invoice yang sudah ada bulan ini untuk nomor urut berikutnya
  select count(*) into v_count
  from public.invoices
  where invoice_number like v_prefix || '%';

  v_invoice_number := v_prefix || lpad((v_count + 1)::text, 4, '0');

  insert into public.invoices (order_id, invoice_number, status)
  values (new.id, v_invoice_number, 'unpaid')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists trigger_create_invoice on public.orders;
create trigger trigger_create_invoice
  after insert on public.orders
  for each row
  execute function public.create_invoice_for_order();

-- 10. Izin RLS agar pembeli guest dapat melihat orders dan order_items saat membuka invoice mereka
drop policy if exists "orders_select_guest" on public.orders;
create policy "orders_select_guest" on public.orders
  for select to anon
  using (customer_id is null);

drop policy if exists "order_items_select_guest" on public.order_items;
create policy "order_items_select_guest" on public.order_items
  for select to anon
  using (public.is_guest_order(order_id));

drop policy if exists "order_items_admin_select" on public.order_items;
create policy "order_items_admin_select" on public.order_items
  for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');




