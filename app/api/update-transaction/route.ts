import dbConnect from "@lib/dbConnect";
import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, status } = body;
    await dbConnect();
    // Update transaction status in database
    await TransactionSchema.findOneAndUpdate(
      { orderId },
      { status: status === "completed" ? "completed" : "failed" }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update transaction error:", error);
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    );
  }
}
