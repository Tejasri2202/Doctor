import dbConnect from "@lib/dbConnect";
import TransactionSchema from "@models/TransactionSchema";
import DoctorSchema from "@models/DoctorSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data || !data.order || !data.order.order_id) {
      return NextResponse.json(
        { error: "Valid order data is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const orderId = data.order.order_id;
    const customerId = data.customer_details?.customer_id;

    if (data.payment && data.payment.payment_status === "SUCCESS") {
      await TransactionSchema.findOneAndUpdate(
        { orderId },
        {
          status: "completed",
          updatedAt: new Date(),
        }
      );

      if (customerId) {
        await DoctorSchema.findOneAndUpdate(
          { id: customerId },
          {
            isSubscribed: true,
            updatedAt: new Date(),
          }
        );
      }

      return NextResponse.json({
        success: true,
        status: "completed",
        orderId: orderId,
        customerId: customerId,
        doctorUpdated: !!customerId,
        message:
          "Payment verified successfully and doctor subscription updated",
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
      customerId: customerId,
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
