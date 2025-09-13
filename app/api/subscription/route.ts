import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@lib/dbConnect";
import Subscription from "@models/SubscriptionSchema";

// POST /api/subscriptions
export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();
  const subscription = await Subscription.create(body);
  return NextResponse.json(subscription, { status: 201 });
}

// GET /api/subscriptions
export async function GET() {
  await dbConnect();
  const subscriptions = await Subscription.find();
  return NextResponse.json(subscriptions);
}

export async function PUT(req: Request) {
  await dbConnect();
  // d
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
