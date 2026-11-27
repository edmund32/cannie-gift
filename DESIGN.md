# Cannie Gift - Design Direction (DESIGN.md)

## Design Read

Reading this as: artisan florist and event bouquet showcase for gift-givers in Bogor, in a warm editorial botanical style, dial `ENERGY 2 / RHYTHM 3 / MOTION 2`.

## Dials

- **ENERGY: 2 (Balanced)** - Warm, welcoming boutique presence anchored by tactile floral photography and deep botanical contrast without loud agency gimmicks.
- **RHYTHM: 3 (Varied)** - Each section shifts structure intentionally: centered display hero with tilted print strip, divided horizontal ledger, asymmetric flagship showcase, dark numbered timeline band, and two-column editorial craft split.
- **MOTION: 2 (Controlled Transitions)** - Subtle entrance transitions, spring letter-swap on desktop navigation hover, and a continuous Polaroid moment strip equipped with an explicit Pause/Play control and automatic `prefers-reduced-motion: reduce` stop.

## Color System (2 Core + 1 Accent + Neutral Base)

- **Warm Ivory Base (`#fffaf0` & `#ffffff`):** Chosen to evoke unbleached floral wrapping paper so bouquet photography feels warm and natural rather than clinical.
- **Deep Botanical Teal (`#003f52` & `#002f3e`):** Drawn directly from Cannie Gift's official emblem to anchor headings, primary action buttons, navigation, and the ordering timeline band (`> 11:1` contrast against white/ivory).
- **Antique Brass Gold Accent (`#7a5f0b` on light surfaces, `#d4af37` on dark teal surfaces):** Reserved sparingly for key focal accents (headline highlight, active navigation marker, and step numerals); `#7a5f0b` ensures `5.4:1` WCAG AA contrast on ivory/white while `#d4af37` achieves `6.9:1` contrast on `#003f52`.
- **Neutral Slate Copy (`#374151` & `#4b5563`):** Used for body copy and metadata labels on light surfaces (`>= 6.8:1` contrast).

## Fixed Theme Rationale

- **Daylight Boutique Fixed Theme:** Cannie Gift intentionally ships a warm daylight theme (and the brand owner explicitly locked the color palette) because customers evaluate real flower petal hues and wrapping paper colors (blush pink, mint pastel, coral, celestial blue) that distort on dark backgrounds.

## Typography

- **Primary Typeface (`Plus Jakarta Sans`):** Selected for its warm humanist geometry and clean Indonesian legibility across boutique product names, descriptions, and price tags.
- **Scale & Hierarchy:** Fluid mobile-first scale (`text-3xl` to `lg:text-6xl` for `h1`, `text-2xl` to `lg:text-4xl` for `h2`, `text-base` to `text-lg` for `h3`) with strict sequential heading levels (`h1` -> `h2` -> `h3`) and zero skipped levels.

## Identity Motif & Radius Scale

- **Identity Motif:** Tilted print frames (`-2deg` / `3deg`) in the Moments strip paired with quiet botanical hairline dividers (`border-[#003f52]/12`) and crisp white card mats (`p-3` / `p-5`) reminiscent of printed greeting cards tucked into a bouquet.
- **Border Radius Hierarchy:**
  - `rounded-xl` (12px): Action buttons and navigation links.
  - `rounded-2xl` / `rounded-3xl` (16px-24px): Photo frames and showcase containers.
  - `rounded-full`: Used exclusively on interactive category filter chips in `/catalog` to distinguish filter toggles from navigation buttons.

## One-Line Decisions Log

- **Color:** Warm ivory (`#fffaf0`), deep botanical teal (`#003f52`), and antique gold (`#7a5f0b` / `#d4af37`) preserve Cannie Gift's established emblem palette while meeting WCAG AA contrast.
- **Layout:** Asymmetric showcase splits and varied section structures (`RHYTHM 3`) prevent template monotony and spotlight flagship bouquets first.
- **Typography:** `Plus Jakarta Sans` gives warm readability for Indonesian gift copy and tabular Rupiah pricing without generic terminal styling.
- **Spacing:** Compact mobile registers (`py-10` to `py-12`) expand on desktop (`sm:py-16` to `sm:py-20`), while the dark ordering band uses tight symmetric `py-8 sm:py-10` padding per owner direction.
- **Cards:** Cards are used only where distinct bouquet items compare side by side; value highlights, ordering steps, and craft pillars use divided ledgers, timelines, and editorial lists instead.
- **Icons:** Only literal, content-specific icons are used (`Flower2` for floral material, `Truck` for courier delivery, `Scissors` for manual floristry, `Gift`/`Mail` for greeting cards, `ShieldCheck` for protective packaging, `MessageCircle` for WhatsApp chat, `ArrowRight` solely on the primary catalog transition link, and `ArrowLeft` solely on back navigation).
- **Motion:** Hero print marquee showcases 9 real Cannie Gift workshop and event photos (`public/moment/`) in uniform `3:4` portrait Polaroid frames (`quality={90}`, high-DPI `sizes`, and custom focal `objectPosition`) with a dedicated Pause/Play button and `prefers-reduced-motion` support.
