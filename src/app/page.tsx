import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Flower2,
  Truck,
  Scissors,
  PartyPopper,
  Gift,
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  Star,
  Quote,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import { getProducts } from "@/services/productService";

export const metadata = {
  title: "Cannie Gift — Hadiah Manis untuk Momen yang Berarti",
  description:
    "Rangkaian bouquet bunga segar, artificial, dan hadiah spesial dari Cannie Gift untuk melengkapi setiap momen berharga bersama orang tersayang.",
};

export default async function HomePage() {
  // Produk diambil saat request agar build tidak bergantung pada
  // koneksi Supabase yang tersedia pada saat proses build.
  await connection();

  const products = await getProducts();

  // Ambil 3 produk unggulan: Velvet Passion, Celestial Blue, dan Sunny Scholar
  const targetSignatureNames = ["velvet passion", "celestial blue", "sunny scholar"];
  const matchedSignatureProducts = targetSignatureNames
    .map((target) => products.find((p) => p.name.toLowerCase().includes(target)))
    .filter((p): p is (typeof products)[number] => Boolean(p));

  const signatureProducts =
    matchedSignatureProducts.length > 0
      ? matchedSignatureProducts
      : products.slice(0, 3);

  const valueProps = [
    { icon: Flower2, title: "Fresh & Artificial", desc: "Bunga segar & awet premium" },
    { icon: Truck, title: "Same-Day Delivery", desc: "Kirim cepat & terjadwal aman" },
    { icon: Scissors, title: "Trusted Florist", desc: "100% dirangkai manual rapi" },
    { icon: PartyPopper, title: "Semua Momen", desc: "Wisuda, ultah, & perayaan" },
    { icon: Gift, title: "Kemasan Elegan", desc: "Free kartu ucapan custom" },
  ];

  const steps = [
    { title: "Pilih Bouquet", desc: "Telusuri katalog dan pilih rangkaian favoritmu." },
    { title: "Personalisasi", desc: "Tambahkan wrapping, add-on, dan kartu ucapan." },
    { title: "Checkout Mudah", desc: "Tanpa perlu akun, bayar dengan QRIS dalam hitungan menit." },
    { title: "Terkirim dengan Cinta", desc: "Bouquet dikemas aman dan sampai tepat waktu." },
  ];

  const reasons = [
    {
      icon: Sparkles,
      title: "Bunga Berkualitas Tinggi",
      desc: "Setiap tangkai bunga segar dipilih langsung di hari pembuatan, dan bahan bunga artificial dirancang mirip aslinya.",
    },
    {
      icon: HeartHandshake,
      title: "100% Handcrafted",
      desc: "Dirangkai oleh tangan kreatif florist dengan memperhatikan perpaduan warna dan estetika wrapping yang proporsional.",
    },
    {
      icon: ShieldCheck,
      title: "Pengemasan Terlindungi",
      desc: "Menggunakan packaging kokoh agar bentuk bouquet tetap mengembang dan aman selama perjalanan pengiriman.",
    },
    {
      icon: Star,
      title: "Garansi Kepuasan",
      desc: "Layanan responsif dan ramah untuk memastikan pengalaman berbelanja hadiahmu berjalan menyenangkan.",
    },
  ];

  const eyebrow =
    "inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9b7b12] sm:text-xs sm:tracking-[0.25em]";

  return (
    <>
      <main className="min-h-screen overflow-x-clip bg-[#fffaf0]">
        {/* 1. HERO SECTION */}
        <section className="relative isolate px-4 pt-8 pb-16 sm:px-6 sm:pt-14 sm:pb-24 lg:px-8">
          {/* Dekorasi latar */}
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#fffaf0] via-white to-[#fffaf0]" />
          <div className="pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-[#d4af37]/15 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#003f52]/10 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center overflow-hidden opacity-[0.04]">
            <span className="text-[80px] font-black uppercase tracking-[0.2em] text-[#003f52] sm:text-[180px] lg:text-[220px]">
              FLOWERS
            </span>
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 sm:gap-14 lg:grid-cols-12">
            {/* Kolom Kiri */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#003f52] sm:text-5xl lg:text-6xl">
                Rangkai Cinta,
                <span className="block bg-gradient-to-r from-[#9b7b12] via-[#d4af37] to-[#9b7b12] bg-clip-text text-transparent">
                  Satukan Rasa.
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-600 sm:mt-6 sm:text-base lg:mx-0 lg:text-lg">
                Hasil kreasi rangkaian bunga istimewa yang dibuat dengan sepenuh hati dan ketulusan, siap hadir menyempurnakan kebahagiaan di setiap momen berhargamu bersama orang tersayang.
              </p>

              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  href="/catalog"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#003f52] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#003f52]/25 transition duration-200 hover:bg-[#00526b] hover:shadow-xl active:scale-95 touch-manipulation sm:w-auto sm:py-3.5 sm:font-semibold"
                >
                  <span>Jelajahi Bouquet Sekarang</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-white/80 px-4 py-2 text-[11px] text-gray-700 shadow-xs backdrop-blur-xs sm:text-sm">
                  <Star className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />
                  <span>
                    Dipercaya <strong className="font-bold text-[#003f52]">1.000+ momen bahagia</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Showcase */}
            <div className="flex justify-center lg:col-span-5">
              <div className="relative w-full max-w-sm sm:max-w-md">
                {/* Frame emas dekoratif */}
                <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border-2 border-[#d4af37]/40 sm:translate-x-4 sm:translate-y-4" />
                <div className="relative overflow-hidden rounded-[2rem] border border-[#d4af37]/35 bg-white p-5 shadow-2xl shadow-[#003f52]/10 sm:p-6">
                  <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#d4af37]/20 blur-2xl" />
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#fffaf0] to-white p-4">
                    <Image
                      src="/Cannie.png"
                      alt="Moments with Cannie"
                      width={380}
                      height={380}
                      className="h-full w-full object-contain drop-shadow-md transition duration-500 hover:scale-105"
                      priority
                    />
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <h3 className="font-bold text-[#003f52]">Moments with Cannie</h3>
                      <p className="text-xs text-gray-500">Koleksi Terpopuler Momen Spesial</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fffaf0] text-[#9b7b12]">
                      <Flower2 className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. VALUE PROPOSITION BAR */}
        <section className="border-y border-[#d4af37]/25 bg-white py-5 sm:py-7">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2.5 px-4 sm:grid-cols-3 sm:gap-4 sm:px-6 lg:grid-cols-5">
            {valueProps.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className={`flex items-center gap-2.5 rounded-xl border border-[#d4af37]/15 bg-[#fffaf0]/40 p-2.5 sm:gap-3 sm:border-0 sm:bg-transparent sm:p-2 ${
                  i === valueProps.length - 1 ? "col-span-2 justify-center sm:col-span-1 sm:justify-start" : ""
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#003f52] text-[#d4af37] shadow-sm sm:h-10 sm:w-10">
                  <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </div>
                <div className="min-w-0">
                  <h4 className="truncate text-xs font-bold text-gray-900">{title}</h4>
                  <p className="line-clamp-1 text-[11px] text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. SIGNATURE & BEST SELLER */}
        {signatureProducts.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="text-center">
              <p className={eyebrow}>✦ Koleksi Favorit Cannie Gift ✦</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl">
                Our Signature and Best Seller Bouquet
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-xs text-gray-500 sm:mt-3 sm:text-sm">
                Sentuhan estetika manis yang siap menghangatkan senyum orang tersayangmu.
              </p>
            </div>

            <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-3.5 sm:mt-12 sm:grid-cols-3 sm:gap-6">
              {signatureProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  className="group flex flex-row items-center gap-4 overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-3.5 text-left shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-xl hover:shadow-[#003f52]/10 active:scale-[0.98] touch-manipulation sm:flex-col sm:items-stretch sm:gap-0 sm:p-3 sm:text-center"
                >
                  <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-[#fffaf0] sm:w-full">
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      width={400}
                      height={400}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <span className="absolute left-2 top-2 hidden rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9b7b12] shadow-sm backdrop-blur-sm sm:inline-block">
                      Best Seller
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 sm:px-2 sm:py-4">
                    <h4 className="line-clamp-1 text-sm font-bold text-gray-900 group-hover:text-[#003f52] sm:text-base">
                      {item.name}
                    </h4>
                    <p className="mt-1 text-sm font-bold text-[#9b7b12]">
                      Rp {item.price.toLocaleString("id-ID")}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#003f52] sm:mt-3">
                      Lihat Detail
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center sm:mt-12">
              <Link
                href="/catalog"
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#003f52] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#003f52]/20 transition duration-300 hover:bg-[#00526b] hover:shadow-xl active:scale-95 touch-manipulation sm:w-auto sm:px-8 sm:py-3.5 sm:font-semibold"
              >
                <span>Katalog Lengkap Bouquet</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </section>
        )}

        {/* 4. CARA PESAN */}
        <section className="bg-[#003f52] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#d4af37] sm:text-xs sm:tracking-[0.25em]">
                ✦ Cara Pesan ✦
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Pesan Bouquet dalam 4 Langkah
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {steps.map((step, i) => (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition hover:bg-white/10 sm:p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d4af37] text-sm font-extrabold text-[#003f52]">
                    {i + 1}
                  </span>
                  <h4 className="mt-4 text-sm font-bold sm:text-base">{step.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. WHY CHOOSE US */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="text-center">
            <p className={eyebrow}>✦ Mengapa Memilih Cannie Gift? ✦</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#003f52] sm:text-3xl lg:text-4xl">
              Kualitas & Dedikasi di Setiap Rangkaian
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs text-gray-500 sm:mt-3 sm:text-sm">
              Kami memastikan setiap bunga tiba dalam kondisi terbaik, dikemas dengan hati-hati dan penuh ketelitian.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {reasons.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className="group rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#d4af37] hover:shadow-lg sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fffaf0] text-[#9b7b12] transition group-hover:bg-[#003f52] group-hover:text-[#d4af37]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xl font-extrabold text-[#d4af37]/40">0{i + 1}</span>
                </div>
                <h4 className="mt-4 text-sm font-bold text-gray-900 sm:text-base">{title}</h4>
                <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500 sm:mt-2 sm:text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. TESTIMONIAL */}
        <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="relative rounded-3xl border border-[#d4af37]/30 bg-gradient-to-b from-white to-[#fffaf0] p-6 pt-10 text-center shadow-lg sm:p-12 sm:pt-14">
            <span className="absolute left-1/2 top-0 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#003f52] text-[#d4af37] shadow-lg">
              <Quote className="h-5 w-5 fill-current" />
            </span>
            <p className="mx-auto max-w-2xl text-sm italic leading-relaxed text-gray-700 sm:text-lg">
              Bouquet bunganya cantik sekali dan sesuai dengan ekspektasi! Pengirimannya tepat waktu untuk acara wisuda adik saya,
              wrapping-nya sangat rapi dan kartu ucapannya ditulis dengan manis. Pasti akan pesan lagi di Cannie Gift!
            </p>

            <div className="mt-6 flex justify-center gap-0.5 text-[#d4af37]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>

            <div className="mt-3">
              <h5 className="text-sm font-bold text-[#003f52]">Clarissa Putri</h5>
              <p className="text-xs text-gray-500">Pelanggan Setia Cannie Gift</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
