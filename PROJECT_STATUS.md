# Cannie Gift - Project Status

> Dokumen handoff utama. Status ini diperbarui pada 2026-11-27 mengikuti perombakan arah proyek menjadi **Landing Page & Brand/Product Showcase (Tanpa Database)**.

## Current Project

**Name:** Cannie Gift
**Type:** Florist & Gift Boutique Landing Page, Product Showcase, and Event Moments
**Framework:** Next.js 16.3.1 (App Router)
**Language:** TypeScript
**Styling:** Tailwind CSS 4 + Motion (`motion/react`) + `lucide-react`
**Data Source (Active):** Static local data (`src/data/catalogData.ts`, `public/bouquet/`, & `public/moment/`)
**Dormant Stack (Preserved in Repo):** Supabase & Midtrans Snap (disembunyikan dari navigasi publik untuk ekspansi masa depan)
**Repository:** `https://github.com/edmund32/cannie-gift.git`
**Branch:** `main`

## Overall Status

**Phase:** Active development — Landing Page & Product Showcase stabilization, preparing for **Cannie Event Moments** showcase.

Fokus proyek saat ini telah dialihkan dari *e-commerce* berbasis database menjadi **Landing Page & Katalog Showcase mandiri tanpa database**, sehingga website dapat diakses cepat dan bebas kendala koneksi/limit database. Seluruh kode *e-commerce* terdahulu (`cart`, `checkout`, `admin`, `Midtrans`, `Supabase`) tetap diamankan di dalam repositori namun tidak ditampilkan pada navigasi pengunjung.

## Active Showcase Features (Implemented)

### 1. Static Data Layer (Zero-DB Dependency)
- [x] `src/data/catalogData.ts` menyimpan 4 kategori utama (*Fresh Flower*, *Artificial & Satin*, *Snack & Gift*, *Fruit & Creative*) dan 10 produk bouquet lengkap dengan deskripsi akurat, harga, serta path foto lokal di `public/bouquet/`.
- [x] Helper `buildWhatsAppUrl()` terpusat ke nomor WhatsApp resmi Cannie Gift (`+62 899-9331-910`).
- [x] `productService.ts` dan `categoryService.ts` membaca data publik dari `catalogData.ts`, sementara `src/lib/supabase.ts` diberi fallback aman agar proses build statis tidak pernah gagal meski variabel environment DB kosong.

### 2. Navigation, Footer & Landing Page (`/`)
- [x] `AuthNav.tsx` disederhanakan khusus *showcase*: menampilkan logo **Cannie Gift**, menu desktop **Beranda** & **Koleksi Bouquet** dengan efek hover `RandomLetterSwap` saat menyentuh kotak tombol, pintasan mobile **Koleksi**, serta tombol CTA **Tanya via WhatsApp** (tanpa ikon Keranjang maupun Login).
- [x] `Footer.tsx` dibersihkan dari tautan *Keranjang Belanja*, *Login Akun*, dan tombol sosial duplikat di kolom brand; kolom Navigasi menampilkan *Beranda*, *Koleksi Bouquet*, *Instagram Kami*, dan *TikTok Kami*.
- [x] Homepage (`src/app/page.tsx`) dirender secara statis (SSG) menampilkan **Hero Marquee Animasi (`src/components/ui/hero-3.tsx` / `AnimatedMarqueeHero`)** berisi 9 foto dokumentasi asli momen & workshop Cannie Gift dari `public/moment/` dalam bingkai seragam *portrait* `3:4` tajam (`quality={90}`, *high-DPI sizes*, dan titik fokus `objectPosition`), tombol **Jeda/Putar Galeri**, dukungan `prefers-reduced-motion`, *Divided Value Ledger*, *Asymmetric Signature Showcase*, *Cara Pesan (4 Langkah Timeline)* (`py-8 sm:py-10`), dan *Kualitas & Dedikasi (2-Column Split)*.
- [x] Utilitas `cn` ditambahkan di `src/lib/utils.ts` serta state antarmuka lengkap (`loading.tsx`, `error.tsx`, `not-found.tsx`).
- [x] Dokumen arah desain resmi `DESIGN.md` telah dibuat (`ENERGY 2 / RHYTHM 3 / MOTION 2`), dan seluruh 14 temuan audit `antislop` (`anti-slop/audit-001-2026-11-27.md`) telah selesai diperbaiki serta dilaporkan di `anti-slop/audit-001-2026-11-27-followup.md`.

### 3. Catalog (`/catalog`) & Simplified Product Detail (`/products/[id]`)
- [x] `/catalog` menampilkan banner *Our Complete Collection* (`✦ Rangkaian Terbaik untuk Setiap Momen ✦`), watermark `BOUQUET`, filter kategori interaktif, dan grid produk 2 kolom di HP (`grid-cols-2`).
- [x] `ProductCard.tsx` menggunakan rasio foto persegi (`aspect-square object-cover`) yang bersih dan tombol **Lihat Detail**.
- [x] `/products/[id]` dirender statis (`generateStaticParams`) dengan tampilan simpel sesuai arahan terbaru: foto produk, kategori, harga bouquet, deskripsi rangkaian, poin jaminan kualitas, rekomendasi produk terkait, `Footer`, dan tombol utama **Tanya via WhatsApp** (tanpa opsi wrap/add-on atau tombol keranjang).

## Dormant E-commerce Modules (Disimpan untuk Nanti)

Modul berikut tetap tersimpan utuh di kode sumber namun tidak diakses dari alur publik:
- `src/components/products/ProductCustomizer.tsx` & `AddToCartButton.tsx`
- `src/app/cart/`, `src/app/checkout/`, `src/app/order-success/`, `src/app/invoice/[id]/`
- `src/app/login/`, `src/app/register/`, `src/app/orders/`, `src/app/admin/`
- `src/app/api/payment/*`, `src/services/orderService.ts`, `src/services/guestCartService.ts`, `src/services/cartService.ts`, dan `supabase/*.sql`

## Deployment Fix (2026-11-27)

- Vercel production deploy (commit `2c9910d`) gagal dengan `Command "npm install" exited with 1`. Log Vercel mengonfirmasi penyebabnya: `onnxruntime-node@1.17.3` (`node ./script/install`, ditarik oleh devDependency `@imgly/background-removal-node` yang tidak dipakai di kode) gagal mengunduh `onnxruntime-linux-x64-gpu-1.17.3.tgz` (`404 Not Found`) di environment Linux x64. Paket tersebut beserta entri `allowScripts` terkait sudah dihapus dari `package.json` dan `package-lock.json` secara lokal (`0` referensi tersisa di lockfile, `npm ci --dry-run` dan `tsc --noEmit` lolos), dan siap di-commit serta di-push ke `main` untuk memicu redeploy Vercel.

## Next Steps / Pending Reminder

1. **Ingatkan & Diskusikan Bagian "Momen Hadirnya Cannie di Event-Event":**
   - Menentukan konsep tampilan dokumentasi kehadiran Cannie di berbagai acara/wisuda/bazaar (apakah cukup *section* khusus di Beranda, atau ditambah halaman galeri `/events` tersendiri).
   - Menyiapkan foto-foto dokumentasi event di `public/events/` beserta cerita/caption tiap acara.
2. **Polesan Visual Tambahan:** Menyesuaikan detail kartu, warna, atau copywriting Landing Page sesuai masukan pengguna berikutnya.

## Verification

- [x] TypeScript check (`npx tsc --noEmit`) lulus tanpa error.
- [x] Seluruh halaman showcase utama (`/`, `/catalog`, `/products/[id]`) berjalan murni dari data statis tanpa koneksi Supabase.
- **Operational rule:** Setiap selesai pekerjaan fitur/UI, perbarui seluruh file `.md` terkait. Sebelum melakukan `git push` atas permintaan pengguna, perbarui status commit dan verifikasi hasil push ke remote.
