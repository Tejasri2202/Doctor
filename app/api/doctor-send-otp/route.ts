import { NextRequest, NextResponse } from "next/server";
import { sendOTP } from "@lib/otpService";
import Doctor from "@models/DoctorSchema";
import dbConnect from "@lib/dbConnect";

export async function POST(request: NextRequest) {
  await dbConnect();

  try {
    const { phone } = await request.json();

    if (!phone) {
      return NextResponse.json(
        { success: false, error: "Phone number is required" },
        { status: 400 }
      );
    }

    const cleanedPhone = phone.replace(/\D/g, "");
    if (cleanedPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Phone number must be 10 digits" },
        { status: 400 }
      );
    }
    const doctor = await Doctor.findOne({ phone: cleanedPhone });
    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "No account found with this phone number" },
        { status: 404 }
      );
    }

    // if (doctor.status !== "approved") {
    //   return NextResponse.json(
    //     { success: false, error: "Your account is not yet approved" },
    //     { status: 403 }
    //   );
    // }

    const result = await sendOTP(cleanedPhone);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
