import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
   const { id } = await params; 
   const doctorId = id; // Ensure doctorId is set from params

  if (!doctorId) {
    return NextResponse.json(
      { success: false, message: "Doctor ID is required" },
      { status: 400 }
    );
  }

  try {
    // Find all referrals sent by this doctor
    const sentReferrals = await Doctor.aggregate([
      { $match: { id: doctorId } },
      { $unwind: "$referrals" },
      { 
        $lookup: {
          from: "doctors",
          localField: "referrals.referredTo",
          foreignField: "id",
          as: "recipient"
        }
      },
      { $unwind: "$recipient" },
      {
        $project: {
          _id: 0,
          referral: "$referrals",
          recipient: {
            id: "$recipient.id",
            name: { $concat: ["$recipient.firstName", " ", "$recipient.lastName"] },
            specialty: "$recipient.specialty",
            image: "$recipient.image"
          }
        }
      }
    ]);

    // Find all referrals received by this doctor
    const receivedReferrals = await Doctor.aggregate([
      { $match: { "referrals.referredTo": doctorId } },
      { $unwind: "$referrals" },
      { $match: { "referrals.referredTo": doctorId } },
      {
        $lookup: {
          from: "doctors",
          localField: "id",
          foreignField: "id",
          as: "sender"
        }
      },
      { $unwind: "$sender" },
      {
        $project: {
          _id: 0,
          referral: "$referrals",
          sender: {
            id: "$sender.id",
            name: { $concat: ["$sender.firstName", " ", "$sender.lastName"] },
            specialty: "$sender.specialty",
            image: "$sender.image"
          }
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      data: {
        sentReferrals,
        receivedReferrals
      }
    });

  } catch (error) {
    console.error("Error fetching referrals:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}