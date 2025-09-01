import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Referral from "@models/ReferralSchema";
import Doctor from "@models/DoctorSchema";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const { id } = await params;
  const doctorId = id;

  if (!doctorId) {
    return NextResponse.json(
      { success: false, message: "Doctor ID is required" },
      { status: 400 }
    );
  }

  try {
    // Verify the doctor exists
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    // Find all referrals sent by this doctor
    const sentReferrals = await Referral.find({ doctorId: doctorId })
      .sort({ createdAt: -1 })
      .lean();

    // Find all referrals received by this doctor
    const receivedReferrals = await Referral.find({ referredTo: doctorId })
      .sort({ createdAt: -1 })
      .lean();

    // Get unique doctor IDs for lookup
    const sentRecipientIds = [
      ...new Set(sentReferrals.map((r) => r.referredTo)),
    ];
    const receivedSenderIds = [
      ...new Set(receivedReferrals.map((r) => r.doctorId)),
    ];

    // Fetch all related doctors in single queries
    const [recipientDoctors, senderDoctors] = await Promise.all([
      Doctor.find({ id: { $in: sentRecipientIds } }),
      Doctor.find({ id: { $in: receivedSenderIds } }),
    ]);

    // Format sent referrals to match frontend expectation
    const formattedSentReferrals = sentReferrals.map((referral) => {
      const recipientDoctor = recipientDoctors.find(
        (d) => d.id === referral.referredTo
      );
      return {
        referral: {
          _id: referral._id,
          patientFullName: referral.patientFullName,
          description: referral.description,
          images: referral.images || [],
          status: referral.status,
          createdAt: referral.createdAt,
        },
        recipient: recipientDoctor
          ? {
              id: recipientDoctor.id,
              name: `${recipientDoctor.firstName} ${recipientDoctor.lastName}`,
              specialty: recipientDoctor.specialty,
              image: recipientDoctor.image,
            }
          : null,
      };
    });

    // Format received referrals to match frontend expectation
    const formattedReceivedReferrals = receivedReferrals.map((referral) => {
      const senderDoctor = senderDoctors.find(
        (d) => d.id === referral.doctorId
      );
      return {
        referral: {
          _id: referral._id,
          patientFullName: referral.patientFullName,
          description: referral.description,
          images: referral.images || [],
          status: referral.status,
          createdAt: referral.createdAt,
        },
        sender: senderDoctor
          ? {
              id: senderDoctor.id,
              name: `${senderDoctor.firstName} ${senderDoctor.lastName}`,
              specialty: senderDoctor.specialty,
              image: senderDoctor.image,
            }
          : null,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        sentReferrals: formattedSentReferrals,
        receivedReferrals: formattedReceivedReferrals,
      },
    });
  } catch (error) {
    console.error("Error fetching referrals:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
