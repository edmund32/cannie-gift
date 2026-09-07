# Cannie Gift - Product Requirements Document

**Document status:** Reconciled with the implemented repository on 2026-09-07
**Product phase:** Storefront, order operations, payment, and invoice stabilization
**Primary repository:** `https://github.com/edmund32/cannie-gift.git`

## 1. Product vision

Cannie Gift is a mobile-first bouquet and gift shop for browsing curated products, customizing selected bouquet options, completing a low-friction guest checkout, paying through Midtrans sandbox, and giving the store owner a usable order-management dashboard.

The product must serve both guests and optional customer accounts. Login must not be required to browse products, open product details, add products to cart, or begin checkout. Customer accounts are an enhancement for profile and order-history access, not a gate to purchase.

## 2. Current goals

1. Present Cannie Gift products clearly on mobile and desktop.
2. Allow guests to customize standard products with wrapping and optional add-ons.
3. Complete an order with only the information required for delivery and payment.
4. Give the owner reliable order, payment, invoice, and product-management tools.
5. Verify the implementation against the live Supabase and Midtrans environments before expanding scope.

## 3. Users

### Guest customer

- Browses the home page, catalog, and product details.
- Adds products and customizations to a browser cart.
- Checks out without registration.
- Provides name, email when available, phone, address, delivery choice, greeting, notes, and payment method.
- Receives an order-success view, printable invoice, and WhatsApp invoice link.

### Registered customer

- May register and maintain a customer profile.
- May view order history and cancel eligible pending orders.
- Must retain the same ability to browse and purchase without being forced through login.
- Account-cart persistence and guest-cart merge remain a product decision to reconcile with the active localStorage cart implementation.

### Admin/store owner

- Uses role-protected login and `/admin`.
- Manages products, categories, active status, and product images.
- Reviews incoming orders and customer details.
- Updates order status, contacts customers through WhatsApp, and opens printable invoices.

## 4. Implemented requirements

### 4.1 Brand storefront and catalog

- `/` is the branded Cannie Gift landing page.
- `/products` redirects to `/catalog`.
- `/catalog` lists products with category filtering and responsive cards.
- `/products/[id]` displays product details, price, image, description, quality messaging, add-to-cart customization, and WhatsApp inquiry.
- Storefront uses the Cannie Gift boutique visual system: deep teal, gold, cream, mobile-first spacing, touch feedback, and responsive desktop breakpoints.

### 4.2 Standard product customization

Each standard product may include:

- One wrapping option chosen from the predefined wrap palette.
- Optional chocolate add-on.
- Optional mini teddy-bear add-on.
- Quantity selection.
- Greeting/message data captured during checkout.

The selected wrap and add-ons are retained in the browser cart and written as snapshots to order items so later product changes do not rewrite order history.

### 4.3 Cart

- Guest cart is currently implemented with browser `localStorage`.
- Products with different customization combinations are represented as separate cart items.
- Quantity, removal, subtotal, add-on totals, empty state, and checkout navigation are supported.
- Admin users are redirected away from shopping routes.

The repository also contains a Supabase `cartService` with account-cart and merge helpers. The product requirement for account persistence is therefore not considered complete until the active UI path, migration state, and merge rules are made consistent. No schema or guest/account behavior should be changed implicitly.

### 4.4 Checkout and order creation

Checkout is available to guests and supports:

- Customer name.
- Phone number.
- Optional email.
- Delivery address and delivery method.
- Greeting sender, recipient, and message.
- Additional notes.
- Payment method selection.

The application creates a guest customer profile when needed, creates an order and order-item snapshots in Supabase, calculates subtotal plus delivery fee, and clears the browser cart after successful flow completion.

### 4.5 Payment

- Midtrans Snap sandbox is integrated through server routes.
- The checkout creates a Snap token for the order.
- Client callbacks handle success, pending, error, and redirect cases.
- Verification is available through `/api/payment/verify-payment`.
- Midtrans notifications are handled through `/api/payment/webhook`.
- Supabase `confirm_order_payment` updates the order and invoice payment state.

Payment is still sandbox/integration-ready, not production-certified. Credentials, callback URLs, signature/security behavior, and live account configuration must be verified before production use.

### 4.6 Invoice and post-checkout experience

- Invoice data is stored in a browser session snapshot for the immediate customer flow.
- `/order-success` shows order summary, payment state, invoice action, and WhatsApp message action.
- `/invoice/[id]` provides a printable invoice layout suitable for browser PDF export.
- Supabase migration contains invoice creation trigger, invoice numbering, and invoice policies.

### 4.7 Admin operations

The admin dashboard supports:

- Role verification.
- Incoming-order metrics and status summaries.
- Search by customer, phone, bouquet, or invoice-related data.
- Status filters and status updates.
- Order detail, customer address, notes, payment method, and customization display.
- WhatsApp contact action.
- Printable invoice action.
- Product create/edit/activate/deactivate/delete.
- Category management.
- Supabase Storage image upload.

## 5. Authentication and authorization requirements

- Public browsing and guest checkout must stay available.
- Customer registration is optional.
- Admin login requires `app_metadata.role === "admin"`.
- Non-admin users must not access the admin dashboard.
- Admin users must not create shopping orders through the customer UI.
- Supabase RLS must protect customer, order, order-item, product, category, and Storage operations according to the role and guest rules.

## 6. Data requirements

The implemented code references these entities:

- `products`
- `categories`
- `customers`
- `orders`
- `order_items`
- `invoices`
- `carts` / `cart_items` legacy account-cart support
- `custom_bouquets`, `bouquet_sizes`, and `wrappers` planned custom-bouquet domain

Order history must retain product name, unit price, quantity, selected wrap, add-ons, customer snapshot fields, delivery information, payment method, order status, and invoice relationship.

Before applying database changes, the live Supabase schema must be inspected. In particular, `supabase/migrations_new_flow.sql` drops `cart_items` while `src/services/cartService.ts` still references it; this is a documented reconciliation task rather than an automatic schema decision.

## 7. Non-goals for the current phase

- Mandatory customer login before shopping or checkout.
- Production payment launch before Midtrans verification and security checks.
- Full stock/inventory management.
- Advanced custom-bouquet builder before the standard product flow is stable.
- Silent replacement of guest cart, account cart, merge behavior, or transaction schema.

## 8. Active backlog

### P0 - Verify before production

- Run live Supabase migration/RLS/Storage verification.
- Test guest order creation and invoice trigger.
- Test Midtrans sandbox success, pending, failed, verify, and webhook cases.
- Check duplicate checkout submission and payment retry behavior.
- Confirm invoice access and order status transitions.

### P1 - Stabilization and UX

- Improve failure recovery when Supabase or Midtrans is unavailable.
- Validate stale/expired browser invoice snapshots.
- Test all touch targets and responsive layouts on real mobile and desktop sizes.
- Resolve encoding/typography consistency issues in existing copy where found.

### P1 - Cart/account decision

- Decide whether signed-in customers need a persistent Supabase cart.
- If yes, connect the active cart UI to the account cart and define deterministic guest-to-account merge rules.
- If no, remove or formally deprecate unused account-cart paths only after confirming no live data dependency.

### P2 - Custom bouquet

- Confirm database schema for bouquet sizes, wrappers, flowers, add-ons, and custom orders.
- Define pricing, availability, cart representation, and order snapshots.
- Build the custom-bouquet flow after standard order/payment flow is stable.

### P3 - Operations

- Production payment credentials and operational monitoring.
- Inventory and stock tracking.
- Better admin audit history and reporting.

## 9. Technical constraints

- Next.js App Router and TypeScript remain the base architecture.
- Use existing dependencies from `package.json` before introducing new ones.
- Keep data access in services and UI in app/components.
- Follow `AGENTS.md`, including mobile-first behavior and guest/account boundaries.
- Read the relevant local Next.js guide before changing Next.js code.
- Update `PROJECT_STATUS.md` whenever a feature is completed, verified, blocked, or prepared for push.

## 10. Definition of done

A change is complete when:

1. The requested behavior is implemented.
2. Guest/account and transaction boundaries are preserved or explicitly documented.
3. TypeScript, lint, and build checks are run as appropriate.
4. Relevant live integration risks are recorded.
5. `PROJECT_STATUS.md` is updated.
6. Before a requested GitHub push, documentation is updated first, the commit and remote state are verified, and the push result is confirmed.
