import { NextResponse } from "next/server";
import { createSnapTransaction } from "@/lib/midtrans";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, grossAmount, customerDetails, itemDetails } = body;

    if (!orderId || !grossAmount) {
      return NextResponse.json(
        { error: "orderId dan grossAmount wajib disertakan." },
        { status: 400 }
      );
    }

    const snapResult = await createSnapTransaction({
      orderId,
      grossAmount,
      customerDetails: {
        firstName: customerDetails?.firstName || "Customer",
        email: customerDetails?.email,
        phone: customerDetails?.phone,
        address: customerDetails?.address,
      },
      itemDetails: itemDetails || [],
    });

    return NextResponse.json({
      token: snapResult.token,
      redirect_url: snapResult.redirect_url,
    });
  } catch (error: unknown) {
    console.error("[Midtrans API Error]:", error);
    const message = error instanceof Error ? error.message : "Gagal memproses transaksi Midtrans";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
