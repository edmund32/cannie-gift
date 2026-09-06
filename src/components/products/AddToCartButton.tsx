"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { addGuestCartItem } from "@/services/guestCartService";
import { useToast } from "@/components/ui/ToastProvider";

type AddToCartButtonProps = {
  productId: string;
  variant?: "default" | "icon" | "full";
  className?: string;
};

export default function AddToCartButton({
  productId,
  variant = "default",
  className,
}: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (mounted && user?.app_metadata?.role === "admin") {
        setIsAdmin(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Sembunyikan tombol keranjang untuk akun admin
  if (isAdmin) {
    return null;
  }

  async function handleAddToCart(e?: React.MouseEvent) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    try {
      setLoading(true);
      addGuestCartItem(productId);
      toast("Produk berhasil ditambahkan ke keranjang!", "success");
    } catch (error) {
      console.error(error);
      toast("Gagal menambahkan produk ke keranjang.", "error");
    } finally {
      setLoading(false);
    }
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={loading}
        title="Tambah ke keranjang"
        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#003f52] text-white shadow-xs transition hover:bg-[#d4af37] hover:text-[#003f52] active:scale-90 disabled:cursor-not-allowed disabled:opacity-50 touch-manipulation"
      >
        {loading ? (
          <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        )}
      </button>
    );
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={loading}
        className={`inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#003f52] px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#003f52]/20 transition duration-300 hover:bg-[#00526b] hover:shadow-xl hover:-translate-y-0.5 active:scale-98 disabled:cursor-not-allowed disabled:opacity-50 touch-manipulation ${className ?? ""}`}
      >
        {loading ? (
          <>
            <svg className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Menambahkan ke Keranjang...</span>
          </>
        ) : (
          <>
            <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span>Tambah ke Keranjang</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={loading}
      className={`mt-6 sm:mt-8 inline-flex items-center justify-center rounded-xl bg-[#003f52] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#00526b] active:scale-95 disabled:opacity-50 touch-manipulation ${className ?? ""}`}
    >
      {loading ? "Menambahkan..." : "Tambah ke Keranjang"}
    </button>
  );
}
