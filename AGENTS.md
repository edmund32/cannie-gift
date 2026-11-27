<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Design System & Anti-Slop Routing

- Untuk setiap pekerjaan UI/tampilan, baca `DESIGN.md` sebagai sumber arah identitas visual Cannie Gift (palet warna, tipografi, dan dial `ENERGY 2 / RHYTHM 3 / MOTION 2`), lalu gunakan `antislop` sebagai filter kualitas.

## Current Phase: Landing Page & Brand Showcase (No-DB Mode)

- Fokus aktif website Cannie Gift saat ini adalah **Landing Page, Katalog Produk Statis, dan Momen Kehadiran Cannie di Event** tanpa ketergantungan database eksternal.
- Data katalog produk dan kategori dibaca secara statis dari `src/data/catalogData.ts` menggunakan foto lokal di `public/bouquet/`.
- Halaman detail produk (`/products/[id]`) menyajikan tampilan simpel (foto, kategori, harga, deskripsi) dengan tombol **Tanya via WhatsApp** tanpa pemilih wrap/add-on atau keranjang belanja.
- Seluruh file kode e-commerce terdahulu (`/cart`, `/checkout`, `/admin`, `ProductCustomizer`, Supabase, dan Midtrans) **tetap disimpan utuh (dormant)** di dalam repositori dan disembunyikan dari navigasi publik agar siap diaktifkan kembali di masa depan. Jangan menghapus file-file tersebut tanpa instruksi eksplisit.

## Product and authentication boundaries (Dormant E-Commerce Reference)

Jika di masa depan modul E-commerce kembali diaktifkan:
- Cannie Gift harus mendukung dua jenis pelanggan: guest dan user yang memiliki akun.
- User tidak boleh dipaksa login hanya untuk melihat produk, melihat detail produk, menambahkan produk ke cart, atau memulai checkout.
- Cart guest disimpan di browser, sedangkan cart user yang sudah login disimpan di Supabase dan terhubung ke profil customer.
- Login dan register bersifat opsional. Login memberikan manfaat tambahan seperti menyimpan cart secara permanen dan melihat riwayat pesanan.
- Saat guest login atau register, jangan menghapus cart guest. Cart guest harus digabungkan ke cart user setelah user menyetujui atau setelah aturan merge ditentukan dengan jelas.
- Checkout guest tetap diperbolehkan dengan data minimum: nama, email, nomor telepon, dan alamat pengiriman.
- Jangan mengubah aturan guest/account, struktur data transaksi, atau perilaku merge cart tanpa menjelaskan dampaknya terlebih dahulu.

## Frontend & Layout Priorities (Mobile-First without breaking Desktop)

- Fokus utama tampilan antarmuka (FE) saat ini adalah mengutamakan kenyamanan pengguna smartphone (Mobile-First / HP), karena mayoritas pengguna mengakses lewat ponsel.
- Ukuran font (tipografi) di HP harus proporsional dan tidak boleh terlalu besar (misal: heading utama cukup `text-2xl` atau `text-3xl` di mobile dan baru membesar di breakpoint `sm:`/`md:`/`lg:`).
- Seluruh tombol interaktif dan tombol navigasi ("Kembali", CTA WhatsApp, dll.) harus touch-friendly, memiliki padding dan target sentuh yang pas, serta dilengkapi visual feedback (`active:scale-...` dan `touch-manipulation`).
- Grid katalog di mobile harus 2 kolom (`grid-cols-2`).
- PENTING: Optimasi mobile ini secara ketat TIDAK BOLEH merusak atau mengubah tata letak web di laptop/desktop (`sm:`, `md:`, `lg:`, `xl:` breakpoints harus selalu mempertahankan kenyamanan tampilan desktop).
- Selalu perbarui semua file dokumentasi `.md` (`PROJECT_STATUS.md`, `PRD.md`, `AGENTS.md`, `README.md`) setelah menyelesaikan pekerjaan.
