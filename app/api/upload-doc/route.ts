// app/api/upload-docs/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { uploadToImageKit } from "@lib/imagekit";

// Increase the request body size limit for this specific route
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const docType = formData.get("docType") as string;
    const doctorId = formData.get("doctorId") as string;

    if (!file || !docType || !doctorId) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { success: false, error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    // Check file size
    const fileSizeInMB = file.size / (1024 * 1024);
    if (fileSizeInMB > 10) {
      return NextResponse.json(
        { success: false, error: "File size must be less than 10MB" },
        { status: 400 }
      );
    }

    // Check if doctor exists
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Generate filename: doctorId_docType.pdf
    const fileName = `${doctorId}_${docType}.pdf`;
    
    // Upload to ImageKit using your existing function
    const fileUrl = await uploadToImageKit(buffer, fileName, "/doctor-documents");

    // Update doctor's document record
    const updateData = {
      [`documents.${docType}`]: fileUrl,
    };

    await Doctor.findOneAndUpdate(
      { id: doctorId },
      { $set: updateData },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      fileUrl: fileUrl,
      message: "Document uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading document:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Internal server error" 
      },
      { status: 500 }
    );
  }
}