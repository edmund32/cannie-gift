# Cannie Gift - Project Status

> Dokumen handoff utama. Status ini diperbarui berdasarkan source code, migration SQL, dan riwayat Git repository pada 2026-09-07.

## Current Project

**Name:** Cannie Gift
**Type:** Flower bouquet catalog, ordering, payment, invoice, and admin dashboard
**Framework:** Next.js 16.3.1 (App Router)
**Language:** TypeScript
**Styling:** Tailwind CSS 4
**Backend/Database:** Supabase
**Payment:** Midtrans Snap sandbox (QRIS / redirect flow)
**Repository:** `https://github.com/edmund32/cannie-gift.git`
**Branch:** `main`

## Overall Status

**Phase:** Active development - stabilization, live-environment verification, and UI/UX polish.

The main storefront, guest checkout, product customization, Midtrans payment flow, invoice experience, and admin order/product dashboard are implemented. The next work should prioritize verification against the real Supabase/Midtrans configuration and fixing remaining edge cases before adding a larger custom-bouquet system.

## Implemented

### Storefront and navigation

- [x] Root route `/` renders the branded Cannie Gift landing page.
- [x] `/products` redirects to `/catalog`.
- [x] `/catalog` provides the complete product catalog and category filtering.
- [x] `/products/[id]` provides product details, image, price, description, quality information, and WhatsApp inquiry.
- [x] Responsive mobile-first layout with 2-column catalog grid on mobile and preserved desktop breakpoints.
- [x] Shared boutique navigation and footer with official store contact information.
- [x] Animated hover text interaction (`RandomLetterSwap`) integrated into desktop navigation links ("Beranda", "Katalog Bouquet"), triggered directly when cursor touches the link box/container via `isHovered` prop.
- [x] Homepage hero streamlined by removing the "Flowers From the Heart" badge.
- [x] Catalog header updated: transformed "Our Complete Collection" section into an elegant boutique banner paired with the tagline badge `✦ Rangkaian Terbaik untuk Setiap Momen ✦`, subtle typographic watermark ("BOUQUET"), halo glow gradients, and 3 aesthetic value badges (`Fresh & Artificial Flowers`, `Free Kartu Ucapan Custom`, `Same-Day Delivery Ready`).
- [x] Homepage redesigned: refined hero (gradient headline, gold frame), lucide-react icon value bar, richer signature product cards, "Cara Pesan" 4-step section (padding adjusted to `py-8 sm:py-10` to perfectly balance header space with the bottom), icon-based "Mengapa Memilih" cards, and polished testimonial. The "Butuh Rangkaian Bouquet Kustom?" CTA section was removed. `lucide-react` added as a dependency.
- [x] Design consistency pass: catalog header (gold gradient headline + blobs), `ProductCard` (hover arrow, refined borders), product detail info cards (lucide icons), cart empty state, empty-catalog state, and login background now follow the new homepage style. Emojis replaced by `lucide-react` icons.
- [x] Admin accounts are prevented from shopping and are directed to the admin area.

### Cart and product customization

- [x] Guest cart is stored in browser `localStorage` through `guestCartService`.
- [x] Add, remove, and quantity update actions are implemented.
- [x] Product-level wrap selection is implemented.
- [x] Optional add-ons are implemented: chocolate and mini teddy bear.
- [x] Cart totals include add-on prices and quantities.
- [x] Toast feedback is used for cart actions.
- [x] `cartService.ts` still contains Supabase cart and merge helpers, but the active cart page currently reads from the guest/localStorage cart. This boundary must be verified before changing cart persistence or deleting legacy code.

### Checkout and orders

- [x] Guest checkout remains available without login.
- [x] Checkout collects name, phone, optional email, shipping address, delivery method, greeting data, notes, and payment method.
- [x] Guest customer profiles are created in Supabase.
- [x] Orders and order items are created in Supabase with product/customization snapshots.
- [x] Cart is cleared after the order flow completes.
- [x] Order status supports pending, processing, completed, and cancelled states.
- [x] Account order history and pending-order cancellation are implemented.
- [x] `/order-success` displays the completed-order summary and payment state.

### Payment and invoice

- [x] Midtrans Snap sandbox token route: `/api/payment/create-snap-token`.
- [x] Payment verification route: `/api/payment/verify-payment`.
- [x] Midtrans webhook route: `/api/payment/webhook`.
- [x] Payment confirmation updates order and invoice status through `confirm_order_payment` RPC.
- [x] Invoice snapshot is stored in browser session storage for the post-checkout flow.
- [x] `/invoice/[id]` displays a printable invoice.
- [x] Browser print/PDF flow and WhatsApp invoice message link are implemented.
- [x] Invoice records and automatic invoice-number trigger are included in `supabase/migrations_new_flow.sql`.

### Authentication and roles

- [x] Supabase Auth login and registration screens exist.
- [x] Customer registration creates a customer profile.
- [x] Guest shopping and guest checkout do not require login.
- [x] `/login` and `/admin` enforce the administrator role for the admin portal.
- [x] Account order history is protected by the signed-in customer profile.
- [ ] Account-cart persistence and guest-to-account cart merge are present as service helpers but are not the active cart UI path; this must be reconciled explicitly before claiming the account-cart requirement complete.

### Admin portal

- [x] Admin role verification.
- [x] Incoming orders dashboard with metrics, search, and status filters.
- [x] Order detail display including customer, address, notes, payment, items, and customizations.
- [x] Order status update with direct Supabase update and RPC fallback.
- [x] WhatsApp customer contact action.
- [x] Printable invoice action.
- [x] Product create, edit, activate/deactivate, and delete operations.
- [x] Category management.
- [x] Product image upload through Supabase Storage.
- [x] Admin cart is cleared and shopping controls are hidden for admin accounts.

## Database and security state

The source references `products`, `categories`, `customers`, `orders`, `order_items`, `invoices`, `carts`, `cart_items`, `custom_bouquets`, `bouquet_sizes`, and `wrappers`.

The latest migration adds order customer snapshots, payment fields, greeting fields, order-item wrap/add-on snapshots, admin order policies, payment confirmation RPC, invoice RLS policies, and an invoice creation trigger. It also contains `drop table if exists public.cart_items cascade`; this must be reconciled with the still-present `cartService.ts` before applying it to production.

`supabase/rls-policies.sql` contains policies and admin RPC support for products, categories, customers, orders, order items, carts, and Storage. Applying SQL scripts and confirming the live schema are deployment tasks, not verified by local TypeScript checks.

## Verification

- [x] TypeScript check: `node_modules/.bin/tsc.cmd --noEmit` passes.
- [x] Targeted ESLint check for `src/app/page.tsx` passes.
- [x] The latest committed history includes the Midtrans and invoice implementation.
- [ ] Full live Supabase query/RLS/Storage verification.
- [ ] End-to-end guest checkout against the live database.
- [ ] End-to-end Midtrans sandbox payment, verification, and webhook callback.
- [ ] End-to-end account registration, order history, and cart behavior.
- [ ] Full production build in an environment that can fetch `next/font/google` (the local restricted environment cannot reach Google Fonts).

## Git and push handoff

Current repository state at the time of this update:

- **HEAD:** `1e1825a` - `feat: sync qris payment status, admin payment controls, fix order query without customer relation, and update handoff docs`
- **Remote:** `origin` -> `https://github.com/edmund32/cannie-gift.git`
- **Branch:** `main`
- **Relationship:** local `main` will be pushed to `origin/main`.

Recent implementation milestones:

1. `1e1825a` - feat: sync qris payment status, admin payment controls, fix order query without customer relation, and update handoff docs
2. `a5b6370` - feat: dedicated admin florist invoice slip and sync official invoice number across pages
3. `d9813f4` - custom invoice: Custom invoice number format and initial admin export.
4. `c0a9140` - Midtrans integration and invoice completion.
5. `4ee8656` - Midtrans Snap sandbox routes and checkout integration.
6. `d9d9a2d` - Guest checkout and product customization improvements.

### Recent Update (2026-10-14)
- **Integrasi Komponen Animasi Navbar (`RandomLetterSwap`):**
  - Menginstal dependensi resmi `motion` (Motion for React v14) untuk mendukung animasi spring physics yang halus dan ringan.
  - Menambahkan komponen micro-interaction [`src/components/ui/random-letter-swap.tsx`](file:///c:/Users/ADM-DO/Documents/Edmund/cannie-gift/src/components/ui/random-letter-swap.tsx) dan [`src/components/ui/m-random-letter-swap-1.tsx`](file:///c:/Users/ADM-DO/Documents/Edmund/cannie-gift/src/components/ui/m-random-letter-swap-1.tsx) sesuai struktur shadcn (`/components/ui`).
  - Menerapkan efek acak huruf vertikal pada tautan navigasi utama ("Beranda" dan "Katalog Bouquet") di [`src/components/auth/AuthNav.tsx`](file:///c:/Users/ADM-DO/Documents/Edmund/cannie-gift/src/components/auth/AuthNav.tsx). Saat kursor melayang (*hover*), huruf berganti dengan efek spring elegan tanpa merusak rute dan kenyamanan akses mobile.
  - Verifikasi build `npm run build` Next.js 16.3.1 dan `tsc --noEmit` berhasil (exit code 0).

### Recent Update (2026-09-07)
- **Sinkronisasi Otomatis `payment_status` Supabase (QRIS / Midtrans):**
  - Webhook (`/api/payment/webhook`) & verifikasi pembayaran (`/api/payment/verify-payment`) kini memanggil fungsi RPC `confirm_order_payment` dan `update_order_payment_status` (security definer) sehingga saat pembayaran QRIS settlement/capture terdeteksi, kolom `payment_status` di tabel `orders` otomatis terupdate menjadi `'paid'` dan status invoice menjadi `'paid'`.
  - Disediakan file migrasi satu langkah: `supabase/migration_sync_payment_status.sql` untuk dijalankan di Supabase SQL Editor. Script ini memperbarui RPC `confirm_order_payment`, menambahkan RPC `update_order_payment_status`, dan mengupdate pesanan yang sudah berstatus lunas sebelumnya.
- **Admin Dashboard Payment Status Badge & Dropdown (`src/app/admin/page.tsx`):**
  - Pada kartu setiap pesanan di Admin Dashboard, kini terdapat badge status pembayaran (`Lunas` / `Belum Bayar` / `Gagal`).
  - Ditambahkan kontrol dropdown untuk memperbarui `payment_status` secara mandiri oleh Admin melalui `updatePaymentStatus(orderId, paymentStatus)`.
  - Ketika Admin mengubah status pesanan menjadi `Diproses` atau `Selesai`, status pembayaran otomatis disinkronkan ke `paid`.
- **Dedicated Admin Invoice & Florist Work Order (`/admin/invoice/[id]`):**
  - Khusus untuk operasional internal toko dan tim perangkai bunga (florist).
  - Menampilkan nomor invoice resmi (`INV/CG/YY/MM/NNNN`), status order, status bayar (Lunas/Pending) dengan sinkronisasi kolom `payment_status`.
  - Snapshot lengkap pemesan, alamat, dan pilihan kurir.
  - Detail kartu ucapan (Dari, Untuk, Pesan) dengan 1-click "Salin Pesan".
  - Tabel rincian bouquet, wrap, dan add-on.
  - Lembar checklist produksi florist & tanda tangan verifikasi siap cetak format A4.
- **Sinkronisasi Nomor Invoice Resmi di Seluruh Halaman:**
  - `admin/page.tsx`: badge card order, pencarian, link WA, modal cancel, dan export CSV/XLSX membaca invoice resmi dari Supabase (`order.invoices.invoice_number`).
  - `invoice/[id]/page.tsx`: fetch langsung dari database Supabase jika snapshot session tidak tersedia, menampilkan alamat toko Bogor dan status pembayaran real-time.
  - `order-success/page.tsx`: menampilkan nomor invoice resmi dan pesan WhatsApp yang sinkron.
- **Perbaikan Query Pesanan (`orderService.ts`):**
  - Menghapus relasi join `customers (id, name, phone, email, address)` dari `getOrderById` dan `getAdminOrders` karena tabel `customers` telah di-rename menjadi `admins` dan foreign key constraint telah dilepas pada arsitektur guest checkout.
  - Data nama, nomor WhatsApp, email, dan alamat kini dibaca langsung dari snapshot kolom `orders` (`customer_name`, `customer_phone`, `customer_email`, `delivery_address`), mencegah error PostgREST `Could not find a relationship between 'orders' and 'customers'`.
  - Melengkapi log error `getOrderById` agar mencetak `error.message`, `details`, dan `hint` bila terjadi kendala query.
- **Perbaikan RLS:**
  - Menambahkan policy `orders_select_guest`, `order_items_select_guest`, dan `order_items_admin_select` di `supabase/migrations_new_flow.sql` agar pembeli guest dan admin dapat melihat detail order dan order items secara lengkap.
- **Verifikasi Build:**
  - TypeScript `tsc --noEmit` lolos 100% (0 errors).
  - `npm run build` Next.js 16.3.1 berhasil (exit code 0).

**Operational rule:** whenever the user requests a GitHub push, update this file first with the final scope, verification result, commit hash, branch/remote state, and any known blockers. Then commit the documentation together with the requested changes before pushing. Do not claim a push succeeded without verifying the remote result.

## Priorities

### Priority 1 - Live integration verification

- Confirm the Supabase schema matches both `guestCartService` and `cartService` usage.
- Apply and verify the required RLS, RPC, trigger, and Storage policies.
- Test guest order creation, invoice creation, and order-success access.
- Test Midtrans sandbox success, pending, failure, verification, and webhook paths.

### Priority 2 - Stabilize existing UX

- Fix remaining edge cases in checkout loading, duplicate submission, payment retry, and stale session snapshots.
- Improve error recovery when Supabase or Midtrans is unavailable.
- Verify all mobile touch targets and desktop layouts across catalog, detail, cart, checkout, invoice, orders, and admin.

### Priority 3 - Reconcile customer account cart behavior

- Decide whether the product requirement is browser-only guest cart plus optional account persistence, or browser-only cart for all customers.
- If account persistence remains required, finish the active UI/service integration and define deterministic merge behavior before changing schema.
- Document the impact before modifying guest/account boundaries or transaction data.

### Priority 4 - Custom bouquet phase

- Confirm live schema for sizes, wrappers, flowers, add-ons, and custom bouquets.
- Build a dedicated custom-bouquet UI and pricing model only after the standard product/payment flow is stable.

## Architecture rules

- Keep data access in `src/services` and UI in `src/app`/`src/components`.
- Reuse the existing guest/account boundaries.
- Do not require login for browsing, detail pages, cart, or guest checkout.
- Do not change transaction schema, payment state, or cart merge behavior without documenting the impact first.
- Read the relevant Next.js guide in `node_modules/next/dist/docs/` before changing Next.js code.
- Update this file before finishing a requested feature and before any requested GitHub push.
