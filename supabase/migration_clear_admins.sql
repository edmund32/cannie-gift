-- Migration: kosongkan tabel admins tanpa menghapus histori pesanan.
-- Jalankan setelah migration_rename_customers_to_admins.sql.

-- Putuskan referensi legacy bila database masih memiliki foreign key admins.
update public.orders
set customer_id = null
where customer_id is not null;

-- Cart account lama sudah tidak dipakai karena cart sekarang tersimpan di browser.
-- cart_items mungkin sudah dihapus oleh migration sebelumnya, jadi cek dulu.
do $$
begin
  if to_regclass('public.carts') is not null
     and to_regclass('public.cart_items') is not null then
    execute $sql$
      delete from public.cart_items ci
      using public.carts c
      where ci.cart_id = c.id
        and c.customer_id is not null
    $sql$;
  end if;

  if to_regclass('public.carts') is not null then
    execute 'delete from public.carts where customer_id is not null';
  end if;
end $$;

delete from public.admins;
