import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import MessageSchema from "@models/MessageSchema";
import { on } from "events";
import { NextResponse, NextRequest } from "next/server";

// export async function GET() {
//   await dbConnect();

//   try {
//     const doctors = await Doctor.find({}, 'id firstName lastName specialty image').lean();

//     const formattedDoctors = doctors.map((doc) => ({
//       id: doc.id,
//       name: `${doc.firstName} ${doc.lastName}`,
//       specialty: doc.specialty || '',
//       image: doc.image || '',
//       online: true,
//     }));

//     return NextResponse.json(formattedDoctors);
//   } catch (error) {
//     console.error('Error fetching doctors:', error);
//     return NextResponse.json(
//       { error: 'Failed to fetch doctors' },
//       { status: 500 }
//     );
//   }
// }

export async function GET(request: NextRequest) {
  await dbConnect();

  try {
    // Get the current user ID from query parameters
    const searchParams = request.nextUrl.searchParams;
    const currentUserId = searchParams.get("userId");

    if (!currentUserId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Get all doctors with basic information
    const doctors = await Doctor.find(
      {},
      "id firstName lastName specialty image"
    ).lean();

    // Get last message timestamps and unread counts for each doctor
    const messageData = await MessageSchema.aggregate([
      {
        $match: {
          $or: [
            {
              senderId: currentUserId,
              receiverId: { $in: doctors.map((d) => d.id) },
            },
            {
              receiverId: currentUserId,
              senderId: { $in: doctors.map((d) => d.id) },
            },
          ],
        },
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$senderId", currentUserId] },
              "$receiverId",
              "$senderId",
            ],
          },
          lastMessageTime: { $max: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiverId", currentUserId] }, // Message sent TO current user
                    { $eq: ["$status", "sent"] }, // Status is exactly "sent"
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    // Create a map for quick lookup of message data
    const messageMap = new Map();
    messageData.forEach((item) => {
      messageMap.set(item._id, {
        lastMessageTime: item.lastMessageTime,
        unreadCount: item.unreadCount,
      });
    });

    // Format doctors with original structure plus messaging info
    const formattedDoctors = doctors.map((doctor) => {
      const messageInfo = messageMap.get(doctor.id) || { unreadCount: 0 };

      return {
        id: doctor.id,
        name: `${doctor.firstName} ${doctor.lastName}`,
        specialty: doctor.specialty || "",
        image: doctor.image || "",
        online: true,
        unreadCount: messageInfo.unreadCount,
        lastMessageTime: messageInfo.lastMessageTime || null,
      };
    });

    // Sort doctors: those with recent messages first, then others alphabetically
    formattedDoctors.sort((a, b) => {
      // Both have message history - sort by most recent
      if (a.lastMessageTime && b.lastMessageTime) {
        return (
          new Date(b.lastMessageTime).getTime() -
          new Date(a.lastMessageTime).getTime()
        );
      }
      // Only one has message history - put that one first
      if (a.lastMessageTime && !b.lastMessageTime) return -1;
      if (!a.lastMessageTime && b.lastMessageTime) return 1;
      // Neither has message history - sort alphabetically
      return a.name.localeCompare(b.name);
    });

    // Return the original format without the temporary lastMessageTime field
    const result = formattedDoctors.map(
      ({ lastMessageTime, ...doctor }) => doctor
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching doctors:", error);
    return NextResponse.json(
      { error: "Failed to fetch doctors" },
      { status: 500 }
    );
  }
}
