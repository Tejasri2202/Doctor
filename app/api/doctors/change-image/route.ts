import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { handleImageUpload } from "utils/helpers";

// PUT /api/doctors/change-image?id=123 - Upload/Update image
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

    // Validate file type
    if (!imageFile.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, message: "Please select a valid image file" },
        { status: 400 }
      );
    }

    // Validate file size (5MB limit)
    if (imageFile.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Image size should be less than 5MB" },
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

    // Return a cache-busted URL to ensure clients immediately see the new image
    const cacheBustedUrl = doctor.image
      ? `${doctor.image}${doctor.image.includes('?') ? '&' : '?'}v=${Date.now()}`
      : undefined;

    return NextResponse.json({ 
      success: true, 
      doctor,
      imageUrl: cacheBustedUrl,
      message: "Profile image updated successfully"
    });
  } catch (error) {
    console.error("Error updating doctor image:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/doctors/change-image?id=123 - Remove image
export async function DELETE(req: Request) {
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

    // Update doctor record to remove image
    const doctor = await Doctor.findOneAndUpdate(
      { id: doctorId },
      { $unset: { image: "" } }, // Remove the image field
      { new: true }
    );

    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      doctor,
      message: "Profile image removed successfully"
    });
  } catch (error) {
    console.error("Error removing doctor image:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}