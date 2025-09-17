// app/api/push/subscribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import PushSubscriptionSchema from "@models/PushSubscriptionSchema";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { token, userId } = await req.json();
    console.log(token, userId);

    if (!token || !userId) {
      return NextResponse.json(
        { error: "Token and userId are required" },
        { status: 400 }
      );
    }

    // Store in database
    await PushSubscriptionSchema.findOneAndUpdate(
      { userId },
      { token, updatedAt: new Date() },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
