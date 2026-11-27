# Cannie Gift — Landing Page & Bouquet Showcase

Website resmi **Cannie Gift** (*Florist & Gift Boutique — Since 2020*) yang menampilkan koleksi rangkaian bouquet bunga segar, artificial, snack, serta kreasi hadiah spesial untuk setiap momen berharga.

## Arsitektur Saat Ini (Fase Landing Page & Showcase)

Saat ini aplikasi berfokus penuh sebagai **Landing Page & Katalog Showcase** tanpa ketergantungan database eksternal:

- **Framework:** Next.js 16.3.1 (App Router) + React 19
- **Bahasa:** TypeScript
- **Styling & Animasi:** Tailwind CSS v4, `motion` (Motion for React), dan `lucide-react`
- **Sumber Data Katalog:** Statis lokal di `src/data/catalogData.ts` dengan aset foto produk di `public/bouquet/`
- **Alur Pemesanan Pelanggan:** *Direct WhatsApp Inquiry* (pengunjung melihat detail produk & harga, lalu terhubung langsung ke WhatsApp resmi Cannie Gift)
- **Kode E-commerce Terdahulu (Dormant):** Modul `/cart`, `/checkout`, `/admin`, Supabase, dan Midtrans tetap disimpan di dalam repositori (disembunyikan dari navigasi publik) agar siap diaktifkan kembali di fase pengembangan berikutnya.

## Menjalankan Proyek Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat tampilan website.

## Struktur Utama

- `DESIGN.md` — Dokumen arah desain resmi Cannie Gift (palet warna, tipografi, alasan keputusan visual, dan dial *liveliness*)
- `src/app/page.tsx` — Halaman utama (*Animated Marquee Hero*, *Value Bar*, *Signature Bouquet*, *Cara Pesan*, *Kualitas & Dedikasi*)
- `src/components/ui/hero-3.tsx` — Komponen Hero dengan animasi marquee foto momen Cannie Gift
- `src/app/catalog/page.tsx` — Halaman koleksi lengkap (*Our Complete Collection*) dengan filter kategori
- `src/app/products/[id]/page.tsx` — Halaman detail produk simpel (foto, deskripsi, harga, dan tombol *Tanya via WhatsApp*)
- `src/data/catalogData.ts` — Data statis produk, kategori, dan helper tautan WhatsApp resmi
- `public/bouquet/` — Aset foto koleksi bouquet Cannie Gift
- `public/moment/` — Aset foto dokumentasi asli momen workshop & event Cannie Gift pada Hero Section
