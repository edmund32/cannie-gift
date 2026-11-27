import Link from "next/link";
import Footer from "@/components/layout/Footer";

export default function NotFoundPage() {
  return (
    <>
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffaf0] px-4 py-16">
        <div className="max-w-md rounded-3xl border border-[#003f52]/15 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7a5f0b]">
            404 Tidak Ditemukan
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#003f52]">
            Halaman atau bouquet tidak ditemukan
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Tautan yang kamu buka mungkin sudah berubah atau tidak tersedia.
            Silakan telusuri koleksi aktif kami di halaman katalog.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/catalog"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#003f52] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00526b] active:scale-95 touch-manipulation"
            >
              Lihat Koleksi Bouquet
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#003f52]/20 bg-white px-5 py-2.5 text-xs font-bold text-[#003f52] transition hover:border-[#003f52] active:scale-95 touch-manipulation"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
