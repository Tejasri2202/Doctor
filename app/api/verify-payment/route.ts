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
      durationMonths,
      totalAmount,
      monthlyEquivalent,
    } = await req.json();

    if (!orderId || !paymentId || !signature || !doctorId || !planId) {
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

    // Calculate subscription end date based on duration
    const subscriptionStartDate = new Date();
    const subscriptionEndDate = new Date();
    subscriptionEndDate.setMonth(
      subscriptionEndDate.getMonth() + (durationMonths || 1)
    );

    // Payment is legitimate, save to database
    const transaction = new Transaction({
      doctorId: doctorId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      planId: planId,
      amount: totalAmount || amount,
      currency: currency || "INR",
      status: "completed",
      receipt: receipt,
      paymentDate: new Date(),
      durationMonths: durationMonths || 1,
      monthlyEquivalent: monthlyEquivalent || totalAmount || amount,
    });

    await transaction.save();

    // Update doctor's subscription status
    await Doctor.findOneAndUpdate(
      { id: doctorId },
      {
        isSubscribed: true,
        subscriptionPlan: planId,
        subscriptionStartDate: subscriptionStartDate,
        subscriptionEndDate: subscriptionEndDate,
        subscriptionStatus: "active",
        subscriptionDuration: durationMonths || 1,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      transactionId: transaction._id,
      subscriptionEndDate: subscriptionEndDate.toISOString(),
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    return NextResponse.json(
      { error: "Error verifying payment" },
      { status: 500 }
    );
  }
}
