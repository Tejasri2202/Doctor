import dbConnect from "@lib/dbConnect";
import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const body = await request.json();
    const {
      amount,
      doctorId,
      planId,
      durationMonths,
      monthlyEquivalent,
      customerName,
      customerEmail,
      customerPhone,
      orderId,
    } = body;

    // Validate required fields
    if (!amount || !doctorId || !planId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate environment variables
    if (
      !process.env.NEXT_PUBLIC_CASHFREE_APP_ID ||
      !process.env.CASHFREE_SECRET_KEY
    ) {
      console.error("Missing Cashfree environment variables");
      return NextResponse.json(
        { error: "Payment configuration error" },
        { status: 500 }
      );
    }

    // Generate unique order ID
    //const orderId = `order_${Date.now()}_${doctorId}`;

    // Create Cashfree order (simplified - no notify_url needed)
    const cashfreeResponse = await fetch("https://api.cashfree.com/pg/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": process.env.NEXT_PUBLIC_CASHFREE_APP_ID,
        "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
      body: JSON.stringify({
        order_id: orderId,
        order_amount: amount,
        order_currency: "INR",
        customer_details: {
          customer_id: doctorId,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
        },
        // No need for order_meta with notify_url anymore
      }),
    });

    const cashfreeData = await cashfreeResponse.json();

    if (!cashfreeResponse.ok) {
      throw new Error(cashfreeData.message || "Cashfree API error");
    }

    if (!cashfreeData.payment_session_id) {
      throw new Error("Failed to create payment session");
    }

    // Store transaction in database
    await TransactionSchema.create({
      doctorId,
      orderId,
      paymentSessionId: cashfreeData.payment_session_id,
      planId,
      amount,
      durationMonths,
      monthlyEquivalent,
      status: "created", // Initial status
    });

    return NextResponse.json({
      payment_session_id: cashfreeData.payment_session_id,
      order_id: orderId,
    });
  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json(
      { error: error.message || "Payment processing failed" },
      { status: 500 }
    );
  }
}
