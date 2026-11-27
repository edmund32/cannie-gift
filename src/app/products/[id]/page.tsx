import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Flower2,
  Mail,
  MessageCircle,
  Truck,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";
import {
  buildWhatsAppUrl,
  getStaticCategories,
  getStaticProductById,
  getStaticProducts,
} from "@/data/catalogData";

type ProductDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export function generateStaticParams() {
  return getStaticProducts().map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = getStaticProductById(id);
  if (!product) {
    return { title: "Produk Tidak Ditemukan | Cannie Gift" };
  }
  return {
    title: `${product.name} | Cannie Gift`,
    description:
      product.description ||
      `Lihat detail ${product.name} eksklusif di Cannie Gift. Rangkaian bouquet bunga segar, artificial, dan hadiah berkualitas tinggi.`,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = getStaticProductById(id);

  if (!product) {
    notFound();
  }

  const categories = getStaticCategories();
  const allProducts = getStaticProducts();

  const currentCategory = categories.find((c) => c.id === product.category_id);
  const isFreshFlower = Boolean(
    currentCategory?.name.toLowerCase().includes("fresh")
  );
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const whatsappInquiryUrl = buildWhatsAppUrl(
    `Halo Cannie Gift, saya tertarik dengan bouquet *${product.name}* (Rp ${product.price.toLocaleString(
      "id-ID"
    )}). Boleh tanya info ketersediaan dan pemesanannya?`
  );

  return (
    <>
      <main className="min-h-screen bg-[#fffaf0] pb-24 text-gray-800">
        {/* 1. TOP BREADCRUMB & BACK NAV */}
        <section className="border-b border-[#003f52]/12 bg-white/80 px-4 py-2.5 backdrop-blur-xs sm:px-6 sm:py-3 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-gray-600"
            >
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-[#003f52] -ml-2"
              >
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/catalog"
                className="inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-[#003f52]"
              >
                Koleksi Bouquet
              </Link>
              {currentCategory && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">
                    /
                  </span>
                  <span className="hidden px-1 text-gray-600 sm:inline">
                    {currentCategory.name}
                  </span>
                </>
              )}
              <span aria-hidden="true">/</span>
              <span className="max-w-[140px] truncate px-1 font-semibold text-[#003f52] sm:max-w-none">
                {product.name}
              </span>
            </nav>

            <Link
              href="/catalog"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#003f52]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#003f52] transition hover:border-[#003f52] hover:bg-[#fffaf0] active:scale-95 touch-manipulation"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Koleksi</span>
            </Link>
          </div>
        </section>

        {/* 2. MAIN PRODUCT DETAIL SHOWCASE */}
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-14">
            {/* Kolom Kiri: Foto Bouquet */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#003f52]/12 bg-white p-3.5 shadow-sm sm:p-5">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#fffaf0]">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    width={800}
                    height={800}
                    priority
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Informasi Produk, Harga & Tombol Tanya WhatsApp */}
            <div className="flex flex-col lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b]">
                {currentCategory?.name || "Koleksi Cannie Gift"}
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl">
                {product.name}
              </h1>

              {/* Harga Produk */}
              <div className="mt-4 rounded-2xl border border-[#003f52]/15 bg-white p-4 sm:p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Harga Bouquet
                </span>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-2xl font-black text-[#003f52] sm:text-4xl">
                    Rp {product.price.toLocaleString("id-ID")}
                  </span>
                  <span className="text-xs font-semibold text-[#7a5f0b]">
                    Termasuk Kartu Ucapan Gratis
                  </span>
                </div>
              </div>

              {/* Deskripsi Produk */}
              <div className="mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">
                  Deskripsi Rangkaian
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-700 sm:text-base">
                  {product.description ||
                    "Rangkaian bouquet istimewa yang dibuat dengan tangan terampil florist berpengalaman. Memadukan keindahan komposisi warna bunga pilihan, ornamen pelengkap, serta kemasan kertas wrapping berkualitas tinggi yang siap mewakili perasaan bahagiamu."}
                </p>
              </div>

              {/* Rincian Jaminan & Keunggulan Buket */}
              <div className="mt-6 space-y-3 rounded-2xl border border-[#003f52]/12 bg-white p-4 text-xs text-gray-700 sm:p-5">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003f52]/10 text-[#003f52]">
                    <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-gray-900">
                      Dirangkai Manual oleh Florist:
                    </strong>{" "}
                    Setiap buket dikerjakan dengan ketelitian proporsi warna dan
                    kerapian lipatan kertas.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003f52]/10 text-[#003f52]">
                    <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="text-gray-900">
                      Konsultasi Langsung via WhatsApp:
                    </strong>{" "}
                    Tanyakan ketersediaan warna kertas wrapping atau jadwal
                    pengiriman langsung ke admin kami.
                  </span>
                </div>
              </div>

              {/* CTA TANYA VIA WHATSAPP */}
              <div className="mt-7 flex flex-col gap-3 border-t border-gray-200 pt-6 sm:flex-row">
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2.5 rounded-2xl bg-[#003f52] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#003f52]/15 transition duration-200 hover:bg-[#00526b] active:scale-95 touch-manipulation"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#d4af37]"
                    aria-hidden="true"
                  />
                  <span>Tanya via WhatsApp</span>
                </a>

                <Link
                  href="/catalog"
                  className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-[#003f52]/20 bg-white px-5 py-3.5 text-xs font-bold text-[#003f52] transition hover:border-[#003f52] hover:bg-[#fffaf0] active:scale-95 touch-manipulation sm:text-sm"
                >
                  Lihat Koleksi Lainnya
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FLOWER CARE & DETAILS SECTION */}
        <section
          aria-labelledby="info-pengiriman-heading"
          className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-16 lg:px-8"
        >
          <h2 id="info-pengiriman-heading" className="sr-only">
            Informasi Kualitas dan Pengiriman
          </h2>
          <div
            className={`grid grid-cols-1 gap-4 sm:gap-6 ${
              isFreshFlower
                ? "md:grid-cols-3"
                : "mx-auto max-w-4xl md:grid-cols-2"
            }`}
          >
            {isFreshFlower && (
              <div className="rounded-3xl border border-[#003f52]/12 bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]">
                  <Flower2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-bold text-[#003f52]">
                  Bunga Segar Pilihan
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  Bunga potong segar dipilih dan dirangkai pada hari pengiriman
                  untuk menjaga kesegaran kelopak saat tiba di tangan penerima.
                </p>
              </div>
            )}

            <div className="rounded-3xl border border-[#003f52]/12 bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]">
                <Truck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-[#003f52]">
                Pengiriman Terlindungi
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                Mendukung pengiriman hari yang sama maupun terjadwal dengan
                pelindung luar agar bentuk bouquet tetap utuh dan rapi.
              </p>
            </div>

            <div className="rounded-3xl border border-[#003f52]/12 bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-[#003f52]">
                Gratis Kartu Ucapan
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-600">
                Sampaikan pesan hangatmu melalui kartu ucapan cetak gratis dari
                Cannie Gift yang disertakan pada setiap buket.
              </p>
            </div>
          </div>
        </section>

        {/* 4. REKOMENDASI BOUQUET LAINNYA */}
        {relatedProducts.length > 0 && (
          <section
            aria-labelledby="rekomendasi-heading"
            className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8"
          >
            <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:mb-8 sm:flex-row sm:text-left">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b]">
                  Rekomendasi Pilihan
                </p>
                <h2
                  id="rekomendasi-heading"
                  className="mt-1 text-xl font-bold tracking-tight text-[#003f52] sm:text-2xl lg:text-3xl"
                >
                  Bouquet Lainnya untuk Momen Spesialmu
                </h2>
              </div>

              <Link
                href="/catalog"
                className="inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-xs font-bold text-[#003f52] underline underline-offset-4 transition hover:text-[#7a5f0b]"
              >
                Lihat Semua Koleksi
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
