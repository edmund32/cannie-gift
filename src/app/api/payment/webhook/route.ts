import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyMidtransSignature } from "@/lib/midtrans";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
    } = body;

    if (!order_id || !signature_key) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    // 1. Verifikasi tanda tangan digital keamanan Midtrans
    const isValid = verifyMidtransSignature(
      order_id,
      status_code,
      gross_amount,
      signature_key
    );

    if (!isValid) {
      console.warn("[Midtrans Webhook]: Signature key tidak valid untuk order:", order_id);
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // 2. Tentukan status pesanan berdasarkan notifikasi transaksi
    let newStatus = "pending";

    if (transaction_status === "capture") {
      if (fraud_status === "accept") {
        newStatus = "processing";
      }
    } else if (transaction_status === "settlement") {
      newStatus = "processing";
    } else if (
      transaction_status === "cancel" ||
      transaction_status === "deny" ||
      transaction_status === "expire"
    ) {
      newStatus = "cancelled";
    } else if (transaction_status === "pending") {
      newStatus = "pending";
    }

    // 3. Perbarui status order di Supabase
    const isPaid = newStatus === "processing";
    const { error: rpcError } = await supabase.rpc("confirm_order_payment", {
      order_uuid: order_id,
      new_status: newStatus,
    });

    if (isPaid) {
      await supabase.rpc("update_order_payment_status", {
        order_uuid: order_id,
        new_payment_status: "paid",
      });
    }

    if (rpcError) {
      await supabase
        .from("orders")
        .update({
          order_status: newStatus,
          payment_status: isPaid ? "paid" : (newStatus === "cancelled" ? "failed" : "pending"),
        })
        .eq("id", order_id);

      await supabase
        .from("invoices")
        .update({ status: isPaid ? "paid" : newStatus })
        .eq("order_id", order_id);
    }

    console.log(`[Midtrans Webhook]: Order ${order_id} berhasil diupdate ke status '${newStatus}'`);

    return NextResponse.json({
      received: true,
      order_id,
      status: newStatus,
    });
  } catch (error: unknown) {
    console.error("[Midtrans Webhook Error]:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

