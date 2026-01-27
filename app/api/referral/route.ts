import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Referral from "@models/ReferralSchema";
import { uploadToImageKit } from "@lib/imagekit";
import Pusher from "pusher";
import { sendFCMNotification } from "utils/helpers";

// Helper functions remain the same
function getExtension(filename: string) {
  return filename.substring(filename.lastIndexOf("."));
}

function formatTimestamp() {
  const now = new Date();
  return now
    .toISOString()
    .replace(/[-:T.Z]/g, "")
    .slice(0, 14);
}

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

export async function POST(req: Request) {
  await dbConnect();

  const formData = await req.formData();
  const referredBy = formData.get("referredBy") as string;
  const referredTo = formData.get("referredTo") as string;
  const patientFullName = formData.get("patientFullName") as string;
  const description = formData.get("description") as string;
  const files = formData.getAll("images") as File[];

  // Validation
  if (!referredBy || !referredTo || !patientFullName || !description) {
    return NextResponse.json(
      { success: false, message: "All fields are required" },
      { status: 400 }
    );
  }

  if (files.length > 3) {
    return NextResponse.json(
      { success: false, message: "Maximum 3 images allowed" },
      { status: 400 }
    );
  }

  try {
    // Upload images
    const imageUrls: string[] = [];
    for (const file of files) {
      if (file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const extension = getExtension(file.name);
        const shortName = patientFullName.replace(/\s+/g, "-").slice(0, 8);
        const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
        const fileName = `referral_${shortName}_${formatTimestamp()}_${randomDigits}${extension}`;

        const imageUrl = await uploadToImageKit(buffer, fileName, "referrals");
        if (imageUrl) {
          imageUrls.push(imageUrl);
        }
      }
    }

    // Find doctors using your custom string IDs
    const [senderDoctor, recipientDoctor] = await Promise.all([
      Doctor.findOne({ id: referredBy }),
      Doctor.findOne({ id: referredTo }),
    ]);

    if (!senderDoctor) {
      return NextResponse.json(
        { success: false, message: "Referring doctor not found" },
        { status: 404 }
      );
    }

    if (!recipientDoctor) {
      return NextResponse.json(
        { success: false, message: "Recipient doctor not found" },
        { status: 404 }
      );
    }

    // Create referral in the separate collection using your custom IDs
    const newReferral = await Referral.create({
      doctorId: referredBy, // Use your custom string ID
      doctorName: `${senderDoctor.firstName} ${senderDoctor.lastName}`,
      patientFullName,
      description,
      images: imageUrls,
      referredTo: referredTo, // Use your custom string ID
      referredToName: `${recipientDoctor.firstName} ${recipientDoctor.lastName}`,
      referredToSpecialty: recipientDoctor.specialty,
      status: "pending",
    });

    const senderName = `${senderDoctor.firstName} ${senderDoctor.lastName}`;
    const recipientId = referredTo;
    const referralId = newReferral._id?.toString?.() || newReferral._id;
    // 1) Pusher real-time event for web clients 
    try {
      const pusherPayload = {
        event: "new-referral",
        referral: {
          _id: referralId,
          doctorId: newReferral.doctorId,
          doctorName: newReferral.doctorName,
          patientFullName: newReferral.patientFullName,
          description: newReferral.description,
          images: newReferral.images || [],
          status: newReferral.status,
          createdAt: newReferral.createdAt,
        },
        sender: {
          id: senderDoctor.id,
          name: senderName,
          specialty: senderDoctor.specialty,
        },
      };

      await pusher.trigger(`doctor-${recipientId}`, "new-referral", pusherPayload);
      console.info("Puch notification sent!!! via pusher");
    } catch (pErr) {
      console.error("Pusher trigger failed for new referral:", pErr);
    }

    // 2) FCM Push notification via existing helper
    try {
      const title = "New Referral";
      const body = `Dr. ${senderName} referred patient ${patientFullName}`;
      const data = {
        type: "referral",
        referralId,
        senderId: senderDoctor.id,
        senderName,
        patientFullName,
        url: `/dashboard/referrals/${referralId}`,
      };
      await sendFCMNotification(recipientId, `${title}: ${body}`, data);
      console.info("Puch notification sent!!! via Fcm");
    } catch (fErr) {
      console.error("sendFCMNotification failed for new referral:", fErr);
    }

    return NextResponse.json({
      success: true,
      referral: newReferral,
      message: "Referral created successfully",
    });
  } catch (error: any) {
    console.error("Error creating referral:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
