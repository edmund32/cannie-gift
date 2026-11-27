# Cannie Gift - Product Requirements Document

**Document status:** Updated on 2026-11-27 for the Landing Page & Showcase Pivot
**Product phase:** Brand Landing Page, Product Showcase, and Event Moments (No-DB Static Architecture)
**Primary repository:** `https://github.com/edmund32/cannie-gift.git`

## 1. Product vision

Cannie Gift adalah website *mobile-first* resmi untuk menampilkan identitas brand, koleksi rangkaian bouquet (bunga segar, artificial/satin, snack, dan kreasi buah/karakter), dokumentasi kehadiran Cannie di berbagai *event*, serta memudahkan pengunjung berkonsultasi atau memesan langsung melalui WhatsApp resmi.

Karena keputusan infrastruktur database masih ditunda, fase aktif saat ini **tidak menjalankan transaksi e-commerce (keranjang, checkout, login, maupun pembayaran online)** di antarmuka publik. Seluruh kode e-commerce yang telah dibangun sebelumnya tetap disimpan (*dormant*) di repositori untuk kebutuhan ekspansi masa depan.

## 2. Current goals

1. Menyajikan *Landing Page* Cannie Gift yang cepat, elegan, dan *mobile-first* tanpa ketergantungan koneksi database eksternal.
2. Menampilkan seluruh koleksi produk dari data statis lokal (`src/data/catalogData.ts`) dan aset lokal (`public/bouquet/`).
3. Menyediakan halaman detail produk yang simpel dan jelas (foto, kategori, deskripsi, harga, dan tombol **Tanya via WhatsApp** tanpa opsi wrap/add-on yang rumit).
4. *(Milestone berikutnya)* Menampilkan dokumentasi momen hadirnya Cannie Gift di berbagai *event* (wisuda, bazaar, pop-up booth).

## 3. Users (Active Phase)

### Pengunjung / Calon Pelanggan

- Menjelajahi halaman utama (`/`), koleksi lengkap (`/catalog`), dan detail produk (`/products/[id]`) tanpa login.
- Memfilter koleksi bouquet berdasarkan kategori (*Fresh Flower*, *Artificial & Satin*, *Snack & Gift*, *Fruit & Creative*).
- Menghubungi admin Cannie Gift melalui tombol **Tanya via WhatsApp** dengan pesan otomatis sesuai nama dan harga bouquet yang dilihat.

## 4. Implemented requirements (Active Showcase)

### 4.1 Brand landing page & navigation

- `/` menampilkan **Animated Marquee Hero (`src/components/ui/hero-3.tsx`)** berisi 9 foto dokumentasi asli kehadiran & kelas merangkai bunga Cannie Gift (`public/moment/`) lengkap dengan tombol Jeda/Putar, *Divided Value Ledger*, *Asymmetric Signature Bouquet Showcase*, *Cara Pesan (4 Langkah Timeline)*, serta *Kualitas & Dedikasi (2-Column Split)*.
- Navigasi utama (`AuthNav.tsx`) fokus pada **Beranda**, **Koleksi Bouquet**, dan tombol cepat **Tanya via WhatsApp** (dilengkapi animasi hover `RandomLetterSwap` pada kotak tombol desktop).
- `Footer.tsx` menampilkan identitas brand, kontak WhatsApp (`+62 899-9331-910`), alamat workshop Bogor (Google Maps), serta navigasi cepat (*Beranda*, *Koleksi Bouquet*, *Instagram Kami*, dan *TikTok Kami*).

### 4.2 Static product catalog & simplified product detail

- `/products` melakukan redirect ke `/catalog`.
- `/catalog` menampilkan banner *Our Complete Collection* (`✦ Rangkaian Terbaik untuk Setiap Momen ✦`) dengan filter kategori interaktif dan grid 2 kolom di layar ponsel (`grid-cols-2`).
- `/products/[id]` dirender secara statis (`generateStaticParams`) dengan tampilan simpel: foto produk persegi bersih, kategori, nama produk, harga, deskripsi, poin jaminan kualitas, dan tombol **Tanya via WhatsApp** (tanpa pemilih wrap/add-on atau keranjang belanja).

## 5. Dormant e-commerce modules (Preserved for future phase)

Sesuai kesepakatan produk, modul berikut **tetap disimpan di kode sumber namun disembunyikan dari tampilan publik**:

- Guest cart (`guestCartService.ts`, `/cart`) & legacy Supabase cart (`cartService.ts`).
- Kustomisasi wrap & add-on (`ProductCustomizer.tsx`).
- Guest checkout, order creation, Midtrans Snap sandbox, dan printable invoice (`/checkout`, `/order-success`, `/invoice/[id]`, `/api/payment/*`).
- Portal autentikasi & dashboard admin (`/login`, `/register`, `/orders`, `/admin`, `supabase/*.sql`).

## 6. Next planned milestone (Pending Discussion)

- **Momen Hadirnya Cannie di Event-Event:** Menyepakati bentuk penyajian dokumentasi kehadiran Cannie Gift di berbagai acara (apakah tampil sebagai *section* di Beranda saja, atau dilengkapi halaman galeri khusus `/events`) beserta aset foto kegiatannya.

## 7. Technical constraints & definition of done

1. Pertahankan arsitektur Next.js App Router, TypeScript, dan Tailwind CSS v4.
2. Utamakan kenyamanan tampilan *Mobile-First* (`grid-cols-2` pada katalog di HP, tipografi proporsional, target sentuh ramah jari dengan `active:scale-95` & `touch-manipulation`) tanpa merusak tampilan desktop (`sm:`, `md:`, `lg:`).
3. Jangan menghapus kode e-commerce yang tersimpan tanpa persetujuan eksplisit dari pemilik proyek.
4. Selalu perbarui dokumentasi `.md` (`PROJECT_STATUS.md`, `PRD.md`, `AGENTS.md`, `README.md`) setiap selesai melakukan perubahan fitur/tampilan.
