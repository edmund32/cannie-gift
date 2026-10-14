"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { RandomLetterSwap } from "@/components/ui/random-letter-swap";

export default function AuthNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const isAuthPage = pathname === "/login";
  const isAdminPortal = pathname === "/admin" || pathname === "/login";
  const isAdmin = user?.app_metadata?.role === "admin";

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (mounted) {
        setUser(currentUser);
        setLoading(false);
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setUser(null);
    router.replace("/login");

    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch (error) {
      console.error("Gagal menyinkronkan logout ke Supabase:", error);
    }

    setLoggingOut(false);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#d4af37]/25 bg-[#003f52]/95 text-white shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        {isAdminPortal ? (
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#d4af37]/60 bg-white p-0.5 shadow-sm sm:h-11 sm:w-11">
              <Image
                src="/Cannie.png"
                alt="Cannie Gift"
                fill
                sizes="44px"
                className="object-cover rounded-full"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-white leading-tight">
                Cannie Gift
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#d4af37]">
                Admin Portal
              </span>
            </div>
          </div>
        ) : (
          <Link href="/" className="group flex items-center gap-3 transition">
            <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#d4af37]/60 bg-white p-0.5 shadow-sm transition group-hover:scale-105 sm:h-11 sm:w-11">
              <Image
                src="/Cannie.png"
                alt="Cannie Gift"
                fill
                sizes="44px"
                className="object-cover rounded-full"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-white transition group-hover:text-[#d4af37] leading-tight">
                Cannie Gift
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#d4af37]">
                Since 2020
              </span>
            </div>
          </Link>
        )}

        {/* Center Main Nav (Hanya di halaman toko, disembunyikan di admin portal) */}
        {!isAuthPage && !isAdminPortal && (
          <div className="hidden items-center gap-1.5 md:flex">
            <NavLinkItem
              href="/"
              label="Beranda"
              isActive={pathname === "/"}
            />
            <NavLinkItem
              href="/catalog"
              label="Katalog Bouquet"
              isActive={pathname === "/catalog" || pathname.startsWith("/products/")}
            />
          </div>
        )}

        {/* Right Actions: Cart & Admin/Auth Controls */}
        {loading ? (
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#d4af37] border-t-transparent" />
            <span className="text-xs text-white/60">Memuat...</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs sm:gap-4">
            {/* Mobile Catalog Shortcut (hanya untuk halaman toko) */}
            {!isAuthPage && !isAdminPortal && (
              <Link
                href="/catalog"
                className={`inline-flex md:hidden items-center rounded-xl px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 touch-manipulation ${
                  pathname === "/catalog" || pathname.startsWith("/products/")
                    ? "bg-white/20 text-[#d4af37] font-bold"
                    : "bg-white/10 text-white/90 hover:bg-white/20"
                }`}
              >
                Katalog
              </Link>
            )}

            {/* Cart Link (hanya untuk pelanggan di halaman toko, tidak untuk admin) */}
            {!isAuthPage && !isAdminPortal && !isAdmin && (
              <Link
                href="/cart"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold transition active:scale-95 touch-manipulation ${
                  pathname === "/cart"
                    ? "bg-[#d4af37] text-[#003f52] font-bold shadow-xs"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
                title="Keranjang Belanja"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="hidden sm:inline">Keranjang</span>
              </Link>
            )}

            {/* Admin Badge / Link (tanpa tombol ke toko di admin) */}
            {user && isAdmin && (
              pathname === "/admin" ? (
                <span className="rounded-xl border border-[#d4af37]/60 bg-[#d4af37]/15 px-3 py-1 font-bold text-[#d4af37] text-xs">
                  Admin Panel
                </span>
              ) : (
                <Link
                  href="/admin"
                  className="rounded-xl border border-[#d4af37] bg-[#d4af37]/20 px-3 py-1 font-bold text-[#d4af37] transition hover:bg-[#d4af37] hover:text-[#003f52] active:scale-95 touch-manipulation"
                >
                  Admin Panel
                </Link>
              )
            )}

            {/* Logout button */}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl border border-white/25 px-3 py-1.5 font-medium text-white/80 transition hover:border-[#d4af37] hover:bg-white/10 hover:text-[#d4af37] active:scale-95 touch-manipulation disabled:opacity-50"
              >
                {loggingOut ? "..." : "Logout"}
              </button>
            )}
          </div>
        )}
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
      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
        isActive
          ? "bg-white/15 text-[#d4af37] shadow-2xs"
          : "text-white/80 hover:bg-white/10 hover:text-white"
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

