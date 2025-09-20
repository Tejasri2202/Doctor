import { NextRequest, NextResponse } from "next/server";
import Pusher from "pusher";
import dbConnect from "@lib/dbConnect";
import MessageSchema from "@models/MessageSchema";
import PushSubscriptionSchema from "@models/PushSubscriptionSchema";
import admin from "@lib/firebase-admin"; // Import from your central file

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

async function sendFCMNotification(
  receiverId: string,
  messageContent: string,
  data: any
) {
  try {
    // Check if Firebase Admin is properly initialized
    if (!admin.apps.length) {
      console.error(
        "Firebase Admin not initialized. Cannot send notification."
      );
      return;
    }

    // Fetch all push subscriptions for the receiver
    const userSubscriptions = await PushSubscriptionSchema.find({
      userId: receiverId,
    });

    if (!userSubscriptions.length) {
      console.log("No FCM subscriptions found for user:", receiverId);
      return;
    }

    // Collect all tokens from all subscriptions
    const allTokens = userSubscriptions.flatMap((sub) => sub.tokens);

    if (!allTokens.length) {
      console.log("No FCM tokens found for user:", receiverId);
      return;
    }

    console.log(
      `Sending notification to ${allTokens.length} device(s) for user: ${receiverId}`
    );

    // Send notification using Firebase Admin
    const message = {
      notification: {
        title: "New Message",
        body: messageContent.substring(0, 100),
      },
      data: data,
      tokens: allTokens,
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
          },
        },
      },
      webpush: {
        notification: {
          icon: "/icon-192x192.png",
        },
        fcmOptions: {
          link: data.url || "/messages",
        },
      },
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    console.log(
      "Successfully sent message:",
      response.successCount + " successful"
    );

    // Check for failed tokens and remove them
    if (response.failureCount > 0) {
      const failedTokens: string[] = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          failedTokens.push(allTokens[idx]);
          console.error("Failure sending to", allTokens[idx], resp.error);
        }
      });

      // Remove failed tokens from database
      if (failedTokens.length > 0) {
        await PushSubscriptionSchema.updateMany(
          { userId: receiverId },
          { $pull: { tokens: { $in: failedTokens } } }
        );
        console.log("Removed invalid tokens:", failedTokens.length);
      }
    }
  } catch (error) {
    console.error("FCM notification error:", error);
  }
}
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
