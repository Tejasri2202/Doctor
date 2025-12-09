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

    // Validate token
    const cleanedToken = token.trim();

    // Basic FCM token validation
    if (
      !cleanedToken ||
      cleanedToken.length < 100 ||
      cleanedToken.length > 1000
    ) {
      return NextResponse.json(
        { error: "Invalid token format" },
        { status: 400 }
      );
    }

    // Normalize platforms
    const normalizedPlatform = platform.toLowerCase();
    const validPlatforms = ["web", "android", "ios"];

    if (!validPlatforms.includes(normalizedPlatform)) {
      return NextResponse.json(
        {
          error: `Invalid platform. Must be one of: ${validPlatforms.join(
            ", "
          )}`,
        },
        { status: 400 }
      );
    }

    // Get user agent for tracking
    const userAgent = req.headers.get("user-agent") || "";

    // Find existing subscription for this user and platform
    const existingSubscription = await PushSubscriptionSchema.findOne({
      userId,
      platform: normalizedPlatform,
    });

    const MAX_TOKENS_PER_USER = 5; // Keep only 5 most recent tokens per platform

    if (existingSubscription) {
      // Ensure tokens array exists
      if (!Array.isArray(existingSubscription.tokens)) {
        existingSubscription.tokens = [];
      }

      // Check if token already exists (case-insensitive)
      const tokenExists = existingSubscription.tokens.some(
        (existingToken: string | undefined) =>
          existingToken &&
          existingToken.toLowerCase() === cleanedToken.toLowerCase()
      );

      if (!tokenExists) {
        // Remove oldest token if we're at the limit (FIFO)
        if (existingSubscription.tokens.length >= MAX_TOKENS_PER_USER) {
          existingSubscription.tokens.shift(); // Remove oldest token
        }

        // Add new token to the end (most recent)
        existingSubscription.tokens.push(cleanedToken);
        existingSubscription.userAgent = userAgent;

        await existingSubscription.save();
      } else {
        // Token exists - update timestamp by saving (updatedAt will auto-update)
        existingSubscription.userAgent = userAgent;
        await existingSubscription.save();
      }
    } else {
      // Create new subscription
      await PushSubscriptionSchema.create({
        userId,
        tokens: [cleanedToken],
        platform: normalizedPlatform,
        userAgent,
      });
    }

    // Optional: Cleanup for this user (remove duplicate tokens across platforms)
    await cleanupDuplicateTokens(userId);

    return NextResponse.json({
      success: true,
      message: "Token registered successfully",
      data: {
        userId,
        platform: normalizedPlatform,
        tokensCount: existingSubscription
          ? existingSubscription.tokens.length
          : 1,
      },
    });
  } catch (error) {
    console.error("Failed to save push token:", error);
    return NextResponse.json(
      {
        error: "Failed to save push token",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// Helper to cleanup duplicate tokens across platforms for same user
async function cleanupDuplicateTokens(userId: string) {
  try {
    const subscriptions = await PushSubscriptionSchema.find({ userId });

    if (subscriptions.length <= 1) return;

    // Track all tokens across platforms
    const seenTokens = new Set<string>();

    for (const sub of subscriptions) {
      if (!sub.tokens || !Array.isArray(sub.tokens)) continue;

      // Filter out duplicates within this subscription
      const uniqueTokens: string[] = [];

      for (const token of sub.tokens) {
        const normalizedToken = token.toLowerCase();

        if (!seenTokens.has(normalizedToken)) {
          seenTokens.add(normalizedToken);
          uniqueTokens.push(token);
        }
      }

      // If tokens were removed, save
      if (uniqueTokens.length !== sub.tokens.length) {
        sub.tokens = uniqueTokens;
        await sub.save();
      }
    }
  } catch (error) {
    console.error("Cleanup error:", error);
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
