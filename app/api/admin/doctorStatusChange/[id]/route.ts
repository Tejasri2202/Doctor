import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await dbConnect();

    const { status } = await request.json();

    if (!["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

 const updatedDoctor = await Doctor.findOneAndUpdate(
  { id: id },  
  { status },
  { new: true }
);


    if (!updatedDoctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: `Doctor status updated to ${status}`
    });
  } catch (error) {
    console.error("Error updating doctor status:", error);
    return NextResponse.json(
      { error: "Failed to update doctor status" },
      { status: 500 }
    );
  }
}
