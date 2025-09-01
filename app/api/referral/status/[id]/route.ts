import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Referral from "@models/ReferralSchema";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const { id } = await params; // Referral ID

  if (!id) {
    return NextResponse.json(
      { success: false, message: "Referral ID is required" },
      { status: 400 }
    );
  }

  try {
    const { status, doctorId } = await request.json(); // doctorId should be the recipient's ID

    // Validate the status
    if (!status || !["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid status (accepted or rejected) is required",
        },
        { status: 400 }
      );
    }

    // Find the referral
    const referral = await Referral.findById(id);

    if (!referral) {
      return NextResponse.json(
        { success: false, message: "Referral not found" },
        { status: 404 }
      );
    }

    // Optional: Verify that the doctor making the request is the recipient
    if (doctorId && referral.referredTo !== doctorId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Only the recipient can update this referral",
        },
        { status: 403 }
      );
    }

    // Update the referral status
    referral.status = status;
    referral.updatedAt = new Date();
    await referral.save();

    return NextResponse.json({
      success: true,
      message: `Referral ${status} successfully`,
      data: referral,
    });
  } catch (error: any) {
    console.error("Error updating referral:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
