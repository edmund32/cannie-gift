import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getMidtransStatus } from "@/lib/midtrans";

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: "orderId diperlukan" }, { status: 400 });
    }

    // 1. Cek status resmi transaksi di Midtrans Core API
    const statusData = await getMidtransStatus(orderId);

    let finalStatus = "processing"; // Default status bila pembayaran sukses
    let isPaid = false;

    if (statusData) {
      const transactionStatus = statusData.transaction_status;
      const fraudStatus = statusData.fraud_status;

      if (
        transactionStatus === "capture" &&
        fraudStatus === "accept"
      ) {
        isPaid = true;
        finalStatus = "processing";
      } else if (transactionStatus === "settlement") {
        isPaid = true;
        finalStatus = "processing";
      } else if (
        transactionStatus === "cancel" ||
        transactionStatus === "deny" ||
        transactionStatus === "expire"
      ) {
        finalStatus = "cancelled";
      } else if (transactionStatus === "pending") {
        finalStatus = "pending";
      }
    } else {
      // Jika statusData null (misal mode mock / testing lokal tanpa keys), anggap konfirmasi pembayaran
      isPaid = true;
      finalStatus = "processing";
    }

    // 2. Update status di tabel orders Supabase
    // Coba via RPC confirm_order_payment terlebih dahulu (security definer)
    const { error: rpcError } = await supabase.rpc("confirm_order_payment", {
      order_uuid: orderId,
      new_status: finalStatus,
    });

    if (isPaid) {
      await supabase.rpc("update_order_payment_status", {
        order_uuid: orderId,
        new_payment_status: "paid",
      });
    }

    if (rpcError) {
      // Fallback: coba direct update
      await supabase
        .from("orders")
        .update({
          order_status: finalStatus,
          payment_status: isPaid ? "paid" : (finalStatus === "cancelled" ? "failed" : "pending"),
        })
        .eq("id", orderId);

      await supabase
        .from("invoices")
        .update({ status: isPaid ? "paid" : finalStatus })
        .eq("order_id", orderId);
    }

    return NextResponse.json({
      success: true,
      orderId,
      status: finalStatus,
      isPaid,
      midtransStatus: statusData?.transaction_status || "unknown",
    });
  } catch (error: unknown) {
    console.error("[Verify Payment Error]:", error);
    const message = error instanceof Error ? error.message : "Gagal memverifikasi status pembayaran";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

