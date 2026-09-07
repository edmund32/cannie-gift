-- ==============================================================================
-- Migrasi: Update RPC confirm_order_payment agar payment_status otomatis menjadi 'paid'
-- Jalankan query ini di Supabase SQL Editor.
-- ==============================================================================

-- 1. Perbarui fungsi RPC confirm_order_payment
create or replace function public.confirm_order_payment(order_uuid uuid, new_status text default 'processing')
returns void
language plpgsql
security definer
set search_path = public
as $$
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
$$;

grant execute on function public.confirm_order_payment(uuid, text) to anon, authenticated;

-- 2. Fungsi RPC untuk mengubah status pembayaran pesanan secara mandiri (misal Admin ubah manual)
create or replace function public.update_order_payment_status(order_uuid uuid, new_payment_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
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
$$;

grant execute on function public.update_order_payment_status(uuid, text) to anon, authenticated;

-- 3. Sinkronisasi pesanan yang sudah lunas sebelumnya agar payment_status terupdate menjadi 'paid'
update public.orders
set payment_status = 'paid'
where id in (
  select order_id from public.invoices where status = 'paid'
)
or order_status in ('completed', 'processing');
