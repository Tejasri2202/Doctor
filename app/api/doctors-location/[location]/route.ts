import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ location: string }> }
) {
  try {
    await dbConnect();

    const { location } = await params;

    if (!location) {
      return NextResponse.json(
        { error: "location is required" },
        { status: 400 }
      );
    }

    // Search only in the first location (primary location)
    const doctors = await Doctor.find({
      $or: [
        { "locations.0.address": { $regex: location, $options: "i" } },
        // { "locations.0.city": { $regex: location, $options: "i" } },
        // { "locations.0.state": { $regex: location, $options: "i" } },
        // { "locations.0.country": { $regex: location, $options: "i" } },
      ],
    });

    if (!doctors || doctors.length === 0) {
      return NextResponse.json(
        { error: "No doctors found for this location" },
        { status: 404 }
      );
    }

    return NextResponse.json(doctors);
  } catch (error) {
    console.error("Error fetching doctors by location:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
