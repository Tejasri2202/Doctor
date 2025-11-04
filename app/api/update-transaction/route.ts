import dbConnect from "@lib/dbConnect";
import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, data } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    await dbConnect();
    if (data && data.payment && data.payment.payment_status === "SUCCESS") {
      await TransactionSchema.findOneAndUpdate(
        { orderId },
        {
          status: "completed",
          updatedAt: new Date(),
        }
      );
      return NextResponse.json({
        success: true,
        status: "completed",
        orderId: orderId,
        message: "Payment verified successfully",
      });
    }

    await TransactionSchema.findOneAndUpdate(
      { orderId },
      {
        status: "failed",
        updatedAt: new Date(),
      }
    );

    return NextResponse.json({
      success: true,
      status: "failed",
      orderId: orderId,
      message: "Payment not successful",
    });
  } catch (error) {
    console.error("Update transaction error:", error);
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    );
  }
}
