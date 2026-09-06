"use client";

import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getProductById } from "@/services/productService";
import { createGuestCustomerProfile } from "@/services/customerService";
import { createOrder, saveInvoiceSnapshot, type OrderAddOn } from "@/services/orderService";
import { clearGuestCart, getGuestCart } from "@/services/guestCartService";
import { useToast } from "@/components/ui/ToastProvider";

type CheckoutItem = {
  cartItemId: string;
  productId: string;
  name: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedWrap: string;
  selectedAddOns: OrderAddOn[];
  imageUrl?: string;
};

const DELIVERY_OPTIONS = [
  {
    id: "instant",
    name: "Kurir Instan / Same Day",
    fee: 20000,
    description: "Pengantaran cepat hari ini khusus area lokal kota (Grab/Gojek).",
    badge: "Paling Populer",
  },
  {
    id: "regular",
    name: "Kurir Ekspedisi Reguler",
    fee: 12000,
    description: "Pengiriman standar estimasi 1-2 hari kerja dalam kemasan kardus khusus.",
  },
  {
    id: "pickup",
    name: "Ambil di Toko (Self Pickup)",
    fee: 0,
    description: "Ambil langsung di workshop Cannie Gift setelah rangkaian siap dirangkai.",
    badge: "Gratis Ongkir",
  },
];

const PAYMENT_OPTIONS = [
  {
    id: "qris",
    name: "QRIS (Semua E-Wallet & M-Banking)",
    description: "Scan instan via GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin, dll.",
    badge: "Otomatis & Cepat",
  },
  {
    id: "bank_transfer",
    name: "Transfer Bank Manual (BCA / Mandiri)",
    description: "Transfer manual ke rekening resmi Cannie Gift dengan konfirmasi struk.",
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Pilihan Pengiriman & Pembayaran
  const [deliveryMethod, setDeliveryMethod] = useState("instant");
  const [paymentMethod, setPaymentMethod] = useState("qris");

  // Kartu Ucapan (Greeting Card)
  const [greetingFrom, setGreetingFrom] = useState("");
  const [greetingTo, setGreetingTo] = useState("");
  const [greetingMessage, setGreetingMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCheckout() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.app_metadata?.role === "admin") {
          router.replace("/admin");
          return;
        }

        const guestItems: (CheckoutItem | null)[] = await Promise.all(
          getGuestCart().map(async (item) => {
            const product = await getProductById(item.productId);
            if (!product) return null;

            const basePrice = Number(product.price);
            const addOnsTotal = (item.selectedAddOns || []).reduce((s, a) => s + a.price, 0);
            const unitPrice = basePrice + addOnsTotal;

            return {
              cartItemId: item.cartItemId,
              productId: item.productId,
              name: product.name,
              basePrice,
              unitPrice,
              quantity: item.quantity,
              selectedWrap: item.selectedWrap || "Soft Pink Pastel",
              selectedAddOns: item.selectedAddOns || [],
              imageUrl: product.image_url,
            };
          })
        );

        const validItems = guestItems.filter((item): item is CheckoutItem => item !== null);
        setItems(validItems);
      } catch (loadError) {
        console.error("Gagal memuat checkout:", loadError);
        setError("Data checkout tidak dapat dimuat.");
        toast("Data checkout tidak dapat dimuat.", "error");
      } finally {
        setLoading(false);
      }
    }

    loadCheckout();
  }, [toast, router]);

  const selectedDeliveryOption = useMemo(
    () => DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) || DELIVERY_OPTIONS[0],
    [deliveryMethod]
  );

  const deliveryFee = selectedDeliveryOption.fee;

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const total = subtotal + deliveryFee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError("");

    try {
      const finalAddress =
        deliveryMethod === "pickup"
          ? address.trim()
            ? `${address} (Pengambilan: Ambil di Toko)`
            : "Ambil Sendiri di Workshop Cannie Gift"
          : address;

      const customer = await createGuestCustomerProfile({
        name,
        phone,
        email: email || undefined,
        address: finalAddress,
      });

      const order = await createOrder({
        customerId: customer.id,
        customerName: name,
        customerPhone: phone,
        customerEmail: email || undefined,
        deliveryMethod,
        deliveryAddress: finalAddress,
        paymentMethod,
        greetingFrom: greetingFrom.trim() || undefined,
        greetingTo: greetingTo.trim() || undefined,
        greetingMessage: greetingMessage.trim() || undefined,
        notes: notes.trim() || undefined,
        deliveryFee,
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          selectedWrap: item.selectedWrap,
          addOns: item.selectedAddOns,
        })),
      });

      saveInvoiceSnapshot({
        orderId: order.id,
        customerName: name,
        customerPhone: phone,
        customerEmail: email || undefined,
        deliveryAddress: finalAddress,
        deliveryMethod,
        paymentMethod,
        greetingFrom: greetingFrom.trim() || undefined,
        greetingTo: greetingTo.trim() || undefined,
        greetingMessage: greetingMessage.trim() || undefined,
        notes: notes.trim() || undefined,
        deliveryFee,
        subtotal,
        total,
        createdAt: new Date().toISOString(),
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity,
          selectedWrap: item.selectedWrap,
          addOns: item.selectedAddOns,
        })),
      });

      // JIKA METODE PEMBAYARAN ADALAH QRIS (MIDTRANS SNAP)
      if (paymentMethod === "qris") {
        try {
          const snapRes = await fetch("/api/payment/create-snap-token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: order.id,
              grossAmount: total,
              customerDetails: {
                firstName: name,
                email: email || undefined,
                phone: phone,
                address: finalAddress,
              },
              itemDetails: [
                ...items.map((item) => ({
                  id: item.productId,
                  name: item.name,
                  price: item.unitPrice,
                  quantity: item.quantity,
                })),
                ...(deliveryFee > 0
                  ? [
                      {
                        id: "delivery-fee",
                        name: `Ongkir (${selectedDeliveryOption.name})`,
                        price: deliveryFee,
                        quantity: 1,
                      },
                    ]
                  : []),
              ],
            }),
          });

          const snapData = await snapRes.json();

          if (!snapRes.ok || !snapData.token) {
            console.warn("Midtrans Snap belum aktif atau error:", snapData.error);
            clearGuestCart();
            toast(
              snapData.error || "Midtrans Sandbox belum aktif. Order tersimpan sebagai pending.",
              "info"
            );
            router.replace(`/order-success?order=${order.id}&pending=true`);
            return;
          }

          // Munculkan popup Midtrans Snap jika script sudah terpasang
          if (typeof window !== "undefined" && window.snap) {
            window.snap.pay(snapData.token, {
              onSuccess: async () => {
                try {
                  await fetch("/api/payment/verify-payment", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ orderId: order.id }),
                  });
                } catch (verifyErr) {
                  console.warn("Gagal auto verify:", verifyErr);
                }
                clearGuestCart();
                toast("Pembayaran berhasil diterima!", "success");
                router.replace(`/order-success?order=${order.id}&paid=true`);
              },
              onPending: () => {
                clearGuestCart();
                toast("Menunggu pembayaran diselesaikan.", "info");
                router.replace(`/order-success?order=${order.id}&pending=true`);
              },
              onError: (err) => {
                console.error("Snap error:", err);
                clearGuestCart();
                toast("Pembayaran belum berhasil.", "error");
                router.replace(`/order-success?order=${order.id}&pending=true`);
              },
              onClose: () => {
                clearGuestCart();
                toast("Popup ditutup. Anda dapat menyelesaikan pembayaran nanti.", "info");
                router.replace(`/order-success?order=${order.id}&pending=true`);
              },
            });
            setSubmitting(false);
            return;
          } else if (snapData.redirect_url) {
            clearGuestCart();
            window.location.href = snapData.redirect_url;
            return;
          }
        } catch (midtransError: unknown) {
          console.warn("Kendala memanggil Midtrans:", midtransError);
          clearGuestCart();
          toast("Pesanan dibuat. Silakan selesaikan pembayaran ke Admin.", "info");
          router.replace(`/order-success?order=${order.id}&pending=true`);
          return;
        }
      }

      // Default untuk Bank Transfer Manual
      clearGuestCart();
      router.replace(`/order-success?order=${order.id}&method=manual`);
    } catch (submitError) {
      console.error("Gagal membuat order:", submitError);
      setError("Order belum berhasil dibuat. Silakan coba lagi.");
      toast("Order belum berhasil dibuat. Silakan coba lagi.", "error");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fffaf0] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="h-8 w-48 animate-pulse rounded-xl bg-gray-200" />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-3xl bg-white/80 p-6 shadow-sm" />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-3xl bg-white/80 p-6 shadow-sm lg:col-span-4" />
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#fffaf0] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#d4af37]/30 bg-white p-8 text-center shadow-lg sm:p-12">
          <span className="text-4xl">🌸</span>
          <h1 className="mt-4 text-xl font-bold text-[#003f52] sm:text-2xl">
            Keranjang Belanja Masih Kosong
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Silakan pilih bouquet terlebih dahulu dari katalog sebelum melanjutkan checkout.
          </p>
          <Link
            href="/catalog"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#003f52] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition hover:bg-[#00526b] active:scale-95 touch-manipulation"
          >
            <span>Jelajahi Katalog</span>
            <span>→</span>
          </Link>
        </div>
      </main>
    );
  }

  const isProduction = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
  const snapScriptUrl = isProduction
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "";

  return (
    <main className="min-h-screen bg-[#fffaf0] pb-24 text-gray-800">
      {clientKey && (
        <Script
          src={snapScriptUrl}
          data-client-key={clientKey}
          strategy="lazyOnload"
        />
      )}
      {/* Top Header & Back Navigation */}
      <section className="border-b border-[#d4af37]/20 bg-white/80 px-4 py-3 sm:py-4 backdrop-blur-xs sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200/90 bg-white px-3.5 py-2 text-xs font-bold text-[#003f52] shadow-2xs transition hover:border-[#d4af37] hover:bg-[#fffaf0] hover:text-[#9b7b12] active:scale-95 touch-manipulation"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-[#003f52]/10 text-[#003f52]">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </span>
            <span>Kembali ke Keranjang</span>
          </Link>

          <span className="text-xs font-bold text-[#003f52] sm:text-sm">
            ✦ Checkout Pemesanan ✦
          </span>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#003f52]">
            Informasi & Pembayaran Pesanan
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Lengkapi detail pengiriman, pesan kartu ucapan, dan pilih metode pembayaranmu.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Formulir Checkout */}
          <div className="space-y-6 lg:col-span-8">
            {/* 1. DATA PENERIMA */}
            <div className="rounded-3xl border border-[#d4af37]/25 bg-white p-5 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003f52] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-sm sm:text-base font-bold text-[#003f52]">
                  Data Pemesan & Penerima
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Nama Lengkap Pemesan *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Jessica Wijaya"
                    className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Nomor WhatsApp / HP *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                  <span className="mt-1 block text-[10px] text-gray-400">
                    Untuk konfirmasi pesanan & pengiriman invoice WhatsApp
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    {deliveryMethod === "pickup"
                      ? "Alamat Pemesan (Opsional untuk Pickup)"
                      : "Alamat Lengkap Pengiriman *"}
                  </label>
                  <textarea
                    required={deliveryMethod !== "pickup"}
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      deliveryMethod === "pickup"
                        ? "Nama jalan / kota tempat tinggal (opsional)"
                        : "Nama jalan, nomor rumah/gedung, RT/RW, kelurahan, kecamatan, kota..."
                    }
                    className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>
              </div>
            </div>

            {/* 2. METODE PENGIRIMAN */}
            <div className="rounded-3xl border border-[#d4af37]/25 bg-white p-5 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003f52] text-xs font-bold text-white">
                  2
                </span>
                <h2 className="text-sm sm:text-base font-bold text-[#003f52]">
                  Pilih Metode Pengiriman
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {DELIVERY_OPTIONS.map((opt) => {
                  const isSelected = deliveryMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start justify-between rounded-2xl border p-4 transition active:scale-98 touch-manipulation ${
                        isSelected
                          ? "border-[#003f52] bg-[#003f52]/5 ring-1 ring-[#003f52]"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="delivery_method"
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => setDeliveryMethod(opt.id)}
                          className="mt-1 h-4 w-4 border-gray-300 text-[#003f52] focus:ring-[#003f52]"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-gray-900">
                              {opt.name}
                            </span>
                            {opt.badge && (
                              <span className="rounded-full bg-[#d4af37]/20 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#856708]">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-gray-500">
                            {opt.description}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs sm:text-sm font-bold text-[#003f52] shrink-0 pl-2">
                        {opt.fee === 0 ? "Gratis (Rp 0)" : `Rp ${opt.fee.toLocaleString("id-ID")}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. KARTU UCAPAN (GREETING CARD - FREE) */}
            <div className="rounded-3xl border border-[#d4af37]/35 bg-gradient-to-br from-white via-[#fffaf0] to-white p-5 sm:p-7 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#d4af37]/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#9b7b12] text-xs font-bold text-white">
                    3
                  </span>
                  <h2 className="text-sm sm:text-base font-bold text-[#003f52]">
                    Kartu Ucapan Buket (Greeting Card)
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Include Gratis
                </span>
              </div>

              <p className="mt-2 text-[11px] text-gray-500">
                Florist kami akan menuliskan pesan ucapan ini dengan rapi di kartu ucapan eksklusif Cannie Gift:
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Dari (From)
                  </label>
                  <input
                    type="text"
                    value={greetingFrom}
                    onChange={(e) => setGreetingFrom(e.target.value)}
                    placeholder="Contoh: Jessica & Teman-teman"
                    className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Untuk (To)
                  </label>
                  <input
                    type="text"
                    value={greetingTo}
                    onChange={(e) => setGreetingTo(e.target.value)}
                    placeholder="Contoh: Clarissa S.Ked"
                    className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Isi Pesan Ucapan (Message)
                  </label>
                  <textarea
                    rows={3}
                    value={greetingMessage}
                    onChange={(e) => setGreetingMessage(e.target.value)}
                    placeholder="Contoh: Selamat atas kelulusannya! Semoga ilmunya berkah dan sukses selalu menemanimu..."
                    className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                  />
                </div>
              </div>
            </div>

            {/* 4. METODE PEMBAYARAN */}
            <div className="rounded-3xl border border-[#d4af37]/25 bg-white p-5 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003f52] text-xs font-bold text-white">
                  4
                </span>
                <h2 className="text-sm sm:text-base font-bold text-[#003f52]">
                  Pilih Metode Pembayaran
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {PAYMENT_OPTIONS.map((opt) => {
                  const isSelected = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start justify-between rounded-2xl border p-4 transition active:scale-98 touch-manipulation ${
                        isSelected
                          ? "border-[#003f52] bg-[#003f52]/5 ring-1 ring-[#003f52]"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="payment_method"
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => setPaymentMethod(opt.id)}
                          className="mt-1 h-4 w-4 border-gray-300 text-[#003f52] focus:ring-[#003f52]"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-gray-900">
                              {opt.name}
                            </span>
                            {opt.badge && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-800">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-gray-500">
                            {opt.description}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Catatan Tambahan */}
              <div className="mt-5 border-t border-gray-100 pt-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Catatan Tambahan untuk Florist / Kurir (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Mohon dikirim sebelum jam 1 siang / titip di resepsionis..."
                  className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none transition focus:border-[#003f52] focus:ring-1 focus:ring-[#003f52]"
                />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan & Konfirmasi */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl border border-[#d4af37]/35 bg-white p-5 sm:p-6 shadow-xl shadow-[#003f52]/5 lg:sticky lg:top-24">
              <h3 className="text-base font-bold text-[#003f52]">
                Ringkasan Pesanan
              </h3>

              {/* Rincian Item */}
              <div className="mt-4 max-h-72 overflow-y-auto divide-y divide-gray-100 pr-1">
                {items.map((item) => (
                  <div key={item.cartItemId} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-[#fffaf0]">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs">
                            🌸
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-xs font-bold text-gray-900">
                          {item.name}
                        </h4>
                        <span className="block text-[10px] text-gray-500">
                          Wrap: {item.selectedWrap}
                        </span>

                        {item.selectedAddOns.length > 0 && (
                          <span className="block text-[10px] text-[#9b7b12]">
                            Add-on: {item.selectedAddOns.map((a) => a.name).join(", ")}
                          </span>
                        )}

                        <div className="mt-1 flex items-baseline justify-between text-xs">
                          <span className="text-gray-500">{item.quantity}x</span>
                          <span className="font-bold text-[#003f52]">
                            Rp {(item.unitPrice * item.quantity).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Perhitungan Biaya */}
              <div className="mt-5 space-y-2.5 border-t border-gray-100 pt-4 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal Buket</span>
                  <span className="font-bold text-gray-900">
                    Rp {subtotal.toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Ongkos Kirim ({selectedDeliveryOption.name})</span>
                  <span className="font-bold text-gray-900">
                    {deliveryFee === 0 ? "Gratis" : `Rp ${deliveryFee.toLocaleString("id-ID")}`}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Kartu Ucapan</span>
                  <span className="font-bold text-emerald-700">Gratis (Include)</span>
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-3 text-sm">
                  <span className="font-bold text-gray-900">Total Pembayaran</span>
                  <span className="text-lg font-black text-[#003f52]">
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#003f52] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#003f52]/20 transition duration-300 hover:bg-[#00526b] hover:shadow-xl active:scale-98 touch-manipulation disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Memproses Pesanan...</span>
                  </span>
                ) : (
                  <>
                    <span>Konfirmasi & Buat Pesanan</span>
                    <span>→</span>
                  </>
                )}
              </button>

              <p className="mt-4 text-center text-[10px] text-gray-400">
                Dengan menekan tombol di atas, pesananmu akan diteruskan langsung ke sistem Florist Cannie Gift.
              </p>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
