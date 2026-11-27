import Link from "next/link";
import Image from "next/image";
import { MapPin, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/catalogData";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Jl. Esumawijaya, Gg. Pananjung Kp. Sindang Barang, Pasireurih, Kec. Tamansari, Kabupaten Bogor, Jawa Barat 16611"
  )}`;
  const whatsappUrl = buildWhatsAppUrl(
    "Halo Cannie Gift, saya ingin tanya seputar bouquet bunga."
  );

  return (
    <footer className="dark-teal-surface mt-auto border-t border-[#d4af37]/30 bg-[#002f3e] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <h2 className="sr-only">Informasi Toko dan Kontak Cannie Gift</h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-12">
          {/* Kolom 1: Brand & Tagline */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="group inline-flex min-h-11 items-center gap-3 rounded-xl py-1 pr-2"
            >
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#d4af37] bg-white p-0.5 shadow-xs transition group-hover:scale-105">
                <Image
                  src="/Cannie.png"
                  alt="Logo Cannie Gift"
                  fill
                  sizes="44px"
                  className="rounded-full object-cover"
                />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white transition group-hover:text-[#d4af37] sm:text-xl">
                  Cannie Gift
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#d4af37]">
                  Florist & Boutique
                </span>
              </div>
            </Link>

            <p className="mt-3 text-xs italic text-[#d4af37]">
              &ldquo;Rangkai Cinta, Satukan Rasa.&rdquo;
            </p>

            <p className="mt-2.5 text-xs leading-relaxed text-white/85">
              Kreasi bouquet bunga segar, artificial, snack, dan kado istimewa
              yang dirangkai manual dengan ketelitian untuk setiap momen
              berhargamu.
            </p>
          </div>

          {/* Kolom 2: Kontak WhatsApp */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] sm:text-sm">
              Hubungi Kami
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-white/85">
              Ingin menanyakan ketersediaan bunga atau jadwal pengiriman? Chat
              admin kami melalui WhatsApp:
            </p>

            <div className="mt-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-12 items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 transition hover:border-[#d4af37] hover:bg-white/15 active:scale-95 touch-manipulation"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d4af37] text-[#003f52]">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-[#d4af37]">
                    WhatsApp Resmi
                  </span>
                  <span className="text-xs font-bold text-white sm:text-sm">
                    +62 899-9331-910
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Kolom 3: Alamat Workshop */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] sm:text-sm">
              Alamat Workshop
            </h3>
            <div className="mt-2.5 flex items-start gap-2.5 text-xs leading-relaxed text-white/85">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]"
                aria-hidden="true"
              />
              <div>
                <p>
                  Jl. Esumawijaya, Gg. Pananjung Kp. Sindang Barang, Pasireurih,
                  Kec. Tamansari, Kabupaten Bogor, Jawa Barat 16611
                </p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#d4af37] underline underline-offset-4 transition hover:bg-white/10 hover:text-white active:scale-95 touch-manipulation -ml-3"
                >
                  Buka Lokasi di Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* Kolom 4: Navigasi */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] sm:text-sm">
              Navigasi
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-white/85 sm:flex-col">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center rounded-xl px-2 py-2 transition hover:text-[#d4af37] -ml-2"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/catalog"
                  className="inline-flex min-h-11 items-center rounded-xl px-2 py-2 transition hover:text-[#d4af37] -ml-2"
                >
                  Koleksi Bouquet
                </Link>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/cannie.gift"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-xl px-2 py-2 transition hover:text-[#d4af37] -ml-2"
                >
                  Instagram Kami
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@cannie.gift"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-xl px-2 py-2 transition hover:text-[#d4af37] -ml-2"
                >
                  TikTok Kami
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-center text-xs text-white/80 sm:flex-row sm:text-left">
          <p>© {currentYear} Cannie Gift. Seluruh hak cipta dilindungi.</p>
          <p>Dirangkai dengan ketulusan dari workshop kami di Bogor.</p>
        </div>
      </div>
    </footer>
  );
}
