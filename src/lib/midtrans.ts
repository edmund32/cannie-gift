import crypto from "crypto";

const IS_PRODUCTION = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || "";
export const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "";

const SNAP_API_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";

const CORE_API_URL = IS_PRODUCTION
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

export interface CreateSnapTransactionParams {
  orderId: string;
  grossAmount: number;
  customerDetails: {
    firstName: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  itemDetails?: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
}

export interface SnapTransactionResponse {
  token: string;
  redirect_url: string;
}

/**
 * Membuat Snap Token dari Midtrans
 */
export async function createSnapTransaction(
  params: CreateSnapTransactionParams
): Promise<SnapTransactionResponse> {
  if (!MIDTRANS_SERVER_KEY || MIDTRANS_SERVER_KEY.trim() === "") {
    throw new Error(
      "MIDTRANS_SERVER_KEY belum dikonfigurasi di file .env.local. Silakan tambahkan Server Key dari dashboard.sandbox.midtrans.com."
    );
  }

  const authHeader = `Basic ${Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64")}`;

  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: Math.round(params.grossAmount),
    },
    customer_details: {
      first_name: params.customerDetails.firstName,
      email: params.customerDetails.email || "customer@canniegift.com",
      phone: params.customerDetails.phone || "-",
      shipping_address: {
        first_name: params.customerDetails.firstName,
        phone: params.customerDetails.phone || "-",
        address: params.customerDetails.address || "-",
      },
    },
    item_details: params.itemDetails?.map((item) => ({
      id: item.id.substring(0, 50),
      price: Math.round(item.price),
      quantity: item.quantity,
      name: item.name.substring(0, 50),
    })),
    // Menampilkan semua opsi pembayaran umum di Indonesia
    enabled_payments: [
      "gopay",
      "shopeepay",
      "qris",
      "bca_va",
      "bni_va",
      "bri_va",
      "permata_va",
      "other_va",
      "echannel",
    ],
  };

  const response = await fetch(SNAP_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: authHeader,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMsg =
      (data?.error_messages && data.error_messages.join(", ")) ||
      data?.message ||
      "Gagal membuat transaksi Midtrans";
    throw new Error(errorMsg);
  }

  return {
    token: data.token,
    redirect_url: data.redirect_url,
  };
}

/**
 * Validasi Signature Key dari notifikasi Webhook Midtrans
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  if (!MIDTRANS_SERVER_KEY) return false;
  const hash = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${MIDTRANS_SERVER_KEY}`)
    .digest("hex");
  return hash === signatureKey;
}

/**
 * Memeriksa status transaksi langsung ke Midtrans Core API
 */
export async function getMidtransStatus(orderId: string) {
  if (!MIDTRANS_SERVER_KEY) return null;

  const authHeader = `Basic ${Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64")}`;
  const response = await fetch(`${CORE_API_URL}/${orderId}/status`, {
    headers: {
      Accept: "application/json",
      Authorization: authHeader,
    },
    cache: "no-store",
  });

  if (!response.ok) return null;
  return await response.json();
}

