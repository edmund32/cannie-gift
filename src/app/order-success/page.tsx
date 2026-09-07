"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getInvoiceSnapshot, getOrderById, getOrderInvoiceNumber, InvoiceData } from "@/services/orderService";

function formatWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export default function OrderSuccessPage() {
  const [orderId, setOrderId] = useState("");
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("order") ?? "";
      const paid = params.get("paid") === "true";
      setOrderId(id);
      setIsPaid(paid);
      if (typeof window !== "undefined") {
        setOrigin(window.location.origin);
        if (id) {
          setInvoice(getInvoiceSnapshot(id));
          getOrderById(id).then((ord) => {
            if (ord) {
              setInvoiceNumber(getOrderInvoiceNumber(ord));
            }
          }).catch(() => {});
        }
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const orderNumber = (orderId || invoice?.orderId || "").slice(0, 8).toUpperCase();
  const displayInvoiceNumber = invoiceNumber || `#INV-${orderNumber}`;
  const customerName = invoice?.customerName || "Kak";
  const customerPhone = invoice?.customerPhone || "";
  const deliveryAddress = invoice?.deliveryAddress || "Alamat pengiriman";
  const invoiceUrl = origin && orderId ? `${origin}/invoice/${orderId}` : `/invoice/${orderId}`;

  const waMessage = useMemo(() => {
    const itemsText = invoice?.items?.length
      ? invoice.items
          .map((item) => {
            const wrapText = item.selectedWrap ? ` [Wrap: ${item.selectedWrap}]` : "";
            const addonsText = item.addOns?.length
              ? ` + ${item.addOns.map((a) => a.name).join(", ")}`
              : "";
            return `• ${item.productName}${wrapText}${addonsText} (${item.quantity}x) - Rp ${(
              item.unitPrice * item.quantity
            ).toLocaleString("id-ID")}`;
          })
          .join("\n")
      : "• Bouquet Custom Cannie Gift";

    const greetingText =
      invoice?.greetingFrom || invoice?.greetingTo || invoice?.greetingMessage
        ? `\n💌 *Kartu Ucapan:*
Dari: ${invoice.greetingFrom || "-"}
Untuk: ${invoice.greetingTo || "-"}
Pesan: "${invoice.greetingMessage || "-"}"\n`
        : "";

    const subtotalText = invoice?.subtotal
      ? `Rp ${invoice.subtotal.toLocaleString("id-ID")}`
      : "-";
    const deliveryFeeText = invoice?.deliveryFee !== undefined
      ? invoice.deliveryFee === 0
        ? "Gratis (Ambil di Toko)"
        : `Rp ${invoice.deliveryFee.toLocaleString("id-ID")}`
      : "-";
    const totalText = invoice?.total
      ? `Rp ${invoice.total.toLocaleString("id-ID")}`
      : "-";
    const paymentText =
      invoice?.paymentMethod === "bank_transfer"
        ? "Transfer Bank Manual"
        : "QRIS (Semua E-Wallet / Bank)";

    const paymentStatusText = isPaid
      ? "✅ LUNAS (Midtrans)"
      : invoice?.paymentMethod === "bank_transfer"
      ? "⏳ Menunggu Transfer Bank Manual"
      : "⏳ Menunggu Pembayaran QRIS";

    return `Halo ${customerName}! 🌸
Terima kasih telah berbelanja di *Cannie Gift*.
Pesanan Anda *${displayInvoiceNumber}* telah berhasil dikonfirmasi dan tercatat.
${greetingText}
📦 *Detail Pesanan:*
${itemsText}

*Subtotal:* ${subtotalText}
*Ongkir:* ${deliveryFeeText}
*Metode Pembayaran:* ${paymentText}
*Status Pembayaran:* ${paymentStatusText}
*Total Pembayaran:* ${totalText}

📍 *Alamat Pengiriman:*
${deliveryAddress}

📄 *Lihat & Unduh Invoice PDF Resmi:*
${invoiceUrl}

Salam hangat,
*Cannie Gift Official* ✨`;
  }, [customerName, displayInvoiceNumber, invoice, deliveryAddress, invoiceUrl, isPaid]);

  const waHref = customerPhone
    ? `https://api.whatsapp.com/send?phone=${formatWhatsAppNumber(
        customerPhone
      )}&text=${encodeURIComponent(waMessage)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(waMessage)}`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.warn("Gagal menyalin pesan:", e);
    }
  };

  return (
    <main className="flex-1 bg-[#fffaf0] px-4 py-8 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl">
        {/* Success Header Card */}
        <div className="rounded-3xl border border-[#d4af37]/25 bg-white p-6 sm:p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl sm:text-3xl text-emerald-700">
            ✓
          </div>
          <p className="mt-4 sm:mt-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#9b7b12]">
            Cannie Gift
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#003f52]">
            Pesanan Berhasil Dibuat!
          </h1>
          <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-gray-600">
            Terima kasih! Pesanan Anda telah tercatat dan invoice resmi telah disiapkan.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {displayInvoiceNumber && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 px-3.5 py-1.5 text-xs text-gray-600">
                <span>Nomor Invoice:</span>
                <span className="font-mono font-bold text-[#003f52]">{displayInvoiceNumber}</span>
              </div>
            )}

            {isPaid ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Status: Pembayaran Lunas ✓</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-1.5 text-xs font-bold text-amber-800">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Status: Menunggu Pembayaran</span>
              </div>
            )}
          </div>

          {/* WhatsApp Invoice Simulation Box */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/50 text-left shadow-xs">
            {/* WhatsApp Card Header */}
            <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-base">
                  💬
                </span>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold leading-none">
                    Simulasi Invoice WhatsApp
                  </h2>
                  <p className="mt-1 text-[11px] text-emerald-100">
                    Otomatis dikirim ke WhatsApp pemesan
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-100">
                Terkirim (Simulasi)
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {customerPhone && (
                <div className="mb-3 flex items-center justify-between text-xs text-gray-600">
                  <span>
                    Tujuan:{" "}
                    <strong className="text-gray-800">{customerPhone}</strong>{" "}
                    ({customerName})
                  </span>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    ✓ Status Aktif
                  </span>
                </div>
              )}

              {/* Simulated WhatsApp Chat Bubble */}
              <div className="relative rounded-2xl rounded-tl-none border border-emerald-200/70 bg-white p-3.5 sm:p-4 shadow-2xs">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003f52] text-[10px] font-bold text-white">
                    CG
                  </div>
                  <span className="text-xs font-bold text-gray-800">Cannie Gift Official</span>
                  <span className="ml-auto text-[10px] text-gray-400">Baru saja</span>
                </div>

                <div className="whitespace-pre-line text-xs sm:text-[13px] leading-relaxed text-gray-700 font-sans">
                  {waMessage}
                </div>

                <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-gray-400">
                  <span>Terkirim</span>
                  <span className="text-sky-500 font-bold">✓✓</span>
                </div>
              </div>

              {/* Actions for WhatsApp and PDF */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-98 touch-manipulation text-center"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.062-2.147-.549-1.859-.781-3.053-2.673-3.145-2.798-.093-.125-.758-1.009-.758-1.926 0-.916.48-1.368.652-1.554.172-.186.377-.233.502-.233.126 0 .252.001.362.007.116.006.27-.044.423.323.157.377.536 1.309.584 1.405.048.096.08.209.016.335-.064.126-.096.205-.192.316-.096.112-.203.25-.29.336-.096.096-.197.2-.085.392.112.193.498.822 1.069 1.332.735.656 1.355.86 1.547.956.192.096.305.08.417-.048.112-.128.48-.56.608-.752.128-.192.256-.16.432-.096.176.064 1.121.528 1.313.624.192.096.32.144.368.224.048.08.048.464-.096.869z" />
                  </svg>
                  <span>Buka di WhatsApp</span>
                </a>

                <Link
                  href={`/invoice/${orderId || invoice?.orderId || ""}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#003f52] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-[#00566d] active:scale-98 touch-manipulation text-center"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Lihat & Unduh Invoice PDF</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="mt-2.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 active:scale-98 touch-manipulation"
              >
                {copied ? "✓ Teks Pesan WhatsApp Berhasil Disalin!" : "📋 Salin Teks Format WhatsApp"}
              </button>
            </div>
          </div>

          {/* Return button */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <Link
              href="/catalog"
              className="inline-block rounded-xl border border-gray-300 bg-white px-6 py-3 text-xs sm:text-sm font-bold text-[#003f52] shadow-2xs transition hover:border-[#d4af37] hover:bg-[#fffaf0] active:scale-95 touch-manipulation"
            >
              Kembali Belanja Bouquet Lainnya
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
