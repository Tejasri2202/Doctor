import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, status } = body;

    console.log("Webhook received:", { orderId, status });

    // Update transaction status based on webhook
    let transactionStatus: "completed" | "failed" = "failed";

    if (status === "PAID") {
      transactionStatus = "completed";
    }

    await TransactionSchema.findOneAndUpdate(
      { orderId },
      { status: transactionStatus }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
