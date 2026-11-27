import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Flower2,
  Truck,
  Scissors,
  Gift,
  ShieldCheck,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import { AnimatedMarqueeHero } from "@/components/ui/hero-3";
import {
  HERO_MOMENT_IMAGES,
  SIGNATURE_PRODUCT_IDS,
  getStaticCategories,
  getStaticProducts,
} from "@/data/catalogData";

export const metadata = {
  title: "Cannie Gift | Hadiah Manis untuk Momen yang Berarti",
  description:
    "Rangkaian bouquet bunga segar, artificial, dan hadiah spesial dari Cannie Gift untuk melengkapi setiap momen berharga bersama orang tersayang.",
};

export default function HomePage() {
  const products = getStaticProducts();
  const categories = getStaticCategories();

  const matchedSignatureProducts = SIGNATURE_PRODUCT_IDS.map((id) =>
    products.find((p) => p.id === id)
  ).filter((p): p is (typeof products)[number] => Boolean(p));

  const signatureProducts =
    matchedSignatureProducts.length > 0
      ? matchedSignatureProducts
      : products.slice(0, 3);

  const [featuredBouquet, ...secondaryBouquets] = signatureProducts;

  const valueProps = [
    {
      icon: Flower2,
      title: "Segar & Artificial",
      desc: "Pilihan bunga potong hari H maupun rangkaian awet",
    },
    {
      icon: Scissors,
      title: "Dirangkai Manual",
      desc: "Komposisi warna dan lipatan kertas dikerjakan florist",
    },
    {
      icon: Gift,
      title: "Gratis Kartu Ucapan",
      desc: "Tulis pesan personal tanpa biaya tambahan",
    },
    {
      icon: Truck,
      title: "Pengiriman Terjadwal",
      desc: "Siap kirim ke area Bogor dan sekitarnya",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Pilih Koleksi",
      desc: "Telusuri katalog bouquet bunga segar, artificial, snack, atau buah sesuai momen perayaanmu.",
    },
    {
      num: "02",
      title: "Klik Tanya via WA",
      desc: "Buka halaman produk pilihanmu lalu tekan tombol WhatsApp yang otomatis mengisi nama bouquet.",
    },
    {
      num: "03",
      title: "Diskusikan Detail",
      desc: "Konfirmasi jadwal kirim, isi kartu ucapan gratis, atau ketersediaan warna kertas pembungkus.",
    },
    {
      num: "04",
      title: "Dirangkai & Diantar",
      desc: "Bouquet disiapkan dengan kemasan pelindung kokoh agar tiba rapi tepat waktu.",
    },
  ];

  const craftPillars = [
    {
      icon: Scissors,
      title: "Proporsi Lipatan Wrapping yang Presisi",
      desc: "Setiap lembar kertas pembungkus ditata berlapis agar siluet bouquet tampak bervolume dari berbagai sudut foto.",
    },
    {
      icon: ShieldCheck,
      title: "Kemasan Aman Selama Perjalanan",
      desc: "Konstruksi ikatan tangkai dan pelindung luar menjaga kelopak bunga maupun susunan snack tidak bergeser di jalan.",
    },
    {
      icon: Gift,
      title: "Kartu Ucapan Cetak di Setiap Buket",
      desc: "Setiap pesanan dilengkapi kartu ucapan berdesain bersih untuk menyampaikan doa dan apresiasi secara personal.",
    },
  ];

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name ?? "Koleksi Cannie";

  return (
    <>
      <main className="min-h-screen overflow-x-clip bg-[#fffaf0]">
        {/* 1. HERO SECTION: Display Headline + Polaroid Moments Marquee */}
        <AnimatedMarqueeHero
          title={
            <>
              Rangkai Cinta,
              <span className="block bg-gradient-to-r from-[#7a5f0b] via-[#b8921e] to-[#7a5f0b] bg-clip-text text-transparent">
                Satukan Rasa.
              </span>
            </>
          }
          description="Kreasi rangkaian bunga segar, artificial, snack, dan kado spesial dari workshop Cannie Gift di Bogor, dirangkai sepenuh hati untuk menyempurnakan setiap momen bersama orang tersayang."
          ctaText="Jelajahi Koleksi Bouquet"
          ctaHref="/catalog"
          images={HERO_MOMENT_IMAGES}
        />

        {/* 2. DIVIDED VALUE LEDGER (Horizontal Strip, bukan duplikasi kartu) */}
        <section
          aria-labelledby="keunggulan-layanan-heading"
          className="border-y border-[#003f52]/12 bg-white"
        >
          <h2 id="keunggulan-layanan-heading" className="sr-only">
            Keunggulan Layanan Cannie Gift
          </h2>
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#003f52]/10 px-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
            {valueProps.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 py-4 sm:px-4 sm:py-6 first:sm:pl-0 last:lg:pr-0"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#003f52]">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. SIGNATURE SHOWCASE: Asymmetric Editorial Feature + Supporting Pair */}
        {featuredBouquet && (
          <section
            aria-labelledby="koleksi-unggulan-heading"
            className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b]">
                  Koleksi Pilihan Pelanggan
                </p>
                <h2
                  id="koleksi-unggulan-heading"
                  className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl"
                >
                  Our Signature & Best Seller Bouquet
                </h2>
              </div>

              <Link
                href="/catalog"
                className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-[#003f52]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#003f52] transition hover:border-[#003f52] hover:bg-[#003f52] hover:text-white active:scale-95 touch-manipulation sm:text-sm"
              >
                <span>Lihat Seluruh Koleksi Bouquet</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:mt-10 lg:grid-cols-12 lg:gap-6">
              {/* Kartu Utama Flagship (7 kolom di desktop) */}
              <Link
                href={`/products/${featuredBouquet.id}`}
                className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-[#003f52]/12 bg-white p-4 shadow-sm transition duration-300 hover:border-[#7a5f0b]/50 hover:shadow-md active:scale-[0.99] touch-manipulation sm:grid-cols-12 sm:items-center sm:gap-6 sm:p-6 lg:col-span-7"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#fffaf0] sm:col-span-6">
                  <Image
                    src={featuredBouquet.image_url}
                    alt={featuredBouquet.name}
                    width={600}
                    height={600}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex flex-col justify-between sm:col-span-6 sm:mt-0">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7a5f0b]">
                      {getCategoryName(featuredBouquet.category_id)}
                    </span>
                    <h3 className="mt-1.5 text-xl font-extrabold text-[#003f52] sm:text-2xl">
                      {featuredBouquet.name}
                    </h3>
                    {featuredBouquet.description && (
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-gray-600 sm:text-sm">
                        {featuredBouquet.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-600">
                      Harga Rangkaian
                    </span>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <span className="text-lg font-extrabold text-[#003f52] sm:text-xl">
                        Rp {featuredBouquet.price.toLocaleString("id-ID")}
                      </span>
                      <span className="inline-flex min-h-11 items-center rounded-xl bg-[#003f52] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#00526b]">
                        Lihat Detail
                      </span>
                    </div>
                  </div>
                </div>
              </Link>

              {/* Dua Kartu Pendamping (5 kolom di desktop, bertumpuk rapi) */}
              <div className="flex flex-col gap-5 lg:col-span-5 lg:justify-between">
                {secondaryBouquets.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.id}`}
                    className="group flex items-center gap-4 overflow-hidden rounded-2xl border border-[#003f52]/12 bg-white p-3.5 transition duration-300 hover:border-[#7a5f0b]/50 hover:shadow-md active:scale-[0.99] touch-manipulation sm:p-4"
                  >
                    <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-[#fffaf0] sm:w-28">
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        width={320}
                        height={320}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7a5f0b]">
                        {getCategoryName(item.category_id)}
                      </span>
                      <h3 className="mt-0.5 line-clamp-1 text-base font-bold text-[#003f52]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm font-extrabold text-gray-800">
                        Rp {item.price.toLocaleString("id-ID")}
                      </p>
                      <span className="mt-2 inline-flex min-h-9 items-center text-xs font-bold text-[#003f52] underline underline-offset-4 group-hover:text-[#7a5f0b]">
                        Lihat Detail Bouquet
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. CARA PESAN: Dark Teal Editorial Timeline (py-8 sm:py-10 seimbang atas-bawah) */}
        <section
          aria-labelledby="cara-pesan-heading"
          className="dark-teal-surface bg-[#003f52] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d4af37]">
                  Alur Pemesanan Mudah
                </p>
                <h2
                  id="cara-pesan-heading"
                  className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Pesan Bouquet dalam 4 Langkah
                </h2>
              </div>
              <p className="text-xs text-white/85 sm:max-w-xs sm:text-right">
                Tanpa perlu membuat akun, langsung terhubung dengan admin florist kami.
              </p>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-6 border-t border-white/15 pt-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((step) => (
                <li key={step.num} className="flex flex-col">
                  <span className="text-2xl font-extrabold tracking-tight text-[#d4af37]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                    {step.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. KUALITAS & DEDIKASI: Two-Column Editorial Split */}
        <section
          aria-labelledby="dedikasi-heading"
          className="mx-auto max-w-7xl px-4 py-12 pb-16 sm:px-6 sm:py-20 sm:pb-24 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b]">
                Standar pengerjaan workshop
              </p>
              <h2
                id="dedikasi-heading"
                className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl"
              >
                Kualitas & Dedikasi di Setiap Rangkaian
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-700 sm:text-base">
                Sejak 2020, Cannie Gift merangkai buket secara langsung dari
                workshop kami di Tamansari, Bogor. Setiap tangkai bunga segar
                dipilih pada hari perangkaian, sedangkan seri artificial dan
                satin dikurasi agar tahan disimpan bertahun-tahun.
              </p>
            </div>

            <div className="divide-y divide-[#003f52]/12 rounded-3xl border border-[#003f52]/12 bg-white px-5 py-2 sm:px-7 lg:col-span-7">
              {craftPillars.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex items-start gap-4 py-5 sm:py-6"
                >
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fffaf0] text-[#003f52] ring-1 ring-[#003f52]/15">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#003f52]">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-sm">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
