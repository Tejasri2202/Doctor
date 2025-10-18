import TransactionSchema from "@models/TransactionSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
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
    const orderId = `order_${Date.now()}_${doctorId}`;

    // Use environment variable for base URL
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "https://drbridge.vercel.app";

    // Ensure URLs don't have double slashes
    const cleanBaseUrl = baseUrl.replace(/\/$/, "");
    const returnUrl = `${cleanBaseUrl}/dashboard?payment=success&order_id=${orderId}`;
    const notifyUrl = `${cleanBaseUrl}/api/cashfree-webhook`;

    console.log("Using URLs:", { returnUrl, notifyUrl });

    // Create Cashfree order payload
    const orderPayload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: doctorId,
        customer_name: customerName || "Doctor",
        customer_email: customerEmail || "doctor@example.com",
        customer_phone: customerPhone || "9999999999",
      },
      order_meta: {
        return_url: returnUrl,
        notify_url: notifyUrl,
      },
      order_note: `Subscription plan: ${planId} for ${durationMonths} months`,
    };

    // Create Cashfree order
    const cashfreeResponse = await fetch("https://api.cashfree.com/pg/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": process.env.NEXT_PUBLIC_CASHFREE_APP_ID,
        "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
      body: JSON.stringify(orderPayload),
    });

    const cashfreeData = await cashfreeResponse.json();

    console.log("Cashfree API response:", {
      status: cashfreeResponse.status,
      data: cashfreeData,
    });

    if (!cashfreeResponse.ok) {
      throw new Error(
        `Cashfree API error: ${cashfreeResponse.status} - ${
          cashfreeData.message || "Unknown error"
        }`
      );
    }

    if (!cashfreeData.payment_session_id) {
      throw new Error(
        cashfreeData.message || "Failed to create payment session"
      );
    }

    // Store transaction in database
    try {
      await TransactionSchema.create({
        doctorId,
        orderId,
        paymentSessionId: cashfreeData.payment_session_id,
        planId,
        amount,
        durationMonths,
        monthlyEquivalent,
        status: "created",
      });
    } catch (dbError) {
      console.error("Database error:", dbError);
    }

    return NextResponse.json({
      payment_session_id: cashfreeData.payment_session_id,
      order_id: orderId,
    });
  } catch (error: any) {
    console.error("Cashfree payment creation error:", error);
    return NextResponse.json(
      { error: error.message || "Payment processing failed" },
      { status: 500 }
    );
  }
}
