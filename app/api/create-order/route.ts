import Razorpay from "razorpay";

import dbConnect from "@lib/dbConnect";
import Transaction from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const { amount, currency, doctorId } = await req.json();

    const options = {
      amount: amount * 100, // amount in paise
      currency: currency || "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    // Save transaction to database
    const transaction = new Transaction({
      doctorId: doctorId,
      razorpayOrderId: order.id,
      amount: amount,
      currency: order.currency,
      status: "created",
      receipt: options.receipt,
    });

    await transaction.save();

    return NextResponse.json({
      id: order.id,
      currency: order.currency,
      amount: order.amount,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Error creating order" },
      { status: 500 }
    );
  }
}
