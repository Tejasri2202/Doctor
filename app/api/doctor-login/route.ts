import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, phone, password } = await request.json();

    // Check if both email and phone are provided or neither
    if ((email && phone) || (!email && !phone)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide either email or phone number (but not both).",
        },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, error: "Password is required." },
        { status: 400 }
      );
    }

    // Build query based on whether email or phone was provided
    let query = {};
    let identifierType = "";

    if (email) {
      query = { email };
      identifierType = "email";
    } else if (phone) {
      // Clean phone number by removing non-digit characters for consistent querying
      const cleanedPhone = phone.replace(/\D/g, "");
      query = { phone: cleanedPhone };
      identifierType = "phone";
    }

    // Fetch doctor with password for verification
    const doctor = await Doctor.findOne(query).select("+password");

    if (!doctor) {
      return NextResponse.json(
        {
          success: false,
          error: `${identifierType} or password is incorrect.`,
        },
        { status: 401 }
      );
    }

    if (!(await doctor.comparePassword(password))) {
      return NextResponse.json(
        {
          success: false,
          error: `${identifierType} or password is incorrect.`,
        },
        { status: 401 }
      );
    }

    // Convert to plain object and remove password
    const doctorObj = doctor.toObject();
    delete doctorObj.password;

    return NextResponse.json({
      success: true,
      doctor: doctorObj,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
