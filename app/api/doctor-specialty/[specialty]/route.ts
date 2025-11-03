import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ specialty: string }> }
) {
  try {
    await dbConnect();

    const { specialty } = await params;

    if (!specialty) {
      return NextResponse.json(
        { error: "Specialty is required" },
        { status: 400 }
      );
    }

    // Find doctors by specialty (case-insensitive match)
    const doctors = await Doctor.find({
      specialty: new RegExp(`^${specialty}$`, "i"),
      status: "approved",
    });

    if (!doctors || doctors.length === 0) {
      return NextResponse.json(
        { error: "No doctors found for this specialty" },
        { status: 404 }
      );
    }

    return NextResponse.json(doctors);
  } catch (error) {
    console.error("Error fetching doctors by specialty:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
