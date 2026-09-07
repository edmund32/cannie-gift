import { supabase } from "@/lib/supabase";

export type OrderAddOn = {
  id: string;
  name: string;
  price: number;
};

export type OrderItemInput = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  selectedWrap?: string;
  addOns?: OrderAddOn[];
};

export type InvoiceItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  selectedWrap?: string;
  addOns?: OrderAddOn[];
};

export type InvoiceData = {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  deliveryMethod?: string;
  paymentMethod?: string;
  greetingFrom?: string;
  greetingTo?: string;
  greetingMessage?: string;
  notes?: string;
  deliveryFee: number;
  subtotal: number;
  total: number;
  createdAt: string;
  items: InvoiceItem[];
};

const LAST_ORDER_KEY = "cannie_last_order";

export function saveInvoiceSnapshot(data: InvoiceData): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(data));
    sessionStorage.setItem(`${LAST_ORDER_KEY}_${data.orderId}`, JSON.stringify(data));
  } catch (error) {
    console.warn("Gagal menyimpan snapshot invoice ke sessionStorage:", error);
  }
}

export function getInvoiceSnapshot(orderId?: string): InvoiceData | null {
  if (typeof window === "undefined") return null;
  try {
    if (orderId) {
      const byId = sessionStorage.getItem(`${LAST_ORDER_KEY}_${orderId}`);
      if (byId) return JSON.parse(byId) as InvoiceData;
    }
    const last = sessionStorage.getItem(LAST_ORDER_KEY);
    if (last) {
      const parsed = JSON.parse(last) as InvoiceData;
      if (!orderId || parsed.orderId === orderId) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn("Gagal membaca snapshot invoice dari sessionStorage:", error);
  }
  return null;
}

export type CreateOrderInput = {
  customerId?: string | null;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  deliveryMethod: string;
  deliveryAddress: string;
  paymentMethod?: string;
  greetingFrom?: string;
  greetingTo?: string;
  greetingMessage?: string;
  notes?: string;
  deliveryFee: number;
  items: OrderItemInput[];
};

export async function createOrder(input: CreateOrderInput) {
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const total = subtotal + input.deliveryFee;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: input.customerId || null,
      customer_name: input.customerName || null,
      customer_phone: input.customerPhone || null,
      customer_email: input.customerEmail || null,
      delivery_method: input.deliveryMethod,
      delivery_address: input.deliveryAddress,
      payment_method: input.paymentMethod || "qris",
      greeting_from: input.greetingFrom || null,
      greeting_to: input.greetingTo || null,
      greeting_message: input.greetingMessage || null,
      notes: input.notes || null,
      subtotal,
      delivery_fee: input.deliveryFee,
      total,
    })
    .select()
    .single();

  if (orderError) throw new Error(orderError.message);

  const { error: itemsError } = await supabase.from("order_items").insert(
    input.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      product_name: item.productName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      subtotal: item.quantity * item.unitPrice,
      selected_wrap: item.selectedWrap || null,
      add_ons: item.addOns && item.addOns.length > 0 ? item.addOns : null,
    }))
  );

  if (itemsError) throw new Error(itemsError.message);

  // Buat baris invoice di tabel invoices Supabase
  // Format: INV/CG/YY/MM/NNNN (nomor urut per bulan, 4 digit)
  const now = new Date(order.created_at);
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const monthPrefix = `INV/CG/${yy}/${mm}/`;

  // Hitung jumlah invoice bulan ini untuk menentukan nomor urut berikutnya
  let seqNumber = 1;
  try {
    const { count } = await supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .like("invoice_number", `${monthPrefix}%`);
    seqNumber = (count ?? 0) + 1;
  } catch {
    // fallback: gunakan nomor 1 jika query gagal
  }

  const invoiceNumber = `${monthPrefix}${String(seqNumber).padStart(4, "0")}`;

  try {
    await supabase.from("invoices").insert({
      order_id: order.id,
      invoice_number: invoiceNumber,
      status: "unpaid",
    });
  } catch (invErr) {
    console.warn("Info: insert ke tabel invoices gagal (akan di-handle otomatis via trigger Supabase):", invErr);
  }

  return order;
}

export async function getOrderById(orderId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (*),
      invoices (*)
    `)
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil data pesanan:", error.message || error, {
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return null;
  }
  return data;
}

export async function getCustomerOrders(customerId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items (*), invoices (*)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function cancelCustomerOrder(orderId: string, customerId: string) {
  const { data, error } = await supabase
    .from("orders")
    .update({ order_status: "cancelled" })
    .eq("id", orderId)
    .eq("customer_id", customerId)
    .eq("order_status", "pending")
    .select("id, order_status")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export type InvoiceRecord = {
  id: string;
  order_id: string;
  invoice_number: string;
  status: string;
  pdf_url?: string | null;
  created_at?: string;
};

export type AdminCustomer = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
};

export type AdminOrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  selected_wrap?: string | null;
  add_ons?: OrderAddOn[] | null;
};

export type AdminOrder = {
  id: string;
  customer_id: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  delivery_method: string;
  delivery_address: string;
  payment_method?: string | null;
  payment_status?: "pending" | "paid" | "failed" | string | null;
  greeting_from?: string | null;
  greeting_to?: string | null;
  greeting_message?: string | null;
  notes?: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  order_status: "pending" | "processing" | "completed" | "cancelled" | string;
  created_at: string;
  customers?: AdminCustomer | null;
  order_items: AdminOrderItem[];
  invoices?: InvoiceRecord | InvoiceRecord[] | null;
};

export function getOrderInvoiceNumber(order: {
  id: string;
  invoices?: InvoiceRecord | InvoiceRecord[] | null;
}): string {
  if (order.invoices) {
    if (Array.isArray(order.invoices) && order.invoices.length > 0) {
      return order.invoices[0].invoice_number;
    }
    if (!Array.isArray(order.invoices) && (order.invoices as InvoiceRecord).invoice_number) {
      return (order.invoices as InvoiceRecord).invoice_number;
    }
  }
  return `INV-${order.id.slice(0, 8).toUpperCase()}`;
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (*),
      invoices (*)
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as AdminOrder[]) ?? [];
}

export async function updateOrderStatus(orderId: string, status: string) {
  // 1. Coba update langsung via tabel orders dengan maybeSingle
  const { data, error } = await supabase
    .from("orders")
    .update({ order_status: status })
    .eq("id", orderId)
    .select()
    .maybeSingle();

  if (!error && data) {
    return data;
  }

  // 2. Jika query tabel menghasilkan 0 row (kebijakan RLS belum aktif), coba lewat fungsi RPC Admin
  const { error: rpcError } = await supabase.rpc("update_order_status_as_admin", {
    order_uuid: orderId,
    new_status: status,
  });

  if (!rpcError) {
    return { id: orderId, order_status: status };
  }

  // 3. Jika gagal, berikan pesan kesalahan yang jelas
  const errorMessage =
    error?.message ||
    rpcError?.message ||
    "Izin update pesanan belum aktif di Supabase. Pastikan policy orders_admin_update sudah dijalankan di SQL Editor.";

  throw new Error(errorMessage);
}

export async function updatePaymentStatus(orderId: string, paymentStatus: string) {
  // 1. Coba via RPC update_order_payment_status (security definer)
  const { error: rpcError } = await supabase.rpc("update_order_payment_status", {
    order_uuid: orderId,
    new_payment_status: paymentStatus,
  });

  if (!rpcError) {
    return { id: orderId, payment_status: paymentStatus };
  }

  // 2. Coba update langsung via tabel orders
  const { data, error } = await supabase
    .from("orders")
    .update({ payment_status: paymentStatus })
    .eq("id", orderId)
    .select()
    .maybeSingle();

  if (!error && data) {
    if (paymentStatus === "paid") {
      await supabase.from("invoices").update({ status: "paid" }).eq("order_id", orderId);
    }
    return data;
  }

  throw new Error(rpcError?.message || error?.message || "Gagal memperbarui status pembayaran.");
}

