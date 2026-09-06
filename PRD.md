# Cannie Gift — Product Requirements Document (PRD)

## 1. Project Overview

**Cannie Gift** is a web application for an UMKM that sells artificial and live flower bouquets.

The application is intended to provide:
- A landing page at the root route (`/`) showcasing the brand, signature collections, value propositions, and customer reviews
- A dedicated product catalog (`/catalog`) with category filtering
- Product detail pages (`/products/[id]`)
- A temporary session-based shopping cart with extended lifetime (TTL)
- A frictionless direct checkout/order flow without requiring account registration or login
- Custom bouquet ordering (future phase)
- Customer-friendly browsing and ordering
- A foundation for future admin/CMS functionality

The current implementation is focused on a friction-free customer ordering experience and an admin panel for store management. Customer login/registration is temporarily disabled from the storefront flow.

---

## 2. Goals

### Primary Goals
1. Provide an attractive and welcoming landing page at `/`.
2. Make it easy for customers to browse available bouquets in `/catalog`.
3. Allow customers to quickly add products to a temporary session cart.
4. Allow customers to complete orders through a simple guest checkout without login friction.
5. Keep temporary cart state preserved across visits using an extended session TTL (sliding window).
6. Use Supabase as the backend database for products, categories, orders, and admin authentication.
7. Keep the codebase maintainable and easy for multiple AI coding agents to continue.

### Non-Goals for the Current Phase
- Mandatory customer account registration or login.
- Per-account database cart syncing for customer shopping (replaced by temporary session cart).
- Full inventory/stock tracking.
- A complex enterprise-grade CMS.
- Overengineering payment infrastructure before the basic ordering flow is stable.

---

## 3. Target Users

### Customers
Customers who want to:
- Browse flower products directly without login friction
- View product information and bouquet details
- Purchase ready-made bouquets quickly
- Add items to a temporary session cart that persists across their session
- Provide delivery contact info and place orders seamlessly

### Admin / Owner
The store owner/admin who can:
- Log in to manage products (add, edit, toggle active, delete)
- Upload product images to Supabase Storage
- Manage product categories
- Future: view and process orders, invoice generation, etc.

---

## 4. Core Features

### 4.1 Landing Page & Product Catalog
- **Landing Page (`/`)**: Hero section, service value badges, signature/bestseller bouquet highlights, why choose us, customer testimonials, and quick links to the catalog.
- **Product Catalog (`/catalog`)**: Complete product listing with category filtering pills, responsive grid cards, and quick add-to-cart actions.
- Reroutes: `/products` redirects to `/catalog` while `/products/[id]` serves individual product details.

### 4.2 Product Detail
A product detail page (`/products/[id]`) providing complete information:
- Product name, description, price, image, and category
- Add-to-cart action (instant addition to temporary session cart)
- Direct boutique inquiry link via WhatsApp

### 4.3 Shopping Cart (Temporary Session Cart)
Customers should be able to:
- Add products instantly to the cart without logging in
- Increase/decrease quantity
- Remove products
- View subtotal/total
- Preserve cart contents across browser sessions via an extended TTL (7 days sliding expiration)
- Automatic session cleanup when expired or when checkout completes
- Continue directly to checkout

### 4.4 Custom Bouquet
Customers should be able to configure a bouquet using available options (planned for future phase).

### 4.5 Checkout / Ordering
Streamlined checkout collecting fulfillment essentials without login:
- Recipient/customer name
- Phone / WhatsApp number
- Delivery address
- Optional email and special notes
- Orders saved to Supabase `orders` and `order_items`
- Session cart cleared automatically on successful checkout
- Redirects to `/order-success`

### 4.6 Simulated WhatsApp Invoice & Printable PDF
Upon completing checkout, customer lands on `/order-success`:
- **Simulasi Pengiriman Invoice WhatsApp**: Displays a simulated WhatsApp notification sent to the customer's phone number entered during checkout, with full order details, recipient name, itemized pricing, and direct link to the invoice.
- **Direct WhatsApp Chat Integration**: Action button to open WhatsApp Web / App with pre-filled invoice message.
- **Dedicated Printable Invoice (`/invoice/[id]`)**: Official receipt & invoice with Cannie Gift boutique letterhead, order number, date, customer information, itemized table, total calculation, and "LUNAS (SIMULASI)" badge.
- **PDF Generation**: Native browser-level vector PDF export via print styling (`@media print` and `window.print()`).

### 4.7 Admin Portal & Incoming Orders Management
Accessible at `/admin` for authenticated administrators:
- **Tab Navigasi**: Tab "Pesanan Masuk" (default) dan Tab "Katalog Produk".
- **Ringkasan & Metrik**: Total Pesanan, Perlu Diproses (Pending), Sedang Dirangkai (Processing), dan Nilai Transaksi Aktif.
- **Pencarian & Filter Status**: Pencarian instan (nama pelanggan, no WA, nama bouquet, nomor invoice) dan filter status (Pending, Diproses, Selesai, Batal).
- **Rincian Pesanan**: Identitas lengkap pemesan, no telepon, alamat pengiriman, catatan khusus, dan tabel produk yang dipesan.
- **Kontrol Aksi Cepat**: Dropdown ubah status pesanan secara real-time, tombol 1-klik "Chat WA Pemesan" dengan pesan pembuka otomatis, tombol "Buka Invoice PDF", dan tombol reload data asinkron.

---

## 5. Authentication (Dedicated Admin Portal)

- Customer registration and login are **deactivated** from the customer storefront to maximize checkout conversion and remove barriers.
- The `/login` page is dedicated as a **simplified, minimalist Admin Portal**:
  - Single-card minimalist design with Cannie Gift branding.
  - Email & password form with visibility toggle.
  - Strict administrator role verification (`user.app_metadata?.role === 'admin'`).
  - Unauthorized accounts are automatically signed out with informative error messaging.
- Customer routes and shopping navigation do not display login or register links.

---

## 6. Database

Supabase is the selected backend/database platform.

The project has discussed a relational schema containing entities such as:
- products
- categories
- custom_bouquets
- bouquet_sizes
- wrappers
- cart_items
- and related order/customization entities

Known product fields discussed include:
- id
- category_id
- name
- description
- price
- image_url
- is_active
- created_at
- updated_at

Known custom_bouquet fields discussed include:
- id
- bouquet_size_id
- wrapper_id
- greeting_message
- notes
- created_at
- updated_at

The exact final schema must always be verified against the current Supabase database/code before changing it.

---

## 7. Technical Stack

Current project direction:
- Next.js
- React
- TypeScript
- Tailwind CSS
- Next.js App Router
- `src/` directory
- Supabase

Frontend/state technologies discussed or used:
- Redux Toolkit
- Zustand
- React Context
- react-hook-form
- Axios where API abstraction is needed

The agent must inspect the current `package.json` before assuming a dependency is installed.

---

## 8. Architecture Principles

1. Prefer the existing project architecture.
2. Reuse existing components when appropriate.
3. Avoid creating duplicate components with similar responsibilities.
4. Keep UI components separated from data-access logic where practical.
5. Keep TypeScript types explicit and maintainable.
6. Do not introduce a new library when existing project dependencies can solve the problem.
7. Do not change the database schema merely to make a local code problem disappear.
8. Verify assumptions against the actual source code and Supabase schema.

---

## 9. UX Direction

The website should feel:
- Simple
- Clean
- Friendly
- Suitable for a flower/bouquet business
- Easy to use on mobile and desktop

Visual decisions should support product presentation rather than overwhelm the customer.

---

## 10. Future Features

Potential future work:
- Admin/CMS
- Customer accounts
- Order management
- Payment integration
- Automatic invoice generation
- WhatsApp order/invoice notification
- More advanced custom bouquet configuration
- Improved product/category management

These are not automatically part of the current implementation unless explicitly moved into the active task list.

---

## 11. Definition of Done

A feature is considered complete only when:
1. The requested behavior is implemented.
2. Existing functionality is not unintentionally broken.
3. TypeScript/build/lint issues are resolved where applicable.
4. The implementation is consistent with the existing architecture.
5. `PROJECT_STATUS.md` is updated.
6. The agent reports what changed and what remains.

