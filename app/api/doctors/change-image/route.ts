import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { handleImageUpload } from "utils/helpers";

// PUT /api/doctors/change-image?id=123
export async function PUT(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("id");

    if (!doctorId) {
      return NextResponse.json(
        { success: false, message: "Doctor id is required" },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json(
        { success: false, message: "Image is required" },
        { status: 400 }
      );
    }

    // Upload image
    const imageUrl = await handleImageUpload(
      imageFile,
      "doctors",
      doctorId,
      true
    );
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: "Failed to upload image" },
        { status: 500 }
      );
    }

    // Update doctor record
    const doctor = await Doctor.findOneAndUpdate(
      { id: doctorId },
      { image: imageUrl },
      { new: true }
    );

    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, doctor });
  } catch (error) {
    console.error("Error updating doctor image:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
