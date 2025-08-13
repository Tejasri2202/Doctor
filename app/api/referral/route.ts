import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { uploadToImageKit } from "@lib/imagekit";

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
            const randomDigits = Math.floor(10000000 + Math.random() * 90000000); // 8 random digits
            const fileName = `referral_${shortName}_${formatTimestamp()}_${randomDigits}${extension}`;
            
            const imageUrl = await uploadToImageKit(buffer, fileName, "referrals");
            if (imageUrl) {
            imageUrls.push(imageUrl);
            }
        }
    }
    // Find doctors using string IDs
    const [senderDoctor, recipientDoctor] = await Promise.all([
      Doctor.findOne({ id: referredBy }),
      Doctor.findOne({ id: referredTo })
    ]);
    console.log("Sender Doctor:", senderDoctor);
    console.log("Recipient Doctor:", recipientDoctor);
    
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

    // Create referral with string IDs
    const newReferral = {
      patientFullName,
      description,
      images: imageUrls,
      referredTo: referredTo,  // Store as string
      referredToName: `${recipientDoctor.firstName} ${recipientDoctor.lastName}`, // Optional: store recipient name
      referredToSpecialty: recipientDoctor.specialty, // Optional: store specialty
      status: "pending",
      createdAt: new Date()
    };

    senderDoctor.referrals.push(newReferral);
    await senderDoctor.save();

    return NextResponse.json({ 
      success: true, 
      referral: newReferral,
      message: "Referral created successfully"
    });

  } catch (error: any) {
    console.error("Error creating referral:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || "Internal server error" 
      },
      { status: 500 }
    );
  }
}