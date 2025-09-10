import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@lib/otpService";
import Doctor from "@models/DoctorSchema";
import dbConnect from "@lib/dbConnect";

export async function POST(request: NextRequest) {
  await dbConnect();

  try {
    const { phone, otp, newPassword } = await request.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { success: false, error: "Phone number and OTP are required" },
        { status: 400 }
      );
    }

    // Clean phone number
    const cleanedPhone = phone.replace(/\D/g, "");

    // Verify OTP
    const isValidOTP = await verifyOTP(cleanedPhone, otp);
    if (!isValidOTP) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    // If newPassword is provided, update password
    if (newPassword) {
      if (newPassword.length < 4) {
        return NextResponse.json(
          { success: false, error: "Password must be at least 4 characters" },
          { status: 400 }
        );
      }

      const doctor = await Doctor.findOne({ phone: cleanedPhone });

      if (!doctor) {
        return NextResponse.json(
          { success: false, error: "Doctor not found" },
          { status: 404 }
        );
      }

      doctor.password = newPassword;
      await doctor.save();

      return NextResponse.json({
        success: true,
        message: "Password reset successfully",
      });
    }

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
