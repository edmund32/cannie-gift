import { supabase } from "@/lib/supabase";

export type OrderItemInput = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
};

export type InvoiceItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type InvoiceData = {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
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
  customerId: string;
  deliveryMethod: string;
  deliveryAddress: string;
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
      customer_id: input.customerId,
      delivery_method: input.deliveryMethod,
      delivery_address: input.deliveryAddress,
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
    }))
  );

  if (itemsError) throw new Error(itemsError.message);

  return order;
}

export async function getCustomerOrders(customerId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items (*)")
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
};

export type AdminOrder = {
  id: string;
  customer_id: string;
  delivery_method: string;
  delivery_address: string;
  notes?: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  order_status: "pending" | "processing" | "completed" | "cancelled" | string;
  created_at: string;
  customers: AdminCustomer | null;
  order_items: AdminOrderItem[];
};

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      customers (id, name, phone, email, address),
      order_items (*)
    `)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as AdminOrder[]) ?? [];
}

export async function updateOrderStatus(orderId: string, status: string) {
  const { data, error } = await supabase
    .from("orders")
    .update({ order_status: status })
    .eq("id", orderId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
