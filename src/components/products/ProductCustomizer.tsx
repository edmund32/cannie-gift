"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { addGuestCartItem, type GuestCartAddOn } from "@/services/guestCartService";
import { useToast } from "@/components/ui/ToastProvider";

export const WRAP_OPTIONS = [
  { id: "soft-pink", name: "Soft Pink Pastel", colorHex: "#f472b6" },
  { id: "classic-white", name: "Putih Elegan", colorHex: "#ffffff" },
  { id: "black-gold", name: "Hitam & Gold", colorHex: "#18181b" },
  { id: "korean-lilac", name: "Korean Lilac", colorHex: "#c084fc" },
  { id: "sage-green", name: "Sage Green", colorHex: "#86efac" },
  { id: "rustic-kraft", name: "Coklat Rustic", colorHex: "#d97706" },
];

export const ADDON_OPTIONS: GuestCartAddOn[] = [
  {
    id: "chocolate",
    name: "Coklat SilverQueen",
    price: 25000,
  },
  {
    id: "teddy-bear",
    name: "Boneka Teddy Bear Mini",
    price: 30000,
  },
];

type ProductCustomizerProps = {
  productId: string;
  productName: string;
  basePrice: number;
};

export default function ProductCustomizer({
  productId,
  productName,
  basePrice,
}: ProductCustomizerProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedWrap, setSelectedWrap] = useState<string>(WRAP_OPTIONS[0].name);
  const [selectedAddOns, setSelectedAddOns] = useState<GuestCartAddOn[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    async function checkRole() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.app_metadata?.role === "admin") {
        setIsAdmin(true);
      }
    }
    checkRole();
  }, []);

  function toggleAddOn(addon: GuestCartAddOn) {
    setSelectedAddOns((current) => {
      const exists = current.some((a) => a.id === addon.id);
      if (exists) {
        return current.filter((a) => a.id !== addon.id);
      }
      return [...current, addon];
    });
  }

  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = basePrice + addOnsTotal;
  const totalPrice = unitPrice * quantity;

  function handleAddToCart() {
    setAdding(true);
    try {
      addGuestCartItem({
        productId,
        quantity,
        selectedWrap,
        selectedAddOns,
      });

      toast(`"${productName}" berhasil ditambahkan ke keranjang!`, "success");
      
      // Memberi sedikit feedback visual sebelum mengizinkan klik lagi
      setTimeout(() => {
        setAdding(false);
      }, 500);
    } catch (error) {
      console.error("Gagal menambahkan ke keranjang:", error);
      toast("Gagal menambahkan produk ke keranjang.", "error");
      setAdding(false);
    }
  }

  function handleBuyNow() {
    handleAddToCart();
    router.push("/cart");
  }

  if (isAdmin) {
    return (
      <div className="rounded-2xl border border-[#d4af37]/40 bg-[#fffaf0] p-4 text-center">
        <span className="text-xs font-bold text-[#003f52]">
          🛡️ Mode Administrator Aktif
        </span>
        <p className="mt-1 text-[11px] text-gray-500">
          Akun admin tidak dapat melakukan pemesanan belanja. Silakan kelola katalog melalui Dashboard Admin.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. PILIHAN WARNA WRAPPING */}
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Pilihan Warna Wrap (Kertas Pembungkus)
          </label>
          <span className="text-[11px] font-semibold text-[#9b7b12]">
            {selectedWrap}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-gray-500">
          Pilih warna kertas buket favoritmu tanpa biaya tambahan (Free):
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {WRAP_OPTIONS.map((wrap) => {
            const isSelected = selectedWrap === wrap.name;
            return (
              <button
                key={wrap.id}
                type="button"
                onClick={() => setSelectedWrap(wrap.name)}
                className={`group flex items-center gap-2 rounded-xl border p-2.5 text-left transition active:scale-95 touch-manipulation ${
                  isSelected
                    ? "border-[#003f52] bg-[#003f52]/5 text-[#003f52] ring-1 ring-[#003f52]"
                    : "border-gray-200 bg-white text-gray-700 hover:border-[#d4af37] hover:bg-[#fffaf0]"
                }`}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-gray-300 shadow-2xs"
                  style={{ backgroundColor: wrap.colorHex }}
                />
                <span className="truncate text-xs font-semibold">
                  {wrap.name}
                </span>
                {isSelected && (
                  <span className="ml-auto text-xs font-black text-[#003f52]">✓</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. PILIHAN ADD-ON (CEKLIS) */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
          Add-On Tambahan (Opsional)
        </label>
        <p className="mt-1 text-[11px] text-gray-500">
          Sempurnakan hadiahmu dengan tambahan manis pilihan:
        </p>

        <div className="mt-3 space-y-2.5">
          {ADDON_OPTIONS.map((addon) => {
            const isChecked = selectedAddOns.some((a) => a.id === addon.id);
            return (
              <label
                key={addon.id}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition active:scale-98 touch-manipulation ${
                  isChecked
                    ? "border-[#d4af37] bg-[#fffaf0] shadow-xs"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleAddOn(addon)}
                    className="h-4 w-4 rounded-md border-gray-300 text-[#003f52] focus:ring-[#003f52]"
                  />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-gray-900 block">
                      {addon.id === "chocolate" ? "🍫 " : "🧸 "}
                      {addon.name}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {addon.id === "chocolate"
                        ? "Coklat lezat pelengkap manis buket"
                        : "Boneka beruang mini lucu kualitas lembut"}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
                  <span className="text-xs sm:text-sm font-bold text-[#003f52]">
                    +Rp {addon.price.toLocaleString("id-ID")}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. STEPPER KUANTITAS & RINGKASAN HARGA TOTAL */}
      <div className="rounded-2xl border border-[#d4af37]/30 bg-gradient-to-br from-white to-[#fffaf0] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Jumlah Pesanan
          </span>

          <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white shadow-2xs">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="flex h-9 w-9 items-center justify-center text-sm font-bold text-gray-600 transition hover:bg-gray-100 active:scale-95 touch-manipulation disabled:opacity-30"
              title="Kurangi jumlah"
            >
              −
            </button>
            <span className="w-9 text-center text-xs font-bold text-[#003f52]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="flex h-9 w-9 items-center justify-center text-sm font-bold text-gray-600 transition hover:bg-gray-100 active:scale-95 touch-manipulation"
              title="Tambah jumlah"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-gray-100 pt-3">
          <div>
            <span className="text-[11px] text-gray-500 block">Total Estimasi:</span>
            {addOnsTotal > 0 && (
              <span className="text-[10px] text-emerald-700 font-medium">
                (Termasuk Add-on +Rp {(addOnsTotal * quantity).toLocaleString("id-ID")})
              </span>
            )}
          </div>
          <span className="text-xl sm:text-2xl font-black text-[#003f52]">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* 4. TOMBOL AKSI PEMBELIAN */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={adding}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#003f52] bg-white px-5 py-3.5 text-xs sm:text-sm font-bold text-[#003f52] shadow-xs transition hover:bg-[#003f52]/5 active:scale-98 touch-manipulation disabled:opacity-60"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span>{adding ? "Menambahkan..." : "Tambah ke Keranjang"}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#003f52] px-5 py-3.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#003f52]/20 transition hover:bg-[#00526b] active:scale-98 touch-manipulation"
        >
          <span>Beli Sekarang</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

