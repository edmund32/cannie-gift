"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getInvoiceSnapshot, getOrderById, getOrderInvoiceNumber, InvoiceData } from "@/services/orderService";

type InvoiceOrderItemRow = {
  product_id?: string | null;
  product_name?: string;
  quantity?: number;
  unit_price?: number;
  subtotal?: number;
  selected_wrap?: string | null;
  add_ons?: InvoiceData["items"][number]["addOns"];
};

export default function InvoicePage() {
  const params = useParams();
  const orderId = (typeof params?.id === "string" ? params.id : "") || "";
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [paymentStatus, setPaymentStatus] = useState<string>("unpaid");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (!orderId) {
        if (isMounted) setLoading(false);
        return;
      }

      // 1. Coba ambil dari snapshot sessionStorage (saat baru checkout)
      const snapshot = getInvoiceSnapshot(orderId);
      if (snapshot && isMounted) {
        setInvoice(snapshot);
      }

      // 2. Ambil data realtime & nomor invoice resmi dari Supabase
      try {
        const orderData = await getOrderById(orderId);
        if (orderData && isMounted) {
          const invNum = getOrderInvoiceNumber(orderData);
          setInvoiceNumber(invNum);
          
          const invObj = Array.isArray(orderData.invoices) ? orderData.invoices[0] : orderData.invoices;
          setPaymentStatus(invObj?.status || (orderData.order_status === "completed" || orderData.order_status === "processing" ? "paid" : "unpaid"));

          // Jika session tidak ada, construct invoice dari data Supabase
          if (!snapshot) {
            setInvoice({
              orderId: orderData.id,
              customerName: orderData.customer_name || "Pelanggan Cannie Gift",
              customerPhone: orderData.customer_phone || "-",
              customerEmail: orderData.customer_email || undefined,
              deliveryAddress: orderData.delivery_address || "-",
              deliveryMethod: orderData.delivery_method,
              paymentMethod: orderData.payment_method,
              greetingFrom: orderData.greeting_from || undefined,
              greetingTo: orderData.greeting_to || undefined,
              greetingMessage: orderData.greeting_message || undefined,
              notes: orderData.notes || undefined,
              deliveryFee: Number(orderData.delivery_fee) || 0,
              subtotal: Number(orderData.subtotal) || 0,
              total: Number(orderData.total) || 0,
              createdAt: orderData.created_at,
              items: (orderData.order_items || []).map((i: InvoiceOrderItemRow) => ({
                productId: i.product_id || "",
                productName: i.product_name,
                quantity: i.quantity,
                unitPrice: Number(i.unit_price),
                subtotal: Number(i.subtotal),
                selectedWrap: i.selected_wrap,
                addOns: i.add_ons,
              })),
            });
          }
        }
      } catch (err) {
        console.warn("Gagal mengambil data pesanan dari database:", err);
      }

      if (isMounted) setLoading(false);
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [orderId]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const formattedDate = invoice?.createdAt
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(new Date(invoice.createdAt))
    : new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
      }).format(new Date());

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#fffaf0] p-6 text-gray-600">
        <p className="text-sm sm:text-base">Memuat invoice pesanan...</p>
      </main>
    );
  }

  if (!invoice && !orderId) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#fffaf0] px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-[#003f52]">Invoice Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-gray-600">ID pesanan tidak valid atau belum tersedia.</p>
        <Link
          href="/catalog"
          className="mt-6 rounded-xl bg-[#003f52] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00566d]"
        >
          Kembali ke Katalog
        </Link>
      </main>
    );
  }

  const displayInvoiceNumber = invoiceNumber || `INV-${(invoice?.orderId || orderId).slice(0, 8).toUpperCase()}`;
  const customerName = invoice?.customerName || "Pelanggan Cannie Gift";
  const customerPhone = invoice?.customerPhone || "-";
  const customerEmail = invoice?.customerEmail || "-";
  const deliveryAddress = invoice?.deliveryAddress || "Alamat tercatat di sistem Cannie Gift";
  const items = invoice?.items || [];
  const subtotal = invoice?.subtotal || 0;
  const deliveryFee = invoice?.deliveryFee || 0;
  const total = invoice?.total || (subtotal + deliveryFee);
  const isPaid = paymentStatus === "paid";

  return (
    <div className="min-h-screen bg-neutral-100/70 py-6 sm:py-10 text-gray-800 print:bg-white print:py-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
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

      {/* Top Action Bar (hidden on print) */}
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between px-4">
        <Link
          href={`/order-success?order=${orderId || invoice?.orderId || ""}`}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-[#003f52] shadow-2xs transition hover:border-[#d4af37] hover:bg-[#fffaf0] active:scale-95 touch-manipulation"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-[#003f52] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#00566d] active:scale-95 touch-manipulation"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Invoice Paper (A4-proportioned container) */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200/80 bg-white p-6 sm:p-10 shadow-lg print:border-none print:shadow-none print:p-0">
        {/* Letterhead Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[#d4af37]/30 pb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9b7b12]">
              Official Receipt & Invoice
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#003f52]">
              Cannie Gift
            </h1>
            <p className="mt-1 text-xs text-gray-500">Handcrafted Bouquets & Custom Gift Studio</p>
            <p className="mt-0.5 text-xs text-gray-500">
              Jl. Esumawijaya, Gg. Pananjung Kp. Sindang Barang, Bogor • WA: +62 899-9331-910
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span
              className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold tracking-wider ${
                isPaid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
              }`}
            >
              {isPaid ? "✓ PEMBAYARAN LUNAS" : "MENUNGGU PEMBAYARAN"}
            </span>
            <div className="mt-2 text-xs text-gray-500">
              <p>No. Invoice: <span className="font-mono font-bold text-gray-800">{displayInvoiceNumber}</span></p>
              <p className="mt-0.5">Tanggal: <span className="font-medium text-gray-700">{formattedDate}</span></p>
            </div>
          </div>
        </div>

        {/* Customer & Delivery Information */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 rounded-xl bg-[#fffaf0]/60 p-4 border border-[#d4af37]/20">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#9b7b12]">Ditagihkan Kepada:</h2>
            <p className="mt-1 text-sm font-bold text-gray-900">{customerName}</p>
            <p className="text-xs text-gray-600">WhatsApp: {customerPhone}</p>
            {customerEmail && customerEmail !== "-" && (
              <p className="text-xs text-gray-600">Email: {customerEmail}</p>
            )}
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#9b7b12]">Alamat Pengiriman:</h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-700 whitespace-pre-line">{deliveryAddress}</p>
            {invoice?.notes && (
              <p className="mt-2 text-xs italic text-gray-500">Catatan: &ldquo;{invoice.notes}&rdquo;</p>
            )}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="mt-6 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#003f52] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk / Bouquet</th>
                <th className="px-4 py-3 text-center font-semibold">Qty</th>
                <th className="px-4 py-3 text-right font-semibold">Harga</th>
                <th className="px-4 py-3 text-right font-semibold">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length > 0 ? (
                items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-gray-900">
                      <div className="font-medium">{item.productName}</div>
                      {item.selectedWrap && (
                        <div className="text-[11px] text-gray-500">Wrap: {item.selectedWrap}</div>
                      )}
                      {item.addOns && item.addOns.length > 0 && (
                        <div className="text-[11px] text-[#9b7b12]">
                          + {item.addOns.map((a) => a.name).join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      Rp {item.unitPrice.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                      Rp {item.subtotal.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-gray-500">
                    Detail produk pesanan {displayInvoiceNumber}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Greeting Card Box */}
        {(invoice?.greetingFrom || invoice?.greetingTo || invoice?.greetingMessage) && (
          <div className="mt-6 rounded-xl border border-[#d4af37]/30 bg-[#fffaf0] p-4 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-[#9b7b12]">
              💌 Kartu Ucapan (Greeting Card):
            </h3>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-700">
              <p><strong>Dari:</strong> {invoice.greetingFrom || "-"}</p>
              <p><strong>Untuk:</strong> {invoice.greetingTo || "-"}</p>
            </div>
            {invoice.greetingMessage && (
              <p className="mt-2 italic text-gray-800 bg-white/80 p-2.5 rounded-lg border border-gray-100">
                &ldquo;{invoice.greetingMessage}&rdquo;
              </p>
            )}
          </div>
        )}

        {/* Summary Calculation */}
        <div className="mt-6 flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal Produk</span>
              <span className="font-medium text-gray-800">Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Ongkos Kirim (Flat)</span>
              <span className="font-medium text-gray-800">Rp {deliveryFee.toLocaleString("id-ID")}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between text-sm sm:text-base font-bold text-[#003f52]">
              <span>Total Pembayaran</span>
              <span>Rp {total.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>

        {/* Footer & Authenticity Notes */}
        <div className="mt-10 border-t border-dashed border-gray-300 pt-6 text-center text-[11px] sm:text-xs text-gray-500">
          <p className="font-medium text-[#003f52]">
            Terima kasih telah mempercayakan kebahagiaan momen berharga Anda kepada Cannie Gift.
          </p>
          <p className="mt-1">
            Dokumen ini dicetak otomatis dan sah sebagai bukti invoice pembayaran (Simulasi Checkout).
          </p>
          <p className="mt-1 font-mono text-[10px] text-gray-400">
            ID Referensi: {orderId || invoice?.orderId || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
