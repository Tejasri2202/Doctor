import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@lib/dbConnect";
import Subscription from "@models/SubscriptionSchema";

// GET /api/subscriptions
export async function GET() {
  await dbConnect();
  try {
    const subscriptions = await Subscription.find();
    return NextResponse.json(subscriptions);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch subscriptions" },
      { status: 500 }
    );
  }
}

// POST /api/subscriptions
export async function POST(req: Request) {
  await dbConnect();
  try {
    const body = await req.json();
    const subscription = await Subscription.create(body);
    return NextResponse.json(subscription, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create subscription" },
      { status: 500 }
    );
  }
}

// PUT /api/subscriptions
export async function PUT(req: Request) {
  await dbConnect();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await req.json();

    const updatedSubscription = await Subscription.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedSubscription) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedSubscription);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update subscription" },
      { status: 500 }
    );
  }
}
