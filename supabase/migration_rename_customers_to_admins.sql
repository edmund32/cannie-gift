-- Migration: rename tabel customers menjadi admins.
-- Jalankan setelah migration_remove_customer_profiles.sql.
-- Data lama dipertahankan; tabel ini tidak diisi oleh guest checkout.

do $$
begin
  if to_regclass('public.customers') is not null
     and to_regclass('public.admins') is null then
    alter table public.customers rename to admins;
  end if;
end $$;

alter table if exists public.admins enable row level security;

-- Tabel admins hanya dapat dibaca oleh akun admin. Tidak ada registrasi publik.
drop policy if exists "customers_admin_select" on public.admins;
drop policy if exists "admins_select" on public.admins;
create policy "admins_select" on public.admins
  for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "customers_insert_own" on public.admins;
drop policy if exists "customers_insert_guest" on public.admins;
drop policy if exists "admins_insert" on public.admins;

