// app/api/push/unsubscribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import PushSubscriptionSchema from "@models/PushSubscriptionSchema";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { error: "UserId is required" },
        { status: 400 }
      );
    }

    // Remove the subscription from database
    await PushSubscriptionSchema.findOneAndDelete({ userId });

    console.log("Push subscription removed for user:", userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in push unsubscribe endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
