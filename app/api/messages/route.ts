import { NextRequest, NextResponse } from "next/server";
import Pusher from "pusher";
import dbConnect from "@lib/dbConnect";
import MessageSchema from "@models/MessageSchema";

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

export async function POST(req: NextRequest) {
  await dbConnect();
  const { senderId, receiverId, content } = await req.json();

  try {
    const message = new MessageSchema({
      senderId,
      receiverId,
      content,
      status: "sent",
    });
    await message.save();

    // Trigger Pusher event
    const roomId = [senderId, receiverId].sort().join("-");
    await pusher.trigger(`chat-${roomId}`, "new-message", message);

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const doctorId = searchParams.get("doctorId");

  try {
    const messages = await MessageSchema.find({
      $or: [
        { senderId: userId, receiverId: doctorId },
        { senderId: doctorId, receiverId: userId },
      ],
    }).sort("createdAt");

    // Format messages with date information
    const formattedMessages = messages.map((message) => ({
      _id: message._id,
      senderId: message.senderId,
      receiverId: message.receiverId,
      content: message.content,
      status: message.status,
      readAt: message.readAt,
      createdAt: message.createdAt,
      // Add date information for frontend grouping
      date: message.createdAt.toISOString().split("T")[0], // YYYY-MM-DD
      time: message.createdAt.toTimeString().split(" ")[0], // HH:MM:SS
      timestamp: message.createdAt.getTime(),
    }));
    const result = await MessageSchema.updateMany(
      {
        receiverId: userId,
        senderId: doctorId,
        status: { $ne: "read" },
      },
      {
        $set: {
          status: "read",
          readAt: new Date(),
        },
      }
    );

    console.log("Messages updated:", result.modifiedCount);

    return NextResponse.json(formattedMessages);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}
