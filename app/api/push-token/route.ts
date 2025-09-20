import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import PushSubscriptionSchema from "@models/PushSubscriptionSchema";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { userId, token, platform = "web" } = await req.json();

    if (!userId || !token) {
      return NextResponse.json(
        { error: "userId and token are required" },
        { status: 400 }
      );
    }

    // Get user agent for tracking
    const userAgent = req.headers.get("user-agent") || "unknown";

    // Find existing subscription for this user and platform
    const existingSubscription = await PushSubscriptionSchema.findOne({
      userId,
      platform,
    });

    if (existingSubscription) {
      // Add the token if it doesn't already exist
      if (!existingSubscription.tokens.includes(token)) {
        existingSubscription.tokens.push(token);
        existingSubscription.userAgent = userAgent;
        await existingSubscription.save();
      }
    } else {
      // Create new subscription
      await PushSubscriptionSchema.create({
        userId,
        tokens: [token],
        platform,
        userAgent,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Token registered successfully",
    });
  } catch (error) {
    console.error("Failed to save push token:", error);
    return NextResponse.json(
      { error: "Failed to save push token" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  await dbConnect();

  try {
    const { userId, token } = await req.json();

    if (!userId || !token) {
      return NextResponse.json(
        { error: "userId and token are required" },
        { status: 400 }
      );
    }

    // Remove token from user's subscriptions
    await PushSubscriptionSchema.updateOne(
      { userId },
      { $pull: { tokens: token } }
    );

    return NextResponse.json({
      success: true,
      message: "Token removed successfully",
    });
  } catch (error) {
    console.error("Failed to remove push token:", error);
    return NextResponse.json(
      { error: "Failed to remove push token" },
      { status: 500 }
    );
  }
}
