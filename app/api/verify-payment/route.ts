// app/api/verify-payment/route.ts
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import dbConnect from "@lib/dbConnect";
import Transaction from "@models/TransactionSchema";
import Doctor from "@models/DoctorSchema";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const {
      orderId,
      paymentId,
      signature,
      planId,
      doctorId,
      receipt,
      amount,
      currency,
    } = await req.json();

    if (!orderId || !paymentId || !signature || !doctorId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify payment with Razorpay
    const crypto = require("crypto");
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!);
    hmac.update(orderId + "|" + paymentId);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature !== signature) {
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    // Verify payment with Razorpay API (additional security)
    try {
      const payment = await razorpay.payments.fetch(paymentId);

      if (payment.order_id !== orderId || payment.status !== "captured") {
        return NextResponse.json(
          { error: "Payment verification failed" },
          { status: 400 }
        );
      }
    } catch (razorpayError) {
      console.error("Razorpay verification error:", razorpayError);
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    // Payment is legitimate, save to database.
    const transaction = new Transaction({
      doctorId: doctorId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      planId: planId,
      amount: amount,
      currency: currency,
      status: "completed",
      receipt: receipt,
      paymentDate: new Date(),
    });

    await transaction.save();

    await Doctor.findOneAndUpdate(
      { id: doctorId }, // Find by custom id field
      {
        isSubscribed: true,
        subscriptionPlan: planId,
        //    subscriptionStartDate: new Date(),
        //    subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        //    subscriptionStatus: "active",
      }
    );

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      transactionId: transaction._id,
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    return NextResponse.json(
      { error: "Error verifying payment" },
      { status: 500 }
    );
  }
}
