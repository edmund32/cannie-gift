import Link from "next/link";

export default function OrdersPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#fffaf0] px-4 py-12 sm:px-6 sm:py-16">
      <section className="w-full max-w-lg rounded-3xl border border-[#d4af37]/25 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="text-4xl" aria-hidden="true">🌸</p>
        <h1 className="mt-4 text-2xl font-bold text-[#003f52]">Pesanan Cannie Gift</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Checkout di Cannie Gift tidak memerlukan akun. Simpan nomor invoice setelah checkout
          untuk melihat detail pesanan dan menghubungi kami melalui WhatsApp.
        </p>
        <Link href="/catalog" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#003f52] px-5 py-3 text-sm font-semibold text-white transition active:scale-95 touch-manipulation hover:bg-[#00526b]">
          Kembali ke Katalog
        </Link>
      </section>
    </main>
  );
}
