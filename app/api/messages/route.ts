import { NextRequest, NextResponse } from "next/server";
import Pusher from "pusher";
import dbConnect from "@lib/dbConnect";
import MessageSchema from "@models/MessageSchema";
import { sendFCMNotification } from "utils/helpers";

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

// REMOVE THIS DUPLICATE INITIALIZATION CODE
// if (!admin.apps.length) {
//   const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY as string;
//   admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount),
//   });
// }

export async function POST(req: NextRequest) {
  await dbConnect();
  const { senderId, receiverId, content } = await req.json();

  // Validate required fields
  if (!senderId || !receiverId || !content) {
    return NextResponse.json(
      { error: "senderId, receiverId, and content are required" },
      { status: 400 }
    );
  }

  try {
    // Create and save message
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

    await sendFCMNotification(
      receiverId,
      content, // Use the full content instead of substring
      {
        type: "new_message",
        senderId: senderId,
        messageId: message._id.toString(),
        chatId: roomId,
        url: `/chat/${roomId}`,
      }
    );

    return NextResponse.json(message);
  } catch (error) {
    console.error("Failed to send message:", error);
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

  // Validate required parameters
  if (!userId || !doctorId) {
    return NextResponse.json(
      { error: "userId and doctorId are required" },
      { status: 400 }
    );
  }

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

    // Mark messages as read if they're sent to the current user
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

    console.log("Messages marked as read:", result.modifiedCount);

    return NextResponse.json(formattedMessages);
  } catch (error) {
    console.error("Failed to fetch messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}
