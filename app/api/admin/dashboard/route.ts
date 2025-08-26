import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Message from "@models/MessageSchema";

export async function GET(req: Request) {
  try {
    await dbConnect();

    // Doctor stats
    const totalDoctors = await Doctor.countDocuments({ status: { $exists: true } });
    const pendingDoctors = await Doctor.countDocuments({ status: "pending" });

    // Pending referrals
    const pendingReferralsAgg = await Doctor.aggregate([
      { $unwind: { path: "$referrals", preserveNullAndEmptyArrays: true } },
      { $match: { "referrals.status": "pending" } },
      { $count: "pending" },
    ]);
    const pendingReferrals = pendingReferralsAgg[0]?.pending || 0;

    // Messages count
    const allMessages = await Message.countDocuments();

    // Doctors list (only accepted/approved doctors)
    const doctorsRaw = await Doctor.find({
      status: { $nin: ["pending", "rejected"] },
    })
      .select("id firstName lastName specialty email documents createdAt status")
      .sort({ createdAt: -1 })
      .lean();

    const doctors = doctorsRaw.map((doc) => ({
      id: doc.id,
      name: `${doc.firstName} ${doc.lastName}`,
      specialty: doc.specialty && doc.specialty.trim() !== "" ? doc.specialty : "General",
      email: doc.email,
      documents: doc.documents || {},
      createdAt: doc.createdAt,
      status: doc.status,
    }));

    return NextResponse.json({
      stats: {
        totalDoctors,
        pendingDoctors,
        pendingReferrals,
        allMessages,
      },
      doctors,
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
