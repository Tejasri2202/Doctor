import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Message from "@models/MessageSchema";
import Referral from "@models/ReferralSchema";
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
export async function GET(req: Request) {
  try {
    await dbConnect();

    // Doctor stats
    const totalDoctors = await Doctor.countDocuments({
      status: { $exists: true },
    });
    const pendingDoctors = await Doctor.countDocuments({ status: "pending" });

    // Referral stats
    const totalReferrals = await Referral.countDocuments();
    const pendingReferrals = await Referral.countDocuments({
      status: "pending",
    });

    // Messages count
    const allMessages = await Message.countDocuments();

    // Doctors list
    const doctorsRaw = await Doctor.find()
      .select(
        "id firstName lastName specialty email documents createdAt status"
      )
      .sort({ createdAt: -1 })
      .lean();

    const doctors = doctorsRaw.map((doc) => ({
      id: doc.id,
      name: `${doc.firstName} ${doc.lastName}`,
      specialty:
        doc.specialty && doc.specialty.trim() !== ""
          ? doc.specialty
          : "General",
      email: doc.email,
      documents: doc.documents || {},
      createdAt: doc.createdAt,
      status: doc.status,
    }));

    // Referrals list
    const referralsRaw = await Referral.find()
      .select(
        "doctorId doctorName patientFullName description images referredTo referredToName referredToSpecialty status createdAt updatedAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const referrals = referralsRaw.map((ref) => ({
      doctorId: ref.doctorId,
      doctorName: ref.doctorName,
      patientFullName: ref.patientFullName,
      description: ref.description,
      images: ref.images || [],
      referredTo: ref.referredTo,
      referredToName: ref.referredToName,
      referredToSpecialty: ref.referredToSpecialty,
      status: ref.status,
      createdAt: ref.createdAt,
      updatedAt: ref.updatedAt,
    }));

    const messages = await Message.find().sort({ createdAt: -1 }).lean();

    const senderIds = [...new Set(messages.map((m) => m.senderId))];
    const receiverIds = [...new Set(messages.map((m) => m.receiverId))];

    const [senders, receivers] = await Promise.all([
      Doctor.find({ id: { $in: senderIds } }),
      Doctor.find({ id: { $in: receiverIds } }),
    ]);

    const formattedMessages = messages.map((message) => {
      const sender = senders.find((d) => d.id === message.senderId);
      const receiver = receivers.find((d) => d.id === message.receiverId);

      return {
        sender: sender
          ? `${sender.firstName} ${sender.lastName}`
          : "Unknown Sender",
        receiver: receiver
          ? `${receiver.firstName} ${receiver.lastName}`
          : "Unknown Receiver",
        status: message.status,
        content: message.content,
        date: formatDate(message.createdAt), // Formatted date
      };
    });

    return NextResponse.json({
      stats: {
        totalDoctors,
        pendingDoctors,
        totalReferrals,
        pendingReferrals,
        allMessages,
      },
      doctors,
      referrals,
      messages: formattedMessages,
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
