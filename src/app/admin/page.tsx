"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { createCategory, deleteCategory, getCategories } from "@/services/categoryService";
import { createProduct, deleteProduct, getAdminProducts, updateProduct } from "@/services/productService";
import { getAdminOrders, getOrderInvoiceNumber, updateOrderStatus, updatePaymentStatus, type AdminOrder } from "@/services/orderService";
import { clearGuestCart } from "@/services/guestCartService";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import { useToast } from "@/components/ui/ToastProvider";
import * as XLSX from "xlsx";

const blankProduct = {
  name: "",
  description: "",
  price: "",
  image_url: "",
  category_id: "",
  is_active: true,
};

function formatWhatsAppNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export default function AdminPage() {
  const router = useRouter();
  const { toast, confirm } = useToast();

  // Active Tab
  const [activeTab, setActiveTab] = useState<"orders" | "products">("orders");

  // Orders state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [updatingPaymentOrderId, setUpdatingPaymentOrderId] = useState<string | null>(null);

  // Products & Categories state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(blankProduct);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  // Common state
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // File input reset helper
  useEffect(() => {
    if (!imageFile) {
      const input = document.querySelector('input[type="file"]') as HTMLInputElement | null;
      if (input) input.value = "";
    }
  }, [imageFile]);

  // Initial Auth & Data Load
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || user.app_metadata?.role !== "admin") {
          router.replace("/login");
          return;
        }

        // Hapus sisa keranjang untuk akun admin
        clearGuestCart();

        const [p, c, o] = await Promise.all([
          getAdminProducts(),
          getCategories(),
          getAdminOrders().catch((err) => {
            console.warn("Gagal memuat pesanan admin:", err);
            return [] as AdminOrder[];
          }),
        ]);

        if (isMounted) {
          setProducts(p);
          setCategories(c);
          setOrders(o);
          setForm((f) => ({ ...f, category_id: f.category_id || c[0]?.id || "" }));
          setLoading(false);
          setOrdersLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          setError("Gagal memuat data dashboard admin.");
          toast("Gagal memuat data dashboard admin.", "error");
          setLoading(false);
          setOrdersLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [router, toast]);

  // Background auto-refresh pesanan setiap 30 detik
  useEffect(() => {
    if (activeTab !== "orders") return;
    const interval = window.setInterval(async () => {
      try {
        const fresh = await getAdminOrders();
        setOrders(fresh);
      } catch {
        // silent polling
      }
    }, 30000);

    return () => window.clearInterval(interval);
  }, [activeTab]);

  // Refresh Orders helper
  async function refreshOrders() {
    setOrdersLoading(true);
    try {
      const freshOrders = await getAdminOrders();
      setOrders(freshOrders);
      toast("Daftar pesanan berhasil diperbarui.", "info");
    } catch (err) {
      console.error(err);
      toast("Gagal memuat ulang pesanan.", "error");
    } finally {
      setOrdersLoading(false);
    }
  }

  // ── Export helper ────────────────────────────────────────────────────────────
  const buildExportRows = useCallback(
    (source: AdminOrder[]) =>
      source.flatMap((order) => {
        const customerName = order.customer_name || order.customers?.name || "Guest";
        const customerPhone = order.customer_phone || order.customers?.phone || "-";
        const customerEmail = order.customer_email || order.customers?.email || "-";
        const orderDate = new Intl.DateTimeFormat("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }).format(new Date(order.created_at));
        const deliveryLabel =
          order.delivery_method === "pickup"
            ? "Ambil di Toko"
            : order.delivery_method === "regular"
            ? "Kurir Reguler"
            : "Kurir Instan";
        const paymentLabel =
          order.payment_method === "bank_transfer" ? "Transfer Bank" : "QRIS";

        if (!order.order_items || order.order_items.length === 0) {
          return [
            {
              "No. Invoice": getOrderInvoiceNumber(order),
              Tanggal: orderDate,
              Status: order.order_status,
              Nama: customerName,
              "No. WA": customerPhone,
              Email: customerEmail,
              "Pengiriman": deliveryLabel,
              "Pembayaran": paymentLabel,
              "Alamat Pengiriman": order.delivery_address || "-",
              "Nama Produk": "-",
              "Qty": 0,
              "Harga Satuan": 0,
              "Subtotal Item": 0,
              "Ongkir": Number(order.delivery_fee) || 0,
              "Total Pesanan": Number(order.total) || 0,
              "Wrap": "-",
              "Add-on": "-",
              "Dari (Kartu)": order.greeting_from || "-",
              "Untuk (Kartu)": order.greeting_to || "-",
              "Pesan (Kartu)": order.greeting_message || "-",
              "Catatan": order.notes || "-",
            },
          ];
        }

        return order.order_items.map((item, idx) => ({
          "No. Invoice": getOrderInvoiceNumber(order),
          Tanggal: orderDate,
          Status: order.order_status,
          Nama: customerName,
          "No. WA": customerPhone,
          Email: customerEmail,
          "Pengiriman": deliveryLabel,
          "Pembayaran": paymentLabel,
          "Alamat Pengiriman": order.delivery_address || "-",
          "Nama Produk": item.product_name,
          "Qty": item.quantity,
          "Harga Satuan": Number(item.unit_price),
          "Subtotal Item": Number(item.subtotal),
          "Ongkir": idx === 0 ? Number(order.delivery_fee) || 0 : 0,
          "Total Pesanan": idx === 0 ? Number(order.total) || 0 : 0,
          "Wrap": item.selected_wrap || "-",
          "Add-on":
            item.add_ons && item.add_ons.length > 0
              ? item.add_ons.map((a) => a.name).join(", ")
              : "-",
          "Dari (Kartu)": idx === 0 ? order.greeting_from || "-" : "",
          "Untuk (Kartu)": idx === 0 ? order.greeting_to || "-" : "",
          "Pesan (Kartu)": idx === 0 ? order.greeting_message || "-" : "",
          "Catatan": idx === 0 ? order.notes || "-" : "",
        }));
      }),
    []
  );

  function exportCSV() {
    const rows = buildExportRows(filteredOrders);
    if (rows.length === 0) return toast("Tidak ada data untuk diekspor.", "info");
    const headers = Object.keys(rows[0]);
    const csvContent =
      [headers.join(",")]
        .concat(
          rows.map((row) =>
            headers
              .map((h) => {
                const val = String((row as Record<string, unknown>)[h] ?? "");
                return val.includes(",") || val.includes('"') || val.includes("\n")
                  ? `"${val.replace(/"/g, '""')}"`
                  : val;
              })
              .join(",")
          )
        )
        .join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cannie-gift-orders-${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Data berhasil diekspor ke CSV.", "success");
  }

  function exportXLSX() {
    const rows = buildExportRows(filteredOrders);
    if (rows.length === 0) return toast("Tidak ada data untuk diekspor.", "info");
    const worksheet = XLSX.utils.json_to_sheet(rows);
    // Auto-width kolom berdasarkan isi terpanjang
    const colWidths = Object.keys(rows[0]).map((key) => ({
      wch: Math.max(
        key.length,
        ...rows.map((r) => String((r as Record<string, unknown>)[key] ?? "").length)
      ),
    }));
    worksheet["!cols"] = colWidths;
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pesanan");
    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `cannie-gift-orders-${dateStr}.xlsx`);
    toast("Data berhasil diekspor ke Excel (.xlsx).", "success");
  }
  // ── End export ───────────────────────────────────────────────────────────────

  // Handle Order Status Update
  async function handleStatusChange(orderId: string, newStatus: string) {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                order_status: newStatus,
                payment_status:
                  newStatus === "processing" || newStatus === "completed"
                    ? "paid"
                    : newStatus === "cancelled"
                    ? "failed"
                    : o.payment_status,
              }
            : o
        )
      );
      toast(`Status pesanan berhasil diubah menjadi ${newStatus}.`, "success");
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Gagal memperbarui status pesanan.";
      toast(msg, "error");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  // Handle Payment Status Update
  async function handlePaymentStatusChange(orderId: string, newPaymentStatus: string) {
    setUpdatingPaymentOrderId(orderId);
    try {
      await updatePaymentStatus(orderId, newPaymentStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, payment_status: newPaymentStatus } : o))
      );
      toast(
        `Status pembayaran berhasil diubah menjadi ${newPaymentStatus === "paid" ? "Lunas" : newPaymentStatus}.`,
        "success"
      );
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Gagal memperbarui status pembayaran.";
      toast(msg, "error");
    } finally {
      setUpdatingPaymentOrderId(null);
    }
  }

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Filter status
      if (statusFilter !== "all" && order.order_status !== statusFilter) {
        return false;
      }
      // Filter search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const invoiceNum = getOrderInvoiceNumber(order).toLowerCase();
        const matchInvoice = order.id.toLowerCase().includes(q) || invoiceNum.includes(q);
        const name = order.customer_name || order.customers?.name || "";
        const phone = order.customer_phone || order.customers?.phone || "";
        const matchName = name.toLowerCase().includes(q);
        const matchPhone = phone.toLowerCase().includes(q);
        const matchItem = order.order_items?.some((i) =>
          i.product_name.toLowerCase().includes(q)
        ) ?? false;
        return matchInvoice || matchName || matchPhone || matchItem;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  // Metrics
  const metrics = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.order_status === "pending").length;
    const processing = orders.filter((o) => o.order_status === "processing").length;
    const completed = orders.filter((o) => o.order_status === "completed").length;
    const revenue = orders
      .filter((o) => o.order_status !== "cancelled")
      .reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    return { total, pending, processing, completed, revenue };
  }, [orders]);

  // Product actions
  async function saveProduct(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!editingId && !imageFile) {
      setError("Pilih gambar produk terlebih dahulu.");
      return;
    }
    if (
      imageFile &&
      (!["image/webp", "image/jpeg", "image/png"].includes(imageFile.type) ||
        imageFile.size > 2 * 1024 * 1024)
    ) {
      setError("Gunakan WebP, JPG, atau PNG dengan ukuran maksimal 2 MB.");
      return;
    }

    try {
      let imageUrl = form.image_url;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop()?.toLowerCase() || "webp";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(path, imageFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: imageFile.type,
          });
        if (uploadError) throw uploadError;
        imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }

      const input = {
        ...form,
        image_url: imageUrl,
        price: Number(form.price),
        description: form.description || null,
      };

      if (editingId) {
        await updateProduct(editingId, input);
        toast("Produk berhasil diperbarui.", "success");
      } else {
        await createProduct(input);
        toast("Produk berhasil ditambahkan.", "success");
      }

      setProducts(await getAdminProducts());
      setForm({ ...blankProduct, category_id: categories[0]?.id || "" });
      setImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      setEditingId(null);
      setMessage("Produk berhasil disimpan.");
    } catch (e) {
      console.error(e);
      setError("Produk gagal disimpan. Pastikan bucket product-images sudah tersedia.");
      toast("Produk gagal disimpan.", "error");
    }
  }

  async function saveCategory(e: FormEvent) {
    e.preventDefault();
    try {
      await createCategory(categoryName, categoryDescription);
      setCategories(await getCategories());
      setCategoryName("");
      setCategoryDescription("");
      setMessage("Kategori berhasil ditambahkan.");
      toast("Kategori berhasil ditambahkan.", "success");
    } catch (e) {
      console.error(e);
      setError("Kategori gagal disimpan.");
      toast("Kategori gagal disimpan.", "error");
    }
  }

  async function removeProduct(item: Product) {
    if (!(await confirm(`Hapus produk ${item.name} secara permanen?`))) return;
    try {
      await deleteProduct(item.id);
      setProducts(await getAdminProducts());
      setMessage("Produk berhasil dihapus dari database.");
      toast("Produk berhasil dihapus dari database.", "success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Produk gagal dihapus.");
      toast(e instanceof Error ? e.message : "Produk gagal dihapus.", "error");
    }
  }

  async function removeCategory(item: Category) {
    if (!(await confirm(`Hapus kategori ${item.name}?`))) return;
    try {
      await deleteCategory(item.id);
      setCategories(await getCategories());
      setMessage("Kategori berhasil dihapus.");
      toast("Kategori berhasil dihapus.", "success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kategori gagal dihapus.");
      toast(e instanceof Error ? e.message : "Kategori gagal dihapus.", "error");
    }
  }

  async function toggleProductActive(item: Product) {
    try {
      await updateProduct(item.id, { is_active: !item.is_active });
      setProducts(await getAdminProducts());
      const msg = `Produk berhasil ${item.is_active ? "dinonaktifkan" : "diaktifkan"}.`;
      setMessage(msg);
      toast(msg, "info");
    } catch {
      setError("Status produk gagal diubah.");
      toast("Status produk gagal diubah.", "error");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#fffaf0] p-6 text-gray-600">
        <span className="h-8 w-8 animate-spin rounded-full border-3 border-[#003f52] border-t-transparent" />
        <p className="mt-4 text-sm font-medium">Memuat panel admin Cannie Gift...</p>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#fffaf0] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#d4af37]/25 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#003f52] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Admin Panel
              </span>
              <span className="text-xs text-gray-500">Cannie Gift Management</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#003f52]">
              Dashboard Administrator
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-600">
              Pantau pesanan masuk secara real-time dan kelola katalog bouquet.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-gray-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition active:scale-95 touch-manipulation ${
              activeTab === "orders"
                ? "bg-[#003f52] text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span>Pesanan Masuk</span>
            {metrics.pending > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                {metrics.pending} Baru
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition active:scale-95 touch-manipulation ${
              activeTab === "products"
                ? "bg-[#003f52] text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span>Katalog & Kategori Produk ({products.length})</span>
          </button>
        </div>

        {/* TAB 1: PESANAN MASUK (ORDERS) */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-6">
            {/* Metrics Overview Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-2xs">
                <span className="text-[11px] font-semibold text-gray-500 uppercase">Total Pesanan</span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#003f52]">{metrics.total}</p>
                <span className="text-[10px] text-gray-400">Semua pesanan tercatat</span>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5 shadow-2xs">
                <span className="text-[11px] font-semibold text-amber-800 uppercase">Perlu Diproses</span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-amber-900">{metrics.pending}</p>
                <span className="text-[10px] text-amber-700">Status pending</span>
              </div>

              <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 sm:p-5 shadow-2xs">
                <span className="text-[11px] font-semibold text-sky-800 uppercase">Sedang Dirangkai</span>
                <p className="mt-1 text-xl sm:text-2xl font-extrabold text-sky-900">{metrics.processing}</p>
                <span className="text-[10px] text-sky-700">Status diproses</span>
              </div>

              <div className="rounded-2xl border border-[#d4af37]/40 bg-[#fffaf0] p-4 sm:p-5 shadow-2xs">
                <span className="text-[11px] font-semibold text-[#9b7b12] uppercase">Nilai Transaksi Aktif</span>
                <p className="mt-1 text-lg sm:text-2xl font-extrabold text-[#003f52]">
                  Rp {metrics.revenue.toLocaleString("id-ID")}
                </p>
                <span className="text-[10px] text-gray-500">Kecuali dibatalkan</span>
              </div>
            </div>

            {/* Controls Bar: Search, Status Filter, Refresh */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
              {/* Search */}
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, WhatsApp, bouquet, atau No. Invoice..."
                  className="w-full rounded-xl border border-gray-300 py-2 pl-9 pr-3 text-xs sm:text-sm text-gray-900 outline-none focus:border-[#003f52]"
                />
              </div>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { key: "all", label: "Semua", count: orders.length },
                  { key: "pending", label: "Pending", count: metrics.pending },
                  { key: "processing", label: "Diproses", count: metrics.processing },
                  { key: "completed", label: "Selesai", count: metrics.completed },
                  {
                    key: "cancelled",
                    label: "Batal",
                    count: orders.filter((o) => o.order_status === "cancelled").length,
                  },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setStatusFilter(pill.key)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 touch-manipulation ${
                      statusFilter === pill.key
                        ? "bg-[#003f52] text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {pill.label} ({pill.count})
                  </button>
                ))}
              </div>

              {/* Refresh button */}
              <button
                type="button"
                onClick={refreshOrders}
                disabled={ordersLoading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 transition hover:bg-gray-50 active:scale-95 touch-manipulation disabled:opacity-50"
              >
                <svg
                  className={`h-3.5 w-3.5 ${ordersLoading ? "animate-spin" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{ordersLoading ? "Memuat..." : "Refresh"}</span>
              </button>

              {/* Export buttons */}
              <div className="flex items-center gap-1.5 border-l border-gray-200 pl-2">
                <button
                  type="button"
                  onClick={exportCSV}
                  disabled={filteredOrders.length === 0}
                  title="Export data pesanan yang tampil ke file CSV"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 active:scale-95 touch-manipulation disabled:opacity-40"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>CSV</span>
                </button>

                <button
                  type="button"
                  onClick={exportXLSX}
                  disabled={filteredOrders.length === 0}
                  title="Export data pesanan yang tampil ke file Excel (.xlsx)"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-300 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 active:scale-95 touch-manipulation disabled:opacity-40"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Excel</span>
                </button>
              </div>
            </div>

            {/* Orders Cards List */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-2xs">
                <p className="text-sm font-semibold text-gray-700">Tidak ada pesanan yang sesuai.</p>
                <p className="mt-1 text-xs text-gray-500">
                  {searchQuery || statusFilter !== "all"
                    ? "Coba ubah kata kunci pencarian atau filter status pesanan."
                    : "Belum ada pesanan masuk dari pelanggan."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const invoiceNumber = getOrderInvoiceNumber(order);
                  const customer = order.customers;
                  const customerName = order.customer_name || customer?.name || "Guest";
                  const customerPhone = order.customer_phone || customer?.phone || "";
                  const customerEmail = order.customer_email || customer?.email || "";
                  const formattedPhone = customerPhone ? formatWhatsAppNumber(customerPhone) : "";
                  const orderDate = new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(order.created_at));

                  const statusColors: Record<string, string> = {
                    pending: "bg-amber-100 text-amber-800 border-amber-300",
                    processing: "bg-sky-100 text-sky-800 border-sky-300",
                    completed: "bg-emerald-100 text-emerald-800 border-emerald-300",
                    cancelled: "bg-red-100 text-red-800 border-red-300",
                  };

                  const waChatHref = customerPhone
                    ? `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(
                        `Halo Kak ${customerName}! 🌸\nKami dari tim *Cannie Gift* Official mengonfirmasi pesanan *${invoiceNumber}* Anda.\n\nStatus pesanan: *${order.order_status.toUpperCase()}*.\nTotal: Rp ${Number(order.total).toLocaleString("id-ID")}.\n\nApakah ada pesan khusus untuk kartu ucapan bouquet Anda? ✨`
                      )}`
                    : null;

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#d4af37]/25 bg-white p-5 sm:p-6 shadow-sm transition hover:shadow-md"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm sm:text-base font-extrabold text-[#003f52]">
                            {invoiceNumber}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                              statusColors[order.order_status] || "bg-gray-100 text-gray-800 border-gray-300"
                            }`}
                          >
                            {order.order_status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span>Waktu: {orderDate}</span>
                        </div>
                      </div>

                      {/* Main Grid: Customer info & Items breakdown */}
                      <div className="mt-4 grid gap-5 lg:grid-cols-[1.1fr_1.4fr]">
                        {/* Customer & Delivery Column */}
                        <div className="rounded-xl bg-[#fffaf0]/60 p-4 border border-[#d4af37]/20 text-xs space-y-2.5">
                          <div>
                            <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[10px]">
                              Pemesan:
                            </span>
                            <p className="font-bold text-gray-900 text-sm">{customerName}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-gray-600">WhatsApp: <strong>{customerPhone || "-"}</strong></span>
                            {waChatHref && (
                              <a
                                href={waChatHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-95 touch-manipulation"
                              >
                                <svg className="h-3 w-3 fill-currentColor" viewBox="0 0 24 24">
                                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.062-2.147-.549-1.859-.781-3.053-2.673-3.145-2.798-.093-.125-.758-1.009-.758-1.926 0-.916.48-1.368.652-1.554.172-.186.377-.233.502-.233.126 0 .252.001.362.007.116.006.27-.044.423.323.157.377.536 1.309.584 1.405.048.096.08.209.016.335-.064.126-.096.205-.192.316-.096.112-.203.25-.29.336-.096.096-.197.2-.085.392.112.193.498.822 1.069 1.332.735.656 1.355.86 1.547.956.192.096.305.08.417-.048.112-.128.48-.56.608-.752.128-.192.256-.16.432-.096.176.064 1.121.528 1.313.624.192.096.32.144.368.224.048.08.048.464-.096.869z" />
                                </svg>
                                <span>Chat WA Pemesan</span>
                              </a>
                            )}
                          </div>

                          {customerEmail && (
                            <p className="text-gray-600">Email: {customerEmail}</p>
                          )}

                          {/* Delivery & Payment Badges */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                              🚚 {order.delivery_method === "pickup" ? "Ambil di Toko" : (order.delivery_method === "regular" ? "Kurir Reguler" : "Kurir Instan")}
                            </span>
                            <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              💳 {order.payment_method === "bank_transfer" ? "Transfer Bank" : "QRIS"}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                order.payment_status === "paid"
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                                  : order.payment_status === "failed"
                                  ? "bg-red-50 border-red-300 text-red-800"
                                  : "bg-amber-50 border-amber-300 text-amber-800"
                              }`}
                            >
                              💰 {order.payment_status === "paid" ? "Lunas" : order.payment_status === "failed" ? "Gagal" : "Belum Bayar"}
                            </span>
                          </div>

                          <div className="border-t border-[#d4af37]/20 pt-2">
                            <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[10px]">
                              Alamat Pengiriman:
                            </span>
                            <p className="mt-0.5 text-gray-800 leading-relaxed whitespace-pre-line">
                              {order.delivery_address}
                            </p>
                          </div>

                          {/* Greeting Card Box */}
                          {(order.greeting_from || order.greeting_to || order.greeting_message) && (
                            <div className="border-t border-[#d4af37]/20 pt-2">
                              <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[10px]">
                                💌 Kartu Ucapan Buket:
                              </span>
                              <div className="mt-1 rounded-xl bg-white p-2.5 border border-[#d4af37]/30 text-gray-800 space-y-1">
                                <p><strong className="text-gray-900">Dari:</strong> {order.greeting_from || "-"}</p>
                                <p><strong className="text-gray-900">Untuk:</strong> {order.greeting_to || "-"}</p>
                                {order.greeting_message && (
                                  <p className="italic text-gray-700 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                                    &ldquo;{order.greeting_message}&rdquo;
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {order.notes && (
                            <div className="border-t border-[#d4af37]/20 pt-2">
                              <span className="font-bold uppercase tracking-wider text-[#9b7b12] text-[10px]">
                                Catatan Khusus:
                              </span>
                              <p className="mt-0.5 italic text-gray-700 bg-amber-50/70 p-2 rounded-lg border border-amber-200/60">
                                &ldquo;{order.notes}&rdquo;
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Items & Total Column */}
                        <div className="flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                              Item Pesanan ({order.order_items?.length || 0})
                            </span>
                            <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                              {order.order_items?.map((item) => (
                                <div
                                  key={item.id}
                                  className="p-3 text-xs bg-white hover:bg-gray-50/50"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-bold text-[#003f52]">{item.product_name}</p>

                                      {/* Wrap & Addon Badges */}
                                      <div className="mt-1 flex flex-wrap items-center gap-1">
                                        {item.selected_wrap && (
                                          <span className="rounded bg-[#003f52]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#003f52]">
                                            🎨 Wrap: {item.selected_wrap}
                                          </span>
                                        )}
                                        {item.add_ons && item.add_ons.length > 0 && (
                                          item.add_ons.map((addon, aIdx) => (
                                            <span
                                              key={aIdx}
                                              className="rounded bg-[#d4af37]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#856708]"
                                            >
                                              {addon.id === "chocolate" ? "🍫" : "🧸"} {addon.name}
                                            </span>
                                          ))
                                        )}
                                      </div>

                                      <p className="mt-1 text-[11px] text-gray-500">
                                        {item.quantity} × Rp {Number(item.unit_price).toLocaleString("id-ID")}
                                      </p>
                                    </div>
                                    <span className="font-bold text-gray-800 shrink-0">
                                      Rp {Number(item.subtotal).toLocaleString("id-ID")}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Pricing summary & Action Buttons */}
                          <div className="mt-4 border-t border-gray-100 pt-3">
                            <div className="flex justify-between text-xs text-gray-600">
                              <span>Subtotal + Ongkir ({order.delivery_fee ? `Rp ${Number(order.delivery_fee).toLocaleString("id-ID")}` : "Flat"}):</span>
                              <span className="font-bold text-sm text-[#003f52]">
                                Rp {Number(order.total).toLocaleString("id-ID")}
                              </span>
                            </div>

                            {/* Status Changer & Quick Actions Toolbar */}
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                {order.order_status === "pending" && (
                                  <button
                                    type="button"
                                    disabled={updatingOrderId === order.id}
                                    onClick={() => handleStatusChange(order.id, "processing")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-sky-700 active:scale-95 touch-manipulation disabled:opacity-50"
                                  >
                                    <span>⚡ Proses Pesanan</span>
                                  </button>
                                )}

                                {order.order_status === "processing" && (
                                  <button
                                    type="button"
                                    disabled={updatingOrderId === order.id}
                                    onClick={() => handleStatusChange(order.id, "completed")}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-95 touch-manipulation disabled:opacity-50"
                                  >
                                    <span>✓ Tandai Selesai</span>
                                  </button>
                                )}

                                {order.order_status !== "cancelled" && order.order_status !== "completed" && (
                                  <button
                                    type="button"
                                    disabled={updatingOrderId === order.id}
                                    onClick={async () => {
                                      if (await confirm(`Batalkan pesanan ${invoiceNumber}?`)) {
                                        handleStatusChange(order.id, "cancelled");
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 active:scale-95 touch-manipulation disabled:opacity-50"
                                  >
                                    <span>Batalkan</span>
                                  </button>
                                )}

                                <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-200">
                                  <span className="text-[11px] font-medium text-gray-500">Status:</span>
                                  <select
                                    value={order.order_status}
                                    disabled={updatingOrderId === order.id}
                                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                    className="rounded-xl border border-gray-300 bg-white px-2 py-1.5 text-xs font-semibold text-gray-800 outline-none transition focus:border-[#003f52] active:scale-95 touch-manipulation disabled:opacity-50"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="processing">Diproses</option>
                                    <option value="completed">Selesai</option>
                                    <option value="cancelled">Dibatalkan</option>
                                  </select>
                                </div>

                                <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-200">
                                  <span className="text-[11px] font-medium text-gray-500">Bayar:</span>
                                  <select
                                    value={order.payment_status || "pending"}
                                    disabled={updatingPaymentOrderId === order.id}
                                    onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                                    className={`rounded-xl border px-2 py-1.5 text-xs font-semibold outline-none transition active:scale-95 touch-manipulation disabled:opacity-50 ${
                                      order.payment_status === "paid"
                                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                        : order.payment_status === "failed"
                                        ? "border-red-300 bg-red-50 text-red-800"
                                        : "border-amber-300 bg-amber-50 text-amber-800"
                                    }`}
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Lunas</option>
                                    <option value="failed">Gagal</option>
                                  </select>
                                </div>
                              </div>

                              <Link
                                href={`/admin/invoice/${order.id}`}
                                target="_blank"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#003f52] bg-white px-3 py-1.5 text-xs font-bold text-[#003f52] shadow-2xs transition hover:bg-[#003f52] hover:text-white active:scale-95 touch-manipulation"
                              >
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                <span>Buka Lembar Kerja & Invoice</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KATALOG & KATEGORI PRODUK */}
        {activeTab === "products" && (
          <div className="mt-6 space-y-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              {/* Form Tambah/Edit Produk */}
              <form onSubmit={saveProduct} className="rounded-2xl border border-[#d4af37]/25 bg-white p-5 sm:p-6 shadow-sm">
                <h2 className="text-lg sm:text-xl font-bold text-[#003f52]">
                  {editingId ? "Edit Produk Bouquet" : "Tambah Produk Bouquet Baru"}
                </h2>

                <label className="mt-5 block text-xs sm:text-sm font-semibold text-gray-700">
                  Nama Produk
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                  />
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs sm:text-sm font-semibold text-gray-700">
                    Harga (Rp)
                    <input
                      required
                      min="0"
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                    />
                  </label>

                  <label className="text-xs sm:text-sm font-semibold text-gray-700">
                    Kategori
                    <select
                      required
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="mt-4 block text-xs sm:text-sm font-semibold text-gray-700">
                  Gambar Produk
                  <input
                    required={!editingId}
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    ref={imageInputRef}
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                    className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-xs text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-[#003f52] file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  <span className="mt-1 block text-[11px] text-gray-500">
                    Format WebP, JPG, atau PNG (Maks 2 MB).
                  </span>
                </label>

                <label className="mt-4 block text-xs sm:text-sm font-semibold text-gray-700">
                  Deskripsi Produk
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                  />
                </label>

                <label className="mt-4 flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="h-4 w-4 rounded text-[#003f52]"
                  />
                  <span>Produk aktif dan tampil di katalog</span>
                </label>

                <div className="mt-5 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#003f52] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition hover:bg-[#00566d] active:scale-98 touch-manipulation"
                  >
                    {editingId ? "Simpan Perubahan" : "Tambah Produk"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setForm({ ...blankProduct, category_id: categories[0]?.id || "" });
                        setImageFile(null);
                      }}
                      className="rounded-xl border border-gray-300 px-4 py-3 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* Form Tambah Kategori */}
              <form onSubmit={saveCategory} className="h-fit rounded-2xl border border-[#d4af37]/25 bg-white p-5 sm:p-6 shadow-sm">
                <h2 className="text-lg sm:text-xl font-bold text-[#003f52]">Tambah Kategori</h2>
                <input
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Nama kategori"
                  className="mt-4 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                />
                <textarea
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  placeholder="Deskripsi (opsional)"
                  rows={2}
                  className="mt-3 w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-[#003f52]"
                />
                <button
                  type="submit"
                  className="mt-3 w-full rounded-xl border border-[#003f52] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#003f52] transition hover:bg-[#003f52] hover:text-white active:scale-98 touch-manipulation"
                >
                  Simpan Kategori
                </button>

                <div className="mt-6 border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Kategori Tersedia ({categories.length})
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {categories.map((c) => (
                      <div key={c.id} className="flex items-center justify-between text-xs bg-gray-50 p-2.5 rounded-lg">
                        <span className="font-semibold text-gray-800">{c.name}</span>
                        <button
                          type="button"
                          onClick={() => removeCategory(c)}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </div>

            {/* Tabel Daftar Produk */}
            <section className="rounded-2xl border border-[#d4af37]/25 bg-white p-5 sm:p-6 shadow-sm">
              <h2 className="text-lg sm:text-xl font-bold text-[#003f52]">
                Daftar Produk ({products.length})
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
                  <thead className="border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="pb-3">Produk</th>
                      <th className="pb-3">Harga</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 font-bold text-[#003f52]">{item.name}</td>
                        <td className="py-3.5 text-gray-700">
                          Rp {Number(item.price).toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              item.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {item.is_active ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setForm({
                                name: item.name,
                                description: item.description ?? "",
                                price: String(item.price),
                                image_url: item.image_url,
                                category_id: item.category_id,
                                is_active: item.is_active,
                              });
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="mr-3 font-semibold text-[#003f52] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleProductActive(item)}
                            className="mr-3 font-semibold text-amber-700 hover:underline"
                          >
                            {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProduct(item)}
                            className="font-semibold text-red-600 hover:underline"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Alert info banner */}
            {(message || error) && (
              <div className="mt-4">
                {message && <p className="rounded-xl bg-green-50 p-3 text-xs text-green-800">{message}</p>}
                {error && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
