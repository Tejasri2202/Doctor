import { NextResponse } from "next/server";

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
