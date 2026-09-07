"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getOrderById, getOrderInvoiceNumber, AdminOrder } from "@/services/orderService";

function formatWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export default function AdminInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const orderId = (typeof params?.id === "string" ? params.id : "") || "";

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || user.app_metadata?.role !== "admin") {
          router.replace("/login");
          return;
        }

        if (!orderId) {
          if (isMounted) setLoading(false);
          return;
        }

        const data = await getOrderById(orderId);
        if (isMounted) {
          setOrder(data as unknown as AdminOrder);
          setLoading(false);
        }
      } catch (err) {
        console.error("Gagal memuat invoice admin:", err);
        if (isMounted) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [orderId, router]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleCopyGreeting = () => {
    if (!order?.greeting_message) return;
    const fullText = `Dari: ${order.greeting_from || "-"}\nUntuk: ${order.greeting_to || "-"}\n\n"${order.greeting_message}"`;
    navigator.clipboard.writeText(fullText);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#fffaf0] p-6 text-gray-600">
        <span className="h-8 w-8 animate-spin rounded-full border-3 border-[#003f52] border-t-transparent" />
        <p className="mt-4 text-sm font-medium">Memuat lembar kerja & invoice pesanan internal...</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#fffaf0] px-4 py-12 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 max-w-md shadow-sm">
          <h1 className="text-xl font-bold text-red-600">Pesanan Tidak Ditemukan</h1>
          <p className="mt-2 text-xs sm:text-sm text-gray-600">
            ID pesanan <code className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-800">{orderId}</code> tidak tercatat di database Cannie Gift.
          </p>
          <Link
            href="/admin"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#003f52] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00566d]"
          >
            ? Kembali ke Dashboard Admin
          </Link>
        </div>
      </main>
    );
  }

  const invoiceNumber = getOrderInvoiceNumber(order);
  const customerName = order.customer_name || order.customers?.name || "Guest";
  const customerPhone = order.customer_phone || order.customers?.phone || "-";
  const customerEmail = order.customer_email || order.customers?.email || "-";
  const formattedPhone = customerPhone !== "-" ? formatWhatsAppNumber(customerPhone) : "";

  const orderDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(order.created_at));

  const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    pending: { bg: "bg-amber-100 border-amber-300", text: "text-amber-900", label: "MENUNGGU PROSES" },
    processing: { bg: "bg-sky-100 border-sky-300", text: "text-sky-900", label: "SEDANG DIRANGKAI" },
    completed: { bg: "bg-emerald-100 border-emerald-300", text: "text-emerald-900", label: "SELESAI / TERKIRIM" },
    cancelled: { bg: "bg-red-100 border-red-300", text: "text-red-900", label: "DIBATALKAN" },
  };

  const currentStatus = statusColors[order.order_status] || {
    bg: "bg-gray-100 border-gray-300",
    text: "text-gray-800",
    label: order.order_status.toUpperCase(),
  };

  const invoiceObj = Array.isArray(order.invoices) ? order.invoices[0] : order.invoices;
  const isPaid = invoiceObj?.status === "paid" || order.order_status === "completed" || order.order_status === "processing";

  const waChatHref = formattedPhone
    ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(
        `Halo Kak ${customerName}! ??\nKami dari tim *Cannie Gift* Official mengenai pesanan *${invoiceNumber}*.\n\nStatus pesanan: *${order.order_status.toUpperCase()}*.\nTotal: Rp ${Number(order.total).toLocaleString("id-ID")}.\n\nAda yang ingin dipastikan untuk detail buket atau pengirimannya? ?`
      )}`
    : null;

  return (
    <div className="min-h-screen bg-neutral-100/80 py-6 sm:py-10 text-gray-800 print:bg-white print:py-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            background-color: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          header, footer, nav, .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Action Bar (Hidden when printed) */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-xs font-bold text-[#003f52] shadow-2xs transition hover:bg-gray-50 active:scale-95 touch-manipulation"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali ke Dashboard Admin</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {waChatHref && (
            <a
              href={waChatHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-95 touch-manipulation"
            >
              <svg className="h-4 w-4 fill-currentColor" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.062-2.147-.549-1.859-.781-3.053-2.673-3.145-2.798-.093-.125-.758-1.009-.758-1.926 0-.916.48-1.368.652-1.554.172-.186.377-.233.502-.233.126 0 .252.001.362.007.116.006.27-.044.423.323.157.377.536 1.309.584 1.405.048.096.08.209.016.335-.064.126-.096.205-.192.316-.096.112-.203.25-.29.336-.096.096-.197.2-.085.392.112.193.498.822 1.069 1.332.735.656 1.355.86 1.547.956.192.096.305.08.417-.048.112-.128.48-.56.608-.752.128-.192.256-.16.432-.096.176.064 1.121.528 1.313.624.192.096.32.144.368.224.048.08.048.464-.096.869z" />
              </svg>
              <span>Chat WhatsApp Pemesan</span>
            </a>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-[#003f52] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#00566d] active:scale-95 touch-manipulation"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Cetak Lembar Kerja / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet (A4 format) */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-gray-300 bg-white p-6 sm:p-10 shadow-lg print:border-none print:shadow-none print:p-0">
        {/* Header Lembar Kerja Internal */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b-2 border-[#003f52] pb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md bg-[#003f52] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              LEMBAR KERJA & INVOICE INTERNAL
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#003f52]">
              Cannie Gift Studio
            </h1>
            <p className="text-xs text-gray-600 font-medium">Boutique Florist & Handcrafted Gift</p>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Jl. Esumawijaya, Gg. Pananjung Kp. Sindang Barang, Bogor | WA: +62 899-9331-910
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1.5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">No. Invoice Resmi</span>
              <p className="font-mono text-xl sm:text-2xl font-black text-[#003f52] tracking-wide">
                {invoiceNumber}
              </p>
            </div>
            <p className="text-[11px] text-gray-500 font-mono">ID Order: {order.id}</p>
            <p className="text-xs text-gray-700 font-medium">{orderDate}</p>

            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end pt-1">
              <span className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-extrabold ${currentStatus.bg} ${currentStatus.text}`}>
                {currentStatus.label}
              </span>
              <span className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-extrabold ${isPaid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                {isPaid ? "? LUNAS (PAID)" : "BELUM LUNAS"}
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Data Pelanggan & Pengiriman */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-[#fffaf0]/40 p-4 text-xs">
          <div className="space-y-2">
            <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[11px]">
              ?? Data Pemesan:
            </span>
            <p className="text-sm font-extrabold text-gray-900">{customerName}</p>
            <p className="text-gray-700">No. WhatsApp: <strong className="font-semibold text-gray-900">{customerPhone}</strong></p>
            <p className="text-gray-700">Email: {customerEmail}</p>
            <div className="pt-1">
              <span className="inline-block rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                Metode Bayar: {order.payment_method === "bank_transfer" ? "Transfer Bank Manual" : "QRIS (Midtrans)"}
              </span>
            </div>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-gray-200 pt-3 md:pt-0 md:pl-4">
            <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[11px]">
              ?? Alamat & Pengiriman:
            </span>
            <div className="inline-block">
              <span className="rounded bg-sky-100 text-sky-900 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                {order.delivery_method === "pickup"
                  ? "Ambil Sendiri di Studio"
                  : order.delivery_method === "regular"
                  ? "Kurir Reguler (Rp 12.000)"
                  : "Kurir Instan (Rp 20.000)"}
              </span>
            </div>
            <p className="text-gray-800 whitespace-pre-line leading-relaxed font-medium bg-white p-2.5 rounded-lg border border-gray-200">
              {order.delivery_address || "-"}
            </p>
          </div>
        </div>

        {/* Section 2: Khusus Florist (Kartu Ucapan & Catatan) */}
        {(order.greeting_from || order.greeting_to || order.greeting_message || order.notes) && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-xs space-y-3">
            {(order.greeting_from || order.greeting_to || order.greeting_message) && (
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-amber-900 text-[11px]">
                    ?? Detail Kartu Ucapan Bouquet (Wajib Disalin ke Kartu Fisik):
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGreeting}
                    className="no-print rounded-lg bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-300 transition"
                  >
                    {copiedMessage ? "? Tersalin!" : "Salin Pesan"}
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <p className="rounded bg-white p-2 border border-amber-100">
                    <strong className="text-gray-900">Dari:</strong> {order.greeting_from || "-"}
                  </p>
                  <p className="rounded bg-white p-2 border border-amber-100">
                    <strong className="text-gray-900">Untuk:</strong> {order.greeting_to || "-"}
                  </p>
                </div>
                {order.greeting_message && (
                  <div className="mt-2 rounded-lg bg-white p-3 border border-amber-200 text-gray-800 italic leading-relaxed text-sm">
                    &ldquo;{order.greeting_message}&rdquo;
                  </div>
                )}
              </div>
            )}

            {order.notes && (
              <div className="border-t border-amber-200/60 pt-2">
                <span className="font-bold uppercase tracking-wider text-amber-900 text-[11px]">
                  ?? Catatan Khusus dari Pemesan:
                </span>
                <p className="mt-1 font-medium italic text-gray-800 bg-white p-2.5 rounded-lg border border-amber-200">
                  {order.notes}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Section 3: Rincian Produk Bouquet & Kustomisasi */}
        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Rincian Bouquet & Add-on ({order.order_items?.length || 0} Item)
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold uppercase text-[10px]">
                  <th className="p-3 w-8 text-center">No</th>
                  <th className="p-3">Bouquet / Produk</th>
                  <th className="p-3">Kustomisasi (Florist Note)</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Harga Satuan</th>
                  <th className="p-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(!order.order_items || order.order_items.length === 0) ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500 italic">
                      Tidak ada detail item pesanan tercatat.
                    </td>
                  </tr>
                ) : (
                  order.order_items.map((item, idx) => (
                    <tr key={item.id || idx} className="hover:bg-gray-50/50">
                      <td className="p-3 text-center font-medium text-gray-500">{idx + 1}</td>
                      <td className="p-3 font-bold text-[#003f52] text-sm">
                        {item.product_name}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.selected_wrap ? (
                            <span className="rounded bg-[#003f52]/10 border border-[#003f52]/20 px-2 py-0.5 text-[11px] font-bold text-[#003f52]">
                              ?? Wrap: {item.selected_wrap}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Wrap standar</span>
                          )}

                          {item.add_ons && item.add_ons.length > 0 && (
                            item.add_ons.map((addon, aIdx) => (
                              <span
                                key={aIdx}
                                className="rounded bg-[#d4af37]/20 border border-[#d4af37]/30 px-2 py-0.5 text-[11px] font-bold text-[#856708]"
                              >
                                {addon.id === "chocolate" ? "??" : "??"} {addon.name}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-center font-bold text-gray-900">{item.quantity}</td>
                      <td className="p-3 text-right text-gray-700">
                        Rp {Number(item.unit_price).toLocaleString("id-ID")}
                      </td>
                      <td className="p-3 text-right font-bold text-gray-900">
                        Rp {Number(item.subtotal).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Ringkasan Pembayaran */}
        <div className="mt-4 flex justify-end">
          <div className="w-full sm:w-80 rounded-xl bg-gray-50 p-4 border border-gray-200 text-xs space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal Produk:</span>
              <span className="font-semibold text-gray-800">
                Rp {Number(order.subtotal).toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Ongkos Kirim:</span>
              <span className="font-semibold text-gray-800">
                {order.delivery_fee ? `Rp ${Number(order.delivery_fee).toLocaleString("id-ID")}` : "Gratis (Ambil Toko)"}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between items-center text-sm font-extrabold text-[#003f52]">
              <span>TOTAL TAGIHAN:</span>
              <span className="text-base font-black">
                Rp {Number(order.total).toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        {/* Section 5: Lembar Checklist Florist & Quality Control */}
        <div className="mt-8 border-t-2 border-dashed border-gray-300 pt-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-700">
            <div>
              <span className="font-bold uppercase tracking-wider text-gray-800 text-[10px]">
                Checklist Produksi Florist:
              </span>
              <ul className="mt-2 space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-gray-400 inline-block" />
                  <span>Bunga dirangkai sesuai foto & request pelanggan</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-gray-400 inline-block" />
                  <span>Warna wrap ({order.order_items?.[0]?.selected_wrap || "standar"}) & pita satin terpasang rapi</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-gray-400 inline-block" />
                  <span>Kartu ucapan ditulis & dicek ulang kebenaran nama/pesan</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-gray-400 inline-block" />
                  <span>Add-on disertakan (Coklat / Boneka jika ada)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-gray-400 inline-block" />
                  <span>Foto hasil buket dikirim ke pelanggan sebelum dikirim</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col justify-between border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0 md:pl-6">
              <span className="font-bold uppercase tracking-wider text-gray-800 text-[10px]">
                Tanda Tangan & Verifikasi:
              </span>
              <div className="mt-6 flex items-end justify-between gap-4 text-center">
                <div>
                  <div className="h-12 border-b border-gray-400 w-28 mx-auto" />
                  <p className="mt-1 text-[11px] font-medium text-gray-600">Florist Perangkai</p>
                </div>
                <div>
                  <div className="h-12 border-b border-gray-400 w-28 mx-auto" />
                  <p className="mt-1 text-[11px] font-medium text-gray-600">Admin / Quality Control</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer print note */}
        <div className="mt-8 border-t border-gray-200 pt-3 text-center text-[10px] text-gray-400">
          Lembar Kerja Internal Cannie Gift Studio � Dicetak secara otomatis dari Sistem Admin � {invoiceNumber}
        </div>
      </div>
    </div>
  );
}
