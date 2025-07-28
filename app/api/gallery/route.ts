import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import path from "path";
import fs from "fs/promises";
import { uploadToImageKit } from "@lib/imagekit";

// Format date as MM/DD/YYYY
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

// POST: Add gallery item
function getExtension(filename: string) {
  return filename.substring(filename.lastIndexOf("."));
}

function formatTimestamp() {
  const now = new Date();
  return now
    .toISOString()
    .replace(/[-:T.Z]/g, "")
    .slice(0, 14);
}

export async function POST(req: Request) {
  await dbConnect();

  const formData = await req.formData();
  const doctorId = formData.get("doctorId") as string;
  const title = formData.get("title") as string;
  const subtitle = formData.get("subtitle") as string;
  const file = formData.get("image") as File;

  if (!doctorId || !title || !subtitle || !file) {
    return NextResponse.json(
      {
        success: false,
        message: "All fields (doctorId, title, subtitle, image) are required",
      },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const extension = getExtension(file.name);
    const shortTitle = title.replace(/\s+/g, "-").slice(0, 8);
    const fileName = `${doctorId}_${shortTitle}_${formatTimestamp()}${extension}`;
    const imageUrl = await uploadToImageKit(buffer, fileName, "gallery");
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: "Image upload failed" },
        { status: 500 }
      );
    }
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    const newGalleryItem = {
      imageUrl,
      title,
      subtitle,
      createdAt: new Date(),
    };

    doctor.gallery.push(newGalleryItem);
    await doctor.save();

    return NextResponse.json({ success: true, gallery: doctor.gallery });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/gallery?doctorId=6aup8kh7
export async function GET(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");

    if (!doctorId) {
      return NextResponse.json(
        { success: false, message: "doctorId is required in query params" },
        { status: 400 }
      );
    }

    const doctor = await Doctor.findOne({ id: doctorId }).select("gallery");
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    const formattedGallery = doctor.gallery.map((item: any) => ({
      ...item.toObject(),
      createdAtFormatted: formatDate(item.createdAt),
    }));

    return NextResponse.json({ success: true, gallery: formattedGallery });
  } catch (error) {
    console.error("Error fetching gallery:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
