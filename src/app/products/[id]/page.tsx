import Image from "next/image";
import Link from "next/link";
import { Flower2, Truck, Mail } from "lucide-react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getProductById, getProducts } from "@/services/productService";
import { getCategories } from "@/services/categoryService";
import ProductCustomizer from "@/components/products/ProductCustomizer";
import ProductCard from "@/components/products/ProductCard";

type ProductDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return { title: "Produk Tidak Ditemukan | Cannie Gift" };
  }
  return {
    title: `${product.name} — Cannie Gift`,
    description:
      product.description ||
      `Pesan ${product.name} eksklusif di Cannie Gift. Rangkaian bouquet bunga segar, artificial, dan snack berkualitas tinggi.`,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  await connection();

  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  // Ambil kategori dan produk lainnya untuk rekomendasi
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const currentCategory = categories.find((c) => c.id === product.category_id);
  const isFreshFlower = Boolean(
    currentCategory?.name.toLowerCase().includes("fresh")
  );
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-[#fffaf0] pb-24 text-gray-800">
      {/* 1. TOP BREADCRUMB & BACK NAV */}
      <section className="border-b border-[#d4af37]/20 bg-white/70 px-4 py-4 backdrop-blur-xs sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-2 text-gray-500">
            <Link href="/" className="transition hover:text-[#003f52]">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/catalog" className="transition hover:text-[#003f52]">
              Katalog Bouquet
            </Link>
            {currentCategory && (
              <>
                <span>/</span>
                <span className="text-gray-600">{currentCategory.name}</span>
              </>
            )}
            <span>/</span>
            <span className="font-semibold text-[#003f52] truncate max-w-[180px] sm:max-w-none">
              {product.name}
            </span>
          </nav>

          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200/90 bg-white px-3.5 py-2 text-xs font-bold text-[#003f52] shadow-2xs transition hover:border-[#d4af37] hover:bg-[#fffaf0] hover:text-[#9b7b12] active:scale-95 touch-manipulation"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-[#003f52]/10 text-[#003f52]">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </span>
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </section>

      {/* 2. MAIN PRODUCT DETAIL SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Kolom Kiri: Visual Showcase Image */}
          <div className="lg:col-span-6">
            <div className="sticky top-24">
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#d4af37]/35 bg-white p-5 shadow-xl shadow-[#003f52]/5">
                {/* Glow Background Aksesori */}
                <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-[#d4af37]/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#003f52]/5 blur-3xl pointer-events-none" />

                {/* Floating Badge */}
                <div className="absolute top-8 left-8 z-10">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#003f52] px-3.5 py-1.5 text-xs font-semibold text-white shadow-md">
                    ★ 100% Handcrafted
                  </span>
                </div>

                {/* Foto Bouquet */}
                <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#fffaf0] to-white p-2">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    width={700}
                    height={700}
                    priority
                    className="h-full w-full object-contain drop-shadow-lg transition duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Informasi Produk, Harga & Aksi Beli */}
          <div className="flex flex-col lg:col-span-6">
            {/* Kategori Badge */}
            <div className="flex items-center">
              <span className="rounded-full border border-[#d4af37]/40 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9b7b12]">
                ✦ {currentCategory?.name || "Boutique Collection"} ✦
              </span>
            </div>

            {/* Judul Produk */}
            <h1 className="mt-2.5 sm:mt-3 text-xl font-extrabold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>

            {/* Harga Produk */}
            <div className="mt-3 sm:mt-4 rounded-2xl border border-[#d4af37]/30 bg-white p-4 sm:p-5 shadow-xs">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400">
                Harga Resmi
              </span>
              <div className="mt-0.5 sm:mt-1">
                <span className="text-2xl font-black text-[#003f52] sm:text-4xl">
                  Rp {product.price.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* Deskripsi Produk */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Deskripsi Rangkaian
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
                {product.description ||
                  "Rangkaian bouquet istimewa yang dibuat dengan tangan terampil florist berpengalaman. Memadukan keindahan komposisi warna bunga segar, ornamen aksen pelengkap, serta kemasan kertas wrapping berkualitas tinggi yang siap mewakili perasaan bahagiamu."}
              </p>
            </div>

            {/* Rincian Jaminan & Keunggulan Buket */}
            <div className="mt-6 space-y-3 rounded-2xl border border-gray-200/80 bg-white/70 p-4 text-xs text-gray-700">
              <div className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003f52]/10 text-[#003f52] font-bold">✓</span>
                <span><strong className="text-gray-900">100% Handcrafted:</strong> Dirangkai manual dengan penuh ketelitian oleh florist profesional</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003f52]/10 text-[#003f52] font-bold">✓</span>
                <span><strong className="text-gray-900">Garansi Kualitas:</strong> Rangkaian dijamin tetap bagus, segar, dan rapi sampai ke tangan customer</span>
              </div>
            </div>

            {/* Kustomisasi Bunga: Wrap, Add-On, & Pembelian */}
            <div className="mt-8 border-t border-gray-100 pt-6">
              <ProductCustomizer
                productId={product.id}
                productName={product.name}
                basePrice={Number(product.price)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. FLOWER CARE & DETAILS SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 gap-6 ${
            isFreshFlower ? "md:grid-cols-3" : "mx-auto max-w-4xl md:grid-cols-2"
          }`}
        >
          {isFreshFlower && (
            <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-lg">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]"><Flower2 className="h-5 w-5" /></span>
              <h4 className="mt-3 text-base font-bold text-[#003f52]">Fresh & Premium</h4>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Kualitas bunga segar pilihan terbaik yang dipetik dan dirangkai teliti oleh florist berpengalaman untuk memastikan keindahan, kesegaran alami, dan estetika bouquet selalu terjamin.
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]"><Truck className="h-5 w-5" /></span>
            <h4 className="mt-3 text-base font-bold text-[#003f52]">Kirim Cepat</h4>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              Layanan same-day delivery dan pengiriman terjadwal dengan kemasan kardus pelindung khusus agar kertas wrapping tidak terlipat dan susunan bouquet tetap rapi hingga ke tangan penerima.
            </p>
          </div>

          <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]"><Mail className="h-5 w-5" /></span>
            <h4 className="mt-3 text-base font-bold text-[#003f52]">Free Kartu Ucapan</h4>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              Custom pesanmu secara bebas. Setiap pemesanan sudah termasuk kartu ucapan estetik Cannie Gift secara gratis untuk menyampaikan doa dan kata-kata manis terbaikmu.
            </p>
          </div>
        </div>
      </section>

      {/* 4. REKOMENDASI BOUQUET LAINNYA */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9b7b12] sm:text-xs">
                ✦ Rekomendasi Pilihan ✦
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-[#003f52] sm:text-2xl lg:text-3xl">
                Bouquet Lainnya yang Mungkin Kamu Suka
              </h2>
            </div>

            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003f52] hover:text-[#d4af37] transition"
            >
              <span>Lihat Semua Katalog</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
