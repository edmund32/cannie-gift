import { connection } from "next/server";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import ProductCatalog from "@/components/products/ProductCatalog";
import { getCategories } from "@/services/categoryService";
import { getProducts } from "@/services/productService";
import { Sparkles, Flower2, Gift, Truck } from "lucide-react";

export const metadata = {
  title: "Katalog Lengkap Bouquet | Cannie Gift",
  description:
    "Jelajahi seluruh koleksi bouquet bunga segar, artificial, dan snack pilihan terbaik dari Cannie Gift.",
};

export default async function CatalogPage() {
  await connection();

  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <>
      <main className="min-h-screen bg-[#fffaf0] pb-24">
        {/* Header Banner */}
        <section className="relative isolate overflow-hidden border-b border-[#d4af37]/20 bg-gradient-to-b from-white via-[#fffaf0] to-[#fffaf0] px-4 pt-6 pb-10 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8">
          {/* Subtle Halo Decorative Blobs */}
          <div className="pointer-events-none absolute -left-20 -top-10 -z-10 h-72 w-72 rounded-full bg-[#d4af37]/15 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#003f52]/10 blur-3xl" />

          {/* Background Typography Watermark */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 -z-10 flex justify-center overflow-hidden opacity-[0.035] select-none">
            <span className="text-[75px] font-black uppercase tracking-[0.25em] text-[#003f52] sm:text-[140px] lg:text-[180px]">
              BOUQUET
            </span>
          </div>

          <div className="relative mx-auto max-w-7xl">
            {/* Breadcrumb */}
            <nav className="mb-4 sm:mb-6 flex items-center gap-2 text-xs text-gray-500">
              <Link href="/" className="transition hover:text-[#003f52]">
                Beranda
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#003f52]">Katalog Bouquet</span>
            </nav>

            <div className="text-center">
              {/* Boutique Tag */}
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9b7b12] shadow-xs backdrop-blur-xs sm:px-4 sm:py-1.5 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
                <span>Rangkaian Terbaik untuk Setiap Momen</span>
              </div>

              <h1 className="mt-3.5 sm:mt-4 text-3xl font-extrabold tracking-tight text-[#003f52] sm:text-4xl lg:text-5xl">
                Our Complete{" "}
                <span className="bg-gradient-to-r from-[#9b7b12] via-[#d4af37] to-[#9b7b12] bg-clip-text text-transparent">
                  Collection
                </span>
              </h1>

              <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-relaxed text-gray-600 sm:mt-3 sm:text-base">
                Temukan seluruh rangkaian bouquet bunga segar, artificial, snack, dan hampers pilihan terbaik dari Cannie Gift yang dirangkai dengan cinta untuk setiap momen istimewamu.
              </p>
            </div>
          </div>
        </section>

        {/* Main Catalog Content */}
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <ProductCatalog products={products} categories={categories} />
        </section>
      </main>
      <Footer />
    </>
  );
}

