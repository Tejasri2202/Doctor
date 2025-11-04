import dbConnect from "@lib/dbConnect";
import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, status } = body;

    await dbConnect();

    // If status is provided directly, just update the transaction
    if (status) {
      await TransactionSchema.findOneAndUpdate(
        { orderId },
        {
          status: status === "completed" ? "completed" : "failed",
          updatedAt: new Date(),
        }
      );
      return NextResponse.json({ success: true, updated: true });
    }

    // If no status provided, verify payment with Cashfree first
    if (!status && orderId) {
      // Verify payment with Cashfree API
      const cashfreeResponse = await fetch(
        `https://${
          process.env.NEXT_PUBLIC_CASHFREE_MODE === "production"
            ? "api.cashfree.com"
            : "sandbox.cashfree.com"
        }/pg/orders/${orderId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "x-client-id": process.env.CASHFREE_APP_ID!,
            "x-client-secret": process.env.CASHFREE_SECRET_KEY!,
            "x-api-version": "2022-09-01",
          },
        }
      );

      if (!cashfreeResponse.ok) {
        throw new Error("Failed to verify payment with Cashfree");
      }

      const cashfreeResult = await cashfreeResponse.json();

      // Determine status based on Cashfree response
      let transactionStatus = "failed";
      if (
        cashfreeResult.order_status === "PAID" ||
        cashfreeResult.payment_status === "SUCCESS"
      ) {
        transactionStatus = "completed";
      }

      // Update transaction in database
      await TransactionSchema.findOneAndUpdate(
        { orderId },
        {
          status: transactionStatus,
          // paymentStatus: cashfreeResult.payment_status,
          // orderStatus: cashfreeResult.order_status,
          // paymentMessage: cashfreeResult.payment_message || "",
          updatedAt: new Date(),
          // verifiedAt: new Date(),
        }
      );

      return NextResponse.json({
        success: true,
        verified: true,
        status: transactionStatus,
        paymentStatus: cashfreeResult.payment_status,
        orderStatus: cashfreeResult.order_status,
      });
    }

    return NextResponse.json(
      { error: "Order ID is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Update transaction error:", error);
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    );
  }
}
