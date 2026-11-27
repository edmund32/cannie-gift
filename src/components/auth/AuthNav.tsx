"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { RandomLetterSwap } from "@/components/ui/random-letter-swap";
import { buildWhatsAppUrl } from "@/data/catalogData";

export default function AuthNav() {
  const pathname = usePathname();
  const whatsappUrl = buildWhatsAppUrl(
    "Halo Cannie Gift, saya ingin bertanya seputar koleksi bouquet bunga."
  );

  return (
    <header className="dark-teal-surface sticky top-0 z-20 border-b border-[#d4af37]/25 bg-[#003f52]/95 text-white shadow-xs backdrop-blur-md">
      <nav
        aria-label="Navigasi Utama"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8"
      >
        {/* Brand Logo & Name */}
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl py-1 pr-2 transition"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#d4af37]/60 bg-white p-0.5 shadow-2xs transition group-hover:scale-105 sm:h-11 sm:w-11">
            <Image
              src="/Cannie.png"
              alt="Logo Cannie Gift"
              fill
              sizes="44px"
              className="rounded-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-tight tracking-tight text-white transition group-hover:text-[#d4af37] sm:text-base">
              Cannie Gift
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d4af37]">
              Since 2020
            </span>
          </div>
        </Link>

        {/* Center Main Nav (Desktop) */}
        <div className="hidden items-center gap-2 md:flex">
          <NavLinkItem href="/" label="Beranda" isActive={pathname === "/"} />
          <NavLinkItem
            href="/catalog"
            label="Koleksi Bouquet"
            isActive={
              pathname === "/catalog" || pathname.startsWith("/products/")
            }
          />
        </div>

        {/* Right Actions: Mobile Catalog Shortcut & WhatsApp CTA */}
        <div className="flex items-center gap-2 text-xs sm:gap-3">
          <Link
            href="/catalog"
            className={`inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 py-2.5 text-xs font-semibold transition active:scale-95 touch-manipulation md:hidden ${
              pathname === "/catalog" || pathname.startsWith("/products/")
                ? "bg-white/20 font-bold text-[#d4af37]"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            Koleksi
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#d4af37] px-3.5 py-2.5 text-xs font-bold text-[#003f52] shadow-2xs transition hover:bg-[#e3c354] active:scale-95 touch-manipulation sm:px-4"
          >
            <MessageCircle
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span className="sm:hidden">Tanya WA</span>
            <span className="hidden sm:inline">Tanya via WhatsApp</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

function NavLinkItem({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link
      href={href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`inline-flex min-h-11 items-center rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition ${
        isActive
          ? "bg-white/15 text-[#d4af37]"
          : "text-white/90 hover:bg-white/10 hover:text-white"
      }`}
    >
      <RandomLetterSwap
        label={label}
        isHovered={isHovered}
        staggerDuration={0.025}
        transition={{ duration: 0.6, type: "spring" }}
      />
    </Link>
  );
}
