import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";

// PUT /api/change-password?id=123
export async function PUT(req: Request) {
  try {
    console.log("API endpoint hit"); // Debug log
    
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    console.log("Doctor ID from params:", id); // Debug log

    if (!id) {
      return NextResponse.json(
        { error: "Doctor id is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    console.log("Request body:", body); // Debug log
    
    const { oldPassword, newPassword } = body;

    if (!oldPassword || !newPassword) {
      return NextResponse.json(
        { error: "Old and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 4) {
      return NextResponse.json(
        { error: "New password must be at least 4 characters" },
        { status: 400 }
      );
    }

    // Find doctor by id (not _id) and explicitly select password field
    const doctor = await Doctor.findOne({ id: id }).select("+password");
    console.log("Doctor found:", doctor ? "Yes" : "No"); // Debug log
    
    if (!doctor) {
      return NextResponse.json(
        { error: "Doctor not found" }, 
        { status: 404 }
      );
    }

    // Check if comparePassword method exists
    if (typeof doctor.comparePassword !== 'function') {
      console.log("comparePassword method not found, using direct comparison");
      // If comparePassword method doesn't exist, you might need to implement it
      // or use a different comparison method
      return NextResponse.json(
        { error: "Password comparison method not available" },
        { status: 500 }
      );
    }

    // Use model method to compare old password
    const isMatch = await doctor.comparePassword(oldPassword);
    console.log("Password match:", isMatch); // Debug log
    
    if (!isMatch) {
      return NextResponse.json(
        { error: "Old password is incorrect" },
        { status: 401 }
      );
    }

    // Assign new password (will be hashed by pre-save hook)
    doctor.password = newPassword;
    await doctor.save();

    console.log("Password updated successfully"); // Debug log

    return NextResponse.json(
      { message: "Password updated successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error updating password:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}