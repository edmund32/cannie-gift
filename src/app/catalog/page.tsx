import Link from "next/link";
import Footer from "@/components/layout/Footer";
import ProductCatalog from "@/components/products/ProductCatalog";
import { getStaticCategories, getStaticProducts } from "@/data/catalogData";

export const metadata = {
  title: "Our Complete Collection | Cannie Gift",
  description:
    "Jelajahi seluruh koleksi bouquet bunga segar, artificial, dan snack pilihan terbaik dari Cannie Gift.",
};

export default function CatalogPage() {
  const products = getStaticProducts();
  const categories = getStaticCategories();

  return (
    <>
      <main className="min-h-screen bg-[#fffaf0] pb-24">
        {/* Header Banner */}
        <section className="relative isolate overflow-hidden border-b border-[#003f52]/12 bg-gradient-to-b from-white via-[#fffaf0] to-[#fffaf0] px-4 pt-5 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-8">
          {/* Background Typography Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 flex -translate-y-1/2 justify-center overflow-hidden opacity-[0.035] select-none"
          >
            <span className="text-[72px] font-black uppercase tracking-[0.25em] text-[#003f52] sm:text-[140px] lg:text-[180px]">
              BOUQUET
            </span>
          </div>

          <div className="relative mx-auto max-w-7xl">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex items-center gap-1.5 text-xs text-gray-600 sm:mb-5"
            >
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-[#003f52] -ml-2"
              >
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <span className="px-1 font-semibold text-[#003f52]">
                Koleksi Bouquet
              </span>
            </nav>

            <div className="text-center">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#003f52] sm:text-4xl lg:text-5xl">
                Our Complete{" "}
                <span className="bg-gradient-to-r from-[#7a5f0b] via-[#b8921e] to-[#7a5f0b] bg-clip-text text-transparent">
                  Collection
                </span>
              </h1>

              <p className="mt-2 text-sm font-bold text-[#7a5f0b] sm:text-base">
                Rangkaian Terbaik untuk Setiap Momen
              </p>

              <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-gray-700 sm:text-base">
                Temukan seluruh rangkaian bouquet bunga segar, artificial,
                snack, dan kreasi buah pilihan dari Cannie Gift yang dirangkai
                dengan ketelitian untuk setiap momen istimewamu.
              </p>
            </div>
          </div>
        </section>

        {/* Main Catalog Content */}
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <ProductCatalog products={products} categories={categories} />
        </section>
      </main>
      <Footer />
    </>
  );
}
