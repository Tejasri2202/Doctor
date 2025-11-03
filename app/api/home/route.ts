import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";

export async function GET(req: Request) {
  try {
    await dbConnect();

    const doctors = await Doctor.find({ status: "approved" }).select(
      "id firstName lastName specialty"
    );

    return NextResponse.json({
      doctors: doctors.map((doc) => ({
        id: doc.id,
        name: `${doc.firstName} ${doc.lastName}`,
        specialty: doc.specialty,
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
